// GL Branch Details - Blocking/Unblocking Module - Event Handlers and Logic

document.addEventListener('DOMContentLoaded', function () {
  initializeBlockingUnblockingHandlers();
});

function initializeBlockingUnblockingHandlers() {
  // Action Button Handlers
  document.getElementById('historyBtn').addEventListener('click', function () {
    showHistory();
  });

  document.getElementById('editBtn').addEventListener('click', function () {
    editBlockingUnblocking();
  });

  document.getElementById('saveBtn').addEventListener('click', function () {
    saveBlockingUnblocking();
  });

  document.getElementById('cancelBtn').addEventListener('click', function () {
    cancelBlockingUnblocking();
  });

  document.getElementById('backBtn').addEventListener('click', function () {
    backToParent();
  });

  // Reason Dropdown Change Handler
  document.getElementById('reasonSelect').addEventListener('change', function () {
    onReasonChanged();
  });
}

// Action Functions
function showHistory() {
  console.log('Showing blocking/unblocking history...');
  // Implement history view logic
  alert('History view not yet implemented');
}

function editBlockingUnblocking() {
  console.log('Editing blocking/unblocking record...');
  enableFormFields();
}

function saveBlockingUnblocking() {
  console.log('Saving blocking/unblocking record...');
  
  // Validate required fields
  const reason = document.getElementById('reasonSelect').value;
  
  if (!reason || reason === '--Select--') {
    showErrorMessage('Field cannot be blank (No:1211)');
    return;
  }

  // Prepare form data
  const formData = getFormData();
  
  // Implement save logic (API call)
  console.log('Saving form data:', formData);
  clearErrorMessage();
  alert('Record saved successfully');
  disableFormFields();
}

function cancelBlockingUnblocking() {
  console.log('Cancelling blocking/unblocking operation...');
  clearForm();
  disableFormFields();
  clearErrorMessage();
}

function backToParent() {
  console.log('Going back to GL Branch Details...');
  
  try {
    // Close the nested modal
    const nestedModalElement = window.parent.document.getElementById('glBranchDetailsBlockingUnblockingModal');
    if (nestedModalElement) {
      const bootstrapModal = window.parent.bootstrap.Modal.getInstance(nestedModalElement);
      if (bootstrapModal) {
        bootstrapModal.hide();
      }
    }
    
    // Restore z-index of parent modal
    const parentModal = window.parent.document.getElementById('glBranchDetailsModal');
    if (parentModal) {
      parentModal.style.zIndex = '1050';
      parentModal.style.position = 'relative';
      
      const setParentZIndex = () => {
        parentModal.style.zIndex = '1050 !important';
        parentModal.style.position = 'relative';
      };
      
      setParentZIndex();
      setTimeout(setParentZIndex, 50);
      setTimeout(setParentZIndex, 150);
    }
  } catch (e) {
    console.log('Error going back to parent modal:', e);
  }
}

// Dropdown Change Handlers
function onReasonChanged() {
  const reason = document.getElementById('reasonSelect').value;
  console.log('Reason changed to:', reason);
  
  if (reason && reason !== '--Select--') {
    // Load reason details
    loadReasonDetails(reason);
  }
}

// Form Management Functions
function clearForm() {
  document.getElementById('reasonSelect').value = '--Select--';
  document.getElementById('descriptionField').value = '';
  document.getElementById('instructionGivenByField').value = '';
  clearBehindTheSceneFields();
}

function clearBehindTheSceneFields() {
  document.getElementById('previousStatusField').value = '';
  document.getElementById('dateField').value = '';
  document.getElementById('reasonIdField').value = '';
  document.getElementById('btsDescriptionField').value = '';
  document.getElementById('btsInstructionGivenByField').value = '';
  document.getElementById('createdByField').value = '';
  document.getElementById('supervisedByField').value = '';
  document.getElementById('createdOnField').value = '';
  document.getElementById('supervisedOnField').value = '';
}

function getFormData() {
  return {
    reason: document.getElementById('reasonSelect').value,
    description: document.getElementById('descriptionField').value,
    instructionGivenBy: document.getElementById('instructionGivenByField').value
  };
}

function enableFormFields() {
  const fields = document.querySelectorAll('.bub-container .form-control:not([readonly]), .bub-container .form-select:not([disabled])');
  fields.forEach(field => {
    field.disabled = false;
  });
}

function disableFormFields() {
  const fields = document.querySelectorAll('.bub-container .form-control:not([readonly]), .bub-container .form-select:not([disabled])');
  fields.forEach(field => {
    field.disabled = true;
  });
}

// Data Loading Functions
function loadReasonDetails(reasonCode) {
  console.log('Loading reason details for:', reasonCode);
  
  // Example data - replace with actual API call
  const reasonData = {
    reasonCode: reasonCode,
    reasonId: 'R001',
    description: 'Account blocking reason',
    instructionGivenBy: 'MANAGER',
    previousStatus: 'Active',
    date: new Date().toISOString().split('T')[0],
    createdBy: 'ADMIN',
    supervisedBy: 'MANAGER',
    createdOn: '2024-01-01',
    supervisedOn: '2024-01-02'
  };
  
  populateFormData(reasonData);
}

function populateFormData(data) {
  document.getElementById('reasonSelect').value = data.reasonCode || '--Select--';
  document.getElementById('descriptionField').value = data.description || '';
  document.getElementById('instructionGivenByField').value = data.instructionGivenBy || '';
  
  // Populate Behind The Scene fields
  document.getElementById('previousStatusField').value = data.previousStatus || '';
  document.getElementById('dateField').value = data.date || '';
  document.getElementById('reasonIdField').value = data.reasonId || '';
  document.getElementById('btsDescriptionField').value = data.description || '';
  document.getElementById('btsInstructionGivenByField').value = data.instructionGivenBy || '';
  document.getElementById('createdByField').value = data.createdBy || '';
  document.getElementById('supervisedByField').value = data.supervisedBy || '';
  document.getElementById('createdOnField').value = data.createdOn || '';
  document.getElementById('supervisedOnField').value = data.supervisedOn || '';
}

// Error Message Management
function showErrorMessage(message) {
  const container = document.getElementById('errorMessageContainer');
  const messageText = document.getElementById('errorMessageText');
  messageText.textContent = message;
  container.style.display = 'block';
}

function clearErrorMessage() {
  const container = document.getElementById('errorMessageContainer');
  container.style.display = 'none';
}

// Form Validation
function validateForm() {
  const reason = document.getElementById('reasonSelect').value;
  
  if (!reason || reason === '--Select--') {
    showErrorMessage('Field cannot be blank (No:1211)');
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
