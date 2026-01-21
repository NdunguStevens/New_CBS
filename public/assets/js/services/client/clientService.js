(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error("CoreApi is not loaded. Ensure services/shared/coreApi.js is included before clientService.js.");
    return;
  }

  // Get base URL from environment
  const CLIENT_BASE_URL = (Environment.baseUrlClient || "http://localhost:6902").replace(/\/+$/, "");

  const endpoints = {
    getClient: `${CLIENT_BASE_URL}/api/v1/ClientMaintenance/GetClient`,
    createClient: `${CLIENT_BASE_URL}/api/v1/ClientMaintenance/CreateClient`,
    updateClient: `${CLIENT_BASE_URL}/api/v1/ClientMaintenance/UpdateClient`,
  };

  const ClientService = {
    /**
     * Get client details
     * @param {object} requestData - { ClientID, OurBranchID, etc. }
     * @returns {Promise} Normalized response with { success, code, message, data }
     */
    getClient(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("GetClient", requestData);
      return CoreApi.post(endpoints.getClient, envelope);
    },

    /**
     * Create new client
     * @param {object} requestData - Client data
     * @returns {Promise} Normalized response with { success, code, message, data }
     */
    createClient(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("CreateClient", requestData);
      return CoreApi.post(endpoints.createClient, envelope);
    },

    /**
     * Update existing client
     * @param {object} requestData - Client data with ClientID
     * @returns {Promise} Normalized response with { success, code, message, data }
     */
    updateClient(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("UpdateClient", requestData);
      return CoreApi.post(endpoints.updateClient, envelope);
    },

    /**
     * Legacy method for backward compatibility
     * @deprecated Use getSystemCode from LookupService instead
     */
    getSystemCode(payload) {
      console.warn("ClientService.getSystemCode is deprecated. Use LookupService.getSystemCode instead.");
      // Support old format where payload might have RequestData wrapper
      const requestData = payload.RequestData || payload;
      const envelope = CoreApi.makeRequestEnvelope("GetSystemCode", requestData);
      const SYSTEM_CODES_BASE_URL = (Environment.baseUrlSystemCodes || "http://localhost:5059").replace(/\/+$/, "");
      return CoreApi.post(`${SYSTEM_CODES_BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Legacy method for backward compatibility
     * @deprecated Use searchClients from LookupService instead
     */
    searchClients(payload) {
      console.warn("ClientService.searchClients is deprecated. Use LookupService.searchClients instead.");
      // Support old format where payload might have RequestData wrapper
      const requestData = payload.RequestData || payload;
      const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);
      const SYSTEM_CODES_BASE_URL = (Environment.baseUrlSystemCodes || "http://localhost:5059").replace(/\/+$/, "");
      return CoreApi.post(`${SYSTEM_CODES_BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Get Customer Query details
     * @param {Object} requestData - { OurBranchID, ClientID, OperatorID }
     * @returns {Promise<Object>}
     */
    getCustomerQuery(requestData) {
      const formId = "dbo.p_GetCustomerQuery";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      // Using common base URL for OldAPI procedures
      const BASE_URL = (Environment.baseUrlCommon || Environment.baseUrlSystemCodes || "http://localhost:5059").replace(/\/+$/, "");
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    }
  };

  global.ClientService = ClientService;
})(window);
