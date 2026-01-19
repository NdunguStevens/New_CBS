// Document Modal JavaScript

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeDocumentModal();
});

// Initialize modal handlers
function initializeDocumentModal() {
    // Top bar button handlers
    const btnClose = document.getElementById('btnClose');
    const btnResize = document.getElementById('btnResize');

    if (btnClose) {
        btnClose.addEventListener('click', closeModal);
    }

    if (btnResize) {
        btnResize.addEventListener('click', toggleWidth);
    }

    // Browse button handler
    const browseBtn = document.getElementById('browseBtn');
    const fileInput = document.getElementById('fileInput');
    const documentImage = document.getElementById('documentImage');

    if (browseBtn && fileInput) {
        browseBtn.addEventListener('click', function() {
            fileInput.click();
        });

        fileInput.addEventListener('change', function(e) {
            if (e.target.files.length > 0) {
                documentImage.value = e.target.files[0].name;
            }
        });
    }

    // Search button handlers
    const searchBtns = document.querySelectorAll('.btn-search');
    searchBtns.forEach(btn => {
        btn.addEventListener('click', handleSearch);
    });

    // Action button handlers
    const showImageBtn = document.getElementById('showImageBtn');
    const viewBtn = document.getElementById('viewBtn');
    const addBtn = document.getElementById('addBtn');
    const editBtn = document.getElementById('editBtn');
    const deleteBtn = document.getElementById('deleteBtn');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const backBtn = document.getElementById('backBtn');

    if (showImageBtn) showImageBtn.addEventListener('click', handleShowImage);
    if (viewBtn) viewBtn.addEventListener('click', handleView);
    if (addBtn) addBtn.addEventListener('click', handleAdd);
    if (editBtn) editBtn.addEventListener('click', handleEdit);
    if (deleteBtn) deleteBtn.addEventListener('click', handleDelete);
    if (saveBtn) saveBtn.addEventListener('click', handleSave);
    if (cancelBtn) cancelBtn.addEventListener('click', handleCancel);
    if (backBtn) backBtn.addEventListener('click', handleBack);

    // Initialize form state
    disableEdit();
}

// Handle search
function handleSearch(e) {
    const parent = e.target.closest('.input-with-search');
    const input = parent ? parent.querySelector('input') : null;
    
    if (input) {
        const value = input.value;
        if (!value) {
            showMessage('Please enter a search value', 'warning');
            return;
        }
        console.log('Searching for:', value);
        showMessage('Search functionality - connect to backend', 'info');
    }
}

// Handle show image
function handleShowImage() {
    const documentImage = document.getElementById('documentImage').value;
    
    if (!documentImage) {
        showMessage('No document image selected', 'warning');
        return;
    }

    console.log('Show image:', documentImage);
    showMessage('Show image functionality - connect to backend', 'info');
}

// Handle view
function handleView() {
    console.log('View document');
    showMessage('View mode activated', 'info');
    disableEdit();
}

// Handle add
function handleAdd() {
    console.log('Add new document');
    showMessage('Add mode activated', 'info');
    clearDocumentForm();
    enableEdit();
}

// Handle edit
function handleEdit() {
    console.log('Edit document');
    showMessage('Edit mode activated', 'info');
    enableEdit();
}

// Handle delete
function handleDelete() {
    console.log('Delete document');
    if (confirm('Are you sure you want to delete this document?')) {
        showMessage('Delete functionality - connect to backend', 'info');
    }
}

// Handle save
function handleSave() {
    console.log('Save document');
    
    if (!validateForm()) {
        return;
    }

    // TODO: Implement API call to save document
    showMessage('Save functionality - connect to backend', 'info');
}

// Handle cancel
function handleCancel() {
    console.log('Cancel operation');
    clearDocumentForm();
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

    const browseBtn = document.getElementById('browseBtn');
    if (browseBtn) browseBtn.disabled = false;
}

// Disable form editing
function disableEdit() {
    const inputs = document.querySelectorAll('.form-control:not([readonly])');
    inputs.forEach(input => {
        input.disabled = true;
    });

    const browseBtn = document.getElementById('browseBtn');
    if (browseBtn) browseBtn.disabled = true;
}

// Clear form
function clearDocumentForm() {
    document.getElementById('documentId').value = '';
    document.getElementById('documentType').value = '';
    document.getElementById('documentClass').value = '';
    document.getElementById('receivedBy').value = '';
    document.getElementById('receivedDate').value = '';
    document.getElementById('location').value = '';
    document.getElementById('documentImage').value = '';
    document.getElementById('remarks').value = '';
    document.getElementById('applicationStatus').value = '';
    document.getElementById('createdBy').value = '';
    document.getElementById('modifiedBy').value = '';
    document.getElementById('createdOn').value = '';
    document.getElementById('modifiedOn').value = '';

    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
}

// Validate form
function validateForm() {
    const documentType = document.getElementById('documentType').value;
    const documentClass = document.getElementById('documentClass').value;
    
    if (!documentType) {
        showMessage('Please select Document Type', 'error');
        return false;
    }

    if (!documentClass) {
        showMessage('Please select Document Class', 'error');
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
        window.parent.postMessage({ action: 'closeDocumentModal' }, '*');
    } else {
        window.close();
    }
}

// Toggle width function
function toggleWidth() {
    document.body.classList.toggle('wide-mode');
}
