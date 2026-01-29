/**
 * Microfinance Service
 * Handles all microfinance-related API operations including:
 * - Exit Types
 * - Other microfinance operations
 */
(function (global) {
  const CoreApi = global.CoreApi;
  const BASE_URL = (Environment.baseUrlCommon || "http://localhost:8080").replace(/\/+$/, "");

  const MicrofinanceService = {
    /**
     * Get Exit Types - Retrieves exit types data
     * @param {Object} requestData - { OurBranchID, BankID, ExitTypeID, OperatorID, Direction }
     * @returns {Promise<Object>} Normalized response with exit types data
     */
    getExitTypes(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetExitTypes", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    }
  };

  global.MicrofinanceService = MicrofinanceService;

  console.log('✅ MicrofinanceService loaded');
})(window);
