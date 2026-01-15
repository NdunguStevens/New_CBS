// Kairo Banking Application - Cess On Tax JavaScript

let currentMode = 'view';
let selectedCessId = null;
let cessData = [];

document.addEventListener('DOMContentLoaded', function() {
    disableFormFields();
    loadCessData();
});

function toggleSubmenu(button) {
    button.classList.toggle('collapsed');
}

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

document.addEventListener('click', function(event) {
    if (event.target.classList.contains('kairo-modal')) {
        closeModal(event.target.id);
    }
});

document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const activeModal = document.querySelector('.kairo-modal.active');
        if (activeModal) {
            closeModal(activeModal.id);
        }
    }
});

window.closeModal = closeModal;

function handleView() {
    if (!selectedCessId) {
        showStatusMessage('Please select a cess record to view', 'info');
        return;
    }
    currentMode = 'view';
    disableFormFields();
    loadCessDetails(selectedCessId);
    showStatusMessage('Viewing cess details', 'info');
}

function handleAdd() {
    currentMode = 'add';
    clearForm();
    enableFormFields();
    document.getElementById('cessId').disabled = true;
    document.querySelector('.btn-save').disabled = false;
    document.querySelector('.btn-cancel').disabled = false;
    showStatusMessage('Enter new cess details', 'info');
}

function handleEdit() {
    if (!selectedCessId) {
        showStatusMessage('Please select a cess record to edit', 'info');
        return;
    }
    currentMode = 'edit';
    enableFormFields();
    document.getElementById('cessId').disabled = true;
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
        cessId: document.getElementById('cessId').value,
        description: document.getElementById('description').value,
        cessType: document.getElementById('cessType').value,
        calculationMethod: document.getElementById('calculationMethod').value,
        roundingCode: document.getElementById('roundingCode').value,
        amount: document.getElementById('amount').value,
        percentage: document.getElementById('percentage').value,
        effectiveDate: document.getElementById('effectiveDate').value,
        payableGlId: document.getElementById('payableGlId').value,
        paidGlId: document.getElementById('paidGlId').value,
        remarks: document.getElementById('remarks').value
    };
    if (currentMode === 'add') {
        showStatusMessage('Cess record added successfully', 'success');
        cessData.push(formData);
    } else if (currentMode === 'edit') {
        showStatusMessage('Cess record updated successfully', 'success');
    }
    disableEdit();
    loadCessData();
    updateAuditTrail();
}

function handleDelete() {
    if (!selectedCessId) {
        showStatusMessage('Please select a cess record to delete', 'info');
        return;
    }
    if (confirm('Are you sure you want to delete this cess record?')) {
        showStatusMessage('Cess record deleted successfully', 'success');
        cessData = cessData.filter(cess => cess.cessId !== selectedCessId);
        clearForm();
        loadCessData();
        selectedCessId = null;
    }
}

function handleCancel() {
    if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
        disableEdit();
        if (selectedCessId) {
            loadCessDetails(selectedCessId);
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

function enableFormFields() {
    const inputs = document.querySelectorAll('.form-input:not(#cessId), .form-select, .form-textarea');
    const searchButtons = document.querySelectorAll('.btn-search');
    inputs.forEach(input => input.disabled = false);
    searchButtons.forEach(button => button.disabled = false);
}

function disableFormFields() {
    const inputs = document.querySelectorAll('.form-input, .form-select, .form-textarea');
    const searchButtons = document.querySelectorAll('.btn-search');
    inputs.forEach(input => input.disabled = true);
    searchButtons.forEach(button => button.disabled = true);
}

function disableEdit() {
    currentMode = 'view';
    disableFormFields();
    document.querySelector('.btn-save').disabled = true;
    document.querySelector('.btn-cancel').disabled = true;
}

function clearForm() {
    document.getElementById('cessId').value = '';
    document.getElementById('description').value = '';
    document.getElementById('cessType').value = '';
    document.getElementById('calculationMethod').value = '';
    document.getElementById('roundingCode').value = '';
    document.getElementById('amount').value = '';
    document.getElementById('percentage').value = '';
    document.getElementById('effectiveDate').value = '';
    document.getElementById('payableGlId').value = '';
    document.getElementById('paidGlId').value = '';
    document.getElementById('remarks').value = '';
    document.getElementById('createdBy').textContent = '-';
    document.getElementById('createdDate').textContent = '-';
    document.getElementById('createdTime').textContent = '-';
    document.getElementById('modifiedBy').textContent = '-';
    document.getElementById('modifiedDate').textContent = '-';
    document.getElementById('modifiedTime').textContent = '-';
}

function validateForm() {
    const cessType = document.getElementById('cessType').value;
    const description = document.getElementById('description').value;
    const calculationMethod = document.getElementById('calculationMethod').value;
    return cessType && description && calculationMethod;
}

function loadCessData() {
    const tbody = document.getElementById('cessTableBody');
    tbody.innerHTML = `
        <tr onclick="selectRow(this, 'CESS001')">
            <td><input type="checkbox"></td>
            <td>CESS001</td>
            <td>Education Cess on Tax</td>
            <td>Education Cess</td>
            <td>Percentage</td>
            <td>2.00%</td>
            <td><span class="badge badge-active">Active</span></td>
        </tr>
        <tr onclick="selectRow(this, 'CESS002')">
            <td><input type="checkbox"></td>
            <td>CESS002</td>
            <td>Health Cess on Tax</td>
            <td>Health Cess</td>
            <td>Percentage</td>
            <td>1.00%</td>
            <td><span class="badge badge-active">Active</span></td>
        </tr>
    `;
}

function loadCessDetails(cessId) {
    if (cessId === 'CESS001') {
        document.getElementById('cessId').value = 'CESS001';
        document.getElementById('description').value = 'Education Cess on Tax';
        document.getElementById('cessType').value = 'Education Cess';
        document.getElementById('calculationMethod').value = 'Percentage';
        document.getElementById('roundingCode').value = '0.01';
        document.getElementById('amount').value = '';
        document.getElementById('percentage').value = '2.00';
        document.getElementById('effectiveDate').value = '2024-01-01';
        document.getElementById('payableGlId').value = 'GL54321';
        document.getElementById('paidGlId').value = 'GL54322';
        document.getElementById('remarks').value = 'Education cess applicable on all tax calculations';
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

function selectRow(row, cessId) {
    const previouslySelected = document.querySelector('.data-table tbody tr.selected');
    if (previouslySelected) {
        previouslySelected.classList.remove('selected');
    }
    row.classList.add('selected');
    selectedCessId = cessId;
    loadCessDetails(cessId);
}

function toggleSelectAll(checkbox) {
    const checkboxes = document.querySelectorAll('.data-table tbody input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = checkbox.checked);
}

function refreshTable() {
    loadCessData();
    showStatusMessage('Table refreshed', 'info');
}

function exportTable() {
    showStatusMessage('Exporting table data...', 'info');
}

function searchCess() {
    const cessId = document.getElementById('cessId').value;
    if (cessId) {
        loadCessDetails(cessId);
        showStatusMessage('Cess record found', 'success');
    } else {
        showStatusMessage('Please enter a Cess ID to search', 'info');
    }
}

function showStatusMessage(message, type) {
    const statusDiv = document.getElementById('statusMessage');
    statusDiv.textContent = message;
    statusDiv.className = `status-message ${type}`;
    setTimeout(() => statusDiv.style.display = 'none', 5000);
}
