// Kairo Banking Application - Charge Maintenance Module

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
  document.getElementById('rounding').value = '0.01';
  document.getElementById('chargingMethod').value = 'waive';
  document.getElementById('chargeType').value = 'transaction';
  document.getElementById('shareIncome').value = 'none';
  
  // Set current date as effective date
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('effectiveDate').value = today;
}

// ========== SIDEBAR TOGGLE ==========
function toggleSubmenu(button) {
  const icon = button.querySelector('i');
  const submenu = button.nextElementSibling;
  
  button.classList.toggle('collapsed');
  submenu.classList.toggle('collapsed');
}

// ========== MODAL FUNCTIONS ==========
function openModal(modalId) {
  const modal = document.getElementById(modalId);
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
  if (e.target.classList.contains('kairo-modal')) {
    closeModal(e.target.id);
  }
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    const activeModal = document.querySelector('.kairo-modal.active');
    if (activeModal) {
      closeModal(activeModal.id);
    }
  }
});

// Make closeModal globally available for iframe communication
window.closeModal = closeModal;



function setupEventListeners() {
  // Form submit prevention
  document.getElementById('chargeForm').addEventListener('submit', function(e) {
    e.preventDefault();
  });

  // Checkbox dependencies
  document.getElementById('deferIncome').addEventListener('change', function() {
    const deferredGl = document.getElementById('deferredIncomeGl');
    deferredGl.disabled = !this.checked;
    if (!this.checked) {
      deferredGl.value = '';
    }
  });

  document.getElementById('taxable').addEventListener('change', function() {
    const taxId = document.getElementById('taxId');
    taxId.disabled = !this.checked;
    if (!this.checked) {
      taxId.value = '';
    }
  });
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
  document.getElementById('chargeId').focus();
  
  showStatusMessage('Add new charge - fill in required fields', 'info');
}

function handleEdit() {
  if (!currentRecord) {
    showStatusMessage('Please select a record to edit', 'warning');
    return;
  }

  isEditMode = true;
  enableFormFields();
  
  // Charge ID should remain readonly when editing
  document.getElementById('chargeId').readOnly = true;
  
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

  if (confirm('Are you sure you want to delete this charge? This action cannot be undone.')) {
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

// ========== FORM MANAGEMENT ==========

function enableFormFields() {
  const form = document.getElementById('chargeForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  
  inputs.forEach(input => {
    if (!input.id.startsWith('created') && 
        !input.id.startsWith('modified') && 
        !input.id.startsWith('supervised')) {
      input.disabled = false;
    }
  });
}

function disableEdit() {
  const form = document.getElementById('chargeForm');
  const inputs = form.querySelectorAll('input, select, textarea');
  
  inputs.forEach(input => {
    input.disabled = true;
  });
  
  isEditMode = false;
}

function clearForm() {
  const form = document.getElementById('chargeForm');
  
  // Clear all text inputs
  form.querySelectorAll('input[type="text"], input[type="date"], input[type="number"]').forEach(input => {
    if (!input.readOnly) {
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
  
  // Restore defaults
  initializeForm();
}

function loadRecordData(record) {
  // This function would load data from the record object
  // Backend connection required
  console.log('Loading record:', record);
  
  // Example: populate form fields from record
  // document.getElementById('chargeId').value = record.chargeId;
  // document.getElementById('description').value = record.description;
  // etc...
}

function collectFormData() {
  const form = document.getElementById('chargeForm');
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
    { id: 'chargeId', label: 'Charge ID' },
    { id: 'description', label: 'Description' },
    { id: 'currencyId', label: 'Currency ID' },
    { id: 'effectiveDate', label: 'Effective Date' }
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
  const effectiveDate = document.getElementById('effectiveDate').value;
  const expiryDate = document.getElementById('expiryDate').value;
  
  if (effectiveDate && expiryDate && new Date(expiryDate) < new Date(effectiveDate)) {
    showStatusMessage('Expiry Date must be after Effective Date', 'error');
    document.getElementById('expiryDate').focus();
    return false;
  }
  
  return true;
}

// ========== DATA OPERATIONS (Backend Integration Required) ==========

function createRecord(formData) {
  // Backend API call required
  console.log('Creating record:', formData);
  
  // Simulate success
  const currentUser = 'System User'; // Would come from session
  const currentDateTime = new Date().toLocaleString();
  
  document.getElementById('createdBy').value = currentUser;
  document.getElementById('createdOn').value = currentDateTime;
  
  currentRecord = { ...formData, id: Date.now() };
  isEditMode = false;
  disableEdit();
  
  showStatusMessage('Charge created successfully', 'success');
  
  // Refresh table
  loadChargeTable();
}

function updateRecord(formData) {
  // Backend API call required
  console.log('Updating record:', formData);
  
  // Simulate success
  const currentUser = 'System User'; // Would come from session
  const currentDateTime = new Date().toLocaleString();
  
  document.getElementById('modifiedBy').value = currentUser;
  document.getElementById('modifiedOn').value = currentDateTime;
  
  currentRecord = { ...currentRecord, ...formData };
  isEditMode = false;
  disableEdit();
  
  showStatusMessage('Charge updated successfully', 'success');
  
  // Refresh table
  loadChargeTable();
}

function deleteRecord(record) {
  // Backend API call required
  console.log('Deleting record:', record);
  
  // Simulate success
  currentRecord = null;
  clearForm();
  disableEdit();
  
  showStatusMessage('Charge deleted successfully', 'success');
  
  // Refresh table
  loadChargeTable();
}

function loadChargeTable() {
  // Backend API call required
  console.log('Loading charge table');
  
  const tableBody = document.getElementById('chargeTableBody');
  
  // This would be populated from backend data
  tableBody.innerHTML = `
    <tr class="empty-state">
      <td colspan="6">No records to display. Backend connection required.</td>
    </tr>
  `;
}

// ========== SEARCH FUNCTIONS ==========

function searchCharge() {
  // Backend search required
  showStatusMessage('Search functionality requires backend connection', 'info');
}

function searchCurrency() {
  // Backend search required
  showStatusMessage('Search functionality requires backend connection', 'info');
}

function searchCustomerDescription() {
  // Backend search required
  showStatusMessage('Search functionality requires backend connection', 'info');
}

function searchGlAccount() {
  // Backend search required
  showStatusMessage('Search functionality requires backend connection', 'info');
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
