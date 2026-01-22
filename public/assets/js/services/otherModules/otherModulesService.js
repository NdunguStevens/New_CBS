/**
 * Other Modules Service
 * Handles API operations for Bank Account Maintenance and related modules
 */
(function (global) {
  const CoreApi = global.CoreApi;
  const BASE_URL = (Environment.baseUrlOtherModules || Environment.baseUrlCommon || "http://localhost:5000").replace(/\/+$/, "");

  const OtherModulesService = {
    /**
     * Get Bank Account Records
     * @param {Object} requestData - { BankID, OurBranchID, AccountID, OperatorID }
     * @returns {Promise<{success: boolean, code: string, message: string, data: any}>}
     */
    getBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetRecBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Create Bank Account
     * @param {Object} requestData - Bank account data
     * @returns {Promise<{success: boolean, code: string, message: string, data: any}>}
     */
    createBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddEditRecBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Update Bank Account
     * @param {Object} requestData - Bank account data with ID
     * @returns {Promise<{success: boolean, code: string, message: string, data: any}>}
     */
    updateBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddEditRecBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Delete Bank Account
     * @param {Object} requestData - { BankID, OurBranchID, AccountID, UpdateCount }
     * @returns {Promise<{success: boolean, code: string, message: string, data: any}>}
     */
    deleteBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_DeleteRecBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Synchronize Bank Account
     * @param {Object} requestData - Sync data
     * @returns {Promise<{success: boolean, code: string, message: string, data: any}>}
     */
    synchronizeBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_SyncBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Search Records
     * @param {Object} requestData - { TableID, AdvFilterString, WhereStmt, PrevOrNext, RefID, OperatorID, ModuleID, OurBranchID }
     * @returns {Promise<{success: boolean, code: string, message: string, data: any}>}
     */
    searchRecords(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Purge Reconciliation Data
     * @param {Object} requestData - { BankID, OurBranchID, AccountID, PurgeTypeID, UptoDate, OperatedBy }
     * @returns {Promise<{success: boolean, code: string, message: string, data: any}>}
     */
    purgeReconciliationData(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_RecPurge", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    }
  };

  global.OtherModulesService = OtherModulesService;
})(window);
