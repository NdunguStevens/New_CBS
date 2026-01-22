(async function() {
  const { ServiceLoader } = window;

  // Prevent duplicate loading
  if (window.__ProductMaintenanceLoanLoaded) return;
  window.__ProductMaintenanceLoanLoaded = true;

  try {
    // Load dependencies
    await ServiceLoader.loadCore();
    await ServiceLoader.loadProductLoanService();
    await ServiceLoader.loadLookupService();

    const ProductLoanService = window.ProductLoanService;
    const LookupService = window.LookupService;

    const FORM_ID = "product-maintenance-loan-form";
    const SHELL_MODE = {
      VIEW: "View",
      ADD: "Add",
      EDIT: "Edit",
      DELETE: "Delete",
      SAVE: "Save",
      CANCEL: "Cancel"
    };

    console.log("[ProductMaintenanceLoan] Dependencies loaded successfully");

    function initPage() {
      console.log("[ProductMaintenanceLoan] Page initialized");
      initShellActions();
      loadDropdownOptions();
    }

    function initShellActions() {
      // Find all buttons in the form
      const allButtons = Array.from(document.querySelectorAll('button'));
      
      // View button - Load products
      const viewBtn = allButtons.find(b => b.textContent.includes('View') && !b.textContent.includes('Withdrawal'));
      if (viewBtn) {
        viewBtn.addEventListener("click", async (e) => {
          e.preventDefault();
          await loadProducts();
        });
      }

      // Add button - Clear form
      const addBtn = allButtons.find(b => b.textContent.includes('Add'));
      if (addBtn) {
        addBtn.addEventListener("click", (e) => {
          e.preventDefault();
          clearForm();
          console.log("[ProductMaintenanceLoan] Form cleared for new entry");
        });
      }

      // Edit button
      const editBtn = allButtons.find(b => b.textContent.includes('Edit'));
      if (editBtn) {
        editBtn.addEventListener("click", (e) => {
          e.preventDefault();
          console.log("[ProductMaintenanceLoan] Edit mode activated");
        });
      }

      // Delete button
      const deleteBtn = allButtons.find(b => b.textContent.includes('Delete'));
      if (deleteBtn) {
        deleteBtn.addEventListener("click", async (e) => {
          e.preventDefault();
          await deleteProduct();
        });
      }

      // Save button
      const saveBtn = allButtons.find(b => b.textContent.includes('Save'));
      if (saveBtn) {
        saveBtn.addEventListener("click", async (e) => {
          e.preventDefault();
          await saveProduct();
        });
      }

      // Cancel button
      const cancelBtn = allButtons.find(b => b.textContent.includes('Cancel'));
      if (cancelBtn) {
        cancelBtn.addEventListener("click", (e) => {
          e.preventDefault();
          clearForm();
        });
      }
    }

    async function loadProducts() {
      try {
        console.log("[ProductMaintenanceLoan] Loading products with data:", {
          BankID: "00",
          OurBranchID: "0101",
          ProductID: "",
          OperatorID: "CSADM",
          Direction: 1
        });

        const result = await ProductLoanService.getProductLoan({
          BankID: "00",
          OurBranchID: "0101",
          ProductID: "",
          OperatorID: "CSADM",
          Direction: 1
        });

        console.log("[ProductMaintenanceLoan] Full API Response:", result);

        if (result.success || result.isSuccess) {
          console.log("[ProductMaintenanceLoan] Products loaded successfully");
          displayProducts(result.data);
        } else {
          alert(`Error: ${result.message}`);
          console.error("[ProductMaintenanceLoan] Load failed:", result.message);
        }
      } catch (error) {
        console.error("[ProductMaintenanceLoan] Exception in loadProducts:", error);
        alert("Error loading products: " + error.message);
      }
    }

    function displayProducts(responseData) {
      try {
        console.log("[ProductMaintenanceLoan] displayProducts called with:", responseData);

        let productData = null;

        // Handle array format
        if (Array.isArray(responseData)) {
          console.log("[ProductMaintenanceLoan] Response is array");
          productData = responseData[0] || null;
        }
        // Handle object with Details property
        else if (responseData && responseData.Details) {
          console.log("[ProductMaintenanceLoan] Response has Details property");
          const detailsArray = responseData.Details01;
          if (Array.isArray(detailsArray) && detailsArray.length > 0) {
            productData = detailsArray[0];
          }
        }
        // Direct object
        else if (responseData && typeof responseData === "object") {
          productData = responseData;
        }

        if (productData) {
          console.log("[ProductMaintenanceLoan] Product data to populate:", productData);
          populateProductForm(productData);
        } else {
          console.warn("[ProductMaintenanceLoan] No product data found");
        }
      } catch (error) {
        console.error("[ProductMaintenanceLoan] Error in displayProducts:", error);
      }
    }

    function populateProductForm(product) {
      console.log("[ProductMaintenanceLoan] Starting to populate form with product:", product);

      const fieldMappings = {
        ProductID: "ProductID",
        ProductName: "ProductCode",
        ProductCode: "ProductCode",
        Currency: "CurrencyID",
        ValidFrom: "ValidFrom",
        ValidTo: "ValidTo",
        WorkflowID: "WorkflowID",
        AccountingRule: "AccountingRuleID",
        ProductCategory: "ProductCategoryID",
        AccountClassID: "ProductClassID",
        CustomerRestriction: "ProductTypeID",
        InterestType: "DbIntTypeID",
        InterestAppFrequency: "DbIntApplFrequencyID",
        PeriodType: "PeriodTypeID",
        MonthlyDifferentialAccrual: "MonthlyDiffAccrual",
        ProvisionFrequency: "ProvisionFrequencyID",
        InterestMenuID: "IntRateMenuID",
        InterestRounding: "DbRoundingID",
        IntCalculationRule: "DbIntCalcRuleID",
        LossProvision: "IsLossProvision",
        LoanClass: "LoanClassID",
        TaxRule: "DbIntTaxID",
        PenaltyRule: "PenaltyRuleID",
        PenaltyGraceDays: "PenaltyGraceDays",
        InstallmentRounding: "InstallmentRoundingID",
        RoundLastInstallment: "IsRoundLastInstallment",
        MinLoanAmount: "MinLoanAmount",
        MinTerm: "MinLoanTerm",
        CollateralPercentOfLoanAmount: "CollateralValue",
        MaxLoanAmount: "MaxLoanAmount",
        MaxTerm: "MaxTermExtendable",
        HolidayHandling: "HolidayHandlingTypeID",
        CollateralProductID: "CollateralProductID"
      };

      let populatedCount = 0;
      let notFoundCount = 0;

      for (const [fieldId, apiField] of Object.entries(fieldMappings)) {
        const element = document.getElementById(fieldId);
        if (!element) {
          console.warn(`[ProductMaintenanceLoan] ✗ Element not found: ${fieldId}`);
          notFoundCount++;
          continue;
        }

        const value = product[apiField];
        
        if (element.type === "checkbox") {
          element.checked = value === true || value === 1 || value === "true";
          console.log(`[ProductMaintenanceLoan] ✓ Set ${fieldId} checked = ${element.checked}`);
        } else if (element.tagName === "SELECT") {
          element.value = value || "";
          console.log(`[ProductMaintenanceLoan] ✓ Set ${fieldId} = ${value}`);
        } else {
          element.value = value || "";
          console.log(`[ProductMaintenanceLoan] ✓ Set ${fieldId} = ${value}`);
        }

        populatedCount++;
      }

      console.log(`[ProductMaintenanceLoan] Form population complete: ${populatedCount} fields populated, ${notFoundCount} not found`);
    }

    async function loadDropdownOptions() {
      try {
        console.log("[ProductMaintenanceLoan] Loading dropdown options...");

        const systemCodeMappings = {
          ValidFrom: "ValidFromDate",
          ValidTo: "ValidToDate",
          AccountingRule: "AccountingRuleID",
          ProductCategory: "ProductCategoryID",
          AccountClassID: "ProductClassID",
          CustomerRestriction: "ProductTypeID",
          InterestType: "DbIntTypeID",
          InterestAppFrequency: "DbIntApplFrequencyID",
          PeriodType: "PeriodTypeID",
          ProvisionFrequency: "ProvisionFrequencyID",
          InterestMenuID: "IntRateMenuID",
          InterestRounding: "DbRoundingID",
          IntCalculationRule: "DbIntCalcRuleID",
          LoanClass: "LoanClassID",
          TaxRule: "DbIntTaxID",
          PenaltyRule: "PenaltyRuleID",
          InstallmentRounding: "InstallmentRoundingID",
          HolidayHandling: "HolidayHandlingTypeID"
        };

        for (const [fieldId, codeId] of Object.entries(systemCodeMappings)) {
          try {
            const options = await LookupService.getSystemCodeOptions(codeId);
            if (options && options.length > 0) {
              populateDropdown(fieldId, options);
              console.log(`[ProductMaintenanceLoan] ✓ Populated ${fieldId} with ${options.length} options`);
            }
          } catch (error) {
            console.warn(`[ProductMaintenanceLoan] Failed to load options for ${codeId}:`, error.message);
          }
        }
      } catch (error) {
        console.error("[ProductMaintenanceLoan] Error loading dropdown options:", error);
      }
    }

    function populateDropdown(fieldId, options) {
      const select = document.getElementById(fieldId);
      if (!select) {
        console.warn(`[ProductMaintenanceLoan] Dropdown not found: ${fieldId}`);
        return;
      }

      select.innerHTML = '<option value="">--Select--</option>';
      options.forEach(opt => {
        const option = document.createElement("option");
        option.value = opt.value || opt.SystemSubID;
        option.textContent = opt.label || opt.SystemSubName;
        select.appendChild(option);
      });
    }

    async function saveProduct() {
      const productID = document.getElementById("ProductID")?.value;
      const formData = getFormData();

      try {
        if (productID) {
          const result = await ProductLoanService.updateProductLoan(formData);
          if (result.success || result.isSuccess) {
            alert("Product updated successfully!");
            await loadProducts();
          } else {
            alert(`Error: ${result.message}`);
          }
        } else {
          const result = await ProductLoanService.createProductLoan(formData);
          if (result.success || result.isSuccess) {
            alert("Product created successfully!");
            await loadProducts();
          } else {
            alert(`Error: ${result.message}`);
          }
        }
      } catch (error) {
        console.error("[ProductMaintenanceLoan] Error saving product:", error);
        alert("Error saving product: " + error.message);
      }
    }

    async function deleteProduct() {
      const productID = document.getElementById("ProductID")?.value;
      if (!productID) {
        alert("Please select a product to delete");
        return;
      }

      if (!confirm("Are you sure you want to delete this product?")) return;

      try {
        const result = await ProductLoanService.deleteProductLoan({ ProductID: productID });
        if (result.success || result.isSuccess) {
          alert("Product deleted successfully!");
          await loadProducts();
        } else {
          alert(`Error: ${result.message}`);
        }
      } catch (error) {
        console.error("[ProductMaintenanceLoan] Error deleting product:", error);
        alert("Error deleting product: " + error.message);
      }
    }

    function getFormData() {
      return {
        ProductID: document.getElementById("ProductID")?.value,
        ProductName: document.getElementById("ProductName")?.value,
        ProductCode: document.getElementById("ProductCode")?.value,
        CurrencyID: document.getElementById("Currency")?.value,
        ValidFromDate: document.getElementById("ValidFrom")?.value,
        ValidToDate: document.getElementById("ValidTo")?.value,
        AccountingRuleID: document.getElementById("AccountingRule")?.value,
        ProductCategoryID: document.getElementById("ProductCategory")?.value,
        CustomerRestrictionID: document.getElementById("CustomerRestriction")?.value,
        InterestTypeID: document.getElementById("InterestType")?.value,
        InterestAppFrequencyID: document.getElementById("InterestAppFrequency")?.value,
        DepositPeriodTypeID: document.getElementById("PeriodType")?.value,
        InterestMenuID: document.getElementById("InterestMenuID")?.value,
        InterestRoundingID: document.getElementById("InterestRounding")?.value,
        CalculationMethodID: document.getElementById("IntCalculationRule")?.value,
        TaxRuleID: document.getElementById("TaxRule")?.value,
        PenaltyRuleID: document.getElementById("PenaltyRule")?.value,
        PenaltyGraceDays: document.getElementById("PenaltyGraceDays")?.value,
        MinDepositAmount: document.getElementById("MinLoanAmount")?.value,
        MinTerm: document.getElementById("MinTerm")?.value,
        MaxDepositAmount: document.getElementById("MaxLoanAmount")?.value,
        MaxTerm: document.getElementById("MaxTerm")?.value,
        HolidayHandlingID: document.getElementById("HolidayHandling")?.value,
        BankID: "00",
        OurBranchID: "0101",
        OperatorID: "CSADM"
      };
    }

    function clearForm() {
      const form = document.getElementById(FORM_ID);
      if (!form) {
        console.warn("[ProductMaintenanceLoan] Form not found with id:", FORM_ID);
        // Fallback: clear all inputs in the page
        document.querySelectorAll('input[type="text"], input[type="date"], textarea, select').forEach(el => {
          if (el.id !== 'BankID' && el.id !== 'OurBranchID') {
            el.value = '';
          }
        });
      } else {
        form.reset();
      }
      console.log("[ProductMaintenanceLoan] Form cleared");
    }

    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initPage);
    } else {
      initPage();
    }
  } catch (error) {
    console.error("[ProductMaintenanceLoan] Initialization error:", error);
  }
})();
