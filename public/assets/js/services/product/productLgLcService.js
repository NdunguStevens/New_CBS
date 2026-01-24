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
    },


    /**
     * Add or Edit Product Branch Detail.
     * Stored procedure: dbo.p_AddEditProductBranchDetail
     * @param {object} requestData - All product branch detail fields as per SP requirements.
     */
    addEditProductBranchDetail(requestData) {
      const formId = "dbo.p_AddEditProductBranchDetail";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    },

    /**
     * Add or Edit LG/LC Product.
     * Stored procedure: dbo.p_AddEditLGLCProducts
     * @param {object} requestData - All product fields including BankID, ProductID, Description, etc.
     */
    addEditProduct(requestData) {
      const formId = "dbo.p_AddEditLGLCProducts";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    },

    /**
     * Delete LG/LC Product.
     * Stored procedure: dbo.p_DeleteLGLCProduct
     * @param {object} requestData - { BankID, ProductID, UpdateCount }
     */
    deleteProduct(requestData) {
      const formId = "dbo.p_DeleteLGLCProduct";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    }
  };

  global.ProductLgLcService = ProductLgLcService;
})(window);
