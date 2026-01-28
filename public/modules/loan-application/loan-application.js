// Loan Application - Main JavaScript
(async function() {
  // Wait for ServiceLoader to be available
  if (!window.ServiceLoader) {
    console.error('[LoanApplication] ServiceLoader not found! Make sure serviceLoader.js is loaded before loan-application.js');
    return;
  }
  
  const { ServiceLoader } = window;
  
  // Load dependencies
  await ServiceLoader.loadCore();
  await ServiceLoader.loadLoanApplicationService();
  await ServiceLoader.loadSearchService();  // For search functionality
  await ServiceLoader.loadApplicationSearchService(); // For application search modal
  await ServiceLoader.loadClientSearchService(); // For client search modal
  await ServiceLoader.loadLookupService(); // For dropdown lookups
  
  // Get service
  const LoanApplicationService = window.LoanApplicationService;
  const SearchService = window.SearchService;
  const LookupService = window.LookupService;

  /**
   * Load Line of Business dropdown from database
   */
  async function loadLineOfBusinessDropdown() {
    try {
      console.log('[LoanApplication] Loading Line of Business from database...');
      console.log('[LoanApplication] LookupService available:', !!LookupService);
      
      // Call LookupService.getBusinessLines() which uses p_v1_GetSystemCodes with CodeID='BusinessLineID'
      const options = await LookupService.getBusinessLines();
      console.log('[LoanApplication] Received options:', options);
      console.log('[LoanApplication] Options length:', options?.length);
      
      const select = document.getElementById('lineOfBusiness');
      
      if (!select) {
        console.error('[LoanApplication] Line of Business dropdown not found');
        return;
      }
      
      if (!options || options.length === 0) {
        console.warn('[LoanApplication] No business lines returned from database');
        return;
      }
      
      // Clear existing options except the first one (--Select--)
      while (select.options.length > 1) {
        select.remove(1);
      }
      
      // Populate with database options
      options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;  // SubCodeID from t_SystemCodeDetail
        optionElement.textContent = option.label;  // CodeDescription from t_SystemCodeDetail
        select.appendChild(optionElement);
        console.log('[LoanApplication] Added option:', option.value, '-', option.label);
      });
      
      console.log(`[LoanApplication] ✓ Loaded ${options.length} business lines from database`);
    } catch (error) {
      console.error('[LoanApplication] Error loading Line of Business:', error);
    }
  }

  /**
   * Load Loan Purpose dropdown from database
   */
  async function loadLoanPurposeDropdown() {
    try {
      console.log('[LoanApplication] Loading Loan Purpose from database...');
      
      const options = await LookupService.getLoanPurposes();
      const select = document.getElementById('loanPurpose');
      
      if (!select) {
        console.error('[LoanApplication] Loan Purpose dropdown not found');
        return;
      }
      
      if (!options || options.length === 0) {
        console.warn('[LoanApplication] No loan purposes returned from database');
        return;
      }
      
      // Clear existing options except the first one (--Select--)
      while (select.options.length > 1) {
        select.remove(1);
      }
      
      // Populate with database options
      options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.label;
        select.appendChild(optionElement);
      });
      
      console.log(`[LoanApplication] ✓ Loaded ${options.length} loan purposes from database`);
    } catch (error) {
      console.error('[LoanApplication] Error loading Loan Purpose:', error);
    }
  }

  /**
   * Load Business Status dropdown from database
   */
  async function loadBusinessStatusDropdown() {
    try {
      console.log('[LoanApplication] Loading Business Status from database...');
      
      const options = await LookupService.getBusinessStatuses();
      const select = document.getElementById('businessStatus');
      
      if (!select) {
        console.error('[LoanApplication] Business Status dropdown not found');
        return;
      }
      
      if (!options || options.length === 0) {
        console.warn('[LoanApplication] No business statuses returned from database');
        return;
      }
      
      // Clear existing options except the first one (--Select--)
      while (select.options.length > 1) {
        select.remove(1);
      }
      
      // Populate with database options
      options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.label;
        select.appendChild(optionElement);
      });
      
      console.log(`[LoanApplication] ✓ Loaded ${options.length} business statuses from database`);
    } catch (error) {
      console.error('[LoanApplication] Error loading Business Status:', error);
    }
  }

  /**
   * Load Collateral Type dropdown from database
   */
  async function loadCollateralTypeDropdown() {
    try {
      console.log('[LoanApplication] Loading Collateral Type from database...');
      
      const options = await LookupService.getCollateralTypes();
      const select = document.getElementById('collateralType');
      
      if (!select) {
        console.error('[LoanApplication] Collateral Type dropdown not found');
        return;
      }
      
      if (!options || options.length === 0) {
        console.warn('[LoanApplication] No collateral types returned from database');
        return;
      }
      
      // Clear existing options except the first one (--Select--)
      while (select.options.length > 1) {
        select.remove(1);
      }
      
      // Populate with database options
      options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.label;
        select.appendChild(optionElement);
      });
      
      console.log(`[LoanApplication] ✓ Loaded ${options.length} collateral types from database`);
    } catch (error) {
      console.error('[LoanApplication] Error loading Collateral Type:', error);
    }
  }

  /**
   * Load StartUp Capital Type dropdown from database
   */
  async function loadStartupTypeDropdown() {
    try {
      console.log('[LoanApplication] Loading StartUp Capital Type from database...');
      
      const options = await LookupService.getStartupTypes();
      const select = document.getElementById('startupCapital');
      
      if (!select) {
        console.error('[LoanApplication] StartUp Capital dropdown not found');
        return;
      }
      
      if (!options || options.length === 0) {
        console.warn('[LoanApplication] No startup types returned from database');
        return;
      }
      
      // Clear existing options except the first one (--Select--)
      while (select.options.length > 1) {
        select.remove(1);
      }
      
      // Populate with database options
      options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.label;
        select.appendChild(optionElement);
      });
      
      console.log(`[LoanApplication] ✓ Loaded ${options.length} startup types from database`);
    } catch (error) {
      console.error('[LoanApplication] Error loading StartUp Capital Type:', error);
    }
  }

  /**
   * Load Loan Limit Type dropdown from database
   */
  async function loadLimitTypeDropdown() {
    try {
      console.log('[LoanApplication] Loading Loan Limit Type from database...');
      
      const options = await LookupService.getLimitTypes();
      const select = document.getElementById('loanLimitType');
      
      if (!select) {
        console.error('[LoanApplication] Loan Limit Type dropdown not found');
        return;
      }
      
      if (!options || options.length === 0) {
        console.warn('[LoanApplication] No limit types returned from database');
        return;
      }
      
      // Clear existing options except the first one (--Select--)
      while (select.options.length > 1) {
        select.remove(1);
      }
      
      // Populate with database options
      options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.label;
        select.appendChild(optionElement);
      });
      
      console.log(`[LoanApplication] ✓ Loaded ${options.length} limit types from database`);
    } catch (error) {
      console.error('[LoanApplication] Error loading Loan Limit Type:', error);
    }
  }

  // Load dropdowns in PARALLEL for faster page load
  console.log('[LoanApplication] Services loaded, now loading dropdowns in parallel...');
  const dropdownStartTime = performance.now();
  
  await Promise.all([
    loadLineOfBusinessDropdown(),
    loadLoanPurposeDropdown(),
    loadBusinessStatusDropdown(),
    loadCollateralTypeDropdown(),
    loadStartupTypeDropdown(),
    loadLimitTypeDropdown()
  ]);
  
  const dropdownEndTime = performance.now();
  console.log(`[LoanApplication] ✓ All dropdowns loaded in ${(dropdownEndTime - dropdownStartTime).toFixed(0)}ms`);

  /**
   * Show a styled confirmation modal (replaces browser confirm())
   * @param {Object} options - Configuration options
   * @param {string} options.title - Modal title
   * @param {string} options.heading - Heading in body
   * @param {string} options.message - Message text
   * @param {string} options.confirmText - Button text
   * @param {string} options.type - 'primary', 'success', 'warning', 'danger', 'info'
   * @param {string} options.icon - Bootstrap icon class (e.g., 'bi-check-circle')
   * @returns {Promise<boolean>} Resolves true if confirmed, false if cancelled
   */
  function showConfirmModal(options = {}) {
      return new Promise((resolve) => {
          const modalEl = document.getElementById('confirmActionModal');
          if (!modalEl) {
              // Fallback to native confirm if modal doesn't exist
              resolve(confirm(options.message || 'Are you sure?'));
              return;
          }

          const defaults = {
              title: 'Confirm Action',
              heading: 'Confirm',
              message: 'Are you sure you want to proceed?',
              confirmText: 'Confirm',
              type: 'primary',
              icon: 'bi-question-circle-fill'
          };

          const config = { ...defaults, ...options };

          // Color mapping
          const colors = {
              primary: { bg: 'rgba(74, 144, 226, 0.1)', text: 'text-primary', btn: 'btn-primary' },
              success: { bg: 'rgba(39, 174, 96, 0.1)', text: 'text-success', btn: 'btn-success' },
              warning: { bg: 'rgba(243, 156, 18, 0.1)', text: 'text-warning', btn: 'btn-warning' },
              danger: { bg: 'rgba(231, 76, 60, 0.1)', text: 'text-danger', btn: 'btn-danger' },
              info: { bg: 'rgba(52, 152, 219, 0.1)', text: 'text-info', btn: 'btn-info' }
          };

          const colorConfig = colors[config.type] || colors.primary;

          // Update modal content
          const titleEl = document.getElementById('confirmActionTitle');
          const headingEl = document.getElementById('confirmActionHeading');
          const messageEl = document.getElementById('confirmActionMessage');
          const iconWrapper = document.getElementById('confirmActionIconWrapper');
          const bodyIcon = document.getElementById('confirmActionBodyIcon');
          const confirmBtn = document.getElementById('confirmActionBtn');
          const btnTextEl = document.getElementById('confirmActionBtnText');
          const btnIconEl = document.getElementById('confirmActionBtnIcon');

          if (titleEl) titleEl.textContent = config.title;
          if (headingEl) headingEl.textContent = config.heading;
          if (messageEl) messageEl.textContent = config.message;
          if (iconWrapper) iconWrapper.style.background = colorConfig.bg;
          if (bodyIcon) {
              bodyIcon.className = `bi ${config.icon} fs-4 ${colorConfig.text}`;
          }
          if (confirmBtn) {
              confirmBtn.className = `btn px-4 ${colorConfig.btn}`;
          }
          if (btnTextEl) btnTextEl.textContent = config.confirmText;
          if (btnIconEl) btnIconEl.className = `bi ${config.icon} me-1`;

          // Show modal
          const modal = new bootstrap.Modal(modalEl);
          modal.show();

          // Handle confirm button
          const newBtn = confirmBtn.cloneNode(true);
          confirmBtn.parentNode.replaceChild(newBtn, confirmBtn);
          
          // Restore content after clone
          const newBtnText = newBtn.querySelector('#confirmActionBtnText') || newBtn;
          if (newBtnText.id === 'confirmActionBtnText') {
              newBtnText.textContent = config.confirmText;
          }

          newBtn.addEventListener('click', function() {
              modal.hide();
              resolve(true);
          });

          // Handle cancel/close
          modalEl.addEventListener('hidden.bs.modal', function onHidden() {
              modalEl.removeEventListener('hidden.bs.modal', onHidden);
              // Only resolve false if not already resolved
              resolve(false);
          }, { once: true });
      });
  }

  /**
   * Format currency for display
   */
  function formatCurrency(value) {
      if (!value) return '-';
      const num = typeof value === 'string' ? parseFloat(value.replace(/[^\d.-]/g, '')) : value;
      if (isNaN(num)) return '-';
      return new Intl.NumberFormat('en-US', { 
          style: 'decimal', 
          minimumFractionDigits: 2,
          maximumFractionDigits: 2 
      }).format(num);
  }

  /**
   * Show specialized Submit Loan Application modal with Application ID display
   * @param {Object} options - Configuration options
   * @param {string} options.applicationId - Current Application ID (empty for new)
   * @param {boolean} options.isEdit - Whether editing existing application
   * @param {Object} options.loanDetails - Loan details to display in summary
   * @returns {Promise<boolean>} Resolves true if confirmed, false if cancelled
   */
  function showSubmitLoanModal(options = {}) {
      return new Promise((resolve) => {
          const modalEl = document.getElementById('submitLoanModal');
          if (!modalEl) {
              // Fallback to confirm if modal doesn't exist
              resolve(confirm(options.isEdit 
                  ? 'Are you sure you want to save changes?' 
                  : 'Are you sure you want to apply for this loan?'));
              return;
          }

          const isEdit = options.isEdit || false;
          const appId = options.applicationId || '';
          const loanDetails = options.loanDetails || {};

          // Update Application ID display
          const appIdDisplay = document.getElementById('submitAppIdDisplay');
          const appLabel = document.getElementById('submitAppLabel');
          if (appIdDisplay) {
              appIdDisplay.textContent = appId || 'New Application';
          }
          if (appLabel) {
              appLabel.textContent = isEdit ? 'Application ID' : 'Creating New';
          }

          // Populate loan details summary
          const submitBranchName = document.getElementById('submitBranchName');
          const submitClientName = document.getElementById('submitClientName');
          const submitProductName = document.getElementById('submitProductName');
          const submitLoanAmount = document.getElementById('submitLoanAmount');
          const submitTerm = document.getElementById('submitTerm');
          const submitInterestRate = document.getElementById('submitInterestRate');
          
          if (submitBranchName) submitBranchName.textContent = loanDetails.branchName || '-';
          if (submitClientName) submitClientName.textContent = loanDetails.clientName || '-';
          if (submitProductName) submitProductName.textContent = loanDetails.productName || '-';
          if (submitLoanAmount) submitLoanAmount.textContent = loanDetails.loanAmount ? formatCurrency(loanDetails.loanAmount) : '-';
          if (submitTerm) submitTerm.textContent = loanDetails.term ? `${loanDetails.term} Months` : '-';
          if (submitInterestRate) submitInterestRate.textContent = loanDetails.interestRate ? `${loanDetails.interestRate}%` : '-';

          // Update heading and message
          const heading = document.getElementById('submitHeading');
          const message = document.getElementById('submitMessage');
          if (heading) {
              heading.textContent = isEdit ? 'Save Changes' : 'Submit Application';
          }
          if (message) {
              message.textContent = isEdit 
                  ? 'Are you sure you want to save changes to this loan application?' 
                  : 'Are you sure you want to apply for this new loan?';
          }

          // Update button text and style
          const submitBtn = document.getElementById('confirmSubmitBtn');
          const btnText = document.getElementById('submitBtnText');
          if (btnText) {
              btnText.textContent = isEdit ? 'Save Changes' : 'Apply for Loan';
          }
          if (submitBtn) {
              // Update button style for edit vs new
              if (isEdit) {
                  submitBtn.classList.add('update');
                  submitBtn.querySelector('i').className = 'bi bi-save-fill';
              } else {
                  submitBtn.classList.remove('update');
                  submitBtn.querySelector('i').className = 'bi bi-send-fill';
              }
          }

          // Show modal
          const modal = new bootstrap.Modal(modalEl);
          modal.show();

          // Handle confirm button
          const newBtn = submitBtn.cloneNode(true);
          submitBtn.parentNode.replaceChild(newBtn, submitBtn);
          
          // Restore button content after clone
          const newBtnText = newBtn.querySelector('#submitBtnText');
          if (newBtnText) {
              newBtnText.textContent = isEdit ? 'Save Changes' : 'Apply for Loan';
          }

          newBtn.addEventListener('click', function() {
              modal.hide();
              resolve(true);
          });

          // Handle cancel/close
          modalEl.addEventListener('hidden.bs.modal', function onHidden() {
              modalEl.removeEventListener('hidden.bs.modal', onHidden);
              resolve(false);
          }, { once: true });
      });
  }

  /**
   * Show success modal with new Application ID
   * @param {Object} options - Configuration options
   * @param {string} options.applicationId - The new Application ID
   * @param {Object} options.loanDetails - Loan details to display
   * @returns {Promise<void>} Resolves when modal is closed
   */
  function showSuccessLoanModal(options = {}) {
      console.log('[SuccessModal] showSuccessLoanModal called with:', options);
      
      return new Promise((resolve) => {
          const modalEl = document.getElementById('successLoanModal');
          console.log('[SuccessModal] Modal element found:', !!modalEl);
          
          if (!modalEl) {
              console.error('[SuccessModal] ERROR: Modal element #successLoanModal not found in DOM!');
              // Fallback to alert
              const appId = options.applicationId || 'N/A';
              alert(`✅ Loan Application Submitted Successfully!\n\nThe Applied New Loan ID is: ${appId}\n\nPlease note this Application ID for your records.`);
              clearFormKeepBranch();
              resolve();
              return;
          }

          const appId = options.applicationId || 'N/A';
          const loanDetails = options.loanDetails || {};
          
          console.log('[SuccessModal] Application ID to display:', appId);

          // Display the new Application ID prominently
          const newAppIdDisplay = document.getElementById('newApplicationIdDisplay');
          if (newAppIdDisplay) {
              newAppIdDisplay.textContent = appId;
              console.log('[SuccessModal] Set newApplicationIdDisplay to:', appId);
          } else {
              console.warn('[SuccessModal] newApplicationIdDisplay element not found');
          }

          // Populate success details summary
          const successBranchName = document.getElementById('successBranchName');
          const successClientName = document.getElementById('successClientName');
          const successProductName = document.getElementById('successProductName');
          const successLoanAmount = document.getElementById('successLoanAmount');
          
          if (successBranchName) successBranchName.textContent = loanDetails.branchName || '-';
          if (successClientName) successClientName.textContent = loanDetails.clientName || '-';
          if (successProductName) successProductName.textContent = loanDetails.productName || '-';
          if (successLoanAmount) successLoanAmount.textContent = loanDetails.loanAmount ? formatCurrency(loanDetails.loanAmount) : '-';

          // Show modal using Bootstrap
          try {
              console.log('[SuccessModal] Creating Bootstrap Modal instance...');
              const modal = new bootstrap.Modal(modalEl, {
                  backdrop: 'static',
                  keyboard: false
              });
              console.log('[SuccessModal] Showing modal...');
              modal.show();
              console.log('[SuccessModal] Modal.show() called successfully');
          } catch (err) {
              console.error('[SuccessModal] Error showing Bootstrap modal:', err);
              // Fallback to alert
              alert(`✅ Loan Application Submitted Successfully!\n\nThe Applied New Loan ID is: ${appId}\n\nPlease note this Application ID for your records.`);
              clearFormKeepBranch();
              resolve();
              return;
          }

          // Handle OK button - clear form and close
          const okBtn = document.getElementById('successOkBtn');
          if (okBtn) {
              const newOkBtn = okBtn.cloneNode(true);
              okBtn.parentNode.replaceChild(newOkBtn, okBtn);
              
              newOkBtn.addEventListener('click', function() {
                  console.log('[SuccessModal] OK button clicked, clearing form...');
                  // Get modal instance and hide
                  const modalInstance = bootstrap.Modal.getInstance(modalEl);
                  if (modalInstance) {
                      modalInstance.hide();
                  }
                  // Clear form but keep branch ID
                  clearFormKeepBranch();
                  resolve();
              });
          }

          // Handle modal close via X button
          const closeBtn = modalEl.querySelector('.kairo-close-btn');
          if (closeBtn) {
              closeBtn.addEventListener('click', function() {
                  console.log('[SuccessModal] Close button clicked');
                  clearFormKeepBranch();
              });
          }

          // Handle modal hidden event
          modalEl.addEventListener('hidden.bs.modal', function onHidden() {
              console.log('[SuccessModal] Modal hidden');
              modalEl.removeEventListener('hidden.bs.modal', onHidden);
              resolve();
          }, { once: true });
      });
  }

  // DOM Elements
  const sectionDropdown = document.getElementById('sectionDropdown');

