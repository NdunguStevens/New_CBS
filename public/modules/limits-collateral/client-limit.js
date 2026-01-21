// Client Limit - Main JavaScript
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
const btnVerify = document.getElementById('btnVerify');
const btnAdd = document.getElementById('btnAdd');
const btnEdit = document.getElementById('btnEdit');
const btnSave = document.getElementById('btnSave');
const btnWithdraw = document.getElementById('btnWithdraw');
const btnCancel = document.getElementById('btnCancel');
const btnPrevious = document.getElementById('btnPrevious');
const btnNext = document.getElementById('btnNext');
const btnAlter = document.getElementById('btnAlter');
const btnUpdate = document.getElementById('btnUpdate');

// DOM Elements - Form Fields
const branchId = document.getElementById('BranchId');
const branchName = document.getElementById('BranchName');
const limitId = document.getElementById('LimitId');
const clientId = document.getElementById('ClientId');
const referenceNo = document.getElementById('ReferenceNo');
const currencyId = document.getElementById('CurrencyId');
const currencyName = document.getElementById('CurrencyName');
const limitLevel = document.getElementById('LimitLevel');
const effectiveDate = document.getElementById('EffectiveDate');
const sanctionedDate = document.getElementById('SanctionedDate');
const dpDefinition = document.getElementById('DpDefinition');
const remarks = document.getElementById('Remarks');
const limitType = document.getElementById('LimitType');
const expiryDate = document.getElementById('ExpiryDate');
const sanctionedLimit = document.getElementById('SanctionedLimit');
const drawingPower = document.getElementById('DrawingPower');

// DOM Elements - Behind the Scene
const netCollateralValue = document.getElementById('NetCollateralValue');
const status = document.getElementById('Status');
const totalApportionedValue = document.getElementById('TotalApportionedValue');
const withdrawnDate = document.getElementById('WithdrawnDate');
const withdrawnReason = document.getElementById('WithdrawnReason');
const createdBy = document.getElementById('CreatedBy');
const modifiedBy = document.getElementById('ModifiedBy');
const supervisedBy = document.getElementById('SupervisedBy');
const createdOn = document.getElementById('CreatedOn');
const modifiedOn = document.getElementById('ModifiedOn');
const supervisedOn = document.getElementById('SupervisedOn');

// DOM Elements - Limit Details Table
const limitDetailsTableBody = document.getElementById('limitDetailsTableBody');

// Form State
let currentMode = 'view'; // 'view', 'add', 'edit', 'verify'
let currentData = null;
let isDirty = false;

// Event Listeners - Action Buttons
if (btnView) btnView.addEventListener('click', () => switchMode('view'));
if (btnVerify) btnVerify.addEventListener('click', () => switchMode('verify'));
if (btnAdd) btnAdd.addEventListener('click', () => switchMode('add'));
if (btnEdit) btnEdit.addEventListener('click', () => switchMode('edit'));
if (btnSave) btnSave.addEventListener('click', saveClientLimit);
if (btnWithdraw) btnWithdraw.addEventListener('click', withdrawClientLimit);
if (btnCancel) btnCancel.addEventListener('click', cancelOperation);
if (btnPrevious) btnPrevious.addEventListener('click', navigatePrevious);
if (btnNext) btnNext.addEventListener('click', navigateNext);
if (btnAlter) btnAlter.addEventListener('click', alterLimitDetails);
if (btnUpdate) btnUpdate.addEventListener('click', updateLimitDetails);

// Event Listener - Auto-load when LimitId is entered
if (limitId) {
    limitId.addEventListener('blur', () => {
        if (limitId.value.trim() && currentMode === 'view') {
            loadClientLimit();
        }
    });
    
    limitId.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && limitId.value.trim()) {
            e.preventDefault();
            loadClientLimit();
        }
    });
}

// Track form changes
const trackableFields = [branchId, limitId, clientId, referenceNo, currencyId, limitLevel, 
                        effectiveDate, sanctionedDate, dpDefinition, remarks, limitType, 
                        expiryDate, sanctionedLimit, drawingPower];

