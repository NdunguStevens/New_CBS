// Cash Transaction Module - Event Handlers and Functionality

document.addEventListener('DOMContentLoaded', function() {
    initializeModule();
    attachEventListeners();
});

function initializeModule() {
    // Set current date for instrument date
    const today = new Date().toISOString().split('T')[0];
    const instrumentDateField = document.getElementById('instrumentDate');
    if (instrumentDateField) {
        instrumentDateField.value = today;
    }
    
    // Initialize branch ID
    const branchIdField = document.getElementById('branchId');
    const branchDescField = document.getElementById('branchDescription');
    if (branchIdField && branchDescField) {
        branchIdField.value = '0101';
        branchDescField.value = 'Head Office';
    }
    
    console.log('Cash Transaction module initialized');
}

function attachEventListeners() {
    // Navigation toggle
    const navToggle = document.querySelector('.nav-toggle');
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            const navItems = this.nextElementSibling;
            if (navItems && navItems.classList.contains('nav-items')) {
                navItems.classList.toggle('collapsed');
                this.classList.toggle('collapsed');
            }
        });
    }

    // Navigation items
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const section = this.dataset.section;
            if (section) {
                switchSection(section);
                
                // Update active state
                navItems.forEach(nav => nav.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });

    // Action buttons
    const actionButtons = document.querySelectorAll('[data-action]');
    actionButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const action = this.dataset.action;
            handleAction(action);
        });
    });

    // Form submission
    const form = document.getElementById('cashTransactionForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            handleFormSubmit();
        });
    }

    // Status message close button
    const statusClose = document.querySelector('.status-close');
    if (statusClose) {
        statusClose.addEventListener('click', function() {
            hideStatus();
        });
    }

    // Waive charges checkbox
    const waiveChargesCheckbox = document.getElementById('waiveCharges');
    if (waiveChargesCheckbox) {
        waiveChargesCheckbox.addEventListener('change', function() {
            handleWaiveChargesChange(this.checked);
        });
    }

    // Transaction amount calculation
    const transactionAmountField = document.getElementById('transactionAmount');
    const exchangeRateField = document.getElementById('exchangeRate');
    if (transactionAmountField && exchangeRateField) {
        transactionAmountField.addEventListener('input', calculateLocalAmount);
        exchangeRateField.addEventListener('input', calculateLocalAmount);
    }
}

function switchSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.form-section');
    sections.forEach(section => {
        section.classList.add('hidden');
    });

    // Show selected section
    const targetSection = document.querySelector(`[data-section="${sectionName}"]`);
    if (targetSection) {
        targetSection.classList.remove('hidden');
    }
}

function handleAction(action) {
    console.log('Action triggered:', action);
    
    switch(action) {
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
        case 'search':
            // Search actions are handled separately per field
            break;
        default:
            console.warn('Unknown action:', action);
    }
}

function handleView() {
    showStatus('info', 'Viewing transaction details');
    // Add view logic here
}

function handleAdd() {
    clearForm();
    showStatus('info', 'Ready to add new transaction');
    enableFormFields();
}

function handleEdit() {
    showStatus('info', 'Edit mode enabled');
    enableFormFields();
}

function handleDelete() {
    if (confirm('Are you sure you want to delete this transaction?')) {
        showStatus('warning', 'Transaction deleted successfully');
        clearForm();
    }
}

function handleSave() {
    if (validateForm()) {
        showStatus('success', 'Transaction saved successfully');
        // Add save logic here - API call
        disableFormFields();
    }
}

function handleCancel() {
    clearForm();
    showStatus('info', 'Action cancelled');
    disableFormFields();
}

function handleFormSubmit() {
    if (validateForm()) {
        showStatus('success', 'Transaction submitted successfully');
        // Add form submission logic here
    }
}

function validateForm() {
    const requiredFields = document.querySelectorAll('[data-required="true"]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.classList.add('is-invalid');
            isValid = false;
        } else {
            field.classList.remove('is-invalid');
        }
    });

    if (!isValid) {
        showStatus('error', 'Please fill in all required fields');
    }

    return isValid;
}