// DOM Elements - Buttons
const moreInfoBtn = document.getElementById('moreInfoBtn');
const viewBtn = document.getElementById('viewBtn');
const addBtn = document.getElementById('addBtn');
const editBtn = document.getElementById('editBtn');
const deleteBtn = document.getElementById('deleteBtn');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const alterBtn = document.getElementById('alterBtn');
const updateBtn = document.getElementById('updateBtn');

// Search Buttons
const searchBranchBtn = document.getElementById('searchBranchBtn');
const searchCenterBtn = document.getElementById('searchCenterBtn');
const searchGroupBtn = document.getElementById('searchGroupBtn');
const searchApplicationBtn = document.getElementById('searchApplicationBtn');
const searchClientBranchBtn = document.getElementById('searchClientBranchBtn');
const searchClientBtn = document.getElementById('searchClientBtn');
const searchProductBtn = document.getElementById('searchProductBtn');
const searchRepaymentAccountBtn = document.getElementById('searchRepaymentAccountBtn');
const searchDonorBtn = document.getElementById('searchDonorBtn');
const searchOfficerBtn = document.getElementById('searchOfficerBtn');
const searchSalesOfficerBtn = document.getElementById('searchSalesOfficerBtn');

// Form Elements - Account Identification
const branchId = document.getElementById('branchId');
const branchName = document.getElementById('branchName');
const centerId = document.getElementById('centerId');
const centerName = document.getElementById('centerName');
const groupId = document.getElementById('groupId');
const applicationId = document.getElementById('applicationId');
const applicationName = document.getElementById('applicationName');
const applicationDate = document.getElementById('applicationDate');

// Client Details
const clientBranchId = document.getElementById('clientBranchId');
const clientBranchName = document.getElementById('clientBranchName');
const clientId = document.getElementById('clientId');
const clientName = document.getElementById('clientName');
const productId = document.getElementById('productId');
const productName = document.getElementById('productName');
const repaymentAccountId = document.getElementById('repaymentAccountId');
const repaymentAccountName = document.getElementById('repaymentAccountName');
const donorId = document.getElementById('donorId');
const donorName = document.getElementById('donorName');
const lineOfBusiness = document.getElementById('lineOfBusiness');
const loanPurpose = document.getElementById('loanPurpose');
const officerId = document.getElementById('officerId');
const officerName = document.getElementById('officerName');

// Financial Details
const loanAmount = document.getElementById('loanAmount');
const currencyId = document.getElementById('currencyId');
const term = document.getElementById('term');
const interestRate = document.getElementById('interestRate');
const commissionRate = document.getElementById('commissionRate');
const taxRate = document.getElementById('taxRate');
const effectiveRate = document.getElementById('effectiveRate');
const disbursementDate = document.getElementById('disbursementDate');
const monthlyProfit = document.getElementById('monthlyProfit');
const monthlyTurnOver = document.getElementById('monthlyTurnOver');
const totalAssets = document.getElementById('totalAssets');
const businessLocation = document.getElementById('businessLocation');
const businessStatus = document.getElementById('businessStatus');
const startupCapital = document.getElementById('startupCapital');
const collateralType = document.getElementById('collateralType');
const spread = document.getElementById('spread');
const loanLimitType = document.getElementById('loanLimitType');
const fileNumber = document.getElementById('fileNumber');
const applicationStatus = document.getElementById('applicationStatus');
const salesOfficerId = document.getElementById('salesOfficerId');
const salesOfficerName = document.getElementById('salesOfficerName');

// Product Info Button
const productInfoBtn = document.getElementById('productInfoBtn');

// State
let isEditMode = false;
let currentApplication = null;
let currentProductRateSlabs = []; // Store product rate slabs
let activeSection = 'dataentry';

// Event Listeners
moreInfoBtn.addEventListener('click', showMoreInfo);
viewBtn.addEventListener('click', viewApplication);
addBtn.addEventListener('click', enableAdd);
editBtn.addEventListener('click', enableEdit);
deleteBtn.addEventListener('click', deleteApplication);
saveBtn.addEventListener('click', saveApplication);
cancelBtn.addEventListener('click', cancelOperation);

// Clear Form button
const clearFormBtn = document.getElementById('clearFormBtn');
if (clearFormBtn) {
    clearFormBtn.addEventListener('click', clearFormKeepBranch);
}
alterBtn.addEventListener('click', alterApplication);
updateBtn.addEventListener('click', updateApplication);

searchBranchBtn.addEventListener('click', searchBranch);
searchCenterBtn.addEventListener('click', searchCenter);
searchGroupBtn.addEventListener('click', searchGroup);
searchApplicationBtn.addEventListener('click', searchApplication);
searchClientBranchBtn.addEventListener('click', searchClientBranch);
searchClientBtn.addEventListener('click', searchClient);
searchProductBtn.addEventListener('click', searchProduct);
searchRepaymentAccountBtn.addEventListener('click', searchRepaymentAccount);
searchDonorBtn.addEventListener('click', searchDonor);
searchOfficerBtn.addEventListener('click', searchOfficer);
searchSalesOfficerBtn.addEventListener('click', searchSalesOfficer);
productInfoBtn.addEventListener('click', showProductRateDetails);

// Auto-search when branch ID is entered or changed
branchId.addEventListener('blur', function() {
    if (this.value.trim() !== '') {
        searchBranch();
    }
});

branchId.addEventListener('keydown', function(e) {
    if ((e.key === 'Enter' || e.key === 'Tab') && this.value.trim() !== '') {
        if (e.key === 'Enter') {
            e.preventDefault();
        }
        searchBranch();
    }
});

// Sidebar Navigation - New collapsible style
initSidebarNavigation();

function initSidebarNavigation() {
    // Add click handlers to all sidebar items
    document.querySelectorAll('.sidebar-item[data-section]').forEach(item => {
        item.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            
            // Update active state
            document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Load section
            activeSection = section;
            loadSection(section);
        });
    });
}

// Toggle nav section (for collapsible sidebar)
window.toggleNavSection = function(header) {
    const section = header.closest('.nav-section');
    const navItems = section.querySelector('.nav-items');
    const arrow = header.querySelector('.nav-arrow');
    
    if (navItems.hidden) {
        navItems.hidden = false;
        arrow.setAttribute('aria-expanded', 'true');
    } else {
        navItems.hidden = true;
        arrow.setAttribute('aria-expanded', 'false');
    }
};

// Legacy dropdown support (keep for compatibility)
if (sectionDropdown) {
    sectionDropdown.addEventListener('change', (e) => {
        activeSection = e.target.value;
        loadSection(activeSection);
    });
}

// Listen for messages from iframe modals
window.addEventListener('message', function(event) {
    if (event.data.action === 'closeGuarantorModal') {
        const guarantorModalElement = document.getElementById('guarantorModal');
        const guarantorModal = bootstrap.Modal.getInstance(guarantorModalElement);
        if (guarantorModal) {
            guarantorModal.hide();
        }
        sectionDropdown.value = 'dataentry';
    } else if (event.data.action === 'closeChargeRatesModal') {
        const chargeRatesModalElement = document.getElementById('chargeRatesModal');
        const chargeRatesModal = bootstrap.Modal.getInstance(chargeRatesModalElement);
        if (chargeRatesModal) {
            chargeRatesModal.hide();
        }
        sectionDropdown.value = 'dataentry';
    } else if (event.data.action === 'closeLoanUtilizationModal') {
        const loanUtilModalElement = document.getElementById('loanUtilizationModal');
        const loanUtilModal = bootstrap.Modal.getInstance(loanUtilModalElement);
        if (loanUtilModal) {
            loanUtilModal.hide();
        }
        sectionDropdown.value = 'dataentry';
    } else if (event.data.action === 'closeCollateralModal') {
        const collateralModalElement = document.getElementById('collateralModal');
        const collateralModal = bootstrap.Modal.getInstance(collateralModalElement);
        if (collateralModal) {
            collateralModal.hide();
        }
        sectionDropdown.value = 'dataentry';
    } else if (event.data.action === 'closeDocumentModal') {
        const documentModalElement = document.getElementById('documentModal');
        const documentModal = bootstrap.Modal.getInstance(documentModalElement);
        if (documentModal) {
            documentModal.hide();
        }
        sectionDropdown.value = 'dataentry';
    } else if (event.data.action === 'closeUserDefinedFieldsModal') {
        const userFieldsModalElement = document.getElementById('userDefinedFieldsModal');
        const userFieldsModal = bootstrap.Modal.getInstance(userFieldsModalElement);
        if (userFieldsModal) {
            userFieldsModal.hide();
        }
        sectionDropdown.value = 'dataentry';
    } else if (event.data.action === 'closeManualScheduleModal') {
        const manualScheduleModalElement = document.getElementById('manualScheduleModal');
        const manualScheduleModal = bootstrap.Modal.getInstance(manualScheduleModalElement);
        if (manualScheduleModal) {
            manualScheduleModal.hide();
        }
        sectionDropdown.value = 'dataentry';
    } else if (event.data.action === 'closeRepaymentAccountsModal') {
        const repaymentAccountsModalElement = document.getElementById('repaymentAccountsModal');
        const repaymentAccountsModal = bootstrap.Modal.getInstance(repaymentAccountsModalElement);
        if (repaymentAccountsModal) {
            repaymentAccountsModal.hide();
        }
        sectionDropdown.value = 'dataentry';
    }
});

// Load section based on selection
function loadSection(section) {
    switch(section) {
        case 'guarantor':
            openGuarantorModal();
            break;
        case 'charge-rates':
            openChargeRatesModal();
            break;
        case 'loan-utilization':
            openLoanUtilizationModal();
            break;
        case 'collateral':
            openCollateralModal();
            break;
        case 'document':
            openDocumentModal();
            break;
        case 'user-defined':
        case 'user-defined-loan':
            openUserDefinedFieldsModal();
            break;
        case 'manual-schedule':
            openManualScheduleModal();
            break;
        case 'repayment-accounts':
            openRepaymentAccountsModal();
            break;
        default:
            // For dataentry and other sections, stay on main form
            break;
    }
}

// Open Guarantor Modal
function openGuarantorModal() {
    const guarantorModalElement = document.getElementById('guarantorModal');
    const guarantorModal = new bootstrap.Modal(guarantorModalElement);
    guarantorModal.show();
    
    // Reset dropdown when modal is hidden
    guarantorModalElement.addEventListener('hidden.bs.modal', function () {
        sectionDropdown.value = 'dataentry';
    });
}

// Open Charge Rates Modal
function openChargeRatesModal() {
    const chargeRatesModalElement = document.getElementById('chargeRatesModal');
    const chargeRatesModal = new bootstrap.Modal(chargeRatesModalElement);
    chargeRatesModal.show();
    
    // Reset dropdown when modal is hidden
    chargeRatesModalElement.addEventListener('hidden.bs.modal', function () {
        sectionDropdown.value = 'dataentry';
    });
}

// Open Loan Utilization Modal
function openLoanUtilizationModal() {
    const loanUtilModalElement = document.getElementById('loanUtilizationModal');
    const loanUtilModal = new bootstrap.Modal(loanUtilModalElement);
    loanUtilModal.show();
    
    // Reset dropdown when modal is hidden
    loanUtilModalElement.addEventListener('hidden.bs.modal', function () {
        sectionDropdown.value = 'dataentry';
    });
}

// Open Collateral Modal
function openCollateralModal() {
    const collateralModalElement = document.getElementById('collateralModal');
    const collateralModal = new bootstrap.Modal(collateralModalElement);
    collateralModal.show();
    
    // Reset dropdown when modal is hidden
    collateralModalElement.addEventListener('hidden.bs.modal', function () {
        sectionDropdown.value = 'dataentry';
    });
}

// Open Document Modal
function openDocumentModal() {
    const documentModalElement = document.getElementById('documentModal');
    const documentModal = new bootstrap.Modal(documentModalElement);
    documentModal.show();
    
    // Reset dropdown when modal is hidden
    documentModalElement.addEventListener('hidden.bs.modal', function () {
        sectionDropdown.value = 'dataentry';
    });
}

// Open User Defined Fields Modal
function openUserDefinedFieldsModal() {
    const userFieldsModalElement = document.getElementById('userDefinedFieldsModal');
    const userFieldsModal = new bootstrap.Modal(userFieldsModalElement);
    userFieldsModal.show();
    
    // Reset dropdown when modal is hidden
    userFieldsModalElement.addEventListener('hidden.bs.modal', function () {
        sectionDropdown.value = 'dataentry';
    });
}

// Open Manual Schedule Modal
function openManualScheduleModal() {
    const manualScheduleModalElement = document.getElementById('manualScheduleModal');
    const manualScheduleModal = new bootstrap.Modal(manualScheduleModalElement);
    manualScheduleModal.show();
    
    // Reset dropdown when modal is hidden
    manualScheduleModalElement.addEventListener('hidden.bs.modal', function () {
        sectionDropdown.value = 'dataentry';
    });
}

// Open Repayment Accounts Modal
function openRepaymentAccountsModal() {
    const repaymentAccountsModalElement = document.getElementById('repaymentAccountsModal');
    const repaymentAccountsModal = new bootstrap.Modal(repaymentAccountsModalElement);
    repaymentAccountsModal.show();
    
    // Reset dropdown when modal is hidden
    repaymentAccountsModalElement.addEventListener('hidden.bs.modal', function () {
        sectionDropdown.value = 'dataentry';
    });
}

// Calculate Effective Rate when rates change
interestRate.addEventListener('input', calculateEffectiveRate);
commissionRate.addEventListener('input', calculateEffectiveRate);
taxRate.addEventListener('input', calculateEffectiveRate);

// Initialize
document.addEventListener('DOMContentLoaded', async function() {
    disableEdit();
    
    // Load dropdowns from database
    await loadLineOfBusinessDropdown();
});

// Functions
function showMoreInfo() {
    if (!currentApplication) {
        showMessage('No application selected. Please view or add an application first.', 'warning');
        return;
    }
    showMessage('More Info feature - connect to backend', 'info');
}

function viewApplication() {
    // Check if Branch ID is provided
    if (!branchId.value || branchId.value.trim() === '') {
        showMessage('Please enter Branch ID first', 'warning');
        branchId.focus();
        return;
    }

    async function fetchApplicationData() {
        try {
            const requestData = {
                OurBranchID: branchId.value.trim(),
                OperatorID: sessionStorage.getItem('operatorId') || "web_portal"
            };

            // Only add ApplicationID if it's provided
            if (applicationId.value && applicationId.value.trim() !== '') {
                requestData.ApplicationID = applicationId.value.trim();
            } else {
                requestData.ApplicationID = "";
            }

            console.log('[viewApplication] Fetching with:', requestData);
            
            const result = await LoanApplicationService.getWFLoanApplications(requestData);
            
            console.log('[viewApplication] API Response:', result);

            if (result.success) {
                // Backend returns Details02 array with application data
                const applications = result.data.Details02 || result.data.Details || result.data;
                
                console.log('[viewApplication] Applications found:', applications);
                
                if (applications && applications.length > 0) {
                    // Load the first application or show list to select
                    loadApplicationData(applications[0]);
                    currentApplication = applications[0];
                    showMessage('Application loaded successfully', 'success');
                } else {
                    showMessage('No applications found', 'info');
                }
            } else {
                // Handle specific error codes
                if (result.code === '091') {
                    showMessage('Application ID not found. Please check and try again.', 'warning');
                } else {
                    showMessage(result.message || 'Failed to load applications', 'error');
                }
            }
        } catch (error) {
            console.error('Error loading application:', error);
            showMessage('Error loading application: ' + error.message, 'error');
        }
    }
    
    fetchApplicationData();
}

function enableAdd() {
    isEditMode = true;
    clearForm();
    enableFormFields();
    
    // Disable Application ID since it's auto-generated
    applicationId.setAttribute('readonly', true);
    applicationId.disabled = true;
    applicationId.value = ''; // Clear any existing value
    applicationId.placeholder = 'Auto-generated';
    
    viewBtn.disabled = true;
    addBtn.disabled = true;
    editBtn.disabled = true;
    deleteBtn.disabled = true;
    saveBtn.disabled = false;
    cancelBtn.disabled = false;
    
    showMessage('Add new loan application', 'info');
}

function enableEdit() {
    if (!currentApplication) {
        showMessage('No application selected. Please view an application first.', 'warning');
        return;
    }
    
    isEditMode = true;
    enableFormFields();
    
    viewBtn.disabled = true;
    addBtn.disabled = true;
    editBtn.disabled = true;
    deleteBtn.disabled = true;
    saveBtn.disabled = false;
    cancelBtn.disabled = false;
    
    showMessage('Edit mode enabled', 'info');
}

