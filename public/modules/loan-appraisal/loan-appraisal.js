// Loan Appraisal - Main JavaScript

(async function() {
    'use strict';

    // Load services
    const { ServiceLoader } = window;
    await ServiceLoader.loadCore();
    await ServiceLoader.loadLoanAppraisalService();
    await ServiceLoader.loadSearchService();

    // Get services
    const LoanAppraisalService = window.LoanAppraisalService;
    const SearchService = window.SearchService;

// DOM Elements - Buttons
const viewBtn = document.getElementById('viewBtn');
const editBtn = document.getElementById('editBtn');
const rejectBtn = document.getElementById('rejectBtn');
const approveBtn = document.getElementById('approveBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Header Fields
const branchId = document.getElementById('branchId');
const branchName = document.getElementById('branchName');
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
const approvedAmountApplied = document.getElementById('approvedAmountApplied');
const approvedAmountRecommended = document.getElementById('approvedAmountRecommended');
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
rejectBtn.addEventListener('click', rejectAppraisal);
approveBtn.addEventListener('click', approewAppraisal);
editBtn.addEventListener('click', enableEdit);
saveBtn.addEventListener('click', saveAppraisal);
cancelBtn.addEventListener('click', cancelOperation);

// Initialize
function init() {
    disableEdit();
}

// Functions
async function viewAppraisal() {
    if (!branchId.value || !branchId.value.trim()) {
        showMessage('Please enter a Branch ID', 'warning');
        branchId.focus();
        return;
    }

    if (!applicationId.value || !applicationId.value.trim()) {
        showMessage('Please enter an Application ID', 'warning');
        applicationId.focus();
        return;
    }

    async function fetchAppraisalData() {
        try {
            const requestData = {
                OurBranchID: branchId.value.trim(),
                LogInBranchID: branchId.value.trim(), // Using same as OurBranchID
                ApplicationID: applicationId.value.trim(),
                RefNo: referenceNo.value ? parseInt(referenceNo.value) : 1,
                OperatorID: "web_portal", // Get from logged-in user context
                Direction: 1 // 1 for forward, -1 for backward navigation
            };

            console.log('🚀 Starting Loan Appraisal API request...');
            console.log('📋 Request Parameters:', requestData);
            
            showMessage('Loading appraisal data...', 'info');

            const result = await LoanAppraisalService.getWFLoanAppraisals(requestData);

            console.log('✅ API Call Complete');
            console.log('📊 Full Result Object:', result);
            console.log('📈 Success:', result.success);
            console.log('🔢 Response Code:', result.code);
            console.log('💬 Message:', result.message);
            console.log('📦 Data:', result.data);

            if (result.success) {
                // Backend returns Details02 array with appraisal data
                const appraisalData = result.data.Details02 || result.data.Details || result.data;
                
                console.log('🎯 Appraisal Data Found:', appraisalData);
                console.log('📏 Record Count:', appraisalData ? appraisalData.length : 0);
                
                if (appraisalData && appraisalData.length > 0) {
                    currentAppraisal = appraisalData[0];
                    loadAppraisalData(currentAppraisal);
                    showMessage(`✅ Appraisal loaded successfully`, 'success');
                    console.log('✨ Loaded appraisal data:', currentAppraisal);
                } else {
                    showMessage('ℹ️ No appraisal found for this application', 'info');
                    console.log('⚠️ No appraisal data returned from API');
                }
            } else {
                console.warn('❌ API returned error');
                console.warn('Error Code:', result.code);
                console.warn('Error Message:', result.message);
                
                // Handle specific error codes
                if (result.code === '091') {
                    showMessage('❌ Application not found. Please check and try again.', 'warning');
                } else {
                    showMessage(`❌ ${result.message || 'Failed to load appraisal'}`, 'error');
                }
            }
        } catch (error) {
            console.error('💥 Exception caught in fetchAppraisalData');
            console.error('Error Type:', error.name);
            console.error('Error Message:', error.message);
            console.error('Error Stack:', error.stack);
            
            showMessage('💥 Error loading appraisal: ' + error.message, 'error');
        }
    }
    
    fetchAppraisalData();
}

function enableEdit() {
    if (!currentAppraisal && !applicationId.value) {
        showMessage('Please select an application first.', 'warning');
        return;
    }
    
    isEditMode = true;
    enableFormFields();
    
    viewBtn.disabled = true;
    rejectBtn.disabled = false;
    approveBtn.disabled = false;
    cancelBtn.disabled = false;
    
    showMessage('Edit mode enabled', 'info');
}

function rejectAppraisal() {
    if (!currentAppraisal) {
        showMessage('No appraisal loaded to reject', 'warning');
        return;
    }
    
    if (confirm('Are you sure you want to reject this appraisal?')) {
        showMessage('Reject appraisal feature - connect to backend', 'info');
        // In real implementation, call backend API
        disableEdit();
    }
}

function approveAppraisal() {
    if (!validateForm()) {
        return;
    }
    
    if (confirm('Are you sure you want to approve this appraisal?')) {
        const appraisalData = {
            branchId: branchId.value,
            workflowTypeId: workflowTypeId.value,
            applicationId: applicationId.value,
            applicationDate: applicationDate.value,
            createNewAccount: createNewAccount.checked,
            existingAccountId: existingAccountId.value,
            loanAmountRecommended: loanAmountRecommended.value,
            termRecommended: termRecommended.value,
            repaymentFrequencyRecommended: repaymentFrequencyRecommended.value,
            repaymentTermRecommended: repaymentTermRecommended.value,
            approvedAmountRecommended: approvedAmountRecommended.value,
            markingRateRecommended: markingRateRecommended.value,
            interestRateRecommended: interestRateRecommended.value,
            accountClassRecommended: accountClassRecommended.value,
            remarks: remarks.value
        };
        
        showMessage('Approve appraisal feature - connect to backend', 'info');
        // In real implementation, this would call POST/PUT endpoint
        
        // After successful save
        disableEdit();
        currentAppraisal = appraisalData;
    }
    currentAppraisal = appraisalData;
}

function cancelOperation() {
    if (isEditMode) {
        if (confirm('Discard changes?')) {readonly');
    approvedAmountRecommended.removeAttribute('readonly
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
    termRecommended.removeAttribute('readonreadonly', true);
    approvedAmountRecommended.setAttribute('readonly', true);
    markingRateRecommended.setAttribute('readonly', true);
    interestRateRecommended.setAttribute('readonly', true);
    accountClassRecommended.setAttribute('disabled', true);
    remarks.setAttribute('readonly', true);
    createNewAccount.disabled = true;
    
    viewBtn.disabled = false;
    editBtn.disabled = false;
    rejectBtn.disabled = true;
    appro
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
    console.log('📝 Populating form with data:', data);
    
    // Header fields
    workflowTypeId.value = data.WFAdvTypeID || '';
    workflowTypeName.value = data.WFAdvType || '';
    
    if (data.ApplicationDate) {
        const appDate = new Date(data.ApplicationDate);
        applicationDate.value = appDate.toISOString().split('T')[0];
    }
    
    referenceNo.value = data.RefNo || '';
    
    // Recommendation Details - Applied values (from application)
    loanAmountApplied.value = data.LoanAmount || '';
    termApplied.value = data.Term || '';
    repaymentFrequencyApplied.value = data.LoanPeriod || '';
    repaymentTermApplied.value = data.RepaymentTerm || '';
    markingRateApplied.value = data.MarkingRate || '';
    interestRateApplied.value = data.InterestRate || '';
    accountClassApplied.value = data.AccountClassName || data.AccountClassID || '';
    
    // Existing Account Info
    createNewAccount.checked = data.CreateNewAccount || false;
    existingAccountId.value = data.ExistingAccountID || '';
    existingAccountName.value = data.ExistingAccountName || '';
    
    // If appraisal already exists, populate recommended fields
    // (Otherwise these remain empty for user to fill)
    if (data.AllowEditing === false && data.AppraisedBy) {
        // Already appraised - show recommended values
        loanAmountRecommended.value = data.LoanAmount || '';
        termRecommended.value = data.Term || '';
        markingRateRecommended.value = data.MarkingRate || '';
        interestRateRecommended.value = data.InterestRate || '';
        remarks.value = data.Remarks || '';
        
        // Map frequency ID to dropdown value
        if (data.RepaymentFrequencyID) {
            const frequencyMap = {
                'D': 'daily',
                'W': 'weekly',
                'BW': 'bi-weekly',
                'M': 'monthly',
                'Q': 'quarterly',
                'SA': 'semi-annually',
                'Y': 'yearly'
            };
            repaymentFrequencyRecommended.value = frequencyMap[data.RepaymentFrequencyID] || '';
        }
        
        // Set account class
        accountClassRecommended.value = data.AccountClassID || '';
    }
    
    // Additional Info
    interestRateType.value = data.InterestType || '';
    baseRate.value = data.BaseRate || '';
    loanType.value = 'Normal'; // Not in response, default value
    
    // Behind The Scene - these would come from Details01 (client data) if available
    // For now, keep them empty or readonly
    appraisedBy.value = data.AppraisedBy || '';
    
    if (data.AppraisedOn) {
        const appraisedDate = new Date(data.AppraisedOn);
        appraisedOn.value = appraisedDate.toLocaleString();
    }
    
    applicationStatus.value = data.RecordStatus || '';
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

// Initialize on load
init();

})();
