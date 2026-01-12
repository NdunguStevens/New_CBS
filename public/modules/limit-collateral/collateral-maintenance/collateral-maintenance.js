// Collateral Maintenance - Kairo Banking Application

// ========== STATE MANAGEMENT ==========
let isEditMode = false;
let currentRecord = null;
let activeSection = 'dataentry';

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  initializeForm();
  setupEventListeners();
  disableEdit();
});

function initializeForm() {
  // Set default values
  document.getElementById('branchId').value = '0101';
  document.getElementById('status').value = 'Active';
  
  // Set current date as lodged date
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('lodgedDate').value = today;
}

// ========== SIDEBAR TOGGLE ==========
function toggleSubmenu(button) {
  const icon = button.querySelector('.bi-chevron-down');
  const submenu = button.nextElementSibling;
  
  button.classList.toggle('collapsed');
  submenu.classList.toggle('collapsed');
  
  if (button.classList.contains('collapsed')) {
    icon.style.transform = 'rotate(-90deg)';
  } else {
    icon.style.transform = 'rotate(0deg)';
  }
}

// ========== CARD TOGGLE ==========
function toggleCard(header) {
  header.classList.toggle('collapsed');
  const body = header.nextElementSibling;
  if (body) {
    body.classList.toggle('collapsed');
  }
}

// ========== MODAL FUNCTIONS ==========
function openMoreDetailsModal(event) {
  if (event) {
    event.preventDefault();
  }
  
  const modal = document.getElementById('moreDetailsModal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    closeModal(e.target.id);
  }
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    const activeModal = document.querySelector('.modal-overlay.active');
    if (activeModal) {
      closeModal(activeModal.id);
    }
  }
});

// Make closeModal globally available for iframe communication
window.closeModal = closeModal;

// ========== EVENT LISTENERS ==========
function setupEventListeners() {
  // Form submit prevention
  document.getElementById('collateralForm').addEventListener('submit', function(e) {
    e.preventDefault();
  });

  // Insured checkbox dependency
  document.getElementById('insured').addEventListener('change', function() {
    if (this.checked) {
      showStatusMessage('Remember to update insurance details in Collateral Insurance section', 'info');
    }
  });

  // Collateral Age auto-calculation on buying date change
  document.getElementById('buyingDate').addEventListener('change', function() {
    calculateCollateralAge();
  });
}

// ========== UTILITY FUNCTIONS ==========
function calculateCollateralAge() {
  const buyingDate = document.getElementById('buyingDate').value;
  if (buyingDate) {
    const today = new Date();
    const buying = new Date(buyingDate);
    const ageInYears = Math.floor((today - buying) / (365.25 * 24 * 60 * 60 * 1000));
    document.getElementById('collateralAge').value = ageInYears;
  }
}

// ========== SEARCH FUNCTIONS ==========
function searchCollateral() {
  showStatusMessage('Search functionality requires backend connection', 'info');
  console.log('Search Collateral triggered');
}

function searchOwner() {
  showStatusMessage('Search functionality requires backend connection', 'info');
  console.log('Search Owner triggered');
}

// ========== CRUD OPERATIONS ==========
function handleView() {
  if (!currentRecord) {
    showStatusMessage('Please select a record to view', 'warning');
    return;
  }

  disableEdit();
  loadRecordData(currentRecord);
  showStatusMessage('Viewing record in read-only mode', 'info');
}

function handleAdd() {
  isEditMode = true;
  currentRecord = null;
  
  clearForm();
  enableFormFields();
  
  // Focus first input
  document.getElementById('collateralId').focus();
  
  showStatusMessage('Add new collateral - fill in required fields', 'info');
}

function handleEdit() {
  if (!currentRecord) {
    showStatusMessage('Please select a record to edit', 'warning');
    return;
  }

  isEditMode = true;
  enableFormFields();
  
  // Collateral ID should remain readonly when editing
  document.getElementById('collateralId').readOnly = true;
  
  showStatusMessage('Edit mode enabled - modify fields and save', 'info');
}

