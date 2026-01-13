// Interest Calculation Rule JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Form elements
  const calcForm = document.querySelector('.form-content');
  const calcIDInput = document.getElementById('InterestCalculationID');
  
  // Action buttons
  const actionButtons = document.querySelectorAll('.btn-action');
  const viewBtn = actionButtons[0];
  const addBtn = actionButtons[1];
  const editBtn = actionButtons[2];
  const deleteBtn = actionButtons[3];
  const saveBtn = actionButtons[4];
  const cancelBtn = actionButtons[5];

  // Navigation arrows
  const prevBtn = document.querySelector('.nav-arrow-btn.prev');
  const nextBtn = document.querySelector('.nav-arrow-btn.next');

  // State management
  let isEditMode = false;
  let currentCalcRule = null;

  // Initialize form
  function initForm() {
    setFormMode('view');
  }

  // Set form mode
  function setFormMode(mode) {
    const formInputs = calcForm.querySelectorAll('input:not([readonly]), select, textarea');
    
    if (mode === 'view') {
      formInputs.forEach(el => el.disabled = true);
      isEditMode = false;
    } else if (mode === 'edit' || mode === 'add') {
      formInputs.forEach(el => el.disabled = false);
      isEditMode = true;
    }
  }

  // View button handler
  if (viewBtn) {
    viewBtn.addEventListener('click', function() {
      setFormMode('view');
      console.log('View mode activated');
    });
  }

  // Add button handler
  if (addBtn) {
    addBtn.addEventListener('click', function() {
      clearForm();
      setFormMode('add');
      calcIDInput.focus();
      console.log('Add mode activated');
    });
  }

  // Edit button handler
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      if (calcIDInput.value.trim()) {
        setFormMode('edit');
        console.log('Edit mode activated');
      } else {
        alert('Please select a calculation rule to edit');
      }
    });
  }

  // Delete button handler
  if (deleteBtn) {
    deleteBtn.addEventListener('click', function() {
      if (calcIDInput.value.trim()) {
        if (confirm('Are you sure you want to delete this calculation rule?')) {
          clearForm();
          console.log('Calculation rule deleted');
        }
      } else {
        alert('Please select a calculation rule to delete');
      }
    });
  }

  // Save button handler
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      if (validateForm()) {
        const formData = collectFormData();
        console.log('Saving calculation rule:', formData);
        
        // Update audit fields
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-GB');
        
        if (!document.getElementById('CreatedOn').value) {
          document.getElementById('CreatedBy').value = 'ADMIN';
          document.getElementById('CreatedOn').value = dateStr;
        }
        
        document.getElementById('ModifiedBy').value = 'ADMIN';
        document.getElementById('ModifiedOn').value = dateStr;
        
        setFormMode('view');
        alert('Calculation rule saved successfully');
      }
    });
  }

  // Cancel button handler
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
          if (currentCalcRule) {
            loadCalcRule(currentCalcRule);
          } else {
            clearForm();
          }
          setFormMode('view');
        }
      }
    });
  }

  // Form validation
  function validateForm() {
    const calcID = calcIDInput.value.trim();
    const description = document.getElementById('Description').value.trim();
    
    if (!calcID) {
      alert('Please enter an Interest Calculation ID');
      calcIDInput.focus();
      return false;
    }
    
    if (!description) {
      alert('Please enter a Description');
      document.getElementById('Description').focus();
      return false;
    }
    
    return true;
  }

  // Collect form data
  function collectFormData() {
    return {
      InterestCalculationID: document.getElementById('InterestCalculationID').value,
      Description: document.getElementById('Description').value,
      ProductTypes: document.getElementById('ProductTypes').value,
      InterestType: document.getElementById('InterestType').value,
      Basis: document.getElementById('Basis').value,
      BalanceType: document.getElementById('BalanceType').value,
      InterestPeriod: document.getElementById('InterestPeriod').value,
      DayCountBasis: document.getElementById('DayCountBasis').value
    };
  }

  // Clear form
  function clearForm() {
    document.getElementById('InterestCalculationID').value = '';
    document.getElementById('Description').value = '';
    document.getElementById('ProductTypes').selectedIndex = 0;
    document.getElementById('InterestType').selectedIndex = 0;
    document.getElementById('Basis').selectedIndex = 0;
    document.getElementById('BalanceType').selectedIndex = 0;
    document.getElementById('InterestPeriod').selectedIndex = 0;
    document.getElementById('DayCountBasis').selectedIndex = 0;
    
    document.getElementById('CreatedBy').value = '';
    document.getElementById('CreatedOn').value = '';
    document.getElementById('ModifiedBy').value = '';
    document.getElementById('ModifiedOn').value = '';
    document.getElementById('SupervisedBy').value = '';
    document.getElementById('SupervisedOn').value = '';
    
    currentCalcRule = null;
  }

  // Load calculation rule data
  function loadCalcRule(data) {
    document.getElementById('InterestCalculationID').value = data.InterestCalculationID || '';
    document.getElementById('Description').value = data.Description || '';
    document.getElementById('ProductTypes').value = data.ProductTypes || '';
    document.getElementById('InterestType').value = data.InterestType || '';
    document.getElementById('Basis').value = data.Basis || '';
    document.getElementById('BalanceType').value = data.BalanceType || '';
    document.getElementById('InterestPeriod').value = data.InterestPeriod || '';
    document.getElementById('DayCountBasis').value = data.DayCountBasis || '';
    
    document.getElementById('CreatedBy').value = data.CreatedBy || '';
    document.getElementById('CreatedOn').value = data.CreatedOn || '';
    document.getElementById('ModifiedBy').value = data.ModifiedBy || '';
    document.getElementById('ModifiedOn').value = data.ModifiedOn || '';
    document.getElementById('SupervisedBy').value = data.SupervisedBy || '';
    document.getElementById('SupervisedOn').value = data.SupervisedOn || '';
    
    currentCalcRule = data;
  }

  // Search button handlers
  const searchButtons = document.querySelectorAll('.btn-lookup');
  searchButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      console.log('Search clicked');
      // Implement search/lookup functionality here
    });
  });

  // Navigation arrows
  if (prevBtn) {
    prevBtn.addEventListener('click', function() {
      console.log('Previous record');
      // Navigate to previous record
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function() {
      console.log('Next record');
      // Navigate to next record
    });
  }

  // Initialize
  initForm();

  console.log('Interest Calculation Rule form initialized');
});
