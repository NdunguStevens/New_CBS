// Collateral Types - Main JavaScript
// Limits & Collateral Module

// Initialize services and load dependencies
(async function() {
  const { ServiceLoader } = window;
  
  // Load required services
  await ServiceLoader.loadCore();
  await ServiceLoader.loadLimitsCollateralService();
  await ServiceLoader.loadLookupService();
  await ServiceLoader.loadSearchService();
  
  // Get services
  const LimitsCollateralService = window.LimitsCollateralService;
  const LookupService = window.LookupService;
  const SearchService = window.SearchService;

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

// Event Listener - Auto-load when TypeId is entered
typeId.addEventListener('blur', () => {
    if (typeId.value.trim() && currentMode === 'view') {
        loadCollateralType();
    }
});

// Event Listeners - Form Change Detection
const formInputs = [typeId, description, category, valueType, revaluationType, revaluationRate, margin, currencyId];
formInputs.forEach(input => {
    input.addEventListener('change', () => isDirty = true);
});
insuranceRequired.addEventListener('change', () => isDirty = true);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Collateral Types page initialized');
    console.log('🌍 Environment:', window.Environment);
    switchMode('view');
    initializeDropdowns();
});

// Initialize dropdowns with data
async function initializeDropdowns() {
    try {
        // Load category options if using system codes
        // const categories = await LookupService.getSystemCodeOptions("CategoryID");
        // populateDropdown(category, categories);
        
        // For now, dropdowns are hard-coded in HTML
        console.log('Dropdowns initialized');
    } catch (error) {
        console.error('Error loading dropdowns:', error);
        showMessage('Error loading dropdown data', 'error');
    }
}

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
    // Fetch collateral type data from backend
    if (typeId.value.trim()) {
        showMessage('Loading collateral type...', 'info');
        
        // Get data from Environment or use defaults
        const bankID = window.Environment?.bankID || "00";
        const branchID = window.Environment?.branchID || "0325";
        const operatorID = window.Environment?.operatorID || "CYNTHIA_WANJIRU";
        
        const requestData = {
            BankID: bankID,
            OurBranchID: branchID,
            CollateralTypeID: typeId.value.trim(),
            OperatorID: operatorID,
            Direction: "1"
        };
        
        console.log('🔍 Loading Collateral Type:', requestData);
        
        LimitsCollateralService.getCollateralTypes(requestData)
            .then(result => {
                console.log('📥 API Response:', result);
                
                if (result.success) {
                    // Parse the response data from Details01 array
                    if (result.data && result.data.Details01 && result.data.Details01.length > 0) {
                        const details = result.data.Details01[0];
                        console.log('📋 Details01:', details);
                        
                        // Map API response to form fields
                        const mappedData = {
                            typeId: details.CollateralTypeID || typeId.value,
                            description: details.Description || '',
                            category: details.CollateralCategoryID || '',
                            valueType: details.CollateralValueTypeID || '',
                            revaluationType: details.RevaluationTypeID || '',
                            revaluationRate: details.RevaluationRate || '',
                            insuranceRequired: details.InsuranceRequired === 'Y' || details.InsuranceRequired === true || details.InsuranceRequired === 'true',
                            margin: details.Margin || '',
                            currencyId: details.CurrencyID || '',
                            currencyName: details.Currency || '',
                            createdBy: details.CreatedBy || '',
                            createdOn: details.CreatedOn || '',
                            modifiedBy: details.ModifiedBy || '',
                            modifiedOn: details.ModifiedOn || '',
                            supervisedBy: details.SupervisedBy || '',
                            supervisedOn: details.SupervisedOn || ''
                        };
                        
                        console.log('✅ Mapped Data:', mappedData);
                        
                        currentData = mappedData;
                        loadDataToForm(mappedData);
                        showMessage('Collateral type loaded successfully', 'success');
                    } else {
                        console.warn('⚠️ No Details01 in response:', result.data);
                        showMessage('No data found for this collateral type', 'warning');
                    }
                } else {
                    console.error('❌ API Error:', result.message);
                    showMessage(result.message || 'Failed to load collateral type', 'error');
                }
            })
            .catch(error => {
                console.error('💥 Error loading collateral type:', error);
                showMessage('Error loading collateral type', 'error');
            });
    }
}

