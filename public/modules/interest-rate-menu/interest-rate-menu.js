// Interest Rate Menu JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Form elements
  const rateMenuForm = document.querySelector('.form-content');
  const rateMenuIDInput = document.getElementById('RateMenuID');
  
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
  let currentRateMenu = null;

  // Initialize form
  function initForm() {
    setFormMode('view');
  }

  // Set form mode
  function setFormMode(mode) {
    const formInputs = rateMenuForm.querySelectorAll('input:not([readonly]), select, textarea');
    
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
      rateMenuIDInput.focus();
      console.log('Add mode activated');
    });
  }

  // Edit button handler
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      if (rateMenuIDInput.value.trim()) {
        setFormMode('edit');
        console.log('Edit mode activated');
      } else {
        alert('Please select a rate menu to edit');
      }
    });
  }

  // Delete button handler
  if (deleteBtn) {
    deleteBtn.addEventListener('click', function() {
      if (rateMenuIDInput.value.trim()) {
        if (confirm('Are you sure you want to delete this rate menu?')) {
          clearForm();
          console.log('Rate menu deleted');
        }
      } else {
        alert('Please select a rate menu to delete');
      }
    });
  }

  // Save button handler
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      if (validateForm()) {
        const formData = collectFormData();
        console.log('Saving rate menu:', formData);
        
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
        alert('Rate menu saved successfully');
      }
    });
  }

  // Cancel button handler
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
          if (currentRateMenu) {
            loadRateMenu(currentRateMenu);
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
    const rateMenuID = rateMenuIDInput.value.trim();
    const description = document.getElementById('Description').value.trim();
    
    if (!rateMenuID) {
      alert('Please enter a Rate Menu ID');
      rateMenuIDInput.focus();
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
      RateMenuID: document.getElementById('RateMenuID').value,
      Description: document.getElementById('Description').value,
      InterestType: document.getElementById('InterestType').value,
      RateType: document.getElementById('RateType').value,
      CurrencyID: document.getElementById('CurrencyID').value,
      BaseRateID: document.getElementById('BaseRateID').value,
      LowerVariance: document.getElementById('LowerVariance').value,
      UpperVariance: document.getElementById('UpperVariance').value,
      TermPeriod: document.getElementById('TermPeriod').value
    };
  }

  // Clear form
  function clearForm() {
    document.getElementById('RateMenuID').value = '';
    document.getElementById('Description').value = '';
    document.getElementById('InterestType').selectedIndex = 0;
    document.getElementById('RateType').selectedIndex = 0;
    document.getElementById('CurrencyID').value = '';
    document.getElementById('BaseRateID').value = '';
    document.getElementById('LowerVariance').value = '';
    document.getElementById('UpperVariance').value = '';
    document.getElementById('TermPeriod').selectedIndex = 0;
    
    document.getElementById('CreatedBy').value = '';
    document.getElementById('CreatedOn').value = '';
    document.getElementById('ModifiedBy').value = '';
    document.getElementById('ModifiedOn').value = '';
    document.getElementById('SupervisedBy').value = '';
    document.getElementById('SupervisedOn').value = '';
    
    currentRateMenu = null;
  }

  // Load rate menu data
  function loadRateMenu(data) {
    document.getElementById('RateMenuID').value = data.RateMenuID || '';
    document.getElementById('Description').value = data.Description || '';
    document.getElementById('InterestType').value = data.InterestType || '';
    document.getElementById('RateType').value = data.RateType || '';
    document.getElementById('CurrencyID').value = data.CurrencyID || '';
    document.getElementById('BaseRateID').value = data.BaseRateID || '';
    document.getElementById('LowerVariance').value = data.LowerVariance || '';
    document.getElementById('UpperVariance').value = data.UpperVariance || '';
    document.getElementById('TermPeriod').value = data.TermPeriod || '';
    
    document.getElementById('CreatedBy').value = data.CreatedBy || '';
    document.getElementById('CreatedOn').value = data.CreatedOn || '';
    document.getElementById('ModifiedBy').value = data.ModifiedBy || '';
    document.getElementById('ModifiedOn').value = data.ModifiedOn || '';
    document.getElementById('SupervisedBy').value = data.SupervisedBy || '';
    document.getElementById('SupervisedOn').value = data.SupervisedOn || '';
    
    currentRateMenu = data;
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

  console.log('Interest Rate Menu form initialized');
});
