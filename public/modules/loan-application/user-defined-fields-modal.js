// User Defined Fields Modal JavaScript

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeUserFieldsModal();
});

// Initialize modal handlers
function initializeUserFieldsModal() {
    // Top bar button handlers
    const btnClose = document.getElementById('btnClose');
    const btnResize = document.getElementById('btnResize');

    if (btnClose) {
        btnClose.addEventListener('click', closeModal);
    }

    if (btnResize) {
        btnResize.addEventListener('click', toggleWidth);
    }

    // Action button handlers
    const viewBtn = document.getElementById('viewBtn');
    const editBtn = document.getElementById('editBtn');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const backBtn = document.getElementById('backBtn');

    if (viewBtn) viewBtn.addEventListener('click', handleView);
    if (editBtn) editBtn.addEventListener('click', handleEdit);
    if (saveBtn) saveBtn.addEventListener('click', handleSave);
    if (cancelBtn) cancelBtn.addEventListener('click', handleCancel);
    if (backBtn) backBtn.addEventListener('click', handleBack);

    // Initialize form state
    disableEdit();
}

// Handle view
function handleView() {
    console.log('View user defined fields');
    showMessage('View mode activated', 'info');
    disableEdit();
}

// Handle edit
function handleEdit() {
    console.log('Edit user defined fields');
    showMessage('Edit mode activated', 'info');
    enableEdit();
}

// Handle save
function handleSave() {
    console.log('Save user defined fields');
    
    if (!validateForm()) {
        return;
    }

    // TODO: Implement API call to save user defined fields
    showMessage('Save functionality - connect to backend', 'info');
}

// Handle cancel
function handleCancel() {
    console.log('Cancel operation');
    clearForm();
    disableEdit();
    showMessage('Operation cancelled', 'info');
}

// Handle back
function handleBack() {
    console.log('Back to main form');
    closeModal();
}

// Enable form editing
function enableEdit() {
    const inputs = document.querySelectorAll('.form-control:not([readonly])');
    inputs.forEach(input => {
        input.disabled = false;
    });
}

// Disable form editing
function disableEdit() {
    const inputs = document.querySelectorAll('.form-control:not([readonly])');
    inputs.forEach(input => {
        input.disabled = true;
    });
}

// Clear form
function clearForm() {
    for (let i = 1; i <= 14; i++) {
        const field = document.getElementById('field' + i);
        if (field) {
            field.value = '';
        }
    }
    
    document.getElementById('applicationStatus').value = '';
    document.getElementById('createdBy').value = '';
    document.getElementById('modifiedBy').value = '';
    document.getElementById('createdOn').value = '';
    document.getElementById('modifiedOn').value = '';
}

// Validate form
function validateForm() {
    // Basic validation - can be customized based on requirements
    return true;
}

// Show message
function showMessage(message, type) {
    console.log(`${type.toUpperCase()}: ${message}`);
    // TODO: Implement proper message display
}

// Close modal function
function closeModal() {
    // Send message to parent to close modal
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ action: 'closeUserDefinedFieldsModal' }, '*');
    } else {
        window.close();
    }
}

// Toggle width function
function toggleWidth() {
    document.body.classList.toggle('wide-mode');
}
