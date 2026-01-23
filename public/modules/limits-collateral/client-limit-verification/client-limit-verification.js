// Client Limit Verification - Kairo Banking Application
// Limits & Collateral Module

// Initialize services and load dependencies
(async function() {
  try {
    const { ServiceLoader } = window;
    
    if (!ServiceLoader) {
      console.error('❌ ServiceLoader not found');
      return;
    }
    
    // Load required services
    await ServiceLoader.loadCore();
    await ServiceLoader.loadLimitsCollateralService();
    
    // Get services
    const LimitsCollateralService = window.LimitsCollateralService;
    
    if (!LimitsCollateralService) {
      console.error('❌ Required services not loaded');
      return;
    }
    
    console.log('✅ Services loaded successfully');

// DOM Elements - Form Fields
const branchId = document.getElementById('branchId');
const workflowTypeId = document.getElementById('workflowTypeId');
const applicationId = document.getElementById('applicationId');
const applicationDate = document.getElementById('applicationDate');
const clientId = document.getElementById('clientId');

// DOM Elements - Behind the Scene
const loanType = document.getElementById('loanType');
const createdBy = document.getElementById('createdBy');
const verifiedBy = document.getElementById('verifiedBy');
const createdOn = document.getElementById('createdOn');
const verifiedOn = document.getElementById('verifiedOn');

// Verify all DOM elements exist
if (!branchId || !workflowTypeId || !applicationId || !applicationDate || !clientId) {
  console.error('❌ Required form elements not found');
  return;
}

// Form State
let currentMode = 'view'; // 'view', 'verify'
let currentData = null;
let isDirty = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Client Limit Verification page initialized');
    console.log('🌍 Environment:', window.Environment);
    initializeForm();
    setupEventListeners();
});

function initializeForm() {
    // Set default values
    branchId.value = window.Environment?.branchID || '0101';
    workflowTypeId.value = '7240'; // Default module ID
    
    // Set current date as application date
    const today = new Date().toISOString().split('T')[0];
    applicationDate.value = today;
    
    console.log('✅ Form fields initialized');
    console.log('📋 Branch ID:', branchId.value);
    console.log('📋 Workflow Type ID:', workflowTypeId.value);
    console.log('📋 Application Date:', applicationDate.value);
    
    // Enable fields initially - force remove readonly
    const editableFields = [workflowTypeId, applicationId, applicationDate, clientId];
    editableFields.forEach(field => {
        if (field) {
            field.removeAttribute('readonly');
            field.removeAttribute('disabled');
            field.disabled = false;
            console.log('🔓 Field enabled:', field.id, '| Readonly:', field.hasAttribute('readonly'), '| Disabled:', field.disabled);
        }
    });
    
    console.log('Form initialized');
}

function setupEventListeners() {
    // Form submit prevention
    document.getElementById('clientLimitVerificationForm').addEventListener('submit', function(e) {
        e.preventDefault();
    });
    
    // Auto-load when ApplicationId is entered (removed mode restriction)
    applicationId.addEventListener('blur', () => {
        const appId = applicationId.value.trim();
        console.log('📝 Application ID blur event:', appId);
        if (appId) {
            loadApplicationData();
        }
    });
    
    applicationId.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const appId = applicationId.value.trim();
            console.log('⌨️ Application ID Enter key:', appId);
            if (appId) {
                loadApplicationData();
            }
        }
    });
    
    // Event Listeners - Form Change Detection
    const formInputs = [workflowTypeId, applicationId, applicationDate, clientId];
    formInputs.forEach(input => {
        input.addEventListener('change', () => {
            isDirty = true;
            console.log('📝 Field changed:', input.id, '| Value:', input.value);
        });
    });
    
    console.log('✅ Event listeners setup complete');
}

// Make functions globally accessible for onclick handlers
window.searchWorkflowType = searchWorkflowType;
window.searchApplication = searchApplication;
window.handleView = handleView;
window.handleVerify = handleVerify;
window.handleCancel = handleCancel;

// ========== SEARCH FUNCTIONS ==========
function searchWorkflowType() {
    showMessage('Workflow Type search - Enter value manually', 'info');
    const searchTerm = prompt('Enter Workflow Type ID:');
    if (searchTerm) {
        workflowTypeId.value = searchTerm;
        showMessage('Workflow Type ID set to: ' + searchTerm, 'success');
    }
}

