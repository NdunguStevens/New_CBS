// Loan Appraisal - Main JavaScript

// DOM Elements - Buttons
const viewBtn = document.getElementById('viewBtn');
const editBtn = document.getElementById('editBtn');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Header Fields
const branchId = document.getElementById('branchId');
const branchName = document.getElementById('branchName');
const referenceNo = document.getElementById('referenceNo');
const workflowTypeId = document.getElementById('workflowTypeId');
const workflowTypeName = document.getElementById('workflowTypeName');
const applicationDate = document.getElementById('applicationDate');
const applicationId = document.getElementById('applicationId');
const applicationName = document.getElementById('applicationName');

// Recommendation Details
const createNewAccount = document.getElementById('createNewAccount');
const existingAccountId = document.getElementById('existingAccountId');
const existingAccountName = document.getElementById('existingAccountName');
const loanAmountApplied = document.getElementById('loanAmountApplied');
const loanAmountRecommended = document.getElementById('loanAmountRecommended');
const termApplied = document.getElementById('termApplied');
const termRecommended = document.getElementById('termRecommended');
const repaymentFrequencyApplied = document.getElementById('repaymentFrequencyApplied');
const repaymentFrequencyRecommended = document.getElementById('repaymentFrequencyRecommended');
const repaymentTermApplied = document.getElementById('repaymentTermApplied');
const repaymentTermRecommended = document.getElementById('repaymentTermRecommended');
const markingRateApplied = document.getElementById('markingRateApplied');
const markingRateRecommended = document.getElementById('markingRateRecommended');
const interestRateApplied = document.getElementById('interestRateApplied');
const interestRateRecommended = document.getElementById('interestRateRecommended');
const accountClassApplied = document.getElementById('accountClassApplied');
const accountClassRecommended = document.getElementById('accountClassRecommended');
const remarks = document.getElementById('remarks');
const interestRateType = document.getElementById('interestRateType');
const baseRate = document.getElementById('baseRate');
const loanType = document.getElementById('loanType');

// Behind The Scene
const clientId = document.getElementById('clientId');
const mailingAddress = document.getElementById('mailingAddress');
const city = document.getElementById('city');
const phone = document.getElementById('phone');
const productId = document.getElementById('productId');
const currencyId = document.getElementById('currencyId');
const collateralValue = document.getElementById('collateralValue');
const noOfGuarantors = document.getElementById('noOfGuarantors');
const calculationMethod = document.getElementById('calculationMethod');
const applicationStatus = document.getElementById('applicationStatus');
const appraisedBy = document.getElementById('appraisedBy');
const appraisedOn = document.getElementById('appraisedOn');

// State
let isEditMode = false;
let currentAppraisal = null;

// Event Listeners
viewBtn.addEventListener('click', viewAppraisal);
editBtn.addEventListener('click', enableEdit);
saveBtn.addEventListener('click', saveAppraisal);
cancelBtn.addEventListener('click', cancelOperation);

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    disableEdit();
});

// Functions
function viewAppraisal() {
    showMessage('View appraisal feature - connect to backend', 'info');
    // In real implementation, this would fetch appraisal data from backend
}

function enableEdit() {
    if (!currentAppraisal && !applicationId.value) {
        showMessage('Please select an application first.', 'warning');
        return;
    }
    
    isEditMode = true;
    enableFormFields();
    
    viewBtn.disabled = true;
    editBtn.disabled = true;
    saveBtn.disabled = false;
    cancelBtn.disabled = false;
    
    showMessage('Edit mode enabled', 'info');
}

function saveAppraisal() {
    if (!validateForm()) {
        return;
    }
    
    const appraisalData = {
        branchId: branchId.value,
        workflowTypeId: workflowTypeId.value,
        applicationId: applicationId.value,
        referenceNo: referenceNo.value,
        applicationDate: applicationDate.value,
        createNewAccount: createNewAccount.checked,
        existingAccountId: existingAccountId.value,
        loanAmountRecommended: loanAmountRecommended.value,
        termRecommended: termRecommended.value,
        repaymentFrequencyRecommended: repaymentFrequencyRecommended.value,
        repaymentTermRecommended: repaymentTermRecommended.value,
        markingRateRecommended: markingRateRecommended.value,
        interestRateRecommended: interestRateRecommended.value,
        accountClassRecommended: accountClassRecommended.value,
        remarks: remarks.value
    };
    
    showMessage('Save appraisal feature - connect to backend', 'info');
    // In real implementation, this would call POST/PUT endpoint
    
    // After successful save
    disableEdit();
    currentAppraisal = appraisalData;
}