function clearForm() {
    const form = document.getElementById('cashTransactionForm');
    if (form) {
        const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
        inputs.forEach(input => {
            if (input.type === 'checkbox' || input.type === 'radio') {
                input.checked = false;
            } else if (input.id !== 'branchId' && input.id !== 'branchDescription') {
                input.value = '';
            }
            input.classList.remove('is-invalid');
        });
        
        // Reset date to today
        const instrumentDateField = document.getElementById('instrumentDate');
        if (instrumentDateField) {
            instrumentDateField.value = new Date().toISOString().split('T')[0];
        }
    }
}

function enableFormFields() {
    const form = document.getElementById('cashTransactionForm');
    if (form) {
        const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
        inputs.forEach(input => {
            input.disabled = false;
        });
    }
}

function disableFormFields() {
    const form = document.getElementById('cashTransactionForm');
    if (form) {
        const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
        inputs.forEach(input => {
            input.disabled = true;
        });
    }
}

function handleWaiveChargesChange(isWaived) {
    const chargeAmountField = document.getElementById('chargeAmount');
    if (chargeAmountField) {
        if (isWaived) {
            chargeAmountField.value = '0.00';
            showStatus('info', 'Transaction charges waived');
        } else {
            chargeAmountField.value = '';
        }
    }
}

function calculateLocalAmount() {
    const transactionAmount = parseFloat(document.getElementById('transactionAmount')?.value || 0);
    const exchangeRate = parseFloat(document.getElementById('exchangeRate')?.value || 1);
    const localAmountField = document.getElementById('localAmount');
    
    if (localAmountField && transactionAmount && exchangeRate) {
        const localAmount = transactionAmount * exchangeRate;
        localAmountField.value = localAmount.toFixed(2);
    }
}

function showStatus(type, message) {
    const statusElement = document.getElementById('statusMessage');
    const statusText = statusElement?.querySelector('.status-text');
    const statusIcon = statusElement?.querySelector('.bi');
    
    if (statusElement && statusText) {
        // Remove existing type classes
        statusElement.classList.remove('success', 'error', 'warning', 'info', 'hidden');
        
        // Add new type class
        statusElement.classList.add(type);
        
        // Update icon
        if (statusIcon) {
            statusIcon.className = 'bi';
            switch(type) {
                case 'success':
                    statusIcon.classList.add('bi-check-circle');
                    break;
                case 'error':
                    statusIcon.classList.add('bi-exclamation-circle');
                    break;
                case 'warning':
                    statusIcon.classList.add('bi-exclamation-triangle');
                    break;
                case 'info':
                    statusIcon.classList.add('bi-info-circle');
                    break;
            }
        }
        
        // Update message
        statusText.textContent = message;
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            hideStatus();
        }, 5000);
    }
}

function hideStatus() {
    const statusElement = document.getElementById('statusMessage');
    if (statusElement) {
        statusElement.classList.add('hidden');
    }
}

// Sample data loading (replace with actual API calls)
function loadSampleTransactions() {
    const tableBody = document.querySelector('#transactionTable tbody');
    if (tableBody) {
        const sampleData = [
            { 
                id: 'TXN001', 
                date: '2026-01-14', 
                type: 'Cash Deposit', 
                account: '1001234567', 
                amount: '10,000.00', 
                status: 'Completed' 
            },
            { 
                id: 'TXN002', 
                date: '2026-01-14', 
                type: 'Cash Withdrawal', 
                account: '1001234568', 
                amount: '5,000.00', 
                status: 'Pending' 
            }
        ];
        
        if (sampleData.length > 0) {
            tableBody.innerHTML = sampleData.map(item => `
                <tr>
                    <td>${item.id}</td>
                    <td>${item.date}</td>
                    <td>${item.type}</td>
                    <td>${item.account}</td>
                    <td>${item.amount}</td>
                    <td>${item.status}</td>
                </tr>
            `).join('');
        }
    }
}

// Initialize sample data on load (optional - for testing)
// loadSampleTransactions();
