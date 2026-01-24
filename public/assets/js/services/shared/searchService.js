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
     * Generic search method for compatibility with consumers expecting SearchService.search
     * Delegates to searchClients (can be extended for other types)
     */
    async search(requestData = {}) {
      return this.searchClients(requestData);
    },
    /**
     * Perform a search using GetSystemSearchResult endpoint
     * @param {object} requestData - Search parameters (TableID, AdvFilterString, WhereStmt, etc.)
     * @returns {Promise} Normalized response
     */
    async searchClients(requestData = {}) {
      const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);

      // Add a timeout wrapper to prevent hanging
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Search request timeout (>${5000}ms)`)), 5000)
      );

      try {
        const result = await Promise.race([
          CoreApi.post(SEARCH_ENDPOINT, envelope),
          timeoutPromise
        ]);

        // Log result for debugging
        console.log('[SearchService] Response:', result);

        return result;
      } catch (error) {
        console.error('[SearchService] Request error:', error.message);
        throw error;
      }
    }
  };

  global.SearchService = SearchService;
})(window);