/**
 * Group Search Service
 * Handles API calls for searching groups
 */

const GroupSearchService = (function() {
    /**
     * Search groups using the backend API
     * @param {Object} criteria - Search criteria
     * @param {string} criteria.groupId - Group ID to search for
     * @param {string} criteria.groupName - Group name to search for
     * @param {string} criteria.groupIdOperator - Operator for Group ID (Like, Equals, Starts With)
     * @param {string} criteria.groupNameOperator - Operator for Group Name (Like, Equals, Starts With)
     * @returns {Promise<Array>} Array of group objects
     */
    async function searchGroups(criteria) {
        try {
            console.log('Searching groups with criteria:', criteria);

            // Get user session data
            const userBranchID = sessionStorage.getItem('userBranchID') || '0603';
            const operatorID = sessionStorage.getItem('operatorID') || 'web_portal';

            // Build request data matching the exact API structure
            const requestData = {
                TableID: 'GroupID',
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

            console.log('Group search request envelope:', requestEnvelope);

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

            console.log('Group search API response:', response);

            // Extract results from response
            if (response && response.Details) {
                return response.Details;
            }

            return [];

        } catch (error) {
            console.error('Error in searchGroups:', error);
            throw error;
        }
    }

    // Public API
    return {
        searchGroups
    };
})();
