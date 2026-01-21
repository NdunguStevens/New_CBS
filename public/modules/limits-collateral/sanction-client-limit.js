// Sanction Client Limit - Main JavaScript
// Limits & Collateral Module

// DOM Elements - Action Buttons
const btnView = document.getElementById('btnView');
const btnAdd = document.getElementById('btnAdd');
const btnEdit = document.getElementById('btnEdit');
const btnSave = document.getElementById('btnSave');
const btnReject = document.getElementById('btnReject');
const btnCancel = document.getElementById('btnCancel');
const btnPrevious = document.getElementById('btnPrevious');
const btnNext = document.getElementById('btnNext');

// Form State
let currentMode = 'view'; // 'view', 'add', 'edit'
let currentData = null;
let isDirty = false;

// Event Listeners - Action Buttons
if (btnView) btnView.addEventListener('click', () => switchMode('view'));
if (btnAdd) btnAdd.addEventListener('click', () => switchMode('add'));
if (btnEdit) btnEdit.addEventListener('click', () => switchMode('edit'));
if (btnSave) btnSave.addEventListener('click', saveSanctionClientLimit);
if (btnReject) btnReject.addEventListener('click', rejectSanctionClientLimit);
if (btnCancel) btnCancel.addEventListener('click', cancelOperation);
if (btnPrevious) btnPrevious.addEventListener('click', navigatePrevious);
if (btnNext) btnNext.addEventListener('click', navigateNext);

// Event Listeners - Search Buttons
document.addEventListener('DOMContentLoaded', () => {
    switchMode('add');
    
    // Attach search button listeners
    const searchButtons = document.querySelectorAll('.btn[aria-label*="Search"]');
    searchButtons.forEach(btn => {
        btn.addEventListener('click', handleSearch);
    });
    
    // Make calendar icons clickable to open date picker
    const calendarIconContainers = document.querySelectorAll('.input-group-text:has(.bi-calendar)');
    calendarIconContainers.forEach(container => {
        container.style.cursor = 'pointer';
        container.addEventListener('click', function(e) {
            e.preventDefault();
            const inputGroup = this.parentElement;
            const dateInput = inputGroup.querySelector('input[type="date"]');
            if (dateInput) {
                try {
                    dateInput.showPicker();
                } catch (err) {
                    // Fallback for browsers that don't support showPicker
                    dateInput.focus();
                    dateInput.click();
                }
            }
        });
    });
    
    // Auto-populate Effective Date and Expiry Date based on Sanctioned Date
    const sanctionedDateField = document.getElementById('SanctionedDate');
    const effectiveDateField = document.getElementById('EffectiveDate');
    const expiryDateField = document.getElementById('ExpiryDate');
    
    if (sanctionedDateField) {
        sanctionedDateField.addEventListener('change', function() {
            if (this.value) {
                // Set Effective Date to match Sanctioned Date
                if (effectiveDateField) {
                    effectiveDateField.value = this.value;
                }
                
                // Set Expiry Date to 1 year after Sanctioned Date
                if (expiryDateField) {
                    const sanctionedDate = new Date(this.value);
                    const expiryDate = new Date(sanctionedDate);
                    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
                    expiryDateField.value = expiryDate.toISOString().split('T')[0];
                }
            }
        });
    }
});

function switchMode(mode) {
    currentMode = mode;
    updateUIForMode();
}

function updateUIForMode() {
    const isView = currentMode === 'view';
    const isAdd = currentMode === 'add';
    const isEdit = currentMode === 'edit';

    // Enable/Disable buttons
    if (btnView) btnView.disabled = isView;
    if (btnAdd) btnAdd.disabled = isAdd;
    if (btnEdit) btnEdit.disabled = isEdit || isAdd;
    if (btnSave) btnSave.disabled = isView;
    if (btnReject) btnReject.disabled = isView || isAdd;
    if (btnCancel) btnCancel.disabled = isView;
    if (btnPrevious) btnPrevious.disabled = !isView;
    if (btnNext) btnNext.disabled = !isView;

    // Enable/Disable search buttons based on mode
    const searchButtons = document.querySelectorAll('.btn[aria-label*="Search"]');
    searchButtons.forEach(btn => {
        btn.disabled = isView;
    });

    // Enable/Disable form fields based on mode
    const formFields = document.querySelectorAll('.form-control, .form-select');
    formFields.forEach(field => {
        if (field.closest('.scl-behind-grid')) {
            // Behind the scene fields are always readonly
            field.setAttribute('readonly', 'true');
            field.disabled = field.tagName === 'SELECT';
        } else {
            if (isView) {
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

function loadSanctionClientLimit() {
    showMessage('Loading sanction client limit...', 'info');
    // In a real application, this would fetch data from the backend
}

function saveSanctionClientLimit() {
    if (!validateForm()) {
        return;
    }

    showMessage(`${currentMode === 'add' ? 'Creating' : 'Updating'} sanction client limit...`, 'info');

    // In a real application, this would save to the backend
    setTimeout(() => {
        showMessage(`Sanction client limit ${currentMode === 'add' ? 'created' : 'updated'} successfully`, 'success');
        isDirty = false;
        switchMode('view');
    }, 500);
}

function rejectSanctionClientLimit() {
    if (confirm('Are you sure you want to reject this sanction client limit?')) {
        showMessage('Rejecting sanction client limit...', 'info');
        
        // In a real application, this would update the backend
        setTimeout(() => {
            showMessage('Sanction client limit rejected successfully', 'success');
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

function navigatePrevious() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Continue navigation?')) {
            return;
        }
    }
    showMessage('Loading previous record...', 'info');
    // In a real application, this would load the previous record
}

function navigateNext() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Continue navigation?')) {
            return;
        }
    }
    showMessage('Loading next record...', 'info');
    // In a real application, this would load the next record
}

function validateForm() {
    const requiredFields = [
        { field: document.getElementById('BranchId'), name: 'Branch ID' },
        { field: document.getElementById('LimitId'), name: 'Limit ID' },
        { field: document.getElementById('ReferenceNo'), name: 'Reference No.' },
        { field: document.getElementById('SanctionedDate'), name: 'Sanctioned Date' },
        { field: document.getElementById('SanctionedLimit'), name: 'Sanctioned Limit' },
        { field: document.getElementById('EffectiveDate'), name: 'Effective Date' },
        { field: document.getElementById('ChargeAccountId'), name: 'Charge Account ID' },
        { field: document.getElementById('ChargeId'), name: 'Charge ID' }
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
    if (currentMode === 'view') {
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
