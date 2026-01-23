// Sanction Client Limit - Main JavaScript
// Limits & Collateral Module

(async function() {
  console.log('🚀 Initializing Sanction Client Limit page...');
  
  const { ServiceLoader } = window;
  
  if (!ServiceLoader) {
    console.error('❌ ServiceLoader not found! Make sure serviceLoader.js is loaded.');
    return;
  }
  
  // Load dependencies
  console.log('📦 Loading core services...');
  await ServiceLoader.loadCore();
  console.log('✅ Core services loaded');
  
  console.log('📦 Loading LimitsCollateral service...');
  await ServiceLoader.loadLimitsCollateralService();
  console.log('✅ LimitsCollateral service loaded');
  
  console.log('📦 Loading Lookup service...');
  await ServiceLoader.loadLookupService();
  console.log('✅ Lookup service loaded');
  
  console.log('📦 Loading Search service...');
  await ServiceLoader.loadSearchService();
  console.log('✅ Search service loaded');
  
  // Get services
  const LimitsCollateralService = window.LimitsCollateralService;
  const LookupService = window.LookupService;
  const SearchService = window.SearchService;
  
  if (!LimitsCollateralService) {
    console.error('❌ LimitsCollateralService not available!');
    return;
  }
  
  console.log('✅ All services initialized successfully');
  console.log('LimitsCollateralService methods:', Object.keys(LimitsCollateralService));

// DOM Elements - Action Buttons
const btnView = document.getElementById('btnView');
const btnAdd = document.getElementById('btnAdd');
const btnEdit = document.getElementById('btnEdit');
const btnSave = document.getElementById('btnSave');
const btnReject = document.getElementById('btnReject');
const btnCancel = document.getElementById('btnCancel');
const btnPrevious = document.getElementById('btnPrevious');
const btnNext = document.getElementById('btnNext');

// Form State
let currentMode = 'view'; // 'view', 'add', 'edit'
let currentData = null;
let isDirty = false;

// Event Listeners - Action Buttons
if (btnView) btnView.addEventListener('click', handleViewClick);
if (btnAdd) btnAdd.addEventListener('click', () => switchMode('add'));
if (btnEdit) btnEdit.addEventListener('click', () => switchMode('edit'));
if (btnSave) btnSave.addEventListener('click', saveSanctionClientLimit);
if (btnReject) btnReject.addEventListener('click', rejectSanctionClientLimit);
if (btnCancel) btnCancel.addEventListener('click', cancelOperation);
if (btnPrevious) btnPrevious.addEventListener('click', navigatePrevious);
if (btnNext) btnNext.addEventListener('click', navigateNext);

// Event Listeners - Search Buttons
document.addEventListener('DOMContentLoaded', () => {
    switchMode('add');
    
    // Attach search button listeners
    const searchButtons = document.querySelectorAll('.btn[aria-label*="Search"]');
    searchButtons.forEach(btn => {
        btn.addEventListener('click', handleSearch);
    });
    
    // Auto-fetch data when LimitID is entered
    const limitIdField = document.getElementById('LimitId');
    if (limitIdField) {
        limitIdField.addEventListener('blur', async function() {
            const limitId = this.value.trim();
            if (limitId && (currentMode === 'add' || currentMode === 'edit')) {
                await fetchLimitCollaterals(limitId);
            }
        });
        
        // Also trigger on Enter key
        limitIdField.addEventListener('keypress', async function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const limitId = this.value.trim();
                if (limitId && (currentMode === 'add' || currentMode === 'edit')) {
                    await fetchLimitCollaterals(limitId);
                }
            }
        });
    }
    
    // Auto-fetch client data when ClientID is entered
    const clientIdField = document.getElementById('ClientId');
    if (clientIdField) {
        clientIdField.addEventListener('blur', async function() {
            const clientId = this.value.trim();
            const limitId = document.getElementById('LimitId')?.value.trim();
            if (clientId && limitId && (currentMode === 'add' || currentMode === 'edit')) {
                await fetchLimitClients(clientId, limitId);
            }
        });
        
        // Also trigger on Enter key
        clientIdField.addEventListener('keypress', async function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const clientId = this.value.trim();
                const limitId = document.getElementById('LimitId')?.value.trim();
                if (clientId && limitId && (currentMode === 'add' || currentMode === 'edit')) {
                    await fetchLimitClients(clientId, limitId);
                }
            }
        });
    }
    
    // Make calendar icons clickable to open date picker
    const calendarIconContainers = document.querySelectorAll('.input-group-text:has(.bi-calendar)');
    calendarIconContainers.forEach(container => {
        container.style.cursor = 'pointer';
        container.addEventListener('click', function(e) {
            e.preventDefault();
            const inputGroup = this.parentElement;
            const dateInput = inputGroup.querySelector('input[type="date"]');
            if (dateInput) {
                try {
                    dateInput.showPicker();
                } catch (err) {
                    // Fallback for browsers that don't support showPicker
                    dateInput.focus();
                    dateInput.click();
                }
            }
        });
    });
    
    // Auto-populate Effective Date and Expiry Date based on Sanctioned Date
    const sanctionedDateField = document.getElementById('SanctionedDate');
    const effectiveDateField = document.getElementById('EffectiveDate');
    const expiryDateField = document.getElementById('ExpiryDate');
    
    if (sanctionedDateField) {
        sanctionedDateField.addEventListener('change', function() {
            if (this.value) {
                // Set Effective Date to match Sanctioned Date
                if (effectiveDateField) {
                    effectiveDateField.value = this.value;
                }
                
                // Set Expiry Date to 1 year after Sanctioned Date
                if (expiryDateField) {
                    const sanctionedDate = new Date(this.value);
                    const expiryDate = new Date(sanctionedDate);
                    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
                    expiryDateField.value = expiryDate.toISOString().split('T')[0];
                }
            }
        });
    }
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
    if (btnView) btnView.disabled = isView;
    if (btnAdd) btnAdd.disabled = isAdd;
    if (btnEdit) btnEdit.disabled = isEdit || isAdd;
    if (btnSave) btnSave.disabled = isView;
    if (btnReject) btnReject.disabled = isView || isAdd;
    if (btnCancel) btnCancel.disabled = isView;
    if (btnPrevious) btnPrevious.disabled = !isView;
    if (btnNext) btnNext.disabled = !isView;

    // Enable/Disable search buttons based on mode
    const searchButtons = document.querySelectorAll('.btn[aria-label*="Search"]');
    searchButtons.forEach(btn => {
        btn.disabled = isView;
    });

    // Enable/Disable form fields based on mode
    const formFields = document.querySelectorAll('.form-control, .form-select');
    formFields.forEach(field => {
        if (field.closest('.scl-behind-grid')) {
            // Behind the scene fields are always readonly
            field.setAttribute('readonly', 'true');
            field.disabled = field.tagName === 'SELECT';
        } else {
            if (isView) {
                field.setAttribute('readonly', 'true');
                field.disabled = field.tagName === 'SELECT';
            } else {
                field.removeAttribute('readonly');
                field.disabled = false;
            }
        }
    });

    if (isAdd) {
        clearForm();
    }
}

