// Premature Clear Effect - Main JavaScript

// DOM Elements
const viewBtn = document.getElementById('viewBtn');
const editBtn = document.getElementById('editBtn');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Form Elements
const branchId = document.getElementById('branchId');
const branchName = document.getElementById('branchName');
const accountId = document.getElementById('accountId');
const searchBranchBtn = document.getElementById('searchBranchBtn');
const searchAccountBtn = document.getElementById('searchAccountBtn');

// Table Elements
const chequesTableBody = document.getElementById('chequesTableBody');

// Data Storage
let cheques = [];
let isEditMode = false;

// Event Listeners
viewBtn.addEventListener('click', viewCheques);
editBtn.addEventListener('click', enableEdit);
saveBtn.addEventListener('click', saveCheques);
cancelBtn.addEventListener('click', cancelOperation);
searchBranchBtn.addEventListener('click', searchBranch);
searchAccountBtn.addEventListener('click', searchAccount);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    disableEdit();
    renderTable();
});

function viewCheques() {
    if (!accountId.value.trim()) {
        showMessage('Please enter an Account ID', 'warning');
        return;
    }

    // In a real application, this would fetch cheques from the backend
    showMessage('Loading cheques...', 'info');
    
    // Clear current data
    cheques = [];
    renderTable();
}

function enableEdit() {
    if (cheques.length === 0) {
        showMessage('No records to edit. Please view cheques first.', 'warning');
        return;
    }

    isEditMode = true;
    accountId.disabled = false;
    viewBtn.disabled = false;
    editBtn.disabled = true;
    saveBtn.disabled = false;
    
    showMessage('Edit mode enabled', 'info');
}

function disableEdit() {
    isEditMode = false;
    accountId.disabled = false;
    viewBtn.disabled = false;
    editBtn.disabled = false;
    saveBtn.disabled = true;
}

function saveCheques() {
    if (!accountId.value.trim()) {
        showMessage('Please enter an Account ID', 'warning');
        return;
    }

    if (confirm('Are you sure you want to save the changes?')) {
        // In a real application, this would save data to backend
        showMessage('Changes saved successfully', 'success');
        disableEdit();
    }
}

function cancelOperation() {
    if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
            disableEdit();
            // Reload original data
            cheques = [];
            renderTable();
            showMessage('Operation cancelled', 'info');
        }
    } else {
        // Reset form
        branchId.value = '0101';
        branchName.value = 'Head Office';
        accountId.value = '';
        cheques = [];
        renderTable();
        showMessage('Form reset successfully', 'info');
    }
}

function searchBranch() {
    // Branch search functionality - to be implemented with real data
    showMessage('Branch search feature - connect to backend', 'info');
}

function searchAccount() {
    if (!accountId.value.trim()) {
        showMessage('Please enter an Account ID', 'warning');
        return;
    }

    // Account search functionality - to be implemented with real data
    showMessage('Account search feature - connect to backend', 'info');
}

function renderTable() {
    chequesTableBody.innerHTML = '';

    if (cheques.length === 0) {
        chequesTableBody.innerHTML = `
            <tr class="empty-row">
                <td colspan="6">No records to display.</td>
            </tr>
        `;
        return;
    }

    cheques.forEach((cheque) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${cheque.chequeId}</td>
            <td>${cheque.chequeDate}</td>
            <td>${cheque.valueDate}</td>
            <td>${formatCurrency(cheque.amount)}</td>
            <td>${cheque.accountId}</td>
            <td>${cheque.bankName}</td>
        `;
        chequesTableBody.appendChild(row);
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function showMessage(message, type) {
    // Simple alert for now - can be replaced with toast notifications
    const icon = {
        success: '✓',
        error: '✗',
        warning: '⚠',
        info: 'ℹ'
    };

    alert(`${icon[type] || ''} ${message}`);
}
