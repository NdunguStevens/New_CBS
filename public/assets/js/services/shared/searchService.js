(function (global) {
  const CONFIG = global.CoreBankingConfig || {};
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error("CoreApi is not loaded. Ensure services/shared/coreApi.js is included before searchService.js.");
    return;
  }

  const SYSTEM_CODES_BASE_URL = (Environment.baseUrlSystemCodes || "http://localhost:5059").replace(/\/+$/, "");
  const SEARCH_ENDPOINT = `${SYSTEM_CODES_BASE_URL}/api/OldAPI`;

  const SearchService = {
    /**
     * Perform a search using GetSystemSearchResult endpoint
     * @param {object} requestData - Search parameters (TableID, AdvFilterString, WhereStmt, etc.)
     * @returns {Promise} Normalized response
     */
    async searchClients(requestData = {}) {
      const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);
      return CoreApi.post(SEARCH_ENDPOINT, envelope);
    }
  };

  global.SearchService = SearchService;
})(window);