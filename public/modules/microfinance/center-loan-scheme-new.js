// Sample data for Center Loan Scheme
const schemeData = [
    {
        id: 'CLS001',
        description: 'Standard Center Loan Scheme',
        loanProductId: 'LP001',
        loanProductName: 'Center Loan Product',
        advanceTypeId: 'ADV001',
        advanceTypeName: 'Standard Advance',
        groupCycleType: 'group',
        installmentFrequency: 'Weekly',
        cycleWiseGroupLoan: false,
        loanAmountRestricted: true
    },
    {
        id: 'CLS002',
        description: 'Premium Center Loan Scheme',
        loanProductId: 'LP002',
        loanProductName: 'Premium Loan Product',
        advanceTypeId: 'ADV002',
        advanceTypeName: 'Premium Advance',
        groupCycleType: 'cycle',
        installmentFrequency: 'Bi-Weekly',
        cycleWiseGroupLoan: true,
        loanAmountRestricted: false
    }
];

let currentScheme = null;
let isEditMode = false;

function initializeCenterLoanScheme() {
    setupEventListeners();
}

function setupEventListeners() {
    const schemeIdInput = document.getElementById('schemeId');
    schemeIdInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSchemeSearch();
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.altKey) {
            switch(e.key.toUpperCase()) {
                case 'V': handleView(); break;
                case 'A': handleAdd(); break;
                case 'E': handleEdit(); break;
                case 'D': handleDelete(); break;
                case 'S': handleSave(); break;
                case 'C': handleCancel(); break;
            }
        }
    });
}

function handleSchemeSearch() {
    const schemeId = document.getElementById('schemeId').value.trim();
    
    if (!schemeId) {
        showStatus('Please enter a Scheme ID to search', 'error');
        return;
    }
    
    const scheme = schemeData.find(s => s.id === schemeId);
    
    if (!scheme) {
        showStatus(`Scheme ID '${schemeId}' not found`, 'error');
        clearForm();
        return;
    }
    
    currentScheme = JSON.parse(JSON.stringify(scheme));
    populateForm(scheme);
    setEditMode(false);
    showStatus(`Scheme '${scheme.description}' loaded successfully`, 'success');
}

function handleLoanProductSearch() {
    showStatus('Lookup (Loan Product) is a UI stub in this prototype', 'info');
}

function handleAdvanceTypeSearch() {
    showStatus('Lookup (Advance Type) is a UI stub in this prototype', 'info');
}

function populateForm(scheme) {
    document.getElementById('schemeId').value = scheme.id;
    document.getElementById('description').value = scheme.description;
    document.getElementById('loanProductId').value = scheme.loanProductId;
    document.getElementById('loanProductName').value = scheme.loanProductName;
    document.getElementById('advanceTypeId').value = scheme.advanceTypeId;
    document.getElementById('advanceTypeName').value = scheme.advanceTypeName;
    document.getElementById('groupCycleType').value = scheme.groupCycleType;
    document.getElementById('installmentFrequency').value = scheme.installmentFrequency;
    document.getElementById('cycleWiseGroupLoan').checked = scheme.cycleWiseGroupLoan;
    document.getElementById('loanAmountRestricted').checked = scheme.loanAmountRestricted;
}

function clearForm() {
    document.getElementById('schemeId').value = '';
    document.getElementById('description').value = '';
    document.getElementById('loanProductId').value = '';
    document.getElementById('loanProductName').value = '';
    document.getElementById('advanceTypeId').value = '';
    document.getElementById('advanceTypeName').value = '';
    document.getElementById('groupCycleType').value = '';
    document.getElementById('installmentFrequency').value = '';
    document.getElementById('cycleWiseGroupLoan').checked = false;
    document.getElementById('loanAmountRestricted').checked = false;
    currentScheme = null;
    setEditMode(false);
}

function handleView() {
    if (!currentScheme) {
        showStatus('Please select a scheme first', 'error');
        return;
    }
    
    setEditMode(false);
    populateForm(currentScheme);
    showStatus(`Viewing scheme '${currentScheme.description}'`, 'info');
}

function handleAdd() {
    clearForm();
    setEditMode(true);
    showStatus('Creating new scheme', 'warning');
}

function handleEdit() {
    if (!currentScheme) {
        showStatus('Please select a scheme first', 'error');
        return;
    }
    
    setEditMode(true);
    showStatus(`Editing scheme '${currentScheme.description}'`, 'warning');
}

