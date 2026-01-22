// Kairo Banking Application - Interest Rate Menu Module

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
  // Initialize any default selections if needed
}

// ========== NAVIGATION FUNCTIONS ==========
function handlePrevious() {
  console.log('Previous navigation clicked');
  // Backend integration point
}

function handleNext() {
  console.log('Next navigation clicked');
  // Backend integration point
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
  document.getElementById('interestRateForm').addEventListener('submit', function(e) {
    e.preventDefault();
  });

  // Tier based checkbox dependency
  document.getElementById('tierBased').addEventListener('change', function() {
    if (this.checked) {
      console.log('Tier based rates enabled');
    }
  });

  // Base Rate ID field dependency
  const baseRateField = document.getElementById('baseRateId');
  const baseRateSearch = baseRateField.nextElementSibling;
  
  // Enable/disable base rate based on rate type or interest type
  document.getElementById('interestType').addEventListener('change', function() {
    updateBaseRateField();
  });
}

function updateBaseRateField() {
  const interestType = document.getElementById('interestType').value;
  const baseRateField = document.getElementById('baseRateId');
  
  // Enable base rate field for compound and reducing balance types
  if (interestType === 'compound' || interestType === 'reducing') {
    baseRateField.disabled = false;
  }
}

// ========== SEARCH FUNCTIONS ==========
function searchRateMenu() {
  console.log('Search Rate Menu clicked');
  // Backend integration point
}

function searchCurrency() {
  console.log('Search Currency clicked');
  // Backend integration point
}

function searchBaseRate() {
  console.log('Search Base Rate clicked');
  // Backend integration point
}

// ========== CRUD OPERATIONS ==========
function handleView() {
  const rateMenuId = document.getElementById('rateMenuId').value;
  if (!rateMenuId) {
    alert('Please enter a Rate Menu ID to view.');
    return;
  }
  
  disableEdit();
  // Backend integration point
  console.log('View clicked for Rate Menu ID:', rateMenuId);
}

function handleAdd() {
  clearForm();
  enableEdit();
  isEditMode = true;
  currentRecord = null;
  
  // Focus on first input
  document.getElementById('rateMenuId').focus();
}

function handleEdit() {
  const rateMenuId = document.getElementById('rateMenuId').value;
  if (!rateMenuId) {
    alert('Please select a rate menu to edit.');
    return;
  }
  
  enableEdit();
  isEditMode = true;
}

function handleDelete() {
  const rateMenuId = document.getElementById('rateMenuId').value;
  if (!rateMenuId) {
    alert('Please select a rate menu to delete.');
    return;
  }
  
  if (confirm('Are you sure you want to delete this interest rate menu?')) {
    // Backend integration point
    console.log('Delete clicked for Rate Menu ID:', rateMenuId);
  }
}

function handleSave() {
  if (!validateForm()) {
    return;
  }
  
  const formData = getFormData();
  
  if (isEditMode && currentRecord) {
    // Update existing record
    console.log('Update data:', formData);
  } else {
    // Create new record
    console.log('Save data:', formData);
  }
  
  alert('Record saved successfully.');
  
  // On successful save, disable edit
  disableEdit();
  isEditMode = false;
}

function handleCancel() {
  if (isEditMode) {
    if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
      clearForm();
      disableEdit();
      isEditMode = false;
      currentRecord = null;
    }
  } else {
    clearForm();
  }
}

// ========== FORM VALIDATION ==========
function validateForm() {
  const requiredFields = [
    { id: 'rateMenuId', label: 'Rate Menu ID' },
    { id: 'description', label: 'Description' },
    { id: 'currencyId', label: 'Currency ID' }
  ];
  
  for (const field of requiredFields) {
    const element = document.getElementById(field.id);
    if (!element.value.trim()) {
      alert(`${field.label} is required.`);
      element.focus();
      return false;
    }
  }
  
  // Validate numeric fields
  const lowerVariance = parseFloat(document.getElementById('lowerVariance').value) || 0;
  const upperVariance = parseFloat(document.getElementById('upperVariance').value) || 0;
  
  if (lowerVariance > upperVariance) {
    alert('Lower Variance cannot be greater than Upper Variance.');
    document.getElementById('lowerVariance').focus();
    return false;
  }
  
  return true;
}

// ========== FORM UTILITIES ==========
function getFormData() {
  return {
    rateMenuId: document.getElementById('rateMenuId').value,
    description: document.getElementById('description').value,
    interestType: document.getElementById('interestType').value,
    rateType: document.getElementById('rateType').value,
    currencyId: document.getElementById('currencyId').value,
    baseRateId: document.getElementById('baseRateId').value,
    lowerVariance: document.getElementById('lowerVariance').value,
    upperVariance: document.getElementById('upperVariance').value,
    termPeriod: document.getElementById('termPeriod').value,
    tierBased: document.getElementById('tierBased').checked
  };
}

function clearForm() {
  document.getElementById('interestRateForm').reset();
  
  // Clear readonly fields
  document.getElementById('createdBy').value = '';
  document.getElementById('modifiedBy').value = '';
  document.getElementById('supervisedBy').value = '';
  document.getElementById('createdOn').value = '';
  document.getElementById('modifiedOn').value = '';
  document.getElementById('supervisedOn').value = '';
}

function enableEdit() {
  const inputs = document.querySelectorAll('#interestRateForm input:not([readonly]), #interestRateForm select');
  inputs.forEach(input => {
    input.disabled = false;
  });
}

function disableEdit() {
  const inputs = document.querySelectorAll('#interestRateForm input:not([readonly]):not([type="checkbox"]), #interestRateForm select');
  inputs.forEach(input => {
    input.disabled = true;
  });
  
  // Also disable checkboxes
  const checkboxes = document.querySelectorAll('#interestRateForm input[type="checkbox"]');
  checkboxes.forEach(checkbox => {
    checkbox.disabled = true;
  });
}

// ========== EXPORT ==========
// Make functions globally available
window.toggleSubmenu = toggleSubmenu;
window.openModal = openModal;
window.closeModal = closeModal;
window.searchRateMenu = searchRateMenu;
window.searchCurrency = searchCurrency;
window.searchBaseRate = searchBaseRate;
window.handlePrevious = handlePrevious;
window.handleNext = handleNext;
window.handleView = handleView;
window.handleAdd = handleAdd;
window.handleEdit = handleEdit;
window.handleDelete = handleDelete;
window.handleSave = handleSave;
window.handleCancel = handleCancel;
