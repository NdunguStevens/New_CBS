function initializeProductMaintenancePage() {
  const { ServiceLoader } = window;
  
  console.log('🚀 initializeProductMaintenancePage called - DOM readyState:', document.readyState);
  console.log('🚀 Product Maintenance page initializing...');
  
  (async function() {
    try {
      // Load dependencies
      console.log('📚 Loading core services...');
      await ServiceLoader.loadCore();
      console.log('✓ Core loaded');
      
      console.log('📚 Loading ProductSBCACSService...');
      await ServiceLoader.loadProductSBCACSService();
      console.log('✓ ProductSBCACSService loaded');
      
      console.log('📚 Loading LookupService...');
      await ServiceLoader.loadLookupService();
      console.log('✓ LookupService loaded');
      
      const ProductSBCACSService = window.ProductSBCACSService;
      const LookupService = window.LookupService;
      
      console.log('✓ All services loaded successfully');
      
      const DEFAULT_PRODUCT_TYPE_ID = 'SB';
      let currentProduct = null;
      let isEditMode = false;
      
      // Initialize page
      async function initPage() {
        console.log('🎯 Initializing page...');
        
        try {
          // Set default values from session storage
          const defaultBankID = sessionStorage.getItem("BankID") || "00";
          const defaultBranchID = sessionStorage.getItem("OurBranchID") || "0101";
          const defaultOperatorID = sessionStorage.getItem("OperatorID") || "CSADM";
          
          // Load all dropdowns - use allSettled so one failure doesn't break the page
          console.log('📥 Loading all dropdowns...');
          
          // Wrap each loader in try-catch to ensure isolation
          async function safeLoadProductTypes() {
            try {
              await loadProductTypes();
              return { status: 'fulfilled', value: 'ProductTypes' };
            } catch (e) {
              console.error('LoadProductTypes failed:', e);
              return { status: 'rejected', reason: e };
            }
          }
          
          async function safeLoadProductCategories() {
            try {
              await loadProductCategories();
              return { status: 'fulfilled', value: 'ProductCategories' };
            } catch (e) {
              console.warn('LoadProductCategories failed:', e);
              return { status: 'rejected', reason: e };
            }
          }
          
          async function safeLoadAccountingRules() {
            try {
              await loadAccountingRules();
              return { status: 'fulfilled', value: 'AccountingRules' };
            } catch (e) {
              console.warn('LoadAccountingRules failed:', e);
              return { status: 'rejected', reason: e };
            }
          }
          
          async function safeLoadAccountClassIDs() {
            try {
              await loadAccountClassIDs();
              return { status: 'fulfilled', value: 'AccountClassIDs' };
            } catch (e) {
              console.warn('LoadAccountClassIDs failed:', e);
              return { status: 'rejected', reason: e };
            }
          }
          
          async function safeLoadInterestTypes() {
            try {
              await loadInterestTypes();
              return { status: 'fulfilled', value: 'InterestTypes' };
            } catch (e) {
              console.warn('LoadInterestTypes failed:', e);
              return { status: 'rejected', reason: e };
            }
          }
          
          async function safeLoadInterestCalcRules() {
            try {
              await loadInterestCalcRules();
              return { status: 'fulfilled', value: 'InterestCalcRules' };
            } catch (e) {
              console.warn('LoadInterestCalcRules failed:', e);
              return { status: 'rejected', reason: e };
            }
          }
          
          async function safeLoadCustomerRestrictions() {
            try {
              await loadCustomerRestrictions();
              return { status: 'fulfilled', value: 'CustomerRestrictions' };
            } catch (e) {
              console.warn('LoadCustomerRestrictions failed:', e);
              return { status: 'rejected', reason: e };
            }
          }

          async function safeLoadAccrualFrequency() {
            try {
              await loadAccrualFrequency();
              return { status: 'fulfilled', value: 'AccrualFrequency' };
            } catch (e) {
              console.warn('LoadAccrualFrequency failed:', e);
              return { status: 'rejected', reason: e };
            }
          }
          
          // Execute all loaders
          const results = await Promise.all([
            safeLoadProductTypes(),
            safeLoadProductCategories(),
            safeLoadAccountingRules(),
            safeLoadAccountClassIDs(),
            safeLoadInterestTypes(),
            safeLoadInterestCalcRules(),
            safeLoadCustomerRestrictions(),
            safeLoadAccrualFrequency()
          ]);
          
          // Log results
          let failureCount = 0;
          results.forEach((result) => {
            if (result.status === 'fulfilled') {
              console.log(`  ✓ ${result.value} loaded successfully`);
            } else {
              console.warn(`  ⚠ ${result.value ?? 'Unknown'} failed to load`);
              failureCount++;
            }
          });
          
          // Fail only if ProductTypes failed to load (critical)
          const productTypesResult = results[0];
          if (productTypesResult.status === 'rejected') {
            throw new Error('Critical: ProductTypes dropdown failed to load. Check console for details.');
          }
          
          console.log(`✓ Dropdown initialization complete (${8 - failureCount}/8 loaded)`);
          
          attachButtonHandlers();
          
          console.log('✓ Page initialization complete');
        } catch (error) {
          console.error('❌ Error in initPage:', error);
          console.error('  Message:', error.message);
          console.error('  Stack:', error.stack);
          throw error;
        }
      }
      
      async function loadProductTypes() {
        const select = document.getElementById('ProductTypes');
        if (!select) {
          console.warn('⚠ ProductTypes select not found');
          return;
        }
        
        console.log('  📥 Loading ProductTypes from LookupService...');
        
        if (!LookupService) {
          console.error('  ❌ LookupService not available');
          throw new Error('LookupService not loaded');
        }
        
        if (typeof LookupService.getSystemCodeOptions !== 'function') {
          console.error('  ❌ LookupService.getSystemCodeOptions is not a function');
          console.error('  Available methods:', Object.keys(LookupService));
          throw new Error('getSystemCodeOptions method not found');
        }
        
        console.log('  ✓ LookupService ready, calling getSystemCodeOptions("ProductTypeID")');
        
        const options = await LookupService.getSystemCodeOptions('ProductTypeID');
        console.log('  📦 Options received from LookupService:', options, '(type:', typeof options, 'isArray:', Array.isArray(options), ')');
        
        if (!Array.isArray(options)) {
          console.error('  ❌ Expected array but got:', typeof options);
          throw new Error('getSystemCodeOptions did not return an array');
        }
        
        if (options.length === 0) {
          console.warn('  ⚠ No ProductType options returned from LookupService');
        }
        
        select.innerHTML = '<option value="">--Select--</option>';
        let added = 0;
        
        for (const opt of options) {
          const value = opt.value ?? opt.Value ?? opt.code ?? opt.Code;
          const label = opt.label ?? opt.Label ?? opt.description ?? opt.Description ?? value;
          
          if (!value) {
            console.warn('  ⚠ Skipping option with no value:', opt);
            continue;
          }
          
          const optionEl = document.createElement('option');
          optionEl.value = String(value);
          optionEl.textContent = String(label);
          select.appendChild(optionEl);
          added++;
          console.log(`    ✓ Added ProductType: "${String(value)}" = "${String(label)}"`);
        }
        
        console.log(`  ✓ ProductTypes dropdown populated with ${added} options`);
      }
      
      async function loadProductCategories() {
        const select = document.getElementById('ProductCategory');
        if (!select) return;
        
        try {
          const options = await LookupService.getSystemCodeOptions('ProductCategoryID');
          if (Array.isArray(options)) {
            select.innerHTML = '<option value="">--Select--</option>';
            for (const opt of options) {
              const value = opt.value ?? opt.Value ?? opt.code ?? opt.Code;
              const label = opt.label ?? opt.Label ?? opt.description ?? opt.Description ?? value;
              if (!value) continue;
              
              const optionEl = document.createElement('option');
              optionEl.value = String(value);
              optionEl.textContent = String(label);
              select.appendChild(optionEl);
            }
          }
        } catch (error) {
          console.warn('⚠ Could not load ProductCategories:', error.message);
        }
      }
      
      async function loadAccountingRules() {
        const select = document.getElementById('AccountingRule');
        if (!select) return;
        
        try {
          const options = await LookupService.getSystemCodeOptions('AccountingRuleID');
          if (Array.isArray(options)) {
            select.innerHTML = '<option value="">--Select--</option>';
            for (const opt of options) {
              const value = opt.value ?? opt.Value ?? opt.code ?? opt.Code;
              const label = opt.label ?? opt.Label ?? opt.description ?? opt.Description ?? value;
              if (!value) continue;
              
              const optionEl = document.createElement('option');
              optionEl.value = String(value);
              optionEl.textContent = String(label);
              select.appendChild(optionEl);
            }
          }
        } catch (error) {
          console.warn('⚠ Could not load AccountingRules:', error.message);
        }
      }
      
      async function loadAccountClassIDs() {
        const select = document.getElementById('AccountClassID');
        if (!select) return;
        
        try {
          const options = await LookupService.getSystemCodeOptions('AccountClassID');
          if (Array.isArray(options)) {
            select.innerHTML = '<option value="">--Select--</option>';
            for (const opt of options) {
              const value = opt.value ?? opt.Value ?? opt.code ?? opt.Code;
              const label = opt.label ?? opt.Label ?? opt.description ?? opt.Description ?? value;
              if (!value) continue;
              
              const optionEl = document.createElement('option');
              optionEl.value = String(value);
              optionEl.textContent = String(label);
              select.appendChild(optionEl);
            }
          }
        } catch (error) {
          console.warn('⚠ Could not load AccountClassIDs:', error.message);
        }
      }
      
      async function loadInterestTypes() {
        const selects = document.querySelectorAll('[id$="InterestType"]');
        if (selects.length === 0) return;
        
        for (const select of selects) {
          try {
            const options = await LookupService.getSystemCodeOptions('InterestTypeID');
            if (Array.isArray(options)) {
              select.innerHTML = '<option>--Select--</option>';
              for (const opt of options) {
                const value = opt.value ?? opt.Value ?? opt.code ?? opt.Code;
                const label = opt.label ?? opt.Label ?? opt.description ?? opt.Description ?? value;
                if (!value) continue;
                
                const optionEl = document.createElement('option');
                optionEl.value = String(value);
                optionEl.textContent = String(label);
                select.appendChild(optionEl);
              }
            }
          } catch (error) {
            console.warn('⚠ Could not load InterestTypes:', error.message);
          }
        }
      }
      
      async function loadInterestCalcRules() {
        const selects = document.querySelectorAll('[id$="InterestCalcRule"]');
        if (selects.length === 0) return;
        
        for (const select of selects) {
          try {
            const options = await LookupService.getSystemCodeOptions('InterestCalculationRuleID');
            if (Array.isArray(options)) {
              select.innerHTML = '<option>--Select--</option>';
              for (const opt of options) {
                const value = opt.value ?? opt.Value ?? opt.code ?? opt.Code;
                const label = opt.label ?? opt.Label ?? opt.description ?? opt.Description ?? value;
                if (!value) continue;
                
                const optionEl = document.createElement('option');
                optionEl.value = String(value);
                optionEl.textContent = String(label);
                select.appendChild(optionEl);
              }
            }
          } catch (error) {
            console.warn('⚠ Could not load InterestCalcRules:', error.message);
          }
        }
      }
      
      async function loadCustomerRestrictions() {
        const select = document.getElementById('CustomerRestriction');
        if (!select) return;
        
        try {
          const options = await LookupService.getSystemCodeOptions('CustomerRestrictionID');
          if (Array.isArray(options)) {
            select.innerHTML = '<option value="">--Select--</option>';
            for (const opt of options) {
              const value = opt.value ?? opt.Value ?? opt.code ?? opt.Code;
              const label = opt.label ?? opt.Label ?? opt.description ?? opt.Description ?? value;
              if (!value) continue;
              
              const optionEl = document.createElement('option');
              optionEl.value = String(value);
              optionEl.textContent = String(label);
              select.appendChild(optionEl);
            }
          }
        } catch (error) {
          console.warn('⚠ Could not load CustomerRestrictions:', error.message);
        }
      }

      async function loadAccrualFrequency() {
        // Load for both Credit and Debit Int. Accrual Frequency and Int. Appl. Frequency dropdowns
        const selects = [
          document.getElementById('CreditIntAccrualFreq'),
          document.getElementById('DebitIntAccrualFreq'),
          document.getElementById('CreditIntApplFreq'),
          document.getElementById('DebitIntApplFreq')
        ].filter(el => el !== null);

        if (selects.length === 0) return;

        try {
          const options = await LookupService.getSystemCodeOptions('AccrualFrequencyID');
          if (Array.isArray(options)) {
            selects.forEach(select => {
              select.innerHTML = '<option value="">--Select--</option>';
              for (const opt of options) {
                const value = opt.value ?? opt.Value ?? opt.code ?? opt.Code;
                const label = opt.label ?? opt.Label ?? opt.description ?? opt.Description ?? value;
                if (!value) continue;
                
                const optionEl = document.createElement('option');
                optionEl.value = String(value);
                optionEl.textContent = String(label);
                select.appendChild(optionEl);
              }
            });
          }
        } catch (error) {
          console.warn('⚠ Could not load AccrualFrequency:', error.message);
        }
      }
      
      function attachButtonHandlers() {
        const buttons = document.querySelectorAll("[data-shell-mode], [data-submit-action]");
        let viewBtn, addBtn, editBtn, deleteBtn, saveBtn, cancelBtn;
        
        console.log('🔎 Found', buttons.length, 'action buttons');
        buttons.forEach((btn, idx) => {
          const mode = btn.getAttribute('data-shell-mode');
          const action = btn.getAttribute('data-submit-action');
          const text = mode || action;
          console.log(`  Button ${idx}: "${text}"`);
          
          if (mode === 'View') viewBtn = btn;
          if (mode === 'Add') addBtn = btn;
          if (mode === 'Update') editBtn = btn;
          if (mode === 'Delete') deleteBtn = btn;
          if (action === 'save') saveBtn = btn;
          if (action === 'cancel') cancelBtn = btn;
        });
        
        if (viewBtn) {
          console.log('✓ View button found and attached');
          viewBtn.addEventListener("click", handleView);
        }
        
        if (addBtn) {
          console.log('✓ Add button found and attached');
          addBtn.addEventListener("click", handleAdd);
        }
        
        if (editBtn) {
          console.log('✓ Edit button found and attached');
          editBtn.addEventListener("click", handleEdit);
        }
        
        if (deleteBtn) {
          console.log('✓ Delete button found and attached');
          deleteBtn.addEventListener("click", handleDelete);
        }
        
        if (saveBtn) {
          console.log('✓ Save button found and attached');
          saveBtn.addEventListener("click", handleSave);
        }
        
        if (cancelBtn) {
          console.log('✓ Cancel button found and attached');
          cancelBtn.addEventListener("click", handleCancel);
        }
        
        // Product Search Button Handler
        const productSearchBtn = document.querySelector('[aria-label="Search product"]');
        if (productSearchBtn) {
          productSearchBtn.addEventListener('click', openProductSearchModal);
        }
      }
      
      async function handleView() {
        console.log('🔍 View button clicked');
        const productID = document.getElementById('ProductID').value;
        
        if (!productID) {
          alert("Please enter Product ID");
          return;
        }
        
        try {
          const result = await ProductSBCACSService.getProductSB({
            BankID: "00",
            OurBranchID: "0101",
            ProductID: productID,
            ProductTypeID: document.getElementById('ProductTypes').value || 'SB',
            OperatorID: "CSADM",
            Direction: 1
          });
          
          console.log('📦 API Response:', result);
          console.log('  Success:', result.success);
          console.log('  Data:', result.data);
          console.log('  Message:', result.message);
          
          if (result.success && result.data) {
            currentProduct = result.data;
            displayProductDetails(result.data);
            console.log('✓ Product loaded successfully');
          } else if (result.success === false) {
            alert(`Error: ${result.message || 'Unknown error'}`);
          } else {
            console.warn('⚠ Unexpected response format - no data returned');
            alert('Error: No product data returned');
          }
        } catch (error) {
          console.error("Error loading product:", error);
          console.error("  Error message:", error.message);
          console.error("  Error stack:", error.stack);
          alert("Error loading product details: " + error.message);
        }
      }
      
      function handleAdd() {
        console.log('➕ Add button clicked');
        clearForm();
        isEditMode = false;
        document.getElementById('ProductID').disabled = false;
      }
      
      function handleEdit() {
        console.log('✏️ Edit button clicked');
        if (!currentProduct) {
          alert("Please view a product first");
          return;
        }
        isEditMode = true;
        document.getElementById('ProductID').disabled = true;
      }
      
      async function handleDelete() {
        console.log('🗑️ Delete button clicked');
        if (!currentProduct) {
          alert("Please view a product first");
          return;
        }
        
        const productID = document.getElementById('ProductID').value;
        if (!confirm(`Are you sure you want to delete product ${productID}?`)) {
          console.log('  ℹ Delete cancelled by user');
          return;
        }
        
        try {
          console.log('  Deleting product:', productID);
          const result = await ProductSBCACSService.deleteProductSB({
            ProductID: productID
          });
          
          console.log('  📦 Delete response:', result);
          
          if (result.success) {
            alert("Product deleted successfully!");
            clearForm();
            currentProduct = null;
            console.log('  ✓ Product deleted');
          } else {
            alert(`Error: ${result.message}`);
          }
        } catch (error) {
          console.error("Error deleting product:", error);
          console.error("  Error message:", error.message);
          alert("Error deleting product: " + error.message);
        }
      }
      
      async function handleSave() {
        console.log('💾 Save button clicked');
        
        const productID = document.getElementById('ProductID').value;
        if (!productID) {
          alert("Product ID is required");
          return;
        }
        
        const formData = getFormData();
        console.log('  Saving in', isEditMode ? 'UPDATE' : 'CREATE', 'mode');
        console.log('  Form data:', formData);
        
        try {
          const result = isEditMode
            ? await ProductSBCACSService.updateProductSB(formData)
            : await ProductSBCACSService.createProductSB(formData);
          
          console.log('  📦 Save response:', result);
          
          if (result.success) {
            const message = isEditMode ? "Product updated successfully!" : "Product created successfully!";
            alert(message);
            console.log('  ✓', message);
            clearForm();
            isEditMode = false;
            currentProduct = null;
          } else {
            alert(`Error: ${result.message}`);
            console.warn('  ⚠ Save failed:', result.message);
          }
        } catch (error) {
          console.error("Error saving product:", error);
          console.error("  Error message:", error.message);
          alert("Error saving product: " + error.message);
        }
      }
      
      function handleCancel() {
        console.log('❌ Cancel button clicked');
        clearForm();
        isEditMode = false;
        currentProduct = null;
      }
      
      function displayProductDetails(data) {
        if (!data) {
          console.error('❌ displayProductDetails called with null/undefined data');
          return;
        }
        
        console.log('📋 Displaying product details, data structure:', Object.keys(data));
        
        const productData = Array.isArray(data.Details01) && data.Details01.length > 0 
          ? data.Details01[0] 
          : data;
        
        console.log('📋 Using data structure:', Object.keys(productData));
        
        const productIDEl = document.getElementById('ProductID');
        const productTypesEl = document.getElementById('ProductTypes');
        const productCategoryEl = document.getElementById('ProductCategory');
        const currencyEl = document.getElementById('Currency');
        const productCodeEl = document.getElementById('ProductCode');
        
        if (productIDEl) productIDEl.value = productData.ProductID || productData.productID || "";
        if (productTypesEl) productTypesEl.value = productData.ProductTypeID || productData.productTypeID || "";
        if (productCategoryEl) productCategoryEl.value = productData.ProductCategoryID || productData.productCategoryID || "";
        if (currencyEl) currencyEl.value = productData.CurrencyID || productData.currencyID || "";
        if (productCodeEl) productCodeEl.value = productData.ProductCode || productData.productCode || "";
        
        console.log('✓ Product details displayed successfully');
      }
      
      function getFormData() {
        return {
          ProductID: document.getElementById('ProductID').value,
          ProductTypeID: document.getElementById('ProductTypes').value,
          ProductCategoryID: document.getElementById('ProductCategory').value,
          CurrencyID: document.getElementById('Currency').value,
          ProductCode: document.getElementById('ProductCode').value
        };
      }
      
      function clearForm() {
        document.getElementById('ProductID').value = "";
        document.getElementById('ProductTypes').value = "";
        document.getElementById('ProductCategory').value = "";
        document.getElementById('Currency').value = "";
        document.getElementById('ProductCode').value = "";
        document.getElementById('ProductID').disabled = false;
      }
      
      function openProductSearchModal() {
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
        iframe.src = '../common/product-search.html';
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

        header.querySelector('.close-btn').addEventListener('click', () => overlay.remove());

        modal.appendChild(header);
        modal.appendChild(iframe);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) overlay.remove();
        });

        // Listen for product selection from iframe
        window.addEventListener('message', (event) => {
          if (event.data && event.data.type === 'PRODUCT_SELECTED') {
            const { productId, productTypeId } = event.data;
            document.getElementById('ProductID').value = productId;
            document.getElementById('ProductTypes').value = productTypeId;
            overlay.remove();
          } else if (event.data && event.data.type === 'CLOSE_SEARCH') {
            overlay.remove();
          }
        });
      }
      
      // Initialize page
      await initPage();
      
    } catch (error) {
      console.error('❌ Fatal error during initialization:', error);
      alert('Error loading Product Maintenance page. Check browser console for details.');
      throw error;
    }
  })();
}

// Wait for DOM to be fully loaded before initializing
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeProductMaintenancePage);
} else {
  initializeProductMaintenancePage();
}
