// GL Maintenance Module - Event Handlers and Logic

document.addEventListener('DOMContentLoaded', function () {
  initializeGLMaintenanceHandlers();
});

function initializeGLMaintenanceHandlers() {
  // Search Button Handlers
  document.getElementById('glAccountIdSearchBtn').addEventListener('click', function (e) {
    e.preventDefault();
    searchGLAccountId();
  });

  document.getElementById('currencyIdSearchBtn').addEventListener('click', function (e) {
    e.preventDefault();
    searchCurrencyId();
  });

  document.getElementById('mainAccountIdSearchBtn').addEventListener('click', function (e) {
    e.preventDefault();
    searchMainAccountId();
  });

  document.getElementById('contraAccountIdSearchBtn').addEventListener('click', function (e) {
    e.preventDefault();
    searchContraAccountId();
  });

  // Action Button Handlers
  document.getElementById('closeBtn').addEventListener('click', function () {
    closeGLMaintenance();
  });

  document.getElementById('viewBtn').addEventListener('click', function () {
    viewGLMaintenance();
  });

  document.getElementById('addBtn').addEventListener('click', function () {
    addNewGLMaintenance();
  });

  document.getElementById('editBtn').addEventListener('click', function () {
    editGLMaintenance();
  });

  document.getElementById('deleteBtn').addEventListener('click', function () {
    deleteGLMaintenance();
  });

  document.getElementById('saveBtn').addEventListener('click', function () {
    saveGLMaintenance();
  });

  document.getElementById('cancelBtn').addEventListener('click', function () {
    cancelGLMaintenance();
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
}

// Search Functions
function searchGLAccountId() {
  console.log('Searching for GL Account ID...');
  // Implement search modal/API call
  const accountId = prompt('Enter GL Account ID to search:');
  if (accountId) {
    document.getElementById('glAccountIdField').value = accountId;
  }
}

function searchCurrencyId() {
  console.log('Searching for Currency ID...');
  // Implement search modal/API call
  const currencyId = prompt('Enter Currency ID to search:');
  if (currencyId) {
    document.getElementById('currencyIdField').value = currencyId;
  }
}

function searchMainAccountId() {
  console.log('Searching for Main Account ID...');
  // Implement search modal/API call
  const accountId = prompt('Enter Main Account ID to search:');
  if (accountId) {
    document.getElementById('mainAccountIdField').value = accountId;
  }
}

function searchContraAccountId() {
  console.log('Searching for Contra Account ID...');
  // Implement search modal/API call
  const accountId = prompt('Enter Contra Account ID to search:');
  if (accountId) {
    document.getElementById('contraAccountIdField').value = accountId;
  }
}

// Action Functions
function closeGLMaintenance() {
  console.log('Closing GL Maintenance...');
  // Close modal
  if (window.parent && window.parent.closeModal) {
    window.parent.closeModal('glMaintenanceModal');
  }
}

function viewGLMaintenance() {
  console.log('Viewing GL Maintenance record...');
  const glAccountId = document.getElementById('glAccountIdField').value;
  if (!glAccountId) {
    alert('Please select a GL Account ID first');
    return;
  }
  // Implement view logic
}

function addNewGLMaintenance() {
  console.log('Adding new GL Maintenance record...');
  clearForm();
}

function editGLMaintenance() {
  console.log('Editing GL Maintenance record...');
  const glAccountId = document.getElementById('glAccountIdField').value;
  if (!glAccountId) {
    alert('Please select a GL Account ID first');
    return;
  }
  // Enable form fields for editing
  enableFormFields();
}

function deleteGLMaintenance() {
  console.log('Deleting GL Maintenance record...');
  const glAccountId = document.getElementById('glAccountIdField').value;
  if (!glAccountId) {
    alert('Please select a GL Account ID first');
    return;
  }
  if (confirm('Are you sure you want to delete this record?')) {
    // Implement delete logic
    console.log('Record deleted');
    clearForm();
  }
}

function saveGLMaintenance() {
  console.log('Saving GL Maintenance record...');
  
  // Validate required fields
  const glAccountId = document.getElementById('glAccountIdField').value.trim();
  const description = document.getElementById('descriptionField').value.trim();
  
  if (!glAccountId) {
    alert('GL Account ID is required');
    return;
  }
  
  if (!description) {
    alert('Description is required');
    return;
  }

  // Prepare form data
  const formData = getFormData();
  
  // Implement save logic (API call)
  console.log('Saving form data:', formData);
  alert('Record saved successfully');
}

function cancelGLMaintenance() {
  console.log('Cancelling GL Maintenance operation...');
  clearForm();
}

// Form Management Functions
function clearForm() {
  document.getElementById('glAccountIdField').value = '';
  document.getElementById('descriptionField').value = '';
  document.getElementById('shortNameField').value = '';
  document.getElementById('currencyIdField').value = '';
  document.getElementById('mainAccountIdField').value = '';
  document.getElementById('glTypeSelect').value = '--Select--';
  document.getElementById('glSubTypeGroupSelect').value = '--Select--';
  document.getElementById('glSubTypeSelect').value = '--Select--';
  document.getElementById('glCategorySelect').value = 'Others';
  document.getElementById('postingTypeSelect').value = '--Select--';
  document.getElementById('glClassSelect').value = '--Select--';
  document.getElementById('contraAccountIdField').value = '';
  document.getElementById('doRevaluationCheckbox').checked = false;
  document.getElementById('remarksField').value = '';
}

function getFormData() {
  return {
    glAccountId: document.getElementById('glAccountIdField').value,
    description: document.getElementById('descriptionField').value,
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
  const fields = document.querySelectorAll('.gl-maintenance .form-control, .gl-maintenance .form-select');
  fields.forEach(field => {
    if (field.id !== 'glAccountIdField') { // GL Account ID should remain readonly after selection
      field.disabled = false;
    }
  });
}

function disableFormFields() {
  const fields = document.querySelectorAll('.gl-maintenance .form-control, .gl-maintenance .form-select');
  fields.forEach(field => {
    field.disabled = true;
  });
}

// Dropdown Change Handlers
function onGLTypeChanged() {
  const glType = document.getElementById('glTypeSelect').value;
  console.log('GL Type changed to:', glType);
  // Load GL Sub Type Groups based on GL Type
  populateGLSubTypeGroups(glType);
}

function onGLSubTypeGroupChanged() {
  const glSubTypeGroup = document.getElementById('glSubTypeGroupSelect').value;
  console.log('GL Sub Type Group changed to:', glSubTypeGroup);
  // Load GL Sub Types based on GL Sub Type Group
  populateGLSubTypes(glSubTypeGroup);
}

function onDoRevaluationChanged() {
  const isChecked = document.getElementById('doRevaluationCheckbox').checked;
  console.log('Do Revaluation checkbox changed to:', isChecked);
  // Implement any logic needed when checkbox changes
}

// Dropdown Population Functions
function populateGLSubTypeGroups(glType) {
  const select = document.getElementById('glSubTypeGroupSelect');
  // Clear existing options except the first one
  while (select.options.length > 1) {
    select.remove(1);
  }
  // Add options based on GL Type
  if (glType && glType !== '--Select--') {
    const option = document.createElement('option');
    option.value = 'STGR001';
    option.text = 'Sub Type Group 1';
    select.appendChild(option);
  }
}

function populateGLSubTypes(glSubTypeGroup) {
  const select = document.getElementById('glSubTypeSelect');
  // Clear existing options except the first one
  while (select.options.length > 1) {
    select.remove(1);
  }
  // Add options based on GL Sub Type Group
  if (glSubTypeGroup && glSubTypeGroup !== '--Select--') {
    const option = document.createElement('option');
    option.value = 'ST001';
    option.text = 'Sub Type 1';
    select.appendChild(option);
  }
}

// Form Validation
function validateForm() {
  const glAccountId = document.getElementById('glAccountIdField').value.trim();
  const description = document.getElementById('descriptionField').value.trim();
  
  if (!glAccountId || !description) {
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
