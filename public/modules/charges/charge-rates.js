// Charge Rates JavaScript

document.addEventListener('DOMContentLoaded', function() {
  console.log('Charge Rates form loaded');
  
  // Initialize form state
  initializeForm();
  
  // Add event listeners
  setupEventListeners();
});

function initializeForm() {
  // Set default values or load data from API
  console.log('Initializing Charge Rates form...');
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

function clearFormFields() {
  document.getElementById('charge-rates-form').reset();
}