function handleSave() {
  if (!validateForm()) {
    return;
  }

  const formData = collectFormData();
  
  if (currentRecord) {
    // Update existing record
    updateRecord(formData);
  } else {
    // Create new record
    createRecord(formData);
  }
}

function handleDelete() {
  if (!currentRecord) {
    showStatusMessage('Please select a record to delete', 'warning');
    return;
  }

  if (confirm('Are you sure you want to delete this collateral? This action cannot be undone.')) {
    deleteRecord(currentRecord);
  }
}

function handleCancel() {
  if (isEditMode) {
    if (confirm('Discard all changes?')) {
      isEditMode = false;
      
      if (currentRecord) {
        loadRecordData(currentRecord);
      } else {
        clearForm();
      }
      
      disableEdit();
      showStatusMessage('Changes discarded', 'info');
    }
  } else {
    clearForm();
    currentRecord = null;
    showStatusMessage('Form cleared', 'info');
  }
}

function handleWithdraw() {
  if (!currentRecord) {
    showStatusMessage('Please select a collateral to withdraw', 'warning');
    return;
  }

  const reason = prompt('Enter withdrawal reason:');
  if (reason) {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('withdrawnDate').value = today;
    document.getElementById('withdrawnReason').value = reason;
    document.getElementById('status').value = 'Withdrawn';
    
    showStatusMessage('Collateral marked as withdrawn', 'success');
  }
}

// ========== FORM MANAGEMENT ==========
function enableFormFields() {
  const form = document.getElementById('collateralForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  
  inputs.forEach(input => {
    // Don't enable Behind The Scene fields
    if (!input.closest('.kairo-card:nth-child(2)') || 
        input.id === 'collateralValue' || 
        input.id === 'currencyId' || 
        input.id === 'usedCollateralValue') {
      if (!input.id.startsWith('created') && 
          !input.id.startsWith('modified') && 
          !input.id.startsWith('supervised') &&
          !input.id.startsWith('withdrawn') &&
          input.id !== 'status' &&
          input.id !== 'valueType') {
        input.disabled = false;
      }
    }
  });
  
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
}

function disableEdit() {
  const form = document.getElementById('collateralForm');
  const inputs = form.querySelectorAll('input, select, textarea');
  
  inputs.forEach(input => {
    input.disabled = true;
  });
  
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  isEditMode = false;
}

function clearForm() {
  const form = document.getElementById('collateralForm');
  
  // Clear all text inputs except branch ID
  form.querySelectorAll('input[type="text"], input[type="date"], input[type="number"]').forEach(input => {
    if (!input.readOnly && input.id !== 'branchId') {
      input.value = '';
    }
  });
  
  // Clear textareas
  form.querySelectorAll('textarea').forEach(textarea => {
    textarea.value = '';
  });
  
  // Reset selects to first option
  form.querySelectorAll('select').forEach(select => {
    select.selectedIndex = 0;
  });
  
  // Uncheck all checkboxes
  form.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    checkbox.checked = false;
  });
  
  // Clear audit fields
  document.getElementById('createdBy').value = '';
  document.getElementById('createdOn').value = '';
  document.getElementById('modifiedBy').value = '';
  document.getElementById('modifiedOn').value = '';
  document.getElementById('supervisedBy').value = '';
  document.getElementById('supervisedOn').value = '';
  
  // Clear Behind The Scene fields
  document.getElementById('collateralValue').value = '';
  document.getElementById('currencyId').value = '';
  document.getElementById('usedCollateralValue').value = '';
  document.getElementById('valueType').value = '';
  document.getElementById('withdrawnDate').value = '';
  document.getElementById('status').value = 'Active';
  document.getElementById('withdrawnReason').value = '';
  
  // Restore defaults
  initializeForm();
}

function loadRecordData(record) {
  // This function would load data from the record object
  // Backend connection required
  console.log('Loading record:', record);
  
  // Example: populate form fields from record
  // document.getElementById('collateralId').value = record.collateralId;
  // document.getElementById('description').value = record.description;
  // etc...
}