function cancelOperation() {
    if (isEditMode) {
        if (confirm('Discard changes?')) {
            disableEdit();
            if (currentAppraisal) {
                loadAppraisalData(currentAppraisal);
            } else {
                clearRecommendedFields();
            }
        }
    }
}

function enableFormFields() {
    // Enable recommended fields only
    loanAmountRecommended.removeAttribute('readonly');
    termRecommended.removeAttribute('readonly');
    repaymentFrequencyRecommended.removeAttribute('disabled');
    repaymentTermRecommended.removeAttribute('disabled');
    markingRateRecommended.removeAttribute('readonly');
    interestRateRecommended.removeAttribute('readonly');
    accountClassRecommended.removeAttribute('disabled');
    remarks.removeAttribute('readonly');
    createNewAccount.disabled = false;
}

function disableEdit() {
    isEditMode = false;
    
    // Disable recommended fields
    loanAmountRecommended.setAttribute('readonly', true);
    termRecommended.setAttribute('readonly', true);
    repaymentFrequencyRecommended.setAttribute('disabled', true);
    repaymentTermRecommended.setAttribute('disabled', true);
    markingRateRecommended.setAttribute('readonly', true);
    interestRateRecommended.setAttribute('readonly', true);
    accountClassRecommended.setAttribute('disabled', true);
    remarks.setAttribute('readonly', true);
    createNewAccount.disabled = true;
    
    viewBtn.disabled = false;
    editBtn.disabled = false;
    saveBtn.disabled = true;
    cancelBtn.disabled = true;
}

function validateForm() {
    if (!applicationId.value.trim()) {
        showMessage('Please select an Application ID', 'error');
        return false;
    }
    
    if (!loanAmountRecommended.value || parseFloat(loanAmountRecommended.value) <= 0) {
        showMessage('Please enter a valid Recommended Loan Amount', 'error');
        return false;
    }
    
    if (!termRecommended.value || parseInt(termRecommended.value) <= 0) {
        showMessage('Please enter a valid Recommended Term', 'error');
        return false;
    }
    
    if (!repaymentFrequencyRecommended.value) {
        showMessage('Please select Recommended Repayment Frequency', 'error');
        return false;
    }
    
    return true;
}

function clearRecommendedFields() {
    loanAmountRecommended.value = '';
    termRecommended.value = '';
    repaymentFrequencyRecommended.value = '';
    repaymentTermRecommended.value = '';
    markingRateRecommended.value = '';
    interestRateRecommended.value = '';
    accountClassRecommended.value = '';
    remarks.value = '';
    createNewAccount.checked = false;
}

function loadAppraisalData(data) {
    // Populate form with appraisal data
    loanAmountRecommended.value = data.loanAmountRecommended || '';
    termRecommended.value = data.termRecommended || '';
    repaymentFrequencyRecommended.value = data.repaymentFrequencyRecommended || '';
    repaymentTermRecommended.value = data.repaymentTermRecommended || '';
    markingRateRecommended.value = data.markingRateRecommended || '';
    interestRateRecommended.value = data.interestRateRecommended || '';
    accountClassRecommended.value = data.accountClassRecommended || '';
    remarks.value = data.remarks || '';
    createNewAccount.checked = data.createNewAccount || false;
}

// Spinner Controls
function incrementMarkingRate() {
    const currentValue = parseFloat(markingRateRecommended.value) || 0;
    markingRateRecommended.value = (currentValue + 0.1).toFixed(2);
}

function decrementMarkingRate() {
    const currentValue = parseFloat(markingRateRecommended.value) || 0;
    if (currentValue > 0) {
        markingRateRecommended.value = (currentValue - 0.1).toFixed(2);
    }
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
