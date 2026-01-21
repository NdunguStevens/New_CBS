(function (global) {
  const CONFIG = global.CoreBankingConfig || {};
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error("CoreApi is not loaded. Ensure services/shared/coreApi.js is included before searchService.js.");
    return;
  }

  // All search requests must go through baseUrlCommon/api/OldAPI (no extra env keys)
  const BASE_URL = (Environment.baseUrlCommon || "http://localhost:XXXX").replace(/\/+$/, "");
  const SEARCH_ENDPOINT = `${BASE_URL}/api/OldAPI`;

  const SearchService = {
    /**
     * Perform a search using GetSystemSearchResult endpoint
     * @param {object} requestData - Search parameters (TableID, AdvFilterString, WhereStmt, etc.)
     * @returns {Promise} Normalized response
     */
    async searchClients(requestData = {}) {
      const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);
      return CoreApi.post(SEARCH_ENDPOINT, envelope);
    },

    // Alias used by pages expecting SearchService.search
    async search(requestData = {}) {
      return this.searchClients(requestData);
    }
  };

  global.SearchService = SearchService;
})(window);