/**
 * Handle View button click - fetch data and switch to view mode
 */
async function handleViewClick() {
    console.log('👁️ View button clicked');
    
    // Get LimitID and ClientID from the form
    const limitId = document.getElementById('LimitId')?.value.trim();
    const clientId = document.getElementById('ClientId')?.value.trim();
    
    if (!limitId) {
        showMessage('Please enter a Limit ID to view data', 'warning');
        return;
    }
    
    // Fetch limit collaterals data
    await fetchLimitCollaterals(limitId);
    
    // If ClientID is provided, also fetch client-specific data
    if (clientId) {
        await fetchLimitClients(clientId, limitId);
    }
    
    // Switch to view mode
    switchMode('view');
}

function loadSanctionClientLimit() {
    showMessage('Loading sanction client limit...', 'info');
    // In a real application, this would fetch data from the backend
}

/**
 * Fetch limit collaterals from the database
 * @param {string} limitId - The Limit ID to fetch data for
 */
async function fetchLimitCollaterals(limitId) {
    try {
        console.log('🔍 fetchLimitCollaterals called with LimitID:', limitId);
        showMessage('Fetching limit collaterals...', 'info');
        
        // Get form values for the request
        const branchId = document.getElementById('BranchId')?.value || '0325';
        const refNo = document.getElementById('ReferenceNo')?.value || '0';
        
        // Prepare request data according to the SP requirements
        const requestData = {
            OurBranchID: branchId,
            LimitID: limitId,
            CollateralID: 'N',
            RefNo: refNo,
            OperatorID: 'STEVE', // TODO: Get from logged-in user
            Direction: '0'
        };
        
        console.log('📤 Sending request to p_GetLimitCollaterals:', requestData);
        
        // Call the service
        const result = await LimitsCollateralService.getLimitCollaterals(requestData);
        
        console.log('📥 Received response from p_GetLimitCollaterals:', result);
        
        if (result.success) {
            showMessage('Data fetched successfully', 'success');
            currentData = result.data;
            populateFormWithData(result.data);
        } else {
            showMessage(`Failed to fetch data: ${result.message}`, 'error');
        }
    } catch (error) {
        console.error('Error fetching limit collaterals:', error);
        showMessage(`Error: ${error.message}`, 'error');
    }
}

