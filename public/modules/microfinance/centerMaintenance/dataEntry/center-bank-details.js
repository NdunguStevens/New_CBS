// Sample data for Center Bank Details
const bankAccountsData = [];

let currentMode = 'view'; // 'view', 'add', 'edit'
let selectedAccount = null;

/**
 * Parent context - Branch ID and Center ID from Center Maintenance
 */
let parentContext = {
  branchId: '',
  branchName: '',
  centerId: '',
  centerName: ''
};

document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    getParentContext();
    loadBankAccounts();
});

function initializeEventListeners() {
    // Main action buttons
    document.querySelectorAll('[data-cu-action]').forEach(btn => {
        btn.addEventListener('click', handleAction);
    });

    // Inline buttons
    document.querySelectorAll('[data-cbd-inline]').forEach(btn => {
        btn.addEventListener('click', handleInlineAction);
    });

    // Lookup buttons
    document.querySelectorAll('[data-cu-lookup]').forEach(btn => {
        btn.addEventListener('click', handleLookup);
    });

    // Title bar controls
    document.querySelectorAll('[data-cu-close]').forEach(btn => {
        btn.addEventListener('click', () => {
            window.parent.postMessage({ type: 'kairo-dataentry-close' }, '*');
        });
    });

    document.querySelectorAll('[data-cu-minimize]').forEach(btn => {
        btn.addEventListener('click', () => {
            // Handle minimize - send message to parent
            window.parent.postMessage({ type: 'kairo-dataentry-minimize' }, '*');
        });
    });

    document.querySelectorAll('[data-cu-refresh]').forEach(btn => {
        btn.addEventListener('click', () => {
            // Handle refresh - reload data
            loadBankAccounts();
            showMessage('Data refreshed', 'info');
        });
    });

    // Form inputs
    document.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('input', validateForm);
    });
}

function handleAction(event) {
    const action = event.target.dataset.cuAction;
    switch (action) {
        case 'add':
            addNewAccount();
            break;
        case 'edit':
            editAccount();
            break;
        case 'delete':
            deleteAccount();
            break;
        case 'save':
            saveAccount();
            break;
        case 'cancel':
            cancelOperation();
            break;
        case 'back':
            goBack();
            break;
    }
}

function handleInlineAction(event) {
    const action = event.target.dataset.cbdInline;
    switch (action) {
        case 'new':
            clearForm();
            break;
        case 'alter':
            // Similar to edit but inline
            break;
        case 'remove':
            removeAccount();
            break;
        case 'update':
            updateAccount();
            break;
        case 'clear':
            clearForm();
            break;
    }
}

function handleLookup(event) {
    const type = event.target.dataset.cuLookup;
    // Implement lookup functionality
    console.log('Lookup for:', type);
}

/**
 * Get parent context (Branch ID and Center ID) from Center Maintenance
 */
function getParentContext() {
    try {
        if (window.parent && window.parent !== window) {
            const parentDoc = window.parent.document;
            
            // Get Branch ID and Name
            parentContext.branchId = parentDoc.getElementById('branchId')?.value?.trim() || '';
            parentContext.branchName = parentDoc.getElementById('branchName')?.value?.trim() || '';
            
            // Get Center ID and Name
            parentContext.centerId = parentDoc.getElementById('centerId')?.value?.trim() || '';
            parentContext.centerName = parentDoc.getElementById('centerName')?.value?.trim() || '';
            
            console.log('[Center Bank Details] Parent context loaded:', parentContext);
            
            return true;
        }
    } catch (error) {
        console.warn('[Center Bank Details] Could not get parent context:', error);
        showMessage('Could not load parent context. Please ensure Branch and Center are selected.', 'error');
        return false;
    }
    return false;
}

/**
 * Validate parent context - ensure Branch ID and Center ID are available
 */
function validateParentContext() {
    if (!parentContext.branchId) {
        showMessage('Branch ID is required. Please select a branch in Center Maintenance first.', 'error');
        return false;
    }
    if (!parentContext.centerId) {
        showMessage('Center ID is required. Please select a center in Center Maintenance first.', 'error');
        return false;
    }
    return true;
}

/**
 * Ensure GroupService is loaded
 */
async function ensureGroupServiceLoaded() {
    if (window.GroupService) return true;

    try {
        if (window.ServiceLoader) {
            await window.ServiceLoader.loadCore();
            await window.ServiceLoader.loadScript('../../../../assets/js/services/microfinance/groupService.js');
            console.log('[Center Bank Details] GroupService loaded');
            return true;
        }
    } catch (error) {
        console.error('[Center Bank Details] Failed to load GroupService:', error);
    }
    return false;
}

