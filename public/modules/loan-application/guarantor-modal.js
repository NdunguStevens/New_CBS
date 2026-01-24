// Guarantor Modal JavaScript

function showMessage(message, type = 'info') {
    if (window.parent && window.parent.NotificationService) {
        window.parent.NotificationService.showToast(message, type);
    } else {
        alert(message);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeGuarantorModal();
});

// Initialize modal handlers
function initializeGuarantorModal() {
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
        searchBtn.addEventListener('click', handleSearchGuarantor);
    }

    // Guarantor type change handler
    const guarantorTypeSelect = document.getElementById('guarantorType');
    if (guarantorTypeSelect) {
        guarantorTypeSelect.addEventListener('change', handleGuarantorTypeChange);
    }

    // Action button handlers
    const viewBtn = document.getElementById('viewBtn');
    const addBtn = document.getElementById('addBtn');
    const editBtn = document.getElementById('editBtn');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const backBtn = document.getElementById('backBtn');

    if (viewBtn) viewBtn.addEventListener('click', handleView);
    if (addBtn) addBtn.addEventListener('click', handleAdd);
    if (editBtn) editBtn.addEventListener('click', handleEdit);
    if (saveBtn) saveBtn.addEventListener('click', handleSave);
    if (cancelBtn) cancelBtn.addEventListener('click', handleCancel);
    if (backBtn) backBtn.addEventListener('click', handleBack);
}

// Handle search guarantor
function handleSearchGuarantor() {
    const guarantorId = document.getElementById('guarantorId').value;
    console.log('Searching for guarantor:', guarantorId);
    // TODO: Implement actual search functionality
}

// Handle guarantor type change
function handleGuarantorTypeChange(event) {
    const guarantorType = event.target.value;
    console.log('Guarantor type changed to:', guarantorType);
    // TODO: Adjust form fields based on guarantor type
}

// Handle view action
function handleView() {
    console.log('View button clicked');
    // TODO: Implement view functionality
}

// Handle add action
function handleAdd() {
    if (validateGuarantorForm()) {
        console.log('Add button clicked');
        // TODO: Implement add functionality
        addGuarantorToTable();
    }
}

// Handle edit action
function handleEdit() {
    console.log('Edit button clicked');
    enableFormEditing();
}

// Handle save action
function handleSave() {
    if (validateGuarantorForm()) {
        console.log('Save button clicked');
        // TODO: Implement save functionality
        showMessage('Guarantor details saved successfully', 'success');
    }
}

// Handle cancel action
function handleCancel() {
    if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
        clearGuarantorForm();
    }
}

// Handle back action
function handleBack() {
    window.parent.postMessage({ action: 'closeGuarantorModal' }, '*');
}

// Validate guarantor form
function validateGuarantorForm() {
    const guarantorId = document.getElementById('guarantorId').value;
    const guaranteeAmount = document.getElementById('guaranteeAmount').value;

    if (!guarantorId.trim()) {
        showMessage('Please enter Guarantor ID', 'error');
        document.getElementById('guarantorId').focus();
        return false;
    }

    if (!guaranteeAmount || parseFloat(guaranteeAmount) <= 0) {
        showMessage('Please enter a valid Guarantee Amount', 'error');
        document.getElementById('guaranteeAmount').focus();
        return false;
    }

    return true;
}

// Clear guarantor form
function clearGuarantorForm() {
    // Clear editable fields
    document.getElementById('guarantorId').value = '';
    document.getElementById('guaranteeAmount').value = '';
    document.getElementById('remarks').value = '';
    
    // Clear readonly fields
    document.getElementById('institutionClientId').value = '';
    document.getElementById('guaranteedAmount').value = '';
    document.getElementById('maxGuaranteeAmount').value = '';
    document.getElementById('loansAlreadyGuaranteed').value = '';
    document.getElementById('maxNoOfLoan').value = '';
    document.getElementById('netWorth').value = '';
    document.getElementById('liability').value = '';
    document.getElementById('applicationStatus').value = '';
    document.getElementById('signedBy').value = '';
    document.getElementById('createdBy').value = '';
    document.getElementById('modifiedBy').value = '';
    document.getElementById('createdOn').value = '';
    document.getElementById('modifiedOn').value = '';
}

// Enable form editing
function enableFormEditing() {
    const editableFields = ['guarantorId', 'guaranteeAmount', 'remarks'];
    editableFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.removeAttribute('readonly');
            field.removeAttribute('disabled');
        }
    });
}

// Add guarantor to table
function addGuarantorToTable() {
    const guarantorId = document.getElementById('guarantorId').value;
    const guaranteeAmount = document.getElementById('guaranteeAmount').value;
    const guarantorType = document.getElementById('guarantorType').value;

    const tableBody = document.getElementById('guarantorTableBody');
    
    // Remove "No records" row if it exists
    const noDataRow = tableBody.querySelector('.no-data');
    if (noDataRow) {
        noDataRow.parentElement.remove();
    }

    // Create new row
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td><input type="checkbox" class="form-check-input"></td>
        <td>${guarantorId}</td>
        <td>Guarantor Name</td>
        <td>${parseFloat(guaranteeAmount).toFixed(2)}</td>
        <td>Active</td>
    `;

    tableBody.appendChild(newRow);

    // Clear form after adding
    clearGuarantorForm();
}

// Close modal function
function closeModal() {
    // Send message to parent to close modal
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ action: 'closeGuarantorModal' }, '*');
    } else {
        window.close();
    }
}

// Toggle width function
function toggleWidth() {
    document.body.classList.toggle('wide-mode');
}

// Export functions for external use
window.guarantorModal = {
    handleSearchGuarantor,
    handleView,
    handleAdd,
    handleEdit,
    handleSave,
    handleCancel,
    handleBack,
    validateGuarantorForm,
    clearGuarantorForm
};
