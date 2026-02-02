/**
 * Other Module Service
 * Handles all other module-related API operations including:
 * - Bank Statement Uploading
 * - Other module operations
 */
(function (global) {
  const CoreApi = global.CoreApi;
  const env = global.Environment || {};
  const BASE_URL = (env.baseUrlOtherModules || env.baseUrlCommon || "http://localhost:8080").replace(/\/+$/, "");

  const OtherModuleService = {
    // -------------------------------------------------------------------------
    // Bank Account Maintenance (compat with OtherModulesService)
    // -------------------------------------------------------------------------
    /**
     * Get Bank Account Records
     * @param {Object} requestData - { BankID, OurBranchID, AccountID, OperatorID }
     */
    getBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetRecBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Create Bank Account
     * @param {Object} requestData - Bank account data
     */
    createBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddEditRecBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Update Bank Account
     * @param {Object} requestData - Bank account data
     */
    updateBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddEditRecBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Delete Bank Account
     * @param {Object} requestData - { BankID, OurBranchID, AccountID, UpdateCount }
     */
    deleteBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_DeleteRecBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Synchronize Bank Account
     * @param {Object} requestData - Sync data
     */
    synchronizeBankAccount(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_SyncBankAccount", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Search Records
     * @param {Object} requestData - { TableID, AdvFilterString, WhereStmt, PrevOrNext, RefID, OperatorID, ModuleID, OurBranchID }
     */
    searchRecords(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Purge Reconciliation Data
     * @param {Object} requestData - { BankID, OurBranchID, AccountID, PurgeTypeID, UptoDate, OperatedBy }
     */
    purgeReconciliationData(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_RecPurge", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Get Bank Statement - Retrieves reconciliation bank statement data
     * @param {Object} requestData - { BankID, OurBranchID, BatchNo, OperatorID }
     * @returns {Promise<Object>} Normalized response with bank statement data
     */
    getBankStatement(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetRecBankStatement", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Upload Bank Statement - Uploads bank statement file
     * @param {Object} requestData - Upload request data
     * @returns {Promise<Object>} Normalized response
     */
    uploadBankStatement(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_UploadBankStatement", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Save Bank Statement - Saves bank statement data
     * @param {Object} requestData - Bank statement data to save
     * @returns {Promise<Object>} Normalized response
     */
    saveBankStatement(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_SaveBankStatement", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Delete Bank Statement - Deletes bank statement data
     * @param {Object} requestData - { BankID, OurBranchID, BatchNo, OperatorID }
     * @returns {Promise<Object>} Normalized response
     */
    deleteBankStatement(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_DeleteBankStatement", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Add Bank Statement - Adds new reconciliation bank statement record
     * @param {Object} requestData - Bank statement data to add
     * @returns {Promise<Object>} Normalized response
     */
    addBankStatement(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddRecBankStatement", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Get Bank Auto Reconciliation - Retrieves bank auto reconciliation data
     * @param {Object} requestData - Request data for auto reconciliation
     * @returns {Promise<Object>} Normalized response with bank auto reconciliation data
     */
    getBankAuto(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetBankAuto", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Get Auto Reconciliation - Retrieves auto reconciliation data
     * @param {Object} requestData - { BankID, OurBranchID, AccountID, BatchNo, OperatorID }
     * @returns {Promise<Object>} Normalized response with auto reconciliation data
     */
    getAutoReconciliation(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetAutoReconciliation", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Edit Auto Reconciliation - Edits auto reconciliation batch details
     * @param {Object} requestData - { OurBranchID, AccountID, BatchDetail }
     * @returns {Promise<Object>} Normalized response
     */
    editAutoReconciliation(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_EditAutoReconciliation", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Get Bank Reconciliation Manual - Retrieves manual bank reconciliation data
     * @param {Object} requestData - Request data for manual reconciliation
     * @returns {Promise<Object>} Normalized response with manual reconciliation data
     */
    getBankReconManual(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetBankReconlManual", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Add Bank Reconciliation Manual - Adds/saves manual bank reconciliation data
     * @param {Object} requestData - { BankID, OurBranchID, AccountID, BatchNo, BankStmtDetail, AccountTrxDetail }
     * @returns {Promise<Object>} Normalized response
     */
    addBankReconManual(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddBankReconlManual", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Get Donors - Retrieves funder/donor records
     * @param {Object} requestData - { BankID, OurBranchID, DonorID, OperatorID, Direction }
     * @returns {Promise<Object>} Normalized response
     */
    getDonors(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetDonors", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Add/Edit Donors - Saves funder/donor record
     * @param {Object} requestData - Donor payload
     * @returns {Promise<Object>} Normalized response
     */
    addEditDonors(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddEditDonors", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Delete Donors - Deletes funder/donor record
     * @param {Object} requestData - { BankID, DonorID, NewRecord }
     * @returns {Promise<Object>} Normalized response
     */
    deleteDonors(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_DeleteDonors", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    }
  };

  global.OtherModuleService = OtherModuleService;
  // Compatibility alias used by some modules (e.g., Bank Account Maintenance)
  if (!global.OtherModulesService) {
    global.OtherModulesService = OtherModuleService;
  }

  console.log('✅ OtherModuleService loaded');
})(window);
