// Kairo Banking Application - Base Rates JavaScript

// ========================================
// STATE MANAGEMENT
// ========================================
let currentMode = 'view'; // view, add, edit
let selectedBaseRateId = null;
let baseRateData = [];

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    // Check if loaded in iframe/modal and hide header
    if (window.self !== window.top || window.opener) {
        document.body.classList.add('in-modal');
    }
    
    initializeForm();
    loadBaseRateData();
    initializeTableRows();
});

function initializeForm() {
    disableFormFields();
    console.log('Base Rates form initialized');
}

function initializeTableRows() {
    // Make existing table rows selectable
    const tableRows = document.querySelectorAll('#baseRateTableBody tr');
    tableRows.forEach(row => {
        row.addEventListener('click', function() {
            // Remove selection from other rows
            document.querySelectorAll('#baseRateTableBody tr').forEach(r => {
                r.classList.remove('selected');
            });
            // Add selection to clicked row
            this.classList.add('selected');
        });
    });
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

// New button - Prepare form for new entry
function handleNew() {
    currentMode = 'new';
    enableFormFields();
    document.getElementById('baseRateId').disabled = true;
    document.getElementById('currencyId').disabled = true;
    document.getElementById('baseRateType').disabled = true;
    
    // Enable only Effective Date and Base Rate
    document.getElementById('effectiveDate').disabled = false;
    document.getElementById('baseRate').disabled = false;
    
    showStatusMessage('Enter effective date and base rate', 'info');
}

// Alter button - Enable editing of selected row
function handleAlter() {
    const selectedRow = document.querySelector('#baseRateTableBody tr.selected');
    if (!selectedRow) {
        showStatusMessage('Please select a row from the table to alter', 'warning');
        return;
    }
    
    currentMode = 'alter';
    document.getElementById('effectiveDate').disabled = false;
    document.getElementById('baseRate').disabled = false;
    
    showStatusMessage('You can now edit the selected record', 'info');
}

// Update button - Save changes and add to datagrid
function handleUpdate() {
    const effectiveDate = document.getElementById('effectiveDate').value;
    const baseRate = document.getElementById('baseRate').value;
    
    if (!effectiveDate || !baseRate) {
        showStatusMessage('Please enter effective date and base rate', 'error');
        return;
    }
    
    // Add new row to datagrid
    addRowToDatagrid(effectiveDate, baseRate);
    
    // Clear the input fields
    document.getElementById('effectiveDate').value = '';
    document.getElementById('baseRate').value = '';
    
    showStatusMessage('Record added to datagrid successfully', 'success');
}

// Remove button - Delete selected row from datagrid
function handleRemove() {
    const selectedRow = document.querySelector('#baseRateTableBody tr.selected');
    if (!selectedRow) {
        showStatusMessage('Please select a row from the table to remove', 'warning');
        return;
    }
    
    if (confirm('Are you sure you want to remove this record?')) {
        selectedRow.remove();
        showStatusMessage('Record removed from datagrid', 'success');
    }
}

// Clear button - Reset form fields
function handleClear() {
    document.getElementById('effectiveDate').value = '';
    document.getElementById('baseRate').value = '';
    document.getElementById('baseRateId').value = '';
    document.getElementById('currencyId').value = '';
    document.getElementById('baseRateType').selectedIndex = 0;
    
    const selectedRow = document.querySelector('#baseRateTableBody tr.selected');
    if (selectedRow) {
        selectedRow.classList.remove('selected');
    }
    
    disableFormFields();
    showStatusMessage('Form cleared', 'info');
}

// Add row to datagrid
function addRowToDatagrid(effectiveDate, baseRate) {
    const tableBody = document.getElementById('baseRateTableBody');
    const newRow = document.createElement('tr');
    
    // Format date
    const date = new Date(effectiveDate);
    const formattedDate = date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    }).replace(/ /g, '/');
    
    newRow.innerHTML = `
        <td>${formattedDate}</td>
        <td>${baseRate}</td>
    `;
    
    // Make row selectable
    newRow.addEventListener('click', function() {
        // Remove selection from other rows
        document.querySelectorAll('#baseRateTableBody tr').forEach(row => {
            row.classList.remove('selected');
        });
        // Add selection to clicked row
        this.classList.add('selected');
    });
    
    tableBody.appendChild(newRow);
}

function handleView() {
    if (!selectedBaseRateId) {
        showStatusMessage('Please select a base rate record to view', 'info');
        return;
    }
    
    currentMode = 'view';
    disableFormFields();
    loadBaseRateDetails(selectedBaseRateId);
    showStatusMessage('Viewing base rate details', 'info');
}

function handleAdd() {
    currentMode = 'add';
    clearForm();
    enableFormFields();
    document.getElementById('baseRateId').disabled = true;
    
    // Enable Save and Cancel buttons
    document.querySelector('.btn-save').disabled = false;
    document.querySelector('.btn-cancel').disabled = false;
    
    showStatusMessage('Enter new base rate details', 'info');
}