/**
 * Populate form fields with fetched data
 * @param {Object} data - The data returned from the API
 */
function populateFormWithData(data) {
    if (!data) return;
    
    // The response structure has Details, Details01, Details02 arrays
    // Details: Main limit information
    // Details01: Collateral details (for the table)
    // Details02: Additional metadata
    
    if (data.Details && data.Details.length > 0) {
        const detail = data.Details[0];
        
        // Header Section - Limit Information
        if (detail.OurBranchID) document.getElementById('BranchId').value = detail.OurBranchID;
        if (detail.BranchName) document.getElementById('BranchName').value = detail.BranchName;
        if (detail.LimitID) document.getElementById('LimitId').value = detail.LimitID;
        if (detail.RefNo) document.getElementById('ReferenceNo').value = detail.RefNo;
        if (detail.SanctionedDate) document.getElementById('SanctionedDate').value = formatDate(detail.SanctionedDate);
        if (detail.SanctionedLimit) document.getElementById('SanctionedLimit').value = detail.SanctionedLimit;
        
        // Collateral Details Section
        if (detail.ChargeAccountID) document.getElementById('ChargeAccountId').value = detail.ChargeAccountID;
        if (detail.ChargeID) document.getElementById('ChargeId').value = detail.ChargeID;
        if (detail.TotalCharge) document.getElementById('TotalCharge').value = detail.TotalCharge;
        if (detail.ChargeAmount) document.getElementById('ChargeAmount').value = detail.ChargeAmount;
        if (detail.TaxAmount) document.getElementById('TaxAmount').value = detail.TaxAmount;
        
        // Behind The Scene Section - Left Column
        if (detail.ClientID) document.getElementById('ClientId').value = detail.ClientID;
        if (detail.DrawingPower) document.getElementById('DrawingPower').value = detail.DrawingPower;
        if (detail.DPDefinition) document.getElementById('DpDefinition').value = detail.DPDefinition;
        if (detail.NetCollateralValue) document.getElementById('NetCollateralValue').value = detail.NetCollateralValue;
        if (detail.WithdrawnDate) document.getElementById('WithdrawnDate').value = formatDate(detail.WithdrawnDate);
        if (detail.CreatedBy || detail.OperatorID) document.getElementById('CreatedBy').value = detail.CreatedBy || detail.OperatorID;
        if (detail.CreatedOn) document.getElementById('CreatedOn').value = formatDateTime(detail.CreatedOn);
        
        // Behind The Scene Section - Middle Column
        if (detail.EffectiveDate) document.getElementById('EffectiveDate').value = formatDate(detail.EffectiveDate);
        if (detail.Remarks) document.getElementById('Remarks').value = detail.Remarks;
        if (detail.Status) document.getElementById('Status').value = detail.Status;
        if (detail.WithdrawnReason) document.getElementById('WithdrawnReason').value = detail.WithdrawnReason;
        if (detail.ModifiedBy) document.getElementById('ModifiedBy').value = detail.ModifiedBy;
        if (detail.ModifiedOn) document.getElementById('ModifiedOn').value = formatDateTime(detail.ModifiedOn);
        
        // Behind The Scene Section - Right Column
        if (detail.ExpiryDate) document.getElementById('ExpiryDate').value = formatDate(detail.ExpiryDate);
        if (detail.LimitType) document.getElementById('LimitType').value = detail.LimitType;
        if (detail.TotalApportionedValue) document.getElementById('TotalApportionedValue').value = detail.TotalApportionedValue;
        if (detail.SupervisedBy) document.getElementById('SupervisedBy').value = detail.SupervisedBy;
        if (detail.SupervisedOn) document.getElementById('SupervisedOn').value = formatDateTime(detail.SupervisedOn);
    }
    
    // Handle Details01 array - Collateral table data
    if (data.Details01 && data.Details01.length > 0) {
        populateCollateralTable(data.Details01);
    }
    
    // Handle Details02 array - Additional metadata
    if (data.Details02 && data.Details02.length > 0) {
        console.log('Additional metadata:', data.Details02);
    }
    
    console.log('Form populated with limit collateral data:', data);
}

/**
 * Fetch limit clients data from the database
 * @param {string} clientId - The Client ID to fetch data for
 * @param {string} limitId - The Limit ID to fetch data for
 */