function searchApplication() {
    if (!applicationId.value.trim()) {
        showMessage('Please enter an Application ID', 'warning');
        applicationId.focus();
        return;
    }
    
    loadApplicationData();
}

function loadApplicationData() {
    if (!applicationId.value.trim()) {
        showMessage('Please enter an Application ID', 'warning');
        return;
    }
    
    // Check if service is available
    if (!LimitsCollateralService || !LimitsCollateralService.getWFAdvAppVerification) {
        console.error('❌ LimitsCollateralService not available or missing getWFAdvAppVerification method');
        showMessage('Service not available. Please refresh the page.', 'error');
        return;
    }
    
    showMessage('Loading application data...', 'info');
    
    const ourBranchID = branchId?.value || window.Environment?.branchID || "0325";
    const operatorID = window.Environment?.operatorID || "CYNTHIA_WANJIRU";
    const moduleID = workflowTypeId?.value || "7240";
    const appIdValue = applicationId.value.trim();
    
    console.log('🔍 Raw Application ID entered:', appIdValue);
    
    const requestData = {
        ModuleID: moduleID,
        OurBranchID: ourBranchID,
        LogInBranchID: ourBranchID,
        ApplicationID: appIdValue, // Send as-is without padding
        OperatorID: operatorID
    };
    
    console.log('🔍 Loading Application with request:', requestData);
    console.log('🔍 API Endpoint: dbo.p_GetWFAdvAppVerification');
    console.log('🔍 Parameters:', {
        ModuleID: requestData.ModuleID,
        OurBranchID: requestData.OurBranchID,
        LogInBranchID: requestData.LogInBranchID,
        ApplicationID: requestData.ApplicationID,
        OperatorID: requestData.OperatorID
    });
    
    LimitsCollateralService.getWFAdvAppVerification(requestData)
        .then(result => {
            console.log('📥 API Response received:', result);
            console.log('📥 Response success:', result.success);
            console.log('📥 Response data:', result.data);
            
            if (result.success) {
                // Check if we have data
                if (!result.data) {
                    console.warn('⚠️ Response successful but no data returned');
                    showMessage('No data available for this application', 'warning');
                    return;
                }
                
                showMessage('Application data loaded successfully', 'success');
                
                // Parse the response data - check Details and Details01
                const details = result.data.Details || [];
                const details01 = result.data.Details01 || [];
                
                console.log('📋 Details array length:', details.length);
                console.log('📋 Details content:', details);
                console.log('📋 Details01 array length:', details01.length);
                console.log('📋 Details01 content:', details01);
                
                if (details.length > 0 || details01.length > 0) {
                    const mainData = details[0] || {};
                    const additionalData = details01[0] || {};
                    
                    console.log('📋 Main data object:', mainData);
                    console.log('📋 Additional data object:', additionalData);
                    
                    // Map API response to form fields
                    const mappedData = {
                        applicationID: mainData.ApplicationID || applicationId.value.trim(),
                        applicationDate: mainData.ApplicationDate || mainData.CreatedDate || mainData.AppDate || '',
                        clientID: mainData.ClientID || mainData.CustID || mainData.CustomerID || '',
                        loanType: mainData.LoanType || mainData.ProductType || mainData.ProductName || mainData.ProductID || '',
                        createdBy: mainData.CreatedBy || mainData.MakerID || mainData.Maker || mainData.CreatedByUser || '',
                        createdOn: mainData.CreatedOn || mainData.CreatedDate || mainData.MakerDate || mainData.CreationDate || '',
                        verifiedBy: mainData.VerifiedBy || mainData.CheckerID || mainData.Checker || mainData.VerifiedByUser || '',
                        verifiedOn: mainData.VerifiedOn || mainData.VerifiedDate || mainData.CheckerDate || mainData.VerificationDate || ''
                    };
                    
                    console.log('✅ Mapped Data:', mappedData);
                    console.log('✅ About to populate form with data');
                    
                    currentData = mappedData;
                    loadDataToForm(mappedData);
                } else {
                    console.warn('⚠️ Both Details and Details01 arrays are empty');
                    console.warn('⚠️ Full response data:', JSON.stringify(result.data, null, 2));
                    console.warn('⚠️ Request Parameters:');
                    console.warn('   - ApplicationID:', requestData.ApplicationID);
                    console.warn('   - ModuleID:', requestData.ModuleID);
                    console.warn('   - OurBranchID:', requestData.OurBranchID);
                    console.warn('   - OperatorID:', requestData.OperatorID);
                    console.warn('⚠️ Possible reasons:');
                    console.warn('   1. Application ID does not exist in database');
                    console.warn('   2. Wrong Workflow Type/ModuleID (currently: ' + requestData.ModuleID + ')');
                    console.warn('   3. Application not in verification stage');
                    console.warn('   4. Wrong branch filter');
                    showMessage('No data found for Application ID: ' + requestData.ApplicationID + '. Check console for details.', 'warning');
                }
            } else {
                console.error('❌ API returned success=false');
                console.error('❌ Error message:', result.message);
                console.error('❌ Full response:', result);
                showMessage(result.message || 'Failed to load application data', 'error');
            }
        })
        .catch(error => {
            console.error('💥 Exception caught while loading application');
            console.error('💥 Error type:', error.name);
            console.error('💥 Error message:', error.message);
            console.error('💥 Error stack:', error.stack);
            showMessage('Error loading application data: ' + error.message, 'error');
        });
}

