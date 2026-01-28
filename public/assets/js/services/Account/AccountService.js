(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  const BASE_URL = (Environment.baseUrlAccount || Environment.baseUrlCommon || "http://localhost:XXXX").replace(/\/+$/, "");
  const ACCOUNT_ENDPOINT = `${BASE_URL}/api/OldAPI`;

  const AccountService = {
    getAccount(requestData) {
      const formId = "dbo.p_GetAccountCustomers";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    saveAccount(requestData) {
      const formId = "dbo.p_AddEditAccountCustomers";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getAccountOpeningDetails(requestData) {
      const formId = "dbo.p_GetAccountOpeningDetails";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getAccountDocuments(requestData) {
      const formId = "dbo.p_GetAccountDocuments";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    addEditAccountDocuments(requestData) {
      const formId = "dbo.p_AddEditAccountDocuments";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getUnClearBalance(requestData) {
      const formId = "dbo.p_GetUnClearBalance";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getUnsupervised(requestData) {
      const formId = "dbo.p_GetUnsupervised";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getAccountFreezeTrx(requestData) {
      const formId = "dbo.p_GetAccountFreezeTrx";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getPendingCharges(requestData) {
      const formId = "dbo.p_GetPendingCharges";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getODAccountDetail(requestData) {
      const formId = "dbo.p_GetODAccountDetail";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getAccountOperatedBy(requestData) {
      const formId = "dbo.p_GetAccountOperatedBy";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getSignatoryTypes(requestData) {
      const formId = "dbo.p_getSignatoryTypes";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },


    addEditChequeBookRequests(requestData) {
      const formId = "dbo.p_AddEditChequeBookRequests";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    }
  };

  global.AccountService = AccountService;
})
(window);

