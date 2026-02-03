// Application Client Limits Service
// Handles API calls related to Application Client Limits (Limits module)

(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  const BASE_URL = (Environment.baseUrlCommon || "http://localhost:XXXX").replace(/\/+$/, "");

  function normalizeProcCandidates(procNameOrCandidates) {
    if (Array.isArray(procNameOrCandidates)) return procNameOrCandidates.filter(Boolean);
    if (typeof procNameOrCandidates === 'string' && procNameOrCandidates.trim()) return [procNameOrCandidates.trim()];
    return [];
  }

  function defaultProcCandidates() {
    // Support both variants since environments differ in whether procedures are schema-qualified.
    // Prefer dbo-qualified first to align with OldAPI request samples.
    return ["dbo.p_GetLimitClients2", "p_GetLimitClients2"];
  }

  function defaultAddProcCandidates() {
    // Support both variants since environments differ in whether procedures are schema-qualified.
    // Prefer dbo-qualified first to align with the most common OldAPI expectation.
    return ["dbo.p_AddLimitClients2", "p_AddLimitClients2"];
  }

  const ApplicationClientLimitsService = {
    /**
     * Get client limit details (dbo.p_GetLimitClients2)
     *
     * Sample requestData:
     * {
     *   OurBranchID: "BranchID",
     *   LimitID: "nvarchar",
     *   RefNo: "smallint",
     *   ClientID: "ClientID",
     *   OperatorID: "OperatorID",
     *   Direction: "smallint"
     * }
     */
    async getClientDetails(requestData, procNameOrCandidates = null) {
      const candidates = normalizeProcCandidates(procNameOrCandidates);
      const procsToTry = candidates.length ? candidates : defaultProcCandidates();

      let lastResponse = null;
      for (const procName of procsToTry) {
        const envelope = CoreApi.makeRequestEnvelope(procName, requestData, Environment.appName || "PROJECT_KAIRO");
        // eslint-disable-next-line no-await-in-loop
        const resp = await CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
        lastResponse = resp;
        if (resp && resp.success) return resp;
      }

      return lastResponse;
    },

    /**
     * Add / edit limit client record (dbo.p_AddLimitClients2)
     *
     * Matches the common envelope shape:
     * {
     *   RequestID: "dbo.p_AddLimitClients2",
     *   FormId: "dbo.p_AddLimitClients2",
     *   RequestData: { ... },
     *   RequestTime: "...",
     *   AppName: "PROJECT_KAIRO",
     *   Checksum: ""
     * }
     */
    async saveLimitClient(requestData, procNameOrCandidates = null) {
      const candidates = normalizeProcCandidates(procNameOrCandidates);
      const procsToTry = candidates.length ? candidates : defaultAddProcCandidates();

      let lastResponse = null;
      for (const procName of procsToTry) {
        const envelope = CoreApi.makeRequestEnvelope(procName, requestData, "PROJECT_KAIRO");
        // eslint-disable-next-line no-await-in-loop
        const resp = await CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
        lastResponse = resp;
        if (resp && resp.success) return resp;
      }

      return lastResponse;
    },

    // Alias to match procedure naming convention
    addLimitClients2(requestData, procNameOrCandidates = null) {
      return this.saveLimitClient(requestData, procNameOrCandidates);
    },

    // Alias (sometimes callers prefer the procedure name)
    getLimitClients2(requestData, procNameOrCandidates = null) {
      return this.getClientDetails(requestData, procNameOrCandidates);
    },

    // Explicit helpers if a page needs to force one variant.
    getLimitClients2UsingDbo(requestData) {
      return this.getClientDetails(requestData, "dbo.p_GetLimitClients2");
    },

    getLimitClients2WithoutDbo(requestData) {
      return this.getClientDetails(requestData, "p_GetLimitClients2");
    }
  };

  global.ApplicationClientLimitsService = ApplicationClientLimitsService;
  // Backward/typo-tolerant alias (some pages may refer to this casing)
  global.ApplicationclientLimitsService = ApplicationClientLimitsService;
})(window);