function saveCollateralType() {
    if (!validateForm()) {
        return;
    }

    const bankID = window.Environment?.bankID || "001";
    const branchID = window.Environment?.branchID || "002";
    const operatorID = window.Environment?.operatorID || "web_portal";

    const data = {
        BankID: bankID,
        OurBranchID: branchID,
        CollateralTypeID: typeId.value,
        Description: description.value,
        Category: category.value,
        ValueType: valueType.value,
        RevaluationType: revaluationType.value,
        RevaluationRate: revaluationRate.value,
        InsuranceRequired: insuranceRequired.checked ? 'Y' : 'N',
        Margin: margin.value,
        CurrencyID: currencyId.value,
        OperatorID: operatorID
    };

    showMessage(`${currentMode === 'add' ? 'Creating' : 'Updating'} collateral type...`, 'info');

    const apiCall = currentMode === 'add' 
        ? LimitsCollateralService.createCollateralType(data)
        : LimitsCollateralService.updateCollateralType(data);

    apiCall
        .then(result => {
            if (result.success) {
                showMessage(`Collateral type ${currentMode === 'add' ? 'created' : 'updated'} successfully`, 'success');
                currentData = data;
                isDirty = false;
                switchMode('view');
            } else {
                showMessage(result.message || 'Failed to save collateral type', 'error');
            }
        })
        .catch(error => {
            console.error('Error saving collateral type:', error);
            showMessage('Error saving collateral type', 'error');
        });
}

function deleteCollateralType() {
    if (!typeId.value.trim()) {
        showMessage('No collateral type selected to delete', 'warning');
        return;
    }

    if (confirm(`Are you sure you want to delete collateral type:\n${typeId.value} - ${description.value}?`)) {
        showMessage('Deleting collateral type...', 'info');
        
        const bankID = window.Environment?.bankID || "001";
        const branchID = window.Environment?.branchID || "002";
        const operatorID = window.Environment?.operatorID || "web_portal";
        
        const data = {
            BankID: bankID,
            OurBranchID: branchID,
            CollateralTypeID: typeId.value,
            OperatorID: operatorID
        };
        
        LimitsCollateralService.deleteCollateralType(data)
            .then(result => {
                if (result.success) {
                    showMessage('Collateral type deleted successfully', 'success');
                    clearForm();
                    switchMode('view');
                } else {
                    showMessage(result.message || 'Failed to delete collateral type', 'error');
                }
            })
            .catch(error => {
                console.error('Error deleting collateral type:', error);
                showMessage('Error deleting collateral type', 'error');
            });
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
    
    if (!typeId.value.trim()) {
        showMessage('No collateral type selected', 'warning');
        return;
    }
    
    showMessage('Loading previous record...', 'info');
    
    const bankID = window.Environment?.bankID || "001";
    const branchID = window.Environment?.branchID || "002";
    const operatorID = window.Environment?.operatorID || "web_portal";
    
    const requestData = {
        BankID: bankID,
        OurBranchID: branchID,
        CollateralTypeID: typeId.value.trim(),
        OperatorID: operatorID,
        Direction: "0" // 0 for previous
    };
    
    LimitsCollateralService.getCollateralTypes(requestData)
        .then(result => {
            if (result.success && result.data && result.data.Details01 && result.data.Details01.length > 0) {
                const details = result.data.Details01[0];
                typeId.value = details.CollateralTypeID || typeId.value;
                loadCollateralType();
            } else {
                showMessage('No previous record found', 'info');
            }
        })
        .catch(error => {
            console.error('Error navigating to previous record:', error);
            showMessage('Error loading previous record', 'error');
        });
}

function navigateNext() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Continue navigation?')) {
            return;
        }
    }
    
    if (!typeId.value.trim()) {
        showMessage('No collateral type selected', 'warning');
        return;
    }
    
    showMessage('Loading next record...', 'info');
    
    const bankID = window.Environment?.bankID || "001";
    const branchID = window.Environment?.branchID || "002";
    const operatorID = window.Environment?.operatorID || "web_portal";
    
    const requestData = {
        BankID: bankID,
        OurBranchID: branchID,
        CollateralTypeID: typeId.value.trim(),
        OperatorID: operatorID,
        Direction: "1" // 1 for next
    };
    
    LimitsCollateralService.getCollateralTypes(requestData)
        .then(result => {
            if (result.success && result.data && result.data.Details && result.data.Details.length > 0) {
                const details = result.data.Details[0];
                typeId.value = details.CollateralTypeID || typeId.value;
                loadCollateralType();
            } else {
                showMessage('No next record found', 'info');
            }
        })
        .catch(error => {
            console.error('Error navigating to next record:', error);
            showMessage('Error loading next record', 'error');
        });
}

