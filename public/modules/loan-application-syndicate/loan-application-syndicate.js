/**
 * Loan Application Syndicate Module - JavaScript
 * Following Kairo Banking Application Standards
 */

(function() {
    'use strict';

    // State Management Variables
    let isEditMode = false;
    let currentRecord = null;
    let bankSyndicateData = [];
    let selectedBankIndex = null;

    // DOM Elements
    const elements = {
        // Branch and Application
        branchId: document.getElementById('branchId'),
        branchName: document.getElementById('branchName'),
        applicationId: document.getElementById('applicationId'),
        date: document.getElementById('date'),
        
        // Client and Product
        clientBranchId: document.getElementById('clientBranchId'),
        clientBranchName: document.getElementById('clientBranchName'),
        clientId: document.getElementById('clientId'),
        productId: document.getElementById('productId'),
        mainRepaymentAccountId: document.getElementById('mainRepaymentAccountId'),
        donorId: document.getElementById('donorId'),
        
        // Loan Details
        loanPurpose: document.getElementById('loanPurpose'),
        lineOfBusiness: document.getElementById('lineOfBusiness'),
        officerId: document.getElementById('officerId'),
        loanAmount: document.getElementById('loanAmount'),
        currencyId: document.getElementById('currencyId'),
        term: document.getElementById('term'),
        interestRate: document.getElementById('interestRate'),
        commissionRate: document.getElementById('commissionRate'),
        taxRate: document.getElementById('taxRate'),
        effectiveRate: document.getElementById('effectiveRate'),
        disbursementDate: document.getElementById('disbursementDate'),
        monthlyProfit: document.getElementById('monthlyProfit'),
        monthlyTurnOver: document.getElementById('monthlyTurnOver'),
        totalAssets: document.getElementById('totalAssets'),
        businessLocation: document.getElementById('businessLocation'),
        businessStatus: document.getElementById('businessStatus'),
        startupCapitalCollateral: document.getElementById('startupCapitalCollateral'),
        spread: document.getElementById('spread'),
        loanLimitType: document.getElementById('loanLimitType'),
        fileNumber: document.getElementById('fileNumber'),
        applicationStatus: document.getElementById('applicationStatus'),
        salesOfficer: document.getElementById('salesOfficer'),
        
        // Bank Syndicate
        bankId: document.getElementById('bankId'),
        percentage: document.getElementById('percentage'),
        
        // Action Buttons
        moreInfoBtn: document.getElementById('moreInfoBtn'),
        viewBtn: document.getElementById('viewBtn'),
        addBtn: document.getElementById('addBtn'),
        editBtn: document.getElementById('editBtn'),
        deleteBtn: document.getElementById('deleteBtn'),
        saveBtn: document.getElementById('saveBtn'),
        
        // Bank Action Buttons
        newBtn: document.getElementById('newBtn'),
        alterBtn: document.getElementById('alterBtn'),
        removeBtn: document.getElementById('removeBtn'),
        updateBtn: document.getElementById('updateBtn'),
        clearBtn: document.getElementById('clearBtn'),
        
        // Search Buttons
        searchBranchBtn: document.getElementById('searchBranchBtn'),
        searchApplicationBtn: document.getElementById('searchApplicationBtn'),
        searchClientBranchBtn: document.getElementById('searchClientBranchBtn'),
        searchClientBtn: document.getElementById('searchClientBtn'),
        searchProductBtn: document.getElementById('searchProductBtn'),
        searchAccountBtn: document.getElementById('searchAccountBtn'),
        searchDonorBtn: document.getElementById('searchDonorBtn'),
        searchOfficerBtn: document.getElementById('searchOfficerBtn'),
        searchSalesOfficerBtn: document.getElementById('searchSalesOfficerBtn'),
        searchBankBtn: document.getElementById('searchBankBtn'),
        
        // Table
        bankTableBody: document.getElementById('bankTableBody'),
        
        // Status Message
        statusMessage: document.getElementById('statusMessage')
    };

    // Initialize Module
    function init() {
        attachEventListeners();
        disableFormFields();
        setDefaultDate();
        loadInitialData();
    }

    // Attach Event Listeners
    function attachEventListeners() {
        // Main Action Buttons
        elements.moreInfoBtn.addEventListener('click', handleMoreInfo);
        elements.viewBtn.addEventListener('click', handleView);
        elements.addBtn.addEventListener('click', handleAdd);
        elements.editBtn.addEventListener('click', handleEdit);
        elements.deleteBtn.addEventListener('click', handleDelete);
        elements.saveBtn.addEventListener('click', handleSave);
        
        // Bank Action Buttons
        elements.newBtn.addEventListener('click', handleBankNew);
        elements.alterBtn.addEventListener('click', handleBankAlter);
        elements.removeBtn.addEventListener('click', handleBankRemove);
        elements.updateBtn.addEventListener('click', handleBankUpdate);
        elements.clearBtn.addEventListener('click', handleBankClear);
        
        // Search Buttons
        elements.searchBranchBtn.addEventListener('click', () => searchRecord('branch'));
        elements.searchApplicationBtn.addEventListener('click', () => searchRecord('application'));
        elements.searchClientBranchBtn.addEventListener('click', () => searchRecord('clientBranch'));
        elements.searchClientBtn.addEventListener('click', () => searchRecord('client'));
        elements.searchProductBtn.addEventListener('click', () => searchRecord('product'));
        elements.searchAccountBtn.addEventListener('click', () => searchRecord('account'));
        elements.searchDonorBtn.addEventListener('click', () => searchRecord('donor'));
        elements.searchOfficerBtn.addEventListener('click', () => searchRecord('officer'));
        elements.searchSalesOfficerBtn.addEventListener('click', () => searchRecord('salesOfficer'));
        elements.searchBankBtn.addEventListener('click', () => searchRecord('bank'));
        
        // Table Row Selection
        elements.bankTableBody.addEventListener('click', handleBankRowSelection);
        
        // Enter Key Navigation
        document.querySelectorAll('.form-input:not([readonly])').forEach(input => {
            input.addEventListener('keydown', handleEnterKey);
        });
    }

    // Set Default Date
    function setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        elements.date.value = today;
    }

    // Handle Enter Key
    function handleEnterKey(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            const inputs = Array.from(document.querySelectorAll('.form-input:not([readonly]):not([disabled]), .form-select:not([disabled])'));
            const currentIndex = inputs.indexOf(event.target);
            if (currentIndex < inputs.length - 1) {
                inputs[currentIndex + 1].focus();
            }
        }
    }

    // CRUD Operations
    function handleMoreInfo() {
        showStatusMessage('More Info functionality to be implemented.', 'info');
    }

    function handleView() {
        if (!elements.applicationId.value) {
            showStatusMessage('Please enter an Application ID to view.', 'warning');
            elements.applicationId.focus();
            return;
        }
        
        showStatusMessage('Loading application data...', 'info');
        // TODO: Fetch from backend
        disableFormFields();
        updateButtonStates(true, false, false);
    }

    function handleAdd() {
        clearForm();
        enableFormFields();
        isEditMode = true;
        updateButtonStates(false, false, true);
        elements.branchId.focus();
        showStatusMessage('Ready to add new loan application syndicate.', 'info');
    }

    function handleEdit() {
        if (!currentRecord) {
            showStatusMessage('Please view a record first before editing.', 'warning');
            return;
        }
        enableFormFields();
        isEditMode = true;
        updateButtonStates(false, false, true);
        showStatusMessage('Edit mode enabled.', 'info');
    }

    function handleDelete() {
        if (!currentRecord) {
            showStatusMessage('Please select a record to delete.', 'warning');
            return;
        }
        
        if (confirm('Are you sure you want to delete this record?')) {
            // TODO: Delete record via backend
            showStatusMessage('Record deleted successfully.', 'success');
            clearForm();
            updateButtonStates(false, false, false);
        }
    }

    function handleSave() {
        if (!validateForm()) {
            return;
        }
        
        // TODO: Save to backend
        showStatusMessage('Record saved successfully.', 'success');
        disableFormFields();
        isEditMode = false;
        updateButtonStates(true, false, false);
    }

    // Bank Syndicate Operations
    function handleBankNew() {
        elements.bankId.value = '';
        elements.percentage.value = '';
        selectedBankIndex = null;
        elements.bankId.focus();
    }

    function handleBankAlter() {
        if (selectedBankIndex === null) {
            showStatusMessage('Please select a bank record to alter.', 'warning');
            return;
        }
        
        const bank = bankSyndicateData[selectedBankIndex];
        elements.bankId.value = bank.bankId;
        elements.percentage.value = bank.percentage;
    }

    function handleBankRemove() {
        if (selectedBankIndex === null) {
            showStatusMessage('Please select a bank record to remove.', 'warning');
            return;
        }
        
        if (confirm('Are you sure you want to remove this bank?')) {
            bankSyndicateData.splice(selectedBankIndex, 1);
            populateBankTable();
            handleBankClear();
            showStatusMessage('Bank removed successfully.', 'success');
        }
    }

    function handleBankUpdate() {
        if (!elements.bankId.value || !elements.percentage.value) {
            showStatusMessage('Please enter Bank ID and Percentage.', 'warning');
            return;
        }
        
        const bankData = {
            bankId: elements.bankId.value,
            bankName: 'Bank Name', // TODO: Get from backend
            percentage: elements.percentage.value
        };
        
        if (selectedBankIndex !== null) {
            bankSyndicateData[selectedBankIndex] = bankData;
            showStatusMessage('Bank updated successfully.', 'success');
        } else {
            bankSyndicateData.push(bankData);
            showStatusMessage('Bank added successfully.', 'success');
        }
        
        populateBankTable();
        handleBankClear();
    }

    function handleBankClear() {
        elements.bankId.value = '';
        elements.percentage.value = '';
        selectedBankIndex = null;
        
        // Remove selection from table
        elements.bankTableBody.querySelectorAll('tr').forEach(row => {
            row.classList.remove('selected');
        });
    }

    // Handle Bank Row Selection
    function handleBankRowSelection(event) {
        const row = event.target.closest('tr');
        if (!row || row.classList.contains('no-records')) return;
        
        elements.bankTableBody.querySelectorAll('tr').forEach(r => {
            r.classList.remove('selected');
        });
        
        row.classList.add('selected');
        selectedBankIndex = parseInt(row.dataset.index);
        
        const bank = bankSyndicateData[selectedBankIndex];
        elements.bankId.value = bank.bankId;
        elements.percentage.value = bank.percentage;
    }

    // Populate Bank Table
    function populateBankTable() {
        elements.bankTableBody.innerHTML = '';
        
        if (bankSyndicateData.length === 0) {
            elements.bankTableBody.innerHTML = `
                <tr class="no-records">
                    <td colspan="3">No records to display.</td>
                </tr>
            `;
            return;
        }
        
        bankSyndicateData.forEach((bank, index) => {
            const row = document.createElement('tr');
            row.dataset.index = index;
            row.innerHTML = `
                <td>${bank.bankId}</td>
                <td>${bank.bankName}</td>
                <td>${bank.percentage}</td>
            `;
            elements.bankTableBody.appendChild(row);
        });
    }

    // Search Record
    function searchRecord(type) {
        showStatusMessage(`Search ${type} functionality to be implemented.`, 'info');
        
        // Simulate search
        switch(type) {
            case 'branch':
                if (elements.branchId.value === '0325') {
                    elements.branchName.value = 'Tillil';
                }
                break;
            case 'clientBranch':
                if (elements.clientBranchId.value === '0325') {
                    elements.clientBranchName.value = 'Tillil';
                }
                break;
        }
    }

    // Form Validation
    function validateForm() {
        if (!elements.branchId.value) {
            showStatusMessage('Branch ID is required.', 'error');
            elements.branchId.focus();
            return false;
        }
        
        if (!elements.applicationId.value) {
            showStatusMessage('Application ID is required.', 'error');
            elements.applicationId.focus();
            return false;
        }
        
        return true;
    }

    // Enable/Disable Form Fields
    function enableFormFields() {
        document.querySelectorAll('.form-input:not([readonly]), .form-select').forEach(field => {
            field.disabled = false;
        });
    }

    function disableFormFields() {
        document.querySelectorAll('.form-input:not([readonly]), .form-select').forEach(field => {
            field.disabled = true;
        });
    }

    // Update Button States
    function updateButtonStates(hasRecord, canEdit, isSaving) {
        elements.editBtn.disabled = !hasRecord || isSaving;
        elements.deleteBtn.disabled = !hasRecord || isSaving;
        elements.saveBtn.disabled = !isSaving;
    }

    // Clear Form
    function clearForm() {
        document.querySelectorAll('.form-input').forEach(input => {
            if (!input.hasAttribute('readonly')) {
                input.value = '';
            }
        });
        
        document.querySelectorAll('.form-select').forEach(select => {
            select.selectedIndex = 0;
        });
        
        setDefaultDate();
        bankSyndicateData = [];
        populateBankTable();
        currentRecord = null;
        isEditMode = false;
    }

    // Load Initial Data
    function loadInitialData() {
        console.log('Loan Application Syndicate module initialized');
    }

    // Show Status Message
    function showStatusMessage(message, type = 'info') {
        elements.statusMessage.textContent = message;
        elements.statusMessage.className = `status-message ${type}`;
        elements.statusMessage.style.display = 'block';
        
        setTimeout(() => {
            elements.statusMessage.style.display = 'none';
        }, 5000);
    }

    // Initialize on DOM Ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
