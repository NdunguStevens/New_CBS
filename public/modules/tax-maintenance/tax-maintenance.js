// Kairo Banking Application - Tax Maintenance JavaScript

// ========================================
// STATE MANAGEMENT
// ========================================
let currentMode = 'view'; // view, add, edit
let selectedTaxId = null;
let taxData = [];

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    // Check if loaded in iframe/modal and hide header
    if (window.self !== window.top || window.opener) {
        document.body.classList.add('in-modal');
    }
    
    initializeForm();
    loadTaxData();
});

function initializeForm() {
    disableFormFields();
    console.log('Tax Maintenance form initialized');
}

// ========================================
// SIDEBAR TOGGLE
// ========================================
function toggleSubmenu(button) {
    button.classList.toggle('collapsed');
}

// ========================================
// MODAL FUNCTIONS
// ========================================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('kairo-modal')) {
        closeModal(event.target.id);
    }
});

// Close modal on Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const activeModal = document.querySelector('.kairo-modal.active');
        if (activeModal) {
            closeModal(activeModal.id);
        }
    }
});

// Expose closeModal globally for iframe communication
window.closeModal = closeModal;

// ========================================
// CRUD OPERATIONS
// ========================================
function handleView() {
    if (!selectedTaxId) {
        showStatusMessage('Please select a tax record to view', 'info');
        return;
    }
    
    currentMode = 'view';
    disableFormFields();
    loadTaxDetails(selectedTaxId);
    showStatusMessage('Viewing tax details', 'info');
}

function handleAdd() {
    currentMode = 'add';
    clearForm();
    enableFormFields();
    document.getElementById('taxId').disabled = true;
    
    // Enable Save and Cancel buttons
    document.querySelector('.btn-save').disabled = false;
    document.querySelector('.btn-cancel').disabled = false;
    
    showStatusMessage('Enter new tax details', 'info');
}

function handleEdit() {
    if (!selectedTaxId) {
        showStatusMessage('Please select a tax record to edit', 'info');
        return;
    }
    
    currentMode = 'edit';
    enableFormFields();
    document.getElementById('taxId').disabled = true;
    
    // Enable Save and Cancel buttons
    document.querySelector('.btn-save').disabled = false;
    document.querySelector('.btn-cancel').disabled = false;
    
    showStatusMessage('Edit mode enabled', 'info');
}

function handleSave() {
    if (!validateForm()) {
        showStatusMessage('Please fill in all required fields', 'error');
        return;
    }
    
    const formData = {
        taxId: document.getElementById('taxId').value,
        description: document.getElementById('description').value,
        taxType: document.getElementById('taxType').value,
        calculationMethod: document.getElementById('calculationMethod').value,
        cessId: document.getElementById('cessId').value,
        roundingCode: document.getElementById('roundingCode').value,
        payableGlId: document.getElementById('payableGlId').value,
        paidGlId: document.getElementById('paidGlId').value,
        payableFrequency: document.getElementById('payableFrequency').value,
        remarks: document.getElementById('remarks').value
    };
    
    if (currentMode === 'add') {
        // Simulate API call for adding
        console.log('Adding new tax:', formData);
        showStatusMessage('Tax record added successfully', 'success');
        taxData.push(formData);
    } else if (currentMode === 'edit') {
        // Simulate API call for updating
        console.log('Updating tax:', formData);
        showStatusMessage('Tax record updated successfully', 'success');
    }
    
    disableEdit();
    loadTaxData();
    updateAuditTrail();
}

function handleDelete() {
    if (!selectedTaxId) {
        showStatusMessage('Please select a tax record to delete', 'info');
        return;
    }
    
    if (confirm('Are you sure you want to delete this tax record?')) {
        // Simulate API call for deletion
        console.log('Deleting tax ID:', selectedTaxId);
        showStatusMessage('Tax record deleted successfully', 'success');
        taxData = taxData.filter(tax => tax.taxId !== selectedTaxId);
        clearForm();
        loadTaxData();
        selectedTaxId = null;
    }
}

function handleCancel() {
    if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
        disableEdit();
        if (selectedTaxId) {
            loadTaxDetails(selectedTaxId);
        } else {
            clearForm();
        }
        showStatusMessage('Changes cancelled', 'info');
    }
}

function handleBack() {
    if (currentMode !== 'view') {
        if (confirm('You have unsaved changes. Are you sure you want to go back?')) {
            window.location.href = '../../dashboard.html';
        }
    } else {
        window.location.href = '../../dashboard.html';
    }
}

// ========================================
// FORM MANAGEMENT
// ========================================
function enableFormFields() {
    const inputs = document.querySelectorAll('.form-input:not(#taxId), .form-select, .form-textarea');
    const searchButtons = document.querySelectorAll('.btn-search');
    
    inputs.forEach(input => {
        input.disabled = false;
    });
    
    searchButtons.forEach(button => {
        button.disabled = false;
    });
}

function disableFormFields() {
    const inputs = document.querySelectorAll('.form-input, .form-select, .form-textarea');
    const searchButtons = document.querySelectorAll('.btn-search');
    
    inputs.forEach(input => {
        input.disabled = true;
    });
    
    searchButtons.forEach(button => {
        button.disabled = true;
    });
}

function disableEdit() {
    currentMode = 'view';
    disableFormFields();
    document.querySelector('.btn-save').disabled = true;
    document.querySelector('.btn-cancel').disabled = true;
}

