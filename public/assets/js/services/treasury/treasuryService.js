(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};
  const CONFIG = global.CoreBankingConfig || {};

  if (!CoreApi) {
    console.error(
      "CoreApi is not loaded. Ensure services/shared/coreApi.js is included before services/treasury/treasuryService.js."
    );
    return;
  }

  const BASE_URL = (Environment.baseUrlCommon || "http://localhost:5059").replace(/\/+$/, "");
  const TREASURY_ENDPOINT = `${BASE_URL}/api/OldAPI`;

  const pad2 = (n) => String(n).padStart(2, "0");

  // Format: MM/DD/YYYY HH:mm:ss (matches the sample request)
  const getRequestTime = () => {
    const d = new Date();
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    const yyyy = d.getFullYear();
    const HH = pad2(d.getHours());
    const MM = pad2(d.getMinutes());
    const SS = pad2(d.getSeconds());
    return `${mm}/${dd}/${yyyy} ${HH}:${MM}:${SS}`;
  };

  // Envelope shaped like the sample request (also includes FormID for compatibility)
  const makeTreasuryEnvelope = (formId, requestData = {}) => {
    return {
      RequestID: formId,
      FormId: formId,
      FormID: formId,
      RequestData: requestData,
      RequestTime: getRequestTime(),
      AppName: Environment.appName || CONFIG.appName || "PROJECT_KAIRO",
      Checksum: ""
    };
  };

  const TreasuryService = {
    /**
     * Security Maintenance: Get Security Master (Custom)
     * Stored procedure: dbo.p_getSecurityMasterCustom
     * @param {object} requestData - { BankID, OurBranchID, SerialID, IssueNumber, OperatorID, Direction }
     */
    getSecurityMasterCustom(requestData) {
      const formId = "dbo.p_getSecurityMasterCustom";
      const envelope = makeTreasuryEnvelope(formId, requestData);
      return CoreApi.post(TREASURY_ENDPOINT, envelope);
    },

    /**
     * Money Market Front Office: Get Money Market Deal (Custom)
     * Stored procedure: dbo.p_GetMoneyMarketDealCustom
     * @param {object} requestData - { BankID, ClientBranchID, ClientID, DealNumber, Status, OperatorID, Direction }
     */
    getMoneyMarketDealCustom(requestData) {
      const formId = "dbo.p_GetMoneyMarketDealCustom";
      const envelope = makeTreasuryEnvelope(formId, requestData);
      return CoreApi.post(TREASURY_ENDPOINT, envelope);
    }
  };

  global.TreasuryService = TreasuryService;
})(window);
