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

  const SYSTEM_CODES_BASE_URL = (Environment.baseUrlSystemCodes || "http://localhost:5059").replace(/\/+$/, "");
  const OLD_API_ENDPOINT = `${SYSTEM_CODES_BASE_URL}/api/OldAPI`;

  const postOldApi = (formId, requestData) => {
    const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
    return CoreApi.post(OLD_API_ENDPOINT, envelope);
  };

  const ClientService = {
    /**
     * Get client details
     * @param {object} requestData - { ClientID, OurBranchID, etc. }
     * @returns {Promise} Normalized response with { success, code, message, data }
     */
    getClient(requestData) {
      return postOldApi("dbo.p_GetClient", requestData);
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
     * Stepper GET: Products & Services (OldAPI)
     * @param {object} requestData - { ClientID, RequestID }
     * NOTE: For onboarding steppers, pass a stable linking RequestID via requestData.RequestID.
     */
    getProductAndServices(requestData) {
      return postOldApi("p_v1_GetClientProductAndServices", requestData);
    },

    // Stepper GETs (OldAPI)
    getClientAddress(requestData) {
      return postOldApi("p_v1_GetClientAddress", requestData);
    },

    getClientBasicDetails(requestData) {
      return postOldApi("p_v1_GetClientBasicDetails", requestData);
    },

    getClientCorporate(requestData) {
      return postOldApi("p_v1_GetClientCorporate", requestData);
    },

    getClientDocuments(requestData) {
      return postOldApi("p_v1_GetClientDocuments", requestData);
    },

    getClientEmployment(requestData) {
      return postOldApi("p_v1_GetClientEmployment", requestData);
    },

    getClientIndividual(requestData) {
      return postOldApi("p_v1_GetClientIndividual", requestData);
    },

    getClientRelation(requestData) {
      return postOldApi("p_v1_GetClientRelation", requestData);
    },

    getSpecialOffers(requestData) {
      return postOldApi("p_v1_GetClientSpecialOffers", requestData);
    },

    getOtherDetails(requestData) {
      return postOldApi("p_v1_GetClientOtherDetails", requestData);
    },

    // Stepper SAVEs (OldAPI)
    createClientAddress(requestData) {
      return postOldApi("p_V1_CreateClientAddress", requestData);
    },

    updateClientAddress(requestData) {
      return postOldApi("p_v1_UpdateClientAddress", requestData);
    },

    createClientBasicDetails(requestData) {
      return postOldApi("p_V1_CreateClientBasicDetails", requestData);
    },

    updateClientBasicDetails(requestData) {
      return postOldApi("p_v1_UpdateClientBasicDetails", requestData);
    },

    createClientCorporate(requestData) {
      return postOldApi("p_v1_CreateClientCorporate", requestData);
    },

    updateClientCorporate(requestData) {
      return postOldApi("p_v1_UpdateClientCorporate", requestData);
    },

    createClientDocuments(requestData) {
      return postOldApi("p_v1_CreateClientDocuments", requestData);
    },

    updateClientDocuments(requestData) {
      return postOldApi("p_v1_UpdateClientDocuments", requestData);
    },

    createClientEmployment(requestData) {
      return postOldApi("p_v1_CreateClientEmployment", requestData);
    },

    updateClientEmployment(requestData) {
      return postOldApi("p_v1_UpdateClientEmployment", requestData);
    },

    createClientIndividual(requestData) {
      return postOldApi("p_v1_CreateClientIndividual", requestData);
    },

    updateClientIndividual(requestData) {
      return postOldApi("p_v1_UpdateClientIndividual", requestData);
    },

    createClientRelation(requestData) {
      return postOldApi("p_v1_CreateClientRelation", requestData);
    },

    updateClientRelation(requestData) {
      return postOldApi("p_v1_UpdateClientRelation", requestData);
    },

    createSpecialOffers(requestData) {
      return postOldApi("p_v1_CreateClientSpecialOffers", requestData);
    },

    updateSpecialOffers(requestData) {
      return postOldApi("p_v1_UpdateClientSpecialOffers", requestData);
    },

    createOtherDetails(requestData) {
      return postOldApi("p_v1_CreateClientOtherDetails", requestData);
    },

    updateOtherDetails(requestData) {
      return postOldApi("p_v1_UpdateClientOtherDetails", requestData);
    },

    createProductAndServices(requestData) {
      return postOldApi("p_v1_CreateClientProductAndServices", requestData);
    },

    updateProductAndServices(requestData) {
      return postOldApi("p_v1_UpdateClientProductAndServices", requestData);
    },

    /**
     * Get Account Transactions
     * @param {object} requestData - { OurBranchID, AccountID, FromDate, ToDate, OperatorID }
     */
    getAccountTransactions(requestData) {
      return postOldApi("p_GetAccountTransactions", requestData);
    },

    /**
     * Legacy method for backward compatibility
     * @deprecated Use getSystemCode from LookupService instead
     */
    getSystemCode(payload) {
      console.warn("ClientService.getSystemCode is deprecated. Use LookupService.getSystemCode instead.");
      // Support old format where payload might have RequestData wrapper
      const requestData = payload.RequestData || payload;
      return postOldApi("GetSystemCode", requestData);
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
    },

    getClientAddressDetails(requestData) {
      const formId = "dbo.p_GetClientAddress";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      // Using common base URL for OldAPI procedures
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    addEditClientAddress(requestData) {
      const formId = "dbo.p_AddEditClientAddress";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    deleteClientAddress(requestData) {
      const formId = "dbo.p_DeleteClientAddress";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    getClientIntroducer(requestData) {
      const formId = "dbo.p_GetClientIntroducer";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    addEditClientIntroducer(requestData) {
      const formId = "dbo.p_AddEditClientIntroducer";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    deleteClientIntroducer(requestData) {
      const formId = "dbo.p_DeleteClientIntroducer";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    getClientBankAccounts(requestData) {
      const formId = "dbo.p_GetClientBankAccounts";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    searchClearingBanks(requestData = {}) {
      const formId = "dbo.pc_SearchClearingBanks";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData, "PROJECT_KAIRO");
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    getClientMaintenanceRelation(requestData) {
      const formId = "dbo.p_GetClientRelations";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData, "PROJECT_KAIRO");
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    addEditClientRelation(requestData) {
      const formId = "dbo.p_AddEditClientRelations";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData, "PROJECT_KAIRO");
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    deleteClientRelation(requestData) {
      const formId = "dbo.p_DeleteClientRelation";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    saveClientBankAccount(requestData) {
      console.log("requestData", requestData);
      const formId = "dbo.p_AddEditClientBankAccounts";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData, "PROJECT_KAIRO");
      const BASE_URL = "http://172.16.2.31:3306";
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
  };

  global.ClientService = ClientService;
})(window);
