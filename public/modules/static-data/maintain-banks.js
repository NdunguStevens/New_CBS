(function() {
    'use strict';

    // Initialize
    document.addEventListener('DOMContentLoaded', function() {
        attachEventListeners();
        initializeForm();
    });

    // Attach Event Listeners
    function attachEventListeners() {
        // Navigation toggle
        document.querySelectorAll('.nav-toggle').forEach(toggle => {
            toggle.addEventListener('click', handleToggle);
        });

        // Navigation items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', handleNavigation);
        });

        // Action buttons
        document.getElementById('btnView')?.addEventListener('click', handleView);
        document.getElementById('btnAdd')?.addEventListener('click', handleAdd);
        document.getElementById('btnEdit')?.addEventListener('click', handleEdit);
        document.getElementById('btnDelete')?.addEventListener('click', handleDelete);
        document.getElementById('btnSave')?.addEventListener('click', handleSave);
        document.getElementById('btnCancel')?.addEventListener('click', handleCancel);

        // Search buttons
        document.querySelectorAll('.btn-search').forEach(btn => {
            btn.addEventListener('click', handleSearch);
        });

        // Status message close button
        const closeButton = document.querySelector('.status-close');
        if (closeButton) {
            closeButton.addEventListener('click', hideStatus);
        }
    }

    // Handle Toggle
    function handleToggle(event) {
        const toggle = event.currentTarget;
        const navItems = toggle.nextElementSibling;
        const chevron = toggle.querySelector('.nav-chevron');
        
        if (navItems.style.display === 'none') {
            navItems.style.display = 'block';
            chevron.style.transform = 'rotate(180deg)';
        } else {
            navItems.style.display = 'none';
            chevron.style.transform = 'rotate(0deg)';
        }
    }

    // Initialize Form
    function initializeForm() {
        // Set default state - form visible with DataEntry active
        const bankDetailsSection = document.getElementById('bankDetailsSection');
        if (bankDetailsSection) {
            bankDetailsSection.style.display = 'block';
        }
        setFormState('view');
    }

    // Handle Navigation
    function handleNavigation(event) {
        const navItem = event.currentTarget;
        const section = navItem.dataset.section;

        // Update active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        navItem.classList.add('active');

        // Handle section navigation
        if (section === 'bank-limit') {
            // Show Bank Limit Maintenance section
            showBankLimitSection();
        } else if (section === 'signatories') {
            // Open Bank Signatories modal
            openSignatoriesModal();
        } else if (section === 'clearing-bank') {
            // Open Clearing Bank Signatories modal
            openClearingBankModal();
        }
    }

    // Show Bank Limit Maintenance Section
    function showBankLimitSection() {
        const bankDetailsSection = document.getElementById('bankDetailsSection');
        const bankLimitSection = document.getElementById('bankLimitSection');
        
        if (bankDetailsSection) {
            bankDetailsSection.style.display = 'none';
        }
        if (bankLimitSection) {
            bankLimitSection.style.display = 'block';
        }
    }

    // Open Signatories Modal
    function openSignatoriesModal() {
        console.log('Opening Bank Signatories modal...');
        
        // Open the modal in the parent window
        if (window.parent && window.parent.bootstrap) {
            const modalElement = window.parent.document.getElementById('bankSignatoriesModal');
            if (modalElement) {
                const modal = new window.parent.bootstrap.Modal(modalElement);
                modal.show();
            }
        }
    }

    // Open Clearing Bank Modal
    function openClearingBankModal() {
        console.log('Opening Clearing Bank Signatories modal...');
        
        // Open the modal in the parent window
        if (window.parent && window.parent.bootstrap) {
            const modalElement = window.parent.document.getElementById('clearingBankSignatoriesModal');
            if (modalElement) {
                const modal = new window.parent.bootstrap.Modal(modalElement);
                modal.show();
            }
        }
    }

    // Action Handlers
    function handleView() {
        showStatus('View mode activated', 'info');
        setFormState('view');
    }

    function handleAdd() {
        showStatus('Add new bank record', 'info');
        setFormState('add');
        clearForm();
    }

    function handleEdit() {
        showStatus('Edit mode activated', 'info');
        setFormState('edit');
    }

    function handleDelete() {
        if (confirm('Are you sure you want to delete this bank record?')) {
            showStatus('Bank record deleted', 'success');
            clearForm();
            setFormState('view');
        }
    }

    function handleSave() {
        if (validateForm()) {
            showStatus('Bank details saved successfully', 'success');
            updateBehindTheScene();
            setFormState('view');
        }
    }

    function handleCancel() {
        showStatus('Changes cancelled', 'info');
        setFormState('view');
    }

    function handleSearch(event) {
        const button = event.currentTarget;
        const input = button.previousElementSibling;
        showStatus(`Searching for: ${input.value || 'all records'}`, 'info');
    }

    // Form State Management
    function setFormState(state) {
        const form = document.getElementById('bankDetailsForm');
        const inputs = form.querySelectorAll('.form-control:not(.bts-input)');
        const checkboxes = form.querySelectorAll('.form-checkbox');
        
        if (state === 'view') {
            inputs.forEach(input => input.disabled = true);
            checkboxes.forEach(cb => cb.disabled = true);
        } else {
            inputs.forEach(input => input.disabled = false);
            checkboxes.forEach(cb => cb.disabled = false);
        }
    }

    function clearForm() {
        const form = document.getElementById('bankDetailsForm');
        form.reset();
        
        // Clear Behind The Scene fields
        const btsInputs = form.querySelectorAll('.bts-input');
        btsInputs.forEach(input => input.value = '');
    }

    function validateForm() {
        const bankId = document.getElementById('bankId').value.trim();
        const bankName = document.getElementById('bankName').value.trim();
        
        if (!bankId) {
            showStatus('Please enter Bank ID', 'error');
            return false;
        }
        
        if (!bankName) {
            showStatus('Please enter Bank Name', 'error');
            return false;
        }
        
        return true;
    }

    function updateBehindTheScene() {
        const now = new Date().toLocaleString();
        const user = 'CSADM'; // Current user
        
        const createdByInput = document.querySelector('.bts-item:nth-child(1) .bts-input');
        const createdOnInput = document.querySelector('.bts-item:nth-child(2) .bts-input');
        
        if (!createdByInput.value) {
            createdByInput.value = user;
            createdOnInput.value = now;
        }
        
        const modifiedByInput = document.querySelector('.bts-item:nth-child(3) .bts-input');
        const modifiedOnInput = document.querySelector('.bts-item:nth-child(4) .bts-input');
        modifiedByInput.value = user;
        modifiedOnInput.value = now;
    }

    // Show Status Message
    function showStatus(message, type = 'info') {
        const statusMessage = document.getElementById('statusMessage');
        if (!statusMessage) return;

        const iconMap = {
            success: 'bi-check-circle-fill',
            error: 'bi-exclamation-circle-fill',
            warning: 'bi-exclamation-triangle-fill',
            info: 'bi-info-circle-fill'
        };

        statusMessage.className = `status ${type}`;
        statusMessage.querySelector('i').className = `bi ${iconMap[type]}`;
        statusMessage.querySelector('.status-text').textContent = message;
        statusMessage.classList.remove('hidden');

        // Auto-hide after 5 seconds
        setTimeout(hideStatus, 5000);
    }

    // Hide Status Message
    function hideStatus() {
        const statusMessage = document.getElementById('statusMessage');
        if (statusMessage) {
            statusMessage.classList.add('hidden');
        }
    }

})();
