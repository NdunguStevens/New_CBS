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
    // Handle response with Status/Message format (alternative format)
    if (data.Status !== undefined) {
      const detailsSectionKeys = Object.keys(data)
        .filter((key) => /^Details\d+$/i.test(key))
        .sort((a, b) => {
          const an = Number(a.replace(/\D+/g, "")) || 0;
          const bn = Number(b.replace(/\D+/g, "")) || 0;
          return an - bn;
        });

      const hasAdditionalDetailsSections = detailsSectionKeys.length > 0;
      const fallbackDetails = detailsSectionKeys.length ? data[detailsSectionKeys[0]] : null;
      const resolvedDetails = data.Details !== undefined ? data.Details : fallbackDetails;

      return {
        success: data.Status === "00",
        code: data.Status,
        message: data.Message || "",
        data: hasAdditionalDetailsSections && data.Details === undefined && detailsSectionKeys.length > 1 ? data : (resolvedDetails || null),
        Details: resolvedDetails ?? null
      };
    }

    // Handle response with ResponseCode (standard format)
    if (data.ResponseCode !== undefined) {
      const detailsSectionKeys = Object.keys(data)
        .filter((key) => /^Details\d+$/i.test(key))
        .sort((a, b) => {
          const an = Number(a.replace(/\D+/g, "")) || 0;
          const bn = Number(b.replace(/\D+/g, "")) || 0;
          return an - bn;
        });

      const hasAdditionalDetailsSections = detailsSectionKeys.length > 0;
      const fallbackDetails = detailsSectionKeys.length ? data[detailsSectionKeys[0]] : null;
      const resolvedDetails = data.Details !== undefined ? data.Details : fallbackDetails;

      return {
        success: data.ResponseCode === "00",
        code: data.ResponseCode,
        message: data.ResponseMessage || "",
        // Some OldAPI responses return Details01/Details02/... instead of Details.
        // - If there is exactly one details section, expose that as `data`.
        // - If there are multiple details sections, expose the full payload as `data`.
        data: hasAdditionalDetailsSections && data.Details === undefined && detailsSectionKeys.length > 1 ? data : (resolvedDetails || null),
        Details: resolvedDetails ?? null // Keep a best-effort Details for backward compatibility
      };
    }

    // Handle response that includes Details (and possibly Details01/Details02/...)
    if (data.Details !== undefined) {
      const hasAdditionalDetailsSections = Object.keys(data).some((key) => /^Details\d+$/i.test(key));
      return {
        success: true,
        code: "00",
        message: "Success",
        // If this response includes Details01/02/etc, keep the full payload as `data`
        // so callers can bind from multiple datasets while still exposing `Details`.
        data: hasAdditionalDetailsSections ? data : data.Details,
        Details: data.Details
      };
    }

    // Fallback for unexpected formats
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

    // Normalize the response before returning
    return normalizeResponse(payload);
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