trackableFields.forEach(field => {
    if (field) {
        field.addEventListener('input', () => {
            if (currentMode === 'add' || currentMode === 'edit') {
                isDirty = true;
            }
        });
        field.addEventListener('change', () => {
            if (currentMode === 'add' || currentMode === 'edit') {
                isDirty = true;
            }
        });
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Client Limit page initialized');
    console.log('🌍 Environment:', window.Environment);
    switchMode('view');
    
    // Attach search button listeners
    const searchButtons = document.querySelectorAll('.btn[aria-label*="Search"]');
    searchButtons.forEach(btn => {
        btn.addEventListener('click', handleSearch);
    });
    
    // Add real-time validation for numeric fields
    if (sanctionedLimit) {
        sanctionedLimit.addEventListener('input', (e) => {
            const value = e.target.value;
            if (value && isNaN(parseFloat(value))) {
                e.target.classList.add('is-invalid');
            } else {
                e.target.classList.remove('is-invalid');
            }
        });
    }
    
    if (drawingPower) {
        drawingPower.addEventListener('input', (e) => {
            const value = e.target.value;
            if (value && isNaN(parseFloat(value))) {
                e.target.classList.add('is-invalid');
            } else {
                e.target.classList.remove('is-invalid');
            }
        });
    }
    
    // Clear validation on focus
    document.querySelectorAll('.form-control, .form-select').forEach(field => {
        field.addEventListener('focus', () => {
            field.classList.remove('is-invalid');
        });
    });
});

function switchMode(mode) {
    currentMode = mode;
    updateUIForMode();
}

function updateUIForMode() {
    const isView = currentMode === 'view';
    const isAdd = currentMode === 'add';
    const isEdit = currentMode === 'edit';
    const isVerify = currentMode === 'verify';

    // Enable/Disable buttons
    if (btnView) btnView.disabled = isView;
    if (btnVerify) btnVerify.disabled = isVerify;
    if (btnAdd) btnAdd.disabled = isAdd;
    if (btnEdit) btnEdit.disabled = isEdit || isAdd || !currentData;
    if (btnSave) btnSave.disabled = isView || isVerify;
    if (btnWithdraw) btnWithdraw.disabled = isView || isAdd || !currentData;
    if (btnCancel) btnCancel.disabled = isView || isVerify;

    // Enable/Disable search buttons based on mode
    const searchButtons = document.querySelectorAll('.btn[aria-label*="Search"]');
    searchButtons.forEach(btn => {
        btn.disabled = isView || isVerify;
    });

    // Enable/Disable form fields based on mode
    const editableFields = [
        branchId, limitId, clientId, referenceNo, currencyId,
        limitLevel, effectiveDate, sanctionedDate, dpDefinition,
        remarks, limitType, expiryDate, sanctionedLimit, drawingPower
    ];

    editableFields.forEach(field => {
        if (!field) return;
        
        if (isView || isVerify) {
            field.setAttribute('readonly', 'true');
            if (field.tagName === 'SELECT') {
                field.disabled = true;
            }
        } else {
            field.removeAttribute('readonly');
            if (field.tagName === 'SELECT') {
                field.disabled = false;
            }
            
            // In edit mode, limit ID should not be editable
            if (isEdit && field === limitId) {
                field.setAttribute('readonly', 'true');
            }
        }
    });

    // Behind the scene fields are always readonly
    const readonlyFields = [
        netCollateralValue, status, totalApportionedValue,
        withdrawnDate, withdrawnReason, createdBy, modifiedBy,
        supervisedBy, createdOn, modifiedOn, supervisedOn
    ];

    readonlyFields.forEach(field => {
        if (field) {
            field.setAttribute('readonly', 'true');
            if (field.tagName === 'SELECT') {
                field.disabled = true;
            }
        }
    });

    // Also handle currency/branch name fields (readonly lookups)
    if (branchName) branchName.setAttribute('readonly', 'true');
    if (currencyName) currencyName.setAttribute('readonly', 'true');

    if (isAdd) {
        clearForm();
    }
    
    console.log(`📋 Mode switched to: ${currentMode}`);
}

function loadClientLimit() {
    // Fetch client limit data from backend
    if (!limitId.value.trim()) {
        showMessage('Please enter a Limit ID', 'warning');
        return;
    }
    
    showMessage('Loading client limit...', 'info');
    
    // Get data from Environment or use defaults
    const ourBranchID = branchId?.value || window.Environment?.branchID || "0325";
    const operatorID = window.Environment?.operatorID || "CYNTHIA_WANJIRU";
    
    const requestData = {
        OurBranchID: ourBranchID,
        LimitID: limitId.value.trim(),
        RefNo: referenceNo?.value || "0",
        ClientID: clientId?.value || "ClientID",
        OperatorID: operatorID,
        Direction: "1"
    };
    
    console.log('🔍 Loading Client Limit:', requestData);
    
    LimitsCollateralService.getLimitClients(requestData)
        .then(result => {
            console.log('📥 API Response:', result);
            
            if (result.success && result.data) {
                showMessage('Client limit loaded', 'success');
                
                // Parse the response - it has Details, Details01, and Details02
                const details = result.data.Details?.[0] || {};
                const details01 = result.data.Details01?.[0] || {};
                const details02 = result.data.Details02?.[0] || {};
                
                console.log('📋 Details:', details);
                console.log('📋 Details01:', details01);
                console.log('📋 Details02:', details02);
                
                // Map API response to form fields
                const mappedData = {
                    // From Details02 (main data)
                    ourBranchID: details02.OurBranchID || '',
                    limitID: details02.LimitID || '',
                    refNo: details02.RefNo || '',
                    clientID: details02.ClientID || '',
                    clientName: details02.ClientName || '',
                    currencyID: details02.CurrencyID || '',
                    currencyName: details02.CurrencyName || '',
                    effectiveDate: details02.EffectiveDate || '',
                    expiryDate: details02.ExpiryDate || '',
                    limitTypeID: details02.LimitTypeID || '',
                    sanctionedDate: details02.SanctionedDate || '',
                    sanctionedLimit: details02.Sanctionedlimit || '',
                    dpDefinitionID: details02.DPDefinitionID || '',
                    drawingPower: details02.DrawingPower || '',
                    remarks: details02.Remarks || '',
                    parentLimitID: details02.ParentLimitID || '',
                    
                    // From Details01 (status/collateral)
                    totalApportionedValue: details01.TotalApportionedValue || 0,
                    netCollateralValue: details01.NetCollateralValue || 0,
                    withdrawnDate: details01.WithdrawnDate || '',
                    withdrawnReason: details01.WithdrawnReason || '',
                    limitStatusID: details01.LimitStatusID || '',
                    status: details01.Status || '',
                    
                    // Behind the scene fields
                    createdBy: details02.CreatedBy || '',
                    createdOn: details02.CreatedOn || '',
                    modifiedBy: details02.ModifiedBy || '',
                    modifiedOn: details02.ModifiedOn || '',
                    supervisedBy: details02.SupervisedBy || '',
                    supervisedOn: details02.SupervisedOn || ''
                };
                
                console.log('✅ Mapped Data:', mappedData);
                
                currentData = mappedData;
                loadDataToForm(mappedData);
                
                // Extract the actual LimitID to use for sub-queries
                const actualLimitID = details02.LimitID || limitId.value.trim();
                const actualClientID = details02.ClientID || clientId?.value;
                
                console.log(`🔑 Using LimitID: ${actualLimitID}, ClientID: ${actualClientID}`);
                
                // Load product limits
                if (actualClientID && actualLimitID) {
                    loadProductLimits(ourBranchID, actualLimitID, actualClientID, operatorID);
                }
                
                // Load collaterals
                if (actualLimitID) {
                    loadCollaterals(ourBranchID, actualLimitID, operatorID);
                }
            } else {
                console.warn('⚠️ No data in response:', result);
                showMessage(result.message || 'No data found for this limit ID', 'warning');
            }
        })
        .catch(error => {
            console.error('💥 Error loading client limit:', error);
            showMessage('Error loading client limit', 'error');
        });
}

function loadProductLimits(branchID, limitID, clientID, operatorID) {
    console.log('🔍 Loading Product Limits...');
    
    // Validate that we have required IDs
    if (!limitID || limitID.trim() === '' || !clientID || clientID.trim() === '') {
        console.warn('⚠️ Missing Limit ID or Client ID for product limits');
        displayProductLimits([]);
        return;
    }
    
    const requestData = {
        OurBranchID: branchID || "0325",
        LimitID: limitID.trim(),
        ClientID: clientID.trim(),
        OperatorID: operatorID || "CYNTHIA_WANJIRU"
    };
    
    console.log('📤 Request Data (getLimitClientDetails):', requestData);
    
    LimitsCollateralService.getLimitClientDetails(requestData)
        .then(result => {
            console.log('📥 API Response (getLimitClientDetails):', result);
            
            if (result.success && result.data && result.data.Details) {
                const productLimits = result.data.Details;
                console.log('📋 Product Limits:', productLimits);
                
                displayProductLimits(productLimits);
            } else {
                console.warn('⚠️ No product limits found');
                displayProductLimits([]);
            }
        })
        .catch(error => {
            console.error('💥 Error loading product limits:', error);
            displayProductLimits([]);
        });
}

function loadCollaterals(branchID, limitID, operatorID) {
    console.log('🔍 Loading Collaterals...');
    
    // Validate that we have a limitID
    if (!limitID || limitID.trim() === '') {
        console.warn('⚠️ No Limit ID provided for collaterals');
        displayCollaterals([]);
        return;
    }
    
    const requestData = {
        OurBranchID: branchID || "0325",
        LimitID: limitID.trim(),
        CollateralID: "N",
        RefNo: "0",
        OperatorID: operatorID || "CYNTHIA_WANJIRU",
        Direction: "1"
    };
    
    console.log('📤 Request Data (getLimitCollaterals):', requestData);
    
    LimitsCollateralService.getLimitCollaterals(requestData)
        .then(result => {
            console.log('📥 API Response (getLimitCollaterals):', result);
            
            if (result.success && result.data) {
                const collaterals = result.data.Details02 || [];
                console.log('📋 Collaterals:', collaterals);
                
                displayCollaterals(collaterals);
            } else {
                console.warn('⚠️ No collaterals found');
                displayCollaterals([]);
            }
        })
        .catch(error => {
            console.error('💥 Error loading collaterals:', error);
            displayCollaterals([]);
        });
}

function displayProductLimits(productLimits) {
    const tbody = document.getElementById('productLimitsTableBody');
    
    if (!tbody) {
        console.warn('Product limits table body not found');
        return;
    }
    
    if (!productLimits || productLimits.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No product limits available</td></tr>';
        return;
    }
    
    tbody.innerHTML = productLimits.map(limit => {
        const available = (limit.LimitAmount || 0) - (limit.UtilizedAmount || 0);
        return `
            <tr>
                <td>${limit.ProductID || ''}</td>
                <td>${limit.AccountID || '-'}</td>
                <td class="text-end">${formatNumber(limit.LimitAmount)}</td>
                <td class="text-end">${formatNumber(limit.UtilizedAmount)}</td>
                <td class="text-end">${formatNumber(available)}</td>
                <td>${limit.LimitTypeID || ''}</td>
                <td>
                    <span class="badge ${limit.LimitStatusID === 'A' ? 'bg-success' : 'bg-secondary'}">
                        ${limit.LimitStatusID === 'A' ? 'Active' : limit.LimitStatusID || '-'}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

function displayCollaterals(collaterals) {
    const tbody = document.getElementById('collateralsTableBody');
    
    if (!tbody) {
        console.warn('Collaterals table body not found');
        return;
    }
    
    if (!collaterals || collaterals.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No collaterals available</td></tr>';
        return;
    }
    
    tbody.innerHTML = collaterals.map(collateral => {
        return `
            <tr>
                <td>${collateral.CollateralID || ''}</td>
                <td>${collateral.CollateralType || '-'}</td>
                <td class="text-end">${formatNumber(collateral.CollateralValue)}</td>
                <td class="text-end">${formatNumber(collateral.ApportionedValue)}</td>
                <td class="text-end">${collateral.ApportionmentRate || 0}%</td>
                <td>
                    <span class="badge ${collateral.Status === 'Active' ? 'bg-success' : 'bg-secondary'}">
                        ${collateral.Status || '-'}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

function formatNumber(value) {
    if (!value || value === 0) return '0.00';
    return parseFloat(value).toLocaleString('en-US', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
    });
}

function saveClientLimit() {
    if (!validateForm()) {
        return;
    }

    const ourBranchID = branchId?.value || window.Environment?.branchID || "0325";
    const operatorID = window.Environment?.operatorID || "CYNTHIA_WANJIRU";

    const data = {
        OurBranchID: ourBranchID,
        LimitID: limitId?.value || '',
        RefNo: referenceNo?.value || '',
        ClientID: clientId?.value || '',
        CurrencyID: currencyId?.value || '',
        EffectiveDate: effectiveDate?.value || '',
        ExpiryDate: expiryDate?.value || '',
        LimitTypeID: limitType?.value || '',
        SanctionedDate: sanctionedDate?.value || '',
        SanctionedLimit: sanctionedLimit?.value || '',
        DPDefinitionID: dpDefinition?.value || '',
        DrawingPower: drawingPower?.value || '',
        Remarks: remarks?.value || '',
        OperatorID: operatorID
    };

    showMessage(`${currentMode === 'add' ? 'Creating' : 'Updating'} client limit...`, 'info');

    const apiCall = currentMode === 'add' 
        ? LimitsCollateralService.createLimitClient(data)
        : LimitsCollateralService.updateLimitClient(data);

    apiCall
        .then(result => {
            if (result.success) {
                showMessage(`Client limit ${currentMode === 'add' ? 'created' : 'updated'} successfully`, 'success');
                currentData = data;
                isDirty = false;
                switchMode('view');
            } else {
                showMessage(result.message || 'Failed to save client limit', 'error');
            }
        })
        .catch(error => {
            console.error('Error saving client limit:', error);
            showMessage('Error saving client limit', 'error');
        });
}

function withdrawClientLimit() {
    if (!limitId || !limitId.value.trim()) {
        showMessage('Please select a client limit to withdraw', 'warning');
        return;
    }

    if (!confirm('Are you sure you want to withdraw this client limit? This action may require supervisor approval.')) {
        return;
    }
    
    const withdrawnReasonInput = prompt('Please enter withdrawal reason:');
    if (!withdrawnReasonInput || withdrawnReasonInput.trim() === '') {
        showMessage('Withdrawal reason is required', 'warning');
        return;
    }
    
    showMessage('Withdrawing client limit...', 'info');
    
    const ourBranchID = branchId?.value || window.Environment?.branchID || "0325";
    const operatorID = window.Environment?.operatorID || "CYNTHIA_WANJIRU";
    
    const data = {
        OurBranchID: ourBranchID,
        LimitID: limitId.value.trim(),
        RefNo: referenceNo?.value || '',
        ClientID: clientId?.value || '',
        WithdrawnReason: withdrawnReasonInput,
        OperatorID: operatorID
    };
    
    LimitsCollateralService.withdrawLimitClient(data)
        .then(result => {
            if (result.success) {
                showMessage('Client limit withdrawn successfully', 'success');
                loadClientLimit(); // Reload to show updated status
            } else {
                showMessage(result.message || 'Failed to withdraw client limit', 'error');
            }
        })
        .catch(error => {
            console.error('Error withdrawing client limit:', error);
            showMessage('Error withdrawing client limit', 'error');
        });
}

function cancelOperation() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Are you sure you want to cancel?')) {
            return;
        }
    }

    isDirty = false;
    
    // Reload last saved data if available
    if (currentData) {
        loadDataToForm(currentData);
        showMessage('Changes discarded', 'info');
    } else {
        clearForm();
        showMessage('Operation cancelled', 'info');
    }
    
    switchMode('view');
}

