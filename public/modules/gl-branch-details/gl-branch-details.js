// GL Branch Details Module - Event Handlers and Logic

document.addEventListener('DOMContentLoaded', function () {
  initializeGLBranchDetailsHandlers();
});

function initializeGLBranchDetailsHandlers() {
  // DataEntry Button and Submenu Handlers
  const dataEntryBtn = document.getElementById('dataEntryBtn');
  const dataEntrySubmenu = document.getElementById('dataEntrySubmenu');
  
  dataEntryBtn.addEventListener('click', function () {
    toggleDataEntrySubmenu();
  });

  const submenuItems = document.querySelectorAll('.gbd-submenu-item');
  submenuItems.forEach(item => {
    item.addEventListener('click', function () {
      const action = this.getAttribute('data-action');
      if (action === 'cheque-cpo-management') {
        openChequeCpoManagement();
      } else if (action === 'blocking-unblocking') {
        openBlockingUnblockingModal();
      } else if (action === 'cheque-book') {
        openChequeBookModal();
      } else if (action === 'stop-payment') {
        openStopPaymentModal();
      } else if (action === 'cancel-stop') {
        openCancelStopModal();
      }
      hideDataEntrySubmenu();
    });
    
    item.addEventListener('mouseenter', function () {
      this.style.backgroundColor = '#f0f9ff';
      this.style.color = '#5b9fd9';
    });
    
    item.addEventListener('mouseleave', function () {
      this.style.backgroundColor = 'white';
      this.style.color = '#1f2937';
    });
  });

  // Close submenu when clicking outside
  document.addEventListener('click', function (e) {
    if (!dataEntryBtn.contains(e.target) && !dataEntrySubmenu.contains(e.target)) {
      hideDataEntrySubmenu();
    }
  });

  // Action Button Handlers
  document.getElementById('closeBtn').addEventListener('click', function () {
    closeGLBranchDetails();
  });

  document.getElementById('viewBtn').addEventListener('click', function () {
    viewGLBranchDetails();
  });

  document.getElementById('addBtn').addEventListener('click', function () {
    addNewGLBranchDetails();
  });

  document.getElementById('saveBtn').addEventListener('click', function () {
    saveGLBranchDetails();
  });

  document.getElementById('cancelBtn').addEventListener('click', function () {
    cancelGLBranchDetails();
  });

  document.getElementById('viewSelect').addEventListener('change', function () {
    onViewChanged();
  });

  // Dropdown Change Handlers
  document.getElementById('glTypeSelect').addEventListener('change', function () {
    onGLTypeChanged();
  });

  document.getElementById('glSubTypeGroupSelect').addEventListener('change', function () {
    onGLSubTypeGroupChanged();
  });

  // Checkbox Handler
  document.getElementById('doRevaluationCheckbox').addEventListener('change', function () {
    onDoRevaluationChanged();
  });

  // Branch ID input handler
  document.getElementById('branchIdField').addEventListener('change', function () {
    onBranchIdChanged();
  });
}

// Action Functions
function closeGLBranchDetails() {
  console.log('Closing GL Branch Details...');
  if (window.parent && window.parent.closeModal) {
    window.parent.closeModal('glBranchDetailsModal');
  }
}

function viewGLBranchDetails() {
  console.log('Viewing GL Branch Details record...');
  const branchId = document.getElementById('branchIdField').value;
  if (!branchId) {
    alert('Please select a Branch ID first');
    return;
  }
  // Implement view logic
  loadBranchDetails(branchId);
}

function addNewGLBranchDetails() {
  console.log('Adding new GL Branch Details record...');
  clearForm();
  enableFormFields();
}

function saveGLBranchDetails() {
  console.log('Saving GL Branch Details record...');
  
  // Validate required fields
  const branchId = document.getElementById('branchIdField').value.trim();
  const accountId = document.getElementById('accountIdField').value.trim();
  
  if (!branchId) {
    alert('Branch ID is required');
    return;
  }
  
  if (!accountId) {
    alert('Account ID is required');
    return;
  }

  // Prepare form data
  const formData = getFormData();
  
  // Implement save logic (API call)
  console.log('Saving form data:', formData);
  alert('Record saved successfully');
}

