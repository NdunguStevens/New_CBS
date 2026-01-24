/**
 * Application Search Service
 * Handles API calls for searching loan applications
 */

(function (global) {
    const CoreApi = global.CoreApi;
    const Environment = global.Environment || {};

    if (!CoreApi) {
        console.error("CoreApi is not loaded. Ensure services/shared/coreApi.js is included before applicationSearchService.js.");
        return;
    }

    const BASE_URL = (Environment.baseUrl || "http://172.16.2.31:3306").replace(/\/+$/, "");
    const SEARCH_ENDPOINT = `${BASE_URL}/api/OldAPI`;

    const ApplicationSearchService = {
        /**
         * Search for loan applications using p_GetSearchResult
         * @param {Object} searchCriteria - Search parameters (optional, can be empty to get all)
         * @returns {Promise} API response
         */
        async searchApplications(searchCriteria = {}) {
            const requestData = {
                TableID: "WFLoanIndvAppID",
                AdvFilterString: "",
                WhereStmt: "",
                PrevOrNext: "1",
                RefID: "",
                OperatorID: sessionStorage.getItem('operatorId') || "web_portal",
                ModuleID: 7035,
                OurBranchID: sessionStorage.getItem('branchId') || Environment.OurBranchID || "0603"
            };

            // Create envelope using CoreApi helper
            const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);

            // Add timeout wrapper
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error(`Application search timeout (>30000ms)`)), 30000)
            );

            try {
                console.log('[ApplicationSearchService] Calling API with:', envelope);
                
                const result = await Promise.race([
                    CoreApi.post(SEARCH_ENDPOINT, envelope),
                    timeoutPromise
                ]);

                console.log('[ApplicationSearchService] Response:', result);
                return result;
            } catch (error) {
                console.error('[ApplicationSearchService] Request error:', error.message);
                throw error;
            }
        }
    };

    global.ApplicationSearchService = ApplicationSearchService;
})(window);