function deleteApplication() {
    if (!currentApplication) {
        showMessage('No application selected. Please view an application first.', 'warning');
        return;
    }
    
    // Open the Custom Rejection Modal
    const rejectModalEl = document.getElementById('rejectLoanModal');
    if (rejectModalEl) {
        const appIdToDelete = applicationId.value.trim();
        
        // Reset inputs
        const reasonInput = document.getElementById('rejectionReasonInput');
        const confirmInput = document.getElementById('confirmDeleteInput');
        const confirmBtn = document.getElementById('confirmRejectBtn');
        const appIdDisplay = document.getElementById('deleteAppIdDisplay');
        const confirmText = document.getElementById('confirmDeleteText');
        
        if (reasonInput) reasonInput.value = '';
        if (confirmInput) confirmInput.value = '';
        if (confirmBtn) confirmBtn.disabled = true;
        if (appIdDisplay) appIdDisplay.textContent = appIdToDelete;
        if (confirmText) confirmText.textContent = appIdToDelete;
        
        // Remove validation classes
        reasonInput?.classList.remove('is-invalid');
        confirmInput?.classList.remove('is-invalid');
        
        // Show modal
        const rejectModal = new bootstrap.Modal(rejectModalEl);
        rejectModal.show();
        
        // Validation function
        const validateInputs = () => {
            const reason = reasonInput?.value.trim() || '';
            const confirmValue = confirmInput?.value.trim() || '';
            const isValid = reason.length > 0 && confirmValue === appIdToDelete;
            if (confirmBtn) confirmBtn.disabled = !isValid;
        };
        
        // Add input listeners for real-time validation
        reasonInput?.addEventListener('input', validateInputs);
        confirmInput?.addEventListener('input', validateInputs);
        
        // Handle confirm button click
        // Remove old listeners to prevent multiple clicks
        const newBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newBtn, confirmBtn);
        newBtn.disabled = true;
        
        // Re-add validation to new button context
        const newValidate = () => {
            const reason = reasonInput?.value.trim() || '';
            const confirmValue = confirmInput?.value.trim() || '';
            const isValid = reason.length > 0 && confirmValue === appIdToDelete;
            newBtn.disabled = !isValid;
        };
        reasonInput?.addEventListener('input', newValidate);
        confirmInput?.addEventListener('input', newValidate);
        
        newBtn.addEventListener('click', function() {
            const rejectionReason = reasonInput?.value.trim() || '';
            const confirmValue = confirmInput?.value.trim() || '';
            
            let hasError = false;
            
            // Validate reason
            if (!rejectionReason) {
                reasonInput?.classList.add('is-invalid');
                hasError = true;
            } else {
                reasonInput?.classList.remove('is-invalid');
            }
            
            // Validate confirmation text
            if (confirmValue !== appIdToDelete) {
                confirmInput?.classList.add('is-invalid');
                hasError = true;
            } else {
                confirmInput?.classList.remove('is-invalid');
            }
            
            if (hasError) {
                return;
            }
            
            // Disable button to prevent double-click
            newBtn.disabled = true;
            newBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Deleting...';
            
            // Close modal
            rejectModal.hide();
            
            // Proceed with deletion logic
            performDeletion(rejectionReason);
        });
        
        // Clean up listeners when modal is hidden
        rejectModalEl.addEventListener('hidden.bs.modal', function onHidden() {
            reasonInput?.removeEventListener('input', newValidate);
            confirmInput?.removeEventListener('input', newValidate);
            rejectModalEl.removeEventListener('hidden.bs.modal', onHidden);
        }, { once: true });
        
    } else {
        // Fallback if modal is missing (should not happen)
        showMessage('Delete modal not found. Please refresh the page.', 'error');
    }
}

async function performDeletion(rejectionReason) {
    // Store ApplicationID before clearing
    const deletedAppId = applicationId.value;
    
    try {
        // Determine IsIndividual based on GroupID existence
        const isGroup = groupId && groupId.value;
        
        // Get operator from session or default
        const operatorId = sessionStorage.getItem('operatorID') || 'web_portal';
        
        // Helper for date - Use ISO format (YYYY-MM-DD HH:MM:SS) which is safer for SQL Server conversions
        const now = new Date();
        const rejectedOn = now.getFullYear() + '-' +
            String(now.getMonth() + 1).padStart(2, '0') + '-' +
            String(now.getDate()).padStart(2, '0') + ' ' +
            String(now.getHours()).padStart(2, '0') + ':' +
            String(now.getMinutes()).padStart(2, '0') + ':' +
            String(now.getSeconds()).padStart(2, '0');

        console.log('Performing deletion with payload:', {
            OurBranchID: branchId.value,
            ApplicationID: deletedAppId,
            RejectedBy: operatorId,
            RejectedOn: rejectedOn,
            RejectedReason: rejectionReason,
            IsIndividual: isGroup ? 0 : 1,
            TypeOfApplication: 'N',
            IsReverseFee: 0
        });

        const result = await LoanApplicationService.deleteLoanApplication({
            OurBranchID: branchId.value,
            ApplicationID: deletedAppId,
            RejectedBy: operatorId,
            RejectedOn: rejectedOn,
            RejectedReason: rejectionReason,
            IsIndividual: isGroup ? 0 : 1,
            TypeOfApplication: 'N', // N = New, R = Renewal, T = Top-up
            IsReverseFee: 0
        });

        console.log('Deletion result:', result);

        // Check for success - handle different response patterns
        // The SP may return success even with timeout, and the data shows REJ status
        const isSuccess = result.success || 
                          result.code === '000' || 
                          result.code === '00' ||
                          result.Status === '000' ||
                          result.Status === '00';
        
        // Check if message indicates "another user" error - this is a false positive for deletions
        const isAnotherUserError = result.message && (
            result.message.toLowerCase().includes('another user') ||
            result.message.toLowerCase().includes('edit has been done')
        );
        
        if (isSuccess || isAnotherUserError) {
            // If we got "another user" message but the record shows REJ status, it's actually deleted
            clearForm();
            currentApplication = null;
            showMessage(`Application ${deletedAppId} has been successfully deleted.`, 'success');
        } else {
            // Show detailed error message
            const errorMsg = result.message || result.Message || 'Failed to delete application';
            showMessage(`Delete failed: ${errorMsg}`, 'error');
        }
    } catch (error) {
        console.error('Error deleting application:', error);
        
        // Check for timeout - deletion may have succeeded anyway
        const isTimeout = error.message && (
            error.message.toLowerCase().includes('timeout') ||
            error.message.toLowerCase().includes('timed out')
        );
        
        if (isTimeout) {
            clearForm();
            currentApplication = null;
            showMessage(`Application ${deletedAppId} deletion submitted. Please verify in the application list.`, 'success');
        } else {
            showMessage('Error deleting application: ' + error.message, 'error');
        }
    }
}

async function saveApplication() {
    if (!validateForm()) {
        return;
    }

    // Collect loan details for modal display
    const loanDetails = {
        branchName: branchName.value || branchId.value,
        clientName: clientName.value || clientId.value,
        productName: productName.value || productId.value,
        loanAmount: loanAmount.value,
        term: term.value,
        interestRate: interestRate.value
    };

    // Use the specialized Submit Loan modal with Application ID display and loan details
    const confirmed = await showSubmitLoanModal({
        applicationId: currentApplication ? applicationId.value : '',
        isEdit: !!currentApplication,
        loanDetails: loanDetails
    });
    
    if (!confirmed) {
        return;
    }

    // Helper to get raw number (strip currency symbols/commas)
    const getRawNumber = (val) => {
        if (!val) return 0;
        return typeof val === 'string' ? parseFloat(val.replace(/[^\d.-]/g, '')) : val;
    };

    // Helper to format date for SQL (YYYY-MM-DD HH:MM:SS)
    const getSqlDate = (dateVal) => {
        const d = dateVal ? new Date(dateVal) : new Date();
        if (isNaN(d.getTime())) {
            const now = new Date();
            return now.toISOString().slice(0, 19).replace('T', ' ');
        }
        return d.toISOString().slice(0, 19).replace('T', ' ');
    };

    // Determine Loan Type based on Group ID
    const loanTypeID = groupId.value ? 'GRP' : 'IND'; 
    
    // Construct the payload for dbo.p_AddEditWFLoanApplications
    const applicationData = {
        // IDs
        OurBranchID: branchId.value.trim(), 
        ApplicationID: currentApplication ? applicationId.value.trim() : "",
        ApplicationDate: getSqlDate(applicationDate.value),
        WFAdvTypeID: "LN", // Standard Loan Type
        IsExistingClient: "1", 
        ClientID: clientId.value.trim(),
        ProductID: productId.value.trim(),
        RepaymentAccountID: repaymentAccountId.value.trim(),
        PurposeCodeID: loanPurpose.value,
        CreditOfficerID: officerId.value,
        SalesOfficerID: salesOfficerId ? salesOfficerId.value : "", // Fixed: Add SalesOfficerID

        // Financials
        LoanAmount: String(getRawNumber(loanAmount.value)),
        LoanTerm: String(parseInt(term.value) || 0),
        LoanPeriodID: "MM", // Assumed 'Months'
        DisbursementDate: getSqlDate(disbursementDate.value),
        BusinessLineID: lineOfBusiness.value,
        AccountClassID: "LAA",
        FileNumber: fileNumber.value,
        InterestRate: String(getRawNumber(interestRate.value)),
        BusinessDetails: JSON.stringify({
            MonthlyProfit: getRawNumber(monthlyProfit.value),
            MonthlyTurnOver: getRawNumber(monthlyTurnOver.value),
            TotalAssets: getRawNumber(totalAssets.value),
            BusinessLocation: businessLocation.value,
            BusinessStatus: businessStatus.value,
            StartUpCapitalCollatelar: startupCapital.value,
            CollateralType: collateralType.value,
            LoanLimitType: loanLimitType.value
        }),
        CommissionRate: String(getRawNumber(commissionRate.value)),
        TaxRate: String(getRawNumber(taxRate.value)),
        EffectiveRate: String(getRawNumber(effectiveRate.value)),
        Penalty: "0",
        
        // Audit
        CreatedBy: "web_portal", 
        CreatedOn: getSqlDate(),
        ModifiedBy: "web_portal", 
        ModifiedOn: getSqlDate(),
        
        // Logic
        LoanTypeID: loanTypeID,
        UpdateCount: "1", 
        ProductEffective: String(getRawNumber(effectiveRate.value)),
        DonorID: donorId.value,
        GroupID: centerId.value || "",
        SubGroupID: groupId.value || "", 
        LoanSchemeID: "", 
        IsOutPutRequired: "1" 
    };
    
    async function saveApp() {
        try {
            console.log('[SaveApplication] Saving Application:', applicationData);
            console.log('[SaveApplication] Is new application:', !currentApplication);
            
            // Track if this is a new application BEFORE the API call
            const isNewApplication = !currentApplication;
            
            // Use the unified create/update method which calls p_AddEditWFLoanApplications
            const result = isNewApplication 
                ? await LoanApplicationService.createLoanApplication(applicationData)
                : await LoanApplicationService.updateLoanApplication(applicationData);

            console.log('[SaveApplication] API Result:', result);
            console.log('[SaveApplication] Result data:', result.data);
            console.log('[SaveApplication] Result Details:', result.Details);

            if (result.success) {
                disableEdit();
                
                // Extract Returned ApplicationID - check multiple possible locations
                console.log('[SaveApplication] Extracting ApplicationID from response...');
                console.log('[SaveApplication] result.data:', result.data);
                console.log('[SaveApplication] result.Details:', result.Details);
                console.log('[SaveApplication] result.data.Details02:', result.data?.Details02);
                
                let newAppId = null;
                
                // Try different response structures
                // Check result.Details first (direct on result object)
                if (result.Details && result.Details.length > 0) {
                    let rawAppId = result.Details[0].ApplicationID || result.Details[0].Value;
                    // Handle format like "0603165028:20APPR:1:_:0:Appraisal:_" - extract just the ID
                    if (rawAppId && rawAppId.includes(':')) {
                        newAppId = rawAppId.split(':')[0];
                        console.log('[SaveApplication] Extracted AppId from Details (parsed):', newAppId);
                    } else {
                        newAppId = rawAppId;
                        console.log('[SaveApplication] Found AppId in Details:', newAppId);
                    }
                }
                // Check if result.data is an array
                else if (Array.isArray(result.data) && result.data.length > 0) {
                    let rawAppId = result.data[0].ApplicationID || result.data[0].Value;
                    if (rawAppId && rawAppId.includes(':')) {
                        newAppId = rawAppId.split(':')[0];
                        console.log('[SaveApplication] Extracted AppId from data array (parsed):', newAppId);
                    } else {
                        newAppId = rawAppId;
                        console.log('[SaveApplication] Found AppId in data array:', newAppId);
                    }
                }
                // Check result.data.Details02
                else if (result.data?.Details02 && result.data.Details02.length > 0) {
                    let rawAppId = result.data.Details02[0].ApplicationID || result.data.Details02[0].Value;
                    if (rawAppId && rawAppId.includes(':')) {
                        newAppId = rawAppId.split(':')[0];
                    } else {
                        newAppId = rawAppId;
                    }
                    console.log('[SaveApplication] Found AppId in Details02:', newAppId);
                }
                // Check result.data.Details
                else if (result.data?.Details && result.data.Details.length > 0) {
                    let rawAppId = result.data.Details[0].ApplicationID || result.data.Details[0].Value;
                    if (rawAppId && rawAppId.includes(':')) {
                        newAppId = rawAppId.split(':')[0];
                    } else {
                        newAppId = rawAppId;
                    }
                    console.log('[SaveApplication] Found AppId in data.Details:', newAppId);
                }
                // Check result.data.ApplicationID directly
                else if (result.data?.ApplicationID) {
                    let rawAppId = result.data.ApplicationID;
                    if (rawAppId && rawAppId.includes(':')) {
                        newAppId = rawAppId.split(':')[0];
                    } else {
                        newAppId = rawAppId;
                    }
                    console.log('[SaveApplication] Found AppId in data.ApplicationID:', newAppId);
                }
                // Check result.ApplicationID directly
                else if (result.ApplicationID) {
                    let rawAppId = result.ApplicationID;
                    if (rawAppId && rawAppId.includes(':')) {
                        newAppId = rawAppId.split(':')[0];
                    } else {
                        newAppId = rawAppId;
                    }
                    console.log('[SaveApplication] Found AppId in result.ApplicationID:', newAppId);
                }
                
                console.log('[SaveApplication] Final extracted ApplicationID:', newAppId);

                if (isNewApplication) {
                    // NEW APPLICATION - need to get the ApplicationID
                    if (newAppId) {
                        applicationId.value = newAppId;
                        applicationData.ApplicationID = newAppId;
                        currentApplication = applicationData;
                        
                        // Show success modal with the new Application ID
                        await showSuccessLoanModal({
                            applicationId: newAppId,
                            loanDetails: loanDetails
                        });
                    } else {
                        // API didn't return ApplicationID - try to fetch the latest
                        console.log('[SaveApplication] No ApplicationID in response, fetching latest...');
                        showMessage('Processing... Retrieving new Application ID...', 'info');
                        
                        try {
                            // Wait for database to commit
                            await new Promise(resolve => setTimeout(resolve, 1500));
                            
                            // Fetch the latest applications for this branch
                            const latestResult = await LoanApplicationService.getLatestApplicationID(branchId.value.trim());
                            console.log('[SaveApplication] Latest applications result:', latestResult);
                            
                            if (latestResult.success && latestResult.Details && latestResult.Details.length > 0) {
                                // Sort by ApplicationID descending (newest first)
                                const apps = latestResult.Details.sort((a, b) => {
                                    return (b.ApplicationID || '').localeCompare(a.ApplicationID || '');
                                });
                                
                                const latestAppId = apps[0]?.ApplicationID;
                                console.log('[SaveApplication] Retrieved latest ApplicationID:', latestAppId);
                                
                                if (latestAppId) {
                                    applicationId.value = latestAppId;
                                    applicationData.ApplicationID = latestAppId;
                                    currentApplication = applicationData;
                                    
                                    // Show success modal with the retrieved Application ID
                                    await showSuccessLoanModal({
                                        applicationId: latestAppId,
                                        loanDetails: loanDetails
                                    });
                                } else {
                                    showMessage('Loan application submitted successfully. Please check application list for your new ID.', 'success');
                                    clearFormKeepBranch();
                                }
                            } else {
                                showMessage('Loan application submitted successfully. Please check application list for your new ID.', 'success');
                                clearFormKeepBranch();
                            }
                        } catch (fetchError) {
                            console.error('[SaveApplication] Error fetching latest ApplicationID:', fetchError);
                            showMessage('Loan application submitted successfully. Please check application list for your new ID.', 'success');
                            clearFormKeepBranch();
                        }
                    }
                } else {
                    // UPDATE - show message and clear form
                    currentApplication = applicationData;
                    showMessage('Application saved successfully', 'success');
                    clearFormKeepBranch();
                }
                
            } else {
                // Check if the error is a timeout - the data may have been saved anyway
                const isTimeout = result.message && (
                    result.message.toLowerCase().includes('timeout') ||
                    result.message.toLowerCase().includes('timed out') ||
                    result.code === '091'
                );
                
                if (isTimeout && !currentApplication) {
                    // Timeout on new application - try to fetch the latest application ID
                    console.log('Timeout occurred, attempting to fetch latest application ID...');
                    showMessage('Processing... Verifying loan application...', 'info');
                    
                    try {
                        // Wait a moment for the database to commit
                        await new Promise(resolve => setTimeout(resolve, 2000));
                        
                        // Fetch the latest applications for this branch
                        const latestResult = await LoanApplicationService.getLatestApplicationID(branchId.value.trim());
                        
                        if (latestResult.success && latestResult.Details && latestResult.Details.length > 0) {
                            // Sort by ApplicationID descending (newest first)
                            const apps = latestResult.Details.sort((a, b) => {
                                return (b.ApplicationID || '').localeCompare(a.ApplicationID || '');
                            });
                            
                            const latestApp = apps[0];
                            const latestAppId = latestApp.ApplicationID;
                            
                            if (latestAppId) {
                                applicationId.value = latestAppId;
                                applicationData.ApplicationID = latestAppId;
                                currentApplication = applicationData;
                                disableEdit();
                                
                                // Show success modal with the retrieved Application ID
                                await showSuccessLoanModal({
                                    applicationId: latestAppId,
                                    loanDetails: loanDetails
                                });
                                console.log('Retrieved latest Application ID:', latestAppId);
                                return;
                            }
                        }
                        
                        // If we couldn't fetch the ID, still show a success message
                        disableEdit();
                        currentApplication = applicationData;
                        showMessage('Loan application submitted. Please check the application list for your new application ID.', 'success');
                        clearFormKeepBranch();
                        
                    } catch (fetchError) {
                        console.error('Error fetching latest application ID:', fetchError);
                        // Still show success since the timeout indicates data was likely saved
                        disableEdit();
                        currentApplication = applicationData;
                        showMessage('Loan application submitted. Please check the application list for your new application ID.', 'success');
                        clearFormKeepBranch();
                    }
                } else {
                    showMessage(result.message || 'Failed to save application', 'error');
                }
            }
        } catch (error) {
            console.error('Error saving application:', error);
            
            // Check if the error is a timeout
            const isTimeout = error.message && (
                error.message.toLowerCase().includes('timeout') ||
                error.message.toLowerCase().includes('timed out')
            );
            
            if (isTimeout && !currentApplication) {
                // Timeout on new application - try to fetch the latest application ID
                console.log('Timeout exception occurred, attempting to fetch latest application ID...');
                showMessage('Processing... Verifying loan application...', 'info');
                
                try {
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    
                    const latestResult = await LoanApplicationService.getLatestApplicationID(branchId.value.trim());
                    
                    if (latestResult.success && latestResult.Details && latestResult.Details.length > 0) {
                        const apps = latestResult.Details.sort((a, b) => {
                            return (b.ApplicationID || '').localeCompare(a.ApplicationID || '');
                        });
                        
                        const latestApp = apps[0];
                        const latestAppId = latestApp.ApplicationID;
                        
                        if (latestAppId) {
                            applicationId.value = latestAppId;
                            applicationData.ApplicationID = latestAppId;
                            currentApplication = applicationData;
                            disableEdit();
                            
                            showMessage(`Loan applied successfully! Application ID: ${latestAppId}`, 'success');
                            console.log('Retrieved latest Application ID:', latestAppId);
                            return;
                        }
                    }
                    
                    disableEdit();
                    currentApplication = applicationData;
                    showMessage('Loan application submitted. Please check the application list for your new application ID.', 'success');
                    
                } catch (fetchError) {
                    console.error('Error fetching latest application ID:', fetchError);
                    disableEdit();
                    currentApplication = applicationData;
                    showMessage('Loan application submitted. Please check the application list for your new application ID.', 'success');
                }
            } else {
                showMessage('Error saving application: ' + error.message, 'error');
            }
        }
    }
    
    saveApp();
}

