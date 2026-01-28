/**
 * Client Search Service
 * Handles API calls for searching clients in Loan Application
 */

(function (global) {
    const CoreApi = global.CoreApi;
    const Environment = global.Environment || {};

    if (!CoreApi) {
        console.error("CoreApi is not loaded. Ensure services/shared/coreApi.js is included before clientSearchService.js.");
        return;
    }

    const BASE_URL = (Environment.baseUrl || "http://172.16.2.31:3306").replace(/\/+$/, "");
    const SEARCH_ENDPOINT = `${BASE_URL}/api/OldAPI`;

    const ClientSearchService = {
        /**
         * Search for clients using p_GetSearchResult with WFClientExistID
         * @param {Object} searchCriteria - Search parameters (optional)
         * @returns {Promise} API response
         */
        async searchClients(searchCriteria = {}) {
            // Build WhereStmt based on criteria
            let whereConditions = [];
            
            if (searchCriteria.clientId) {
                const operator = searchCriteria.clientIdOperator || 'like';
                if (operator === 'like') whereConditions.push(`ClientID LIKE '%${searchCriteria.clientId}%'`);
                else if (operator === 'equals') whereConditions.push(`ClientID='${searchCriteria.clientId}'`);
            }
            
            if (searchCriteria.clientName) {
                const operator = searchCriteria.clientNameOperator || 'like';
                if (operator === 'like') whereConditions.push(`Name LIKE '%${searchCriteria.clientName}%'`);
                else if (operator === 'equals') whereConditions.push(`Name='${searchCriteria.clientName}'`);
            }

            const requestData = {
                TableID: "WFClientExistID",
                AdvFilterString: "",
                WhereStmt: whereConditions.join(' AND '),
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
                setTimeout(() => reject(new Error(`Client search timeout (>30000ms)`)), 30000)
            );

            try {
                console.log('[ClientSearchService] Calling API with:', envelope);
                
                const result = await Promise.race([
                    CoreApi.post(SEARCH_ENDPOINT, envelope),
                    timeoutPromise
                ]);

                console.log('[ClientSearchService] Response:', result);
                return result.Details || [];
            } catch (error) {
                console.error('[ClientSearchService] Request error:', error.message);
                throw error;
            }
        }
    };

    global.ClientSearchService = ClientSearchService;
})(window);