function cancelGLBranchDetails() {
  console.log('Cancelling GL Branch Details operation...');
  clearForm();
  disableFormFields();
}

// DataEntry Submenu Functions
function toggleDataEntrySubmenu() {
  const submenu = document.getElementById('dataEntrySubmenu');
  if (submenu.style.display === 'none' || submenu.style.display === '') {
    submenu.style.display = 'block';
  } else {
    submenu.style.display = 'none';
  }
}

function hideDataEntrySubmenu() {
  const submenu = document.getElementById('dataEntrySubmenu');
  submenu.style.display = 'none';
}

function hideDataEntrySubmenu() {
  const submenu = document.getElementById('dataEntrySubmenu');
  submenu.style.display = 'none';
}

function openBlockingUnblockingModal() {
  console.log('Opening Blocking/Unblocking modal...');
  
  try {
    // Get the parent modal element to lower its z-index
    const parentModal = window.parent.document.getElementById('glBranchDetailsModal');
    if (parentModal) {
      parentModal.style.zIndex = '1040';
      parentModal.style.position = 'relative';
    }
    
    // Get the nested modal element
    const nestedModalElement = window.parent.document.getElementById('glBranchDetailsBlockingUnblockingModal');
    if (nestedModalElement) {
      nestedModalElement.style.zIndex = '99999';
      nestedModalElement.style.position = 'fixed';
      
      // Create or get the Bootstrap modal instance
      const bootstrapModal = window.parent.bootstrap.Modal.getOrCreateInstance(nestedModalElement);
      bootstrapModal.show();
      
      // Aggressively set z-index after modal is shown
      const setZIndex = () => {
        nestedModalElement.style.zIndex = '99999 !important';
        nestedModalElement.style.position = 'fixed';
        
        // Find and update the modal dialog
        const modalDialog = nestedModalElement.querySelector('.modal-dialog');
        if (modalDialog) {
          modalDialog.style.zIndex = '99999';
        }
        
        // Find and update the backdrop
        const backdrop = window.parent.document.querySelector('.modal-backdrop.show');
        if (backdrop) {
          backdrop.style.zIndex = '99998';
        }
        
        // Update all modal elements
        const allModals = window.parent.document.querySelectorAll('.modal.show');
        allModals.forEach((modal, index) => {
          if (modal.id === 'glBranchDetailsBlockingUnblockingModal') {
            modal.style.zIndex = '99999';
          }
        });
      };
      
      // Set z-index multiple times to override Bootstrap's auto-management
      setZIndex();
      setTimeout(setZIndex, 50);
      setTimeout(setZIndex, 150);
      setTimeout(setZIndex, 300);
    }
  } catch (e) {
    console.log('Error opening Blocking/Unblocking modal:', e);
  }
}

function openChequeBookModal() {
  console.log('Opening GL - Cheque Book modal...');
  
  try {
    // Get the parent modal element to lower its z-index
    const parentModal = window.parent.document.getElementById('glBranchDetailsModal');
    if (parentModal) {
      parentModal.style.zIndex = '1040';
      parentModal.style.position = 'relative';
    }
    
    // Get the nested modal element
    const nestedModalElement = window.parent.document.getElementById('glBranchDetailsChequeBookModal');
    if (nestedModalElement) {
      nestedModalElement.style.zIndex = '99999';
      nestedModalElement.style.position = 'fixed';
      
      // Create or get the Bootstrap modal instance
      const bootstrapModal = window.parent.bootstrap.Modal.getOrCreateInstance(nestedModalElement);
      bootstrapModal.show();
      
      // Aggressively set z-index after modal is shown
      const setZIndex = () => {
        nestedModalElement.style.zIndex = '99999 !important';
        nestedModalElement.style.position = 'fixed';
        
        // Find and update the modal dialog
        const modalDialog = nestedModalElement.querySelector('.modal-dialog');
        if (modalDialog) {
          modalDialog.style.zIndex = '99999';
        }
        
        // Find and update the backdrop
        const backdrop = window.parent.document.querySelector('.modal-backdrop.show');
        if (backdrop) {
          backdrop.style.zIndex = '99998';
        }
        
        // Update all modal elements
        const allModals = window.parent.document.querySelectorAll('.modal.show');
        allModals.forEach((modal, index) => {
          if (modal.id === 'glBranchDetailsChequeBookModal') {
            modal.style.zIndex = '99999';
          }
        });
      };
      
      // Set z-index multiple times to override Bootstrap's auto-management
      setZIndex();
      setTimeout(setZIndex, 50);
      setTimeout(setZIndex, 150);
      setTimeout(setZIndex, 300);
    }
  } catch (e) {
    console.log('Error opening GL - Cheque Book modal:', e);
  }
}

