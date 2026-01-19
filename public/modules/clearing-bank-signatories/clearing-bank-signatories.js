// Matching Overdraft Applications functionality
(function() {
    'use strict';

    // DOM Elements
    const statusMessage = document.getElementById('statusMessage');
    const form = document.getElementById('signatoriesForm');
    const signatoryIdInput = document.getElementById('signatoryId');
    const signatoryNameInput = document.getElementById('signatoryName');
    const signaturePathInput = document.getElementById('signaturePath');

    // Initialize
    document.addEventListener('DOMContentLoaded', function() {
        attachEventListeners();
        loadDemoData();
    });

    // Attach Event Listeners
    function attachEventListeners() {
        // Action buttons
        document.querySelectorAll('.action-button').forEach(button => {
            button.addEventListener('click', handleActionButton);
        });

        // Search button
        const searchButton = document.querySelector('[data-action="search-signatory"]');
        if (searchButton) {
            searchButton.addEventListener('click', handleSearch);
        }

        // Browse button
        const browseButton = document.querySelector('[data-action="browse"]');
        if (browseButton) {
            browseButton.addEventListener('click', handleBrowse);
        }

        // Status message close button
        const closeButton = document.querySelector('.status-close');
        if (closeButton) {
            closeButton.addEventListener('click', hideStatus);
        }

        // Form inputs
        signatoryIdInput.addEventListener('change', validateSignatoryId);
    }

    // Handle Action Buttons
    function handleActionButton(event) {
        const button = event.currentTarget;
        const action = button.dataset.action;

        switch(action) {
            case 'show':
                handleShow();
                break;
            case 'view':
                handleView();
                break;
            case 'add':
                handleAdd();
                break;
            case 'edit':
                handleEdit();
                break;
            case 'delete':
                handleDelete();
                break;
            case 'save':
                handleSave();
                break;
            case 'cancel':
                handleCancel();
                break;
            case 'back':
                handleBack();
                break;
        }
    }

    // Show Handler
    function handleShow() {
        console.log('Show clicked');
        showStatus('Displaying all signatories...', 'info');
        loadSignatoriesList();
    }

    // View Handler
    function handleView() {
        console.log('View clicked');
        if (!signatoryIdInput.value) {
            showStatus('Please enter a Signatory ID to view', 'warning');
            signatoryIdInput.focus();
            return;
        }
        showStatus('Loading signatory details...', 'info');
        loadSignatoryDetails(signatoryIdInput.value);
    }

    // Add Handler
    function handleAdd() {
        console.log('Add clicked');
        clearForm();
        enableFormInputs();
        showStatus('Ready to add new signatory', 'success');
        signatoryIdInput.focus();
    }

    // Edit Handler
    function handleEdit() {
        console.log('Edit clicked');
        if (!signatoryIdInput.value) {
            showStatus('Please select a signatory to edit', 'warning');
            return;
        }
        enableFormInputs();
        showStatus('Edit mode enabled', 'info');
    }

    // Delete Handler
    function handleDelete() {
        console.log('Delete clicked');
        if (!signatoryIdInput.value) {
            showStatus('Please select a signatory to delete', 'warning');
            return;
        }

        if (confirm('Are you sure you want to delete this signatory?')) {
            showStatus('Signatory deleted successfully', 'success');
            clearForm();
            disableFormInputs();
        }
    }

    // Save Handler
    function handleSave() {
        console.log('Save clicked');
        
        if (!validateForm()) {
            return;
        }

        const formData = getFormData();
        console.log('Saving signatory:', formData);
        
        showStatus('Signatory saved successfully', 'success');
        disableFormInputs();
        updateBehindTheScene();
    }

    // Cancel Handler
    function handleCancel() {
        console.log('Cancel clicked');
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
            clearForm();
            disableFormInputs();
            showStatus('Changes cancelled', 'info');
        }
    }

    // Back Handler
    function handleBack() {
        console.log('Back clicked');
        if (window.parent && window.parent !== window) {
            // Close modal if in iframe
            const modalElement = window.parent.document.getElementById('clearingBankSignatoriesModal');
            if (modalElement) {
                const modal = window.parent.bootstrap.Modal.getInstance(modalElement);
                if (modal) {
                    modal.hide();
                }
            }
        }
    }

    // Search Handler
    function handleSearch() {
        console.log('Search signatory clicked');
        showStatus('Opening signatory search...', 'info');
        // In a real implementation, this would open a search dialog
        setTimeout(() => {
            const demoId = 'SIG001';
            signatoryIdInput.value = demoId;
            loadSignatoryDetails(demoId);
        }, 500);
    }

    // Browse Handler
    function handleBrowse() {
        console.log('Browse clicked');
        // In a real implementation, this would open a file picker
        const demoPath = 'C:\\Signatures\\signature_001.png';
        signaturePathInput.value = demoPath;
        showStatus('Signature file selected', 'success');
    }

    // Validate Signatory ID
    function validateSignatoryId() {
        const value = signatoryIdInput.value.trim();
        if (value) {
            loadSignatoryDetails(value);
        }
    }

    // Load Signatory Details
    function loadSignatoryDetails(signatoryId) {
        console.log('Loading details for signatory:', signatoryId);
        
        // Demo data
        const demoData = {
            signatoryId: signatoryId,
            signatoryName: 'John Doe',
            signaturePath: 'C:\\Signatures\\signature_001.png'
        };

        // Populate form
        signatoryIdInput.value = demoData.signatoryId;
        signatoryNameInput.value = demoData.signatoryName;
        signaturePathInput.value = demoData.signaturePath;

        updateBehindTheScene();
        showStatus('Signatory details loaded', 'success');
    }

    // Load Signatories List
    function loadSignatoriesList() {
        console.log('Loading signatories list');
        // In a real implementation, this would show a list/grid of signatories
        showStatus('Found 5 signatories', 'info');
    }

    // Validate Form
    function validateForm() {
        const errors = [];

        if (!signatoryIdInput.value.trim()) {
            errors.push('Signatory ID is required');
            signatoryIdInput.focus();
        }

        if (!signatoryNameInput.value.trim()) {
            errors.push('Signatory Name is required');
            if (errors.length === 1) signatoryNameInput.focus();
        }

        if (errors.length > 0) {
            showStatus(errors[0], 'error');
            return false;
        }

        return true;
    }

    // Get Form Data
    function getFormData() {
        return {
            signatoryId: signatoryIdInput.value.trim(),
            signatoryName: signatoryNameInput.value.trim(),
            signaturePath: signaturePathInput.value.trim()
        };
    }

    // Clear Form
    function clearForm() {
        form.reset();
        clearBehindTheScene();
    }

    // Enable Form Inputs
    function enableFormInputs() {
        const inputs = form.querySelectorAll('.form-control:not([readonly])');
        inputs.forEach(input => {
            input.removeAttribute('disabled');
        });
    }

    // Disable Form Inputs
    function disableFormInputs() {
        const inputs = form.querySelectorAll('.form-control:not([readonly])');
        inputs.forEach(input => {
            input.setAttribute('disabled', 'disabled');
        });
    }

    // Update Behind The Scene
    function updateBehindTheScene() {
        const now = new Date().toLocaleString();
        const currentUser = 'CSADM';

        document.getElementById('createdBy').value = currentUser;
        document.getElementById('createdOn').value = now;
        document.getElementById('modifiedBy').value = currentUser;
        document.getElementById('modifiedOn').value = now;
        document.getElementById('supervisedBy').value = '';
        document.getElementById('supervisedOn').value = '';
    }

    // Clear Behind The Scene
    function clearBehindTheScene() {
        document.getElementById('createdBy').value = '';
        document.getElementById('createdOn').value = '';
        document.getElementById('modifiedBy').value = '';
        document.getElementById('modifiedOn').value = '';
        document.getElementById('supervisedBy').value = '';
        document.getElementById('supervisedOn').value = '';
    }

    // Load Demo Data
    function loadDemoData() {
        // Initially disable form inputs
        disableFormInputs();
    }

    // Show Status Message
    function showStatus(message, type = 'info') {
        const iconMap = {
            success: 'bi-check-circle-fill',
            error: 'bi-exclamation-circle-fill',
            warning: 'bi-exclamation-triangle-fill',
            info: 'bi-info-circle-fill'
        };

        statusMessage.className = `status ${type}`;
        statusMessage.querySelector('i').className = `bi ${iconMap[type]}`;
        statusMessage.querySelector('.status-text').textContent = message;

        // Auto-hide after 5 seconds
        setTimeout(hideStatus, 5000);
    }

    // Hide Status Message
    function hideStatus() {
        statusMessage.classList.add('hidden');
    }

    // Utility: Format Date
    function formatDate(date) {
        const options = { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleString('en-US', options);
    }

    // Utility: Escape HTML
    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

})();
