// Collateral Types - Main JavaScript
// Limits & Collateral Module

// DOM Elements - Action Buttons
const btnView = document.getElementById('btnView');
const btnAdd = document.getElementById('btnAdd');
const btnEdit = document.getElementById('btnEdit');
const btnSave = document.getElementById('btnSave');
const btnDelete = document.getElementById('btnDelete');
const btnCancel = document.getElementById('btnCancel');
const btnPrevious = document.getElementById('btnPrevious');
const btnNext = document.getElementById('btnNext');

// DOM Elements - Form Fields
const typeId = document.getElementById('TypeId');
const description = document.getElementById('Description');
const category = document.getElementById('Category');
const valueType = document.getElementById('ValueType');
const revaluationType = document.getElementById('RevaluationType');
const revaluationRate = document.getElementById('RevaluationRate');
const insuranceRequired = document.getElementById('InsuranceRequired');
const margin = document.getElementById('Margin');
const currencyId = document.getElementById('CurrencyId');
const currencyName = document.getElementById('CurrencyName');

// DOM Elements - Behind the Scene
const createdBy = document.getElementById('CreatedBy');
const modifiedBy = document.getElementById('ModifiedBy');
const supervisedBy = document.getElementById('SupervisedBy');
const createdOn = document.getElementById('CreatedOn');
const modifiedOn = document.getElementById('ModifiedOn');
const supervisedOn = document.getElementById('SupervisedOn');

// DOM Elements - Search Buttons
const btnSearchType = document.getElementById('btnSearchType');
const btnSearchCurrency = document.getElementById('btnSearchCurrency');

// Form State
let currentMode = 'view'; // 'view', 'add', 'edit'
let currentData = null;
let isDirty = false;

// Event Listeners - Action Buttons
btnView.addEventListener('click', () => switchMode('view'));
btnAdd.addEventListener('click', () => switchMode('add'));
btnEdit.addEventListener('click', () => switchMode('edit'));
btnSave.addEventListener('click', saveCollateralType);
btnDelete.addEventListener('click', deleteCollateralType);
btnCancel.addEventListener('click', cancelOperation);
btnPrevious.addEventListener('click', navigatePrevious);
btnNext.addEventListener('click', navigateNext);

// Event Listeners - Search Buttons
btnSearchType.addEventListener('click', searchCollateralType);
btnSearchCurrency.addEventListener('click', searchCurrency);

// Event Listeners - Form Change Detection
const formInputs = [typeId, description, category, valueType, revaluationType, revaluationRate, margin, currencyId];
formInputs.forEach(input => {
    input.addEventListener('change', () => isDirty = true);
});
insuranceRequired.addEventListener('change', () => isDirty = true);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    switchMode('add');
});

function switchMode(mode) {
    currentMode = mode;
    updateUIForMode();
}

function updateUIForMode() {
    const isView = currentMode === 'view';
    const isAdd = currentMode === 'add';
    const isEdit = currentMode === 'edit';

    // Enable/Disable buttons
    btnView.disabled = isView;
    btnAdd.disabled = isAdd;
    btnEdit.disabled = isEdit || isAdd;
    btnSave.disabled = isView;
    btnDelete.disabled = isView || isAdd;
    btnCancel.disabled = isView;
    btnPrevious.disabled = !isView;
    btnNext.disabled = !isView;

    // Enable/Disable form fields
    const fieldsToToggle = [description, category, valueType, revaluationType, revaluationRate, 
                            insuranceRequired, margin, currencyId];
    
    fieldsToToggle.forEach(field => {
        if (isView) {
            field.setAttribute('readonly', 'true');
            field.disabled = field.tagName === 'SELECT' || field.type === 'checkbox';
        } else {
            field.removeAttribute('readonly');
            field.disabled = false;
        }
    });

    // TypeId is readonly except in Add mode
    if (isAdd) {
        typeId.removeAttribute('readonly');
        btnSearchType.disabled = false;
    } else {
        typeId.setAttribute('readonly', 'true');
        btnSearchType.disabled = isView;
    }

    // Search buttons
    btnSearchCurrency.disabled = isView;

    // Behind the scene fields are always readonly
    [createdBy, modifiedBy, supervisedBy, createdOn, modifiedOn, supervisedOn].forEach(field => {
        field.setAttribute('readonly', 'true');
    });

    if (isAdd) {
        clearForm();
    }
}