function openStopPaymentModal() {
  console.log('Opening GL - Stop Payment/Void Book modal...');
  
  try {
    // Get the parent modal element to lower its z-index
    const parentModal = window.parent.document.getElementById('glBranchDetailsModal');
    if (parentModal) {
      parentModal.style.zIndex = '1040';
      parentModal.style.position = 'relative';
    }
    
    // Get the nested modal element
    const nestedModalElement = window.parent.document.getElementById('glBranchDetailsStopPaymentModal');
    if (nestedModalElement) {
      nestedModalElement.style.zIndex = '99999';
      nestedModalElement.style.position = 'fixed';
      
      // Create or get the Bootstrap modal instance
      const bootstrapModal = window.parent.bootstrap.Modal.getOrCreateInstance(nestedModalElement);
      bootstrapModal.show();
      
      // Aggressively set z-index after modal is shown
      const setZIndex = () => {
        nestedModalElement.style.zIndex = '99999 !important';
        nestedModalElement.style.position = 'fixed';
        
        // Find and update the modal dialog
        const modalDialog = nestedModalElement.querySelector('.modal-dialog');
        if (modalDialog) {
          modalDialog.style.zIndex = '99999';
        }
        
        // Find and update the backdrop
        const backdrop = window.parent.document.querySelector('.modal-backdrop.show');
        if (backdrop) {
          backdrop.style.zIndex = '99998';
        }
        
        // Update all modal elements
        const allModals = window.parent.document.querySelectorAll('.modal.show');
        allModals.forEach((modal, index) => {
          if (modal.id === 'glBranchDetailsStopPaymentModal') {
            modal.style.zIndex = '99999';
          }
        });
      };
      
      // Set z-index multiple times to override Bootstrap's auto-management
      setZIndex();
      setTimeout(setZIndex, 50);
      setTimeout(setZIndex, 150);
      setTimeout(setZIndex, 300);
    }
  } catch (e) {
    console.log('Error opening GL - Stop Payment/Void Book modal:', e);
  }
}

function openCancelStopModal() {
  console.log('Opening GL - Cancel Stop Payment modal...');
  
  try {
    // Get the parent modal element to lower its z-index
    const parentModal = window.parent.document.getElementById('glBranchDetailsModal');
    if (parentModal) {
      parentModal.style.zIndex = '1040';
      parentModal.style.position = 'relative';
    }
    
    // Get the nested modal element
    const nestedModalElement = window.parent.document.getElementById('glBranchDetailsCancelStopPaymentModal');
    if (nestedModalElement) {
      nestedModalElement.style.zIndex = '99999';
      nestedModalElement.style.position = 'fixed';
      
      // Create or get the Bootstrap modal instance
      const bootstrapModal = window.parent.bootstrap.Modal.getOrCreateInstance(nestedModalElement);
      bootstrapModal.show();
      
      // Aggressively set z-index after modal is shown
      const setZIndex = () => {
        nestedModalElement.style.zIndex = '99999 !important';
        nestedModalElement.style.position = 'fixed';
        
        // Find and update the modal dialog
        const modalDialog = nestedModalElement.querySelector('.modal-dialog');
        if (modalDialog) {
          modalDialog.style.zIndex = '99999';
        }
        
        // Find and update the backdrop
        const backdrop = window.parent.document.querySelector('.modal-backdrop.show');
        if (backdrop) {
          backdrop.style.zIndex = '99998';
        }
        
        // Update all modal elements
        const allModals = window.parent.document.querySelectorAll('.modal.show');
        allModals.forEach((modal, index) => {
          if (modal.id === 'glBranchDetailsCancelStopModal') {
            modal.style.zIndex = '99999';
          }
        });
      };
      
      // Set z-index multiple times to override Bootstrap's auto-management
      setZIndex();
      setTimeout(setZIndex, 50);
      setTimeout(setZIndex, 150);
      setTimeout(setZIndex, 300);
    }
  } catch (e) {
    console.log('Error opening GL - Cancel Stop modal:', e);
  }
}

