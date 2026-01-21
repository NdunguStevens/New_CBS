(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error(
      "CoreApi is not loaded. Ensure services/shared/coreApi.js is included before insurancePolicyService.js."
    );
    return;
  }

  // Static Data tends to live under the same gateway as common/system codes in this project.
  const BASE_URL = (
    Environment.baseUrlCommon ||
    Environment.baseUrlSystemCodes ||
    "http://localhost:5059"
  ).replace(/\/+$/, "");

  const OLD_API_ENDPOINT = `${BASE_URL}/api/OldAPI`;

  /**
   * Generic helper for Static Data screens that talk to OldAPI.
   * @param {string} formID Backend form/procedure ID (e.g. "p_v1_SomeForm")
   * @param {object} requestData Payload
   * @param {string|null} appName Optional AppName override
   */
  async function postOldApi(formID, requestData = {}, appName = null) {
    const envelope = CoreApi.makeRequestEnvelope(formID, requestData, appName);
    return CoreApi.post(OLD_API_ENDPOINT, envelope);
  }

  const StaticDataService = {
    postOldApi,

    /**
     * Get insurance policy details by policy number.
     * Backend contract provided: FormID "dbo.P_GetInsurancePolicy" with RequestData { PolicyNo }.
     */
    getInsurancePolicy(PolicyNo) {
      return postOldApi(
        "dbo.P_GetInsurancePolicy",
        { PolicyNo },
        "PROJECT_KAIRO"
      );
    },

    /**
     * Add/Edit insurance policy.
     * Backend contract provided: FormId "dbo.P_AddEditInsurancePolicy".
     * `payload.NewRecord`: 1 = add, 0 = edit.
     */
    addEditInsurancePolicy(payload) {
      return postOldApi(
        "dbo.P_AddEditInsurancePolicy",
        payload || {},
        "PROJECT_KAIRO"
      );
    },

    /**
     * Delete insurance policy by policy number.
     * Backend contract provided: FormId "dbo.P_DeleteInsurancePolicy" with RequestData { PolicyNo }.
     */
    deleteInsurancePolicy(PolicyNo) {
      return postOldApi(
        "dbo.P_DeleteInsurancePolicy",
        { PolicyNo },
        "PROJECT_KAIRO"
      );
    },

    // Placeholders/examples (wire the correct FormIDs when backend confirms)
    // getNgoById: (NgoId) => postOldApi("p_v1_GetNgo", { NgoId }),
    // saveNgo: (payload) => postOldApi("p_v1_SaveNgo", payload),
    // getInsurancePolicy: (PolicyNo) => postOldApi("p_v1_GetInsurancePolicy", { PolicyNo }),
    // saveInsurancePolicy: (payload) => postOldApi("p_v1_SaveInsurancePolicy", payload),
  };

  global.StaticDataService = StaticDataService;
})(window);
