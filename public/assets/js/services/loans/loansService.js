(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  const BASE_URL = (Environment.baseUrlLoans || Environment.baseUrlCommon || "http://localhost:XXXX").replace(/\/+$/, "");
  const LOANS_ENDPOINT = `${BASE_URL}/api/OldAPI`;

  const LoansService = {
    getLoan(requestData) {
      const formId = "dbo.p_GetLoan";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(LOANS_ENDPOINT, envelope);
    }
  };

  global.LoansService = LoansService;
})(window);