function clearForm() {
    document.getElementById('taxId').value = '';
    document.getElementById('description').value = '';
    document.getElementById('taxType').value = '';
    document.getElementById('calculationMethod').value = '';
    document.getElementById('cessId').value = '';
    document.getElementById('roundingCode').value = '';
    document.getElementById('payableGlId').value = '';
    document.getElementById('paidGlId').value = '';
    document.getElementById('payableFrequency').value = '';
    document.getElementById('remarks').value = '';
    
    // Clear audit trail
    document.getElementById('createdBy').textContent = '-';
    document.getElementById('createdDate').textContent = '-';
    document.getElementById('createdTime').textContent = '-';
    document.getElementById('modifiedBy').textContent = '-';
    document.getElementById('modifiedDate').textContent = '-';
    document.getElementById('modifiedTime').textContent = '-';
}

function validateForm() {
    const taxType = document.getElementById('taxType').value;
    const description = document.getElementById('description').value;
    const calculationMethod = document.getElementById('calculationMethod').value;
    
    return taxType && description && calculationMethod;
}

// ========================================
// DATA LOADING
// ========================================
function loadTaxData() {
    // Simulate loading data from API
    // In production, this would be an actual API call
    const tbody = document.getElementById('taxTableBody');
    tbody.innerHTML = `
        <tr onclick="selectRow(this, 'TAX001')">
            <td><input type="checkbox"></td>
            <td>TAX001</td>
            <td>Value Added Tax</td>
            <td>VAT</td>
            <td>Percentage</td>
            <td>0.01</td>
            <td><span class="badge badge-active">Active</span></td>
        </tr>
        <tr onclick="selectRow(this, 'TAX002')">
            <td><input type="checkbox"></td>
            <td>TAX002</td>
            <td>Goods and Services Tax</td>
            <td>GST</td>
            <td>Amount Level</td>
            <td>0.01</td>
            <td><span class="badge badge-active">Active</span></td>
        </tr>
    `;
}

function loadTaxDetails(taxId) {
    // Simulate loading specific tax details
    // In production, this would be an actual API call
    if (taxId === 'TAX001') {
        document.getElementById('taxId').value = 'TAX001';
        document.getElementById('description').value = 'Value Added Tax';
        document.getElementById('taxType').value = 'VAT';
        document.getElementById('calculationMethod').value = 'Percentage';
        document.getElementById('cessId').value = '';
        document.getElementById('roundingCode').value = '0.01';
        document.getElementById('payableGlId').value = 'GL12345';
        document.getElementById('paidGlId').value = 'GL12346';
        document.getElementById('payableFrequency').value = 'Monthly';
        document.getElementById('remarks').value = 'Standard VAT applicable on all taxable supplies';
        
        updateAuditTrail();
    }
}

function updateAuditTrail() {
    const now = new Date();
    const currentUser = 'ADMIN';
    
    if (currentMode === 'add') {
        document.getElementById('createdBy').textContent = currentUser;
        document.getElementById('createdDate').textContent = now.toLocaleDateString();
        document.getElementById('createdTime').textContent = now.toLocaleTimeString();
        document.getElementById('modifiedBy').textContent = '-';
        document.getElementById('modifiedDate').textContent = '-';
        document.getElementById('modifiedTime').textContent = '-';
    } else {
        document.getElementById('createdBy').textContent = 'SYSTEM';
        document.getElementById('createdDate').textContent = '2024-01-15';
        document.getElementById('createdTime').textContent = '10:30:00';
        document.getElementById('modifiedBy').textContent = currentUser;
        document.getElementById('modifiedDate').textContent = now.toLocaleDateString();
        document.getElementById('modifiedTime').textContent = now.toLocaleTimeString();
    }
}

// ========================================
// TABLE INTERACTIONS
// ========================================
function selectRow(row, taxId) {
    // Remove previous selection
    const previouslySelected = document.querySelector('.data-table tbody tr.selected');
    if (previouslySelected) {
        previouslySelected.classList.remove('selected');
    }
    
    // Add selection to clicked row
    row.classList.add('selected');
    selectedTaxId = taxId;
    
    // Load tax details
    loadTaxDetails(taxId);
}

function toggleSelectAll(checkbox) {
    const checkboxes = document.querySelectorAll('.data-table tbody input[type="checkbox"]');
    checkboxes.forEach(cb => {
        cb.checked = checkbox.checked;
    });
}

function refreshTable() {
    loadTaxData();
    showStatusMessage('Table refreshed', 'info');
}

function exportTable() {
    showStatusMessage('Exporting table data...', 'info');
    console.log('Export functionality would be implemented here');
}

// ========================================
// SEARCH FUNCTIONALITY
// ========================================
function searchTax() {
    const taxId = document.getElementById('taxId').value;
    if (taxId) {
        loadTaxDetails(taxId);
        showStatusMessage('Tax record found', 'success');
    } else {
        showStatusMessage('Please enter a Tax ID to search', 'info');
    }
}

// ========================================
// STATUS MESSAGE
// ========================================
function showStatusMessage(message, type) {
    const statusDiv = document.getElementById('statusMessage');
    statusDiv.textContent = message;
    statusDiv.className = `status-message ${type}`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        statusDiv.style.display = 'none';
    }, 5000);
}