async function fetchLimitClients(clientId, limitId) {
    try {
        console.log('🔍 fetchLimitClients called with ClientID:', clientId, 'LimitID:', limitId);
        showMessage('Fetching limit client data...', 'info');
        
        // Get form values for the request
        const branchId = document.getElementById('BranchId')?.value || '0325';
        const refNo = document.getElementById('ReferenceNo')?.value || '0';
        
        // Prepare request data according to the SP requirements
        const requestData = {
            OurBranchID: branchId,
            LimitID: limitId,
            RefNo: refNo,
            ClientID: clientId,
            OperatorID: 'CYNTHIA_WANJIRU', // TODO: Get from logged-in user
            Direction: '0'
        };
        
        console.log('📤 Sending request to p_GetLimitClients2:', requestData);
        
        // Call the service
        const result = await LimitsCollateralService.getLimitClients2(requestData);
        
        console.log('📥 Received response from p_GetLimitClients2:', result);
        
        if (result.success) {
            showMessage('Client data fetched successfully', 'success');
            // Merge with existing data
            if (currentData) {
                currentData = { ...currentData, ...result.data };
            } else {
                currentData = result.data;
            }
            populateFormWithClientData(result.data);
        } else {
            showMessage(`Failed to fetch client data: ${result.message}`, 'error');
        }
    } catch (error) {
        console.error('Error fetching limit clients:', error);
        showMessage(`Error: ${error.message}`, 'error');
    }
}

/**
 * Populate form fields with fetched client data
 * @param {Object} data - The data returned from the API
 */
function populateFormWithClientData(data) {
    if (!data) return;
    
    // The response structure has Details, Details01, Details02 arrays
    // Details: Client-specific limit information
    // Details01: Client limit products/facilities
    // Details02: Additional client metadata
    
    if (data.Details && data.Details.length > 0) {
        const detail = data.Details[0];
        
        // Client-specific fields
        if (detail.ClientID) document.getElementById('ClientId').value = detail.ClientID;
        if (detail.OurBranchID) document.getElementById('BranchId').value = detail.OurBranchID;
        if (detail.BranchName) document.getElementById('BranchName').value = detail.BranchName;
        if (detail.LimitID) document.getElementById('LimitId').value = detail.LimitID;
        if (detail.RefNo) document.getElementById('ReferenceNo').value = detail.RefNo;
        
        // Limit details
        if (detail.SanctionedDate) document.getElementById('SanctionedDate').value = formatDate(detail.SanctionedDate);
        if (detail.SanctionedLimit) document.getElementById('SanctionedLimit').value = detail.SanctionedLimit;
        if (detail.EffectiveDate) document.getElementById('EffectiveDate').value = formatDate(detail.EffectiveDate);
        if (detail.ExpiryDate) document.getElementById('ExpiryDate').value = formatDate(detail.ExpiryDate);
        
        // Drawing Power and Collateral
        if (detail.DrawingPower) document.getElementById('DrawingPower').value = detail.DrawingPower;
        if (detail.DPDefinition) document.getElementById('DpDefinition').value = detail.DPDefinition;
        if (detail.NetCollateralValue) document.getElementById('NetCollateralValue').value = detail.NetCollateralValue;
        if (detail.TotalApportionedValue) document.getElementById('TotalApportionedValue').value = detail.TotalApportionedValue;
        
        // Status and metadata
        if (detail.Status) document.getElementById('Status').value = detail.Status;
        if (detail.Remarks) document.getElementById('Remarks').value = detail.Remarks;
        if (detail.LimitType) document.getElementById('LimitType').value = detail.LimitType;
        
        // Withdrawal information
        if (detail.WithdrawnDate) document.getElementById('WithdrawnDate').value = formatDate(detail.WithdrawnDate);
        if (detail.WithdrawnReason) document.getElementById('WithdrawnReason').value = detail.WithdrawnReason;
        
        // Audit fields
        if (detail.CreatedBy || detail.OperatorID) document.getElementById('CreatedBy').value = detail.CreatedBy || detail.OperatorID;
        if (detail.CreatedOn) document.getElementById('CreatedOn').value = formatDateTime(detail.CreatedOn);
        if (detail.ModifiedBy) document.getElementById('ModifiedBy').value = detail.ModifiedBy;
        if (detail.ModifiedOn) document.getElementById('ModifiedOn').value = formatDateTime(detail.ModifiedOn);
        if (detail.SupervisedBy) document.getElementById('SupervisedBy').value = detail.SupervisedBy;
        if (detail.SupervisedOn) document.getElementById('SupervisedOn').value = formatDateTime(detail.SupervisedOn);
    }
    
    // Handle Details01 array - Client limit products/facilities
    if (data.Details01 && data.Details01.length > 0) {
        console.log('Client limit products:', data.Details01);
        // Could populate additional product-specific information if needed
    }
    
    // Handle Details02 array - Additional client metadata
    if (data.Details02 && data.Details02.length > 0) {
        console.log('Client metadata:', data.Details02);
    }
    
    console.log('Form populated with client limit data:', data);
}

