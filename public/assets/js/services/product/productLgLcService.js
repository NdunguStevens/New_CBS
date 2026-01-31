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
     * Get Product Accounting Rule details.
     * Stored procedure: dbo.p_GetProductAcRule
     * @param {object} requestData - { BankID, OurBranchID, AcRuleID, OperatorID }
     */
    getProductAcRule(requestData) {
      const formId = "dbo.p_GetProductAcRule";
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
     * Add or Edit Product Accounting Rule.
     * Stored procedure: dbo.p_AddEditProductAcRule
     * @param {object} requestData - { BankID, AcRuleID, Description, ProductTypeID, CreatedBy, CreatedOn, ModifiedBy, ModifiedOn, SupervisedBy, UpdateCount }
     */
    addEditProductAcRule(requestData) {
      const formId = "dbo.p_AddEditProductAcRule";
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
    },

    /**
     * Get Product Type system codes.
     * Stored procedure: p_v1_GetSystemCodes
     * @param {object} requestData - { CodeID: "ProductTypeID" }
     */
    getProductTypes(requestData) {
      const formId = "p_v1_GetSystemCodes";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    },

    /**
     * Delete Product Accounting Rule.
     * Stored procedure: dbo.p_DeleteProductAcRule
     * @param {object} requestData - { BankID, AcRuleID, UpdateCount }
     */
    deleteProductAcRule(requestData) {
      const formId = "dbo.p_DeleteProductAcRule";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    },

    /**
     * Get Product Accounting Rule Details.
     * Stored procedure: dbo.p_GetProductAcRuleDetail
     * @param {object} requestData - { BankID, AcRuleID, SysEventID, OurBranchID, OperatorID }
     */
    getProductAcRuleDetail(requestData) {
      const formId = "dbo.p_GetProductAcRuleDetail";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    },

    /**
     * Add or Edit Product Accounting Rule (header).
     * Stored procedure: dbo.p_AddEditProductAcRule
     * @param {object} requestData - { BankID, AcRuleID, Description, ProductTypeID, CreatedBy, CreatedOn, ModifiedBy, ModifiedOn, SupervisedBy, UpdateCount }
     */
    addEditProductAcRule(requestData) {
      const formId = "dbo.p_AddEditProductAcRule";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    },

    /**
     * Add or Edit Product Accounting Rule Details (with XML).
     * Stored procedure: dbo.p_AddEditProductAcRuleDetail
     * @param {object} requestData - { BankID, AcRuleID, EventID, OperatedBy, OperatedOn, SupervisedBy, UpdateCount, DetailRecords (XML) }
     */
    addEditProductAcRuleDetail(requestData) {
      const formId = "dbo.p_AddEditProductAcRuleDetail";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    },

    /**
     * Get Product Accounting Rule Transaction Details.
     * Stored procedure: dbo.p_GetProductAcRuleTrx
     * @param {object} requestData - { BankID, ProductID, EventID, Module }
     */
    getProductAcRuleTrx(requestData) {
      const formId = "dbo.p_GetProductAcRuleTrx";
      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      return CoreApi.post(PRODUCT_ENDPOINT, envelope);
    }
  };

  global.ProductLgLcService = ProductLgLcService;
})(window);
