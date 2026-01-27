// Sample data for Center Bank Details
const bankAccountsData = [];

let currentMode = 'view'; // 'view', 'add', 'edit'
let selectedAccount = null;

document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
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

function loadBankAccounts() {
    const tbody = document.querySelector('.cm-lookup__table tbody');
    tbody.innerHTML = '';

    if (bankAccountsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-3 text-muted">No records to display.</td></tr>';
        return;
    }

    bankAccountsData.forEach(account => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${account.accountId}</td>
            <td>${account.institutionName}</td>
            <td>${account.branchId}</td>
            <td>${account.branchName}</td>
            <td>${account.balance}</td>
            <td>${account.titleOfAccount}</td>
            <td>${account.signatory}</td>
        `;
        row.addEventListener('click', () => selectAccount(account));
        tbody.appendChild(row);
    });
}

function selectAccount(account) {
    selectedAccount = account;
    populateForm(account);
    updateButtonStates();
}

function populateForm(account) {
    document.getElementById('AccountType').value = account.accountType;
    document.getElementById('InstitutionType').value = account.institutionType;
    document.getElementById('BankId').value = account.bankId;
    document.getElementById('InstitutionName').value = account.institutionName;
    document.getElementById('BranchId').value = account.branchId;
    document.getElementById('BranchName').value = account.branchName;
    document.getElementById('TitleOfAccount').value = account.titleOfAccount;
    document.getElementById('AccountId').value = account.accountId;
    document.getElementById('Signatory').value = account.signatory;
    document.getElementById('Balance').value = account.balance;
    document.getElementById('AdvanceAmount').value = account.advanceAmount;
    document.getElementById('Terms').value = account.terms;
    document.getElementById('MonthlyPayment').value = account.monthlyPayment;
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

function showMessage(message, type = 'info') {
    const messageEl = document.querySelector('.cu-message');
    if (messageEl) {
        messageEl.textContent = message;
        messageEl.className = 'cu-message';
        if (type === 'error') {
            messageEl.style.color = '#c60000';
        } else if (type === 'success') {
            messageEl.style.color = '#006600';
        }
    }
}