function loadCollateralType() {
    // In a real application, this would fetch data from the backend
    // For now, we'll just show a message
    if (typeId.value.trim()) {
        showMessage('Loading collateral type...', 'info');
        // Simulate API call
        setTimeout(() => {
            showMessage('Collateral type loaded', 'success');
        }, 500);
    }
}

function saveCollateralType() {
    if (!validateForm()) {
        return;
    }

    const data = {
        typeId: typeId.value,
        description: description.value,
        category: category.value,
        valueType: valueType.value,
        revaluationType: revaluationType.value,
        revaluationRate: revaluationRate.value,
        insuranceRequired: insuranceRequired.checked,
        margin: margin.value,
        currencyId: currencyId.value
    };

    showMessage(`${currentMode === 'add' ? 'Creating' : 'Updating'} collateral type...`, 'info');

    // In a real application, this would save to the backend
    setTimeout(() => {
        showMessage(`Collateral type ${currentMode === 'add' ? 'created' : 'updated'} successfully`, 'success');
        currentData = data;
        isDirty = false;
        switchMode('view');
    }, 500);
}

function deleteCollateralType() {
    if (!typeId.value.trim()) {
        showMessage('No collateral type selected to delete', 'warning');
        return;
    }

    if (confirm(`Are you sure you want to delete collateral type:\n${typeId.value} - ${description.value}?`)) {
        showMessage('Deleting collateral type...', 'info');
        
        // In a real application, this would delete from the backend
        setTimeout(() => {
            showMessage('Collateral type deleted successfully', 'success');
            clearForm();
            switchMode('view');
        }, 500);
    }
}

function cancelOperation() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Are you sure you want to cancel?')) {
            return;
        }
    }

    isDirty = false;
    
    if (currentMode === 'add') {
        clearForm();
    } else if (currentData) {
        loadDataToForm(currentData);
    }
    
    switchMode('view');
    showMessage('Operation cancelled', 'info');
}

function navigatePrevious() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Continue navigation?')) {
            return;
        }
    }
    showMessage('Loading previous record...', 'info');
    // In a real application, this would load the previous record
}

function navigateNext() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Continue navigation?')) {
            return;
        }
    }
    showMessage('Loading next record...', 'info');
    // In a real application, this would load the next record
}

function searchCollateralType() {
    showMessage('Search collateral type feature - connect to backend', 'info');
    // In a real application, this would open a search dialog
}

function searchCurrency() {
    showMessage('Search currency feature - connect to backend', 'info');
    // In a real application, this would open a search dialog
}

function validateForm() {
    const requiredFields = [
        { field: typeId, name: 'Type ID' },
        { field: description, name: 'Description' },
        { field: category, name: 'Category' },
        { field: valueType, name: 'Value Type' },
        { field: revaluationType, name: 'Revaluation Type' },
        { field: currencyId, name: 'Currency ID' }
    ];

    // Remove previous validation states
    requiredFields.forEach(({ field }) => {
        field.classList.remove('is-invalid');
        field.classList.remove('is-valid');
    });

    // Validate each field
    let isValid = true;
    let firstInvalidField = null;

    for (const { field, name } of requiredFields) {
        const value = field.value ? field.value.trim() : '';
        
        // Check if empty or has placeholder value
        if (!value || value === '' || value === '--Select--') {
            field.classList.add('is-invalid');
            if (!firstInvalidField) {
                firstInvalidField = field;
                showMessage(`${name} is required`, 'error');
            }
            isValid = false;
        }
    }

    if (firstInvalidField) {
        firstInvalidField.focus();
    }

    return isValid;
}

function clearForm() {
    typeId.value = '';
    description.value = '';
    category.value = '';
    valueType.value = '';
    revaluationType.value = '';
    revaluationRate.value = '';
    insuranceRequired.checked = false;
    margin.value = '';
    currencyId.value = '';
    currencyName.value = '';
    
    createdBy.value = '';
    modifiedBy.value = '';
    supervisedBy.value = '';
    createdOn.value = '';
    modifiedOn.value = '';
    supervisedOn.value = '';
    
    currentData = null;
    isDirty = false;
}

function loadDataToForm(data) {
    typeId.value = data.typeId || '';
    description.value = data.description || '';
    category.value = data.category || '';
    valueType.value = data.valueType || '';
    revaluationType.value = data.revaluationType || '';
    revaluationRate.value = data.revaluationRate || '';
    insuranceRequired.checked = data.insuranceRequired || false;
    margin.value = data.margin || '';
    currencyId.value = data.currencyId || '';
    currencyName.value = data.currencyName || '';
}

function showMessage(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // In a real application, this would show a toast notification
    // You can integrate with your existing toast system here
}
