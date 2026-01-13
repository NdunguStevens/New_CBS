// Exemption Settings JavaScript

// ========== SIDEBAR TOGGLE ==========
function toggleSubmenu(button) {
  const icon = button.querySelector('i');
  const submenu = button.nextElementSibling;
  
  button.classList.toggle('collapsed');
  submenu.classList.toggle('collapsed');
}

document.addEventListener('DOMContentLoaded', function() {
  console.log('Exemption Settings form loaded');
  
  // Initialize form state
  initializeForm();
  
  // Add event listeners
  setupEventListeners();
});

function initializeForm() {
  // Set default values
  console.log('Initializing Exemption Settings form...');
  
  // Set default values
  const balanceType = document.getElementById('BalanceType');
  if (balanceType) {
    balanceType.value = 'Average Bal';
  }
  
  const balancePeriod = document.getElementById('BalancePeriod');
  if (balancePeriod) {
    balancePeriod.value = 'Monthly';
  }
  
  const transactionPeriod = document.getElementById('TransactionPeriod');
  if (transactionPeriod) {
    transactionPeriod.value = 'Monthly';
  }
  
  // Disable fields initially based on checkbox state
  updateFieldStates();
}

function setupEventListeners() {
  // Exempted checkbox
  const exemptedCheckbox = document.getElementById('Exempted');
  if (exemptedCheckbox) {
    exemptedCheckbox.addEventListener('change', updateFieldStates);
  }
  
  // Free Transaction checkbox
  const freeTransactionCheckbox = document.getElementById('FreeTransaction');
  if (freeTransactionCheckbox) {
    freeTransactionCheckbox.addEventListener('change', updateFieldStates);
  }
  
  // Action buttons
  setupActionButtons();
}

function setupActionButtons() {
  // View button
  const viewBtn = document.querySelector('.action-btn-view');
  if (viewBtn) {
    viewBtn.addEventListener('click', handleView);
  }
  
  // Add button
  const addBtn = document.querySelector('.action-btn-add');
  if (addBtn) {
    addBtn.addEventListener('click', handleAdd);
  }
  
  // Edit button
  const editBtn = document.querySelector('.action-btn-edit');
  if (editBtn) {
    editBtn.addEventListener('click', handleEdit);
  }
  
  // Delete button
  const deleteBtn = document.querySelector('.action-btn-delete');
  if (deleteBtn) {
    deleteBtn.addEventListener('click', handleDelete);
  }
  
  // Save button
  const saveBtn = document.querySelector('.action-btn-save');
  if (saveBtn) {
    saveBtn.addEventListener('click', handleSave);
  }
  
  // Cancel button
  const cancelBtn = document.querySelector('.action-btn-cancel');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', handleCancel);
  }
}

function updateFieldStates() {
  // Update Exempted fields
  const exempted = document.getElementById('Exempted').checked;
  document.getElementById('BalanceType').disabled = !exempted;
  document.getElementById('BalancePeriod').disabled = !exempted;
  document.getElementById('FixedAmount').disabled = !exempted;
  
  // Update Free Transaction fields
  const freeTransaction = document.getElementById('FreeTransaction').checked;
  document.getElementById('TransactionType').disabled = !freeTransaction;
  document.getElementById('TransactionPeriod').disabled = !freeTransaction;
  document.getElementById('TransactionValue').disabled = !freeTransaction;
}

function handleView() {
  console.log('View clicked');
  // Set form to read-only mode
  setFormReadOnly(true);
}

function handleAdd() {
  console.log('Add clicked');
  clearFormFields();
  setFormReadOnly(false);
}

function handleEdit() {
  console.log('Edit clicked');
  setFormReadOnly(false);
}

function handleDelete() {
  console.log('Delete clicked');
  if (confirm('Are you sure you want to delete this exemption setting?')) {
    clearFormFields();
  }
}

function handleSave() {
  console.log('Save clicked');
  
  // Validate form
  if (!validateForm()) {
    return;
  }
  
  // Save logic here
  alert('Exemption settings saved successfully!');
}

function handleCancel() {
  console.log('Cancel clicked');
  if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
    clearFormFields();
  }
}

function validateForm() {
  const effectiveDate = document.getElementById('EffectiveDate').value;
  
  if (!effectiveDate) {
    alert('Please select an Effective Date');
    return false;
  }
  
  const exempted = document.getElementById('Exempted').checked;
  const freeTransaction = document.getElementById('FreeTransaction').checked;
  
  if (!exempted && !freeTransaction) {
    alert('Please select at least one exemption type (Exempted or Free Transaction)');
    return false;
  }
  
  return true;
}

function setFormReadOnly(readOnly) {
  const form = document.getElementById('exemption-settings-form');
  const inputs = form.querySelectorAll('input:not([readonly]), select');
  
  inputs.forEach(input => {
    input.disabled = readOnly;
  });
}

function clearFormFields() {
  const form = document.getElementById('exemption-settings-form');
  if (form) {
    form.reset();
    
    // Reset to default values
    document.getElementById('BalanceType').value = 'Average Bal';
    document.getElementById('BalancePeriod').value = 'Monthly';
    document.getElementById('TransactionPeriod').value = 'Monthly';
    
    updateFieldStates();
  }
}