// ========== ACTION FUNCTIONS ==========
function handleView() {
    if (!validateFormHasData()) {
        showMessage('Please load an application first', 'info');
        // Allow viewing/editing even without data
        currentMode = 'view';
        updateUIForMode();
        return;
    }
    
    showMessage('View mode - You can now edit fields', 'info');
    currentMode = 'view';
    updateUIForMode();
}

function handleVerify() {
    if (!validateForm()) {
        showMessage('Please fill all required fields', 'error');
        return;
    }
    
    if (!applicationId.value.trim()) {
        showMessage('No application to verify', 'warning');
        return;
    }
    
    if (confirm('Are you sure you want to verify this client limit application?')) {
        showMessage('Verifying client limit application...', 'info');
        
        const ourBranchID = branchId?.value || window.Environment?.branchID || "0325";
        const operatorID = window.Environment?.operatorID || "CYNTHIA_WANJIRU";
        const moduleID = workflowTypeId?.value || "7240";
        
        // TODO: Call verification API when available
        // For now, simulate verification
        setTimeout(() => {
            const now = formatDateTime(new Date().toISOString());
            
            verifiedBy.value = operatorID;
            verifiedOn.value = now;
            
            showMessage('Client limit application verified successfully', 'success');
            currentMode = 'view';
            updateUIForMode();
        }, 1000);
    }
}

function handleCancel() {
    if (isDirty) {
        if (!confirm('You have unsaved changes. Are you sure you want to cancel?')) {
            return;
        }
    }
    
    if (currentData) {
        loadDataToForm(currentData);
    } else {
        clearForm();
    }
    
    isDirty = false;
    currentMode = 'view';
    updateUIForMode();
    showMessage('Operation cancelled', 'info');
}

function updateUIForMode() {
    const isView = currentMode === 'view';
    const isVerify = currentMode === 'verify';
    const isVerified = verifiedBy?.value && verifiedOn?.value;

    console.log('🎨 Update UI - Mode:', currentMode, '| Verified:', isVerified, '| Has Data:', !!currentData);

    // Enable/Disable form fields based on mode  
    const editableFields = [workflowTypeId, applicationId, applicationDate, clientId];
    
    editableFields.forEach(field => {
        if (field) {
            // ALWAYS keep fields editable unless already verified
            if (isVerified) {
                // If already verified, make fields readonly
                field.setAttribute('readonly', 'true');
                field.classList.add('readonly');
                console.log('🔒 Field locked (verified):', field.id);
            } else {
                // Fields are fully editable - remove all restrictions
                field.removeAttribute('readonly');
                field.removeAttribute('disabled');
                field.disabled = false;
                field.classList.remove('readonly');
                
                // Make sure the field can receive focus
                field.style.pointerEvents = '';
                field.style.cursor = '';
                console.log('🔓 Field unlocked:', field.id);
            }
        }
    });
    
    // Branch ID is always readonly (but visually accessible)
    if (branchId) {
        branchId.setAttribute('readonly', 'true');
    }
    
    // Behind the scene fields are always readonly
    const readonlyFields = [loanType, createdBy, verifiedBy, createdOn, verifiedOn];
    readonlyFields.forEach(field => {
        if (field) {
            field.setAttribute('readonly', 'true');
        }
    });
    
    console.log('🎨 UI updated for mode:', currentMode, '| Verified:', isVerified);
}