function openChequeCpoManagement() {
  console.log('Opening GL - Cheque/CPO Management section...');
  
  // Hide the main GL Branch Details sections
  const querySection = document.getElementById('querySection');
  const glBranchDetailsSection = document.getElementById('glBranchDetailsSection');
  const behindTheSceneSection = document.getElementById('behindTheSceneSection');
  const brNetSection = document.getElementById('brNetSection');
  
  if (querySection) querySection.style.display = 'none';
  if (glBranchDetailsSection) glBranchDetailsSection.style.display = 'none';
  if (behindTheSceneSection) behindTheSceneSection.style.display = 'none';
  if (brNetSection) brNetSection.style.display = 'none';
  
  // Show the Cheque/CPO Management section
  const chequeCpoSection = document.getElementById('chequeCpoSection');
  if (chequeCpoSection) {
    chequeCpoSection.style.display = 'block';
  }
}

// Dropdown Change Handlers
function onViewChanged() {
  const selectedOption = document.getElementById('viewSelect').value;
  console.log('View changed to:', selectedOption);
  
  if (selectedOption === 'statement-view') {
    openStatementViewModal();
  } else if (selectedOption === 'interest-worksheet') {
    openInterestWorksheetModal();
  }
}

function openStatementViewModal() {
  console.log('Opening GL Account Statement View modal...');
  // Open the modal in the parent window
  if (window.parent && window.parent.openModal) {
    window.parent.openModal('glAccountStatementViewModal');
  } else if (window.parent) {
    // Alternative: trigger Bootstrap modal directly
    const modalElement = window.parent.document.getElementById('glAccountStatementViewModal');
    if (modalElement) {
      const modal = new window.parent.bootstrap.Modal(modalElement);
      modal.show();
    }
  }
}

function openInterestWorksheetModal() {
  console.log('Opening Interest Worksheet modal...');
  // Open the modal in the parent window
  if (window.parent && window.parent.openModal) {
    window.parent.openModal('interestWorksheetModal');
  } else if (window.parent) {
    // Alternative: trigger Bootstrap modal directly
    const modalElement = window.parent.document.getElementById('interestWorksheetModal');
    if (modalElement) {
      const modal = new window.parent.bootstrap.Modal(modalElement);
      modal.show();
    }
  }
}

function onBranchIdChanged() {
  const branchId = document.getElementById('branchIdField').value;
  console.log('Branch ID changed to:', branchId);
  // Load branch details when Branch ID changes
  if (branchId) {
    loadBranchDetails(branchId);
  }
}

function onGLTypeChanged() {
  const glType = document.getElementById('glTypeSelect').value;
  console.log('GL Type changed to:', glType);
  populateGLSubTypeGroups(glType);
}

function onGLSubTypeGroupChanged() {
  const glSubTypeGroup = document.getElementById('glSubTypeGroupSelect').value;
  console.log('GL Sub Type Group changed to:', glSubTypeGroup);
  populateGLSubTypes(glSubTypeGroup);
}