function handleEdit() {
    if (!selectedBaseRateId) {
        showStatusMessage('Please select a base rate record to edit', 'info');
        return;
    }
    
    currentMode = 'edit';
    enableFormFields();
    document.getElementById('baseRateId').disabled = true;
    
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
        baseRateId: document.getElementById('baseRateId').value,
        currencyId: document.getElementById('currencyId').value,
        baseRateType: document.getElementById('baseRateType').value,
        effectiveDate: document.getElementById('effectiveDate').value,
        baseRate: document.getElementById('baseRate').value,
        expiryDate: document.getElementById('expiryDate').value,
        minRate: document.getElementById('minRate').value,
        maxRate: document.getElementById('maxRate').value,
        rateSource: document.getElementById('rateSource').value,
        status: document.getElementById('status').value,
        description: document.getElementById('description').value,
        remarks: document.getElementById('remarks').value
    };
    
    if (currentMode === 'add') {
        // Simulate API call for adding
        console.log('Adding new base rate:', formData);
        showStatusMessage('Base rate record added successfully', 'success');
        baseRateData.push(formData);
    } else if (currentMode === 'edit') {
        // Simulate API call for updating
        console.log('Updating base rate:', formData);
        showStatusMessage('Base rate record updated successfully', 'success');
    }
    
    disableEdit();
    loadBaseRateData();
    updateAuditTrail();
}

function handleDelete() {
    if (!selectedBaseRateId) {
        showStatusMessage('Please select a base rate record to delete', 'info');
        return;
    }
    
    if (confirm('Are you sure you want to delete this base rate record?')) {
        // Simulate API call for deletion
        console.log('Deleting base rate ID:', selectedBaseRateId);
        showStatusMessage('Base rate record deleted successfully', 'success');
        baseRateData = baseRateData.filter(rate => rate.baseRateId !== selectedBaseRateId);
        clearForm();
        loadBaseRateData();
        selectedBaseRateId = null;
    }
}

function handleCancel() {
    if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
        disableEdit();
        if (selectedBaseRateId) {
            loadBaseRateDetails(selectedBaseRateId);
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
    const inputs = document.querySelectorAll('.form-input:not(#baseRateId), .form-select, .form-textarea');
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
    document.getElementById('baseRateId').value = '';
    document.getElementById('currencyId').value = '';
    document.getElementById('baseRateType').value = '';
    document.getElementById('effectiveDate').value = '';
    document.getElementById('baseRate').value = '';
    document.getElementById('expiryDate').value = '';
    document.getElementById('minRate').value = '';
    document.getElementById('maxRate').value = '';
    document.getElementById('rateSource').value = '';
    document.getElementById('status').value = '';
    document.getElementById('description').value = '';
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
    const currencyId = document.getElementById('currencyId').value;
    const baseRateType = document.getElementById('baseRateType').value;
    const effectiveDate = document.getElementById('effectiveDate').value;
    const baseRate = document.getElementById('baseRate').value;
    
    return currencyId && baseRateType && effectiveDate && baseRate;
}

// ========================================
// DATA LOADING
// ========================================
function loadBaseRateData() {
    // Simulate loading data from API
    // In production, this would be an actual API call
    const tbody = document.getElementById('baseRateTableBody');
    tbody.innerHTML = `
        <tr onclick="selectRow(this, 'BR001')">
            <td><input type="checkbox"></td>
            <td>BR001</td>
            <td>USD</td>
            <td>Advance Type</td>
            <td>5.50</td>
            <td>2024-01-01</td>
            <td><span class="badge badge-active">Active</span></td>
        </tr>
        <tr onclick="selectRow(this, 'BR002')">
            <td><input type="checkbox"></td>
            <td>BR002</td>
            <td>EUR</td>
            <td>Fixed Type</td>
            <td>4.75</td>
            <td>2024-01-01</td>
            <td><span class="badge badge-active">Active</span></td>
        </tr>
    `;
}

function loadBaseRateDetails(baseRateId) {
    // Simulate loading specific base rate details
    // In production, this would be an actual API call
    if (baseRateId === 'BR001') {
        document.getElementById('baseRateId').value = 'BR001';
        document.getElementById('currencyId').value = 'USD';
        document.getElementById('baseRateType').value = 'Advance Type';
        document.getElementById('effectiveDate').value = '2024-01-01';
        document.getElementById('baseRate').value = '5.50';
        document.getElementById('expiryDate').value = '2024-12-31';
        document.getElementById('minRate').value = '3.00';
        document.getElementById('maxRate').value = '8.00';
        document.getElementById('rateSource').value = 'Central Bank';
        document.getElementById('status').value = 'Active';
        document.getElementById('description').value = 'US Dollar base rate for advance type loans';
        document.getElementById('remarks').value = 'Annual review scheduled';
        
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
function selectRow(row, baseRateId) {
    // Remove previous selection
    const previouslySelected = document.querySelector('.data-table tbody tr.selected');
    if (previouslySelected) {
        previouslySelected.classList.remove('selected');
    }
    
    // Add selection to clicked row
    row.classList.add('selected');
    selectedBaseRateId = baseRateId;
    
    // Load base rate details
    loadBaseRateDetails(baseRateId);
}

function toggleSelectAll(checkbox) {
    const checkboxes = document.querySelectorAll('.data-table tbody input[type="checkbox"]');
    checkboxes.forEach(cb => {
        cb.checked = checkbox.checked;
    });
}

function refreshTable() {
    loadBaseRateData();
    showStatusMessage('Table refreshed', 'info');
}

function exportTable() {
    showStatusMessage('Exporting table data...', 'info');
    console.log('Export functionality would be implemented here');
}

// ========================================
// SEARCH FUNCTIONALITY
// ========================================
function searchBaseRate() {
    const baseRateId = document.getElementById('baseRateId').value;
    if (baseRateId) {
        loadBaseRateDetails(baseRateId);
        showStatusMessage('Base rate record found', 'success');
    } else {
        showStatusMessage('Please enter a Base Rate ID to search', 'info');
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
