// Base Rates JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Form elements
  const baseRateForm = document.querySelector('.form-content');
  const baseRateIDInput = document.getElementById('BaseRateID');
  
  // Action buttons
  const viewBtn = document.querySelector('.action-btn:nth-child(1)');
  const addBtn = document.querySelector('.action-btn:nth-child(2)');
  const editBtn = document.querySelector('.action-btn:nth-child(3)');
  const deleteBtn = document.querySelector('.action-btn:nth-child(4)');
  const saveBtn = document.querySelector('.action-btn:nth-child(5)');
  const cancelBtn = document.querySelector('.action-btn:nth-child(6)');

  // Grid buttons
  const gridButtons = document.querySelectorAll('.btn-grid');
  
  // Navigation arrows
  const prevBtn = document.querySelector('.nav-arrow-btn.prev');
  const nextBtn = document.querySelector('.nav-arrow-btn.next');

  // State management
  let isEditMode = false;
  let currentBaseRate = null;

  // Initialize form
  function initForm() {
    setFormMode('view');
  }

  // Set form mode
  function setFormMode(mode) {
    const formInputs = baseRateForm.querySelectorAll('input:not([readonly]), select');
    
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
      baseRateIDInput.focus();
      console.log('Add mode activated');
    });
  }

  // Edit button handler
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      if (baseRateIDInput.value.trim()) {
        setFormMode('edit');
        console.log('Edit mode activated');
      } else {
        alert('Please select a base rate to edit');
      }
    });
  }

  // Delete button handler
  if (deleteBtn) {
    deleteBtn.addEventListener('click', function() {
      if (baseRateIDInput.value.trim()) {
        if (confirm('Are you sure you want to delete this base rate?')) {
          clearForm();
          console.log('Base rate deleted');
        }
      } else {
        alert('Please select a base rate to delete');
      }
    });
  }

  // Save button handler
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      if (validateForm()) {
        const formData = collectFormData();
        console.log('Saving base rate:', formData);
        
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
        alert('Base rate saved successfully');
      }
    });
  }

  // Cancel button handler
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
          if (currentBaseRate) {
            loadBaseRate(currentBaseRate);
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
    const baseRateID = baseRateIDInput.value.trim();
    const currencyID = document.getElementById('CurrencyID').value.trim();
    
    if (!baseRateID) {
      alert('Please enter a Base Rate ID');
      baseRateIDInput.focus();
      return false;
    }
    
    if (!currencyID) {
      alert('Please enter a Currency ID');
      document.getElementById('CurrencyID').focus();
      return false;
    }
    
    return true;
  }

  // Collect form data
  function collectFormData() {
    return {
      BaseRateID: document.getElementById('BaseRateID').value,
      CurrencyID: document.getElementById('CurrencyID').value,
      BaseRateType: document.getElementById('BaseRateType').value,
      EffectiveDate: document.getElementById('EffectiveDate').value,
      BaseRate: document.getElementById('BaseRate').value
    };
  }

  // Clear form
  function clearForm() {
    document.getElementById('BaseRateID').value = '';
    document.getElementById('CurrencyID').value = '';
    document.getElementById('BaseRateType').selectedIndex = 0;
    document.getElementById('EffectiveDate').selectedIndex = 0;
    document.getElementById('BaseRate').value = '';
    
    document.getElementById('CreatedBy').value = '';
    document.getElementById('CreatedOn').value = '';
    document.getElementById('ModifiedBy').value = '';
    document.getElementById('ModifiedOn').value = '';
    document.getElementById('SupervisedBy').value = '';
    document.getElementById('SupervisedOn').value = '';
    
    currentBaseRate = null;
  }

  // Load base rate data
  function loadBaseRate(data) {
    document.getElementById('BaseRateID').value = data.BaseRateID || '';
    document.getElementById('CurrencyID').value = data.CurrencyID || '';
    document.getElementById('BaseRateType').value = data.BaseRateType || '';
    document.getElementById('EffectiveDate').value = data.EffectiveDate || '';
    document.getElementById('BaseRate').value = data.BaseRate || '';
    
    document.getElementById('CreatedBy').value = data.CreatedBy || '';
    document.getElementById('CreatedOn').value = data.CreatedOn || '';
    document.getElementById('ModifiedBy').value = data.ModifiedBy || '';
    document.getElementById('ModifiedOn').value = data.ModifiedOn || '';
    document.getElementById('SupervisedBy').value = data.SupervisedBy || '';
    document.getElementById('SupervisedOn').value = data.SupervisedOn || '';
    
    currentBaseRate = data;
  }

  // Search button handlers
  const searchButtons = document.querySelectorAll('.btn-lookup');
  searchButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      console.log('Search clicked');
      // Implement search/lookup functionality here
    });
  });

  // Grid button handlers
  gridButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      const action = this.textContent.trim();
      console.log('Grid action:', action);
      
      switch(action) {
        case 'New':
          // Add new row to grid
          break;
        case 'Alter':
          // Edit selected row
          break;
        case 'Remove':
          // Remove selected row
          break;
        case 'Update':
          // Update selected row
          break;
        case 'Clear':
          // Clear grid selection
          break;
      }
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

  console.log('Base Rates form initialized');
});