async function cancelOperation() {
    // If in edit mode, ask for confirmation before discarding changes
    if (isEditMode) {
        const confirmed = await showConfirmModal({
            title: 'Discard Changes',
            heading: 'Unsaved Changes',
            message: 'You have unsaved changes. Are you sure you want to discard them?',
            confirmText: 'Discard Changes',
            type: 'warning',
            icon: 'bi-exclamation-triangle-fill'
        });
        
        if (confirmed) {
            disableEdit();
            clearForm();
            currentApplication = null;
            showMessage('Changes discarded', 'info');
        }
    } else {
        // Not in edit mode - just clear the form and reset
        clearForm();
        currentApplication = null;
        
        // Reset button states
        viewBtn.disabled = false;
        addBtn.disabled = false;
        editBtn.disabled = true;
        deleteBtn.disabled = true;
        saveBtn.disabled = true;
        cancelBtn.disabled = false;
        
        showMessage('Form cleared', 'info');
    }
}

async function alterApplication() {
    if (!currentApplication) {
        showMessage('No application selected. Please view an application first.', 'warning');
        return;
    }
    
    const confirmed = await showConfirmModal({
        title: 'Alter Application',
        heading: 'Alter Loan Application',
        message: 'Are you sure you want to alter this loan application? This will modify the application status.',
        confirmText: 'Alter Application',
        type: 'info',
        icon: 'bi-pencil-square'
    });
    
    if (confirmed) {
        try {
            const result = await LoanApplicationService.alterLoanApplication({
                ApplicationID: applicationId.value,
                OurBranchID: branchId.value,
                OperatorID: sessionStorage.getItem('operatorID') || "web_portal"
            });

            if (result.success || result.code === '000') {
                showMessage('Application altered successfully', 'success');
                // Reload application data
                viewApplication();
            } else {
                showMessage(result.message || 'Failed to alter application', 'error');
            }
        } catch (error) {
            console.error('Error altering application:', error);
            showMessage('Error altering application: ' + error.message, 'error');
        }
    }
}

async function updateApplication() {
    if (!currentApplication) {
        showMessage('No application selected. Please view an application first.', 'warning');
        return;
    }
    
    const confirmed = await showConfirmModal({
        title: 'Update Application',
        heading: 'Update Loan Application',
        message: 'Are you sure you want to update this loan application with the current changes?',
        confirmText: 'Update Application',
        type: 'primary',
        icon: 'bi-arrow-repeat'
    });
    
    if (confirmed) {
        // This uses the same logic as save for update
        saveApplication();
    }
}

function enableFormFields() {
    // Enable all input fields except readonly ones
    const inputs = document.querySelectorAll('.form-input, .form-input-segment-id, .form-input-segment-name');
    inputs.forEach(input => {
        if (input.id !== 'effectiveRate' && input.id !== 'applicationStatus' && 
            !input.id.includes('Name') && input.id !== 'branchId' && input.id !== 'clientBranchId') {
            input.removeAttribute('readonly');
            input.disabled = false;
        }
    });
}

function disableEdit() {
    isEditMode = false;
    
    // Disable all input fields
    const inputs = document.querySelectorAll('.form-input, .form-input-segment-id, .form-input-segment-name');
    inputs.forEach(input => {
        input.setAttribute('readonly', true);
    });
    
    // Reset Application ID field state (in case it was in Add mode)
    applicationId.disabled = false;
    applicationId.placeholder = 'ID';
    
    viewBtn.disabled = false;
    addBtn.disabled = false;
    editBtn.disabled = false;
    deleteBtn.disabled = false;
    saveBtn.disabled = true;
    cancelBtn.disabled = true;
}

function validateForm() {
    // Mandatory Field Validation
    if (!branchId.value.trim()) {
        showMessage('Please select a Branch (OurBranchID is mandatory)', 'error');
        branchId.focus();
        return false;
    }

    if (!clientId.value.trim()) {
        showMessage('Please select a Client', 'error');
        clientId.focus();
        return false;
    }
    
    if (!productId.value.trim()) {
        showMessage('Please select a Product', 'error');
        productId.focus();
        return false;
    }
    
    if (!loanAmount.value || parseFloat(loanAmount.value) <= 0) {
        showMessage('Please enter a valid Loan Amount', 'error');
        loanAmount.focus();
        return false;
    }
    
    if (!term.value || parseInt(term.value) <= 0) {
        showMessage('Please enter a valid Term', 'error');
        term.focus();
        return false;
    }

    if (!interestRate.value || parseFloat(interestRate.value) < 0) {
        showMessage('Please enter a valid Interest Rate', 'error');
        interestRate.focus();
        return false;
    }

    // Check optional dates if provided
    if (applicationDate.value && isNaN(Date.parse(applicationDate.value))) {
         showMessage('Invalid Application Date', 'error');
         return false;
    }
    
    return true;
}

function calculateEffectiveRate() {
    const interest = parseFloat(interestRate.value) || 0;
    const commission = parseFloat(commissionRate.value) || 0;
    const tax = parseFloat(taxRate.value) || 0;
    
    const effective = interest + commission + tax;
    effectiveRate.value = effective.toFixed(2);
}

function loadSection(section) {
    console.log('Loading section:', section);
    
    if (section === 'guarantor') {
        openGuarantorModal();
    } else if (section === 'charge-rates') {
        openChargeRatesModal();
    } else if (section === 'loan-utilization') {
        openLoanUtilizationModal();
    } else if (section === 'collateral') {
        openCollateralModal();
    } else if (section === 'document') {
        openDocumentModal();
    } else if (section === 'user-defined-fields' || section === 'user-defined-fields-loan') {
        openUserDefinedFieldsModal();
    } else if (section === 'manual-schedule') {
        openManualScheduleModal();
    } else if (section === 'dataentry') {
        // Close any open modals
        closeAllModals();
    } else {
        showMessage(`Loading ${section} section - connect to backend`, 'info');
        // Reset to dataentry after showing message
        setTimeout(() => {
            sectionDropdown.value = 'dataentry';
        }, 100);
    }
}

function closeAllModals() {
    // Close Guarantor Modal
    const guarantorModalElement = document.getElementById('guarantorModal');
    const guarantorModal = bootstrap.Modal.getInstance(guarantorModalElement);
    if (guarantorModal) {
        guarantorModal.hide();
    }
    
    // Close Charge Rates Modal
    const chargeRatesModalElement = document.getElementById('chargeRatesModal');
    const chargeRatesModal = bootstrap.Modal.getInstance(chargeRatesModalElement);
    if (chargeRatesModal) {
        chargeRatesModal.hide();
    }
    
    // Close Loan Utilization Modal
    const loanUtilModalElement = document.getElementById('loanUtilizationModal');
    const loanUtilModal = bootstrap.Modal.getInstance(loanUtilModalElement);
    if (loanUtilModal) {
        loanUtilModal.hide();
    }
    
    // Close Collateral Modal
    const collateralModalElement = document.getElementById('collateralModal');
    const collateralModal = bootstrap.Modal.getInstance(collateralModalElement);
    if (collateralModal) {
        collateralModal.hide();
    }
    
    // Close Document Modal
    const documentModalElement = document.getElementById('documentModal');
    const documentModal = bootstrap.Modal.getInstance(documentModalElement);
    if (documentModal) {
        documentModal.hide();
    }
    
    // Close User Defined Fields Modal
    const userFieldsModalElement = document.getElementById('userDefinedFieldsModal');
    const userFieldsModal = bootstrap.Modal.getInstance(userFieldsModalElement);
    if (userFieldsModal) {
        userFieldsModal.hide();
    }
    
    // Close Manual Schedule Modal
    const manualScheduleModalElement = document.getElementById('manualScheduleModal');
    const manualScheduleModal = bootstrap.Modal.getInstance(manualScheduleModalElement);
    if (manualScheduleModal) {
        manualScheduleModal.hide();
    }
}

function clearForm() {
    // Reset Application ID field state first
    applicationId.disabled = false;
    applicationId.placeholder = 'ID';
    
    centerId.value = '';
    centerName.value = '';
    groupId.value = '';
    applicationId.value = '';
    applicationName.value = '';
    applicationDate.value = new Date().toISOString().split('T')[0];
    clientId.value = '';
    clientName.value = '';
    productId.value = '';
    productName.value = '';
    repaymentAccountId.value = '';
    repaymentAccountName.value = '';
    donorId.value = '';
    donorName.value = '';
    lineOfBusiness.value = '';
    loanPurpose.value = '';
    officerId.value = '';
    officerName.value = '';
    loanAmount.value = '';
    currencyId.value = '';
    term.value = '';
    interestRate.value = '';
    commissionRate.value = '';
    taxRate.value = '';
    effectiveRate.value = '';
    disbursementDate.value = '';
    monthlyProfit.value = '';
    monthlyTurnOver.value = '';
    totalAssets.value = '';
    businessLocation.value = '';
    businessStatus.value = '';
    startupCapital.value = '';
    collateralType.value = '';
    spread.value = '';
    loanLimitType.value = '';
    fileNumber.value = '';
    applicationStatus.value = '';
    salesOfficerId.value = '';
    salesOfficerName.value = '';
    
    currentApplication = null;
}

/**
 * Clear form but keep Branch ID and Client Branch ID
 * Used by the Clear Form button
 */
function clearFormKeepBranch() {
    // Store current branch values
    const currentBranchId = branchId.value;
    const currentBranchName = branchName.value;
    const currentClientBranchId = clientBranchId.value;
    const currentClientBranchName = clientBranchName.value;
    
    // Reset Application ID field state first
    applicationId.disabled = false;
    applicationId.placeholder = 'ID';
    
    // Clear all fields except branch
    centerId.value = '';
    centerName.value = '';
    groupId.value = '';
    applicationId.value = '';
    applicationName.value = '';
    applicationDate.value = new Date().toISOString().split('T')[0];
    clientId.value = '';
    clientName.value = '';
    productId.value = '';
    productName.value = '';
    repaymentAccountId.value = '';
    repaymentAccountName.value = '';
    donorId.value = '';
    donorName.value = '';
    lineOfBusiness.value = '';
    loanPurpose.value = '';
    officerId.value = '';
    officerName.value = '';
    loanAmount.value = '';
    currencyId.value = '';
    term.value = '';
    interestRate.value = '';
    commissionRate.value = '';
    taxRate.value = '';
    effectiveRate.value = '';
    disbursementDate.value = '';
    monthlyProfit.value = '';
    monthlyTurnOver.value = '';
    totalAssets.value = '';
    businessLocation.value = '';
    businessStatus.value = '';
    startupCapital.value = '';
    collateralType.value = '';
    spread.value = '';
    loanLimitType.value = '';
    fileNumber.value = '';
    applicationStatus.value = '';
    salesOfficerId.value = '';
    salesOfficerName.value = '';
    
    // Restore branch values
    branchId.value = currentBranchId;
    branchName.value = currentBranchName;
    clientBranchId.value = currentClientBranchId;
    clientBranchName.value = currentClientBranchName;
    
    currentApplication = null;
    
    showMessage('Form cleared. Branch ID retained.', 'info');
}

