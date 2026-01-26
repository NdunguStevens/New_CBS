// Loan Application - Main JavaScript
(async function() {
  const { ServiceLoader } = window;
  
  // Load dependencies
  await ServiceLoader.loadCore();
  await ServiceLoader.loadLoanApplicationService();
  await ServiceLoader.loadSearchService();  // For search functionality
  await ServiceLoader.loadApplicationSearchService(); // For application search modal
  await ServiceLoader.loadClientSearchService(); // For client search modal
  
  // Get service
  const LoanApplicationService = window.LoanApplicationService;
  const SearchService = window.SearchService;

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
const groupName = document.getElementById('groupName');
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

// State
let isEditMode = false;
let currentApplication = null;
let activeSection = 'dataentry';

// Event Listeners
moreInfoBtn.addEventListener('click', showMoreInfo);
viewBtn.addEventListener('click', viewApplication);
addBtn.addEventListener('click', enableAdd);
editBtn.addEventListener('click', enableEdit);
deleteBtn.addEventListener('click', deleteApplication);
saveBtn.addEventListener('click', saveApplication);
cancelBtn.addEventListener('click', cancelOperation);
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
document.addEventListener('DOMContentLoaded', function() {
    disableEdit();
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
                OperatorID: "web_portal" // Get from logged-in user context
            };

            // Only add ApplicationID if it's provided
            if (applicationId.value && applicationId.value.trim() !== '') {
                requestData.ApplicationID = applicationId.value.trim();
            } else {
                requestData.ApplicationID = "";
            }

            const result = await LoanApplicationService.getWFLoanApplications(requestData);

            if (result.success) {
                // Backend returns Details02 array with application data
                const applications = result.data.Details02 || result.data.Details || result.data;
                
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
        if (result.success || result.code === '000' || result.Status === '000') {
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
        showMessage('Error deleting application: ' + error.message, 'error');
    }
}

async function saveApplication() {
    if (!validateForm()) {
        return;
    }

    const confirmed = await showConfirmModal({
        title: 'Save Application',
        heading: 'Save Changes',
        message: currentApplication 
            ? 'Are you sure you want to save changes to this application?' 
            : 'Are you sure you want to create this new loan application?',
        confirmText: currentApplication ? 'Save Changes' : 'Create Application',
        type: 'success',
        icon: 'bi-check-circle-fill'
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
        IsExistingClient: 1, 
        ClientID: clientId.value.trim(),
        ProductID: productId.value.trim(),
        RepaymentAccountID: repaymentAccountId.value.trim(),
        PurposeCodeID: loanPurpose.value,
        CreditOfficerID: officerId.value,
        SalesOfficerID: salesOfficerId ? salesOfficerId.value : "", // Fixed: Add SalesOfficerID

        // Financials
        LoanAmount: getRawNumber(loanAmount.value),
        LoanTerm: parseInt(term.value) || 0,
        LoanPeriodID: "MM", // Assumed 'Months'
        DisbursementDate: getSqlDate(disbursementDate.value),
        BusinessLineID: lineOfBusiness.value,
        AccountClassID: "LAA",
        FileNumber: fileNumber.value,
        InterestRate: getRawNumber(interestRate.value),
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
        CommissionRate: getRawNumber(commissionRate.value),
        TaxRate: getRawNumber(taxRate.value),
        EffectiveRate: getRawNumber(effectiveRate.value),
        Penalty: 0,
        
        // Audit
        CreatedBy: "web_portal", 
        CreatedOn: getSqlDate(),
        ModifiedBy: "web_portal", 
        ModifiedOn: getSqlDate(),
        
        // Logic
        LoanTypeID: loanTypeID,
        UpdateCount: 1, 
        ProductEffective: getRawNumber(effectiveRate.value),
        DonorID: donorId.value,
        GroupID: groupId.value || "",
        SubGroupID: "", 
        LoanSchemeID: "", 
        IsOutPutRequired: 1 
    };
    
    async function saveApp() {
        try {
            console.log('Saving Application:', applicationData);
            
            // Use the unified create/update method which calls p_AddEditWFLoanApplications
            const result = currentApplication 
                ? await LoanApplicationService.updateLoanApplication(applicationData)
                : await LoanApplicationService.createLoanApplication(applicationData);

            if (result.success) {
                disableEdit();
                
                // Extract Returned ApplicationID
                // The SP with IsOutPutRequired=1 should return the ID in the data
                const responseData = result.data.Details02 ? result.data.Details02[0] : (result.data || {});
                const newAppId = responseData.ApplicationID || responseData.Value || result.data.ApplicationID;

                if (!currentApplication && newAppId) {
                    applicationId.value = newAppId;
                    showMessage(`Application created successfully! ID: ${newAppId}`, 'success');
                    
                    // Update current application state
                    applicationData.ApplicationID = newAppId;
                    currentApplication = applicationData;
                } else {
                    currentApplication = applicationData;
                    showMessage('Application saved successfully', 'success');
                }
                
            } else {
                showMessage(result.message || 'Failed to save application', 'error');
            }
        } catch (error) {
            console.error('Error saving application:', error);
            showMessage('Error saving application: ' + error.message, 'error');
        }
    }
    
    saveApp();
}

async function cancelOperation() {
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
            if (currentApplication) {
                loadApplicationData(currentApplication);
            } else {
                clearForm();
            }
        }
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
    groupName.value = '';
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

function loadApplicationData(data) {
    // Populate form with application data from backend response
    branchId.value = data.OurBranchID || '';
    centerId.value = ''; // Not in response
    groupId.value = data.GroupID || '';
    applicationId.value = data.ApplicationID || '';
    
    // Format date for input field (YYYY-MM-DD)
    if (data.ApplicationDate) {
        const appDate = new Date(data.ApplicationDate);
        applicationDate.value = appDate.toISOString().split('T')[0];
    } else {
        applicationDate.value = '';
    }
    
    clientBranchId.value = data.ClientBranchID || '';
    clientId.value = data.ClientID || '';
    productId.value = data.ProductID || '';
    repaymentAccountId.value = data.RepaymentAccountID || '';
    donorId.value = data.DonorID || '';
    lineOfBusiness.value = data.BusinessLineID || '';
    loanPurpose.value = data.PurposeCodeID || '';
    officerId.value = data.CreditOfficerID || '';
    loanAmount.value = data.LoanAmount || '';
    currencyId.value = data.CurrencyID || '';
    term.value = data.LoanTerm || '';
    interestRate.value = data.EffectiveRate || ''; // Use effective rate as interest rate
    commissionRate.value = data.CommissionRate || '';
    taxRate.value = data.TaxRate || '';
    effectiveRate.value = data.EffectiveRate || '';
    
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
                
            monthlyProfit.value = businessDetails.MonthlyProfit || '';
            monthlyTurnOver.value = businessDetails.MonthlyTurnOver || '';
            totalAssets.value = businessDetails.TotalAssets || '';
            businessLocation.value = businessDetails.BusinessLocation || '';
            businessStatus.value = businessDetails.BusinessStatus || '';
            startupCapital.value = businessDetails.StartUpCapitalCollatelar || '';
            collateralType.value = businessDetails.CollateralType || '';
            loanLimitType.value = businessDetails.LoanLimitType || '';
        } catch (error) {
            console.error('Error parsing BusinessDetails:', error);
        }
    }
    
    spread.value = ''; // Not in response
    fileNumber.value = data.FileNumber || '';
    applicationStatus.value = data.WFAppStatus || '';
    salesOfficerId.value = data.SalesOfficerID || '';
    salesOfficerName.value = data.SalesOfficerName || '';
    
    // Explicitly set ID fields to ensure they are populated for async fetches
    officerId.value = data.CreditOfficerID || data.OfficerID || ''; // Added fallback
    centerId.value = data.CenterID || data.GroupID || ''; // Added fallback since Center often maps to Group
    
    console.log('Starting async data fetch for:', {
        ClientId: clientId.value,
        ProductId: productId.value,
        AccountId: repaymentAccountId.value,
        OfficerId: officerId.value,
        GroupId: groupId.value,
        CenterId: centerId.value
    });

    // Async Fetch Descriptions
    (async () => {
        try {
            // Client Name
            if (clientId.value && window.ClientSearchService) {
                const clients = await window.ClientSearchService.searchClients({ 
                    clientId: clientId.value, 
                    clientIdOperator: 'equals' 
                });
                if (clients && clients.length > 0) {
                    console.log('Client Found:', clients[0]);
                    // Update main client fields
                    clientName.value = clients[0].Name || '';
                    // Only update Client Branch if it matches the client we found
                    if (clientId.value === clients[0].ClientID) {
                         if(clients[0].BranchID) clientBranchId.value = clients[0].BranchID;
                         if(clients[0].BranchName) clientBranchName.value = clients[0].BranchName;
                         // Try alternate fields if empty
                         if(!clientBranchName.value) {
                             clientBranchName.value = clients[0].OurBranchName || clients[0].Description || '';
                         }
                    }
                }
            }

            // Fetch Main Branch Name (Ad-hoc)
            if (branchId.value && window.CoreApi) {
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
                     // Assume endpoint similar to others
                     const endpoint = (window.Environment && window.Environment.baseUrl) ? 
                        window.Environment.baseUrl + '/api/OldAPI' : '/api/OldAPI';
                        
                     const bRes = await window.CoreApi.post(endpoint, bEnv);
                     if (bRes && bRes.Details && bRes.Details.length > 0) {
                         const branchObj = bRes.Details[0];
                         branchName.value = branchObj.BranchName || branchObj.Description || branchObj.Name || '';
                     }
                } catch(err) { console.warn('Branch fetch failed', err); }
            }

            // Product Name
            if (productId.value && window.ProductSearchService) {
                console.log('Fetching Product Description for ID:', productId.value);
                const products = await window.ProductSearchService.searchProducts({ 
                    exactProductId: productId.value,
                    // Pass current branch context if needed, though service defaults it
                    branchId: branchId.value || '0603' 
                });
                console.log('Product Search Result:', products);
                
                if (products && products.length > 0) {
                    // Try common column names for Product Name/Description
                    productName.value = products[0].ProductName || 
                                      products[0].Description || 
                                      products[0].Name || 
                                      '';
                    console.log('Set Product Name to:', productName.value);
                } else {
                    console.warn('No product found for ID:', productId.value);
                }
            }

            // Repayment Account Name
            if (repaymentAccountId.value && window.RepaymentAccountSearchService) {
                const accounts = await window.RepaymentAccountSearchService.searchRepaymentAccounts({ 
                    accountId: repaymentAccountId.value, 
                    accountIdOperator: 'equals' 
                });
                if (accounts && accounts.length > 0) {
                    repaymentAccountName.value = accounts[0].Name || accounts[0].AccountName || '';
                }
            }

            // Officer Name
            if (officerId.value && window.OfficerSearchService) {
                console.log('Fetching Officer for ID:', officerId.value);
                const officers = await window.OfficerSearchService.searchOfficers({ 
                    officerId: officerId.value, 
                    officerIdOperator: 'equals' 
                });
                console.log('Officer Search Result:', officers);
                if (officers && officers.length > 0) {
                    officerName.value = officers[0].Name || officers[0].OfficerName || '';
                } else {
                    console.warn('No officer found for ID:', officerId.value);
                }
            }

             // Group Name
            if (groupId.value && window.GroupSearchService) {
                const groups = await window.GroupSearchService.searchGroups({ 
                    exactGroupId: groupId.value 
                });
                if (groups && groups.length > 0) {
                    groupName.value = groups[0].GroupName || '';
                }
            }
            
            // Center Name
            if (centerId.value && window.CenterSearchService) {
                const centers = await window.CenterSearchService.searchCenters({ 
                    exactCenterId: centerId.value 
                });
                if (centers && centers.length > 0) {
                    centerName.value = centers[0].CenterName || centers[0].GroupName || '';
                }
            }

        } catch (error) {
            console.warn('Error fetching descriptions:', error);
        }
    })();
}

// Search Handlers
function searchBranch() {
    showMessage('Branch search feature - connect to backend', 'info');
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
            const groupNameField = document.getElementById('groupName');
            
            console.log('groupIdField:', groupIdField);
            console.log('groupNameField:', groupNameField);
            
            if (!groupIdField || !groupNameField) {
                console.error('One or more fields not found!');
                showMessage('Error: Form fields not found', 'error');
                return;
            }
            
            // Handle readonly attribute
            const groupIdReadonly = groupIdField.hasAttribute('readonly');
            const groupNameReadonly = groupNameField.hasAttribute('readonly');
            
            if (groupIdReadonly) groupIdField.removeAttribute('readonly');
            if (groupNameReadonly) groupNameField.removeAttribute('readonly');
            
            // Set values
            groupIdField.value = selectedGroup.groupId || '';
            groupNameField.value = selectedGroup.groupName || '';
            
            // Restore readonly if needed
            if (groupIdReadonly) groupIdField.setAttribute('readonly', 'readonly');
            if (groupNameReadonly) groupNameField.setAttribute('readonly', 'readonly');
            
            // Dispatch events
            groupIdField.dispatchEvent(new Event('input', { bubbles: true }));
            groupIdField.dispatchEvent(new Event('change', { bubbles: true }));
            groupNameField.dispatchEvent(new Event('input', { bubbles: true }));
            groupNameField.dispatchEvent(new Event('change', { bubbles: true }));
            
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
            
            console.log('appIdField:', appIdField);
            console.log('clientIdField:', clientIdField);
            console.log('productIdField:', productIdField);
            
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
                
                // Set values
                appIdField.value = selectedApp.applicationId || '';
                clientIdField.value = selectedApp.clientId || '';
                productIdField.value = selectedApp.productId || '';
                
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
        ProductSearchModal.open((selectedProduct) => {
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
            showMessage('Product selected successfully', 'success');
        });
    } else {
        console.error('ProductSearchModal not found');
        showMessage('Product search modal not available', 'error');
    }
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
    showMessage('Sales Officer search feature - connect to backend', 'info');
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