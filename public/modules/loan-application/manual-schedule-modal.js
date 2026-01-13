// Manual Schedule Modal JavaScript

// State
let scheduleData = [];
let selectedRowIndex = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeManualScheduleModal();
});

// Initialize modal handlers
function initializeManualScheduleModal() {
    // Top bar button handlers
    const btnClose = document.getElementById('btnClose');
    const btnResize = document.getElementById('btnResize');

    if (btnClose) {
        btnClose.addEventListener('click', closeModal);
    }

    if (btnResize) {
        btnResize.addEventListener('click', toggleWidth);
    }

    // Action button handlers
    const newBtn = document.getElementById('newBtn');
    const removeBtn = document.getElementById('removeBtn');
    const updateBtn = document.getElementById('updateBtn');
    const clearBtn = document.getElementById('clearBtn');
    const viewBtn = document.getElementById('viewBtn');
    const addBtn = document.getElementById('addBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const backBtn = document.getElementById('backBtn');

    if (newBtn) newBtn.addEventListener('click', handleNew);
    if (removeBtn) removeBtn.addEventListener('click', handleRemove);
    if (updateBtn) updateBtn.addEventListener('click', handleUpdate);
    if (clearBtn) clearBtn.addEventListener('click', handleClear);
    if (viewBtn) viewBtn.addEventListener('click', handleView);
    if (addBtn) addBtn.addEventListener('click', handleAdd);
    if (cancelBtn) cancelBtn.addEventListener('click', handleCancel);
    if (backBtn) backBtn.addEventListener('click', handleBack);

    // Initialize form state
    disableEdit();
}

// Handle new installment
function handleNew() {
    console.log('New installment');
    clearInstallmentFields();
    enableEdit();
    showMessage('Enter installment details', 'info');
}

// Handle remove installment
function handleRemove() {
    if (selectedRowIndex === null) {
        showMessage('Please select an installment to remove', 'warning');
        return;
    }

    if (confirm('Are you sure you want to remove this installment?')) {
        scheduleData.splice(selectedRowIndex, 1);
        selectedRowIndex = null;
        renderScheduleTable();
        clearInstallmentFields();
        showMessage('Installment removed successfully', 'success');
    }
}

// Handle update installment
function handleUpdate() {
    if (selectedRowIndex === null) {
        showMessage('Please select an installment to update', 'warning');
        return;
    }

    if (!validateInstallmentFields()) {
        return;
    }

    const installmentDueDate = document.getElementById('installmentDueDate').value;
    const expectedInterest = parseFloat(document.getElementById('expectedInterest').value) || 0;
    const principalDue = parseFloat(document.getElementById('principalDue').value) || 0;

    scheduleData[selectedRowIndex].installmentDueDate = installmentDueDate;
    scheduleData[selectedRowIndex].expectedInterest = expectedInterest;
    scheduleData[selectedRowIndex].principalDue = principalDue;
    scheduleData[selectedRowIndex].installmentAmount = expectedInterest + principalDue;

    // Recalculate balances
    recalculateBalances();
    renderScheduleTable();
    clearInstallmentFields();
    selectedRowIndex = null;
    showMessage('Installment updated successfully', 'success');
}

// Handle clear fields
function handleClear() {
    clearInstallmentFields();
    selectedRowIndex = null;
    showMessage('Fields cleared', 'info');
}

// Handle view
function handleView() {
    console.log('View manual schedule');
    showMessage('View mode activated', 'info');
    disableEdit();
}

// Handle add to schedule
function handleAdd() {
    console.log('Add to schedule');

    if (!validateInstallmentFields()) {
        return;
    }

    const installmentDueDate = document.getElementById('installmentDueDate').value;
    const expectedInterest = parseFloat(document.getElementById('expectedInterest').value) || 0;
    const principalDue = parseFloat(document.getElementById('principalDue').value) || 0;

    const newInstallment = {
        insNo: scheduleData.length + 1,
        installmentDueDate: installmentDueDate,
        loanBalance: 0,
        principalBalance: 0,
        installmentAmount: expectedInterest + principalDue,
        principalDue: principalDue,
        expectedInterest: expectedInterest
    };

    scheduleData.push(newInstallment);
    recalculateBalances();
    renderScheduleTable();
    clearInstallmentFields();
    showMessage('Installment added to schedule', 'success');
}

// Handle cancel
function handleCancel() {
    console.log('Cancel operation');
    clearInstallmentFields();
    selectedRowIndex = null;
    disableEdit();
    showMessage('Operation cancelled', 'info');
}

// Handle back
function handleBack() {
    console.log('Back to main form');
    closeModal();
}

// Validate installment fields
function validateInstallmentFields() {
    const installmentDueDate = document.getElementById('installmentDueDate').value;
    const expectedInterest = document.getElementById('expectedInterest').value;
    const principalDue = document.getElementById('principalDue').value;

    if (!installmentDueDate) {
        showMessage('Please select Installment Due Date', 'error');
        return false;
    }

    if (!expectedInterest || parseFloat(expectedInterest) < 0) {
        showMessage('Please enter valid Expected Interest', 'error');
        return false;
    }

    if (!principalDue || parseFloat(principalDue) <= 0) {
        showMessage('Please enter valid Principal Due', 'error');
        return false;
    }

    return true;
}

// Clear installment fields
function clearInstallmentFields() {
    document.getElementById('installmentDueDate').value = '';
    document.getElementById('expectedInterest').value = '';
    document.getElementById('principalDue').value = '';
}

// Recalculate balances
function recalculateBalances() {
    const appliedAmount = parseFloat(document.getElementById('appliedAmount').value) || 0;
    let remainingBalance = appliedAmount;
    let remainingPrincipal = appliedAmount;

    scheduleData.forEach((installment, index) => {
        installment.insNo = index + 1;
        installment.loanBalance = remainingBalance;
        installment.principalBalance = remainingPrincipal;
        
        remainingBalance -= installment.installmentAmount;
        remainingPrincipal -= installment.principalDue;
    });
}

// Render schedule table
function renderScheduleTable() {
    const tableBody = document.getElementById('scheduleTableBody');
    
    if (scheduleData.length === 0) {
        tableBody.innerHTML = '<tr class="no-data"><td colspan="7">No records to display.</td></tr>';
        return;
    }

    let html = '';
    scheduleData.forEach((installment, index) => {
        html += `
            <tr onclick="selectRow(${index})" class="${index === selectedRowIndex ? 'selected' : ''}">
                <td>${installment.insNo}</td>
                <td>${installment.installmentDueDate}</td>
                <td>${installment.loanBalance.toFixed(2)}</td>
                <td>${installment.principalBalance.toFixed(2)}</td>
                <td>${installment.installmentAmount.toFixed(2)}</td>
                <td>${installment.principalDue.toFixed(2)}</td>
                <td>${installment.expectedInterest.toFixed(2)}</td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

// Select row
function selectRow(index) {
    selectedRowIndex = index;
    const installment = scheduleData[index];
    
    document.getElementById('installmentDueDate').value = installment.installmentDueDate;
    document.getElementById('expectedInterest').value = installment.expectedInterest;
    document.getElementById('principalDue').value = installment.principalDue;
    
    renderScheduleTable();
}

// Enable form editing
function enableEdit() {
    const inputs = document.querySelectorAll('.form-control:not([readonly])');
    inputs.forEach(input => {
        input.disabled = false;
    });
}

// Disable form editing
function disableEdit() {
    const inputs = document.querySelectorAll('.form-control:not([readonly])');
    inputs.forEach(input => {
        input.disabled = true;
    });
}

// Show message
function showMessage(message, type) {
    console.log(`${type.toUpperCase()}: ${message}`);
    // TODO: Implement proper message display
}

// Close modal function
function closeModal() {
    // Send message to parent to close modal
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ action: 'closeManualScheduleModal' }, '*');
    } else {
        window.close();
    }
}

// Toggle width function
function toggleWidth() {
    document.body.classList.toggle('wide-mode');
}