async function loadBankAccounts() {
    const tbody = document.querySelector('.cm-lookup__table tbody');
    tbody.innerHTML = '<tr><td colspan="7" class="py-3 text-muted">Loading bank accounts...</td></tr>';

    // Validate parent context first
    if (!validateParentContext()) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-3 text-muted text-danger">Please select Branch and Center first.</td></tr>';
        return;
    }

    try {
        // Ensure GroupService is loaded
        const serviceLoaded = await ensureGroupServiceLoaded();
        if (!serviceLoaded) {
            tbody.innerHTML = '<tr><td colspan="7" class="py-3 text-muted text-danger">Failed to load required services.</td></tr>';
            showMessage('Failed to load GroupService', 'error');
            return;
        }

        // Prepare API request data
        const requestData = {
            GroupID: parentContext.centerId,
            OurBranchID: parentContext.branchId,
            OperatorID: "CSADM" // TODO: Get actual operator ID from session/context
        };

        console.log('[Center Bank Details] API Request:', requestData);
        
        // Make API call to get bank accounts
        const response = await window.GroupService.getGroupBankAccounts(requestData);
        console.log('[Center Bank Details] API Response:', response);

        // Clear the array and populate with server data
        bankAccountsData.length = 0;
        
        // Check if response has data - look for Details01 array
        if (response && response.success && response.data && response.data.Details01 && Array.isArray(response.data.Details01) && response.data.Details01.length > 0) {
            // Populate bankAccountsData with server response
            bankAccountsData.push(...response.data.Details01);
            
            // Clear loading message
            tbody.innerHTML = '';
            
            // Populate table with data
            response.data.Details01.forEach(account => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${account.AccountID || ''}</td>
                    <td>${account.InstitutionName || ''}</td>
                    <td>${account.BranchID || ''}</td>
                    <td>${account.BranchName || ''}</td>
                    <td>${account.Balance || '0.00'}</td>
                    <td>${account.TitleOfAccount || ''}</td>
                    <td>${account.Signatory || ''}</td>
                `;
                row.addEventListener('click', () => selectAccount(account));
                tbody.appendChild(row);
            });
            
            showMessage(`Loaded ${response.data.Details01.length} bank accounts`, 'success');
            
            // If data exists: Edit, Delete, Back buttons active - others disabled
            setButtonStatesForDataExists();
        } else {
            // No data found: Add and Back buttons active - others disabled
            tbody.innerHTML = '<tr><td colspan="7" class="py-3 text-muted">No bank accounts found for this center.</td></tr>';
            showMessage('No bank accounts found for this center', 'info');
            
            // If no data: Add and Back buttons active - others disabled
            setButtonStatesForNoData();
        }

    } catch (error) {
        console.error('[Center Bank Details] Error loading bank accounts:', error);
        tbody.innerHTML = '<tr><td colspan="7" class="py-3 text-muted text-danger">Error loading bank accounts. Please try again.</td></tr>';
        showMessage('Failed to load bank accounts: ' + (error.message || 'Unknown error'), 'error');
    }
}

function selectAccount(account) {
    selectedAccount = account;
    populateForm(account);
    updateButtonStates();
}

function populateForm(account) {
    document.getElementById('AccountType').value = account.ProductTypeID || '';
    document.getElementById('InstitutionType').value = account.InstitutionTypeID || '';
    document.getElementById('BankId').value = account.BankID || '';
    document.getElementById('InstitutionName').value = account.InstitutionName || '';
    document.getElementById('BranchId').value = account.BranchID || '';
    document.getElementById('BranchName').value = account.BranchName || '';
    document.getElementById('TitleOfAccount').value = account.TitleOfAccount || '';
    document.getElementById('AccountId').value = account.AccountID || '';
    document.getElementById('Signatory').value = account.Signatory || '';
    document.getElementById('Balance').value = account.Balance || '';
    document.getElementById('AdvanceAmount').value = account.AdvanceAmount || '';
    document.getElementById('Terms').value = account.Term || '';
    document.getElementById('MonthlyPayment').value = account.MonthlyPayment || '';
}

function clearForm() {
    document.querySelectorAll('input, select').forEach(input => {
        input.value = '';
    });
    document.getElementById('AccountType').value = '--Select--';
    document.getElementById('InstitutionType').value = '--Select--';
    selectedAccount = null;
    updateButtonStates();
}

function addNewAccount() {
    currentMode = 'add';
    clearForm();
    updateButtonStates();
}

function editAccount() {
    if (!selectedAccount) return;
    currentMode = 'edit';
    updateButtonStates();
}

function deleteAccount() {
    if (!selectedAccount) return;
    if (confirm('Are you sure you want to delete this account?')) {
        const index = bankAccountsData.findIndex(acc => acc.accountId === selectedAccount.accountId);
        if (index > -1) {
            bankAccountsData.splice(index, 1);
            loadBankAccounts();
            clearForm();
            showMessage('Account deleted successfully', 'success');
        }
    }
}

function saveAccount() {
    const formData = getFormData();
    if (!validateFormData(formData)) return;

    if (currentMode === 'add') {
        bankAccountsData.push(formData);
        showMessage('Account added successfully', 'success');
    } else if (currentMode === 'edit' && selectedAccount) {
        const index = bankAccountsData.findIndex(acc => acc.accountId === selectedAccount.accountId);
        if (index > -1) {
            bankAccountsData[index] = formData;
            showMessage('Account updated successfully', 'success');
        }
    }

    loadBankAccounts();
    currentMode = 'view';
    updateButtonStates();
}

function updateAccount() {
    saveAccount();
}

function removeAccount() {
    deleteAccount();
}

function cancelOperation() {
    currentMode = 'view';
    if (selectedAccount) {
        populateForm(selectedAccount);
    } else {
        clearForm();
    }
    updateButtonStates();
}

function goBack() {
    // Implement navigation back
    console.log('Go back');
}

function getFormData() {
    return {
        accountId: document.getElementById('AccountId').value,
        accountType: document.getElementById('AccountType').value,
        institutionType: document.getElementById('InstitutionType').value,
        bankId: document.getElementById('BankId').value,
        institutionName: document.getElementById('InstitutionName').value,
        branchId: document.getElementById('BranchId').value,
        branchName: document.getElementById('BranchName').value,
        titleOfAccount: document.getElementById('TitleOfAccount').value,
        signatory: document.getElementById('Signatory').value,
        balance: document.getElementById('Balance').value,
        advanceAmount: document.getElementById('AdvanceAmount').value,
        terms: document.getElementById('Terms').value,
        monthlyPayment: document.getElementById('MonthlyPayment').value
    };
}

function validateFormData(data) {
    // Basic validation
    if (!data.accountId || !data.institutionName) {
        showMessage('Please fill in required fields', 'error');
        return false;
    }
    return true;
}

function validateForm() {
    // Real-time validation if needed
}

function updateButtonStates() {
    const hasSelection = !!selectedAccount;
    const isEditing = currentMode === 'add' || currentMode === 'edit';

    // Main buttons
    document.querySelector('[data-cu-action="edit"]').disabled = !hasSelection;
    document.querySelector('[data-cu-action="delete"]').disabled = !hasSelection;
    document.querySelector('[data-cu-action="save"]').disabled = !isEditing;
    document.querySelector('[data-cu-action="cancel"]').disabled = !isEditing;

    // Inline buttons
    document.querySelector('[data-cbd-inline="alter"]').disabled = !hasSelection;
    document.querySelector('[data-cbd-inline="remove"]').disabled = !hasSelection;
    document.querySelector('[data-cbd-inline="update"]').disabled = !isEditing;
}

/**
 * Set button states when data exists - Edit, Delete, Back active; others disabled
 */
function setButtonStatesForDataExists() {
    // Main buttons
    document.querySelector('[data-cu-action="add"]').disabled = true;
    document.querySelector('[data-cu-action="edit"]').disabled = false;
    document.querySelector('[data-cu-action="delete"]').disabled = false;
    document.querySelector('[data-cu-action="save"]').disabled = true;
    document.querySelector('[data-cu-action="cancel"]').disabled = true;
    document.querySelector('[data-cu-action="back"]').disabled = false;

    // Inline buttons
    document.querySelector('[data-cbd-inline="new"]').disabled = true;
    document.querySelector('[data-cbd-inline="alter"]').disabled = false;
    document.querySelector('[data-cbd-inline="remove"]').disabled = false;
    document.querySelector('[data-cbd-inline="update"]').disabled = true;
    document.querySelector('[data-cbd-inline="clear"]').disabled = true;
}

/**
 * Set button states when no data exists - Add and Back active; others disabled
 */
function setButtonStatesForNoData() {
    // Main buttons
    document.querySelector('[data-cu-action="add"]').disabled = false;
    document.querySelector('[data-cu-action="edit"]').disabled = true;
    document.querySelector('[data-cu-action="delete"]').disabled = true;
    document.querySelector('[data-cu-action="save"]').disabled = true;
    document.querySelector('[data-cu-action="cancel"]').disabled = true;
    document.querySelector('[data-cu-action="back"]').disabled = false;

    // Inline buttons
    document.querySelector('[data-cbd-inline="new"]').disabled = false;
    document.querySelector('[data-cbd-inline="alter"]').disabled = true;
    document.querySelector('[data-cbd-inline="remove"]').disabled = true;
    document.querySelector('[data-cbd-inline="update"]').disabled = true;
    document.querySelector('[data-cbd-inline="clear"]').disabled = false;
}

function showMessage(message, type = 'info') {
    // Try to use parent snackbar if available
    if (window.parent && window.parent.showSnackbar) {
        window.parent.showSnackbar(message, type);
    } else {
        console.log(`[Center Bank Details] ${type.toUpperCase()}: ${message}`);
    }
    
    // Also update local message element
    const messageEl = document.querySelector('.cu-message');
    if (messageEl) {
        messageEl.textContent = message;
        messageEl.className = 'cu-message';
        if (type === 'error') {
            messageEl.style.color = '#c60000';
        } else if (type === 'success') {
            messageEl.style.color = '#006600';
        } else {
            messageEl.style.color = '#333';
        }
    }
}