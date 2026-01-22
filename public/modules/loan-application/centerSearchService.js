/**
 * Center Search Service
 * Handles API calls for searching centers
 */

const CenterSearchService = (function() {
    /**
     * Search centers using the backend API
     * @param {Object} criteria - Search criteria
     * @param {string} criteria.centerId - Center ID to search for
     * @param {string} criteria.centerName - Center name to search for
     * @param {string} criteria.centerIdOperator - Operator for Center ID (Like, Equals, Starts With)
     * @param {string} criteria.centerNameOperator - Operator for Center Name (Like, Equals, Starts With)
     * @returns {Promise<Array>} Array of center objects
     */
    async function searchCenters(criteria) {
        try {
            console.log('Searching centers with criteria:', criteria);

            // Get user session data
            const userBranchID = sessionStorage.getItem('userBranchID') || '0603';
            const operatorID = sessionStorage.getItem('operatorID') || 'web_portal';

            // Build request data matching the exact API structure
            const requestData = {
                TableID: 'CenterID', // Using CenterID based on the GroupID pattern
                AdvFilterString: '',
                WhereStmt: '',
                PrevOrNext: '1',
                RefID: '',
                OperatorID: operatorID,
                ModuleID: 7035,
                OurBranchID: userBranchID
            };

            // Create request envelope
            const requestID = 'p_GetSearchResult';
            const requestEnvelope = {
                RequestID: requestID,
                FormID: requestID,
                RequestData: requestData,
                RequestTime: new Date().toISOString(),
                AppName: 'CLIENT_DATA',
                Checksum: ''
            };

            console.log('Center search request envelope:', requestEnvelope);

            // Call the API using the OldAPI endpoint
            const response = await Promise.race([
                fetch('/api/OldAPI', {
                    method: 'POST',
                    headers: {
                        'accept': '*/*',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestEnvelope)
                }).then(res => res.json()),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Request timeout')), 30000)
                )
            ]);

            console.log('Center search API response:', response);

            // Extract results from response
            if (response && response.Details) {
                return response.Details;
            }

            return [];

        } catch (error) {
            console.error('Error in searchCenters:', error);
            throw error;
        }
    }

    // Public API
    return {
        searchCenters
    };
})();
