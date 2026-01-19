/**
 * Blocking/Unblocking - Form State Management
 */

document.addEventListener('DOMContentLoaded', function() {
    // Form Elements
    const reason = document.getElementById('reason');
    const description = document.getElementById('description');
    const instructionGivenBy = document.getElementById('instructionGivenBy');
    
    const previousStatus = document.getElementById('previousStatus');
    const date = document.getElementById('date');
    const reasonId = document.getElementById('reasonId');
    const descriptionReadonly = document.getElementById('descriptionReadonly');
    const instructionGivenByReadonly = document.getElementById('instructionGivenByReadonly');
    const createdBy = document.getElementById('createdBy');
    const supervisedBy = document.getElementById('supervisedBy');
    const createdOn = document.getElementById('createdOn');
    const supervisedOn = document.getElementById('supervisedOn');
    
    const errorMessage = document.getElementById('errorMessage');
    
    // Action Buttons
    const historyBtn = document.querySelector('.action-btn-history');
    const editBtn = document.querySelector('.action-btn-edit');
    const saveBtn = document.querySelector('.action-btn-save');
    const cancelBtn = document.querySelector('.action-btn-cancel');
    const backBtn = document.querySelector('.action-btn-back');
    
    // State Management
    let formMode = 'view'; // 'view', 'edit'
    let originalFormData = {};
    
    // Event Listeners
    historyBtn.addEventListener('click', handleHistory);
    editBtn.addEventListener('click', handleEdit);
    saveBtn.addEventListener('click', handleSave);
    cancelBtn.addEventListener('click', handleCancel);
    backBtn.addEventListener('click', handleBack);
    
    // Initialize form
    initializeForm();
    
    function initializeForm() {
        setFormMode('view');
        loadBehindTheSceneData();
    }
    
    function setFormMode(mode) {
        formMode = mode;
        const isEditing = mode === 'edit';
        
        // Enable/disable form fields based on mode
        reason.disabled = !isEditing;
        description.readOnly = !isEditing;
        instructionGivenBy.readOnly = !isEditing;
        
        // Update button states
        saveBtn.disabled = !isEditing;
        editBtn.disabled = isEditing;
        historyBtn.disabled = isEditing;
    }
    
    function handleHistory() {
        console.log('Viewing history...');
        alert('History feature would display blocking/unblocking audit trail here.');
    }
    
    function handleEdit() {
        // Save original form data
        originalFormData = {
            reason: reason.value,
            description: description.value,
            instructionGivenBy: instructionGivenBy.value
        };
        
        setFormMode('edit');
        reason.focus();
    }
    
    function handleSave() {
        // Validate form
        if (!validateForm()) {
            return;
        }
        
        // Prepare form data
        const formData = {
            reason: reason.value,
            description: description.value,
            instructionGivenBy: instructionGivenBy.value,
            createdBy: 'ADMIN',
            createdOn: new Date().toLocaleString()
        };
        
        console.log('Saving blocking/unblocking record:', formData);
        
        // Update Behind The Scene section
        descriptionReadonly.value = formData.description;
        instructionGivenByReadonly.value = formData.instructionGivenBy;
        reasonId.value = formData.reason;
        
        // API call would go here
        alert('Blocking/Unblocking record saved successfully!');
        
        setFormMode('view');
        hideError();
    }
    
    function handleCancel() {
        if (formMode === 'edit') {
            if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
                // Restore original form data
                reason.value = originalFormData.reason || '';
                description.value = originalFormData.description || '';
                instructionGivenBy.value = originalFormData.instructionGivenBy || '';
                
                setFormMode('view');
                hideError();
            }
        }
    }
    
    function handleBack() {
        if (formMode === 'edit') {
            if (confirm('Are you sure you want to go back? Any unsaved changes will be lost.')) {
                closeModal();
            }
        } else {
            closeModal();
        }
    }
    
    function validateForm() {
        // Check required fields
        if (!reason.value.trim()) {
            showError('Field cannot be blank[No:1211]');
            reason.focus();
            return false;
        }
        
        if (!description.value.trim()) {
            showError('Field cannot be blank[No:1211]');
            description.focus();
            return false;
        }
        
        if (!instructionGivenBy.value.trim()) {
            showError('Field cannot be blank[No:1211]');
            instructionGivenBy.focus();
            return false;
        }
        
        hideError();
        return true;
    }
    
    function showError(message) {
        const errorText = errorMessage.querySelector('.error-text');
        errorText.textContent = message;
        errorMessage.style.display = 'block';
    }
    
    function hideError() {
        errorMessage.style.display = 'none';
    }
    
    function loadBehindTheSceneData() {
        // Simulate loading data
        previousStatus.value = 'Active';
        date.value = new Date().toLocaleDateString();
        createdBy.value = 'ADMIN';
        createdOn.value = new Date().toLocaleString();
        supervisedBy.value = '';
        supervisedOn.value = '';
    }
    
    function closeModal() {
        // Close the modal in the parent window
        if (window.parent && window.parent.bootstrap) {
            const modalElement = window.parent.document.getElementById('glBranchDetailsBlockingUnblockingModal');
            if (modalElement) {
                const modal = window.parent.bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide();
                }
            }
        }
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            if (!saveBtn.disabled) {
                handleSave();
            }
        } else if (e.key === 'Escape') {
            handleCancel();
        } else if (e.ctrlKey && e.key === 'e') {
            e.preventDefault();
            if (!editBtn.disabled) {
                handleEdit();
            }
        }
    });
});