function validateForm() {
    const requiredFields = [
        { field: branchId, name: 'Branch ID' },
        { field: limitId, name: 'Limit ID' },
        { field: clientId, name: 'Client ID' },
        { field: limitLevel, name: 'Limit Level' },
        { field: currencyId, name: 'Currency ID' },
        { field: limitType, name: 'Limit Type' },
        { field: effectiveDate, name: 'Effective Date' },
        { field: sanctionedDate, name: 'Sanctioned Date' },
        { field: dpDefinition, name: 'DP Definition' },
        { field: sanctionedLimit, name: 'Sanctioned Limit' }
    ];

    // Remove previous validation states
    document.querySelectorAll('.form-control, .form-select').forEach(field => {
        field.classList.remove('is-invalid');
        field.classList.remove('is-valid');
    });

    // Validate each field
    let isValid = true;
    let firstInvalidField = null;
    const errors = [];

    for (const { field, name } of requiredFields) {
        if (!field) continue;
        
        const value = field.value ? field.value.trim() : '';
        
        // Check if empty or has placeholder value
        if (!value || value === '' || value === '--Select--') {
            field.classList.add('is-invalid');
            errors.push(name);
            if (!firstInvalidField) {
                firstInvalidField = field;
            }
            isValid = false;
        } else {
            field.classList.add('is-valid');
        }
    }

    // Validate numeric fields
    if (sanctionedLimit && sanctionedLimit.value) {
        const value = parseFloat(sanctionedLimit.value);
        if (isNaN(value) || value <= 0) {
            sanctionedLimit.classList.add('is-invalid');
            errors.push('Sanctioned Limit must be a positive number');
            isValid = false;
            if (!firstInvalidField) firstInvalidField = sanctionedLimit;
        }
    }

    if (drawingPower && drawingPower.value) {
        const value = parseFloat(drawingPower.value);
        if (isNaN(value) || value < 0) {
            drawingPower.classList.add('is-invalid');
            errors.push('Drawing Power must be a valid number');
            isValid = false;
            if (!firstInvalidField) firstInvalidField = drawingPower;
        }
    }

    // Show validation errors
    if (!isValid) {
        if (errors.length === 1) {
            showMessage(`${errors[0]} is required`, 'error');
        } else if (errors.length > 1) {
            showMessage(`Please fill in all required fields (${errors.length} errors)`, 'error');
        }
        
        if (firstInvalidField) {
            firstInvalidField.focus();
        }
    }

    return isValid;
}