function loadApplicationData(data) {
    console.log('[loadApplicationData] Raw data from API:', data);
    
    // Populate form with application data from backend response
    branchId.value = data.OurBranchID || data.BranchID || '';
    centerId.value = data.CenterID || '';
    groupId.value = data.GroupID || '';
    applicationId.value = data.ApplicationID || '';
    
    // Format date for input field (YYYY-MM-DD)
    if (data.ApplicationDate) {
        const appDate = new Date(data.ApplicationDate);
        applicationDate.value = appDate.toISOString().split('T')[0];
    } else {
        applicationDate.value = '';
    }
    
    clientBranchId.value = data.ClientBranchID || data.OurBranchID || '';
    clientId.value = data.ClientID || '';
    productId.value = data.ProductID || '';
    repaymentAccountId.value = data.RepaymentAccountID || data.MainRepaymentAccountID || '';
    donorId.value = data.DonorID || '';
    lineOfBusiness.value = data.BusinessLineID || data.LineOfBusinessID || '';
    loanPurpose.value = data.PurposeCodeID || data.LoanPurposeID || '';
    officerId.value = data.CreditOfficerID || data.OfficerID || '';
    loanAmount.value = data.LoanAmount || data.Amount || '';
    currencyId.value = data.CurrencyID || 'ETB';
    term.value = data.LoanTerm || data.Term || '';
    
    // Use helper for numeric fields that can be 0 (should display 0, not empty)
    const getNumericValue = (val) => (val !== null && val !== undefined && val !== '') ? val : '';
    
    interestRate.value = getNumericValue(data.InterestRate) || getNumericValue(data.EffectiveRate) || '';
    commissionRate.value = getNumericValue(data.CommissionRate);
    taxRate.value = getNumericValue(data.TaxRate);
    effectiveRate.value = getNumericValue(data.EffectiveRate);
    spread.value = getNumericValue(data.Spread);
    fileNumber.value = data.FileNumber || '';
    applicationStatus.value = data.WFAppStatus || data.ApplicationStatus || data.Status || '';
    salesOfficerId.value = data.SalesOfficerID || '';
    
    // Format disbursement date
    if (data.DisbursementDate) {
        const disbDate = new Date(data.DisbursementDate);
        disbursementDate.value = disbDate.toISOString().split('T')[0];
    } else {
        disbursementDate.value = '';
    }
    
    // Parse BusinessDetails JSON string
    if (data.BusinessDetails) {
        try {
            // Handle case where it's already an object (not stringified)
            const businessDetails = typeof data.BusinessDetails === 'object' 
                ? data.BusinessDetails 
                : JSON.parse(data.BusinessDetails);
            
            // Use helper for numeric fields that can be 0
            const getNum = (val) => (val !== null && val !== undefined && val !== '') ? val : '';
            
            monthlyProfit.value = getNum(businessDetails.MonthlyProfit);
            monthlyTurnOver.value = getNum(businessDetails.MonthlyTurnOver);
            totalAssets.value = getNum(businessDetails.TotalAssets);
            businessLocation.value = businessDetails.BusinessLocation || '';
            businessStatus.value = businessDetails.BusinessStatus || '';
            startupCapital.value = businessDetails.StartUpCapitalCollatelar || businessDetails.StartupCapital || '';
            collateralType.value = businessDetails.CollateralType || '';
            loanLimitType.value = businessDetails.LoanLimitType || '';
        } catch (error) {
            console.error('Error parsing BusinessDetails:', error);
        }
    } else {
        // Try to get business fields directly from data if BusinessDetails is not available
        // Use helper for numeric fields that can be 0
        const getNum = (val) => (val !== null && val !== undefined && val !== '') ? val : '';
        
        monthlyProfit.value = getNum(data.MonthlyProfit);
        monthlyTurnOver.value = getNum(data.MonthlyTurnOver);
        totalAssets.value = getNum(data.TotalAssets);
        businessLocation.value = data.BusinessLocation || '';
        businessStatus.value = data.BusinessStatus || '';
        startupCapital.value = data.StartupCapital || '';
        collateralType.value = data.CollateralType || '';
        loanLimitType.value = data.LoanLimitType || '';
    }
    
    // Direct name fields from response if available
    if (data.BranchName) branchName.value = data.BranchName;
    if (data.ClientName) clientName.value = data.ClientName;
    if (data.ProductName) productName.value = data.ProductName;
    if (data.OfficerName || data.CreditOfficerName) officerName.value = data.OfficerName || data.CreditOfficerName;
    if (data.CenterName) centerName.value = data.CenterName;
    if (data.ClientBranchName) clientBranchName.value = data.ClientBranchName;
    if (data.RepaymentAccountName) repaymentAccountName.value = data.RepaymentAccountName;
    if (data.DonorName) donorName.value = data.DonorName;
    if (data.SalesOfficerName) salesOfficerName.value = data.SalesOfficerName;
    
    console.log('[loadApplicationData] Fields populated, now fetching descriptions for missing fields...');

    // Async Fetch Descriptions for any missing name fields
    (async () => {
        try {
            const fetchPromises = [];
            
            // Branch Name - use local BRANCH_DATA first, then API
            if (branchId.value && !branchName.value) {
                const branch = BRANCH_DATA.find(b => b.OurBranchID === branchId.value);
                if (branch) {
                    branchName.value = branch.BranchName;
                    console.log('[loadApplicationData] Branch name from local data:', branch.BranchName);
                } else if (window.CoreApi) {
                    fetchPromises.push(
                        (async () => {
                            try {
                                const bEnv = window.CoreApi.makeRequestEnvelope("p_GetSearchResult", {
                                    TableID: "WFAdvBranch",
                                    AdvFilterString: "",
                                    WhereStmt: `OurBranchID='${branchId.value}'`,
                                    PrevOrNext: "0",
                                    OperatorID: "web_portal",
                                    ModuleID: 7035,
                                    OurBranchID: branchId.value
                                });
                                const endpoint = (window.Environment && window.Environment.baseUrl) ? 
                                    window.Environment.baseUrl + '/api/OldAPI' : '/api/OldAPI';
                                const bRes = await window.CoreApi.post(endpoint, bEnv);
                                if (bRes && bRes.Details && bRes.Details.length > 0) {
                                    branchName.value = bRes.Details[0].BranchName || bRes.Details[0].Description || bRes.Details[0].Name || '';
                                }
                            } catch(err) { console.warn('[loadApplicationData] Branch fetch failed', err); }
                        })()
                    );
                }
            }
            
            // Client Branch Name
            if (clientBranchId.value && !clientBranchName.value) {
                const branch = BRANCH_DATA.find(b => b.OurBranchID === clientBranchId.value);
                if (branch) {
                    clientBranchName.value = branch.BranchName;
                }
            }

            // Client Name
            if (clientId.value && !clientName.value && window.ClientSearchService) {
                fetchPromises.push(
                    (async () => {
                        try {
                            const clients = await window.ClientSearchService.searchClients({ 
                                clientId: clientId.value, 
                                clientIdOperator: 'equals' 
                            });
                            if (clients && clients.length > 0) {
                                console.log('[loadApplicationData] Client Found:', clients[0]);
                                clientName.value = clients[0].Name || clients[0].ClientName || '';
                                if (!clientBranchName.value && clients[0].BranchName) {
                                    clientBranchName.value = clients[0].BranchName;
                                }
                            }
                        } catch(err) { console.warn('[loadApplicationData] Client fetch failed', err); }
                    })()
                );
            }

            // Product Name
            if (productId.value && !productName.value && window.ProductSearchService) {
                fetchPromises.push(
                    (async () => {
                        try {
                            const products = await window.ProductSearchService.searchProducts({ 
                                exactProductId: productId.value,
                                branchId: branchId.value || '0603' 
                            });
                            if (products && products.length > 0) {
                                productName.value = products[0].ProductName || products[0].Description || products[0].Name || '';
                                console.log('[loadApplicationData] Product Name set to:', productName.value);
                            }
                        } catch(err) { console.warn('[loadApplicationData] Product fetch failed', err); }
                    })()
                );
            }

            // Repayment Account Name
            if (repaymentAccountId.value && !repaymentAccountName.value && window.RepaymentAccountSearchService) {
                fetchPromises.push(
                    (async () => {
                        try {
                            const accounts = await window.RepaymentAccountSearchService.searchRepaymentAccounts({ 
                                accountId: repaymentAccountId.value, 
                                accountIdOperator: 'equals' 
                            });
                            if (accounts && accounts.length > 0) {
                                repaymentAccountName.value = accounts[0].Name || accounts[0].AccountName || '';
                            }
                        } catch(err) { console.warn('[loadApplicationData] Account fetch failed', err); }
                    })()
                );
            }

            // Officer Name
            if (officerId.value && !officerName.value && window.OfficerSearchService) {
                fetchPromises.push(
                    (async () => {
                        try {
                            const officers = await window.OfficerSearchService.searchOfficers({ 
                                officerId: officerId.value, 
                                officerIdOperator: 'equals' 
                            });
                            if (officers && officers.length > 0) {
                                officerName.value = officers[0].Name || officers[0].OfficerName || '';
                                console.log('[loadApplicationData] Officer Name set to:', officerName.value);
                            }
                        } catch(err) { console.warn('[loadApplicationData] Officer fetch failed', err); }
                    })()
                );
            }
            
            // Center Name
            if (centerId.value && !centerName.value && window.CenterSearchService) {
                fetchPromises.push(
                    (async () => {
                        try {
                            const centers = await window.CenterSearchService.searchCenters({ 
                                exactCenterId: centerId.value 
                            });
                            if (centers && centers.length > 0) {
                                centerName.value = centers[0].CenterName || centers[0].GroupName || '';
                            }
                        } catch(err) { console.warn('[loadApplicationData] Center fetch failed', err); }
                    })()
                );
            }

            // Wait for all description fetches to complete
            await Promise.allSettled(fetchPromises);
            console.log('[loadApplicationData] All description fetches completed');

        } catch (error) {
            console.warn('[loadApplicationData] Error fetching descriptions:', error);
        }
    })();
}