// ========== FORM MANAGEMENT ==========
function clearForm() {
    branchId.value = window.Environment?.branchID || '0101';
    workflowTypeId.value = '7240';
    applicationId.value = '';
    applicationDate.value = new Date().toISOString().split('T')[0];
    clientId.value = '';
    
    loanType.value = '';
    createdBy.value = '';
    verifiedBy.value = '';
    createdOn.value = '';
    verifiedOn.value = '';
    
    currentData = null;
    isDirty = false;
}

function loadDataToForm(data) {
    // Main form fields
    if (data.applicationID) applicationId.value = data.applicationID;
    
    if (data.applicationDate) {
        const date = new Date(data.applicationDate);
        if (!isNaN(date.getTime())) {
            applicationDate.value = date.toISOString().split('T')[0];
        }
    }
    
    if (data.clientID) clientId.value = data.clientID;
    if (data.loanType) loanType.value = data.loanType;
    
    // Behind the scene fields
    if (data.createdBy) createdBy.value = data.createdBy;
    if (data.verifiedBy) verifiedBy.value = data.verifiedBy;
    if (data.createdOn) createdOn.value = formatDateTime(data.createdOn);
    if (data.verifiedOn) verifiedOn.value = formatDateTime(data.verifiedOn);
    
    isDirty = false;
    updateUIForMode();
    
    console.log('📝 Form populated with data:', data);
}

function validateForm() {
    const requiredFields = [
        { field: workflowTypeId, name: 'Workflow Type ID' },
        { field: applicationId, name: 'Application ID' }
    ];

    let isValid = true;
    let firstInvalidField = null;

    for (const { field, name } of requiredFields) {
        const value = field.value ? field.value.trim() : '';
        
        if (!value) {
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

function validateFormHasData() {
    return applicationId.value.trim() !== '';
}

function clearForm() {
    // Clear main fields (but keep branch)
    workflowTypeId.value = '';
    applicationId.value = '';
    applicationDate.value = '';
    clientId.value = '';
    
    // Clear behind the scene fields
    if (loanType) loanType.value = '';
    if (createdBy) createdBy.value = '';
    if (verifiedBy) verifiedBy.value = '';
    if (createdOn) createdOn.value = '';
    if (verifiedOn) verifiedOn.value = '';
}

function formatDateTime(dateStr) {
    if (!dateStr) return '';
    
    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr;
        
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
    } catch (error) {
        return dateStr;
    }
}

// ========== BUTTON HANDLERS ==========
function handleView() {
    console.log('🔍 View button clicked');
    
    if (!validateFormHasData()) {
        showMessage('Please enter an Application ID', 'warning');
        return;
    }
    
    currentMode = 'view';
    loadApplicationData();
}

function handleVerify() {
    console.log('✅ Verify button clicked');
    
    if (!validateForm()) {
        return;
    }
    
    if (!currentData) {
        showMessage('Please load application data first', 'warning');
        return;
    }
    
    currentMode = 'verify';
    
    // Call verification API
    const verifyData = {
        ApplicationID: applicationId.value,
        WorkflowTypeID: workflowTypeId.value,
        VerifiedBy: window.Environment?.operatorID || 'SYSTEM',
        VerifiedOn: new Date().toISOString()
    };
    
    console.log('Verification data:', verifyData);
    showMessage('Verification functionality to be implemented', 'info');
}

function handleCancel() {
    console.log('❌ Cancel button clicked');
    
    if (isDirty && !confirm('You have unsaved changes. Are you sure you want to cancel?')) {
        return;
    }
    
    clearForm();
    currentMode = 'view';
    currentData = null;
    isDirty = false;
    showMessage('Form cleared', 'info');
}

// Make handlers globally accessible
window.handleView = handleView;
window.handleVerify = handleVerify;
window.handleCancel = handleCancel;

// ========== UTILITIES ==========
function showMessage(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    
    const statusDiv = document.getElementById('statusMessage');
    if (statusDiv) {
        statusDiv.textContent = message;
        statusDiv.className = `status-message ${type}`;
        statusDiv.style.display = 'block';
        
        setTimeout(() => {
            statusDiv.style.display = 'none';
        }, 3000);
    }
}

// ========== KEYBOARD SHORTCUTS ==========
document.addEventListener('keydown', function(e) {
    // Escape to Cancel
    if (e.key === 'Escape') {
        handleCancel();
    }
    
    // Removed Ctrl+V shortcut to allow normal paste operations
    // Use the Verify button instead
});

  } catch (error) {
    console.error('❌ Error initializing Client Limit Verification:', error);
  }
})(); // End of async IIFE