function handleSearch(event) {
    const button = event.currentTarget;
    const ariaLabel = button.getAttribute('aria-label');
    
    // Search buttons should only work in add or edit mode
    if (currentMode === 'view' || currentMode === 'verify') {
        showMessage('Please switch to Add or Edit mode to search', 'warning');
        return;
    }
    
    showMessage(`${ariaLabel} feature - connect to backend`, 'info');
    // In a real application, this would open a search dialog
}

function clearForm() {
    const formFields = document.querySelectorAll('.form-control, .form-select');
    formFields.forEach(field => {
        if (field.type === 'checkbox') {
            field.checked = false;
        } else {
            field.value = '';
        }
    });
    
    currentData = null;
    isDirty = false;
}

function loadDataToForm(data) {
    // Main form fields
    if (branchId) branchId.value = data.ourBranchID || '';
    if (limitId) limitId.value = data.limitID || '';
    if (clientId) clientId.value = data.clientID || '';
    if (referenceNo) referenceNo.value = data.refNo || '';
    if (currencyId) currencyId.value = data.currencyID || '';
    if (currencyName) currencyName.value = data.currencyName || '';
    if (effectiveDate) effectiveDate.value = data.effectiveDate || '';
    if (expiryDate) expiryDate.value = data.expiryDate || '';
    if (limitType) limitType.value = data.limitTypeID || '';
    if (sanctionedDate) sanctionedDate.value = data.sanctionedDate || '';
    if (sanctionedLimit) sanctionedLimit.value = data.sanctionedLimit || '';
    if (dpDefinition) dpDefinition.value = data.dpDefinitionID || '';
    if (drawingPower) drawingPower.value = data.drawingPower || '';
    if (remarks) remarks.value = data.remarks || '';
    
    // Behind the scene fields
    if (netCollateralValue) netCollateralValue.value = data.netCollateralValue || '';
    if (status) status.value = data.status || '';
    if (totalApportionedValue) totalApportionedValue.value = data.totalApportionedValue || '';
    if (withdrawnDate) withdrawnDate.value = data.withdrawnDate || '';
    if (withdrawnReason) withdrawnReason.value = data.withdrawnReason || '';
    if (createdBy) createdBy.value = data.createdBy || '';
    if (modifiedBy) modifiedBy.value = data.modifiedBy || '';
    if (supervisedBy) supervisedBy.value = data.supervisedBy || '';
    if (createdOn) createdOn.value = data.createdOn || '';
    if (modifiedOn) modifiedOn.value = data.modifiedOn || '';
    if (supervisedOn) supervisedOn.value = data.supervisedOn || '';
}

