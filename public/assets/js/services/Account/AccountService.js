(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  const BASE_URL = (Environment.baseUrlAccount || Environment.baseUrlCommon || "http://localhost:XXXX").replace(/\/+$/, "");
  const ACCOUNT_ENDPOINT = `${BASE_URL}/api/OldAPI`;

  const xmlEscape = (value) => {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  };

  const pickFirst = (row, keys, fallback) => {
    if (!row) return fallback;
    for (const key of keys) {
      if (row[key] !== undefined && row[key] !== null) return row[key];
      const matchKey = Object.keys(row).find((k) => k.toLowerCase() === String(key).toLowerCase());
      if (matchKey && row[matchKey] !== undefined && row[matchKey] !== null) return row[matchKey];
    }
    return fallback;
  };

  const buildAccountOperatedByXml = (rows = []) => {
    if (!Array.isArray(rows) || rows.length === 0) return "";

    return rows
      .map((row) => {
        const referenceId = pickFirst(row, ["ReferenceID", "SeqNo", "SequenceNo", "Sequence", "referenceID"], "");
        const signatoryTypeId = pickFirst(row, ["SignatoryTypeID", "SignatoryType", "TypeID", "signatoryTypeID"], "");
        const signatoryId = pickFirst(row, ["SignatoryID", "OperatorID", "ClientSignatoryID", "signatoryID", "operatorID"], "");
        const limit = pickFirst(row, ["Limit", "limit"], "");
        const signatoryName = pickFirst(row, ["SignatoryName", "OperatorName", "ClientSignatoryName", "Name", "signatoryName"], signatoryId);
        const isMandatoryRaw = pickFirst(row, ["IsMendetory", "IsMandatory", "isMandatory", "Mandatory"], false);
        const isMandatory =
          isMandatoryRaw === true ||
          isMandatoryRaw === 1 ||
          isMandatoryRaw === "1" ||
          isMandatoryRaw === "Y" ||
          isMandatoryRaw === "Yes" ||
          isMandatoryRaw === "true";
        const buttonMark = pickFirst(row, ["ButtonMark", "buttonMark"], row?._isNew ? "A" : row?._isModified ? "A" : "");

        return [
          "<dt_AccountOperatedBy>",
          `<ReferenceID>${xmlEscape(referenceId)}</ReferenceID>`,
          `<SignatoryTypeID>${xmlEscape(signatoryTypeId)}</SignatoryTypeID>`,
          `<SignatoryID>${xmlEscape(signatoryId)}</SignatoryID>`,
          `<Limit>${xmlEscape(limit)}</Limit>`,
          `<SignatoryName>${xmlEscape(signatoryName)}</SignatoryName>`,
          `<ButtonMark>${xmlEscape(buttonMark)}</ButtonMark>`,
          `<IsMendetory>${isMandatory}</IsMendetory>`,
          "</dt_AccountOperatedBy>"
        ].join("");
      })
      .join("");
  };

  const accountservice = {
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

    /**
     * Add or edit account signatories (operated by)
     * Accepts either a pre-built DetailRecords XML string or an array of grid rows in `signatories`.
     * @param {Object} requestData - { OurBranchID, AccountID, OperatedBy, OperatedOn, SupervisedBy, UpdateCount, DetailRecords?, signatories? }
     * @returns {Promise} API response
     */
    addEditAccountOperatedBy(requestData = {}) {
      const formId = "dbo.p_AddEditAccountOperatedBy";
      const { signatories, DetailRecords, DetailRecord, ...rest } = requestData;
      const detailRecordsXml = DetailRecords || DetailRecord || buildAccountOperatedByXml(signatories);
      const payload = { ...rest, DetailRecords: detailRecordsXml || "" };
      const envelope = CoreApi.makeRequestEnvelope(formId, payload);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    addEditChequeBookRequests(requestData) {
      const formId = "dbo.p_AddEditChequeBookRequests";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    /**
     * Get account transactions for statement view
     * @param {Object} requestData - { OurBranchID, AccountID, FromDate, ToDate, OperatorID }
     * @returns {Promise} API response with transaction records
     */
    getAccountTransactions(requestData) {
      const formId = "dbo.p_GetAccountTransactions";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    /**
     * Get client portfolio data
     * @param {Object} requestData - { OurBranchID, ClientID, OperatorID, Base }
     * @returns {Promise} API response with portfolio records
     */
    getClientPortfolio(requestData) {
      const formId = "dbo.p_GetClientPortfolio";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getLoanRepaymentDetails(requestData) {
      const formId = "dbo.p_SILoanDetailView";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getDebitInterestWorksheet(requestData) {
      const formId = "dbo.p_GetDebitInterestWorksheet";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getCreditInterestWorksheet(requestData) {
      const formId = "dbo.p_GetCreditInterestWorksheet";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    /**
     * Get account signatories
     * @param {Object} requestData - { OurBranchID, AccountID, OperatorID }
     * @returns {Promise} API response with signatory records
     */
    getAccountSignatories(requestData) {
      const formId = "dbo.p_GetAccountSignatories";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getSignatoryImage(requestData) {
      const formId = "dbo.p_GetSignatoryImage";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    /**
     * Get account sweeping configuration
     * @param {Object} requestData - { OurBranchID, AccountID, OperatorID }
     * @returns {Promise} API response with sweeping records
     */
    getAccountSweeping(requestData) {
      const formId = "dbo.p_GetAccountSweeping";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    /**
     * Add or edit account sweeping configuration
     * @param {Object} requestData - Sweeping configuration data
     * @returns {Promise} API response
     */
    addEditAccountSweeping(requestData) {
      const formId = "dbo.p_AddEditAccountSweeping";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    getAccountClosingDetails(requestData) {
      const formId = "dbo.P_GetAcClosingDetails";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    },

    addEditAccountNominee(requestData) {
      const formId = "dbo.p_AddEditAccountNominee";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(ACCOUNT_ENDPOINT, envelope);
    }
  };

  global.accountservice = accountservice;
})(window);

