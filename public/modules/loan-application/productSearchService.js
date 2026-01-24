/**
 * Product Search Service
 * Handles API calls for searching products
 */

const ProductSearchService = (function() {
    
    const resolveOldApiEndpoint = () => {
        try {
            const Environment = window.Environment || {};
            if (Environment.useLocalOldApiProxy === true) return '/api/OldAPI';
            const base = (Environment.baseUrlCommon || "").toString().replace(/\/+$/, "");
            return base ? `${base}/api/OldAPI` : '/api/OldAPI';
        } catch {
            return '/api/OldAPI';
        }
    };

    /**
     * Search products using the backend API
     * @param {Object} criteria - Search criteria
     * @returns {Promise<Array>} Array of product objects
     */
    async function searchProducts(criteria) {
        try {
            console.log('Searching products with criteria:', criteria);

            // Get user session data
            const userBranchID = sessionStorage.getItem('userBranchID') || '0603';
            const operatorID = sessionStorage.getItem('operatorID') || 'web_portal';

            // Build WhereStmt
            let whereConditions = [];
            if (criteria.productId) {
                 whereConditions.push(`ProductID LIKE '%${criteria.productId}%'`);
            }
            if (criteria.productName) {
                 whereConditions.push(`ProductName LIKE '%${criteria.productName}%'`);
            }
            if (criteria.exactProductId) {
                 // Use exact match
                 whereConditions.push(`ProductID='${criteria.exactProductId}'`);
            }

            // Build request data matching the exact API structure
            // Relax filter to ensure we find the product regardless of branch context
            // Just use ProductTypeID='LN' to ensure it's a loan product
            const requestData = {
                TableID: 'WFAdvProductID',
                AdvFilterString: `ProductTypeID='LN'`, 
                WhereStmt: whereConditions.join(' AND '),
                PrevOrNext: '1',
                RefID: '',
                OperatorID: operatorID,
                ModuleID: 7035,
                OurBranchID: userBranchID
            };

            // Create request envelope
            const requestEnvelope = {
                RequestID: 'p_GetSearchResult',
                FormID: 'p_GetSearchResult',
                RequestData: requestData,
                RequestTime: new Date().toISOString(),
                AppName: 'CLIENT_DATA',
                Checksum: ''
            };

            console.log('Product search request envelope:', requestEnvelope);

            // Call the API using CoreApi
            const endpoint = resolveOldApiEndpoint();
            console.log('Using endpoint:', endpoint);
            
            const response = await Promise.race([
                window.CoreApi ? 
                    window.CoreApi.post(endpoint, requestEnvelope) :
                    fetch(endpoint, {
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

            console.log('Product search API response:', response);

            // Extract results from response
            if (response && response.Details) {
                return response.Details;
            }

            return [];

        } catch (error) {
            console.error('Error in searchProducts:', error);
            throw error;
        }
    }

    // Public API
    return {
        searchProducts
    };
})();
