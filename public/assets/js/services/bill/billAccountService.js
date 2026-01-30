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
        getBillApplication(requestData = {}) {
            // Build a legacy-compliant envelope and coerce actual values
            const formId = "dbo.p_GetBillApplication";
            console.log("[BillAccountService] getBillApplication called with:", requestData);

            // Helper to pull from DOM if missing
            const getFormValue = (name) => {
                try { return document?.querySelector?.(`[name="${name}"]`)?.value?.toString()?.trim() || null; } catch { return null; }
            };

            const applicationId = (requestData.ApplicationID ?? getFormValue('HeaderApplicationID') ?? getFormValue('ApplicationID') ?? '').toString().trim();
            const operatorId = (requestData.OperatorID ?? this.getOperatorId() ?? '').toString().trim();
            const ourBranchId = (requestData.OurBranchID ?? getFormValue('HeaderBranchID') ?? getFormValue('BranchID') ?? this.getBranchId() ?? '').toString().trim();
            const bankId = (requestData.BankID ?? '00').toString().trim();
            const direction = Number(requestData.Direction ?? 0) || 0;

            const payload = {
                ApplicationID: applicationId,
                OperatorID: operatorId,
                Direction: direction,
                OurBranchID: ourBranchId,
                BankID: bankId
            };

            console.log("[BillAccountService] getBillApplication payload:", payload);

            const envelope = CoreApi.makeRequestEnvelope(formId, payload, "PROJECT_KAIRO");
            // Align with legacy fields exactly
            envelope.RequestID = formId;
            envelope.FormId = formId;
            envelope.FormID = formId;
            envelope.RequestTime = formatLegacyRequestTime();
            envelope.AppName = "PROJECT_KAIRO";
            envelope.Checksum = envelope.Checksum || "";

            console.log("[BillAccountService] getBillApplication envelope:", JSON.stringify(envelope, null, 2));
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
                'clientId': 'ClientID',
                'approvedclientid': 'ClientID',
                'productid': 'ProductID',
                'accountid': 'AccountID',
                // Support BillAccountID
                'billaccountid': 'AccountID',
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

            // AdvFilterString: For BDApplicationID and ApprovedClientID, scope by OurBranchID
            // For BillAccountID, scope by ClientID passed in extraArgs or handled within method
            const lowerTableId = (tableId || '').toString().toLowerCase();
            const isBranchScoped = ['bdapplicationid', 'approvedclientid'].includes(lowerTableId);

            let advFilterString = "";
            if (isBranchScoped) {
                advFilterString = `OurBranchID='${branchId}'`;
            }

            const requestData = {
                TableID: tableId,
                AdvFilterString: advFilterString,
                WhereStmt: whereStmt,
                PrevOrNext: prevOrNext,
                RefID: null,
                SearchKey: null,
                OperatorID: operatorId,
                ModuleID: (isBranchScoped || lowerTableId === 'billaccountid') ? 9917 : 8437,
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
            // Use 'ApprovedClientID' as per user request to ensure correct lookup
            const envelope = this.buildSearchEnvelope("ApprovedClientID", searchTerm, "CLIENT_DATA", prevOrNext);
            console.log("[BillAccountService] searchClients envelope:", JSON.stringify(envelope, null, 2));
            try {
                const response = await CoreApi.post(OLD_API_ENDPOINT, envelope);
                console.log("[BillAccountService] searchClients response:", JSON.stringify(response, null, 2));
                return response;
            } catch (err) {
                console.error("[BillAccountService] searchClients error:", err);
                throw err;
            }
        },

        async searchBillAccounts(searchTerm, clientId, prevOrNext = 0) {
            console.log("[BillAccountService] searchBillAccounts called with:", searchTerm, "Client:", clientId);
            const envelope = this.buildSearchEnvelope("BillAccountID", searchTerm, "ACCOUNT_DATA", prevOrNext);

            // Override AdvFilterString for BillAccountID to use ClientID
            if (clientId) {
                envelope.RequestData.AdvFilterString = `ClientID='${clientId}'`;
            }

            console.log("[BillAccountService] searchBillAccounts envelope:", JSON.stringify(envelope, null, 2));
            try {
                const response = await CoreApi.post(OLD_API_ENDPOINT, envelope);
                return response;
            } catch (err) {
                console.error("[BillAccountService] searchBillAccounts error:", err);
                throw err;
            }
        },

        async searchApplications(searchTerm, prevOrNext = 0) {
            console.log("[BillAccountService] searchApplications called with:", searchTerm, "prevOrNext:", prevOrNext);
            // Bill Account Application: enforce TableID=ApplicationID with OurBranchID scoping (ModuleID 8437)
            const operatorId = this.getOperatorId();
            const branchId = this.getBranchId();

            let whereStmt = "";
            const term = (searchTerm || "").trim();
            if (term && term !== "%") {
                whereStmt = `ApplicationID like '%${term}%'`;
            }

            const requestData = {
                TableID: "ApplicationID",
                AdvFilterString: `OurBranchID='${branchId}'`,
                WhereStmt: whereStmt,
                PrevOrNext: prevOrNext,
                RefID: null,
                SearchKey: null,
                OperatorID: operatorId,
                ModuleID: 8437,
                OurBranchID: branchId,
                LanguageID: "en"
            };

            console.log("[BillAccountService] searchApplications requestData:", JSON.stringify(requestData, null, 2));
            const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);
            console.log("[BillAccountService] searchApplications envelope generated");

            try {
                const response = await CoreApi.post(OLD_API_ENDPOINT, envelope);
                console.log("[BillAccountService] searchApplications response:", JSON.stringify(response, null, 2));
                return response;
            } catch (err) {
                console.error("[BillAccountService] searchApplications error:", err);
                throw err;
            }
        },

        // Dedicated alias for Bill Account Application to guarantee TableID=ApplicationID
        async searchAccountApplications(searchTerm, prevOrNext = 0) {
            return this.searchApplications(searchTerm, prevOrNext);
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

        async getAccountCustomers(requestData = {}) {
            console.log("[BillAccountService] getAccountCustomers called with:", requestData);
            const formId = "dbo.p_GetAccountCustomers";

            // Default mapping
            const payload = {
                OurBranchID: requestData.OurBranchID || this.getBranchId(),
                AccountID: requestData.AccountID || "",
                ClientID: requestData.ClientID || "",
                OperatorID: requestData.OperatorID || this.getOperatorId(),
                DirectionType: requestData.DirectionType || "0",
                Direction: requestData.Direction || 0,
                PassbookID: requestData.PassbookID || "" // payload snippet shows PassbookID
            };

            const envelope = CoreApi.makeRequestEnvelope(formId, payload, "PROJECT_KAIRO");
            // Standard Legacy Fields
            envelope.RequestID = formId;
            envelope.FormId = formId;

            console.log("[BillAccountService] getAccountCustomers envelope:", JSON.stringify(envelope, null, 2));
            try {
                const response = await CoreApi.post(OLD_API_ENDPOINT, envelope);
                console.log("[BillAccountService] getAccountCustomers response:", JSON.stringify(response, null, 2));
                return response;
            } catch (err) {
                console.error("[BillAccountService] getAccountCustomers error:", err);
                throw err;
            }
        },

        async searchApplications(searchTerm, prevOrNext = 0) {
            console.log("[BillAccountService] searchApplications called with:", searchTerm, "prevOrNext:", prevOrNext);

            // Determine TableID based on current form context
            // Default: "ApplicationID" for Bill Account Application
            let tableId = "ApplicationID";

            // For Bill Inward/Outward Documentary Application AND Bill Contract Maintenance, use "BDApplicationID"
            const currentUrl = (window.location.href || "").toLowerCase();
            if (currentUrl.includes("bill-inward-outward") ||
                currentUrl.includes("documentary-application") ||
                currentUrl.includes("bill-contract-maintenance")) {
                tableId = "BDApplicationID";
                console.log("[BillAccountService] Context: Bill Inward/Outward or Bill Contract Maintenance. Using TableID:", tableId);
            } else {
                console.log("[BillAccountService] Context: Bill Account Application (or default). Using TableID:", tableId);
            }

            // Use TableID BDApplicationID (as per legacy), but search on ApplicationID column
            const envelope = this.buildSearchEnvelope(tableId, searchTerm, "BDApplicationID", prevOrNext);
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