function loadLimitDetailsTable(details) {
    if (!limitDetailsTableBody) return;
    
    if (!details || details.length === 0) {
        clearLimitDetailsTable();
        return;
    }
    
    const rows = details.map(item => `
        <tr>
            <td>${item.LimitID || ''}</td>
            <td>${item.ProductID || ''}</td>
            <td class="text-end">${item.LimitAmount || '0.00'}</td>
            <td class="text-end">${item.UtilizedAmount || '0.00'}</td>
            <td class="text-center">${item.LimitTypeID || ''}</td>
            <td class="text-center">${item.LimitStatusID || ''}</td>
            <td>${item.WithdrawnBy || ''}</td>
            <td>${item.WithdrawnReason || ''}</td>
        </tr>
    `).join('');
    
    limitDetailsTableBody.innerHTML = rows;
    console.log(`📊 Loaded ${details.length} limit detail records`);
}

function clearLimitDetailsTable() {
    if (!limitDetailsTableBody) return;
    
    limitDetailsTableBody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center text-muted">No limit details available</td>
        </tr>
    `;
}

function alterLimitDetails() {
    showMessage('Alter limit details - Feature connected to backend', 'info');
    // In a real application, this would open a dialog to modify limit details
}

function updateLimitDetails() {
    showMessage('Update limit details - Feature connected to backend', 'info');
    // In a real application, this would refresh the limit details from the backend
}

function navigatePrevious() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Continue navigation?')) {
            return;
        }
    }
    
    if (!limitId.value.trim()) {
        showMessage('No limit ID selected', 'warning');
        return;
    }
    
    showMessage('Loading previous record...', 'info');
    
    const ourBranchID = branchId?.value || window.Environment?.branchID || "0325";
    const operatorID = window.Environment?.operatorID || "CYNTHIA_WANJIRU";
    
    const requestData = {
        OurBranchID: ourBranchID,
        LimitID: limitId.value.trim(),
        RefNo: referenceNo?.value || "0",
        ClientID: clientId?.value || "ClientID",
        OperatorID: operatorID,
        Direction: "0" // 0 for previous
    };
    
    LimitsCollateralService.getLimitClients(requestData)
        .then(result => {
            if (result.success && result.data && result.data.Details02 && result.data.Details02.length > 0) {
                const details02 = result.data.Details02[0];
                limitId.value = details02.LimitID || limitId.value;
                loadClientLimit();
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
    
    if (!limitId.value.trim()) {
        showMessage('No limit ID selected', 'warning');
        return;
    }
    
    showMessage('Loading next record...', 'info');
    
    const ourBranchID = branchId?.value || window.Environment?.branchID || "0325";
    const operatorID = window.Environment?.operatorID || "CYNTHIA_WANJIRU";
    
    const requestData = {
        OurBranchID: ourBranchID,
        LimitID: limitId.value.trim(),
        RefNo: referenceNo?.value || "0",
        ClientID: clientId?.value || "ClientID",
        OperatorID: operatorID,
        Direction: "1" // 1 for next
    };
    
    LimitsCollateralService.getLimitClients(requestData)
        .then(result => {
            if (result.success && result.data && result.data.Details02 && result.data.Details02.length > 0) {
                const details02 = result.data.Details02[0];
                limitId.value = details02.LimitID || limitId.value;
                loadClientLimit();
            } else {
                showMessage('No next record found', 'info');
            }
        })
        .catch(error => {
            console.error('Error navigating to next record:', error);
            showMessage('Error loading next record', 'error');
        });
}

function showMessage(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    
    const toast = document.getElementById('formToast');
    if (!toast) return;
    
    // Map types to Bootstrap classes
    const typeClass = {
        'success': 'alert-success',
        'error': 'alert-danger',
        'warning': 'alert-warning',
        'info': 'alert-info'
    }[type] || 'alert-info';
    
    // Set message and styling
    toast.className = `alert position-fixed bottom-0 end-0 m-3 ${typeClass}`;
    toast.textContent = message;
    toast.style.minWidth = '300px';
    toast.style.zIndex = '9999';
    
    // Show toast
    toast.classList.remove('d-none');
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        toast.classList.add('d-none');
    }, 3000);
}

})(); // End of async IIFE
