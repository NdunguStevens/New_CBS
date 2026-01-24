// Loan Application Service (Workflow)
(function (global) {
  const CoreApi = global.CoreApi;
  const BASE_URL = (Environment.baseUrlCommon || "http://localhost:5000").replace(/\/+$/, "");

  const LoanApplicationService = {
    /**
     * Get workflow loan applications
     * @param {Object} requestData - { OurBranchID, ApplicationID, OperatorID }
     * @returns {Promise<Object>} Normalized response with loan application data
     */
    getWFLoanApplications(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetWFLoanApplications", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Create a new loan application using the unified Add/Edit SP
     * @param {Object} requestData - Loan application details
     * @returns {Promise<Object>} Normalized response
     */
    createLoanApplication(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddEditWFLoanApplications", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Update an existing loan application using the unified Add/Edit SP
     * @param {Object} requestData - Updated loan application details
     * @returns {Promise<Object>} Normalized response
     */
    updateLoanApplication(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddEditWFLoanApplications", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Delete (Reject) a loan application using p_RejectWFLoanApplication
     * @param {Object} requestData - Full rejection payload
     * @returns {Promise<Object>} Normalized response
     */
    deleteLoanApplication(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_RejectWFLoanApplication", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Alter a loan application
     * @param {Object} requestData - { ApplicationID, OurBranchID, OperatorID }
     * @returns {Promise<Object>} Normalized response
     */
    alterLoanApplication(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AlterLoanApplication", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    }
  };

  global.LoanApplicationService = LoanApplicationService;
})(window);
