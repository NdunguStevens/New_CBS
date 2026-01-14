const exitTypesData = [
    {
        id: 'ET001',
        allowReinstate: true,
        reopenAccounts: true,
        moveOtherGroup: false,
        chargeOffNotRecovered: false,
        forfeitNotRecovered: false,
        notAllowedAfter: 30,
        withinDays: 60,
        withinLevel: 'Group',
        afterDays: 90,
        afterLevel: 'Center',
        forgoInterest: true,
        forgoCharges: false,
        forgoFutureInterest: true,
        paySavingInterest: true,
        forfeitSavings: false,
        closeClient: false,
        forfeitCollateral: true,
        writeOffSavings: false,
        chargeOffLoan: false
    }
];

let currentData = null;
let editMode = false;

function handleSearch() {
    const id = document.getElementById('exitTypeId').value.trim();
    if (!id) {
        showStatus('Enter Exit Type ID', 'error');
        return;
    }
    const data = exitTypesData.find(e => e.id === id);
    if (!data) {
        showStatus(`Exit Type '${id}' not found`, 'error');
        return;
    }
    loadForm(data);
    currentData = JSON.parse(JSON.stringify(data));
    showStatus(`Exit Type '${id}' loaded`, 'success');
    setEditMode(false);
    document.querySelector('.action-button.edit').disabled = false;
    document.querySelector('.action-button.delete').disabled = false;
}

function loadForm(data) {
    document.getElementById('exitTypeId').value = data.id;
    document.getElementById('allowReinstate').checked = data.allowReinstate;
    
    // Allow Reinstatement nested checkboxes
    document.getElementById('reopenAccounts').checked = data.reopenAccounts;
    document.getElementById('reopenAccounts').disabled = !data.allowReinstate;
    document.getElementById('moveOtherGroup').checked = data.moveOtherGroup;
    document.getElementById('moveOtherGroup').disabled = !data.allowReinstate;
    document.getElementById('chargeOffNotRecovered').checked = data.chargeOffNotRecovered;
    document.getElementById('chargeOffNotRecovered').disabled = !data.allowReinstate;
    document.getElementById('forfeitNotRecovered').checked = data.forfeitNotRecovered;
    document.getElementById('forfeitNotRecovered').disabled = !data.allowReinstate;
    
    // Exit Restrictions
    document.getElementById('notAllowedAfter').value = data.notAllowedAfter;
    document.getElementById('withinDays').value = data.withinDays;
    document.getElementById('withinLevel').value = data.withinLevel;
    document.getElementById('afterDays').value = data.afterDays;
    document.getElementById('afterLevel').value = data.afterLevel;
    
    // On Exit Behavior
    document.getElementById('forgoInterest').checked = data.forgoInterest;
    document.getElementById('forgoCharges').checked = data.forgoCharges;
    document.getElementById('forgoFutureInterest').checked = data.forgoFutureInterest;
    document.getElementById('paySavingInterest').checked = data.paySavingInterest;
    document.getElementById('forfeitSavings').checked = data.forfeitSavings;
    document.getElementById('closeClient').checked = data.closeClient;
    
    // On Loan Outstanding
    document.getElementById('forfeitCollateral').checked = data.forfeitCollateral;
    document.getElementById('writeOffSavings').checked = data.writeOffSavings;
    document.getElementById('chargeOffLoan').checked = data.chargeOffLoan;
    
    if (data.allowReinstate) {
        document.getElementById('reinstateNested').style.display = 'grid';
    }
}

function handleReinstateChange() {
    const enabled = document.getElementById('allowReinstate').checked;
    document.getElementById('reopenAccounts').disabled = !enabled;
    document.getElementById('moveOtherGroup').disabled = !enabled;
    document.getElementById('chargeOffNotRecovered').disabled = !enabled;
    document.getElementById('forfeitNotRecovered').disabled = !enabled;
    
    if (enabled) {
        document.getElementById('reinstateNested').style.display = 'grid';
    } else {
        document.getElementById('reinstateNested').style.display = 'none';
    }
}

function handleView() {
    if (!currentData) {
        showStatus('Select Exit Type first', 'error');
        return;
    }
    showStatus(`Viewing Exit Type '${currentData.id}'`, 'info');
}

