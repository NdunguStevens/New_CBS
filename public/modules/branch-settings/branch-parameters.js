// Branch Parameters JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const editBtn = document.querySelector('.btn-edit');
    const saveBtn = document.querySelector('.btn-save');
    const cancelBtn = document.querySelector('.btn-cancel');
    const backBtn = document.querySelector('.btn-back');
    const selectAllCheckbox = document.getElementById('selectAll');
    const formControls = document.querySelectorAll('.parameters-table .form-control');

    let isEditMode = false;
    let originalData = {};

    // Initialize form state
    setFormState(false);

    // Edit button handler
    if (editBtn) {
        editBtn.addEventListener('click', function() {
            isEditMode = true;
            saveOriginalData();
            setFormState(true);
        });
    }

    // Save button handler
    if (saveBtn) {
        saveBtn.addEventListener('click', function() {
            if (validateForm()) {
                saveFormData();
                isEditMode = false;
                setFormState(false);
                alert('Branch Parameters saved successfully!');
            }
        });
    }

    // Cancel button handler
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
                restoreOriginalData();
                isEditMode = false;
                setFormState(false);
            }
        });
    }

    // Back button handler
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            if (isEditMode) {
                if (confirm('You have unsaved changes. Are you sure you want to go back?')) {
                    window.parent.postMessage({ action: 'closeModal' }, '*');
                }
            } else {
                window.parent.postMessage({ action: 'closeModal' }, '*');
            }
        });
    }

    // Select all checkbox handler
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            const rowCheckboxes = document.querySelectorAll('.parameters-table tbody input[type="checkbox"]');
            rowCheckboxes.forEach(checkbox => {
                checkbox.checked = selectAllCheckbox.checked;
            });
        });
    }

    // Function to set form state (edit mode or view mode)
    function setFormState(editMode) {
        formControls.forEach(control => {
            if (editMode) {
                control.removeAttribute('readonly');
                control.removeAttribute('disabled');
            } else {
                control.setAttribute('readonly', 'readonly');
            }
        });

        if (editBtn) editBtn.disabled = editMode;
        if (saveBtn) saveBtn.disabled = !editMode;
        if (cancelBtn) cancelBtn.disabled = !editMode;
    }

    // Save original data before editing
    function saveOriginalData() {
        originalData = {};
        formControls.forEach((control, index) => {
            originalData[index] = control.value;
        });
    }

    // Restore original data on cancel
    function restoreOriginalData() {
        formControls.forEach((control, index) => {
            if (originalData.hasOwnProperty(index)) {
                control.value = originalData[index];
            }
        });
    }

    // Validate form before saving
    function validateForm() {
        // Add validation logic here if needed
        return true;
    }

    // Save form data
    function saveFormData() {
        const formData = {};
        const rows = document.querySelectorAll('.parameters-table tbody tr');
        
        rows.forEach((row, index) => {
            const inputs = row.querySelectorAll('.form-control');
            const grouping = row.querySelector('td:nth-child(2)').textContent;
            
            formData[index] = {
                grouping: grouping,
                description: inputs[0] ? inputs[0].value : '',
                narration: inputs[1] ? inputs[1].value : '',
                value: inputs[2] ? inputs[2].value : ''
            };
        });

        console.log('Saving form data:', formData);
        // Here you would typically send the data to a server
        // For now, we'll just log it to the console
        
        // Update Behind The Scene fields
        const now = new Date().toLocaleString();
        const currentUser = 'CSADM'; // This should come from session/auth
        
        document.getElementById('modifiedBy').value = currentUser;
        document.getElementById('modifiedOn').value = now;
    }

    // Handle keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl+S to save
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            if (isEditMode && saveBtn && !saveBtn.disabled) {
                saveBtn.click();
            }
        }
        // Escape to cancel
        if (e.key === 'Escape') {
            if (isEditMode && cancelBtn && !cancelBtn.disabled) {
                cancelBtn.click();
            }
        }
    });
});
