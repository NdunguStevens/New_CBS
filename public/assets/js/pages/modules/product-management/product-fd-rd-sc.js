(function (global) {
  if (global.__ProductFDRDSCLoaded) {
    console.warn("product-fd-rd-sc.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__ProductFDRDSCLoaded = true;

  let dependenciesReady = false;

  // Load dependencies
  (async () => {
    const { ServiceLoader } = global;
    if (!ServiceLoader) {
      console.error('[ProductFDRDSC] ServiceLoader not available');
      return;
    }
    
    try {
      await ServiceLoader.loadCore();
      await ServiceLoader.loadCommonServices();
      await ServiceLoader.loadProductService();
      
      dependenciesReady = true;
      console.log('[ProductFDRDSC] Dependencies loaded successfully');
      
      // Initialize once dependencies are ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          if (dependenciesReady) init();
        });
      } else if (dependenciesReady) {
        init();
      }
    } catch (error) {
      console.error('[ProductFDRDSC] Failed to load dependencies:', error);
    }
  })();

  // DOM Elements
  const form = document.getElementById("product-fd-rd-sc-form");
  
  function init() {
    console.log("[ProductFDRDSC] Page initialized");
    initShellActions();
    loadDropdownOptions();
    loadProducts();
  }

  function initShellActions() {
    const viewBtn = document.querySelector('[data-shell-mode="View"]');
    if (!viewBtn) {
      console.warn('[ProductFDRDSC] View button not found');
      return;
    }
    
    // Prevent duplicate binding
    if (viewBtn.dataset.pfBound === "1") return;
    viewBtn.dataset.pfBound = "1";

    viewBtn.addEventListener("click", (e) => {
      e.preventDefault();
      loadProducts();
    });

    const addBtn = document.querySelector('[data-shell-mode="Add"]');
    if (addBtn) {
      addBtn.addEventListener("click", (e) => {
        e.preventDefault();
        clearForm();
      });
    }

    const editBtn = document.querySelector('[data-shell-mode="Edit"]');
    if (editBtn) {
      editBtn.addEventListener("click", (e) => {
        e.preventDefault();
        console.log("[ProductFDRDSC] Edit mode activated");
      });
    }

    const deleteBtn = document.querySelector('[data-shell-mode="Delete"]');
    if (deleteBtn) {
      deleteBtn.addEventListener("click", (e) => {
        e.preventDefault();
        deleteProduct();
      });
    }

    const saveBtn = document.querySelector('[data-submit-action="save"]');
    if (saveBtn) {
      saveBtn.addEventListener("click", (e) => {
        e.preventDefault();
        saveProduct();
      });
    }

    const cancelBtn = document.querySelector('[data-submit-action="cancel"]');
    if (cancelBtn) {
      cancelBtn.addEventListener("click", (e) => {
        e.preventDefault();
        clearForm();
      });
    }
  }

  async function loadDropdownOptions() {
    try {
      console.log("[ProductFDRDSC] Loading dropdown options...");
      const CoreApi = global.CoreApi;
      const Environment = global.Environment;
      
      if (!CoreApi || !Environment) {
        console.error("[ProductFDRDSC] CoreApi or Environment not available");
        return;
      }

      const BASE_URL = Environment.baseUrlSystemCodes || "http://172.16.2.31:3306";
      
      // Helper function to fetch system codes directly
      async function fetchSystemCodes(codeId) {
        try {
          const requestData = { CodeID: codeId };
          const envelope = CoreApi.makeRequestEnvelope("p_v1_GetSystemCodes", requestData);
          const response = await CoreApi.post(BASE_URL + "/api/OldAPI", envelope);
          
          if (!response.success) {
            console.warn(`[ProductFDRDSC] Failed to fetch ${codeId}:`, response.message);
            return [];
          }

          // Convert response to standard format { value, label }
          const data = response.data || [];
          const normalized = Array.isArray(data) ? data : [data];
          return normalized.map(row => ({
            value: row.SubCodeID,
            label: row.CodeDescription,
            order: row.DisplayOrder ?? 0
          })).sort((a, b) => a.order - b.order);
        } catch (error) {
          console.error(`[ProductFDRDSC] Error fetching ${codeId}:`, error);
          return [];
        }
      }

      // Fetch all system codes in parallel
      console.log("[ProductFDRDSC] Fetching system codes...");
      const [
        productTypes,
        productCategories,
        depositTypes,
        depositPeriodTypes,
        interestTypes,
        calculationMethods,
        compoundingFrequencies,
        roundingMethods,
        renewalRateTypes,
        accrualFrequencies,
        interestAppFrequencies
      ] = await Promise.all([
        fetchSystemCodes("ProductTypeID"),
        fetchSystemCodes("ProductCategoryID"),
        fetchSystemCodes("DepositTypeID"),
        fetchSystemCodes("DepositPeriodTypeID"),
        fetchSystemCodes("InterestTypeID"),
        fetchSystemCodes("CalculationMethodID"),
        fetchSystemCodes("CompFrequencyID"),
        fetchSystemCodes("RoundingID"),
        fetchSystemCodes("RenewalRateTypeID"),
        fetchSystemCodes("AccrualFrequencyID"),
        fetchSystemCodes("InterestAppFrequencyID")
      ]);

      console.log("[ProductFDRDSC] System codes fetched successfully");

      // Populate dropdowns
      if (productTypes.length > 0) populateDropdown("ProductTypes", productTypes);
      if (productCategories.length > 0) populateDropdown("ProductCategory", productCategories);
      if (depositTypes.length > 0) populateDropdown("DepositType", depositTypes);
      if (depositPeriodTypes.length > 0) populateDropdown("PeriodType", depositPeriodTypes);
      if (interestTypes.length > 0) populateDropdown("InterestType", interestTypes);
      if (calculationMethods.length > 0) populateDropdown("CalculationMethod", calculationMethods);
      if (compoundingFrequencies.length > 0) populateDropdown("CompoundingFrequency", compoundingFrequencies);
      if (roundingMethods.length > 0) populateDropdown("InterestRounding", roundingMethods);
      if (renewalRateTypes.length > 0) populateDropdown("RenewalRateType", renewalRateTypes);
      if (accrualFrequencies.length > 0) populateDropdown("AccrualFrequency", accrualFrequencies);
      if (interestAppFrequencies.length > 0) populateDropdown("InterestAppFrequency", interestAppFrequencies);

      console.log("[ProductFDRDSC] ✓ All dropdowns populated");
    } catch (error) {
      console.error("[ProductFDRDSC] Error loading dropdown options:", error);
    }
  }

  function populateDropdown(fieldId, data) {
    try {
      const select = document.getElementById(fieldId);
      if (!select) {
        console.warn(`[ProductFDRDSC] Dropdown element not found: ${fieldId}`);
        return;
      }

      // Clear existing options except first
      select.innerHTML = '<option value="">--Select--</option>';

      if (!Array.isArray(data) || data.length === 0) {
        console.warn(`[ProductFDRDSC] No data for dropdown: ${fieldId}`);
        return;
      }

      // Add options from system codes
      // Data format: { value, label, order } or { SubCodeID, CodeDescription }
      data.forEach(item => {
        const option = document.createElement("option");
        option.value = item.value || item.SubCodeID;
        option.textContent = item.label || item.CodeDescription;
        select.appendChild(option);
      });

      console.log(`[ProductFDRDSC] ✓ Populated ${fieldId} with ${data.length} options`);
    } catch (error) {
      console.error(`[ProductFDRDSC] Error populating dropdown ${fieldId}:`, error);
    }
  }

  function setDropdownValue(fieldId, value) {
    try {
      const select = document.getElementById(fieldId);
      if (!select) {
        console.warn(`[ProductFDRDSC] Dropdown element not found: ${fieldId}`);
        return;
      }

      if (value !== undefined && value !== null && value !== "") {
        select.value = value;
        console.log(`[ProductFDRDSC] ✓ Set dropdown ${fieldId} = ${value}`);
      } else {
        select.value = "";
        console.log(`[ProductFDRDSC] ✓ Cleared dropdown ${fieldId} (no value)`);
      }
    } catch (error) {
      console.error(`[ProductFDRDSC] Error setting dropdown ${fieldId}:`, error);
    }
  }

  function getOperatorId() {
    try {
      const session = global.AuthService?.getSession?.();
      return session?.operatorId || session?.operatorID || session?.name || "web_portal";
    } catch {
      return "CSADM";
    }
  }

  function readField(id) {
    const el = document.getElementById(id);
    return el?.value?.trim?.() || "";
  }

  function buildGetProductFDRequestData() {
    return {
      BankID: readField("BankID") || "00",
      OurBranchID: readField("OurBranchID") || "0101",
      ProductID: document.getElementById("ProductID")?.value || "",
      OperatorID: "CSADM",
      Direction: 1
    };
  }

  async function loadProducts() {
    try {
      const ProductService = global.ProductService;
      if (!ProductService) {
        console.error("[ProductFDRDSC] ProductService not available");
        return;
      }

      const requestData = buildGetProductFDRequestData();
      console.log("[ProductFDRDSC] Loading products with data:", requestData);

      const result = await ProductService.getProduct(requestData);

      console.log("[ProductFDRDSC] Full API Response:", result);

      if (result.success || result.isSuccess) {
        // Extract data from nested Details structure
        let productData = null;
        
        console.log("[ProductFDRDSC] === RESPONSE STRUCTURE ===");
        console.log("[ProductFDRDSC] Details array length:", result.data?.Details?.length);
        console.log("[ProductFDRDSC] Details[0]:", result.data?.Details?.[0]);
        console.log("[ProductFDRDSC] Details01:", result.data?.Details01);
        console.log("[ProductFDRDSC] Details02:", result.data?.Details02);
        
        // Get second dataset from Details01 property (not Details[1])
        if (result.data?.Details01) {
          const secondDataset = result.data.Details01;
          console.log("[ProductFDRDSC] Second dataset (Details01):", secondDataset);
          
          // If it's an array, get first element
          if (Array.isArray(secondDataset) && secondDataset.length > 0) {
            productData = secondDataset[0];
            console.log("[ProductFDRDSC] ✓ Extracted from Details01[0]:", productData);
          } else if (typeof secondDataset === 'object') {
            // If it's directly an object
            productData = secondDataset;
            console.log("[ProductFDRDSC] ✓ Extracted Details01 as object:", productData);
          }
        }

        if (productData) {
          console.log("[ProductFDRDSC] Binding product data to form");
          populateProductForm(productData);
        } else {
          console.error("[ProductFDRDSC] No product data found in Details01");
          alert("No product data found. Expected data in Details01 property");
        }
      } else {
        const errorMsg = result.message || "Unknown error";
        console.error("[ProductFDRDSC] Error loading products:", errorMsg);
        alert(`Error loading products: ${errorMsg}`);
      }
    } catch (error) {
      console.error("[ProductFDRDSC] Exception in loadProducts:", error);
      console.error("[ProductFDRDSC] Error stack:", error.stack);
      alert("Error loading products. Check console for details.");
    }
  }

  function displayProducts(products) {
    // This function is no longer needed since we're directly binding to form
    // But keeping it for future use if needed
    console.log("[ProductFDRDSC] displayProducts called (deprecated)");
  }

  function populateProductForm(product) {
    if (!product) {
      console.error("[ProductFDRDSC] Product data is null or undefined");
      return;
    }

    console.log("[ProductFDRDSC] Starting to populate form with product:", product);

    // Map form field IDs to API response field names
    const fieldMappings = {
      ProductID: product.ProductID,
      ProductName: product.ProductName,
      ProductTypeID: product.ProductTypeID,
      ProductDescription: product.ProductDescription,
      Currency: product.Currency,
      ProductCode: product.ProductCode,
      AccountingRule: product.AccountingRuleID,
      AccountClassID: product.AccountClassID,
      ProductTypes: product.ProductTypeID,
      ValidFrom: product.ValidFromDate,
      ProductCategory: product.ProductCategoryID,
      ValidTo: product.ValidToDate,
      CustomerRestriction: product.CustomerRestrictionID,
      DepositType: product.DepositTypeID,
      PeriodType: product.PeriodTypeID,
      InterestType: product.InterestTypeID,
      CalculationMethod: product.CalculationMethodID,
      CompoundingFrequency: product.CompFrequencyID,
      DayCountBasis: product.DayCountBasisID,
      InterestMenuID: product.InterestMenuID,
      TaxRule: product.TaxRuleID,
      InterestRounding: product.InterestRoundingID,
      MinPeriodForCompounding: product.MinPeriodForCompounding,
      AccrualFrequency: product.AccrualFrequencyID,
      MinDepositAmount: product.MinDepositAmount,
      MinTerm: product.MinTerm,
      RenewalRateType: product.RenewalRateTypeID,
      SavingsRateMenu: product.SavingsRateMenuID,
      MaxDepositAmount: product.MaxDepositAmount,
      MaxTerm: product.MaxTerm,
      MinWithdrawalFrequency: product.MinWithdrawalFrequency,
      MinPeriodForWithdrawal: product.MinPeriodForWithdrawal,
      MaxDaysAllowedForRenewal: product.MaxDaysAllowedForRenewal,
      ROIAfterMaturity: product.ROIAfterMaturity,
      MinDays: product.MinDays,
      AfterNoOfDays: product.ChangeProductAfterDays,
      ChangeProductID: product.ChangeProductID,
      MinDaysForInterest: product.MinDaysForInterest,
      PenaltyApplicable: product.PenaltyApplicable,
      PenaltyGraceDays: product.PenaltyGraceDays,
      PenaltyRule: product.PenaltyRuleID
    };

    // Populate checkbox fields - map form IDs to API field names
    const checkboxMappings = {
      IsInterestTaxable: product.IsInterestTaxable,
      AccrueInterest: product.AccrueInterest,
      AllowInterestWithdrawal: product.AllowWithdrawal,
      AccrueInterestAfterMaturity: product.AccrueInterestAfterMaturity
    };

    let populatedCount = 0;
    let notFoundCount = 0;

    // Populate text inputs and selects
    Object.keys(fieldMappings).forEach(fieldId => {
      const element = document.getElementById(fieldId);
      if (element) {
        const value = fieldMappings[fieldId];
        if (value !== undefined && value !== null && value !== "") {
          element.value = value;
          console.log(`[ProductFDRDSC] ✓ Set ${fieldId} = ${value}`);
          populatedCount++;
        } else {
          element.value = "";
          console.log(`[ProductFDRDSC] ✓ Cleared ${fieldId} (no value)`);
        }
      } else {
        console.warn(`[ProductFDRDSC] ✗ Element not found: ${fieldId}`);
        notFoundCount++;
      }
    });

    // Set dropdown values from product data
    setDropdownValue("AccountingRule", product.AccountingRuleID);
    setDropdownValue("ProductTypes", product.ProductTypeID);
    setDropdownValue("ProductCategory", product.ProductCategoryID);
    setDropdownValue("DepositType", product.DepositTypeID);
    setDropdownValue("PeriodType", product.DepositPeriodTypeID);
    setDropdownValue("InterestType", product.InterestTypeID);
    setDropdownValue("CalculationMethod", product.CalculationMethodID);
    setDropdownValue("CompoundingFrequency", product.CompFrequencyID);
    setDropdownValue("TaxRule", product.TaxRuleID);
    setDropdownValue("InterestRounding", product.InterestRoundingID);
    setDropdownValue("RenewalRateType", product.RenewalRateTypeID);
    setDropdownValue("AccrualFrequency", product.AccrualFrequencyID);
    setDropdownValue("InterestAppFrequency", product.InterestAppFrequencyID);

    // Populate checkboxes
    Object.keys(checkboxMappings).forEach(fieldId => {
      const element = document.getElementById(fieldId);
      if (element && element.type === 'checkbox') {
        element.checked = !!checkboxMappings[fieldId];
        console.log(`[ProductFDRDSC] ✓ Set ${fieldId} checked = ${checkboxMappings[fieldId]}`);
      }
    });

    console.log(`[ProductFDRDSC] Form population complete: ${populatedCount} fields populated, ${notFoundCount} not found`);
  }

  function clearForm() {
    if (!form) return;
    
    const inputs = form.querySelectorAll('input[type="text"], textarea');
    inputs.forEach(input => {
      // Don't clear BankID and OurBranchID as they have default values
      if (input.id !== 'BankID' && input.id !== 'OurBranchID') {
        input.value = '';
      }
    });
  }

  async function saveProduct() {
    try {
      const ProductService = global.ProductService;
      if (!ProductService) {
        console.error("[ProductFDRDSC] ProductService not available");
        return;
      }

      const productID = readField("ProductID");
      const productName = readField("ProductName");

      if (!productName) {
        alert("Please enter a product name");
        return;
      }

      const formData = {
        BankID: readField("BankID") || "00",
        OurBranchID: readField("OurBranchID") || "0101",
        ProductID: productID,
        ProductName: productName,
        ProductDescription: readField("ProductDescription"),
        ProductTypeID: readField("ProductTypeID"),
        OperatorID: getOperatorId(),
        Direction: 1
      };

      let result;
      if (productID) {
        result = await ProductService.updateProduct(formData);
      } else {
        result = await ProductService.createProduct(formData);
      }

      if (result.success) {
        const action = productID ? "updated" : "created";
        alert(`Product ${action} successfully!`);
        clearForm();
        loadProducts();
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error("[ProductFDRDSC] Exception in saveProduct:", error);
      alert("Error saving product. Check console for details.");
    }
  }

  async function deleteProduct() {
    try {
      const ProductService = global.ProductService;
      if (!ProductService) {
        console.error("[ProductFDRDSC] ProductService not available");
        return;
      }

      const productID = readField("ProductID");
      if (!productID) {
        alert("Please select a product to delete");
        return;
      }

      if (confirm("Are you sure you want to delete this product?")) {
        const result = await ProductService.deleteProduct({ ProductID: productID });

        if (result.success) {
          alert("Product deleted successfully!");
          clearForm();
          loadProducts();
        } else {
          alert(`Error: ${result.message}`);
        }
      }
    } catch (error) {
      console.error("[ProductFDRDSC] Exception in deleteProduct:", error);
      alert("Error deleting product. Check console for details.");
    }
  }

  // Expose functions globally for onclick handlers
  global.editProductRow = function(productID) {
    const rows = document.querySelectorAll('#productContainer tbody tr');
    rows.forEach(row => {
      if (row.querySelector('td:first-child').textContent.trim() === productID) {
        const cells = row.querySelectorAll('td');
        const product = {
          ProductID: cells[0].textContent.trim(),
          ProductName: cells[1].textContent.trim(),
          ProductTypeID: cells[2].textContent.trim(),
          ProductDescription: cells[3].textContent.trim()
        };
        
        populateProductForm(product);
        
        // Scroll form into view
        const formElement = document.querySelector('.cm-top-identifiers') || form;
        if (formElement) {
          formElement.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  };

})(window);
