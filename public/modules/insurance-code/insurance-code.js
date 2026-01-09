// Insurance Code Form JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Get all buttons
    const viewBtn = document.querySelector('.btn-action.underline');
    const addBtn = document.querySelectorAll('.btn-action')[1];
    const editBtn = document.querySelectorAll('.btn-action')[2];
    const deleteBtn = document.querySelectorAll('.btn-action')[3];
    const saveBtn = document.querySelectorAll('.btn-action')[4];
    const cancelBtn = document.querySelectorAll('.btn-action')[5];

    // Get form inputs
    const insuranceCodeInput = document.querySelector('input.input-full');
    const descriptionInput = document.querySelector('input.input-extra-wide');
    const isActiveCheckbox = document.querySelector('.checkbox');
    const lookupBtn = document.querySelector('.btn-lookup');

    // Audit fields
    const createdByInput = document.querySelectorAll('.audit-input')[0];
    const modifiedByInput = document.querySelectorAll('.audit-input')[1];
    const createdOnInput = document.querySelectorAll('.audit-input')[2];
    const modifiedOnInput = document.querySelectorAll('.audit-input')[3];

    // Form state
    let isEditMode = false;
    let currentRecord = null;

    // Initialize form state
    function initForm() {
        setReadOnlyMode(true);
        clearForm();
    }

    // Set form to read-only or edit mode
    function setReadOnlyMode(readOnly) {
        insuranceCodeInput.readOnly = readOnly;
        descriptionInput.readOnly = readOnly;
        isActiveCheckbox.disabled = readOnly;
        isEditMode = !readOnly;
    }

    // Clear form fields
    function clearForm() {
        insuranceCodeInput.value = '';
        descriptionInput.value = '';
        isActiveCheckbox.checked = true;
        createdByInput.value = '';
        modifiedByInput.value = '';
        createdOnInput.value = '';
        modifiedOnInput.value = '';
        currentRecord = null;
    }

    // Get current date/time string
    function getCurrentDateTime() {
        const now = new Date();
        return now.toLocaleDateString() + ' ' + now.toLocaleTimeString();
    }

    // View button click handler
    viewBtn.addEventListener('click', function() {
        setReadOnlyMode(true);
        if (currentRecord) {
            loadRecord(currentRecord);
        }
        console.log('View mode activated');
    });

    // Add button click handler
    addBtn.addEventListener('click', function() {
        clearForm();
        setReadOnlyMode(false);
        insuranceCodeInput.focus();
        console.log('Add mode activated');
    });

    // Edit button click handler
    editBtn.addEventListener('click', function() {
        if (insuranceCodeInput.value) {
            setReadOnlyMode(false);
            descriptionInput.focus();
            console.log('Edit mode activated');
        } else {
            alert('Please select a record to edit');
        }
    });

    // Delete button click handler
    deleteBtn.addEventListener('click', function() {
        if (insuranceCodeInput.value) {
            if (confirm('Are you sure you want to delete this insurance code?')) {
                clearForm();
                console.log('Record deleted');
            }
        } else {
            alert('Please select a record to delete');
        }
    });

    // Save button click handler
    saveBtn.addEventListener('click', function() {
        if (!insuranceCodeInput.value.trim()) {
            alert('Insurance Code is required');
            insuranceCodeInput.focus();
            return;
        }

        if (!descriptionInput.value.trim()) {
            alert('Description is required');
            descriptionInput.focus();
            return;
        }

        // Save the record
        currentRecord = {
            insuranceCode: insuranceCodeInput.value,
            description: descriptionInput.value,
            isActive: isActiveCheckbox.checked
        };

        // Update audit fields
        const now = getCurrentDateTime();
        if (!createdByInput.value) {
            createdByInput.value = 'ADMIN';
            createdOnInput.value = now;
        }
        modifiedByInput.value = 'ADMIN';
        modifiedOnInput.value = now;

        setReadOnlyMode(true);
        console.log('Record saved:', currentRecord);
        alert('Record saved successfully');
    });

    // Cancel button click handler
    cancelBtn.addEventListener('click', function() {
        if (isEditMode) {
            if (currentRecord) {
                loadRecord(currentRecord);
            } else {
                clearForm();
            }
            setReadOnlyMode(true);
            console.log('Edit cancelled');
        }
    });

    // Load record into form
    function loadRecord(record) {
        insuranceCodeInput.value = record.insuranceCode || '';
        descriptionInput.value = record.description || '';
        isActiveCheckbox.checked = record.isActive !== false;
    }

    // Lookup button click handler
    lookupBtn.addEventListener('click', function() {
        console.log('Lookup clicked - would open search dialog');
        // Here you would typically open a search/lookup modal
    });

    // Title bar button handlers
    const closeBtns = document.querySelectorAll('.title-btn.close');
    closeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            if (confirm('Are you sure you want to close this window?')) {
                window.close();
            }
        });
    });

    // Initialize the form
    initForm();
});
