/**
 * Cost Center Module - JavaScript
 * Handles form interactions, button events, and data management
 */

(function() {
    'use strict';

    /**
     * Initialize Cost Center module
     */
    function initializeCostCenter() {
        console.log('Initializing Cost Center module...');
        
        initializeButtons();
        setupFormInteractions();
    }

    /**
     * Initialize button event listeners
     */
    function initializeButtons() {
        const buttons = document.querySelectorAll('.cc-btn-action');
        
        buttons.forEach(button => {
            button.addEventListener('click', function() {
                const action = this.getAttribute('data-action');
                handleActionButtonClick(action);
            });
        });
    }

    /**
     * Handle action button clicks
     */
    function handleActionButtonClick(action) {
        console.log('Action clicked:', action);
        
        const branchId = document.querySelector('.cc-input-readonly').value;
        const costCenterId = document.querySelector('input[placeholder="Enter CostCenter ID"]').value;
        const name = document.querySelector('input[placeholder="Enter Name"]').value;
        const status = document.querySelector('input[placeholder="Enter Status"]').value;
        
        switch(action) {
            case 'view':
                handleView(branchId, costCenterId);
                break;
            case 'add':
                handleAdd();
                break;
            case 'edit':
                handleEdit(costCenterId);
                break;
            case 'delete':
                handleDelete(costCenterId);
                break;
            case 'save':
                handleSave(branchId, costCenterId, name, status);
                break;
            case 'activate':
                handleActivate(costCenterId);
                break;
            default:
                console.log('Unknown action:', action);
        }
    }

    /**
     * Handle View action
     */
    function handleView(branchId, costCenterId) {
        showNotification(`Viewing Cost Center: ${costCenterId || branchId}`, 'info');
        console.log('View Cost Center:', { branchId, costCenterId });
    }

    /**
     * Handle Add action
     */
    function handleAdd() {
        clearFormFields();
        showNotification('New Cost Center ready for entry', 'success');
    }

    /**
     * Handle Edit action
     */
    function handleEdit(costCenterId) {
        if (!costCenterId) {
            showNotification('Please select a Cost Center to edit', 'warning');
            return;
        }
        showNotification(`Editing Cost Center: ${costCenterId}`, 'info');
        enableFormFields();
    }

    /**
     * Handle Delete action
     */
    function handleDelete(costCenterId) {
        if (!costCenterId) {
            showNotification('Please select a Cost Center to delete', 'warning');
            return;
        }
        
        if (confirm(`Are you sure you want to delete Cost Center: ${costCenterId}?`)) {
            showNotification(`Cost Center ${costCenterId} deleted successfully`, 'success');
            clearFormFields();
        }
    }

    /**
     * Handle Save action
     */
    function handleSave(branchId, costCenterId, name, status) {
        if (!costCenterId || !name) {
            showNotification('Please fill in all required fields (CostCenter ID, Name)', 'warning');
            return;
        }
        
        const data = {
            branchId,
            costCenterId,
            name,
            status,
            createdBy: 'System',
            createdOn: new Date().toISOString()
        };
        
        console.log('Saving Cost Center:', data);
        showNotification(`Cost Center ${costCenterId} saved successfully`, 'success');
    }

    /**
     * Handle Activate action
     */
    function handleActivate(costCenterId) {
        if (!costCenterId) {
            showNotification('Please select a Cost Center to activate', 'warning');
            return;
        }
        
        showNotification(`Cost Center ${costCenterId} activated successfully`, 'success');
        document.querySelector('input[placeholder="Enter Status"]').value = 'Active';
    }

    /**
     * Setup form interactions
     */
    function setupFormInteractions() {
        const inputs = document.querySelectorAll('.cc-input, .cc-input-full');
        
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                this.style.borderColor = '#5b9fd9';
            });
            
            input.addEventListener('blur', function() {
                this.style.borderColor = '#d1d5db';
            });
        });
    }

    /**
     * Enable form fields for editing
     */
    function enableFormFields() {
        const inputs = document.querySelectorAll('.cc-input, .cc-input-full');
        inputs.forEach(input => {
            input.disabled = false;
            input.style.backgroundColor = '#ffffff';
            input.style.color = '#1f2937';
        });
    }

    /**
     * Clear form fields
     */
    function clearFormFields() {
        const inputs = document.querySelectorAll('input[placeholder]');
        inputs.forEach(input => {
            input.value = '';
        });
        document.querySelector('input[placeholder="Enter Status"]').value = '';
    }

    /**
     * Show notification message
     */
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `cc-notification cc-notification-${type}`;
        notification.textContent = message;
        
        const styles = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 16px;
            border-radius: 6px;
            font-size: 13px;
            font-weight: 500;
            z-index: 10001;
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
        `;
        
        const typeStyles = {
            'success': 'background-color: #10b981; color: white;',
            'warning': 'background-color: #f59e0b; color: white;',
            'error': 'background-color: #ef4444; color: white;',
            'info': 'background-color: #3b82f6; color: white;'
        };
        
        notification.style.cssText = styles + (typeStyles[type] || typeStyles['info']);
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    /**
     * Lookup modal handler - placeholder
     */
    function handleLookup() {
        console.log('Opening lookup modal...');
        showNotification('Lookup functionality will open a modal', 'info');
    }

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', initializeCostCenter);
    
    // Handle lookup buttons
    document.addEventListener('click', function(e) {
        if (e.target.closest('.cc-btn-lookup')) {
            handleLookup();
        }
    });

})();
