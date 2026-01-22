// Kairo Banking Application - Cess On Tax JavaScript

// ========================================
// STATE MANAGEMENT
// ========================================
let currentMode = 'view'; // view, add, edit
let selectedCessId = null;

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    // Check if loaded in iframe/modal and hide header
    if (window.self !== window.top || window.opener) {
        document.body.classList.add('in-modal');
    }
    
    initializeForm();
});

function initializeForm() {
    disableFormFields();
    console.log('Cess On Tax form initialized');
}

// ========================================
// FORM FIELD MANAGEMENT
// ========================================
function enableFormFields() {
    const fields = [
        'cessId', 'description', 'rounding', 'payableGlId', 
        'paidGlId', 'receivableGlId', 'amountPercentage', 
        'cess', 'minimumCess', 'maximumCess', 'remarks'
    ];
    
    fields.forEach(field => {
        const element = document.getElementById(field);
        if (element) {
            element.disabled = false;
        }
    });
}

function disableFormFields() {
    const fields = [
        'cessId', 'description', 'rounding', 'payableGlId', 
        'paidGlId', 'receivableGlId', 'amountPercentage', 
        'cess', 'minimumCess', 'maximumCess', 'remarks'
    ];
    
    fields.forEach(field => {
        const element = document.getElementById(field);
        if (element) {
            element.disabled = true;
        }
    });
}

function clearForm() {
    document.getElementById('cessId').value = '';
    document.getElementById('description').value = '';
    document.getElementById('rounding').selectedIndex = 0;
    document.getElementById('payableGlId').value = '';
    document.getElementById('paidGlId').value = '';
    document.getElementById('receivableGlId').value = '';
    document.getElementById('amountPercentage').selectedIndex = 0;
    document.getElementById('cess').value = '';
    document.getElementById('minimumCess').value = '';
    document.getElementById('maximumCess').value = '';
    document.getElementById('remarks').value = '';
}

// ========================================
// CRUD OPERATIONS
// ========================================
function handleView() {
    if (!selectedCessId) {
        showStatusMessage('Please select a cess record to view', 'info');
        return;
    }
    
    currentMode = 'view';
    disableFormFields();
    showStatusMessage('Viewing cess details', 'info');
}

function handleAdd() {
    currentMode = 'add';
    clearForm();
    enableFormFields();
    document.getElementById('cessId').disabled = true;
    
    // Enable Save and Cancel buttons
    document.querySelector('.btn-save').disabled = false;
    document.querySelector('.btn-cancel').disabled = false;
    
    showStatusMessage('Enter new cess details', 'info');
}

function handleEdit() {
    if (!selectedCessId) {
        showStatusMessage('Please select a cess record to edit', 'info');
        return;
    }
    
    currentMode = 'edit';
    enableFormFields();
    document.getElementById('cessId').disabled = true;
    
    // Enable Save and Cancel buttons
    document.querySelector('.btn-save').disabled = false;
    document.querySelector('.btn-cancel').disabled = false;
    
    showStatusMessage('Edit mode enabled', 'info');
}

function handleSave() {
    if (!validateForm()) {
        showStatusMessage('Please fill in all required fields', 'error');
        return;
    }
    
    const formData = {
        cessId: document.getElementById('cessId').value,
        description: document.getElementById('description').value,
        rounding: document.getElementById('rounding').value,
        payableGlId: document.getElementById('payableGlId').value,
        paidGlId: document.getElementById('paidGlId').value,
        receivableGlId: document.getElementById('receivableGlId').value,
        amountPercentage: document.getElementById('amountPercentage').value,
        cess: document.getElementById('cess').value,
        minimumCess: document.getElementById('minimumCess').value,
        maximumCess: document.getElementById('maximumCess').value,
        remarks: document.getElementById('remarks').value
    };
    
    if (currentMode === 'add') {
        console.log('Adding new cess:', formData);
        showStatusMessage('Cess record added successfully', 'success');
    } else if (currentMode === 'edit') {
        console.log('Updating cess:', formData);
        showStatusMessage('Cess record updated successfully', 'success');
    }
    
    disableEdit();
    updateAuditTrail();
}

function handleDelete() {
    if (!selectedCessId) {
        showStatusMessage('Please select a cess record to delete', 'info');
        return;
    }
    
    if (confirm('Are you sure you want to delete this cess record?')) {
        console.log('Deleting cess:', selectedCessId);
        showStatusMessage('Cess record deleted successfully', 'success');
        clearForm();
        selectedCessId = null;
    }
}

function handleCancel() {
    disableEdit();
    if (selectedCessId) {
        // Reload the selected record
        showStatusMessage('Changes cancelled', 'info');
    } else {
        clearForm();
        showStatusMessage('Operation cancelled', 'info');
    }
}

// ========================================
// HELPER FUNCTIONS
// ========================================
function validateForm() {
    const cessId = document.getElementById('cessId').value;
    const description = document.getElementById('description').value;
    
    if (currentMode === 'add' && !cessId) {
        return false;
    }
    
    if (!description) {
        return false;
    }
    
    return true;
}

function disableEdit() {
    disableFormFields();
    document.querySelector('.btn-save').disabled = true;
    document.querySelector('.btn-cancel').disabled = true;
    currentMode = 'view';
}

function updateAuditTrail() {
    const now = new Date();
    const dateStr = now.toLocaleDateString();
    const timeStr = now.toLocaleTimeString();
    
    if (currentMode === 'add') {
        document.getElementById('createdBy').textContent = 'Current User';
        document.getElementById('createdOn').textContent = dateStr;
    } else {
        document.getElementById('modifiedBy').textContent = 'Current User';
        document.getElementById('modifiedOn').textContent = dateStr;
    }
}

function showStatusMessage(message, type) {
    const statusDiv = document.getElementById('statusMessage');
    statusDiv.textContent = message;
    statusDiv.className = `status-message ${type}`;
    
    setTimeout(() => {
        statusDiv.className = 'status-message';
    }, 5000);
}

function searchCess() {
    showStatusMessage('Search functionality to be implemented', 'info');
}
