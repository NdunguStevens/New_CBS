(function (global) {
  const CONFIG = global.CoreBankingConfig || {};
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error("CoreApi is not loaded. Ensure services/shared/coreApi.js is included before clientService.js.");
    return;
  }

  // Get base URLs from environment file
  const CLIENT_BASE_URL = (Environment.baseUrlClient || "http://localhost:6902").replace(/\/+$/, "");
  const SYSTEM_CODES_BASE_URL = (Environment.baseUrlSystemCodes || "http://localhost:5059").replace(/\/+$/, "");

  const endpoints = {
    getClient: `${CLIENT_BASE_URL}/api/v1/ClientMaintenance/GetClient`,
    createClient: `${CLIENT_BASE_URL}/api/v1/ClientMaintenance/CreateClient`,
    updateClient: `${CLIENT_BASE_URL}/api/v1/ClientMaintenance/UpdateClient`,
    searchClients: `${SYSTEM_CODES_BASE_URL}/api/v1/Shared/GetSystemSearch`,
    getSystemCode: `${SYSTEM_CODES_BASE_URL}/api/v1/Shared/GetSystemCode`
  };

  const clientService = {
    getClient(payload) {
      return CoreApi.request(endpoints.getClient, { body: CoreApi.makeRequestEnvelope(payload) });
    },
    getSystemCode(payload) {
      return CoreApi.request(endpoints.getSystemCode, { body: CoreApi.makeRequestEnvelope(payload) });
    },
    searchClients(payload) {
      return CoreApi.request(endpoints.searchClients, { body: CoreApi.makeRequestEnvelope(payload) });
    },
    createClient(payload) {
      return CoreApi.request(endpoints.createClient, { body: CoreApi.makeRequestEnvelope(payload) });
    },
    updateClient(payload) {
      return CoreApi.request(endpoints.updateClient, { body: CoreApi.makeRequestEnvelope(payload) });
    },
    setHeader(name, value) {
      CoreApi.DEFAULT_HEADERS[name] = value;
    }
  };

  global.ClientService = clientService;
})(window);
