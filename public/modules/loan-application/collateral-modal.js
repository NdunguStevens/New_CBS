// Collateral Modal JavaScript

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeCollateralModal();
});

// Initialize modal handlers
function initializeCollateralModal() {
    // Top bar button handlers
    const btnClose = document.getElementById('btnClose');
    const btnResize = document.getElementById('btnResize');

    if (btnClose) {
        btnClose.addEventListener('click', closeModal);
    }

    if (btnResize) {
        btnResize.addEventListener('click', toggleWidth);
    }

    // Search button handler
    const searchBtn = document.querySelector('.btn-search');
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearchCollateral);
    }

    // Action button handlers
    const viewBtn = document.getElementById('viewBtn');
    const addBtn = document.getElementById('addBtn');
    const editBtn = document.getElementById('editBtn');
    const deleteBtn = document.getElementById('deleteBtn');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const backBtn = document.getElementById('backBtn');

    if (viewBtn) viewBtn.addEventListener('click', handleView);
    if (addBtn) addBtn.addEventListener('click', handleAdd);
    if (editBtn) editBtn.addEventListener('click', handleEdit);
    if (deleteBtn) deleteBtn.addEventListener('click', handleDelete);
    if (saveBtn) saveBtn.addEventListener('click', handleSave);
    if (cancelBtn) cancelBtn.addEventListener('click', handleCancel);
    if (backBtn) backBtn.addEventListener('click', handleBack);
}

// Handle search collateral
function handleSearchCollateral() {
    const collateralId = document.getElementById('collateralId').value;
    
    if (!collateralId) {
        showMessage('Please enter a Collateral ID', 'warning');
        return;
    }

    // TODO: Implement API call to search collateral
    console.log('Searching for collateral:', collateralId);
    showMessage('Collateral search - connect to backend', 'info');
}

// Handle view
function handleView() {
    console.log('View collateral');
    showMessage('View mode activated', 'info');
    disableEdit();
}

// Handle add
function handleAdd() {
    console.log('Add new collateral');
    showMessage('Add mode activated', 'info');
    clearCollateralForm();
    enableEdit();
}

// Handle edit
function handleEdit() {
    console.log('Edit collateral');
    showMessage('Edit mode activated', 'info');
    enableEdit();
}

// Handle delete
function handleDelete() {
    console.log('Delete collateral');
    if (confirm('Are you sure you want to delete this collateral?')) {
        showMessage('Delete functionality - connect to backend', 'info');
    }
}

// Handle save
function handleSave() {
    console.log('Save collateral');
    
    if (!validateForm()) {
        return;
    }

    // TODO: Implement API call to save collateral
    showMessage('Save functionality - connect to backend', 'info');
}

// Handle cancel
function handleCancel() {
    console.log('Cancel operation');
    clearCollateralForm();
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
function clearCollateralForm() {
    document.getElementById('collateralId').value = '';
    document.getElementById('apportionedRatio').value = '';
    document.getElementById('assignedDate').value = '';
    document.getElementById('apportionedValue').value = '';
    document.getElementById('margin').value = '';
    document.getElementById('apportionedCollateralValue').value = '';
    document.getElementById('exchangeRate').value = '';
    document.getElementById('loanCollateralValue').value = '';
    document.getElementById('owner').value = '';
    document.getElementById('collateralType').value = '';
    document.getElementById('currencyId').value = '';
    document.getElementById('collateralValue').value = '';
    document.getElementById('usedCollateralValue').value = '';
    document.getElementById('sanctionAmount').value = '';
    document.getElementById('loanCurrencyId').value = '';
    document.getElementById('applicationStatus').value = '';
    document.getElementById('createdBy').value = '';
    document.getElementById('modifiedBy').value = '';
    document.getElementById('createdOn').value = '';
    document.getElementById('modifiedOn').value = '';
}

// Validate form
function validateForm() {
    const collateralId = document.getElementById('collateralId').value;
    
    if (!collateralId) {
        showMessage('Please enter Collateral ID', 'error');
        return false;
    }
    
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
        window.parent.postMessage({ action: 'closeCollateralModal' }, '*');
    } else {
        window.close();
    }
}

// Toggle width function
function toggleWidth() {
    document.body.classList.toggle('wide-mode');
}
