(function (global) {
  const CoreApi = global.CoreApi;
  const BASE_URL = (Environment.baseUrlCommon || "http://localhost:3306").replace(/\/+$/, "");

  const OverdraftService = {
    /**
     * Fetch overdraft application data from backend
     * @param {Object} requestData - { OurBranchID, AccountID, ApplicationID, OperatorID, Direction }
     * @returns {Promise<Object>} Normalized response
     */
    getOverdraftApplication(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetOverDraftApplication", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Fetch overdraft application interest rate data from backend
     * @param {Object} requestData - { OurBranchID, AccountID, ApplicationID, TrxTypeID, EffectiveDate, RefNo, OperatorID, Direction }
     * @returns {Promise<Object>} Normalized response
     */
    getODApplicationInterestRate(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetODApplicationInterestRate", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },

    /**
     * Fetch overdraft application guarantors data from backend
     * @param {Object} requestData - { ModuleID, OurBranchID, AccountID, ApplicationID, GuarantorID, OperatorID, Direction }
     * @returns {Promise<Object>} Normalized response
     */
    getODApplicationGuarantors(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetODApplicationGuarantors", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    }
  };

  global.OverdraftService = OverdraftService;
})(window);