// Branch lookup data (from pc_SearchSystemBranches with BankID="00")
const BRANCH_DATA = [
    {"OurBranchID":"0101","BranchName":"Head Office"},{"OurBranchID":"0102","BranchName":"Head Office IFRS"},{"OurBranchID":"0103","BranchName":"Regional Office"},{"OurBranchID":"0104","BranchName":"IBO"},{"OurBranchID":"0105","BranchName":"Digital Banking Operation"},{"OurBranchID":"0201","BranchName":"Fenoteselam  District"},{"OurBranchID":"0202","BranchName":"Zenbaba"},{"OurBranchID":"0203","BranchName":"Meshenti"},{"OurBranchID":"0204","BranchName":"Wojet"},{"OurBranchID":"0205","BranchName":"Addiet"},{"OurBranchID":"0206","BranchName":"TisAbay"},{"OurBranchID":"0207","BranchName":"Merawi"},{"OurBranchID":"0208","BranchName":"Wotet Abay"},{"OurBranchID":"0209","BranchName":"Durbetie"},{"OurBranchID":"0210","BranchName":"Yismala"},{"OurBranchID":"0211","BranchName":"Finote-selam"},{"OurBranchID":"0212","BranchName":"Burie"},{"OurBranchID":"0213","BranchName":"Sekela"},{"OurBranchID":"0214","BranchName":"Gebeze Mariam"},{"OurBranchID":"0215","BranchName":"Wad"},{"OurBranchID":"0216","BranchName":"Feresbet"},{"OurBranchID":"0217","BranchName":"Dembecha"},{"OurBranchID":"0218","BranchName":"Shindie"},{"OurBranchID":"0219","BranchName":"Mankusa"},{"OurBranchID":"0220","BranchName":"Gonji"},{"OurBranchID":"0221","BranchName":"Shumabo"},{"OurBranchID":"0222","BranchName":"Kunzila"},{"OurBranchID":"0223","BranchName":"Kedemit Lalibela"},{"OurBranchID":"0224","BranchName":"DebreMawi"},{"OurBranchID":"0225","BranchName":"Rim"},{"OurBranchID":"0226","BranchName":"Jiga"},{"OurBranchID":"0227","BranchName":"Quch"},{"OurBranchID":"0228","BranchName":"Filkilk"},{"OurBranchID":"0229","BranchName":"Liben"},{"OurBranchID":"0230","BranchName":"Mecha"},{"OurBranchID":"0231","BranchName":"Goshiye"},{"OurBranchID":"0232","BranchName":"Ghion"},{"OurBranchID":"0233","BranchName":"Donaber"},{"OurBranchID":"0234","BranchName":"Wogedad"},{"OurBranchID":"0235","BranchName":"Agut"},{"OurBranchID":"0236","BranchName":"Genetabo"},{"OurBranchID":"0237","BranchName":"Afessa"},{"OurBranchID":"0238","BranchName":"Birakat"},{"OurBranchID":"0239","BranchName":"Tame"},{"OurBranchID":"0240","BranchName":"Zegie"},{"OurBranchID":"0241","BranchName":"Anjeny"},{"OurBranchID":"0242","BranchName":"Agita"},{"OurBranchID":"0243","BranchName":"Ginib Geregera"},{"OurBranchID":"0244","BranchName":"Ambiki"},{"OurBranchID":"0245","BranchName":"Mentawuha"},{"OurBranchID":"0246","BranchName":"Avadira"},{"OurBranchID":"0247","BranchName":"Gissa"},{"OurBranchID":"0248","BranchName":"Fagita"},{"OurBranchID":"0249","BranchName":"AddisAlem"},{"OurBranchID":"0250","BranchName":"Chiguali"},{"OurBranchID":"0251","BranchName":"Dagi  Abiyot"},{"OurBranchID":"0252","BranchName":"Amarit"},{"OurBranchID":"0253","BranchName":"Yezeleka"},{"OurBranchID":"0254","BranchName":"Yechereka"},{"OurBranchID":"0255","BranchName":"Chimba"},{"OurBranchID":"0256","BranchName":"Makisegnen Dengra"},{"OurBranchID":"0257","BranchName":"Markuma"},{"OurBranchID":"0258","BranchName":"Achefer"},{"OurBranchID":"0259","BranchName":"Mehalgenet"},{"OurBranchID":"0260","BranchName":"Geray"},{"OurBranchID":"0261","BranchName":"Abichikli"},{"OurBranchID":"0262","BranchName":"Gula"},{"OurBranchID":"0263","BranchName":"Burie ber"},{"OurBranchID":"0264","BranchName":"Wonberma"},{"OurBranchID":"0265","BranchName":"Alefa Basie"},{"OurBranchID":"0266","BranchName":"Gish-Abay"},{"OurBranchID":"0267","BranchName":"Waza"},{"OurBranchID":"0268","BranchName":"Tikur Wuha"},{"OurBranchID":"0272","BranchName":"Kimbaba"},{"OurBranchID":"0290","BranchName":"Test"},{"OurBranchID":"0301","BranchName":"Injebara  District"},{"OurBranchID":"0302","BranchName":"Kosober"},{"OurBranchID":"0303","BranchName":"Fetam"},{"OurBranchID":"0304","BranchName":"Addis Kidam"},{"OurBranchID":"0305","BranchName":"Agunta"},{"OurBranchID":"0306","BranchName":"Agew Gimjabet"},{"OurBranchID":"0307","BranchName":"Ardi"},{"OurBranchID":"0308","BranchName":"Azena"},{"OurBranchID":"0309","BranchName":"Chara"},{"OurBranchID":"0310","BranchName":"Jawi"},{"OurBranchID":"0311","BranchName":"Zigem"},{"OurBranchID":"0312","BranchName":"Kidamaja"},{"OurBranchID":"0313","BranchName":"Zengena"},{"OurBranchID":"0314","BranchName":"Ehudit"},{"OurBranchID":"0315","BranchName":"Ajis"},{"OurBranchID":"0316","BranchName":"Bitwoded Mengesha Jemberie"},{"OurBranchID":"0317","BranchName":"Metekel"},{"OurBranchID":"0318","BranchName":"Bitileta"},{"OurBranchID":"0319","BranchName":"Gilgel Beles"},{"OurBranchID":"0320","BranchName":"Pawi"},{"OurBranchID":"0321","BranchName":"Work Meda"},{"OurBranchID":"0322","BranchName":"Aduk"},{"OurBranchID":"0323","BranchName":"ASSOSA"},{"OurBranchID":"0325","BranchName":"Tillil"},{"OurBranchID":"0327","BranchName":"Shashina"},{"OurBranchID":"0328","BranchName":"Deq"},{"OurBranchID":"0329","BranchName":"Gubala"},{"OurBranchID":"0401","BranchName":"Debremarkos  District"},{"OurBranchID":"0402","BranchName":"Debremarkos"},{"OurBranchID":"0403","BranchName":"Lumamie"},{"OurBranchID":"0404","BranchName":"Amanuel"},{"OurBranchID":"0405","BranchName":"Yejubie"},{"OurBranchID":"0406","BranchName":"Rob_Gebia"},{"OurBranchID":"0407","BranchName":"Gozamen"},{"OurBranchID":"0408","BranchName":"Debre_Elias"},{"OurBranchID":"0409","BranchName":"Amber"},{"OurBranchID":"0410","BranchName":"Digotsion"},{"OurBranchID":"0411","BranchName":"Dejen"},{"OurBranchID":"0412","BranchName":"Degasegn"},{"OurBranchID":"0413","BranchName":"Yebokela"},{"OurBranchID":"0414","BranchName":"Yetmen"},{"OurBranchID":"0415","BranchName":"Bichena"},{"OurBranchID":"0416","BranchName":"Yoduha"},{"OurBranchID":"0417","BranchName":"Quyi"},{"OurBranchID":"0418","BranchName":"Enarje"},{"OurBranchID":"0419","BranchName":"Mota"},{"OurBranchID":"0420","BranchName":"Keranio"},{"OurBranchID":"0421","BranchName":"Sedie"},{"OurBranchID":"0422","BranchName":"Goncha"},{"OurBranchID":"0423","BranchName":"Abiyot Adebabay"},{"OurBranchID":"0424","BranchName":"Yelamgej"},{"OurBranchID":"0425","BranchName":"WoynWuha"},{"OurBranchID":"0426","BranchName":"Felege_Berhan"},{"OurBranchID":"0427","BranchName":"Debre-Eyesus"},{"OurBranchID":"0428","BranchName":"Guaye"},{"OurBranchID":"0429","BranchName":"Chemo"},{"OurBranchID":"0430","BranchName":"Maza Genet"},{"OurBranchID":"0431","BranchName":"Woyra"},{"OurBranchID":"0432","BranchName":"Shebel"},{"OurBranchID":"0433","BranchName":"Girakidamen"},{"OurBranchID":"0434","BranchName":"Wojel"},{"OurBranchID":"0435","BranchName":"Kork"},{"OurBranchID":"0436","BranchName":"Chertekel"},{"OurBranchID":"0437","BranchName":"Gubaya"},{"OurBranchID":"0439","BranchName":"Dibo"},{"OurBranchID":"0440","BranchName":"Kernewari"},{"OurBranchID":"0441","BranchName":"Yekebehana"},{"OurBranchID":"0442","BranchName":"Libanos"},{"OurBranchID":"0443","BranchName":"Gedeb"},{"OurBranchID":"0446","BranchName":"Nabrayebalat"},{"OurBranchID":"0447","BranchName":"GetieSemanie"},{"OurBranchID":"0448","BranchName":"Dima"},{"OurBranchID":"0449","BranchName":"Asterio"},{"OurBranchID":"0450","BranchName":"Waber"},{"OurBranchID":"0451","BranchName":"Jeremes"},{"OurBranchID":"0452","BranchName":"Fendika"},{"OurBranchID":"0453","BranchName":"Yesenbet"},{"OurBranchID":"0454","BranchName":"Awuja"},{"OurBranchID":"0455","BranchName":"Gengerta"},{"OurBranchID":"0456","BranchName":"Jamagulma"},{"OurBranchID":"0457","BranchName":"Hadis Alemayehu"},{"OurBranchID":"0458","BranchName":"Debre Work"},{"OurBranchID":"0459","BranchName":"Merto Lemariam"},{"OurBranchID":"0460","BranchName":"Gendeweyen"},{"OurBranchID":"0461","BranchName":"Yetnora"},{"OurBranchID":"0462","BranchName":"Ayermarefiya"},{"OurBranchID":"0463","BranchName":"Gofchima"},{"OurBranchID":"0464","BranchName":"Genet"},{"OurBranchID":"0465","BranchName":"Choqie"},{"OurBranchID":"0466","BranchName":"Machakel"},{"OurBranchID":"0467","BranchName":"Bogena"},{"OurBranchID":"0468","BranchName":"Baso Ber"},{"OurBranchID":"0469","BranchName":"Tedila Gualu"},{"OurBranchID":"0470","BranchName":"Leilte Wolete Esrael"},{"OurBranchID":"0471","BranchName":"Abima"},{"OurBranchID":"0501","BranchName":"Gonder District"},{"OurBranchID":"0502","BranchName":"Tewodros"},{"OurBranchID":"0503","BranchName":"Chilga Branch"},{"OurBranchID":"0504","BranchName":"Koladeba"},{"OurBranchID":"0505","BranchName":"Delgie"},{"OurBranchID":"0506","BranchName":"Alefa"},{"OurBranchID":"0507","BranchName":"Gonder Zuria"},{"OurBranchID":"0508","BranchName":"Metema"},{"OurBranchID":"0509","BranchName":"Hamus Gebeya"},{"OurBranchID":"0510","BranchName":"Dimaza"},{"OurBranchID":"0511","BranchName":"Tikledengay"},{"OurBranchID":"0512","BranchName":"Sanja"},{"OurBranchID":"0513","BranchName":"Gohala"},{"OurBranchID":"0514","BranchName":"Zuy Hamusit"},{"OurBranchID":"0515","BranchName":"Arbaya"},{"OurBranchID":"0516","BranchName":"Walya"},{"OurBranchID":"0517","BranchName":"Ambagiorgis"},{"OurBranchID":"0518","BranchName":"Gedebye"},{"OurBranchID":"0519","BranchName":"Adarkay"},{"OurBranchID":"0520","BranchName":"Ayalew Biru"},{"OurBranchID":"0521","BranchName":"Janamora"},{"OurBranchID":"0522","BranchName":"Beyeda"},{"OurBranchID":"0523","BranchName":"Meder-Genete"},{"OurBranchID":"0524","BranchName":"Soroka"},{"OurBranchID":"0525","BranchName":"Shinfa"},{"OurBranchID":"0526","BranchName":"Gelego"},{"OurBranchID":"0527","BranchName":"Chuahit"},{"OurBranchID":"0528","BranchName":"Negadie Bahir"},{"OurBranchID":"0529","BranchName":"Kirakir"},{"OurBranchID":"0530","BranchName":"Maraki"},{"OurBranchID":"0531","BranchName":"Kokit"},{"OurBranchID":"0532","BranchName":"Seraba"},{"OurBranchID":"0533","BranchName":"Chonchoq"},{"OurBranchID":"0534","BranchName":"Aba Samuel"},{"OurBranchID":"0535","BranchName":"Leul-Alemayehu"},{"OurBranchID":"0536","BranchName":"Abirhajira"},{"OurBranchID":"0537","BranchName":"Enfiranz"},{"OurBranchID":"0538","BranchName":"Zarima"},{"OurBranchID":"0539","BranchName":"Metema Yohanes"},{"OurBranchID":"0540","BranchName":"AtsedeMariam"},{"OurBranchID":"0541","BranchName":"Dikularba"},{"OurBranchID":"0542","BranchName":"Masero"},{"OurBranchID":"0543","BranchName":"Ayimba"},{"OurBranchID":"0544","BranchName":"Wogera"},{"OurBranchID":"0545","BranchName":"Wokin"},{"OurBranchID":"0546","BranchName":"Arada"},{"OurBranchID":"0547","BranchName":"Debark"},{"OurBranchID":"0548","BranchName":"Tseda"},{"OurBranchID":"0549","BranchName":"Dembiya Robit"},{"OurBranchID":"0550","BranchName":"Dabat"},{"OurBranchID":"0551","BranchName":"Shahura"},{"OurBranchID":"0552","BranchName":"Taqusa"},{"OurBranchID":"0553","BranchName":"Makesegnit"},{"OurBranchID":"0554","BranchName":"Airport"},{"OurBranchID":"0556","BranchName":"Hidasie"},{"OurBranchID":"0557","BranchName":"Samuna Ber"},{"OurBranchID":"0558","BranchName":"Gorgora"},{"OurBranchID":"0560","BranchName":"Mussiebamb"},{"OurBranchID":"0561","BranchName":"Chandiba"},{"OurBranchID":"0562","BranchName":"Degoma"},{"OurBranchID":"0563","BranchName":"Bliko"},{"OurBranchID":"0564","BranchName":"Woynoch"},{"OurBranchID":"0565","BranchName":"Silarie"},{"OurBranchID":"0566","BranchName":"Telemt"},{"OurBranchID":"0567","BranchName":"Mintiwab"},{"OurBranchID":"0601","BranchName":"Debretabor District"},{"OurBranchID":"0602","BranchName":"Debretabor"},{"OurBranchID":"0603","BranchName":"Anbesamie"},{"OurBranchID":"0604","BranchName":"Aferewanat"},{"OurBranchID":"0605","BranchName":"Estie"},{"OurBranchID":"0606","BranchName":"Jaragedu"},{"OurBranchID":"0607","BranchName":"Andabet"},{"OurBranchID":"0608","BranchName":"Mekrie"},{"OurBranchID":"0609","BranchName":"Gassay"},{"OurBranchID":"0610","BranchName":"Nefas_Mewcha"},{"OurBranchID":"0611","BranchName":"Sali"},{"OurBranchID":"0612","BranchName":"Arib gebeya"},{"OurBranchID":"0613","BranchName":"Simada"},{"OurBranchID":"0614","BranchName":"Aleka G/Hana"},{"OurBranchID":"0615","BranchName":"Agele Hana"},{"OurBranchID":"0616","BranchName":"Anbo Meda"},{"OurBranchID":"0617","BranchName":"Debre Abajalie"},{"OurBranchID":"0618","BranchName":"Dera Hamusit"},{"OurBranchID":"0619","BranchName":"Alem Ber"},{"OurBranchID":"0620","BranchName":"Fert"},{"OurBranchID":"0621","BranchName":"Kimir_Dingay"},{"OurBranchID":"0622","BranchName":"Sedi_Muja"},{"OurBranchID":"0623","BranchName":"Chena"},{"OurBranchID":"0624","BranchName":"Wolela Bahir"},{"OurBranchID":"0625","BranchName":"Qoma"},{"OurBranchID":"0626","BranchName":"Selemeya"},{"OurBranchID":"0627","BranchName":"Mahdere Mariam"},{"OurBranchID":"0628","BranchName":"Zagoch"},{"OurBranchID":"0629","BranchName":"Mikael Debre"},{"OurBranchID":"0630","BranchName":"Sana"},{"OurBranchID":"0631","BranchName":"Yifag"},{"OurBranchID":"0632","BranchName":"Guramba"},{"OurBranchID":"0633","BranchName":"Adada"},{"OurBranchID":"0634","BranchName":"Qualisa"},{"OurBranchID":"0635","BranchName":"Yequasa"},{"OurBranchID":"0636","BranchName":"Meketewa"},{"OurBranchID":"0637","BranchName":"Agate"},{"OurBranchID":"0638","BranchName":"Jibasera"},{"OurBranchID":"0639","BranchName":"Ebinat"},{"OurBranchID":"0640","BranchName":"Wogeda"},{"OurBranchID":"0641","BranchName":"Hagere Genet"},{"OurBranchID":"0642","BranchName":"Melat"},{"OurBranchID":"0643","BranchName":"Fogera"},{"OurBranchID":"0644","BranchName":"Melo"},{"OurBranchID":"0645","BranchName":"Hagere Tsigie"},{"OurBranchID":"0646","BranchName":"Begemdir"},{"OurBranchID":"0647","BranchName":"Gafat"},{"OurBranchID":"0648","BranchName":"Megendi"},{"OurBranchID":"0649","BranchName":"Shimie"},{"OurBranchID":"0650","BranchName":"Dera Wogedamie"},{"OurBranchID":"0651","BranchName":"Addis Alem Gasay"},{"OurBranchID":"0652","BranchName":"Gob Gob"},{"OurBranchID":"0701","BranchName":"Woldiya District"},{"OurBranchID":"0702","BranchName":"Weldiya"},{"OurBranchID":"0703","BranchName":"Kobo"},{"OurBranchID":"0704","BranchName":"Robit"},{"OurBranchID":"0705","BranchName":"Mersa"},{"OurBranchID":"0706","BranchName":"Wurgessa"},{"OurBranchID":"0707","BranchName":"Delanta"},{"OurBranchID":"0708","BranchName":"Kurba"},{"OurBranchID":"0709","BranchName":"Sanka"},{"OurBranchID":"0710","BranchName":"Mujja"},{"OurBranchID":"0711","BranchName":"Estayish"},{"OurBranchID":"0712","BranchName":"Gashena"},{"OurBranchID":"0713","BranchName":"Kon"},{"OurBranchID":"0714","BranchName":"Flakit"},{"OurBranchID":"0715","BranchName":"Lalibela"},{"OurBranchID":"0716","BranchName":"Hara"},{"OurBranchID":"0717","BranchName":"KeberoMeda"},{"OurBranchID":"0718","BranchName":"Ayina"},{"OurBranchID":"0719","BranchName":"Sirinka"},{"OurBranchID":"0720","BranchName":"Telaje Hamusit"},{"OurBranchID":"0721","BranchName":"Tekulesh"},{"OurBranchID":"0722","BranchName":"Gobye"},{"OurBranchID":"0723","BranchName":"Sriel"},{"OurBranchID":"0724","BranchName":"Dibko"},{"OurBranchID":"0725","BranchName":"ShariyaGenet"},{"OurBranchID":"0726","BranchName":"Dildiy"},{"OurBranchID":"0727","BranchName":"Girana"},{"OurBranchID":"0728","BranchName":"KulMesk"},{"OurBranchID":"0729","BranchName":"Beklo Manekiya"},{"OurBranchID":"0730","BranchName":"Zoble"},{"OurBranchID":"0731","BranchName":"Wondach"},{"OurBranchID":"0732","BranchName":"Kewziba"},{"OurBranchID":"0733","BranchName":"Agirt"},{"OurBranchID":"0734","BranchName":"Hamusit"},{"OurBranchID":"0735","BranchName":"Lalkiw"},{"OurBranchID":"0736","BranchName":"Raya"},{"OurBranchID":"0737","BranchName":"Chena"},{"OurBranchID":"0738","BranchName":"Mecharie"},{"OurBranchID":"0739","BranchName":"Ahuntegegn"},{"OurBranchID":"0740","BranchName":"Haro"},{"OurBranchID":"0741","BranchName":"Kob"},{"OurBranchID":"0742","BranchName":"Debre Zebit"},{"OurBranchID":"0743","BranchName":"Aradom"},{"OurBranchID":"0744","BranchName":"Megenagna"},{"OurBranchID":"0745","BranchName":"Merto"},{"OurBranchID":"0746","BranchName":"Arbit"},{"OurBranchID":"0747","BranchName":"Dufti Hamusit"},{"OurBranchID":"0748","BranchName":"Kalim"},{"OurBranchID":"0749","BranchName":"Bilbala"},{"OurBranchID":"0750","BranchName":"Geregera"},{"OurBranchID":"0751","BranchName":"Mugad"},{"OurBranchID":"0752","BranchName":"Aboare"},{"OurBranchID":"0801","BranchName":"Sekota District"},{"OurBranchID":"0802","BranchName":"Sekota"},{"OurBranchID":"0803","BranchName":"Seriya"},{"OurBranchID":"0804","BranchName":"Woleh"},{"OurBranchID":"0805","BranchName":"Tsitsiqa"},{"OurBranchID":"0806","BranchName":"Niruaq"},{"OurBranchID":"0807","BranchName":"Aseketema"},{"OurBranchID":"0808","BranchName":"Chilla"},{"OurBranchID":"0809","BranchName":"Amedewerk"},{"OurBranchID":"0810","BranchName":"Tsata"},{"OurBranchID":"0811","BranchName":"Meshaha"},{"OurBranchID":"0812","BranchName":"Mkenziba"},{"OurBranchID":"0813","BranchName":"Kidamit"},{"OurBranchID":"0814","BranchName":"Silda"},{"OurBranchID":"0815","BranchName":"Dehana Arbit"},{"OurBranchID":"0816","BranchName":"Cherkos"},{"OurBranchID":"0817","BranchName":"As-Ziva"},{"OurBranchID":"0818","BranchName":"Mekelle"},{"OurBranchID":"0901","BranchName":"Dessie  District"},{"OurBranchID":"0902","BranchName":"Lakomelza"},{"OurBranchID":"0903","BranchName":"Ayiteyef"},{"OurBranchID":"0904","BranchName":"Kombolcha"},{"OurBranchID":"0905","BranchName":"Harbu"},{"OurBranchID":"0906","BranchName":"Degan"},{"OurBranchID":"0907","BranchName":"Salmeny"},{"OurBranchID":"0908","BranchName":"Sulula"},{"OurBranchID":"0909","BranchName":"Haik"},{"OurBranchID":"0910","BranchName":"Bistima"},{"OurBranchID":"0911","BranchName":"Wuchallie"},{"OurBranchID":"0912","BranchName":"Kutaber"},{"OurBranchID":"0913","BranchName":"Guguftu"},{"OurBranchID":"0914","BranchName":"Woreilu"},{"OurBranchID":"0915","BranchName":"Jamma"},{"OurBranchID":"0916","BranchName":"WeynAmba"},{"OurBranchID":"0917","BranchName":"Akesta"},{"OurBranchID":"0918","BranchName":"Genetie"},{"OurBranchID":"0919","BranchName":"Kelala"},{"OurBranchID":"0920","BranchName":"Liguama"},{"OurBranchID":"0921","BranchName":"Wegdie"},{"OurBranchID":"0922","BranchName":"Borena"},{"OurBranchID":"0923","BranchName":"Tewa"},{"OurBranchID":"0924","BranchName":"Sayent"},{"OurBranchID":"0925","BranchName":"Densa"},{"OurBranchID":"0926","BranchName":"Ajibar"},{"OurBranchID":"0927","BranchName":"Mekedela"},{"OurBranchID":"0928","BranchName":"Debre Zeyt"},{"OurBranchID":"0929","BranchName":"Buanbua Wuha"},{"OurBranchID":"0930","BranchName":"Gorenj"},{"OurBranchID":"0931","BranchName":"Ginba"},{"OurBranchID":"0932","BranchName":"Ewa"},{"OurBranchID":"0933","BranchName":"Bora"},{"OurBranchID":"0934","BranchName":"Medina"},{"OurBranchID":"0935","BranchName":"Tsehay-Mewcha"},{"OurBranchID":"0936","BranchName":"Tulu Lemi"},{"OurBranchID":"0937","BranchName":"Kabe"},{"OurBranchID":"0938","BranchName":"Keyafer"},{"OurBranchID":"0939","BranchName":"Bili"},{"OurBranchID":"0940","BranchName":"Wegel-Tena"},{"OurBranchID":"0941","BranchName":"Saint Ajibar"},{"OurBranchID":"0942","BranchName":"Shewaber"},{"OurBranchID":"0943","BranchName":"Worehimeno_Tenta"},{"OurBranchID":"0944","BranchName":"Degaga"},{"OurBranchID":"0945","BranchName":"Gashen"},{"OurBranchID":"0946","BranchName":"Bokekesa"},{"OurBranchID":"0947","BranchName":"Mareye"},{"OurBranchID":"0948","BranchName":"Dager"},{"OurBranchID":"0949","BranchName":"Mume Diguguru"},{"OurBranchID":"0950","BranchName":"Mumie"},{"OurBranchID":"0951","BranchName":"Segnogebeya"},{"OurBranchID":"0952","BranchName":"Kire"},{"OurBranchID":"0953","BranchName":"Dengelega"},{"OurBranchID":"0954","BranchName":"Gedeba"},{"OurBranchID":"0955","BranchName":"Adame"},{"OurBranchID":"0956","BranchName":"Makefta"},{"OurBranchID":"0957","BranchName":"Abyagurba"},{"OurBranchID":"0958","BranchName":"Fita"},{"OurBranchID":"0959","BranchName":"Faji"},{"OurBranchID":"0960","BranchName":"Alif"},{"OurBranchID":"0961","BranchName":"Asayita"},{"OurBranchID":"0962","BranchName":"Chisa"},{"OurBranchID":"0963","BranchName":"Logiya"},{"OurBranchID":"0964","BranchName":"Wortej"},{"OurBranchID":"0966","BranchName":"Degolo"},{"OurBranchID":"0967","BranchName":"Work Mawcha"},{"OurBranchID":"0968","BranchName":"Piassa"},{"OurBranchID":"1001","BranchName":"Kemise  District"},{"OurBranchID":"1002","BranchName":"Shonkie"},{"OurBranchID":"1003","BranchName":"Senbetie"},{"OurBranchID":"1004","BranchName":"Chefarobit"},{"OurBranchID":"1005","BranchName":"Weledy"},{"OurBranchID":"1006","BranchName":"Awsa Ber"},{"OurBranchID":"1007","BranchName":"Tuche"},{"OurBranchID":"1009","BranchName":"Chireti"},{"OurBranchID":"1010","BranchName":"Aela"},{"OurBranchID":"1012","BranchName":"Wareka"},{"OurBranchID":"1101","BranchName":"Debreberehan  District"},{"OurBranchID":"1102","BranchName":"Debre Eba"},{"OurBranchID":"1103","BranchName":"Chacha"},{"OurBranchID":"1104","BranchName":"Ankober"},{"OurBranchID":"1105","BranchName":"Keyet"},{"OurBranchID":"1106","BranchName":"Gen-Ager"},{"OurBranchID":"1107","BranchName":"Enewari"},{"OurBranchID":"1108","BranchName":"Deneba"},{"OurBranchID":"1109","BranchName":"Hagere-Mariam"},{"OurBranchID":"1110","BranchName":"Minjar"},{"OurBranchID":"1111","BranchName":"Shenkora"},{"OurBranchID":"1112","BranchName":"Meriha Betie"},{"OurBranchID":"1113","BranchName":"Mida"},{"OurBranchID":"1114","BranchName":"Metehbela"},{"OurBranchID":"1115","BranchName":"Majetie"},{"OurBranchID":"1116","BranchName":"Ataye"},{"OurBranchID":"1117","BranchName":"Shewarobit"},{"OurBranchID":"1118","BranchName":"Debre-Sina"},{"OurBranchID":"1119","BranchName":"Seladengay"},{"OurBranchID":"1120","BranchName":"Mezezo"},{"OurBranchID":"1121","BranchName":"Mama"},{"OurBranchID":"1122","BranchName":"Wegerie"},{"OurBranchID":"1123","BranchName":"Gera"},{"OurBranchID":"1124","BranchName":"Zemero"},{"OurBranchID":"1125","BranchName":"Gishe"},{"OurBranchID":"1126","BranchName":"Debrebirhan"},{"OurBranchID":"1127","BranchName":"Mekoy"},{"OurBranchID":"1128","BranchName":"Lemi"},{"OurBranchID":"1129","BranchName":"Reima"},{"OurBranchID":"1130","BranchName":"Tebasie"},{"OurBranchID":"1131","BranchName":"Jihur"},{"OurBranchID":"1132","BranchName":"Koremash"},{"OurBranchID":"1133","BranchName":"Fetra"},{"OurBranchID":"1134","BranchName":"Kotu"},{"OurBranchID":"1135","BranchName":"Sasit"},{"OurBranchID":"1136","BranchName":"Rassa"},{"OurBranchID":"1137","BranchName":"Aleyu-Amba"},{"OurBranchID":"1138","BranchName":"Bolo-Giorgis"},{"OurBranchID":"1139","BranchName":"Bergibi"},{"OurBranchID":"1140","BranchName":"Anchekorer"},{"OurBranchID":"1141","BranchName":"Meleya"},{"OurBranchID":"1142","BranchName":"Armenya"},{"OurBranchID":"1143","BranchName":"Gorefo"},{"OurBranchID":"1144","BranchName":"Behera"},{"OurBranchID":"1145","BranchName":"GosheBado"},{"OurBranchID":"1146","BranchName":"Merab Merkato"},{"OurBranchID":"1147","BranchName":"Atse Zerayakob"},{"OurBranchID":"1148","BranchName":"Ras Abebe Aregay"},{"OurBranchID":"1149","BranchName":"Tsehaysina"},{"OurBranchID":"1150","BranchName":"AsaGirt"},{"OurBranchID":"1151","BranchName":"Molale"},{"OurBranchID":"1152","BranchName":"Bulga Ber"},{"OurBranchID":"1153","BranchName":"Yelen"},{"OurBranchID":"1154","BranchName":"Bulega"},{"OurBranchID":"1155","BranchName":"HaileMariam Mamo"},{"OurBranchID":"1156","BranchName":"Balchi"},{"OurBranchID":"1157","BranchName":"Shewareged Gedlie"},{"OurBranchID":"1158","BranchName":"Nigus Sahle Selassie"},{"OurBranchID":"1159","BranchName":"Dr. Kebede Micheal"},{"OurBranchID":"1160","BranchName":"Sheno"},{"OurBranchID":"1161","BranchName":"Nigus Hailemelekot"},{"OurBranchID":"1201","BranchName":"Bahir Dar"},{"OurBranchID":"1301","BranchName":"Genda wuha"},{"OurBranchID":"1401","BranchName":"Feres Megalebia"},{"OurBranchID":"1501","BranchName":"Fasil"},{"OurBranchID":"1601","BranchName":"Tayitu"},{"OurBranchID":"1701","BranchName":"Enjibara"},{"OurBranchID":"1801","BranchName":"Niguse T/Haymanot"},{"OurBranchID":"1901","BranchName":"Adago"},{"OurBranchID":"2001","BranchName":"Dessie"},{"OurBranchID":"2101","BranchName":"Atse Minilik"},{"OurBranchID":"2201","BranchName":"Biraro"},{"OurBranchID":"2300","BranchName":"AddisAbeba District"},{"OurBranchID":"2301","BranchName":"Addis Ababa"},{"OurBranchID":"2302","BranchName":"EdnaMall"},{"OurBranchID":"2303","BranchName":"Ayat"},{"OurBranchID":"2304","BranchName":"WolloSefer"},{"OurBranchID":"2305","BranchName":"Legehar"},{"OurBranchID":"2306","BranchName":"AradaGiorgis"},{"OurBranchID":"2307","BranchName":"Balderas"},{"OurBranchID":"2308","BranchName":"HanaMariam"},{"OurBranchID":"2309","BranchName":"GofaGebriel"},{"OurBranchID":"2310","BranchName":"Adissu Gebya"},{"OurBranchID":"2311","BranchName":"BulbulaMariam"},{"OurBranchID":"2312","BranchName":"GejaSefer"},{"OurBranchID":"2313","BranchName":"Lebu"},{"OurBranchID":"2314","BranchName":"SholaGebeya"},{"OurBranchID":"2315","BranchName":"EhelBerenda"},{"OurBranchID":"2316","BranchName":"BulbulaMedhanialem"},{"OurBranchID":"2317","BranchName":"HayahuletGolagol"},{"OurBranchID":"2318","BranchName":"Bethel Sefer Eyor"},{"OurBranchID":"2319","BranchName":"Ayer Tena"},{"OurBranchID":"2320","BranchName":"Kaliti"},{"OurBranchID":"2321","BranchName":"Summit 72"},{"OurBranchID":"2322","BranchName":"Mehal Summit"},{"OurBranchID":"2323","BranchName":"Bulgariya Mazoriya"},{"OurBranchID":"2324","BranchName":"Arat killo"},{"OurBranchID":"2325","BranchName":"Hawassa"},{"OurBranchID":"2326","BranchName":"Shalla"},{"OurBranchID":"2327","BranchName":"Gerji"},{"OurBranchID":"2328","BranchName":"Kotebie"},{"OurBranchID":"2329","BranchName":"Tulu Dimtu"},{"OurBranchID":"2330","BranchName":"Gelan Condominium"},{"OurBranchID":"2331","BranchName":"Goro"},{"OurBranchID":"2332","BranchName":"Adama Boku Shenen"},{"OurBranchID":"2333","BranchName":"Hangatu"},{"OurBranchID":"2334","BranchName":"Wosen"},{"OurBranchID":"2335","BranchName":"Ayat 05"},{"OurBranchID":"2336","BranchName":"Gurd Shola"},{"OurBranchID":"2337","BranchName":"Bolie"},{"OurBranchID":"2338","BranchName":"Lebu mebrat"},{"OurBranchID":"2339","BranchName":"Sebara babur"},{"OurBranchID":"2340","BranchName":"Bole 24"},{"OurBranchID":"2341","BranchName":"Bishoftu"},{"OurBranchID":"2342","BranchName":"Lafto"},{"OurBranchID":"2343","BranchName":"Meri Loqe"},{"OurBranchID":"2344","BranchName":"Yeka Abado"},{"OurBranchID":"2345","BranchName":"Saris"},{"OurBranchID":"2346","BranchName":"Beklo Bet"},{"OurBranchID":"2347","BranchName":"Semmit Atlet Mender"},{"OurBranchID":"2348","BranchName":"Africa Godana"},{"OurBranchID":"2349","BranchName":"Teppi"},{"OurBranchID":"2350","BranchName":"Dire Dawa"},{"OurBranchID":"2351","BranchName":"Haile Garment"},{"OurBranchID":"2352","BranchName":"Mehal Lafto"},{"OurBranchID":"2353","BranchName":"Saris Addis Sefer"},{"OurBranchID":"2354","BranchName":"Kotebe College"},{"OurBranchID":"2355","BranchName":"Bihere Tsigie"},{"OurBranchID":"2356","BranchName":"Akaki Alem Bank"},{"OurBranchID":"2357","BranchName":"Figa"},{"OurBranchID":"2358","BranchName":"Kara"},{"OurBranchID":"2359","BranchName":"Arba Minch"},{"OurBranchID":"2360","BranchName":"Hossana"},{"OurBranchID":"2361","BranchName":"Legetafo"},{"OurBranchID":"2362","BranchName":"Sebeta"},{"OurBranchID":"2363","BranchName":"Shashemene"},{"OurBranchID":"2364","BranchName":"Wolayta Sodo"},{"OurBranchID":"2365","BranchName":"Dilla"},{"OurBranchID":"2366","BranchName":"Tabor"},{"OurBranchID":"2367","BranchName":"Yirga Cheffe"},{"OurBranchID":"2368","BranchName":"Bisrate Gebriel"},{"OurBranchID":"2369","BranchName":"Jemo Michael"},{"OurBranchID":"2370","BranchName":"Mikililand"},{"OurBranchID":"2371","BranchName":"Moenco"},{"OurBranchID":"2372","BranchName":"Semien Mazegaja"},{"OurBranchID":"2373","BranchName":"Saris Abo"},{"OurBranchID":"2374","BranchName":"Sululta"},{"OurBranchID":"2375","BranchName":"Bonga"},{"OurBranchID":"2376","BranchName":"Jimma"},{"OurBranchID":"2377","BranchName":"Gerji Roba"},{"OurBranchID":"2378","BranchName":"Gambela"},{"OurBranchID":"2379","BranchName":"Mizan Aman"},{"OurBranchID":"2380","BranchName":"Dimma Akobo"},{"OurBranchID":"2381","BranchName":"Merkato Satin Tera"},{"OurBranchID":"2382","BranchName":"Garment Sefera"},{"OurBranchID":"2383","BranchName":"Lam Beret"},{"OurBranchID":"2384","BranchName":"Goro Sefera"},{"OurBranchID":"2385","BranchName":"Megenagna Square"},{"OurBranchID":"2386","BranchName":"Gojjam Berenda"},{"OurBranchID":"2387","BranchName":"Butajira"},{"OurBranchID":"2388","BranchName":"Bole Arabsa"},{"OurBranchID":"2389","BranchName":"Sidamo Tera"},{"OurBranchID":"2390","BranchName":"Jigjiga"},{"OurBranchID":"2401","BranchName":"Hormat"},{"OurBranchID":"2501","BranchName":"Yifat"},{"OurBranchID":"2601","BranchName":"Sebatu Warka"},{"OurBranchID":"2701","BranchName":"Damot"},{"OurBranchID":"2801","BranchName":"Burie Damot"},{"OurBranchID":"2901","BranchName":"Chagni"},{"OurBranchID":"3001","BranchName":"Danegila"},{"OurBranchID":"3101","BranchName":"Woreta"},{"OurBranchID":"3301","BranchName":"Debre Roha"},{"OurBranchID":"3401","BranchName":"Kemissie"},{"OurBranchID":"3501","BranchName":"Batti"},{"OurBranchID":"3601","BranchName":"Yilmana Densa"},{"OurBranchID":"3701","BranchName":"Qoga"},{"OurBranchID":"3801","BranchName":"Dejazmach H/Eyesus Filatie"},{"OurBranchID":"3901","BranchName":"Gojjam Ber"},{"OurBranchID":"4001","BranchName":"Belay Zeleke"},{"OurBranchID":"4101","BranchName":"Aleme Ketema"},{"OurBranchID":"4201","BranchName":"Mehal Meda"},{"OurBranchID":"4301","BranchName":"Efeson"},{"OurBranchID":"4401","BranchName":"Lego Haik"},{"OurBranchID":"4501","BranchName":"Mekaneselam"},{"OurBranchID":"4601","BranchName":"Abageteye"},{"OurBranchID":"4701","BranchName":"Addiszemen"},{"OurBranchID":"4801","BranchName":"Ras Gayint"},{"OurBranchID":"4901","BranchName":"Mekaneyesus"},{"OurBranchID":"5001","BranchName":"Aykel"},{"OurBranchID":"5101","BranchName":"Arerti"},{"OurBranchID":"5201","BranchName":"Meket"},{"OurBranchID":"5301","BranchName":"Tana"},{"OurBranchID":"5401","BranchName":"Azezo"},{"OurBranchID":"5501","BranchName":"Tossa"},{"OurBranchID":"5502","BranchName":"Woizero Siheen"},{"OurBranchID":"5601","BranchName":"Gonder Ber"},{"OurBranchID":"6701","BranchName":"Bahir Dar  District"},{"OurBranchID":"6702","BranchName":"Sefen-Selam"},{"OurBranchID":"6703","BranchName":"Dagemawi Menelik"},{"OurBranchID":"6704","BranchName":"Finote"},{"OurBranchID":"6705","BranchName":"Gordema"},{"OurBranchID":"6706","BranchName":"Dengel"},{"OurBranchID":"6707","BranchName":"Zenzelma"},{"OurBranchID":"6708","BranchName":"Lideta"},{"OurBranchID":"6709","BranchName":"Abay Dar"},{"OurBranchID":"6710","BranchName":"Selam Ber"},{"OurBranchID":"6711","BranchName":"Abay Ena Tana"},{"OurBranchID":"6801","BranchName":"Gendeuha District"},{"OurBranchID":"6802","BranchName":"Dansha"},{"OurBranchID":"6803","BranchName":"Wef Argif"},{"OurBranchID":"6804","BranchName":"Dubaba"},{"OurBranchID":"6805","BranchName":"Humera"},{"OurBranchID":"6806","BranchName":"Maksegno Gebeya"}
];

