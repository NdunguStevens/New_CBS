// Loan Application - Main JavaScript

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
    showMessage('View application feature - connect to backend', 'info');
    // In real implementation, this would fetch application data from backend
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
        showMessage('Delete application feature - connect to backend', 'info');
        // In real implementation, this would call DELETE endpoint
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
        salesOfficerId: salesOfficerId.value
    };
    
    showMessage('Save application feature - connect to backend', 'info');
    // In real implementation, this would call POST/PUT endpoint
    
    // After successful save
    disableEdit();
    currentApplication = applicationData;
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
        showMessage('Alter application feature - connect to backend', 'info');
        // In real implementation, this would modify application data
    }
}

function updateApplication() {
    if (!currentApplication) {
        showMessage('No application selected. Please view an application first.', 'warning');
        return;
    }
    
    if (confirm('Are you sure you want to update this loan application?')) {
        showMessage('Update application feature - connect to backend', 'info');
        // In real implementation, this would refresh data from backend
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
    // Populate form with application data
    branchId.value = data.branchId || '';
    centerId.value = data.centerId || '';
    groupId.value = data.groupId || '';
    applicationId.value = data.applicationId || '';
    applicationDate.value = data.applicationDate || '';
    clientBranchId.value = data.clientBranchId || '';
    clientId.value = data.clientId || '';
    productId.value = data.productId || '';
    repaymentAccountId.value = data.repaymentAccountId || '';
    donorId.value = data.donorId || '';
    lineOfBusiness.value = data.lineOfBusiness || '';
    loanPurpose.value = data.loanPurpose || '';
    officerId.value = data.officerId || '';
    loanAmount.value = data.loanAmount || '';
    currencyId.value = data.currencyId || '';
    term.value = data.term || '';
    interestRate.value = data.interestRate || '';
    commissionRate.value = data.commissionRate || '';
    taxRate.value = data.taxRate || '';
    effectiveRate.value = data.effectiveRate || '';
    disbursementDate.value = data.disbursementDate || '';
    monthlyProfit.value = data.monthlyProfit || '';
    monthlyTurnOver.value = data.monthlyTurnOver || '';
    totalAssets.value = data.totalAssets || '';
    businessLocation.value = data.businessLocation || '';
    businessStatus.value = data.businessStatus || '';
    startupCapital.value = data.startupCapital || '';
    collateralType.value = data.collateralType || '';
    spread.value = data.spread || '';
    loanLimitType.value = data.loanLimitType || '';
    fileNumber.value = data.fileNumber || '';
    salesOfficerId.value = data.salesOfficerId || '';
}

// Search Handlers
function searchBranch() {
    showMessage('Branch search feature - connect to backend', 'info');
}

function searchCenter() {
    showMessage('Center search feature - connect to backend', 'info');
}

function searchGroup() {
    showMessage('Group search feature - connect to backend', 'info');
}

function searchApplication() {
    showMessage('Application search feature - connect to backend', 'info');
}

function searchClientBranch() {
    showMessage('Client Branch search feature - connect to backend', 'info');
}

function searchClient() {
    showMessage('Client search feature - connect to backend', 'info');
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
