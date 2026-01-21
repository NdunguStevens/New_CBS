(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};

  if (!CoreApi) {
    console.error(
      "CoreApi is not loaded. Ensure services/shared/coreApi.js is included before productLgLcService.js."
    );
    return;
  }

  const BASE_URL = (Environment.baseUrlCommon || "http://localhost:5059").replace(/\/+$/, "");
  const PRODUCT_ENDPOINT = `${BASE_URL}/api/OldAPI`;

  const ProductLgLcService = {
    /**
     * Get LG/LC product details.
     * Stored procedure: dbo.p_GetLGLCProduct
     * @param {object} requestData - { BankID, OurBranchID, ProductID, OperatorID, Direction }
     */
    getProduct(requestData) {
      const formId = "dbo.p_GetLGLCProduct";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    },

    /**
     * Get product branch details.
     * Stored procedure: dbo.p_GetProductBranchDetail
     * @param {object} requestData - { OurBranchID, ProductID, OperatorID, Direction }
     */
    getProductBranchDetail(requestData) {
      const formId = "dbo.p_GetProductBranchDetail";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    }
  };

  global.ProductLgLcService = ProductLgLcService;
})(window);