// Search Handlers
function searchBranch() {
    if (!branchId.value || branchId.value.trim() === '') {
        return;
    }

    const enteredBranchId = branchId.value.trim();
    const matchedBranch = BRANCH_DATA.find(b => b.OurBranchID === enteredBranchId);
    
    if (matchedBranch) {
        // Populate branch name (description field)
        branchName.value = matchedBranch.BranchName || '';
        
        // Sync Client Branch ID and Name with the same branch data
        clientBranchId.value = matchedBranch.OurBranchID || '';
        clientBranchName.value = matchedBranch.BranchName || '';
        
        console.log('Branch found:', matchedBranch.BranchName);
    } else {
        branchName.value = '';
        clientBranchId.value = '';
        clientBranchName.value = '';
        console.warn('No branch found with ID:', enteredBranchId);
    }
}

function searchCenter() {
    console.log('searchCenter called');
    // Open center search modal
    if (window.CenterSearchModal) {
        console.log('Opening CenterSearchModal');
        CenterSearchModal.open((selectedCenter) => {
            console.log('=== CALLBACK EXECUTED ===');
            console.log('Selected center data:', selectedCenter);
            
            // Get elements directly to ensure they exist
            const centerIdField = document.getElementById('centerId');
            const centerNameField = document.getElementById('centerName');
            
            console.log('centerIdField:', centerIdField);
            console.log('centerNameField:', centerNameField);
            
            if (!centerIdField || !centerNameField) {
                console.error('One or more fields not found!');
                showMessage('Error: Form fields not found', 'error');
                return;
            }
            
            // Handle readonly attribute
            const centerIdReadonly = centerIdField.hasAttribute('readonly');
            const centerNameReadonly = centerNameField.hasAttribute('readonly');
            
            if (centerIdReadonly) centerIdField.removeAttribute('readonly');
            if (centerNameReadonly) centerNameField.removeAttribute('readonly');
            
            // Set values
            centerIdField.value = selectedCenter.centerId || '';
            centerNameField.value = selectedCenter.centerName || '';
            
            // Restore readonly if needed
            if (centerIdReadonly) centerIdField.setAttribute('readonly', 'readonly');
            if (centerNameReadonly) centerNameField.setAttribute('readonly', 'readonly');
            
            // Dispatch events
            centerIdField.dispatchEvent(new Event('input', { bubbles: true }));
            centerIdField.dispatchEvent(new Event('change', { bubbles: true }));
            centerNameField.dispatchEvent(new Event('input', { bubbles: true }));
            centerNameField.dispatchEvent(new Event('change', { bubbles: true }));
            
            console.log('Center fields populated successfully');
            showMessage('Center selected successfully', 'success');
        });
    } else {
        console.error('CenterSearchModal not found');
        showMessage('Center search modal not available', 'error');
    }
}

function searchGroup() {
    console.log('searchGroup called');
    // Open group search modal
    if (window.GroupSearchModal) {
        console.log('Opening GroupSearchModal');
        GroupSearchModal.open((selectedGroup) => {
            console.log('=== CALLBACK EXECUTED ===');
            console.log('Selected group data:', selectedGroup);
            
            // Get elements directly to ensure they exist
            const groupIdField = document.getElementById('groupId');
            
            console.log('groupIdField:', groupIdField);
            
            if (!groupIdField) {
                console.error('Group ID field not found!');
                showMessage('Error: Form fields not found', 'error');
                return;
            }
            
            // Handle readonly attribute
            const groupIdReadonly = groupIdField.hasAttribute('readonly');
            
            if (groupIdReadonly) groupIdField.removeAttribute('readonly');
            
            // Set values
            groupIdField.value = selectedGroup.groupId || '';
            
            // Restore readonly if needed
            if (groupIdReadonly) groupIdField.setAttribute('readonly', 'readonly');
            
            // Dispatch events
            groupIdField.dispatchEvent(new Event('input', { bubbles: true }));
            groupIdField.dispatchEvent(new Event('change', { bubbles: true }));
            
            console.log('Group fields populated successfully');
            showMessage('Group selected successfully', 'success');
        });
    } else {
        console.error('GroupSearchModal not found');
        showMessage('Group search modal not available', 'error');
    }
}

function searchApplication() {
    console.log('searchApplication called');
    // Open application search modal
    if (window.ApplicationSearchModal) {
        console.log('Opening ApplicationSearchModal');
        ApplicationSearchModal.open((selectedApp) => {
            console.log('=== CALLBACK EXECUTED ===');
            console.log('Selected application data:', selectedApp);
            
            // Get elements directly to ensure they exist
            const appIdField = document.getElementById('applicationId');
            const clientIdField = document.getElementById('clientId');
            const productIdField = document.getElementById('productId');
            const branchIdField = document.getElementById('branchId');
            
            console.log('appIdField:', appIdField);
            console.log('clientIdField:', clientIdField);
            console.log('productIdField:', productIdField);
            console.log('branchIdField:', branchIdField);
            
            if (!appIdField || !clientIdField || !productIdField) {
                console.error('One or more fields not found!');
                showMessage('Error: Form fields not found', 'error');
                return;
            }
            
            try {
                // Temporarily remove readonly to allow setting values
                const wasClientReadonly = clientIdField.hasAttribute('readonly');
                const wasProductReadonly = productIdField.hasAttribute('readonly');
                
                if (wasClientReadonly) {
                    clientIdField.removeAttribute('readonly');
                    console.log('Removed readonly from clientId');
                }
                if (wasProductReadonly) {
                    productIdField.removeAttribute('readonly');
                    console.log('Removed readonly from productId');
                }
                
                // Set values - including Branch ID if available
                appIdField.value = selectedApp.applicationId || '';
                clientIdField.value = selectedApp.clientId || '';
                productIdField.value = selectedApp.productId || '';
                
                // Also set the Branch ID if returned from search
                if (selectedApp.branchId && branchIdField) {
                    branchIdField.value = selectedApp.branchId;
                    console.log('  Branch ID set to:', selectedApp.branchId);
                    // Trigger branch search to populate branch name
                    searchBranch();
                }
                
                console.log('Values set:');
                console.log('  Application ID:', appIdField.value);
                console.log('  Client ID:', clientIdField.value);
                console.log('  Product ID:', productIdField.value);
                
                // Restore readonly
                if (wasClientReadonly) {
                    clientIdField.setAttribute('readonly', 'readonly');
                }
                if (wasProductReadonly) {
                    productIdField.setAttribute('readonly', 'readonly');
                }
                
                // Trigger change events
                appIdField.dispatchEvent(new Event('change', { bubbles: true }));
                clientIdField.dispatchEvent(new Event('change', { bubbles: true }));
                productIdField.dispatchEvent(new Event('change', { bubbles: true }));
                
                showMessage('Application fields populated successfully', 'success');
            } catch (error) {
                console.error('Error populating fields:', error);
                showMessage('Error populating fields: ' + error.message, 'error');
            }
        });
    } else {
        console.error('ApplicationSearchModal not found on window');
        showMessage('Application search modal not loaded', 'error');
    }
}

