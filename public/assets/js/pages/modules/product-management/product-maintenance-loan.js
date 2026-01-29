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
      disableFormFields(); // Disable all fields on load
    }

    function disableFormFields() {
      console.log("[ProductMaintenanceLoan] Disabling form fields");
      
      // Disable all text inputs except Product field (needed for View)
      document.querySelectorAll('input[type="text"], input[type="date"], input[type="number"], textarea').forEach(el => {
        if (el.id !== 'Product') {
          el.disabled = true;
        }
      });
      
      // Disable all dropdowns
      document.querySelectorAll('select').forEach(el => {
        el.disabled = true;
      });
      
      // Disable all checkboxes
      document.querySelectorAll('input[type="checkbox"]').forEach(el => {
        el.disabled = true;
      });

      // Disable all lookup buttons except product search
      document.querySelectorAll('.btn-lookup').forEach(btn => {
        if (btn.id !== 'productSearchBtn') {
          btn.disabled = true;
        }
      });
      
      // Disable all action buttons on initial load
      const allButtons = Array.from(document.querySelectorAll('button'));
      const saveBtn = allButtons.find(b => b.textContent.includes('Save'));
      const cancelBtn = allButtons.find(b => b.textContent.includes('Cancel'));
      const editBtn = allButtons.find(b => b.textContent.includes('Edit'));
      const deleteBtn = allButtons.find(b => b.textContent.includes('Delete'));
      const addBtn = allButtons.find(b => b.textContent.includes('Add'));
      
      if (saveBtn) saveBtn.disabled = true;
      if (cancelBtn) cancelBtn.disabled = true;
      if (editBtn) editBtn.disabled = true;
      if (deleteBtn) deleteBtn.disabled = true;
      if (addBtn) addBtn.disabled = true;
    }

    function enableFormFields() {
      console.log("[ProductMaintenanceLoan] Enabling form fields");
      
      // Enable all text inputs
      document.querySelectorAll('input[type="text"], input[type="date"], input[type="number"], textarea').forEach(el => {
        el.disabled = false;
      });
      
      // Enable all dropdowns
      document.querySelectorAll('select').forEach(el => {
        el.disabled = false;
      });
      
      // Enable all checkboxes
      document.querySelectorAll('input[type="checkbox"]').forEach(el => {
        el.disabled = false;
      });

      // Enable all lookup buttons
      document.querySelectorAll('.btn-lookup').forEach(btn => {
        btn.disabled = false;
      });
      
      // Enable Cancel button (Save is enabled separately in Add/Edit handlers)
      const allButtons = Array.from(document.querySelectorAll('button'));
      const cancelBtn = allButtons.find(b => b.textContent.includes('Cancel'));
      
      if (cancelBtn) cancelBtn.disabled = false;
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
          enableFormFields(); // Enable fields for data entry
          
          // Enable Save button when Add is clicked
          const saveBtn = allButtons.find(b => b.textContent.includes('Save'));
          if (saveBtn) saveBtn.disabled = false;
          
          console.log("[ProductMaintenanceLoan] Form cleared for new entry");
        });
      }

      // Edit button
      const editBtn = allButtons.find(b => b.textContent.includes('Edit'));
      if (editBtn) {
        editBtn.addEventListener("click", (e) => {
          e.preventDefault();
          enableFormFields(); // Enable fields for editing
          
          // Enable Save button when Edit is clicked
          const saveBtn = allButtons.find(b => b.textContent.includes('Save'));
          if (saveBtn) saveBtn.disabled = false;
          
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
          disableFormFields(); // Disable fields after cancel
          e.preventDefault();
          clearForm();
        });
      }

      // Product search button
      const productSearchBtn = document.getElementById('productSearchBtn');
      if (productSearchBtn) {
        productSearchBtn.addEventListener('click', handleProductSearch);
        console.log('[ProductMaintenanceLoan] Product search button attached');
      } else {
        console.warn('[ProductMaintenanceLoan] Product search button not found');
      }

      // Add F2 key handler to Product field
      const productField = document.getElementById('Product');
      if (productField) {
        productField.addEventListener('keydown', function(e) {
          if (e.key === 'F2') {
            e.preventDefault();
            console.log('[ProductMaintenanceLoan] F2 pressed on Product field');
            handleProductSearch();
          }
        });
        console.log('[ProductMaintenanceLoan] F2 key handler attached to Product field');
      } else {
        console.warn('[ProductMaintenanceLoan] Product field not found for F2 handler');
      }
    }

    function handleProductSearch() {
      console.log('[ProductMaintenanceLoan] Opening product search modal');
      
      // Create modal overlay and iframe
      const overlay = document.createElement('div');
      overlay.className = 'product-search-modal-overlay';
      overlay.style.cssText = `
        position: fixed; top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(4px);
        z-index: 9999; display: flex; align-items: center; justify-content: center;
        padding: 20px;
      `;

      const modal = document.createElement('div');
      modal.style.cssText = `
        width: 900px; height: 600px; background: white;
        border-radius: 16px; overflow: hidden;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        display: flex; flex-direction: column;
      `;

      const iframe = document.createElement('iframe');
      iframe.src = '../../modules/common/product-search.html';
      iframe.style.cssText = 'flex: 1; width: 100%; border: none;';

      const header = document.createElement('div');
      header.style.cssText = `
        padding: 10px 20px; border-bottom: 1px solid #eee; 
        display: flex; justify-content: space-between; align-items: center;
        background: #f8fafc;
      `;
      header.innerHTML = `
        <span style="font-weight:600">Product Search</span>
        <button class="close-btn" style="border:none;background:none;font-size:18px;cursor:pointer">&times;</button>
      `;

      header.querySelector('.close-btn').addEventListener('click', () => {
        overlay.remove();
        messageHandler.remove();
      });

      modal.appendChild(header);
      modal.appendChild(iframe);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.remove();
          messageHandler.remove();
        }
      });

      // Create a one-time message handler
      const messageHandler = {
        handler: function(event) {
          console.log('[ProductMaintenanceLoan] Message received:', event.data);
          
          if (event.data && event.data.type === 'PRODUCT_SELECTED') {
            console.log('[ProductMaintenanceLoan] Product selected:', event.data);
            const { productId, productTypeId } = event.data;
            
            const productField = document.getElementById('Product');
            if (productField) {
              const newValue = productId ? String(productId).trim() : '';
              productField.value = newValue;
              console.log('[ProductMaintenanceLoan] Product field updated to:', newValue);
            } else {
              console.error('[ProductMaintenanceLoan] Product field not found');
            }
            
            overlay.remove();
            messageHandler.remove();
          } else if (event.data && event.data.type === 'CLOSE_SEARCH') {
            overlay.remove();
            messageHandler.remove();
          }
        },
        remove: function() {
          window.removeEventListener('message', this.handler);
          console.log('[ProductMaintenanceLoan] Message listener removed');
        }
      };
      
      // Add the listener
      window.addEventListener('message', messageHandler.handler);
      console.log('[ProductMaintenanceLoan] Message listener added for product selection');
    }

    async function loadProducts() {
      const viewBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('View') && !b.textContent.includes('Withdrawal'));
      const originalText = viewBtn ? viewBtn.innerHTML : '';
      
      try {
        // Get ProductID from the Product field
        const productField = document.getElementById('Product');
        const productID = productField?.value?.trim();

        if (!productID) {
          alert('Please enter a Product ID');
          if (productField) productField.focus();
          return;
        }

        console.log("[ProductMaintenanceLoan] Loading product:", productID);

        // Show loading state
        if (viewBtn) {
          viewBtn.disabled = true;
          viewBtn.innerHTML = '<i class="bi bi-hourglass-split me-1"></i>Loading...';
        }

        // Get session values or use defaults
        const bankID = sessionStorage.getItem("BankID") || localStorage.getItem("BankID") || "00";
        const branchID = sessionStorage.getItem("OurBranchID") || localStorage.getItem("OurBranchID") || "0101";
        const operatorID = sessionStorage.getItem("OperatorID") || localStorage.getItem("OperatorID") || "CSADM";

        const requestData = {
          BankID: bankID,
          OurBranchID: branchID,
          ProductID: productID,
          OperatorID: operatorID,
          Direction: 1
        };

        console.log("[ProductMaintenanceLoan] Request data:", requestData);

        const result = await ProductLoanService.getProductLoan(requestData);

        console.log("[ProductMaintenanceLoan] Full API Response:", result);

        if (result.success || result.isSuccess) {
          console.log("[ProductMaintenanceLoan] Product loaded successfully");
          displayProducts(result.data);
          
          // Enable Add, Edit, Delete and Cancel buttons after successful view
          const allButtons = Array.from(document.querySelectorAll('button'));
          const addBtn = allButtons.find(b => b.textContent.includes('Add'));
          const editBtn = allButtons.find(b => b.textContent.includes('Edit'));
          const deleteBtn = allButtons.find(b => b.textContent.includes('Delete'));
          const cancelBtn = allButtons.find(b => b.textContent.includes('Cancel'));
          if (addBtn) addBtn.disabled = false;
          if (editBtn) editBtn.disabled = false;
          if (deleteBtn) deleteBtn.disabled = false;
          if (cancelBtn) cancelBtn.disabled = false;
        } else {
          const errorMsg = result.message || "Failed to load product";
          alert(`Error: ${errorMsg}`);
          console.error("[ProductMaintenanceLoan] Load failed:", errorMsg);
        }
      } catch (error) {
        console.error("[ProductMaintenanceLoan] Exception in loadProducts:", error);
        alert("Error loading product: " + error.message);
      } finally {
        // Restore button state
        if (viewBtn) {
          viewBtn.disabled = false;
          viewBtn.innerHTML = originalText;
        }
      }
    }

    function displayProducts(responseData) {
      try {
        console.log("[ProductMaintenanceLoan] displayProducts called with:", responseData);

        let productData = null;

        // Handle object with Details01 property (most common format)
        if (responseData && responseData.Details01) {
          console.log("[ProductMaintenanceLoan] Response has Details01 property");
          const detailsArray = responseData.Details01;
          if (Array.isArray(detailsArray) && detailsArray.length > 0) {
            productData = detailsArray[0];
            console.log("[ProductMaintenanceLoan] Extracted from Details01[0]");
          }
        }
        // Handle array format
        else if (Array.isArray(responseData)) {
          console.log("[ProductMaintenanceLoan] Response is array");
          productData = responseData[0] || null;
        }
        // Handle object with Details property
        else if (responseData && responseData.Details) {
          console.log("[ProductMaintenanceLoan] Response has Details property");
          const detailsArray = responseData.Details;
          if (Array.isArray(detailsArray) && detailsArray.length > 0) {
            productData = detailsArray[0];
          }
        }
        // Direct object
        else if (responseData && typeof responseData === "object") {
          console.log("[ProductMaintenanceLoan] Response is direct object");
          productData = responseData;
        }

        if (productData) {
          console.log("[ProductMaintenanceLoan] Product data to populate:", productData);
          populateProductForm(productData);
        } else {
          console.warn("[ProductMaintenanceLoan] No product data found");
          alert("No data found for this Product ID");
        }
      } catch (error) {
        console.error("[ProductMaintenanceLoan] Error in displayProducts:", error);
        alert("Error displaying product data: " + error.message);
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
      console.log("[ProductMaintenanceLoan] Clearing form for new entry");
      
      // Clear all text inputs
      document.querySelectorAll('input[type="text"], input[type="date"], input[type="number"], textarea').forEach(el => {
        if (el.id !== 'BankID' && el.id !== 'OurBranchID') {
          el.value = '';
        }
      });
      
      // Reset all dropdowns to first option
      document.querySelectorAll('select').forEach(el => {
        el.selectedIndex = 0;
      });
      
      // Uncheck all checkboxes
      document.querySelectorAll('input[type="checkbox"]').forEach(el => {
        el.checked = false;
      });
      
      // Focus on Product field
      const productField = document.getElementById('Product');
      if (productField) {
        productField.focus();
      }
      
      console.log("[ProductMaintenanceLoan] Form cleared successfully");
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
