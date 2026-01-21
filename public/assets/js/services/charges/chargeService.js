/**
 * Charge Service
 * Handles all API calls related to charge maintenance
 */
(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  const BASE_URL = (Environment.baseUrlCharges || Environment.baseUrlCommon || "http://localhost:XXXX").replace(/\/+$/, "");
  const CHARGES_ENDPOINT = `${BASE_URL}/api/OldAPI`;

  const ChargeService = {
    /**
     * Get charge details by Charge ID
     * @param {Object} requestData - { ChargeID, BankID, OurBranchID, OperatorID, Direction }
     * @returns {Promise} API response with charge data
     */
    getCharge(requestData) {
      const formId = "dbo.p_GetCharge";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(CHARGES_ENDPOINT, envelope);
    },

    /**
     * Create a new charge
     * @param {Object} requestData - Charge data object
     * @returns {Promise} API response
     */
    createCharge(requestData) {
      const formId = "dbo.p_CreateCharge";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(CHARGES_ENDPOINT, envelope);
    },

    /**
     * Update an existing charge
     * @param {Object} requestData - Charge data object
     * @returns {Promise} API response
     */
    updateCharge(requestData) {
      const formId = "dbo.p_UpdateCharge";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(CHARGES_ENDPOINT, envelope);
    },

    /**
     * Delete a charge
     * @param {Object} requestData - { ChargeID, BankID, OurBranchID, OperatorID }
     * @returns {Promise} API response
     */
    deleteCharge(requestData) {
      const formId = "dbo.p_DeleteCharge";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(CHARGES_ENDPOINT, envelope);
    },

    /**
     * Search charges
     * @param {Object} requestData - Search criteria
     * @returns {Promise} API response with search results
     */
    searchCharges(requestData) {
      const formId = "dbo.p_SearchCharges";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(CHARGES_ENDPOINT, envelope);
    }
  };

  global.ChargeService = ChargeService;
})(window);