function saveSanctionClientLimit() {
    if (!validateForm()) {
        return;
    }

    showMessage(`${currentMode === 'add' ? 'Creating' : 'Updating'} sanction client limit...`, 'info');

    // In a real application, this would save to the backend
    setTimeout(() => {
        showMessage(`Sanction client limit ${currentMode === 'add' ? 'created' : 'updated'} successfully`, 'success');
        isDirty = false;
        switchMode('view');
    }, 500);
}

function rejectSanctionClientLimit() {
    if (confirm('Are you sure you want to reject this sanction client limit?')) {
        showMessage('Rejecting sanction client limit...', 'info');
        
        // In a real application, this would update the backend
        setTimeout(() => {
            showMessage('Sanction client limit rejected successfully', 'success');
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

function validateForm() {
    const requiredFields = [
        { field: document.getElementById('BranchId'), name: 'Branch ID' },
        { field: document.getElementById('LimitId'), name: 'Limit ID' },
        { field: document.getElementById('ReferenceNo'), name: 'Reference No.' },
        { field: document.getElementById('SanctionedDate'), name: 'Sanctioned Date' },
        { field: document.getElementById('SanctionedLimit'), name: 'Sanctioned Limit' },
        { field: document.getElementById('EffectiveDate'), name: 'Effective Date' },
        { field: document.getElementById('ChargeAccountId'), name: 'Charge Account ID' },
        { field: document.getElementById('ChargeId'), name: 'Charge ID' }
    ];

    // Remove previous validation states
    requiredFields.forEach(({ field }) => {
        if (field) {
            field.classList.remove('is-invalid');
            field.classList.remove('is-valid');
        }
    });

    // Validate each field
    let isValid = true;
    let firstInvalidField = null;

    for (const { field, name } of requiredFields) {
        if (!field) continue;
        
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

function handleSearch(event) {
    const button = event.currentTarget;
    const ariaLabel = button.getAttribute('aria-label');
    
    // Search buttons should only work in add or edit mode
    if (currentMode === 'view') {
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

function showMessage(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // In a real application, this would show a toast notification
}

/**
 * Format date from various formats to YYYY-MM-DD
 * @param {string} dateString - Date string in any format
 * @returns {string} Formatted date string (YYYY-MM-DD) or empty string
 */
function formatDate(dateString) {
    if (!dateString) return '';
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        
        return `${year}-${month}-${day}`;
    } catch (error) {
        console.error('Error formatting date:', error);
        return '';
    }
}

/**
 * Format datetime from various formats to readable format
 * @param {string} dateTimeString - DateTime string in any format
 * @returns {string} Formatted datetime string or empty string
 */
function formatDateTime(dateTimeString) {
    if (!dateTimeString) return '';
    
    try {
        const date = new Date(dateTimeString);
        if (isNaN(date.getTime())) return '';
        
        // Return in format: YYYY-MM-DD HH:MM:SS
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } catch (error) {
        console.error('Error formatting datetime:', error);
        return '';
    }
}

/**
 * Populate the collateral table with data
 * @param {Array} collaterals - Array of collateral objects
 */
function populateCollateralTable(collaterals) {
    const tableBody = document.querySelector('.scl-table tbody');
    if (!tableBody) return;
    
    // Clear existing rows
    tableBody.innerHTML = '';
    
    if (!collaterals || collaterals.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="text-muted">No records to display.</td></tr>';
        return;
    }
    
    // Populate table with collateral data
    collaterals.forEach(collateral => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${collateral.CollateralID || ''}</td>
            <td>${collateral.RefNo || collateral.ReferenceNo || ''}</td>
            <td>${collateral.ApportionedRatio || ''}</td>
            <td>${collateral.ApportionedValue || ''}</td>
            <td>${collateral.Margin || ''}</td>
            <td>${collateral.NetCollateralValue || ''}</td>
            <td>${collateral.CollateralStatus || collateral.Status || ''}</td>
        `;
        tableBody.appendChild(row);
    });
}

})(); // End of async IIFE
