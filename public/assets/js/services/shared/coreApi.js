(function (global) {
  const CONFIG = global.CoreBankingConfig || {};
  const Environment = global.Environment || {};

  const DEFAULT_HEADERS = {
    "Content-Type": "application/json",
    "skipToken": "true"
  };

  const fallbackUUID = () => {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  /**
   * Generate RequestID using FormID and timestamp
   * @param {string} formID - The form identifier
   * @returns {string} Generated RequestID
   */
  const generateRequestID = (formID) => {
    const timestamp = Date.now();
    return `${formID}_${timestamp}`;
  };

  /**
   * Format RequestTime in ISO format without milliseconds
   * @returns {string} Formatted timestamp (e.g., 2024-01-16T10:00:00)
   */
  const getRequestTime = () => {
    return new Date().toISOString().split('.')[0];
  };

  /**
   * Create standardized request envelope (NEW FORMAT)
   * @param {string} formID - The form identifier
   * @param {object} requestData - The actual request payload
   * @param {string} appName - Application name (optional, defaults from Environment)
   * @returns {object} Standardized request envelope
   */
  const makeRequestEnvelope = (formID, requestData = {}, appName = null) => {
    // Support legacy single-parameter calls
    if (typeof formID === 'object' && !requestData) {
      const legacyData = formID;
      return {
        RequestID: legacyData.RequestID || (global.crypto?.randomUUID?.() ?? fallbackUUID()),
        RequestData: legacyData.RequestData ?? legacyData,
        RequestTime: new Date().toISOString(),
        AppName: CONFIG.appName
      };
    }

    // New format
    return {
      RequestID: generateRequestID(formID),
      FormID: formID,
      RequestData: requestData,
      RequestTime: getRequestTime(),
      AppName: appName || Environment.appName || CONFIG.appName || "CORE_BANKING",
      Checksum: "" // TODO: Implement checksum logic if needed
    };
  };

  /**
   * Parse and normalize API response
   * @param {object} data - Parsed JSON response
   * @returns {object} Normalized response with success flag and data
   */
  const normalizeResponse = (data) => {
    // Handle response with ResponseCode (standard format)
    if (data.ResponseCode !== undefined) {
      return {
        success: data.ResponseCode === "00",
        code: data.ResponseCode,
        message: data.ResponseMessage || "",
        data: data.Details || null,
        Details: data.Details // Keep original Details for backward compatibility
      };
    }

    // Handle response that includes Details (and possibly Details01/Details02/...)
    if (data.Details !== undefined) {
      const detailsKeys = Object.keys(data).filter((key) => /^Details(\d+)?$/i.test(key));
      const hasAdditionalDetailsSections = detailsKeys.some((key) => /^Details\d+$/i.test(key));

      // OldAPI responses often look like:
      // { Details: [ { ResponseCode, ResponseMessage, Details } ] }
      // But some procedures nest the status row inside wrapper.Details, e.g.:
      // { Details: [ { Details: [ { ResponseCode, ResponseMessage } ] } ] }
      // Some procedures also put the status row in Details01/Details02/etc.
      const findStatusRow = () => {
        const seen = new Set();

        const tryGetStatus = (value) => {
          if (!value) return null;
          if (typeof value !== "object") return null;
          if (seen.has(value)) return null;
          seen.add(value);

          if (value.ResponseCode !== undefined) return value;

          if (Array.isArray(value)) {
            for (const item of value) {
              const found = tryGetStatus(item);
              if (found) return found;
            }
            return null;
          }

          // Common nested slot for OldAPI wrappers
          if (value.Details !== undefined) {
            const found = tryGetStatus(value.Details);
            if (found) return found;
          }

          // Shallow scan of object properties (avoid deep recursion into huge payloads)
          for (const prop of Object.keys(value)) {
            if (prop === "Details") continue;
            const found = tryGetStatus(value[prop]);
            if (found) return found;
          }

          return null;
        };

        for (const key of detailsKeys) {
          const found = tryGetStatus(data[key]);
          if (found) return found;
        }
        return null;
      };

      const statusRow = findStatusRow();
      const code = statusRow?.ResponseCode;
      const message = statusRow?.ResponseMessage || data.ResponseMessage || "";

      return {
        success: code !== undefined ? String(code) === "00" : true,
        code: code !== undefined ? String(code) : "00",
        message: code !== undefined ? message : "Success",
        // If this response includes Details01/02/etc, keep the full payload as `data`
        // so callers can bind from multiple datasets while still exposing `Details`.
        data: hasAdditionalDetailsSections ? data : data.Details,
        Details: data.Details
      };
    }

    // Fallback: treat any other object as success if it doesn't have error indicators
    // This handles cases where API returns plain objects without ResponseCode
    if (typeof data === 'object' && data !== null) {
      // Check for common error indicators
      const hasError = data.error || data.Error || data.ErrorMessage || 
                      (data.success === false) || (data.Success === false);
      
      if (hasError) {
        return {
          success: false,
          code: data.code || data.Code || data.ErrorCode || "ERROR",
          message: data.message || data.Message || data.ErrorMessage || data.error || "An error occurred",
          data: data,
          Details: data.Details || data
        };
      }

      // Treat as success - return the full data
      return {
        success: true,
        code: "00",
        message: data.message || data.Message || "Success",
        data: data,
        Details: data.Details || data
      };
    }

    // Final fallback for non-object responses
    return {
      success: false,
      code: "UNKNOWN",
      message: "Unexpected response format",
      data: data,
      Details: data
    };
  };

  const parseResponse = async (response) => {
    const text = await response.text();
    let payload = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch (error) {
        payload = { ResponseCode: "XX", ResponseMessage: text };
      }
    }
    if (!response.ok) {
      const error = new Error(payload?.ResponseMessage || response.statusText);
      error.payload = payload;
      error.status = response.status;
      throw error;
    }
    
    // Log the raw payload if logging is enabled
    if (CONFIG.enableLogging) {
      console.log("[CoreApi] Raw response:", payload);
    }
    
    // Normalize the response before returning
    const normalized = normalizeResponse(payload);
    
    if (CONFIG.enableLogging) {
      console.log("[CoreApi] Normalized response:", normalized);
    }
    
    return normalized;
  };

  const request = async (url, options = {}) => {
    if (!url) {
      throw new Error("CoreApi endpoint missing. Check config.js");
    }
    const method = options.method || "POST";
    const fetchOptions = {
      method,
      headers: { ...DEFAULT_HEADERS, ...(options.headers || {}) }
    };
    if (method === "GET") {
      fetchOptions.body = undefined;
    } else {
      fetchOptions.body = JSON.stringify(options.body || {});
    }

    if (CONFIG.enableLogging) {
      console.groupCollapsed(`[CoreApi] ${method} ${url}`);
      console.info("Payload", options.body);
      console.groupEnd();
    }

    try {
      const response = await fetch(url, fetchOptions);
      return await parseResponse(response);
    } catch (error) {
      console.error("CoreApi request failed:", error);
      // Return normalized error response
      return {
        success: false,
        code: error.payload?.ResponseCode || "NETWORK_ERROR",
        message: error.message || "Network request failed",
        data: error.payload?.Details || null,
        Details: error.payload?.Details || null
      };
    }
  };

  const CoreApi = {
    DEFAULT_HEADERS,
    fallbackUUID,
    generateRequestID,
    getRequestTime,
    makeRequestEnvelope,
    normalizeResponse,
    parseResponse,
    request,
    
    // Convenience methods
    get(url, headers = {}) {
      return request(url, { method: "GET", headers });
    },

    post(url, body, headers = {}) {
      return request(url, { method: "POST", body, headers });
    },

    put(url, body, headers = {}) {
      return request(url, { method: "PUT", body, headers });
    },

    delete(url, headers = {}) {
      return request(url, { method: "DELETE", headers });
    }
  };

  global.CoreApi = CoreApi;
})(window);