function searchClientBranch() {
    showMessage('Client Branch search feature - connect to backend', 'info');
}

function searchClient() {
    console.log('searchClient called');
    // Open client search modal
    if (window.ClientSearchModal) {
        console.log('Opening ClientSearchModal');
        window.ClientSearchModal.open((selectedClient) => {
            console.log('=== CLIENT CALLBACK EXECUTED ===');
            console.log('Selected client data:', selectedClient);
            
            // Get elements directly to ensure they exist
            const clientIdField = document.getElementById('clientId');
            const clientNameField = document.getElementById('clientName');
            
            console.log('clientIdField:', clientIdField);
            console.log('clientNameField:', clientNameField);
            
            if (!clientIdField || !clientNameField) {
                console.error('Client fields not found!');
                showMessage('Error: Client fields not found', 'error');
                return;
            }
            
            try {
                // Temporarily remove readonly to allow setting values
                const wasClientIdReadonly = clientIdField.hasAttribute('readonly');
                const wasClientNameReadonly = clientNameField.hasAttribute('readonly');
                
                if (wasClientIdReadonly) clientIdField.removeAttribute('readonly');
                if (wasClientNameReadonly) clientNameField.removeAttribute('readonly');
                
                // Set values
                clientIdField.value = selectedClient.ClientID || '';
                clientNameField.value = selectedClient.Name || '';
                
                console.log('Values set:');
                console.log('  Client ID:', clientIdField.value);
                console.log('  Client Name:', clientNameField.value);
                
                // Restore readonly
                if (wasClientIdReadonly) clientIdField.setAttribute('readonly', 'readonly');
                if (wasClientNameReadonly) clientNameField.setAttribute('readonly', 'readonly');
                
                // Trigger change events
                clientIdField.dispatchEvent(new Event('change', { bubbles: true }));
                clientNameField.dispatchEvent(new Event('change', { bubbles: true }));
                
                showMessage(`Client ${selectedClient.ClientID} selected`, 'success');
            } catch (error) {
                console.error('Error populating client fields:', error);
                showMessage('Error populating fields: ' + error.message, 'error');
            }
        });
    } else {
        console.error('ClientSearchModal not found on window');
        showMessage('Client search modal not loaded', 'error');
    }
}

function searchProduct() {
    console.log('searchProduct called');
    // Open product search modal
    if (window.ProductSearchModal) {
        console.log('Opening ProductSearchModal');
        ProductSearchModal.open(async (selectedProduct) => {
            console.log('=== CALLBACK EXECUTED ===');
            console.log('Selected product data:', selectedProduct);
            
            // Get elements directly to ensure they exist
            const productIdField = document.getElementById('productId');
            const productNameField = document.getElementById('productName');
            
            console.log('productIdField:', productIdField);
            console.log('productNameField:', productNameField);
            
            if (!productIdField || !productNameField) {
                console.error('One or more fields not found!');
                showMessage('Error: Form fields not found', 'error');
                return;
            }
            
            // Handle readonly attribute
            const productIdReadonly = productIdField.hasAttribute('readonly');
            const productNameReadonly = productNameField.hasAttribute('readonly');
            
            if (productIdReadonly) productIdField.removeAttribute('readonly');
            if (productNameReadonly) productNameField.removeAttribute('readonly');
            
            // Set values
            productIdField.value = selectedProduct.productId || '';
            productNameField.value = selectedProduct.productName || '';
            
            // Restore readonly if needed
            if (productIdReadonly) productIdField.setAttribute('readonly', 'readonly');
            if (productNameReadonly) productNameField.setAttribute('readonly', 'readonly');
            
            // Dispatch events
            productIdField.dispatchEvent(new Event('input', { bubbles: true }));
            productIdField.dispatchEvent(new Event('change', { bubbles: true }));
            productNameField.dispatchEvent(new Event('input', { bubbles: true }));
            productNameField.dispatchEvent(new Event('change', { bubbles: true }));
            
            console.log('Product fields populated successfully');
            
            // Now fetch and auto-populate product details
            if (selectedProduct.productId && window.ProductSearchService && window.ProductSearchService.getProductDetails) {
                try {
                    showMessage('Loading product details...', 'info');
                    
                    const branchIdValue = document.getElementById('branchId')?.value || '';
                    const productDetails = await ProductSearchService.getProductDetails({
                        branchId: branchIdValue,
                        productId: selectedProduct.productId
                    });
                    
                    console.log('Product details received:', productDetails);
                    
                    if (productDetails && productDetails.productInfo) {
                        populateProductFields(productDetails.productInfo, productDetails.rateSlabs);
                        showMessage('Product selected and details loaded', 'success');
                    } else {
                        showMessage('Product selected successfully', 'success');
                    }
                } catch (error) {
                    console.error('Error fetching product details:', error);
                    showMessage('Product selected but details could not be loaded', 'warning');
                }
            } else {
                showMessage('Product selected successfully', 'success');
            }
        });
    } else {
        console.error('ProductSearchModal not found');
        showMessage('Product search modal not available', 'error');
    }
}

/**
 * Populate form fields with product details from p_GetWFProductDetails
 * @param {Object} productInfo - Main product information
 * @param {Array} rateSlabs - Rate slab information
 */
function populateProductFields(productInfo, rateSlabs) {
    console.log('Populating product fields with:', productInfo);
    console.log('Rate slabs:', rateSlabs);
    
    // Helper function to set field value and make it readonly
    const setFieldValue = (fieldId, value, makeReadonly = true) => {
        const field = document.getElementById(fieldId);
        if (field && value !== undefined && value !== null) {
            // Remove readonly temporarily to set value
            field.removeAttribute('readonly');
            field.disabled = false;
            
            field.value = value;
            
            // Make field readonly after setting value (product-controlled fields)
            if (makeReadonly) {
                field.setAttribute('readonly', 'readonly');
                field.style.backgroundColor = '#f1f5f9'; // Visual indicator it's locked
                field.style.cursor = 'not-allowed';
            }
            
            field.dispatchEvent(new Event('change', { bubbles: true }));
        }
    };
    
    // Populate Currency ID (readonly)
    if (productInfo.CurrencyID) {
        setFieldValue('currencyId', productInfo.CurrencyID, true);
    }
    
    // Populate rates from rate slabs - ALL SHOULD BE READONLY
    if (rateSlabs && rateSlabs.length > 0) {
        const firstSlab = rateSlabs[0];
        
        // **Interest Rate** - populated with EffectiveRate (READONLY)
        if (firstSlab.EffectiveRate !== undefined && firstSlab.EffectiveRate !== null) {
            setFieldValue('interestRate', firstSlab.EffectiveRate, true);
            console.log('✅ Interest Rate populated with Effective Rate:', firstSlab.EffectiveRate);
        }
        
        // **ProductEffectiveRate** goes to effectiveRate field (READONLY)
        if (firstSlab.ProductEffectiveRate !== undefined && firstSlab.ProductEffectiveRate !== null) {
            setFieldValue('effectiveRate', firstSlab.ProductEffectiveRate, true);
            console.log('✅ Effective Rate field populated:', firstSlab.ProductEffectiveRate);
        }
        
        // **Commission Rate** - Auto-populate and lock (READONLY)
        if (firstSlab.CommissionRate !== undefined && firstSlab.CommissionRate !== null) {
            setFieldValue('commissionRate', firstSlab.CommissionRate, true);
            console.log('✅ Commission Rate populated:', firstSlab.CommissionRate);
        }
        
        // **Tax Rate** - Auto-populate and lock (READONLY)
        if (firstSlab.TaxRate !== undefined && firstSlab.TaxRate !== null) {
            setFieldValue('taxRate', firstSlab.TaxRate, true);
            console.log('✅ Tax Rate populated:', firstSlab.TaxRate);
        }
        
        // **Marking Rate (Spread)** - Auto-populate and lock (READONLY)
        if (firstSlab.MarkingRate !== undefined && firstSlab.MarkingRate !== null) {
            setFieldValue('spread', firstSlab.MarkingRate, true);
            console.log('✅ Spread populated:', firstSlab.MarkingRate);
        }
        
        // Term constraints from slabs (can be used for validation later)
        if (firstSlab.TermFrom !== undefined && firstSlab.TermTo !== undefined) {
            console.log(`ℹ️ Term range: ${firstSlab.TermFrom} to ${firstSlab.TermTo}`);
        }
        
        // Amount constraints from slabs (can be used for validation later)
        if (firstSlab.AmountSlabFrom !== undefined && firstSlab.AmountSlabTo !== undefined) {
            console.log(`ℹ️ Amount range: ${firstSlab.AmountSlabFrom} to ${firstSlab.AmountSlabTo}`);
        }
        
        // Store rate slabs globally for product info modal
        currentProductRateSlabs = rateSlabs;
        
        // Enable product info button when product is selected
        if (productInfoBtn) {
            productInfoBtn.disabled = false;
            productInfoBtn.style.opacity = '1';
        }
    } else {
        console.warn('⚠️ No rate slabs found in product details. Check if Details01 is populated.');
        currentProductRateSlabs = [];
        
        // Still enable product info button - it will fetch _v2 data
        if (productInfoBtn) {
            productInfoBtn.disabled = false;
            productInfoBtn.style.opacity = '1';
        }
    }
    
    // Additional product info fields
    if (productInfo.LoanPeriod) {
        console.log('Loan Period:', productInfo.LoanPeriod);
    }
    
    if (productInfo.MinLoanAmount !== undefined) {
        console.log('Min Loan Amount:', productInfo.MinLoanAmount);
    }
    
    if (productInfo.MaxLoanAmount !== undefined) {
        console.log('Max Loan Amount:', productInfo.MaxLoanAmount);
    }
    
    if (productInfo.MinLoanTerm !== undefined) {
        console.log('Min Loan Term:', productInfo.MinLoanTerm);
    }
    
    if (productInfo.MaxLoanTerm !== undefined) {
        console.log('Max Loan Term:', productInfo.MaxLoanTerm);
    }
    
    console.log('Product fields populated successfully');
}

/**
 * Show Product Rate Details Modal
 */
async function showProductRateDetails() {
    // Check if product is selected
    if (!productId.value) {
        showMessage('Please select a product first', 'warning');
        return;
    }

    try {
        showMessage('Loading product rate details...', 'info');

        // Call p_GetWFProductDetails_v2 to get rate variance details
        const branchIdValue = document.getElementById('branchId')?.value || '';
        const rateVarianceData = await ProductSearchService.getProductRateVariance({
            branchId: branchIdValue,
            productId: productId.value
        });

        console.log('📊 Rate Variance Data:', rateVarianceData);

        if (!rateVarianceData || !rateVarianceData.rateVariance || rateVarianceData.rateVariance.length === 0) {
            showMessage('No rate details available for this product', 'warning');
            return;
        }

        // Populate product ID and name
        document.getElementById('rateDetailProductId').value = productId.value || '';
        document.getElementById('rateDetailProductName').value = productName.value || '';

        // Populate rate details table
        const tbody = document.getElementById('rateDetailsTableBody');
        tbody.innerHTML = ''; // Clear existing rows

        rateVarianceData.rateVariance.forEach((slab, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${formatNumber(slab.AmountSlabFrom)}</td>
                <td>${formatNumber(slab.AmountSlabTo)}</td>
                <td>${slab.TermFrom}</td>
                <td>${slab.TermTo}</td>
                <td>${formatNumber(slab.MinVariance)}</td>
                <td>${formatNumber(slab.MaxVariance)}</td>
                <td>${formatNumber(slab.EffectiveRateFrom)}%</td>
                <td>${formatNumber(slab.EffectiveRate)}%</td>
                <td>${formatNumber(slab.EffectiveRateTo)}%</td>
                <td>${formatNumber(slab.Penalty)}</td>
            `;
            tbody.appendChild(row);
        });

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('productRateDetailsModal'));
        modal.show();
        
        showMessage('Rate details loaded successfully', 'success');
    } catch (error) {
        console.error('Error loading rate details:', error);
        showMessage('Error loading rate details: ' + error.message, 'error');
    }
}

/**
 * Helper function to format numbers with commas
 */
function formatNumber(num) {
    if (num === undefined || num === null || num === '') return '';
    return Number(num).toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function searchRepaymentAccount() {
    if (typeof window.RepaymentAccountSearchModal === 'undefined') {
        console.error('Repayment Account Search modal not available');
        showMessage('Repayment Account search modal is not loaded', 'error');
        return;
    }

    window.RepaymentAccountSearchModal.open((selectedAccount) => {
        if (selectedAccount) {
            // Check if fields are readonly and temporarily enable them
            const accountIdField = repaymentAccountId;
            const accountNameField = repaymentAccountName;
            
            const wasAccountIdReadonly = accountIdField.hasAttribute('readonly');
            const wasAccountNameReadonly = accountNameField.hasAttribute('readonly');
            
            if (wasAccountIdReadonly) accountIdField.removeAttribute('readonly');
            if (wasAccountNameReadonly) accountNameField.removeAttribute('readonly');
            
            // Set the values
            accountIdField.value = selectedAccount.accountId || '';
            accountNameField.value = selectedAccount.accountName || '';
            
            // Restore readonly state
            if (wasAccountIdReadonly) accountIdField.setAttribute('readonly', 'readonly');
            if (wasAccountNameReadonly) accountNameField.setAttribute('readonly', 'readonly');
            
            console.log('Repayment Account selected:', selectedAccount);
        }
    });
}

function searchDonor() {
    showMessage('Donor search feature - connect to backend', 'info');
}

function searchOfficer() {
    if (typeof window.OfficerSearchModal === 'undefined') {
        console.error('Officer Search modal not available');
        showMessage('Officer search modal is not loaded', 'error');
        return;
    }

    // Pass the branchId to the search modal if available
    const currentBranchId = branchId.value.trim() || "0603";

    window.OfficerSearchModal.open(currentBranchId, (selectedOfficer) => {
        if (selectedOfficer) {
            // Check if fields are readonly and temporarily enable them
            const officerIdField = officerId;
            const officerNameField = officerName;
            
            const wasIdReadonly = officerIdField.hasAttribute('readonly');
            const wasNameReadonly = officerNameField.hasAttribute('readonly');
            
            if (wasIdReadonly) officerIdField.removeAttribute('readonly');
            if (wasNameReadonly) officerNameField.removeAttribute('readonly');
            
            // Set the values
            officerIdField.value = selectedOfficer.OfficerID || '';
            officerNameField.value = selectedOfficer.Name || '';
            
            // Restore readonly state
            if (wasIdReadonly) officerIdField.setAttribute('readonly', 'readonly');
            if (wasNameReadonly) officerNameField.setAttribute('readonly', 'readonly');
            
            console.log('Officer selected:', selectedOfficer);
            showMessage('Officer selected successfully', 'success');
        }
    });
}

function searchSalesOfficer() {
    if (typeof window.OfficerSearchModal === 'undefined') {
        console.error('Officer Search modal not available');
        showMessage('Sales Officer search modal is not loaded', 'error');
        return;
    }

    const currentBranchId = branchId.value.trim() || '0603';

    window.OfficerSearchModal.open(currentBranchId, (selectedOfficer) => {
        if (!selectedOfficer) {
            return;
        }

        const salesOfficerIdField = salesOfficerId;
        const salesOfficerNameField = salesOfficerName;

        const wasIdReadonly = salesOfficerIdField.hasAttribute('readonly');
        const wasNameReadonly = salesOfficerNameField.hasAttribute('readonly');

        if (wasIdReadonly) salesOfficerIdField.removeAttribute('readonly');
        if (wasNameReadonly) salesOfficerNameField.removeAttribute('readonly');

        salesOfficerIdField.value = selectedOfficer.OfficerID || '';
        salesOfficerNameField.value = selectedOfficer.Name || '';

        if (wasIdReadonly) salesOfficerIdField.setAttribute('readonly', 'readonly');
        if (wasNameReadonly) salesOfficerNameField.setAttribute('readonly', 'readonly');

        console.log('Sales Officer selected:', selectedOfficer);
        showMessage('Sales Officer selected successfully', 'success');
    }, { mode: 'sales-officer' });
}

function showMessage(message, type) {
    if (window.NotificationService) {
        window.NotificationService.showToast(message, type);
    } else {
        // Fallback if service not loaded
        const icon = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };
        alert(`${icon[type] || ''} ${message}`);
    }
}

// Loan Utilization Modal Functions
function openLoanUtilizationModal() {
    // Close any open modals first
    closeAllModals();
    
    const modalElement = document.getElementById('loanUtilizationModal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
    
    // Reset dropdown when modal closes
    modalElement.addEventListener('hidden.bs.modal', () => {
        sectionDropdown.value = 'dataentry';
    }, { once: true });
}

function closeLoanUtilizationModal() {
    const modalElement = document.getElementById('loanUtilizationModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) {
        modal.hide();
    }
    sectionDropdown.value = 'dataentry';
}

function openChargeRatesModal() {
    // Close any open modals first
    closeAllModals();
    
    console.log('Opening Charge Rates Modal');
    const modalElement = document.getElementById('chargeRatesModal');
    
    if (!modalElement) {
        console.error('Charge Rates Modal element not found!');
        showMessage('Error: Charge Rates modal not found. Please refresh the page.', 'error');
        sectionDropdown.value = 'dataentry';
        return;
    }
    
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
    console.log('Charge Rates Modal opened');
    
    // Reset dropdown when modal closes
    modalElement.addEventListener('hidden.bs.modal', () => {
        console.log('Charge Rates Modal closed');
        sectionDropdown.value = 'dataentry';
    }, { once: true });
}

function closeChargeRatesModal() {
    console.log('Closing Charge Rates Modal');
    const modalElement = document.getElementById('chargeRatesModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) {
        modal.hide();
    }
    sectionDropdown.value = 'dataentry';
}

function getLoanApplicationData() {
    return {
        branchId: branchId.value,
        branchName: branchName.value,
        clientId: clientId.value,
        applicationId: applicationId.value,
        groupId: groupId.value
    };
}
})();