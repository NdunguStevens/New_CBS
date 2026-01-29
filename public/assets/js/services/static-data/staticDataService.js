(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error(
      "CoreApi is not loaded. Ensure services/shared/coreApi.js is included before staticDataService.js."
    );
    return;
  }

  // Static Data tends to live under the same gateway as common/system codes in this project.
  const BASE_URL = (
    Environment.baseUrlCommon ||
    Environment.baseUrlSystemCodes ||
    "http://localhost:5059"
  ).replace(/\/+$/g, "");

  const OLD_API_ENDPOINT = `${BASE_URL}/api/OldAPI`;
  const APP_NAME = Environment.appName || "PROJECT_KAIRO";

  /**
   * Generic helper for Static Data screens that talk to OldAPI.
   * @param {string} formID Backend form/procedure ID (e.g. "dbo.p_SomeProc")
   * @param {object} requestData Payload
   * @param {string|null} appName Optional AppName override
   */
  function postOldApi(formID, requestData = {}, appName = null) {
    const envelope = CoreApi.makeRequestEnvelope(formID, requestData, appName);
    return CoreApi.post(OLD_API_ENDPOINT, envelope);
  }

  const svc = (global.StaticDataService = global.StaticDataService || {});

  // Base helper
  svc.postOldApi = postOldApi;

  // ============================
  // Insurance Policy
  // ============================
  svc.getInsurancePolicy = function getInsurancePolicy(PolicyNo) {
    return postOldApi("dbo.P_GetInsurancePolicy", { PolicyNo }, APP_NAME);
  };

  svc.addEditInsurancePolicy = function addEditInsurancePolicy(payload) {
    return postOldApi("dbo.P_AddEditInsurancePolicy", payload || {}, APP_NAME);
  };

  svc.deleteInsurancePolicy = function deleteInsurancePolicy(PolicyNo) {
    return postOldApi("dbo.P_DeleteInsurancePolicy", { PolicyNo }, APP_NAME);
  };

  // ============================
  // Contact Person
  // ============================
  svc.getContactPerson = function getContactPerson(ContactPersonID, Direction = 0) {
    return postOldApi(
      "dbo.p_GetContactPerson",
      { ContactPersonID, Direction },
      APP_NAME
    );
  };

  svc.addEditContactPerson = function addEditContactPerson(payload) {
    return postOldApi("dbo.P_AddEditContactPerson", payload || {}, APP_NAME);
  };

  svc.deleteContactPerson = function deleteContactPerson(ContactPersonID) {
    return postOldApi("dbo.P_DeleteContactPerson", { ContactPersonID }, APP_NAME);
  };

  // ============================
  // Location
  // ============================
  svc.getLocation = function getLocation(LocationID, Direction = 0) {
    return postOldApi("dbo.P_GetLocation", { LocationID, Direction }, APP_NAME);
  };

  svc.addEditLocation = function addEditLocation(payload) {
    return postOldApi("dbo.P_AddEditLocation", payload || {}, APP_NAME);
  };

  svc.deleteLocation = function deleteLocation(LocationID) {
    return postOldApi("dbo.P_DeleteLocation", { LocationID }, APP_NAME);
  };

  // ============================
  // Vendors
  // ============================
  svc.getVendors = function getVendors(requestData) {
    return postOldApi("dbo.p_GetVendors", requestData || {}, APP_NAME);
  };

  // NOTE: Some deployments reject extra keys with "too many arguments".
  // Keep payload minimal and aligned to the procedure parameter list.
  svc.addEditVendors = function addEditVendors(requestData) {
    return postOldApi("dbo.p_AddEditVendors", requestData || {}, APP_NAME);
  };

  // ============================
  // Loan Analysis
  // ============================
  svc.getLoanAnalysis = function getLoanAnalysis(requestData) {
    return postOldApi("dbo.p_GetLoanAnalysis", requestData || {}, APP_NAME);
  };

  // ============================
  // Identity Types
  // ============================
  svc.getIdentityType = function getIdentityType(requestData) {
    return postOldApi("dbo.p_GetIdentityType", requestData || {}, APP_NAME);
  };

  svc.addEditIdentityTypes = function addEditIdentityTypes(payload) {
    return postOldApi("dbo.p_AddEditIdentityTypes", payload || {}, APP_NAME);
  };

  // ============================
  // Third Party Provider
  // ============================
  svc.getThirdPartyProvider = function getThirdPartyProvider(requestData) {
    return postOldApi("dbo.p_GetThirdPartyProvider", requestData || {}, APP_NAME);
  };

  // ============================
  // Custodian
  // ============================
  svc.getCustodian = function getCustodian(CustodianID, Direction = 0) {
    return postOldApi(
      "dbo.P_GetCustodian",
      { CustodianID, Direction },
      APP_NAME
    );
  };

  svc.addEditCustodian = function addEditCustodian(payload) {
    return postOldApi("dbo.P_AddEditCustodian", payload || {}, APP_NAME);
  };

  svc.deleteCustodian = function deleteCustodian(CustodianID) {
    return postOldApi("dbo.P_DeleteCustodian", { CustodianID }, APP_NAME);
  };

  // ============================
  // Insurance Code
  // ============================
  /**
   * Fetch Insurance Code details by InsuranceCode
   * @param {string} InsuranceCode
   * @returns {Promise}
   */
  svc.getInsuranceCode = function getInsuranceCode(InsuranceCode) {
    // IMPORTANT:
    // Some deployments require @InsuranceCode to always be supplied.
    // NOTE: CoreApi envelope builders may drop null/undefined keys.
    // Always pass a string value to ensure the parameter is supplied.
    const code = InsuranceCode == null ? "" : String(InsuranceCode);
    return postOldApi("dbo.P_GetInsuranceCode", { InsuranceCode: code }, APP_NAME);
  };

  svc.addEditInsuranceCode = function addEditInsuranceCode(payload) {
    return postOldApi("dbo.P_AddEditInsuranceCode", payload || {}, APP_NAME);
  };

  svc.deleteInsuranceCode = function deleteInsuranceCode(InsuranceCode) {
    return postOldApi("dbo.P_DeleteInsuranceCode", { InsuranceCode }, APP_NAME);
  };
})(window);