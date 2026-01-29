(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error("CoreApi is not loaded. Ensure services/shared/coreApi.js is included before lookupService.js.");
    return;
  }

  // Per project convention, route OldAPI calls through baseUrlCommon when available.
  // Fallback to baseUrlSystemCodes for older deployments.
  const SYSTEM_CODES_BASE_URL = (
    Environment.baseUrlCommon ||
    Environment.baseUrlSystemCodes ||
    "http://localhost:5059"
  ).replace(/\/+$/, "");

  // Optional overrides for system-code IDs (lets backend differ by env without UI hardcoding)
  // Example:
  // Environment.systemCodeIds = { groupTypes: "GroupTypeID", meetingDays: "MeetingDayID" }
  const SYSTEM_CODE_ID_OVERRIDES = Environment.systemCodeIds || Environment.systemCodes || {};
  const resolveCodeId = (key, fallback) => SYSTEM_CODE_ID_OVERRIDES[key] || fallback;

  const endpoints = {
    getSystemCode: `${SYSTEM_CODES_BASE_URL}/api/OldAPI`,
    getSystemSearch: `${SYSTEM_CODES_BASE_URL}/api/OldAPI`,
  };

  const cache = new Map();

  const mapSystemCodeDetails = (details = []) =>
    details.map((row) => ({
      value: row.SubCodeID,
      label: row.CodeDescription || row.Description,  // Handle both field names
      order: row.DisplayOrder ?? 0
    }))
      .sort((a, b) => a.order - b.order);

  /**
   * Get system code options with caching
   * @param {string} codeId - The system code identifier (e.g., "ClientTypeID")
   * @returns {Promise<Array>} Array of { value, label, order } objects
   */
  async function getSystemCodeOptions(codeId) {
    const cacheKey = `code:${codeId}`;
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey);
    }

    const requestData = { CodeID: codeId };
    const envelope = CoreApi.makeRequestEnvelope("p_v1_GetSystemCodes", requestData);

    console.log(`[LookupService] Fetching ${codeId} from:`, endpoints.getSystemCode);

    try {
      const response = await CoreApi.post(endpoints.getSystemCode, envelope);
      
      console.log(`[LookupService] Response for ${codeId}:`, response);

      if (!response.success) {
        console.error("SystemCode lookup failed for", codeId, response.message);
        return [];
      }

      const rows = response.data || response.Details || [];
      console.log(`[LookupService] Raw rows for ${codeId}:`, rows);
      
      const options = mapSystemCodeDetails(Array.isArray(rows) ? rows : [rows]);
      console.log(`[LookupService] Mapped options for ${codeId}:`, options);
      
      cache.set(cacheKey, options);
      return options;
    } catch (error) {
      console.error("SystemCode lookup failed for", codeId, error);
      return [];
    }
  }

  class LookupService {
    /**
     * Get system code options (cached)
     * @param {string} codeId
     * @returns {Promise<Array<{value:string,label:string,order:number}>>}
     */
    async getSystemCodeOptions(codeId) {
      return getSystemCodeOptions(codeId);
    }

    /**
     * Get system code/lookup data (direct API call)
     * @param {object} requestData - { CodeID, etc. }
     * @returns {Promise} Normalized response
     */
    getSystemCode(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("p_v1_GetSystemCodes", requestData);
      return CoreApi.post(endpoints.getSystemCode, envelope);
    }

    /**
     * Get system code options with caching
     * @param {string} codeId - The system code identifier (e.g., "ClientTypeID")
     * @returns {Promise<Array>} Array of { value, label, order } objects
     */
    async getSystemCodeOptions(codeId) {
      return getSystemCodeOptions(codeId);
    }

    /**
     * Search/lookup functionality
     * @param {object} requestData - Search criteria { SearchTerm, Module, etc. }
     * @returns {Promise} Normalized response
     */
    getSystemSearch(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("p_v1_GetSystemSearchResult", requestData);
      return CoreApi.post(endpoints.getSystemSearch, envelope);
    }

    // Specific lookup methods with caching
    async getClientTypes() {
      return getSystemCodeOptions("ClientTypeID");
    }

    async getTitles() {
      return getSystemCodeOptions("TitleID");
    }

    async getGenders() {
      return getSystemCodeOptions("GenderID");
    }

    async getLiteracyLevels() {
      return getSystemCodeOptions("LiteracyLevelID");
    }

    async getMaritalStatuses() {
      return getSystemCodeOptions("MaritalStatusID");
    }

    async getIdentificationTypes() {
      return getSystemCodeOptions("IdentificationTypeID");
    }

    async getResidentStatuses() {
      return getSystemCodeOptions("ResidentID");
    }

    async getRelationshipManagers() {
      return getSystemCodeOptions("RelationshipManagerID");
    }

    async getRelations() {
      return getSystemCodeOptions("RelationID");
    }

    async getRelationTypes() {
      return getSystemCodeOptions(resolveCodeId("relationTypes", "RelationTypeID"));
    }

    async getCountries() {
      return getSystemCodeOptions("CountryID");
    }

    async getCities() {
      return getSystemCodeOptions("CityID");
    }

    async getBloodGroups() {
      return getSystemCodeOptions("BloodGroupID");
    }

    async getIndustries() {
      return getSystemCodeOptions("IndustryID");
    }

    async getRegions() {
      return getSystemCodeOptions("RegionID");
    }

    async getSubCityZones() {
      return getSystemCodeOptions("SubCityID");
    }

    async getLanguages() {
      return getSystemCodeOptions("LanguageID");
    }

    async getOccupations() {
      return getSystemCodeOptions("OccupationID");
    }

    async getDesignations() {
      return getSystemCodeOptions("DesignationID");
    }

    async getCompanyTypes() {
      return getSystemCodeOptions("CompanyTypeID");
    }

    async getGroupTypes() {
      return getSystemCodeOptions(resolveCodeId("groupTypes", "GroupTypeID"));
    }

    async getMeetingDays() {
      return getSystemCodeOptions(resolveCodeId("meetingDays", "MeetingDayID"));
    }

    async getContributionCycles() {
      return getSystemCodeOptions(resolveCodeId("contributionCycles", "ContributionCycleID"));
    }

    async getBusinessOwnerships() {
      return getSystemCodeOptions("BusinessOwnershipID");
    }

    async getBusinessLines() {
      return getSystemCodeOptions("BusinessLineID");
    }

    async getLoanPurposes() {
      return getSystemCodeOptions("PurposeCodeID");
    }

    async getBusinessStatuses() {
      return getSystemCodeOptions("BusinessStatus");
    }

    async getCollateralTypes() {
      return getSystemCodeOptions("CollateralType");
    }

    async getStartupTypes() {
      return getSystemCodeOptions("StartupType");
    }

    async getLimitTypes() {
      return getSystemCodeOptions("LimitTypeID");
    }

    async getAddressTypes() {
      return getSystemCodeOptions("AddressTypeID");
    }

    /**
     * Generic method to get any system code options
     * @param {string} codeId - The system code identifier
     * @returns {Promise<Array>} Array of { value, label, order } objects
     */
    async getSystemCodeOptions(codeId) {
      return getSystemCodeOptions(codeId);
    }

    async getDocuments() {
      return getSystemCodeOptions("DocumentID");
    }

    async getDocumentTypes() {
      return getSystemCodeOptions("DocumentTypeID");
    }

    async getDepreciationMethods() {
      return getSystemCodeOptions("DepreciationMethodID");
    }

    async getDepreciationRateTypes() {
      return getSystemCodeOptions("DepreciationRateTypeID");
    }

    async getRevaluationTypes() {
      return getSystemCodeOptions("RevaluationTypeID");
    }

    async getDepreciationFrequencies() {
      const options = await getSystemCodeOptions("CompFrequencyID");
      if (options && options.length > 0) return options;

      return [
        { value: "MTH", label: "Monthly", order: 1 },
        { value: "QTR", label: "Quarterly", order: 2 },
        { value: "HLF", label: "Half Yearly", order: 3 },
        { value: "YLY", label: "Yearly", order: 4 }
      ];
    }

    // Client Maintenance (Other Details / KYC) lookups
    async getClientAreas() {
      return getSystemCodeOptions(resolveCodeId("clientAreas", "ClientArea"));
    }

    async getPersonalStatuses() {
      return getSystemCodeOptions(resolveCodeId("personalStatuses", "PersonalStatusID"));
    }

    async getCloseLawSuits() {
      return getSystemCodeOptions(resolveCodeId("closeLawSuits", "CloseLawSuitID"));
    }

    async getCnfsoStatuses() {
      return getSystemCodeOptions(resolveCodeId("cnfsoStatuses", "CNFSO"));
    }

    async getOperatingModes() {
      return getSystemCodeOptions("OperatingModeID");
    }

    async getSecurityTypes() {
      return getSystemCodeOptions("SecurityTypeID");
    }

    async getSecurityCategories() {
      return getSystemCodeOptions("SecurityCategory");
    }

    async getRedemptionTypes() {
      return getSystemCodeOptions("RedeemType");
    }

    async getMoneyMarketTypes() {
      return getSystemCodeOptions("MoneyMarketTypeID");
    }

    async getMoneyMarketPurposes() {
      return getSystemCodeOptions("MoneyMarketPurposeID");
    }

    async getBuySellTypes() {
      return getSystemCodeOptions("BuySellID");
    }

    // Treasury: Buy/Sell dropdown (data-lookup="BuySell" => LookupService.getBuySell)
    async getBuySell() {
      // Prefer an env-specific CodeID, but fall back to generic BuySellID.
      // Example override:
      // Environment.systemCodeIds = { BuySell: "BuySellTypeID" }
      const primaryCodeId = resolveCodeId("BuySell", "BuySell");
      const primary = await getSystemCodeOptions(primaryCodeId);
      if (Array.isArray(primary) && primary.length) return primary;

      return getSystemCodeOptions("BuySellID");
    }

    async getTransactionModes() {
      return getSystemCodeOptions("TrxModeID");
    }

    async getTransactionTypes() {
      return getSystemCodeOptions("TransactionTypeID");
    }

    async getTransactionCategories() {
      return getSystemCodeOptions("TrxCategoryID");
    }

    // Treasury: FX Transfer Mode dropdown (data-lookup="FXTransferMode" => LookupService.getFXTransferMode)
    async getFXTransferMode() {
      // Prefer an FX-specific CodeID, but fall back to generic Trx Modes.
      // Example override:
      // Environment.systemCodeIds = { FXTransferMode: "FXTransferModeID" }
      const primaryCodeId = resolveCodeId("FXTransferMode", "FXTransferMode");
      const primary = await getSystemCodeOptions(primaryCodeId);
      if (Array.isArray(primary) && primary.length) return primary;

      return getSystemCodeOptions("TrxModeID");
    }

    async getDealTypes() {
      return getSystemCodeOptions("DealTypeID");
    }

    // Treasury: FX Deal Type dropdown (data-lookup="FXDealType" => LookupService.getFXDealType)
    async getFXDealType() {
      // Prefer an FX-specific CodeID, but fall back to generic Deal Types.
      // Example override:
      // Environment.systemCodeIds = { FXDealType: "FXDealTypeID" }
      const primaryCodeId = resolveCodeId("FXDealType", "FXDealType");
      const primary = await getSystemCodeOptions(primaryCodeId);
      if (Array.isArray(primary) && primary.length) return primary;

      return getSystemCodeOptions("DealTypeID");
    }

    /**
     * Generic search/lookup method
     * @param {string} term - Search term
     * @param {string} module - Module name (e.g., "CLIENT_MAINTENANCE", "ACCOUNT_MAINTENANCE")
     * @returns {Promise<Array>} Search results
     */
    async performLookup(term, module) {
      if (!term || term.length < 3) {
        return [];
      }

      const requestData = {
        SearchTerm: term,
        Module: module
      };

      try {
        const response = await this.getSystemSearch(requestData);

        if (!response.success) {
          console.error(`${module} search failed:`, response.message);
          return [];
        }

        return response.data || [];
      } catch (error) {
        console.error(`${module} search failed`, error);
        return [];
      }
    }

    async searchClients(term) {
      return this.performLookup(term, "CLIENT_MAINTENANCE");
    }
    async searchUsers(term) {
      return this.performLookup(term, "USER_MAINTENANCE");
    }


    async searchAccounts(term) {
      return this.performLookup(term, "ACCOUNT_MAINTENANCE");
    }

    /**
     * Search for operators (login IDs)
     * @param {object} criteria - Search criteria { WhereStmt, OperatorID, OurBranchID, etc. }
     * @returns {Promise} Search results
     */
    async searchOperators(criteria) {
      const requestData = {
        ...criteria,
        TableID: 'OperatorID',
        AdvFilterString: 'IsLoginDeleted = 0',
        ModuleID: 2315,
        LanguageID: 'en'
      };
      const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);
      return CoreApi.post(endpoints.getSystemSearch, envelope);
    }

    /**
     * Get branches
     * @param {object} requestData - { BankID }
     * @returns {Promise} Branch search results
     */
    async getBranches(requestData = {}) {
      const formId = "dbo.pc_SearchSystemBranches";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData, "PROJECT_KAIRO");
      
      envelope.RequestID = formId;
      envelope.FormId = formId;
      
      return CoreApi.post(endpoints.getSystemSearch, envelope);
    }

    /**
     * Generic search result method
     * @param {object} requestData - Search criteria { TableID, WhereStmt, AdvFilterString, etc. }
     * @returns {Promise} Search results
     */
    async getSearchResult(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", requestData);
      return CoreApi.post(endpoints.getSystemSearch, envelope);
    }

    /**
     * Clear cache for a specific code or all codes
     * @param {string} codeId - Optional code ID to clear, or clear all if not provided
     */
    clearCache(codeId = null) {
      if (codeId) {
        cache.delete(`code:${codeId}`);
      } else {
        cache.clear();
      }
    }
  }

  global.LookupService = new LookupService();
})(window);
