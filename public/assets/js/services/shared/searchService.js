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
    },

    /**
     * Perform a search for deals
     * @param {object} requestData - Search parameters
     * @returns {Promise} Normalized response
     */
    async searchDeals(requestData = {}) {
      return this.searchClients(requestData); // Reuse the same method
    }
  };

  global.SearchService = SearchService;
})(window);