function searchCollateralType() {
    const bankID = window.Environment?.bankID || "001";
    const branchID = window.Environment?.branchID || "002";
    const operatorID = window.Environment?.operatorID || "web_portal";
    const moduleID = window.Environment?.moduleID || 1000;
    
    // Open search dialog
    showMessage('Opening search dialog...', 'info');
    
    // Use SearchService to search for collateral types
    const searchTerm = prompt('Enter Collateral Type ID to search:');
    if (!searchTerm) return;
    
    const searchRequest = {
        TableID: "CollateralTypes",
        WhereStmt: `CollateralTypeID like '%${searchTerm}%'`,
        OrderBy: "order by CollateralTypeID asc",
        PrevOrNext: "1",
        RefID: "",
        OperatorID: operatorID,
        ModuleID: moduleID,
        OurBranchID: branchID
    };
    
    SearchService.search(searchRequest)
        .then(result => {
            if (result.success && result.data) {
                // For now, just use the first result
                // In a real app, you'd show a dialog with all results
                if (Array.isArray(result.data) && result.data.length > 0) {
                    typeId.value = result.data[0].CollateralTypeID || searchTerm;
                    loadCollateralType();
                } else if (result.data.CollateralTypeID) {
                    typeId.value = result.data.CollateralTypeID;
                    loadCollateralType();
                } else {
                    showMessage('No matching collateral types found', 'info');
                }
            } else {
                showMessage('No results found', 'info');
            }
        })
        .catch(error => {
            console.error('Error searching collateral types:', error);
            showMessage('Error searching collateral types', 'error');
        });
}

function searchCurrency() {
    const bankID = window.Environment?.bankID || "001";
    const branchID = window.Environment?.branchID || "002";
    const operatorID = window.Environment?.operatorID || "web_portal";
    const moduleID = window.Environment?.moduleID || 1000;
    
    // Open search dialog
    showMessage('Opening currency search dialog...', 'info');
    
    // Use SearchService to search for currencies
    const searchTerm = prompt('Enter Currency ID or Name to search:');
    if (!searchTerm) return;
    
    const searchRequest = {
        TableID: "Currencies",
        WhereStmt: `CurrencyID like '%${searchTerm}%' or CurrencyName like '%${searchTerm}%'`,
        OrderBy: "order by CurrencyID asc",
        PrevOrNext: "1",
        RefID: "",
        OperatorID: operatorID,
        ModuleID: moduleID,
        OurBranchID: branchID
    };
    
    SearchService.search(searchRequest)
        .then(result => {
            if (result.success && result.data) {
                // For now, just use the first result
                if (Array.isArray(result.data) && result.data.length > 0) {
                    const currCode = result.data[0].CurrencyID || '';
                    const currName = result.data[0].CurrencyName || '';
                    currencyId.value = currCode && currName ? `${currCode}             ${currName}` : currCode;
                } else if (result.data.CurrencyID) {
                    const currCode = result.data.CurrencyID;
                    const currName = result.data.CurrencyName || '';
                    currencyId.value = currCode && currName ? `${currCode}             ${currName}` : currCode;
                } else {
                    showMessage('No matching currencies found', 'info');
                }
            } else {
                showMessage('No results found', 'info');
            }
        })
        .catch(error => {
            console.error('Error searching currencies:', error);
            showMessage('Error searching currencies', 'error');
        });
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
    const currCode = data.currencyId || '';
    const currName = data.currencyName || '';
    currencyId.value = currCode && currName ? `${currCode}             ${currName}` : currCode;
    
    // Behind the scene fields
    createdBy.value = data.createdBy || '';
    modifiedBy.value = data.modifiedBy || '';
    supervisedBy.value = data.supervisedBy || '';
    createdOn.value = data.createdOn || '';
    modifiedOn.value = data.modifiedOn || '';
    supervisedOn.value = data.supervisedOn || '';
}

function populateDropdown(selectElement, options) {
    selectElement.innerHTML = '<option value="">--Select--</option>';
    options.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt.value;
        option.textContent = opt.label;
        selectElement.appendChild(option);
    });
}

function showMessage(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // In a real application, this would show a toast notification
    // You can integrate with your existing toast system here
}

})(); // End of async IIFE
