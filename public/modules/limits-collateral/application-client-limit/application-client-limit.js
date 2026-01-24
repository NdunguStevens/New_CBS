// Application Client Limit - Kairo Banking Application

// ========== STATE MANAGEMENT ==========
let isEditMode = false;
let currentRecord = null;

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  initializeForm();
  setupEventListeners();
  disableFields();
});

function initializeForm() {
  // Set default values
  document.getElementById('branchId').value = '0101';
  
  // Populate date selects
  populateDateSelects();
}

function populateDateSelects() {
  const effectiveDate = document.getElementById('effectiveDate');
  const expiryDate = document.getElementById('expiryDate');
  
  // Clear existing options
  effectiveDate.innerHTML = '<option value="">--Select--</option>';
  expiryDate.innerHTML = '<option value="">--Select--</option>';
  
  // Add sample date options
  const dates = ['01/01/2026', '01/02/2026', '01/03/2026', '01/04/2026'];
  dates.forEach(date => {
    const option1 = new Option(date, date);
    const option2 = new Option(date, date);
    effectiveDate.add(option1);
    expiryDate.add(option2);
  });
}

function setupEventListeners() {
  // Form submit prevention
  document.getElementById('clientLimitForm').addEventListener('submit', function(e) {
    e.preventDefault();
  });
}

// ========== SIDEBAR TOGGLE ==========
function toggleSubmenu(button) {
  const submenu = button.nextElementSibling;
  button.classList.toggle('collapsed');
  submenu.classList.toggle('collapsed');
}

// ========== SEARCH FUNCTIONS ==========
function searchLimit() {
  showStatus('Searching for limit...', 'info');
  // Implement search functionality
  setTimeout(() => {
    showStatus('Limit search completed', 'success');
  }, 500);
}

function searchClient() {
  showStatus('Searching for client...', 'info');
  // Implement search functionality
  setTimeout(() => {
    showStatus('Client search completed', 'success');
  }, 500);
}

function searchCurrency() {
  showStatus('Searching for currency...', 'info');
  // Implement search functionality
  setTimeout(() => {
    showStatus('Currency search completed', 'success');
  }, 500);
}

// ========== NAVIGATION FUNCTIONS ==========
function navigatePrevious() {
  showStatus('Navigating to previous record...', 'info');
  // Implement navigation logic
}

function navigateNext() {
  showStatus('Navigating to next record...', 'info');
  // Implement navigation logic
}

// ========== ACTION FUNCTIONS ==========
function handleView() {
  showStatus('View mode activated', 'info');
  disableFields();
  isEditMode = false;
}

function handleAdd() {
  showStatus('Add mode activated', 'success');
  clearForm();
  enableFields();
  isEditMode = true;
}

function handleEdit() {
  if (!validateFormHasData()) {
    showStatus('No record to edit', 'error');
    return;
  }
  showStatus('Edit mode activated', 'success');
  enableFields();
  isEditMode = true;
}

function handleSave() {
  if (!validateForm()) {
    showStatus('Please fill all required fields', 'error');
    return;
  }
  
  showStatus('Saving client limit...', 'info');
  
  // Collect form data
  const formData = {
    branchId: document.getElementById('branchId').value,
    limitId: document.getElementById('limitId').value,
    clientId: document.getElementById('clientId').value,
    currencyId: document.getElementById('currencyId').value,
    limitType: document.getElementById('limitType').value,
    effectiveDate: document.getElementById('effectiveDate').value,
    expiryDate: document.getElementById('expiryDate').value,
    dpDefinition: document.getElementById('dpDefinition').value,
    appliedLimit: document.getElementById('appliedLimit').value,
    remarks: document.getElementById('remarks').value,
    referenceNo: document.getElementById('referenceNo').value
  };
  
  // Simulate API call
  setTimeout(() => {
    // Update audit fields
    const now = new Date().toLocaleString();
    const user = 'Admin';
    
    if (!currentRecord) {
      document.getElementById('createdBy').value = user;
      document.getElementById('createdOn').value = now;
    }
    
    document.getElementById('modifiedBy').value = user;
    document.getElementById('modifiedOn').value = now;
    document.getElementById('status').value = 'Active';
    
    currentRecord = formData;
    showStatus('Client limit saved successfully', 'success');
    disableFields();
    isEditMode = false;
  }, 1000);
}

