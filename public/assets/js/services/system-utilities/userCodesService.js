(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error("CoreApi is not loaded. Ensure services/shared/coreApi.js is included before userCodesService.js.");
    return;
  }

  const BASE_URL = (Environment.baseUrlCommon || Environment.baseUrlSystemCodes || "http://localhost:5059").replace(/\/+$/, "");
  const OLD_API_ENDPOINT = `${BASE_URL}/api/OldAPI`;
  const APP_NAME = "PROJECT_KAIRO";

  function postOldApi(formID, requestData) {
    const envelope = CoreApi.makeRequestEnvelope(formID, requestData || {}, APP_NAME);
    return CoreApi.post(OLD_API_ENDPOINT, envelope);
  }

  const SystemUtilitiesService = {
    /**
     * Get user codes record
     * OldAPI SP: dbo.p_GetUserCodes
     * @param {object} requestData - { OurBranchID, ID, OperatorID }
     * @returns {Promise<{success:boolean, code:string, message:string, data:any}>}
     */
    getUserCodes(requestData) {
      return postOldApi("dbo.p_GetUserCodes", requestData);
    },

    /**
     * Add or Edit user codes record
     * OldAPI SP: dbo.p_AddEditUserCodes
     * @param {object} requestData - { OurBranchID, OperatorID, ID, Description, Remarks, CreatedBy, CreatedOn, ModifiedBy, ModifiedOn, SupervisedBy, SupervisedOn, NewRecord, ModuleID, DetailRecords }
     * @returns {Promise<{success:boolean, code:string, message:string, data:any}>}
     */
    addEditUserCodes(requestData) {
      return postOldApi("dbo.p_AddEditUserCodes", requestData);
    },
  };

  global.SystemUtilitiesService = SystemUtilitiesService;
})(window);
