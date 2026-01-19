// Client Limit - Main JavaScript
// Limits & Collateral Module

// DOM Elements - Action Buttons
const btnView = document.getElementById('btnView');
const btnVerify = document.getElementById('btnVerify');
const btnAdd = document.getElementById('btnAdd');
const btnEdit = document.getElementById('btnEdit');
const btnSave = document.getElementById('btnSave');
const btnWithdraw = document.getElementById('btnWithdraw');
const btnCancel = document.getElementById('btnCancel');

// Form State
let currentMode = 'view'; // 'view', 'add', 'edit', 'verify'
let currentData = null;
let isDirty = false;

// Event Listeners - Action Buttons
if (btnView) btnView.addEventListener('click', () => switchMode('view'));
if (btnVerify) btnVerify.addEventListener('click', () => switchMode('verify'));
if (btnAdd) btnAdd.addEventListener('click', () => switchMode('add'));
if (btnEdit) btnEdit.addEventListener('click', () => switchMode('edit'));
if (btnSave) btnSave.addEventListener('click', saveClientLimit);
if (btnWithdraw) btnWithdraw.addEventListener('click', withdrawClientLimit);
if (btnCancel) btnCancel.addEventListener('click', cancelOperation);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    switchMode('add');
    
    // Attach search button listeners
    const searchButtons = document.querySelectorAll('.btn[aria-label*="Search"]');
    searchButtons.forEach(btn => {
        btn.addEventListener('click', handleSearch);
    });
});

function switchMode(mode) {
    currentMode = mode;
    updateUIForMode();
}

function updateUIForMode() {
    const isView = currentMode === 'view';
    const isAdd = currentMode === 'add';
    const isEdit = currentMode === 'edit';
    const isVerify = currentMode === 'verify';

    // Enable/Disable buttons
    if (btnView) btnView.disabled = isView;
    if (btnVerify) btnVerify.disabled = isVerify;
    if (btnAdd) btnAdd.disabled = isAdd;
    if (btnEdit) btnEdit.disabled = isEdit || isAdd;
    if (btnSave) btnSave.disabled = isView;
    if (btnWithdraw) btnWithdraw.disabled = isView || isAdd;
    if (btnCancel) btnCancel.disabled = isView;

    // Enable/Disable search buttons based on mode
    const searchButtons = document.querySelectorAll('.btn[aria-label*="Search"]');
    searchButtons.forEach(btn => {
        btn.disabled = isView || isVerify;
    });

    // Enable/Disable form fields based on mode
    const formFields = document.querySelectorAll('.form-control, .form-select');
    formFields.forEach(field => {
        if (field.closest('.cl-behind-grid') || field.closest('.scl-behind-grid')) {
            // Behind the scene fields are always readonly
            field.setAttribute('readonly', 'true');
            field.disabled = field.tagName === 'SELECT';
        } else {
            if (isView || isVerify) {
                field.setAttribute('readonly', 'true');
                field.disabled = field.tagName === 'SELECT';
            } else {
                field.removeAttribute('readonly');
                field.disabled = false;
            }
        }
    });

    if (isAdd) {
        clearForm();
    }
}

function loadClientLimit() {
    showMessage('Loading client limit...', 'info');
    // In a real application, this would fetch data from the backend
}

function saveClientLimit() {
    if (!validateForm()) {
        return;
    }

    showMessage(`${currentMode === 'add' ? 'Creating' : 'Updating'} client limit...`, 'info');

    // In a real application, this would save to the backend
    setTimeout(() => {
        showMessage(`Client limit ${currentMode === 'add' ? 'created' : 'updated'} successfully`, 'success');
        isDirty = false;
        switchMode('view');
    }, 500);
}

function withdrawClientLimit() {
    if (confirm('Are you sure you want to withdraw this client limit?')) {
        showMessage('Withdrawing client limit...', 'info');
        
        // In a real application, this would update the backend
        setTimeout(() => {
            showMessage('Client limit withdrawn successfully', 'success');
            switchMode('view');
        }, 500);
    }
}

function cancelOperation() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Are you sure you want to cancel?')) {
            return;
        }
    }

    isDirty = false;
    switchMode('view');
    showMessage('Operation cancelled', 'info');
}

function validateForm() {
    const requiredFields = [
        { field: document.getElementById('BranchId'), name: 'Branch ID' },
        { field: document.getElementById('LimitId'), name: 'Limit ID' },
        { field: document.getElementById('ClientId'), name: 'Client ID' },
        { field: document.getElementById('LimitLevel'), name: 'Limit Level' },
        { field: document.getElementById('EffectiveDate'), name: 'Effective Date' },
        { field: document.getElementById('SanctionedDate'), name: 'Sanctioned Date' },
        { field: document.getElementById('DpDefinition'), name: 'DP Definition' }
    ];

    // Remove previous validation states
    requiredFields.forEach(({ field }) => {
        if (field) {
            field.classList.remove('is-invalid');
            field.classList.remove('is-valid');
        }
    });

    // Validate each field
    let isValid = true;
    let firstInvalidField = null;

    for (const { field, name } of requiredFields) {
        if (!field) continue;
        
        const value = field.value ? field.value.trim() : '';
        
        // Check if empty or has placeholder value
        if (!value || value === '' || value === '--Select--') {
            field.classList.add('is-invalid');
            if (!firstInvalidField) {
                firstInvalidField = field;
                showMessage(`${name} is required`, 'error');
            }
            isValid = false;
        }
    }

    if (firstInvalidField) {
        firstInvalidField.focus();
    }

    return isValid;
}

function handleSearch(event) {
    const button = event.currentTarget;
    const ariaLabel = button.getAttribute('aria-label');
    
    // Search buttons should only work in add or edit mode
    if (currentMode === 'view' || currentMode === 'verify') {
        showMessage('Please switch to Add or Edit mode to search', 'warning');
        return;
    }
    
    showMessage(`${ariaLabel} feature - connect to backend`, 'info');
    // In a real application, this would open a search dialog
}

function clearForm() {
    const formFields = document.querySelectorAll('.form-control, .form-select');
    formFields.forEach(field => {
        if (field.type === 'checkbox') {
            field.checked = false;
        } else {
            field.value = '';
        }
    });
    
    currentData = null;
    isDirty = false;
}

function showMessage(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // In a real application, this would show a toast notification
}