function handleCancel() {
  if (isEditMode) {
    if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
      if (currentRecord) {
        loadRecord(currentRecord);
      } else {
        clearForm();
      }
      disableFields();
      isEditMode = false;
      showStatus('Changes cancelled', 'info');
    }
  } else {
    showStatus('No active changes to cancel', 'info');
  }
}

// ========== FORM MANAGEMENT ==========
function enableFields() {
  const form = document.getElementById('clientLimitForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  inputs.forEach(input => {
    if (input.id !== 'branchId') {
      input.disabled = false;
    }
  });
}

function disableFields() {
  const form = document.getElementById('clientLimitForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  inputs.forEach(input => {
    input.disabled = true;
  });
}

function clearForm() {
  document.getElementById('clientLimitForm').reset();
  document.getElementById('branchId').value = '0101';
  
  // Clear audit fields
  document.getElementById('status').value = '';
  document.getElementById('withdrawnDate').value = '';
  document.getElementById('withdrawnReason').value = '';
  document.getElementById('createdBy').value = '';
  document.getElementById('createdOn').value = '';
  document.getElementById('modifiedBy').value = '';
  document.getElementById('modifiedOn').value = '';
  document.getElementById('supervisedBy').value = '';
  document.getElementById('supervisedOn').value = '';
  
  currentRecord = null;
}

function loadRecord(data) {
  document.getElementById('limitId').value = data.limitId || '';
  document.getElementById('clientId').value = data.clientId || '';
  document.getElementById('currencyId').value = data.currencyId || '';
  document.getElementById('limitType').value = data.limitType || '';
  document.getElementById('effectiveDate').value = data.effectiveDate || '';
  document.getElementById('expiryDate').value = data.expiryDate || '';
  document.getElementById('dpDefinition').value = data.dpDefinition || '';
  document.getElementById('appliedLimit').value = data.appliedLimit || '';
  document.getElementById('remarks').value = data.remarks || '';
  document.getElementById('referenceNo').value = data.referenceNo || '';
}

function validateForm() {
  const limitId = document.getElementById('limitId').value.trim();
  const clientId = document.getElementById('clientId').value.trim();
  const currencyId = document.getElementById('currencyId').value.trim();
  
  return limitId && clientId && currencyId;
}

function validateFormHasData() {
  const limitId = document.getElementById('limitId').value.trim();
  return limitId !== '';
}

// ========== STATUS MESSAGES ==========
function showStatus(message, type = 'info') {
  const statusDiv = document.getElementById('statusMessage');
  statusDiv.textContent = message;
  statusDiv.className = `status-message ${type}`;
  statusDiv.style.display = 'block';
  
  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 3000);
}

// ========== KEYBOARD SHORTCUTS ==========
document.addEventListener('keydown', function(e) {
  // Ctrl+S to Save
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    handleSave();
  }
  
  // Escape to Cancel
  if (e.key === 'Escape') {
    handleCancel();
  }
  
  // Ctrl+N for New/Add
  if (e.ctrlKey && e.key === 'n') {
    e.preventDefault();
    handleAdd();
  }
  
  // Ctrl+E for Edit
  if (e.ctrlKey && e.key === 'e') {
    e.preventDefault();
    handleEdit();
  }
});

// ========== MODAL FUNCTIONS ==========
/**
 * Open Limit Client Details Modal
 */
function openLimitClientDetailsModal() {
  // Check if we're in an iframe (inside dashboard modal)
  if (window.parent && window.parent !== window) {
    // We're inside dashboard, trigger modal from parent
    window.parent.postMessage({
      action: 'openModal',
      modalId: 'limitClientDetailsModal'
    }, '*');
  } else {
    // Standalone - open in new window or show message
    window.open('limit-client-details.html', 'Limit Client Details', 'width=1400,height=900');
  }
}
