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

// Section Dropdown Navigation
sectionDropdown.addEventListener('change', (e) => {
    activeSection = e.target.value;
    loadSection(activeSection);
});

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
    
    if (confirm('Are you sure you want to delete this loan application?')) {
        async function deleteApp() {
            try {
                const result = await LoanApplicationService.deleteLoanApplication({
                    ApplicationID: applicationId.value,
                    OurBranchID: branchId.value,
                    OperatorID: "web_portal"
                });

                if (result.success) {
                    clearForm();
                    currentApplication = null;
                    showMessage('Application deleted successfully', 'success');
                } else {
                    showMessage(result.message || 'Failed to delete application', 'error');
                }
            } catch (error) {
                console.error('Error deleting application:', error);
                showMessage('Error deleting application: ' + error.message, 'error');
            }
        }
        deleteApp();
    }
}

function saveApplication() {
    if (!validateForm()) {
        return;
    }
    
    const applicationData = {
        branchId: branchId.value,
        centerId: centerId.value,
        groupId: groupId.value,
        applicationId: applicationId.value,
        applicationDate: applicationDate.value,
        clientBranchId: clientBranchId.value,
        clientId: clientId.value,
        productId: productId.value,
        repaymentAccountId: repaymentAccountId.value,
        donorId: donorId.value,
        lineOfBusiness: lineOfBusiness.value,
        loanPurpose: loanPurpose.value,
        officerId: officerId.value,
        loanAmount: loanAmount.value,
        currencyId: currencyId.value,
        term: term.value,
        interestRate: interestRate.value,
        commissionRate: commissionRate.value,
        taxRate: taxRate.value,
        effectiveRate: effectiveRate.value,
        disbursementDate: disbursementDate.value,
        monthlyProfit: monthlyProfit.value,
        monthlyTurnOver: monthlyTurnOver.value,
        totalAssets: totalAssets.value,
        businessLocation: businessLocation.value,
        businessStatus: businessStatus.value,
        startupCapital: startupCapital.value,
        collateralType: collateralType.value,
        spread: spread.value,
        loanLimitType: loanLimitType.value,
        fileNumber: fileNumber.value,
        salesOfficerId: salesOfficerId.value,
        operatorID: "web_portal"
    };
    
    async function saveApp() {
        try {
            const result = currentApplication 
                ? await LoanApplicationService.updateLoanApplication(applicationData)
                : await LoanApplicationService.createLoanApplication(applicationData);

            if (result.success) {
                disableEdit();
                currentApplication = applicationData;
                showMessage(currentApplication ? 'Application updated successfully' : 'Application created successfully', 'success');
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

function cancelOperation() {
    if (isEditMode) {
        if (confirm('Discard changes?')) {
            disableEdit();
            if (currentApplication) {
                loadApplicationData(currentApplication);
            } else {
                clearForm();
            }
        }
    }
}

function alterApplication() {
    if (!currentApplication) {
        showMessage('No application selected. Please view an application first.', 'warning');
        return;
    }
    
    if (confirm('Are you sure you want to alter this loan application?')) {
        async function alterApp() {
            try {
                const result = await LoanApplicationService.alterLoanApplication({
                    ApplicationID: applicationId.value,
                    OurBranchID: branchId.value,
                    OperatorID: "web_portal"
                });

                if (result.success) {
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
        alterApp();
    }
}

function updateApplication() {
    if (!currentApplication) {
        showMessage('No application selected. Please view an application first.', 'warning');
        return;
    }
    
    if (confirm('Are you sure you want to update this loan application?')) {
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
    
    viewBtn.disabled = false;
    addBtn.disabled = false;
    editBtn.disabled = false;
    deleteBtn.disabled = false;
    saveBtn.disabled = true;
    cancelBtn.disabled = true;
}

function validateForm() {
    if (!clientId.value.trim()) {
        showMessage('Please select a Client', 'error');
        return false;
    }
    
    if (!productId.value.trim()) {
        showMessage('Please select a Product', 'error');
        return false;
    }
    
    if (!loanAmount.value || parseFloat(loanAmount.value) <= 0) {
        showMessage('Please enter a valid Loan Amount', 'error');
        return false;
    }
    
    if (!term.value || parseInt(term.value) <= 0) {
        showMessage('Please enter a valid Term', 'error');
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
            const businessDetails = JSON.parse(data.BusinessDetails);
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
    showMessage('Product search feature - connect to backend', 'info');
}

function searchRepaymentAccount() {
    showMessage('Repayment Account search feature - connect to backend', 'info');
}

function searchDonor() {
    showMessage('Donor search feature - connect to backend', 'info');
}

function searchOfficer() {
    showMessage('Officer search feature - connect to backend', 'info');
}

function searchSalesOfficer() {
    showMessage('Sales Officer search feature - connect to backend', 'info');
}

function showMessage(message, type) {
    const icon = {
        success: '✓',
        error: '✗',
        warning: '⚠',
        info: 'ℹ'
    };

    alert(`${icon[type] || ''} ${message}`);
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
        alert('Error: Charge Rates modal not found. Please refresh the page.');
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