function handleDelete() {
    if (!currentScheme) {
        showStatus('Please select a scheme first', 'error');
        return;
    }
    
    if (confirm(`Delete scheme '${currentScheme.id}'?`)) {
        const index = schemeData.indexOf(currentScheme);
        if (index > -1) {
            schemeData.splice(index, 1);
        }
        clearForm();
        showStatus(`Scheme '${currentScheme.id}' deleted successfully`, 'success');
    }
}

function handleSave() {
    if (!validateForm()) {
        return;
    }
    
    if (!currentScheme) {
        // Create new scheme
        const newScheme = {
            id: document.getElementById('schemeId').value.trim(),
            description: document.getElementById('description').value.trim(),
            loanProductId: document.getElementById('loanProductId').value.trim(),
            loanProductName: document.getElementById('loanProductName').value.trim(),
            advanceTypeId: document.getElementById('advanceTypeId').value.trim(),
            advanceTypeName: document.getElementById('advanceTypeName').value.trim(),
            groupCycleType: document.getElementById('groupCycleType').value,
            installmentFrequency: document.getElementById('installmentFrequency').value.trim(),
            cycleWiseGroupLoan: document.getElementById('cycleWiseGroupLoan').checked,
            loanAmountRestricted: document.getElementById('loanAmountRestricted').checked
        };
        schemeData.push(newScheme);
        currentScheme = newScheme;
    } else {
        // Update existing scheme
        currentScheme.description = document.getElementById('description').value.trim();
        currentScheme.loanProductId = document.getElementById('loanProductId').value.trim();
        currentScheme.loanProductName = document.getElementById('loanProductName').value.trim();
        currentScheme.advanceTypeId = document.getElementById('advanceTypeId').value.trim();
        currentScheme.advanceTypeName = document.getElementById('advanceTypeName').value.trim();
        currentScheme.groupCycleType = document.getElementById('groupCycleType').value;
        currentScheme.installmentFrequency = document.getElementById('installmentFrequency').value.trim();
        currentScheme.cycleWiseGroupLoan = document.getElementById('cycleWiseGroupLoan').checked;
        currentScheme.loanAmountRestricted = document.getElementById('loanAmountRestricted').checked;
    }
    
    setEditMode(false);
    showStatus(`Scheme '${currentScheme.id}' saved successfully`, 'success');
}

function handleCancel() {
    if (isEditMode) {
        if (currentScheme) {
            populateForm(currentScheme);
        } else {
            clearForm();
        }
        setEditMode(false);
        showStatus('Changes cancelled', 'warning');
    } else {
        clearForm();
        showStatus('Cancelled', 'info');
    }
}

function validateForm() {
    const schemeId = document.getElementById('schemeId').value.trim();
    const loanProductId = document.getElementById('loanProductId').value.trim();
    
    if (!schemeId) {
        showStatus('Scheme ID is required', 'error');
        return false;
    }
    
    if (!loanProductId) {
        showStatus('Loan Product ID is required', 'error');
        return false;
    }
    
    return true;
}

function setEditMode(enabled) {
    isEditMode = enabled;
    const editBtn = document.querySelector('.action-button.edit');
    const deleteBtn = document.querySelector('.action-button.delete');
    const saveBtn = document.querySelector('.action-button.save');
    const addBtn = document.querySelector('.action-button.add');
    
    const inputs = document.querySelectorAll('.field-control input, .field-control select');
    inputs.forEach(input => {
        if (input.id === 'loanProductName' || input.id === 'advanceTypeName') {
            input.disabled = true;
        } else {
            input.disabled = !enabled;
        }
    });
    
    if (enabled) {
        editBtn.disabled = true;
        deleteBtn.disabled = true;
        addBtn.disabled = true;
        saveBtn.disabled = false;
        document.getElementById('schemeId').disabled = !currentScheme;
    } else {
        editBtn.disabled = !currentScheme;
        deleteBtn.disabled = !currentScheme;
        addBtn.disabled = false;
        saveBtn.disabled = true;
        document.getElementById('schemeId').disabled = false;
    }
}

function showStatus(message, type = 'info') {
    const statusMsg = document.getElementById('statusMsg');
    statusMsg.textContent = message;
    statusMsg.className = `status-message show status-${type}`;
    
    setTimeout(() => {
        statusMsg.classList.remove('show');
    }, 4000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeCenterLoanScheme);

// Add input-group-icon styling
const style = document.createElement('style');
style.textContent = `
    .input-group-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        margin-left: -35px;
        color: var(--text-gray);
        cursor: pointer;
        transition: color 0.3s;
    }
    
    .input-group-icon:hover {
        color: var(--primary);
    }
    
    .field-control {
        display: flex;
        align-items: center;
        position: relative;
    }
    
    .field-control input {
        width: 100%;
    }
`;
document.head.appendChild(style);