function handleEdit() {
    if (!currentData) {
        showStatus('Select Exit Type first', 'error');
        return;
    }
    editMode = !editMode;
    setEditMode(editMode);
}

function handleDelete() {
    if (!currentData) {
        showStatus('Select Exit Type first', 'error');
        return;
    }
    showStatus('Exit Type deleted', 'error');
    clearForm();
}

function handleSave() {
    if (!document.getElementById('exitTypeId').value) {
        showStatus('Exit Type ID required', 'error');
        return;
    }
    showStatus('Exit Type saved', 'success');
    editMode = false;
    setEditMode(false);
}

function handleCancel() {
    showStatus('Cancelled', 'info');
    clearForm();
}

function clearForm() {
    document.getElementById('exitTypeId').value = '';
    document.getElementById('allowReinstate').checked = false;
    document.getElementById('reopenAccounts').checked = false;
    document.getElementById('moveOtherGroup').checked = false;
    document.getElementById('chargeOffNotRecovered').checked = false;
    document.getElementById('forfeitNotRecovered').checked = false;
    document.getElementById('notAllowedAfter').value = '';
    document.getElementById('withinDays').value = '';
    document.getElementById('withinLevel').value = '';
    document.getElementById('afterDays').value = '';
    document.getElementById('afterLevel').value = '';
    document.getElementById('forgoInterest').checked = false;
    document.getElementById('forgoCharges').checked = false;
    document.getElementById('forgoFutureInterest').checked = false;
    document.getElementById('paySavingInterest').checked = false;
    document.getElementById('forfeitSavings').checked = false;
    document.getElementById('closeClient').checked = false;
    document.getElementById('forfeitCollateral').checked = false;
    document.getElementById('writeOffSavings').checked = false;
    document.getElementById('chargeOffLoan').checked = false;
    document.getElementById('reinstateNested').style.display = 'none';
    
    currentData = null;
    editMode = false;
    setEditMode(false);
    document.querySelector('.action-button.edit').disabled = true;
    document.querySelector('.action-button.delete').disabled = true;
}

function setEditMode(enabled) {
    // Text inputs
    document.getElementById('notAllowedAfter').disabled = !enabled;
    document.getElementById('withinDays').disabled = !enabled;
    document.getElementById('withinLevel').disabled = !enabled;
    document.getElementById('afterDays').disabled = !enabled;
    document.getElementById('afterLevel').disabled = !enabled;
    
    // Checkboxes
    const allowReinstate = document.getElementById('allowReinstate').checked;
    
    document.getElementById('allowReinstate').disabled = !enabled;
    document.getElementById('reopenAccounts').disabled = !enabled || !allowReinstate;
    document.getElementById('moveOtherGroup').disabled = !enabled || !allowReinstate;
    document.getElementById('chargeOffNotRecovered').disabled = !enabled || !allowReinstate;
    document.getElementById('forfeitNotRecovered').disabled = !enabled || !allowReinstate;
    document.getElementById('forgoInterest').disabled = !enabled;
    document.getElementById('forgoCharges').disabled = !enabled;
    document.getElementById('forgoFutureInterest').disabled = !enabled;
    document.getElementById('paySavingInterest').disabled = !enabled;
    document.getElementById('forfeitSavings').disabled = !enabled;
    document.getElementById('closeClient').disabled = !enabled;
    document.getElementById('forfeitCollateral').disabled = !enabled;
    document.getElementById('writeOffSavings').disabled = !enabled;
    document.getElementById('chargeOffLoan').disabled = !enabled;
    
    // Buttons
    document.querySelector('.action-button.save').disabled = !enabled;
    document.querySelector('.action-button.delete').disabled = !enabled;
}

function showStatus(msg, type = 'info') {
    const el = document.getElementById('statusMsg');
    el.textContent = msg;
    el.className = `status-message show ${type}`;
    setTimeout(() => el.classList.remove('show'), 4000);
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.action-button.edit').disabled = true;
    document.querySelector('.action-button.delete').disabled = true;
    document.querySelector('.action-button.save').disabled = true;
});
