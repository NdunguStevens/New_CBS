// Charge GL Interface JavaScript

// ========== SIDEBAR TOGGLE ==========
function toggleSubmenu(button) {
  const icon = button.querySelector('i');
  const submenu = button.nextElementSibling;
  
  button.classList.toggle('collapsed');
  submenu.classList.toggle('collapsed');
}

document.addEventListener('DOMContentLoaded', function() {
  console.log('Charge GL Interface form loaded');
  
  // Initialize form state
  initializeForm();
  
  // Add event listeners
  setupEventListeners();
});

function initializeForm() {
  // Set default values or load data from API
  console.log('Initializing Charge GL Interface form...');
  
  // Set default Account Type to Customer
  const accountType = document.getElementById('accountType');
  if (accountType) {
    accountType.value = 'customer';
  }
  
  // Set current date
  const today = new Date().toISOString().split('T')[0];
  const effectiveDate = document.getElementById('effectiveDate');
  if (effectiveDate) {
    effectiveDate.value = today;
  }
}

function setupEventListeners() {
  // New button
  const newBtn = document.querySelector('.form-actions .btn:nth-child(1)');
  if (newBtn) {
    newBtn.addEventListener('click', handleNew);
  }
  
  // Alter button
  const alterBtn = document.querySelector('.form-actions .btn:nth-child(2)');
  if (alterBtn) {
    alterBtn.addEventListener('click', handleAlter);
  }
  
  // Remove button
  const removeBtn = document.querySelector('.form-actions .btn:nth-child(3)');
  if (removeBtn) {
    removeBtn.addEventListener('click', handleRemove);
  }
  
  // Update button
  const updateBtn = document.querySelector('.form-actions .btn:nth-child(4)');
  if (updateBtn) {
    updateBtn.addEventListener('click', handleUpdate);
  }
  
  // Clear button
  const clearBtn = document.querySelector('.form-actions .btn:nth-child(5)');
  if (clearBtn) {
    clearBtn.addEventListener('click', handleClear);
  }
  
  // Change Cash GL When Reversed checkbox
  const changeCashGL = document.getElementById('ChangeCashGLWhenReversed');
  if (changeCashGL) {
    changeCashGL.addEventListener('change', handleChangeCashGLToggle);
  }
}

function handleNew() {
  console.log('New record');
  clearFormFields();
}

function handleAlter() {
  console.log('Alter record');
}

function handleRemove() {
  console.log('Remove record');
  if (confirm('Are you sure you want to remove this record?')) {
    // Remove logic here
  }
}

function handleUpdate() {
  console.log('Update record');
}

function handleClear() {
  console.log('Clear form');
  clearFormFields();
}

function handleChangeCashGLToggle() {
  const isChecked = document.getElementById('ChangeCashGLWhenReversed').checked;
  const reversalGL = document.getElementById('ReversalGLAccount');
  const reversalNarration = document.getElementById('ReversalNarration');
  
  if (reversalGL) {
    reversalGL.disabled = !isChecked;
  }
  if (reversalNarration) {
    reversalNarration.disabled = !isChecked;
  }
}

function clearFormFields() {
  const form = document.getElementById('charge-gl-interface-form');
  if (form) {
    form.reset();
    // Reset to default Account Type
    const accountType = document.getElementById('AccountType');
    if (accountType) {
      accountType.value = 'Customer';
    }
  }
}
