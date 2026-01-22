// Premature Clear Effect Service (Utilities)
(function (global) {
  const CoreApi = global.CoreApi;
  const BASE_URL = (Environment.baseUrlCommon || "http://localhost:5000").replace(/\/+$/, "");

  const PrematureClearEffectService = {
    /**
     * Get account value dated transactions
     * @param {Object} requestData - { OurBranchID, AccountID, OperatorID }
     * @returns {Promise<Object>} Normalized response with transaction data
     */
    async getAccountValueDatedTrx(requestData) {
      console.group('🔵 PrematureClearEffectService.getAccountValueDatedTrx');
      console.log('📤 Request Data:', requestData);
      console.log('🌐 API URL:', `${BASE_URL}/api/OldAPI`);
      
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetAccountValueDatedTrx", requestData);
      console.log('📦 Request Envelope:', JSON.stringify(envelope, null, 2));
      
      try {
        const result = await CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
        console.log('📥 Response:', result);
        console.groupEnd();
        return result;
      } catch (error) {
        console.error('❌ Error:', error);
        console.groupEnd();
        throw error;
      }
    }
  };

  global.PrematureClearEffectService = PrematureClearEffectService;
})(window);
