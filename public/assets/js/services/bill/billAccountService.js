(function (global) {
    const CoreApi = global.CoreApi;
    const Environment = global.Environment || {};

    if (!CoreApi) {
        console.error("CoreApi is not loaded. Ensure services/shared/coreApi.js is included before billAccountService.js.");
        return;
    }

    // Using baseUrlCommon as default fallback if specific bill url isn't defined, or localhost
    const BASE_URL = (Environment.baseUrlCommon || "http://localhost:3306").replace(/\/+$/, "");

    const OLD_API_ENDPOINT = `${BASE_URL}/api/OldAPI`;

    const formatLegacyRequestTime = () => {
        const d = new Date();
        const pad2 = (n) => String(n).padStart(2, "0");
        const mm = pad2(d.getMonth() + 1);
        const dd = pad2(d.getDate());
        const yyyy = d.getFullYear();
        const hh = pad2(d.getHours());
        const mi = pad2(d.getMinutes());
        const ss = pad2(d.getSeconds());
        return `${mm}/${dd}/${yyyy} ${hh}:${mi}:${ss}`;
    };

    const BillAccountService = {
        /**
         * Get Bill Account Application details
         * @param {object} requestData - { ApplicationID, AccountID, OperatorID, Direction, OurBranchID, BankID }
         * @returns {Promise} Normalized response
         */
        getAccountApplication(requestData) {
            // FormID matches the stored procedure name as per user request
            console.log("[BillAccountService] getAccountApplication called with:", requestData);
            const envelope = CoreApi.makeRequestEnvelope("p_GetAccountApplication", requestData);
            console.log("[BillAccountService] Request envelope:", envelope);
            console.log("[BillAccountService] Posting to:", OLD_API_ENDPOINT);

            const promise = CoreApi.post(OLD_API_ENDPOINT, envelope);
            promise.then(response => {
                console.log("[BillAccountService] getAccountApplication response:", response);
            }).catch(error => {
                console.error("[BillAccountService] getAccountApplication error:", error);
            });

            return promise;
        },

        /**
         * Get Bill Application details using p_GetBillApplication stored procedure
         * @param {object} requestData - { ApplicationID, OperatorID, Direction, OurBranchID, BankID }
         * @returns {Promise} Normalized response
         */
        getBillApplication(requestData) {
            console.log("[BillAccountService] getBillApplication called with:", requestData);
            const envelope = CoreApi.makeRequestEnvelope("p_GetBillApplication", requestData);
            console.log("[BillAccountService] Request envelope:", envelope);
            console.log("[BillAccountService] Posting to:", OLD_API_ENDPOINT);

            const promise = CoreApi.post(OLD_API_ENDPOINT, envelope);
            promise.then(response => {
                console.log("[BillAccountService] getBillApplication response:", response);
            }).catch(error => {
                console.error("[BillAccountService] getBillApplication error:", error);
            });

            return promise;
        },

        /**
         * Add/Edit Bill Account Application (save)
         * Expected by backend: dbo.p_AddEditAccountApplication
         * @param {object} requestData - stored procedure params
         * @returns {Promise} Normalized response
         */
        addEditAccountApplication(requestData) {
            const formId = "dbo.p_AddEditAccountApplication";
            console.log("[BillAccountService] addEditAccountApplication called with:", requestData);

            const envelope = CoreApi.makeRequestEnvelope(formId, requestData, "PROJECT_KAIRO");

            // Align with sample request format used across this codebase.
            envelope.RequestID = formId;
            envelope.FormId = formId;
            envelope.FormID = formId;
            envelope.RequestTime = formatLegacyRequestTime();
            envelope.AppName = "PROJECT_KAIRO";
            envelope.Checksum = envelope.Checksum || "";

            console.log("[BillAccountService] addEditAccountApplication envelope:", envelope);
            return CoreApi.post(OLD_API_ENDPOINT, envelope);
        },

        /**
         * Delete Bill Account Application
         * Expected by backend: dbo.p_DeleteAccountApplication
         * @param {object} requestData - { ApplicationID, OurBranchID, AccountID }
         * @returns {Promise} Normalized response
         */
        deleteAccountApplication(requestData) {
            const formId = "dbo.p_DeleteAccountApplication";
            console.log("[BillAccountService] deleteAccountApplication called with:", requestData);

            const envelope = CoreApi.makeRequestEnvelope(formId, requestData, "PROJECT_KAIRO");

            envelope.RequestID = formId;
            envelope.FormId = formId;
            envelope.FormID = formId;
            envelope.RequestTime = formatLegacyRequestTime();
            envelope.AppName = "PROJECT_KAIRO";
            envelope.Checksum = envelope.Checksum || "";

            console.log("[BillAccountService] deleteAccountApplication envelope:", envelope);
            return CoreApi.post(OLD_API_ENDPOINT, envelope);
        },

        /**
         * Builds the correct search request envelope using p_GetSearchResult procedure
         * @param {string} tableId - Table identifier (ApplicationID, ClientID, BranchID, ProductID, AccountID)
         * @param {string} searchTerm - Search term to use in WHERE clause (empty for all)
         * @param {string} appName - Application name for search
         * @returns {object} Search request envelope
         */
        buildSearchEnvelope(tableId, searchTerm, appName, prevOrNext = 0) {
            const operatorId = this.getOperatorId();
            const branchId = this.getBranchId();

            // Normalize tableId to expected column names used by the stored procedure
            const columnMap = {
                'branchid': 'BranchID',
                'branchId': 'BranchID',
                'branch': 'BranchID',
                'clientid': 'ClientID',
                'clientid': 'ClientID',
                'productid': 'ProductID',
                'accountid': 'AccountID',
                'applicationid': 'ApplicationID',
                'application': 'ApplicationID',
                // Ensure BDApplicationID table searches on ApplicationID column
                'bdapplicationid': 'ApplicationID'
            };

            const normalizedKey = (tableId || '').toString();
            const lookupKey = normalizedKey.toLowerCase();
            const columnName = columnMap[lookupKey] || tableId;

            // Build WHERE clause
            let whereStmt = "";
            // Only add WHERE clause if searchTerm is not empty/null/undefined and not "%"
            if (searchTerm && searchTerm.trim() !== "" && searchTerm !== "%") {
                whereStmt = `${columnName} like '%${searchTerm}%'`;
            } else {
                whereStmt = ""; // As per user snippet @WhereStmt=N''
            }

            // AdvFilterString: For BDApplicationID, scope by OurBranchID per legacy usage
            const isBDApplicationTable = (tableId || '').toString().toLowerCase() === 'bdapplicationid';
            const advFilterString = isBDApplicationTable ? `OurBranchID='${branchId}'` : "";

            const requestData = {
                TableID: tableId,
                AdvFilterString: advFilterString,
                WhereStmt: whereStmt,
                PrevOrNext: prevOrNext,
                RefID: null,
                SearchKey: null,
                OperatorID: operatorId,
                ModuleID: isBDApplicationTable ? 9917 : 8437,
                OurBranchID: branchId,
                LanguageID: "en"
            };

            console.log("[BillAccountService] built requestData:", JSON.stringify(requestData, null, 2));

            const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);
            // Log the actual envelope to verify against user snippet (though envelope structure depends on CoreApi)
            console.log("[BillAccountService] Search envelope generated");
            return envelope;
        },

        getOperatorId() {
            try {
                const session = global.AuthService?.getSession?.();
                const rawSession = session || JSON.parse(localStorage.getItem('nimble_auth_session') || '{}');

                const opId = rawSession?.operatorId ||
                    rawSession?.operatorID ||
                    rawSession?.OperatorId ||
                    rawSession?.OperatorID ||
                    rawSession?.UserID ||
                    rawSession?.userId ||
                    localStorage.getItem("OperatorID");

                if (!opId) {
                    console.warn("[BillAccountService] Warning: No OperatorID found in session ('nimble_auth_session').");
                }
                return opId;
            } catch (err) {
                console.error("[BillAccountService] Error getting OperatorID:", err);
                return null;
            }
        },

        getBranchId() {
            try {
                // Prefer current form's BranchID/ HeaderBranchID if present
                const formBranch = document?.querySelector?.('[name="HeaderBranchID"]')?.value
                    || document?.querySelector?.('[name="BranchID"]')?.value;
                if (formBranch && formBranch.trim() !== "") {
                    return formBranch.trim();
                }

                const session = global.AuthService?.getSession?.();
                return session?.branchId || session?.branchID || "0101";
            } catch {
                return "0101";
            }
        },

        async searchBranches(searchTerm, prevOrNext = 0) {
            console.log("[BillAccountService] searchBranches called with:", searchTerm, "prevOrNext:", prevOrNext);
            const envelope = this.buildSearchEnvelope("branchId", searchTerm, "BRANCH_DATA", prevOrNext);
            console.log("[BillAccountService] searchBranches envelope:", JSON.stringify(envelope, null, 2));
            // First attempt
            try {
                let response = await CoreApi.post(OLD_API_ENDPOINT, envelope);
                console.log("[BillAccountService] searchBranches response:", JSON.stringify(response, null, 2));

                // If server complains about invalid column name, try a few common alternatives
                if (!response?.success && /Invalid column name/i.test(response?.message || '')) {
                    console.warn('[BillAccountService] searchBranches: server reported invalid column; attempting fallback columns');
                    const candidates = ['OurBranchID', 'Code', 'BranchCode', 'Branch_ID', 'BRANCHID', 'branch_code'];
                    for (const col of candidates) {
                        const retryEnv = JSON.parse(JSON.stringify(envelope));
                        retryEnv.RequestData.WhereStmt = `${col} like '%${searchTerm}%'`;
                        console.log(`[BillAccountService] searchBranches retry with column: ${col}`);
                        response = await CoreApi.post(OLD_API_ENDPOINT, retryEnv);
                        console.log('[BillAccountService] retry response:', JSON.stringify(response, null, 2));
                        if (response?.success) {
                            return response;
                        }
                    }
                }

                return response;
            } catch (err) {
                console.error("[BillAccountService] searchBranches error:", err);
                // Re-throw so callers can handle
                throw err;
            }
        },

        async searchClients(searchTerm, prevOrNext = 0) {
            console.log("[BillAccountService] searchClients called with:", searchTerm, "prevOrNext:", prevOrNext);
            const envelope = this.buildSearchEnvelope("clientId", searchTerm, "CLIENT_DATA", prevOrNext);
            console.log("[BillAccountService] searchClients envelope:", JSON.stringify(envelope, null, 2));
            try {
                let response = await CoreApi.post(OLD_API_ENDPOINT, envelope);
                console.log("[BillAccountService] searchClients response:", JSON.stringify(response, null, 2));
                if (!response?.success && /Invalid column name/i.test(response?.message || '')) {
                    console.warn('[BillAccountService] searchClients: server reported invalid column; attempting fallback columns');
                    const candidates = ['ClientID', 'Name', 'ClientName', 'CLIENTID'];
                    for (const col of candidates) {
                        const retryEnv = JSON.parse(JSON.stringify(envelope));
                        retryEnv.RequestData.WhereStmt = `${col} like '%${searchTerm}%'`;
                        console.log(`[BillAccountService] searchClients retry with column: ${col}`);
                        response = await CoreApi.post(OLD_API_ENDPOINT, retryEnv);
                        console.log('[BillAccountService] retry response:', JSON.stringify(response, null, 2));
                        if (response?.success) return response;
                    }
                }
                return response;
            } catch (err) {
                console.error("[BillAccountService] searchClients error:", err);
                throw err;
            }
        },

        async searchProducts(searchTerm, prevOrNext = 0) {
            console.log("[BillAccountService] searchProducts called with:", searchTerm, "prevOrNext:", prevOrNext);
            const envelope = this.buildSearchEnvelope("productId", searchTerm, "PRODUCT_DATA", prevOrNext);
            console.log("[BillAccountService] searchProducts envelope:", JSON.stringify(envelope, null, 2));
            try {
                let response = await CoreApi.post(OLD_API_ENDPOINT, envelope);
                console.log("[BillAccountService] searchProducts response:", JSON.stringify(response, null, 2));
                if (!response?.success && /Invalid column name/i.test(response?.message || '')) {
                    console.warn('[BillAccountService] searchProducts: server reported invalid column; attempting fallback columns');
                    const candidates = ['ProductID', 'ProductCode', 'Code', 'ProductName'];
                    for (const col of candidates) {
                        const retryEnv = JSON.parse(JSON.stringify(envelope));
                        retryEnv.RequestData.WhereStmt = `${col} like '%${searchTerm}%'`;
                        console.log(`[BillAccountService] searchProducts retry with column: ${col}`);
                        response = await CoreApi.post(OLD_API_ENDPOINT, retryEnv);
                        console.log('[BillAccountService] retry response:', JSON.stringify(response, null, 2));
                        if (response?.success) return response;
                    }
                }
                return response;
            } catch (err) {
                console.error("[BillAccountService] searchProducts error:", err);
                throw err;
            }
        },

        async searchAccounts(searchTerm, prevOrNext = 0) {
            console.log("[BillAccountService] searchAccounts called with:", searchTerm, "prevOrNext:", prevOrNext);
            const envelope = this.buildSearchEnvelope("accountId", searchTerm, "ACCOUNT_DATA", prevOrNext);
            console.log("[BillAccountService] searchAccounts envelope:", JSON.stringify(envelope, null, 2));
            try {
                let response = await CoreApi.post(OLD_API_ENDPOINT, envelope);
                console.log("[BillAccountService] searchAccounts response:", JSON.stringify(response, null, 2));
                if (!response?.success && /Invalid column name/i.test(response?.message || '')) {
                    console.warn('[BillAccountService] searchAccounts: server reported invalid column; attempting fallback columns');
                    const candidates = ['AccountID', 'AcctID', 'AccountNo', 'AccountNumber'];
                    for (const col of candidates) {
                        const retryEnv = JSON.parse(JSON.stringify(envelope));
                        retryEnv.RequestData.WhereStmt = `${col} like '%${searchTerm}%'`;
                        console.log(`[BillAccountService] searchAccounts retry with column: ${col}`);
                        response = await CoreApi.post(OLD_API_ENDPOINT, retryEnv);
                        console.log('[BillAccountService] retry response:', JSON.stringify(response, null, 2));
                        if (response?.success) return response;
                    }
                }
                return response;
            } catch (err) {
                console.error("[BillAccountService] searchAccounts error:", err);
                throw err;
            }
        },

        async searchApplications(searchTerm, prevOrNext = 0) {
            console.log("[BillAccountService] searchApplications called with:", searchTerm, "prevOrNext:", prevOrNext);
            // Use TableID BDApplicationID (as per legacy), but search on ApplicationID column
            const envelope = this.buildSearchEnvelope("BDApplicationID", searchTerm, "BDApplicationID", prevOrNext);
            console.log("[BillAccountService] searchApplications envelope:", JSON.stringify(envelope, null, 2));
            try {
                let response = await CoreApi.post(OLD_API_ENDPOINT, envelope);
                console.log("[BillAccountService] searchApplications response:", JSON.stringify(response, null, 2));
                if (!response?.success && /Invalid column name/i.test(response?.message || '')) {
                    console.warn('[BillAccountService] searchApplications: server reported invalid column; attempting fallback columns');
                    const candidates = ['ApplicationID', 'SerialID', 'AppID'];
                    for (const col of candidates) {
                        const retryEnv = JSON.parse(JSON.stringify(envelope));
                        retryEnv.RequestData.WhereStmt = `${col} like '%${searchTerm}%'`;
                        console.log(`[BillAccountService] searchApplications retry with column: ${col}`);
                        response = await CoreApi.post(OLD_API_ENDPOINT, retryEnv);
                        console.log('[BillAccountService] retry response:', JSON.stringify(response, null, 2));
                        if (response?.success) return response;
                    }
                }
                return response;
            } catch (err) {
                console.error("[BillAccountService] searchApplications error:", err);
                throw err;
            }
        }
    };

    global.BillAccountService = BillAccountService;
})(window);