function collectFormData() {
  const form = document.getElementById('collateralForm');
  const formData = {};
  
  // Collect all form fields
  form.querySelectorAll('input, select, textarea').forEach(field => {
    if (field.type === 'checkbox') {
      formData[field.id] = field.checked;
    } else {
      formData[field.id] = field.value;
    }
  });
  
  return formData;
}

// ========== VALIDATION ==========
function validateForm() {
  const requiredFields = [
    { id: 'branchId', label: 'Branch ID' },
    { id: 'collateralId', label: 'Collateral ID' },
    { id: 'description', label: 'Description' },
    { id: 'collateralType', label: 'Collateral Type' }
  ];
  
  for (const field of requiredFields) {
    const input = document.getElementById(field.id);
    
    if (!input.value.trim()) {
      showStatusMessage(`${field.label} is required`, 'error');
      input.focus();
      input.style.borderColor = '#E74C3C';
      
      setTimeout(() => {
        input.style.borderColor = '';
      }, 3000);
      
      return false;
    }
  }
  
  // Validate date range
  const lodgedDate = document.getElementById('lodgedDate').value;
  const buyingDate = document.getElementById('buyingDate').value;
  
  if (buyingDate && lodgedDate && new Date(lodgedDate) < new Date(buyingDate)) {
    showStatusMessage('Lodged Date must be after or equal to Buying Date', 'error');
    document.getElementById('lodgedDate').focus();
    return false;
  }
  
  return true;
}

// ========== DATA OPERATIONS (Backend Integration Required) ==========
function createRecord(formData) {
  // Backend API call required
  console.log('Creating record:', formData);
  
  // Simulate success
  const currentUser = 'System User';
  const currentDateTime = new Date().toLocaleString();
  
  document.getElementById('createdBy').value = currentUser;
  document.getElementById('createdOn').value = currentDateTime;
  document.getElementById('status').value = 'Active';
  
  currentRecord = { ...formData, id: Date.now() };
  isEditMode = false;
  disableEdit();
  
  showStatusMessage('Collateral created successfully', 'success');
}

function updateRecord(formData) {
  // Backend API call required
  console.log('Updating record:', formData);
  
  // Simulate success
  const currentUser = 'System User';
  const currentDateTime = new Date().toLocaleString();
  
  document.getElementById('modifiedBy').value = currentUser;
  document.getElementById('modifiedOn').value = currentDateTime;
  
  currentRecord = { ...currentRecord, ...formData };
  isEditMode = false;
  disableEdit();
  
  showStatusMessage('Collateral updated successfully', 'success');
}

function deleteRecord(record) {
  // Backend API call required
  console.log('Deleting record:', record);
  
  // Simulate success
  currentRecord = null;
  clearForm();
  disableEdit();
  
  showStatusMessage('Collateral deleted successfully', 'success');
}

// ========== STATUS MESSAGING ==========
function showStatusMessage(message, type = 'info') {
  const statusDiv = document.getElementById('statusMessage');
  
  // Set icon based on type
  let icon = '';
  switch(type) {
    case 'success':
      icon = '<i class="bi bi-check-circle"></i>';
      break;
    case 'error':
      icon = '<i class="bi bi-exclamation-triangle"></i>';
      break;
    case 'warning':
      icon = '<i class="bi bi-exclamation-circle"></i>';
      break;
    case 'info':
      icon = '<i class="bi bi-info-circle"></i>';
      break;
  }
  
  statusDiv.innerHTML = `${icon} <span>${message}</span>`;
  statusDiv.className = `status-message ${type} show`;
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    statusDiv.classList.remove('show');
  }, 5000);
}

// ========== KEYBOARD NAVIGATION ==========
document.addEventListener('keydown', function(e) {
  // Ctrl+S to save
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    if (isEditMode) {
      handleSave();
    }
  }
  
  // Escape to cancel
  if (e.key === 'Escape') {
    if (isEditMode) {
      handleCancel();
    }
  }
});