function onDoRevaluationChanged() {
  const isChecked = document.getElementById('doRevaluationCheckbox').checked;
  console.log('Do Revaluation checkbox changed to:', isChecked);
}

// Form Management Functions
function clearForm() {
  document.getElementById('branchIdField').value = '0101';
  document.getElementById('headOfficeField').value = '';
  document.getElementById('accountIdField').value = '';
  document.getElementById('shortNameField').value = '';
  document.getElementById('currencyIdField').value = '';
  document.getElementById('mainAccountIdField').value = '';
  document.getElementById('glTypeSelect').value = '--Select--';
  document.getElementById('glSubTypeGroupSelect').value = '--Select--';
  document.getElementById('glSubTypeSelect').value = '--Select--';
  document.getElementById('glCategorySelect').value = '--Select--';
  document.getElementById('postingTypeSelect').value = '--Select--';
  document.getElementById('glClassSelect').value = '--Select--';
  document.getElementById('contraAccountIdField').value = '';
  document.getElementById('doRevaluationCheckbox').checked = false;
  document.getElementById('remarksField').value = '';
  
  // Clear Behind The Scene fields
  clearBehindTheSceneFields();
}

function clearBehindTheSceneFields() {
  document.getElementById('openingBalanceField').value = '';
  document.getElementById('openingForeignBalanceField').value = '';
  document.getElementById('balanceField').value = '';
  document.getElementById('foreignBalanceField').value = '';
  document.getElementById('closedOnField').value = '';
  document.getElementById('rateField').value = '';
  document.getElementById('isBlockedCheckbox').checked = false;
  document.getElementById('meanRateField').value = '';
  document.getElementById('createdByField').value = '';
  document.getElementById('supervisedByField').value = '';
  document.getElementById('createdOnField').value = '';
  document.getElementById('supervisedOnField').value = '';
}

function getFormData() {
  return {
    branchId: document.getElementById('branchIdField').value,
    headOffice: document.getElementById('headOfficeField').value,
    accountId: document.getElementById('accountIdField').value,
    shortName: document.getElementById('shortNameField').value,
    currencyId: document.getElementById('currencyIdField').value,
    mainAccountId: document.getElementById('mainAccountIdField').value,
    glType: document.getElementById('glTypeSelect').value,
    glSubTypeGroup: document.getElementById('glSubTypeGroupSelect').value,
    glSubType: document.getElementById('glSubTypeSelect').value,
    glCategory: document.getElementById('glCategorySelect').value,
    postingType: document.getElementById('postingTypeSelect').value,
    glClass: document.getElementById('glClassSelect').value,
    contraAccountId: document.getElementById('contraAccountIdField').value,
    doRevaluation: document.getElementById('doRevaluationCheckbox').checked,
    remarks: document.getElementById('remarksField').value
  };
}

function enableFormFields() {
  const fields = document.querySelectorAll('.gbd-container .form-control:not([readonly]), .gbd-container .form-select:not([disabled])');
  fields.forEach(field => {
    field.disabled = false;
  });
}

function disableFormFields() {
  const fields = document.querySelectorAll('.gbd-container .form-control:not([readonly]), .gbd-container .form-select:not([disabled])');
  fields.forEach(field => {
    if (field.id !== 'branchIdField') {
      field.disabled = true;
    }
  });
}

// Data Loading Functions
function loadBranchDetails(branchId) {
  console.log('Loading branch details for:', branchId);
  // This would typically call an API to fetch branch details
  // For now, we'll just populate some example data
  
  // Example data - replace with actual API call
  const exampleData = {
    branchId: branchId,
    headOffice: 'Main Office',
    accountId: '1001',
    shortName: 'BO',
    currencyId: 'USD',
    mainAccountId: '1000',
    glType: 'Asset',
    glSubTypeGroup: 'STGR001',
    glSubType: 'ST001',
    glCategory: 'Active',
    postingType: 'Daily',
    glClass: 'Balance Sheet',
    contraAccountId: '1002',
    doRevaluation: false,
    remarks: 'Main branch GL details',
    openingBalance: '1000000.00',
    openingForeignBalance: '50000.00',
    balance: '1000000.00',
    foreignBalance: '50000.00',
    closedOn: '',
    rate: '20.00',
    isBlocked: false,
    meanRate: '20.00',
    createdBy: 'ADMIN',
    supervisedBy: 'MANAGER',
    createdOn: '2024-01-01',
    supervisedOn: '2024-01-02'
  };
  
  populateFormData(exampleData);
  disableFormFields();
}

