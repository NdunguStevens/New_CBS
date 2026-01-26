// Loan Utilization Modal - JavaScript

// DOM Elements
const branchId = document.getElementById('branchId');
const branchName = document.getElementById('branchName');
const clientId = document.getElementById('clientId');
const applicationId = document.getElementById('applicationId');
const groupId = document.getElementById('groupId');
const slno = document.getElementById('slno');
const utilizationDate = document.getElementById('utilizationDate');
const utilizationType = document.getElementById('utilizationType');
const utilizationAmount = document.getElementById('utilizationAmount');
const description = document.getElementById('description');

// Audit Fields
const createdBy = document.getElementById('createdBy');
const modifiedBy = document.getElementById('modifiedBy');
const createdOn = document.getElementById('createdOn');
const modifiedOn = document.getElementById('modifiedOn');

// State
let isEditMode = false;
let currentUtilization = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Top bar button handlers
    const btnClose = document.getElementById('btnClose');
    const btnResize = document.getElementById('btnResize');

    if (btnClose) {
        btnClose.addEventListener('click', closeModal);
    }

    if (btnResize) {
        btnResize.addEventListener('click', toggleWidth);
    }

    // Get data from parent window if available
    if (window.parent && window.parent.getLoanApplicationData) {
        const loanData = window.parent.getLoanApplicationData();
        if (loanData) {
            populateFromParent(loanData);
        }
    }
    
    disableEdit();
});

// Populate fields from parent window data
function populateFromParent(data) {
    if (data.branchId) branchId.value = data.branchId;
    if (data.branchName) branchName.value = data.branchName;
    if (data.clientId) clientId.value = data.clientId;
    if (data.applicationId) applicationId.value = data.applicationId;
    if (data.groupId) groupId.value = data.groupId;
    
    // Update modal title
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) {
        modalTitle.textContent = `${data.branchId || '0101'} : ${data.clientId || ''} : ${data.applicationId || ''}`;
    }
}

// Action Functions
function view() {
    showMessage('View utilization - connect to backend', 'info');
}

function add() {
    isEditMode = true;
    clearFormFields();
    enableEdit();
    showMessage('Add new utilization record', 'info');
}

function edit() {
    if (!currentUtilization) {
        showMessage('No utilization record selected', 'warning');
        return;
    }
    isEditMode = true;
    enableEdit();
    showMessage('Edit mode enabled', 'info');
}

function deleteRecord() {
    if (!currentUtilization) {
        showMessage('No utilization record selected', 'warning');
        return;
    }
    
    if (confirm('Are you sure you want to delete this utilization record?')) {
        showMessage('Delete utilization - connect to backend', 'info');
    }
}

function save() {
    if (!validateForm()) {
        return;
    }
    
    const utilizationData = {
        branchId: branchId.value,
        clientId: clientId.value,
        applicationId: applicationId.value,
        groupId: groupId.value,
        slno: slno.value,
        utilizationDate: utilizationDate.value,
        utilizationType: utilizationType.value,
        utilizationAmount: utilizationAmount.value,
        description: description.value
    };
    
    showMessage('Save utilization - connect to backend', 'info');
    currentUtilization = utilizationData;
    disableEdit();
}

function cancel() {
    if (isEditMode) {
        if (confirm('Discard changes?')) {
            disableEdit();
            if (currentUtilization) {
                loadUtilizationData(currentUtilization);
            } else {
                clearFormFields();
            }
        }
    }
}

function back() {
    if (window.parent && window.parent.closeLoanUtilizationModal) {
        window.parent.closeLoanUtilizationModal();
    }
}

function addNew() {
    clearFormFields();
    enableEdit();
    showMessage('New utilization record', 'info');
}

function alter() {
    if (!currentUtilization) {
        showMessage('No utilization record to alter', 'warning');
        return;
    }
    enableEdit();
    showMessage('Alter mode enabled', 'info');
}

function remove() {
    if (!currentUtilization) {
        showMessage('No utilization record to remove', 'warning');
        return;
    }
    
    if (confirm('Remove this utilization record?')) {
        clearFormFields();
        currentUtilization = null;
        showMessage('Record removed', 'success');
    }
}

function update() {
    if (!currentUtilization) {
        showMessage('No utilization record to update', 'warning');
        return;
    }
    showMessage('Update utilization - connect to backend', 'info');
}

function clearForm() {
    if (confirm('Clear all fields?')) {
        clearFormFields();
    }
}

// Helper Functions
function enableEdit() {
    utilizationDate.removeAttribute('disabled');
    utilizationType.removeAttribute('disabled');
    utilizationAmount.removeAttribute('readonly');
    description.removeAttribute('readonly');
}

function disableEdit() {
    isEditMode = false;
    utilizationDate.setAttribute('disabled', true);
    utilizationType.setAttribute('disabled', true);
    utilizationAmount.setAttribute('readonly', true);
    description.setAttribute('readonly', true);
}

function clearFormFields() {
    slno.value = '';
    utilizationDate.value = '';
    utilizationType.value = '';
    utilizationAmount.value = '';
    description.value = '';
    createdBy.value = '';
    modifiedBy.value = '';
    createdOn.value = '';
    modifiedOn.value = '';
}

function loadUtilizationData(data) {
    slno.value = data.slno || '';
    utilizationDate.value = data.utilizationDate || '';
    utilizationType.value = data.utilizationType || '';
    utilizationAmount.value = data.utilizationAmount || '';
    description.value = data.description || '';
}

function validateForm() {
    if (!utilizationType.value) {
        showMessage('Please select Utilization Type', 'error');
        return false;
    }
    
    if (!utilizationAmount.value || parseFloat(utilizationAmount.value) <= 0) {
        showMessage('Please enter a valid Utilization Amount', 'error');
        return false;
    }
    
    return true;
}

// Close modal function
function closeModal() {
    // Send message to parent to close modal
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ action: 'closeLoanUtilizationModal' }, '*');
    } else {
        window.close();
    }
}

// Toggle width function
function toggleWidth() {
    document.body.classList.toggle('wide-mode');
}

function showMessage(message, type) {
    if (window.parent && window.parent.NotificationService) {
        window.parent.NotificationService.showToast(message, type);
    } else if (window.NotificationService) {
        window.NotificationService.showToast(message, type);
    } else {
        const icon = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };
        alert(`${icon[type] || ''} ${message}`);
    }
}
