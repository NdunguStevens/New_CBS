function initializeBillContractPage() {
  const { ServiceLoader } = window;
  
  console.log('🚀 initializeBillContractPage called - DOM readyState:', document.readyState);
  console.log('🚀 Product Bill Contract page initializing...');
  
  (async function() {
    try {
      // Load dependencies
      console.log('📚 Loading core services...');
      await ServiceLoader.loadCore();
      console.log('✓ Core loaded');
      
      console.log('📚 Loading ProductBillContractService...');
      await ServiceLoader.loadProductBillContractService();
      console.log('✓ ProductBillContractService loaded');
      
      console.log('📚 Loading LookupService...');
      await ServiceLoader.loadLookupService();
      console.log('✓ LookupService loaded');
      
      console.log('📚 Loading SearchService...');
      await ServiceLoader.loadSearchService();
      console.log('✓ SearchService loaded');
      
      const ProductBillContractService = window.ProductBillContractService;
      const LookupService = window.LookupService;
      const SearchService = window.SearchService;
      
      console.log('✓ All services loaded successfully');
      console.log('ProductBillContractService:', ProductBillContractService);
      
      // Initialize page
      function initPage() {
        console.log('🎯 Initializing page...');
        attachEventListeners();
        loadProductTypes();
        console.log('✓ Page initialization complete');
      }
      
      /**
       * Attach event listeners to buttons and controls
       */
      function attachEventListeners() {
        const actionButtons = document.querySelectorAll('.cm-shell__action');
        let viewBtn, saveBtn, deleteBtn;
        
        console.log('🔎 Found', actionButtons.length, 'buttons with cm-shell__action class');
        actionButtons.forEach((btn, idx) => {
          const text = btn.textContent.trim();
          console.log(`  Button ${idx}: "${text}"`);
          if (text === 'View') viewBtn = btn;
          if (text === 'Save') saveBtn = btn;
          if (text === 'Delete') deleteBtn = btn;
        });
        
        if (viewBtn) {
          console.log('✓ View button found and attached');
          viewBtn.addEventListener("click", handleViewBillProduct);
        } else {
          console.warn('⚠ View button not found');
          console.warn('Available buttons:', Array.from(actionButtons).map(b => b.textContent.trim()));
        }
        
        if (saveBtn) {
          console.log('✓ Save button found and attached');
          saveBtn.addEventListener("click", handleSaveBillContract);
        } else {
          console.warn('⚠ Save button not found');
        }
        
        if (deleteBtn) {
          console.log('✓ Delete button found and attached');
          deleteBtn.addEventListener("click", handleDeleteBillContract);
        } else {
          console.warn('⚠ Delete button not found');
        }
        
        const productSearchBtn = document.querySelector('[aria-label="Search product"]');
        if (productSearchBtn) {
          console.log('✓ Product search button found and attached');
          productSearchBtn.addEventListener("click", handleProductSearch);
        } else {
          console.warn('⚠ Product search button not found');
        }
      }
      
      /**
       * Load product types into the dropdown
       */
      async function loadProductTypes() {
        try {
          console.log('📥 Loading ProductTypes...');
          
          const options = await LookupService.getSystemCodeOptions("ProductTypeID");
          
          console.log('Product type options:', options);
          
          const select = document.getElementById("ProductTypes");
          if (select && options && options.length > 0) {
            select.innerHTML = '<option value="">--Select--</option>';
            options.forEach(opt => {
              select.innerHTML += `<option value="${opt.value}">${opt.label}</option>`;
            });
            console.log('✓ Product types loaded');
          } else {
            console.warn('No product types found or select element missing');
          }
        } catch (error) {
          console.error("Error loading product types:", error);
        }
      }
      
      /**
       * Handle View button click - retrieve bill product details
       */
      async function handleViewBillProduct() {
        console.log('🔍 View button clicked');
        
        const productIDInput = document.getElementById("ProductID");
        if (!productIDInput) {
          console.error('❌ ProductID input not found');
          alert("Form not fully loaded. Please refresh the page.");
          return;
        }
        
        const productID = productIDInput.value;
        
        if (!productID) {
          alert("Please enter a Product ID");
          return;
        }
        
        try {
          console.log('📤 Sending request with ProductID:', productID);
          
          const billData = {
            BankID: getBankID(),
            OurBranchID: getBranchID(),
            ProductID: productID,
            OperatorID: getOperatorID(),
            Direction: 1
          };
          
          console.log('📋 Request data:', billData);
          
          const result = await ProductBillContractService.getBillProduct(billData);
          
          console.log('📥 Full Response received:');
          console.log('  success:', result.success);
          console.log('  code:', result.code);
          console.log('  message:', result.message);
          console.log('  data:', result.data);
          console.log('  Full result object:', result);
          
          if (result.success) {
            console.log('✓ Data retrieved successfully');
            console.log('Data to display:', result.data);
            displayBillContractDetails(result.data);
          } else {
            alert(`Error: ${result.message || "Failed to retrieve bill product details"}`);
            console.error('❌ Error response:', result);
          }
        } catch (error) {
          console.error("❌ Error retrieving bill product:", error);
          console.error("Error stack:", error.stack);
          alert("An error occurred while retrieving bill product details. Check console for details.");
        }
      }
      
      /**
       * Handle Save button click - create or update bill contract
       */
      async function handleSaveBillContract() {
        try {
          const formData = getFormData();
          
          if (!formData.ProductID) {
            alert("Please select a product");
            return;
          }
          
          const result = await ProductBillContractService.createBillContract(formData);
          
          if (result.success) {
            alert("Bill Contract saved successfully!");
            handleViewBillProduct();
          } else {
            alert(`Error: ${result.message || "Failed to save bill contract"}`);
          }
        } catch (error) {
          console.error("Error saving bill contract:", error);
          alert("An error occurred while saving bill contract");
        }
      }
      
      /**
       * Handle Delete button click
       */
      async function handleDeleteBillContract() {
        if (!confirm("Are you sure you want to delete this bill contract?")) {
          return;
        }
        
        try {
          const productID = document.getElementById("ProductID").value;
          
          if (!productID) {
            alert("Please select a bill contract to delete");
            return;
          }
          
          const result = await ProductBillContractService.deleteBillContract({
            ProductID: productID
          });
          
          if (result.success) {
            alert("Bill Contract deleted successfully!");
            clearForm();
          } else {
            alert(`Error: ${result.message || "Failed to delete bill contract"}`);
          }
        } catch (error) {
          console.error("Error deleting bill contract:", error);
          alert("An error occurred while deleting bill contract");
        }
      }
      
      /**
       * Handle product search
       */
      async function handleProductSearch() {
        try {
          const result = await SearchService.search({
            TableID: "Product",
            WhereStmt: "1=1",
            OrderBy: "order by ProductID asc",
            PrevOrNext: "1",
            RefID: "",
            OperatorID: getOperatorID(),
            ModuleID: 1000,
            OurBranchID: getBranchID()
          });
          
          if (result.success) {
            displayProductSearchResults(result.data);
          } else {
            alert("No products found");
          }
        } catch (error) {
          console.error("Error searching products:", error);
          alert("An error occurred while searching for products");
        }
      }
      
      /**
       * Display bill contract details in the form
       */
      function displayBillContractDetails(data) {
        console.log('📊 displayBillContractDetails called with:', data);
        
        if (!data) {
          console.warn('⚠ No data provided');
          return;
        }
        
        let billData = data;
        if (data.Details01 && Array.isArray(data.Details01) && data.Details01.length > 0) {
          billData = data.Details01[0];
          console.log('✓ Extracted data from Details01[0]');
        } else if (Array.isArray(data) && data.length > 0) {
          billData = data[0];
          console.log('✓ Extracted first element from array');
        }
        
        console.log('📋 Processing bill data:', billData);
        
        const fieldMappings = {
          CurrencyID: 'CurrencyID',
          ProductCode: 'ProductCodeID',
          ProductCodeID: 'ProductCodeID',
          ValidFrom: 'ValidFromID',
          ValidTo: 'ValidToID',
          Description: 'DescriptionID',
          InterestStartMonth: 'InterestStartMonthID',
          AccountingRuleID: 'AccountingRuleID',
          ProductCategoryID: 'ProductCategoryID',
          IntTypeID: 'InterestTypeID',
          IntCalcRuleID: 'InterestCalculationRuleID',
          IntAppInFrequencyID: 'IntAppFrequencyID',
          IntRateMenuID: 'InterestRateID',
          IntAccrualFrequencyID: 'IntAccrualFrequencyID',
          DocumentType: 'DocumentTypeID',
          IncoTerms: 'IncoTermsID',
          ContractTypeID: 'TenorTypeID',
          TaxRuleID: 'TaxRuleID',
          CreatedBy: 'CreatedByID',
          CreatedOn: 'CreatedOnID',
          ModifiedBy: 'ModifiedByID',
          ModifiedOn: 'ModifiedOnID',
          SupervisedBy: 'SupervisedByID',
          SupervisedOn: 'SupervisedOnID'
        };
        
        for (const [backendField, formFieldId] of Object.entries(fieldMappings)) {
          const fieldElement = document.getElementById(formFieldId);
          const value = billData[backendField];
          
          if (fieldElement && value !== null && value !== undefined) {
            fieldElement.value = formatDate(value);
            console.log(`✓ ${formFieldId} = ${value}`);
          }
        }
        
        const checkboxMappings = {
          AllowAdvance: 'allowAdvance',
          AllowBrokerage: 'allowBrokerage',
          AllowDiscount: 'allowDiscount',
          AllowForfeiting: 'allowForfeiting',
          DiscountToCollect: 'discountToCollect',
          DiscountToForfeit: 'discountToForfeit',
          CollectToTransfer: 'collectToTransfer',
          BranchBlocked: 'branchBlocked',
          AutoLiquidate: 'autoLiquidate',
          IsIntAcrl: 'accrueInterest'
        };
        
        for (const [backendField, checkboxId] of Object.entries(checkboxMappings)) {
          const checkboxElement = document.getElementById(checkboxId);
          const value = billData[backendField];
          
          if (checkboxElement && value !== null && value !== undefined) {
            checkboxElement.checked = value === true || value === 'true';
            console.log(`✓ ${checkboxId} = ${checkboxElement.checked}`);
          }
        }
        
        console.log('📋 All fields in response:');
        for (const [key, value] of Object.entries(billData)) {
          console.log(`  ${key}: ${value}`);
        }
        
        console.log('✅ Bill contract details loaded successfully');
      }
      
      /**
       * Display product search results
       */
      function displayProductSearchResults(data) {
        console.log("Product Search Results:", data);
      }
      
      /**
       * Get form data from all fields
       */
      function getFormData() {
        return {
          BankID: getBankID(),
          OurBranchID: getBranchID(),
          ProductID: document.getElementById("ProductID").value,
          ProductTypes: document.getElementById("ProductTypes").value,
          Currency: document.querySelector('[placeholder="Search currency"]')?.value || "",
          ProductCode: document.querySelector('[placeholder="Product Code"]')?.value || "",
          OperatorID: getOperatorID()
        };
      }
      
      /**
       * Clear form fields
       */
      function clearForm() {
        document.getElementById("product-bill-contract-form").reset();
      }
      
      /**
       * Helper function to get Bank ID (from session/config)
       */
      function getBankID() {
        return sessionStorage.getItem("BankID") || localStorage.getItem("BankID") || "00";
      }
      
      /**
       * Helper function to get Branch ID (from session/config)
       */
      function getBranchID() {
        return sessionStorage.getItem("OurBranchID") || localStorage.getItem("OurBranchID") || "0101";
      }
      
      /**
       * Helper function to get Operator ID (from session/config)
       */
      function getOperatorID() {
        return sessionStorage.getItem("OperatorID") || localStorage.getItem("OperatorID") || "CSADM";
      }
      
      /**
       * Format date for display
       */
      function formatDate(dateString) {
        if (!dateString) return "";
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? dateString : date.toLocaleDateString();
      }
      
      // Initialize page
      initPage();
      
    } catch (error) {
      console.error('❌ Fatal error during initialization:', error);
      alert('Error loading Product Bill Contract page. Check browser console for details.');
      throw error;
    }
  })();
}

// Wait for DOM to be fully loaded before initializing
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeBillContractPage);
} else {
  initializeBillContractPage();
}