function populateFormData(data) {
  document.getElementById('branchIdField').value = data.branchId || '';
  document.getElementById('headOfficeField').value = data.headOffice || '';
  document.getElementById('accountIdField').value = data.accountId || '';
  document.getElementById('shortNameField').value = data.shortName || '';
  document.getElementById('currencyIdField').value = data.currencyId || '';
  document.getElementById('mainAccountIdField').value = data.mainAccountId || '';
  document.getElementById('glTypeSelect').value = data.glType || '--Select--';
  document.getElementById('glSubTypeGroupSelect').value = data.glSubTypeGroup || '--Select--';
  document.getElementById('glSubTypeSelect').value = data.glSubType || '--Select--';
  document.getElementById('glCategorySelect').value = data.glCategory || '--Select--';
  document.getElementById('postingTypeSelect').value = data.postingType || '--Select--';
  document.getElementById('glClassSelect').value = data.glClass || '--Select--';
  document.getElementById('contraAccountIdField').value = data.contraAccountId || '';
  document.getElementById('doRevaluationCheckbox').checked = data.doRevaluation || false;
  document.getElementById('remarksField').value = data.remarks || '';
  
  // Populate Behind The Scene fields
  document.getElementById('openingBalanceField').value = data.openingBalance || '';
  document.getElementById('openingForeignBalanceField').value = data.openingForeignBalance || '';
  document.getElementById('balanceField').value = data.balance || '';
  document.getElementById('foreignBalanceField').value = data.foreignBalance || '';
  document.getElementById('closedOnField').value = data.closedOn || '';
  document.getElementById('rateField').value = data.rate || '';
  document.getElementById('isBlockedCheckbox').checked = data.isBlocked || false;
  document.getElementById('meanRateField').value = data.meanRate || '';
  document.getElementById('createdByField').value = data.createdBy || '';
  document.getElementById('supervisedByField').value = data.supervisedBy || '';
  document.getElementById('createdOnField').value = data.createdOn || '';
  document.getElementById('supervisedOnField').value = data.supervisedOn || '';
}

// Dropdown Population Functions
function populateGLSubTypeGroups(glType) {
  const select = document.getElementById('glSubTypeGroupSelect');
  while (select.options.length > 1) {
    select.remove(1);
  }
  if (glType && glType !== '--Select--') {
    const option = document.createElement('option');
    option.value = 'STGR001';
    option.text = 'Sub Type Group 1';
    select.appendChild(option);
  }
}

function populateGLSubTypes(glSubTypeGroup) {
  const select = document.getElementById('glSubTypeSelect');
  while (select.options.length > 1) {
    select.remove(1);
  }
  if (glSubTypeGroup && glSubTypeGroup !== '--Select--') {
    const option = document.createElement('option');
    option.value = 'ST001';
    option.text = 'Sub Type 1';
    select.appendChild(option);
  }
}

// Form Validation
function validateForm() {
  const branchId = document.getElementById('branchIdField').value.trim();
  const accountId = document.getElementById('accountIdField').value.trim();
  
  if (!branchId || !accountId) {
    alert('Please fill in all required fields');
    return false;
  }
  
  return true;
}

// Utility Functions
function setFieldValue(fieldId, value) {
  const field = document.getElementById(fieldId);
  if (field) {
    field.value = value;
  }
}

function getFieldValue(fieldId) {
  const field = document.getElementById(fieldId);
  return field ? field.value : '';
}
