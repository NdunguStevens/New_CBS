(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error(
      "CoreApi is not loaded. Ensure services/shared/coreApi.js is included before otherStaticDataService.js."
    );
    return;
  }

  // Other Static Data uses the common base URL
  const BASE_URL = (
    Environment.baseUrlCommon ||
    Environment.baseUrlSystemCodes ||
    "http://localhost:5059"
  ).replace(/\/+$/g, "");

  const OLD_API_ENDPOINT = `${BASE_URL}/api/OldAPI`;
  const APP_NAME = "PROJECT_KAIRO";

  // OldAPI samples commonly show: MM/DD/YYYY HH:mm:ss
  function formatLegacyRequestTime(d = new Date()) {
    const pad2 = (n) => String(n).padStart(2, "0");
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    const yyyy = d.getFullYear();
    const hh = pad2(d.getHours());
    const mi = pad2(d.getMinutes());
    const ss = pad2(d.getSeconds());
    return `${mm}/${dd}/${yyyy} ${hh}:${mi}:${ss}`;
  }

  /**
   * Generic helper for Other Static Data screens that talk to OldAPI.
   * @param {string} formID Backend form/procedure ID (e.g. "dbo.p_SomeProc")
   * @param {object} requestData Payload
   * @param {string|null} appName Optional AppName override
   */
  function postOldApi(formID, requestData = {}, appName = null) {
    const envelope = CoreApi.makeRequestEnvelope(formID, requestData, appName);

    // Some procedures expect these legacy fields to be present/consistent.
    envelope.RequestID = formID;
    envelope.FormID = formID;
    envelope.FormId = formID;
    envelope.RequestTime = formatLegacyRequestTime();

    return CoreApi.post(OLD_API_ENDPOINT, envelope);
  }

  const svc = (global.OtherStaticDataService = global.OtherStaticDataService || {});

  // Base helper
  svc.postOldApi = postOldApi;

  // ============================
  // Banks
  // ============================
  /**
   * Get Banks
   * @param {Object} requestData - { BankID, OurBranchID, OperatorID, Direction }
   * @returns {Promise}
   */
  svc.getBanks = function getBanks(requestData) {
    console.log('🏦 OtherStaticDataService.getBanks called with:', requestData);
    console.log('🌐 API Endpoint:', OLD_API_ENDPOINT);
    const result = postOldApi("dbo.p_GetBanks", requestData || {}, APP_NAME);
    result.then(response => {
      console.log('🏦 getBanks response:', response);
    }).catch(error => {
      console.error('🏦 getBanks error:', error);
    });
    return result;
  };

  /**
   * Add or Edit Bank
   * @param {Object} payload - Bank details
   * @param {string} payload.BankID - Bank ID
   * @param {string} payload.InstitutionTypeID - Institution Type (e.g., 'B' for Bank)
   * @param {string} payload.BankName - Full bank name
   * @param {string} payload.ShortName - Short name/abbreviation
   * @param {string} payload.ClientID - Associated client ID
   * @param {number} payload.CreditRating - Credit rating
   * @param {boolean|number} payload.IsLocalClearingBank - Is local clearing bank (0/1 or true/false)
   * @param {boolean|number} payload.IsForeignClearingBank - Is foreign clearing bank (0/1 or true/false)
   * @param {string} payload.ClearingThrough - Clearing bank ID
   * @param {string} payload.ClearingAccountID - Clearing account ID
   * @param {string} payload.BankAccountID - Bank account ID
   * @param {number} payload.NewRecord - Is new record (0/1)
   * @param {string} payload.OperatorID - Operator ID
   * @param {string} payload.OurBranchID - Branch ID
   * @returns {Promise}
   */
  svc.addEditBank = function addEditBank(payload) {
    console.log('💾 OtherStaticDataService.addEditBank called with:', payload);
    console.log('🌐 API Endpoint:', OLD_API_ENDPOINT);
    
    const result = postOldApi("dbo.p_AddEditBanks", payload || {}, APP_NAME);
    result.then(response => {
      console.log('💾 addEditBank response:', response);
    }).catch(error => {
      console.error('💾 addEditBank error:', error);
    });
    return result;
  };

  /**
   * Delete Bank
   * @param {Object} payload - Delete parameters
   * @param {string} payload.BankID - Bank ID to delete
   * @param {number} payload.NewRecord - New record flag (0/1)
   * @returns {Promise}
   */
  svc.deleteBank = function deleteBank(payload) {
    console.log('🗑️ OtherStaticDataService.deleteBank called with:', payload);
    console.log('🌐 API Endpoint:', OLD_API_ENDPOINT);
    
    const result = postOldApi("dbo.p_DeleteBanks", payload || {}, APP_NAME);
    result.then(response => {
      console.log('🗑️ deleteBank response:', response);
    }).catch(error => {
      console.error('🗑️ deleteBank error:', error);
    });
    return result;
  };

  // ============================
  // Clearing Branches
  // ============================
  /**
   * Get Clearing Branches
   * @param {Object} requestData - { BankID, BranchID, OurBranchID, OperatorID, Direction }
   * @returns {Promise}
   */
  svc.getBranches = function getBranches(requestData) {
    console.log('🏢 OtherStaticDataService.getBranches called with:', requestData);
    console.log('🌐 API Endpoint:', OLD_API_ENDPOINT);
    const result = postOldApi("dbo.p_GetBranches", requestData || {}, APP_NAME);
    result.then(response => {
      console.log('🏢 getBranches response:', response);
    }).catch(error => {
      console.error('🏢 getBranches error:', error);
    });
    return result;
  };

  /**
   * Add or Edit Clearing Branch
   * @param {Object} payload - Branch details
   * @param {string} payload.BankID - Bank ID
   * @param {string} payload.BranchID - Branch ID
   * @param {string} payload.BranchTypeID - Branch Type ID
   * @param {string} payload.BranchName - Branch name
   * @param {string} payload.Address1 - Address line 1
   * @param {string} payload.Address2 - Address line 2
   * @param {string} payload.CityID - City ID
   * @param {string} payload.CountryID - Country ID
   * @param {string} payload.ZipCode - Zip/Postal code
   * @param {string} payload.Phone1 - Phone number 1
   * @param {string} payload.Phone2 - Phone number 2
   * @param {string} payload.Mobile - Mobile number
   * @param {string} payload.Fax - Fax number
   * @param {string} payload.EMail - Email address
   * @param {string} payload.ContactPerson1 - Contact person 1
   * @param {string} payload.ContactPerson2 - Contact person 2
   * @param {string} payload.ourBranchID - Our branch ID
   * @param {string} payload.Remarks - Remarks
   * @param {boolean|number} payload.IsUpcountry - Is upcountry branch (0/1)
   * @param {string} payload.ClearingCenter - Clearing center
   * @param {string} payload.SWIFTCode - SWIFT code
   * @param {string} payload.CreatedBy - Created by operator ID
   * @param {string} payload.CreatedOn - Created on timestamp
   * @param {string} payload.ModifiedBy - Modified by operator ID
   * @param {string} payload.ModifiedOn - Modified on timestamp
   * @param {string} payload.SupervisedBy - Supervised by operator ID
   * @param {number} payload.NewRecord - Is new record (0/1)
   * @returns {Promise}
   */
  svc.addEditBranch = function addEditBranch(payload) {
    console.log('💾 OtherStaticDataService.addEditBranch called with:', payload);
    console.log('🌐 API Endpoint:', OLD_API_ENDPOINT);
    
    const result = postOldApi("dbo.p_AddEditBranches", payload || {}, APP_NAME);
    result.then(response => {
      console.log('💾 addEditBranch response:', response);
    }).catch(error => {
      console.error('💾 addEditBranch error:', error);
    });
    return result;
  };

  /**
   * Delete Clearing Branch
   * @param {Object} payload - Delete parameters
   * @param {string} payload.OurBranchID - Our branch ID
   * @param {string} payload.BankID - Bank ID
   * @param {string} payload.BranchID - Branch ID to delete
   * @param {number} payload.NewRecord - New record flag (0/1)
   * @returns {Promise}
   */
  svc.deleteBranch = function deleteBranch(payload) {
    console.log('🗑️ OtherStaticDataService.deleteBranch called with:', payload);
    console.log('🌐 API Endpoint:', OLD_API_ENDPOINT);
    
    const result = postOldApi("dbo.p_DeleteBranches", payload || {}, APP_NAME);
    result.then(response => {
      console.log('🗑️ deleteBranch response:', response);
    }).catch(error => {
      console.error('🗑️ deleteBranch error:', error);
    });
    return result;
  };
})(window);
