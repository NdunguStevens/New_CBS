// Loan Appraisal - Main JavaScript

(async function() {
    'use strict';

    // Load services
    const { ServiceLoader } = window;
    
    try {
        console.log('Loading Loan Approval services...');
        await ServiceLoader.loadCore();
        await ServiceLoader.loadLoanApprovalsService();
        console.log('Loan Approval services loaded successfully');
    } catch (error) {
        console.error('Error loading services:', error);
        alert('Failed to load required services. Please refresh the page.');
        return;
    }

    // Get services
    const LoanApprovalsService = window.LoanApprovalsService;

    if (!LoanApprovalsService) {
        console.error('LoanApprovalsService not found');
        alert('Loan Approvals Service not available. Please refresh the page.');
        return;
    }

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
    viewBtn.addEventListener('click', viewAppraisal);
    editBtn.addEventListener('click', enableEdit);
    rejectBtn.addEventListener('click', rejectAppraisal);
    approveBtn.addEventListener('click', approveAppraisal);
    cancelBtn.addEventListener('click', cancelOperation);

    // Initialize
    function init() {
        disableEdit();
        console.log('Loan Appraisal initialized');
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

        fetchAppraisalData();
    }

    async function fetchAppraisalData() {
        try {
            const requestData = {
                OurBranchID: branchId.value.trim(),
                LogInBranchID: branchId.value.trim(),
                ApplicationID: applicationId.value.trim(),
                RefNo: '1',
                OperatorID: 'OperatorID', // Should come from session
                Direction: '1'
            };

            console.log('Fetching approval data with request:', requestData);
            showMessage('Loading approval data...', 'info');

            const response = await LoanApprovalsService.getWFLoanApprovals(requestData);
            console.log('Approval response:', response);

            // Extract the actual data from CoreApi normalized response
            const apiData = response.data || response;
            console.log('Extracted API data:', apiData);

            if (apiData) {
                let clientData = null;
                let appData = null;

                // Get client data from Details01
                if (apiData.Details01 && apiData.Details01.length > 0) {
                    clientData = apiData.Details01[0];
                    console.log('Client Data from Details01:', clientData);
                }

                // Get application/appraisal data from Details02
                if (apiData.Details02 && apiData.Details02.length > 0) {
                    appData = apiData.Details02[0];
                    console.log('Application Data from Details02:', appData);
                }

                // Populate form with combined data
                if (clientData || appData) {
                    loadAppraisalData(clientData, appData);
                    currentAppraisal = { ...clientData, ...appData };
                    showMessage('Appraisal data loaded successfully', 'success');
                } else {
                    showMessage('No appraisal data found', 'info');
                }
            } else {
                showMessage('No data returned from server', 'info');
            }
        } catch (error) {
            console.error('Error fetching approval data:', error);
            showMessage('Error loading approval: ' + (error.message || 'Unknown error'), 'error');
        }
    }

    function loadAppraisalData(clientData, appData) {
        console.log('Populating form with data');
        console.log('Client Data:', clientData);
        console.log('Application Data:', appData);

        // Header fields (from Details02)
        if (appData) {
            if (appData.OurBranchID) branchId.value = appData.OurBranchID;
            if (appData.WFAdvTypeID) workflowTypeId.value = appData.WFAdvTypeID;
            if (appData.WFAdvType) workflowTypeName.value = appData.WFAdvType;
            if (appData.ApplicationID) applicationId.value = appData.ApplicationID;
            
            if (appData.ApplicationDate) {
                const appDate = new Date(appData.ApplicationDate);
                applicationDate.value = appDate.toISOString().split('T')[0];
            }

            // Existing Account Info
            createNewAccount.checked = appData.CreateNewAccount || false;
            if (appData.ExistingAccountID) existingAccountId.value = appData.ExistingAccountID;
            if (appData.ExistingAccountName) existingAccountName.value = appData.ExistingAccountName;

            // Applied values (from Details02)
            if (appData.LoanAmount) loanAmountApplied.value = appData.LoanAmount;
            if (appData.Term) termApplied.value = appData.Term;
            if (appData.LoanPeriod) repaymentFrequencyApplied.value = appData.LoanPeriod;
            if (appData.RepaymentTerm) repaymentTermApplied.value = appData.RepaymentTerm;
            if (appData.MarkingRate !== undefined) markingRateApplied.value = appData.MarkingRate;
            if (appData.InterestRate) interestRateApplied.value = appData.InterestRate;
            if (appData.AccountClassName) accountClassApplied.value = appData.AccountClassName;

            // Recommended values - initialize with applied values
            if (appData.LoanAmount) loanAmountRecommended.value = appData.LoanAmount;
            if (appData.Term) termRecommended.value = appData.Term;
            if (appData.MarkingRate !== undefined) markingRateRecommended.value = appData.MarkingRate;
            if (appData.InterestRate) interestRateRecommended.value = appData.InterestRate;
            if (appData.RepaymentTerm) repaymentTermRecommended.value = appData.RepaymentTerm;
            if (appData.Remarks) remarks.value = appData.Remarks;

            // Map frequency ID to dropdown
            if (appData.RepaymentFrequencyID) {
                const frequencyMap = {
                    'D': 'daily',
                    'W': 'weekly',
                    'BW': 'bi-weekly',
                    'M': 'monthly',
                    'Q': 'quarterly',
                    'SA': 'semi-annually',
                    'Y': 'yearly'
                };
                repaymentFrequencyRecommended.value = frequencyMap[appData.RepaymentFrequencyID] || '';
            }

            // Additional Info
            if (appData.InterestType) interestRateType.value = appData.InterestType;
            if (appData.BaseRate) baseRate.value = appData.BaseRate;
            
            // Appraisal Info
            if (appData.AppraisedBy) appraisedBy.value = appData.AppraisedBy;
            if (appData.AppraisedOn) {
                const appraisedDate = new Date(appData.AppraisedOn);
                appraisedOn.value = appraisedDate.toLocaleString();
            }
            if (appData.RecordStatus) applicationStatus.value = appData.RecordStatus;
        }

        // Behind The Scene (from Details01 - client data)
        if (clientData) {
            if (clientData.ClientID) clientId.value = clientData.ClientID;
            if (clientData.Address1) mailingAddress.value = clientData.Address1;
            if (clientData.City) city.value = clientData.City;
            if (clientData.Phone1) phone.value = clientData.Phone1;
            if (clientData.ProductID) productId.value = clientData.ProductID;
            if (clientData.CurrencyID) currencyId.value = clientData.CurrencyID;
            if (clientData.CollateralValue) collateralValue.value = clientData.CollateralValue;
            if (clientData.NoOfGuarantors !== undefined) noOfGuarantors.value = clientData.NoOfGuarantors;
            if (clientData.CalculationMethod) calculationMethod.value = clientData.CalculationMethod;
            if (clientData.LoanType) loanType.value = clientData.LoanType;
            if (clientData.WFAppStatus) applicationStatus.value = clientData.WFAppStatus;

            // Also use client data for applied values if not in appData
            if (!appData || !appData.LoanAmount) {
                if (clientData.LoanAmount) loanAmountApplied.value = clientData.LoanAmount;
            }
            if (!appData || !appData.Term) {
                if (clientData.LoanTerm) termApplied.value = clientData.LoanTerm;
            }
            if (!appData || !appData.InterestRate) {
                if (clientData.InterestRate) interestRateApplied.value = clientData.InterestRate;
            }
            if (!appData || !appData.AccountClassName) {
                if (clientData.AccountClassName) accountClassApplied.value = clientData.AccountClassName;
            }
        }
    }

    function enableEdit() {
        if (!currentAppraisal && !applicationId.value) {
            showMessage('Please load an application first.', 'warning');
            return;
        }

        isEditMode = true;
        enableFormFields();

        viewBtn.disabled = true;
        editBtn.disabled = true;
        rejectBtn.disabled = false;
        approveBtn.disabled = false;
        cancelBtn.disabled = false;

        showMessage('Edit mode enabled', 'info');
    }

    function enableFormFields() {
        // Enable recommended fields only
        loanAmountRecommended.removeAttribute('readonly');
        termRecommended.removeAttribute('readonly');
        repaymentFrequencyRecommended.removeAttribute('disabled');
        repaymentTermRecommended.removeAttribute('readonly');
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
        repaymentTermRecommended.setAttribute('readonly', true);
        markingRateRecommended.setAttribute('readonly', true);
        interestRateRecommended.setAttribute('readonly', true);
        accountClassRecommended.setAttribute('disabled', true);
        remarks.setAttribute('readonly', true);
        createNewAccount.disabled = true;

        viewBtn.disabled = false;
        editBtn.disabled = false;
        rejectBtn.disabled = true;
        approveBtn.disabled = true;
        cancelBtn.disabled = true;
    }

    function rejectAppraisal() {
        if (!currentAppraisal) {
            showMessage('No appraisal loaded to reject', 'warning');
            return;
        }

        if (confirm('Are you sure you want to reject this appraisal?')) {
            showMessage('Reject appraisal feature - connect to backend', 'info');
            // TODO: Call backend API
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
            // TODO: Call backend API

            // After successful save
            disableEdit();
            currentAppraisal = appraisalData;
        }
    }

    function cancelOperation() {
        if (isEditMode) {
            if (confirm('Discard changes?')) {
                disableEdit();
                if (currentAppraisal) {
                    loadAppraisalData(currentAppraisal, currentAppraisal);
                } else {
                    clearRecommendedFields();
                }
            }
        }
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

    // Spinner Controls
    window.incrementMarkingRate = function() {
        const currentValue = parseFloat(markingRateRecommended.value) || 0;
        markingRateRecommended.value = (currentValue + 0.1).toFixed(2);
    };

    window.decrementMarkingRate = function() {
        const currentValue = parseFloat(markingRateRecommended.value) || 0;
        if (currentValue > 0) {
            markingRateRecommended.value = (currentValue - 0.1).toFixed(2);
        }
    };

    function showMessage(message, type) {
        const icon = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };

        console.log(`${icon[type] || ''} ${message}`);
        alert(`${icon[type] || ''} ${message}`);
    }

    // Initialize on load
    init();

})();
