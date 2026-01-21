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
    async search(requestData = {}) {
      // Use dbo.p_GetSearchResult if that's what backend expects, but cheat sheet says we just need the name.
      // User snippet shows "RequestID": "dbo.p_GetSearchResult". 
      // CoreApi.makeRequestEnvelope uses the first arg as FormID/RequestID.
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetSearchResult", requestData);
      return CoreApi.post(SEARCH_ENDPOINT, envelope);
    }
  };

  global.SearchService = SearchService;
})(window);