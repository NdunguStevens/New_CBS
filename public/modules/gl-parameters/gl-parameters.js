// GL Parameters JavaScript
(function() {
    'use strict';

    // Initialize GL Parameters module
    document.addEventListener('DOMContentLoaded', function() {
        initializeSidebarItems();
        initializeButtons();
        initializeInputValidation();
        setupTableInteractions();
    });

    /**
     * Initialize sidebar items
     */
    function initializeSidebarItems() {
        const sidebarItems = document.querySelectorAll('.sidebar-item:not(.dropdown)');
        
        sidebarItems.forEach(item => {
            item.addEventListener('click', function() {
                sidebarItems.forEach(i => i.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }

    /**
     * Initialize action buttons
     */
    function initializeButtons() {
        // Action buttons
        const actionButtons = document.querySelectorAll('.btn-action');
        actionButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const action = this.textContent.trim();
                handleActionButtonClick(action);
            });
        });

        // Panel action buttons
        const panelButtons = document.querySelectorAll('.btn-action-panel');
        panelButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const action = this.textContent.trim();
                if (action !== 'Cancel') {
                    handlePanelButtonClick(action);
                }
            });
        });

        // Lookup buttons
        const lookupButtons = document.querySelectorAll('.btn-lookup');
        lookupButtons.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                handleLookup(this);
            });
        });

        // View button
        const viewButton = document.querySelector('.btn-view');
        if (viewButton) {
            viewButton.addEventListener('click', function() {
                viewTableRow();
            });
        }

        // Navigation buttons
        const navButtons = document.querySelectorAll('.btn-nav');
        navButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const direction = this.textContent.trim() === '◀' ? 'previous' : 'next';
                handleNavigation(direction);
            });
        });
    }

    /**
     * Handle action button clicks
     */
    function handleActionButtonClick(action) {
        switch(action.toLowerCase()) {
            case 'alter':
                console.log('Alter GL Parameter');
                break;
            case 'update':
                console.log('Update GL Parameter');
                break;
            case 'clear':
                clearForm();
                break;
            default:
                console.log('Action:', action);
        }
    }

    /**
     * Handle panel button clicks
     */
    function handlePanelButtonClick(action) {
        switch(action.toLowerCase()) {
            case 'view':
                console.log('View GL Parameter Details');
                break;
            case 'edit':
                enableEditMode();
                break;
            case 'save':
                saveGLParameter();
                break;
            default:
                console.log('Panel action:', action);
        }
    }

    /**
     * Handle lookup functionality
     */
    function handleLookup(btn) {
        const inputField = btn.previousElementSibling;
        if (inputField && inputField.tagName === 'INPUT') {
            const value = inputField.value || 'Search';
            console.log('Opening lookup for:', value);
            // In a real app, this would open a modal with search results
            showNotification('Lookup for: ' + value);
        }
    }

    /**
     * Handle table view
     */
    function viewTableRow() {
        const table = document.querySelector('.data-table tbody');
        const selectedRow = table.querySelector('tr.selected');
        
        if (selectedRow) {
            console.log('Viewing row:', selectedRow.textContent);
        } else {
            console.log('No row selected');
        }
    }

    /**
     * Handle navigation
     */
    function handleNavigation(direction) {
        console.log('Navigate', direction);
        // Implementation for previous/next record navigation
    }

    /**
     * Enable edit mode
     */
    function enableEditMode() {
        const inputs = document.querySelectorAll('.form-content input[type="text"]');
        inputs.forEach(input => {
            if (!input.classList.contains('input-small') || !input.hasAttribute('readonly')) {
                input.removeAttribute('readonly');
            }
        });
        console.log('Edit mode enabled');
    }

    /**
     * Save GL Parameter
     */
    function saveGLParameter() {
        const branchId = document.querySelector('input[value="0101"]')?.value;
        const description = document.querySelector('.form-row:nth-child(2) input')?.value;
        const glId = document.querySelector('.form-row:nth-child(3) input')?.value;

        if (!branchId || !glId) {
            showNotification('Please fill in required fields', 'error');
            return;
        }

        console.log('Saving GL Parameter:', {
            branchId,
            description,
            glId
        });

        showNotification('GL Parameter saved successfully', 'success');
    }

    /**
     * Clear form
     */
    function clearForm() {
        const inputs = document.querySelectorAll('.form-content input[type="text"]:not([readonly])');
        inputs.forEach(input => {
            input.value = '';
        });
        console.log('Form cleared');
    }

    /**
     * Initialize input validation
     */
    function initializeInputValidation() {
        const inputs = document.querySelectorAll('.form-content input[type="text"]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                // Add validation logic if needed
                if (this.value && !this.hasAttribute('readonly')) {
                    this.style.backgroundColor = '#fffacd';
                }
            });

            input.addEventListener('focus', function() {
                if (!this.hasAttribute('readonly')) {
                    this.style.backgroundColor = '#ffffff';
                }
            });
        });
    }

    /**
     * Setup table interactions
     */
    function setupTableInteractions() {
        const tableRows = document.querySelectorAll('.data-table tbody tr');
        
        tableRows.forEach(row => {
            row.addEventListener('click', function() {
                tableRows.forEach(r => r.classList.remove('selected'));
                this.classList.add('selected');
                this.style.backgroundColor = '#b0d4e3';
            });

            row.addEventListener('dblclick', function() {
                console.log('Double-clicked row:', this.textContent);
                // Could open edit dialog here
            });
        });
    }

    /**
     * Show notification
     */
    function showNotification(message, type = 'info') {
        // Simple notification - in a real app, use a toast/modal system
        console.log(`[${type.toUpperCase()}]`, message);
        // Could implement actual notification UI here
    }

    // Export for use in parent page
    window.GLParametersModule = {
        open: function() {
            console.log('GL Parameters module opened');
        },
        close: function() {
            console.log('GL Parameters module closed');
        },
        save: saveGLParameter,
        clear: clearForm
    };

})();
