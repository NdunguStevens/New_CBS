// Charge Maintenance JavaScript

/*
document.addEventListener('DOMContentLoaded', function() {
  // Form elements
  const chargeForm = document.getElementById('charge-form');
  const chargeIDInput = document.getElementById('ChargeID');
  
  // Action buttons
  const viewBtn = document.querySelector('.action-btn:nth-child(1)');
  const addBtn = document.querySelector('.action-btn:nth-child(2)');
  const editBtn = document.querySelector('.action-btn:nth-child(3)');
  const deleteBtn = document.querySelector('.action-btn:nth-child(4)');
  const saveBtn = document.querySelector('.action-btn:nth-child(5)');
  const cancelBtn = document.querySelector('.action-btn:nth-child(6)');

  // State management
  let isEditMode = false;
  let currentCharge = null;

  // Initialize form
  function initForm() {
    setFormMode('view');
  }

  // Set form mode
  function setFormMode(mode) {
    const formElements = chargeForm.querySelectorAll('input:not([readonly]), select, .form-check-input');
    
    if (mode === 'view') {
      formElements.forEach(el => el.disabled = true);
      isEditMode = false;
    } else if (mode === 'edit' || mode === 'add') {
      formElements.forEach(el => el.disabled = false);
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
      chargeIDInput.focus();
      console.log('Add mode activated');
    });
  }

  // Edit button handler
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      if (chargeIDInput.value.trim()) {
        setFormMode('edit');
        console.log('Edit mode activated');
      } else {
        alert('Please select a charge to edit');
      }
    });
  }

  // Delete button handler
  if (deleteBtn) {
    deleteBtn.addEventListener('click', function() {
      if (chargeIDInput.value.trim()) {
        if (confirm('Are you sure you want to delete this charge?')) {
          clearForm();
          console.log('Charge deleted');
        }
      } else {
        alert('Please select a charge to delete');
      }
    });
  }

  // Save button handler
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      if (validateForm()) {
        const formData = collectFormData();
        console.log('Saving charge:', formData);
        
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
        alert('Charge saved successfully');
      }
    });
  }

  // Cancel button handler
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
          if (currentCharge) {
            loadCharge(currentCharge);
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
    const requiredFields = chargeForm.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
      if (!field.value.trim()) {
        field.classList.add('is-invalid');
        isValid = false;
      } else {
        field.classList.remove('is-invalid');
      }
    });

    if (!isValid) {
      alert('Please fill in all required fields');
    }

    return isValid;
  }

  // Collect form data
  function collectFormData() {
    const formData = new FormData(chargeForm);
    const data = {};
    
    for (const [key, value] of formData.entries()) {
      data[key] = value;
    }
    
    // Add checkbox values
    data.ChargeInLocalCurrency = document.getElementById('ChargeInLocalCurrency').checked;
    data.ScheduleBased = document.getElementById('ScheduleBased').checked;
    data.DeferIncome = document.getElementById('DeferIncome').checked;
    data.Taxable = document.getElementById('Taxable').checked;
    data.HolidayApplicable = document.getElementById('HolidayApplicable').checked;
    data.InsuranceCharge = document.getElementById('InsuranceCharge').checked;
    data.ApplyToNonCustomer = document.getElementById('ApplyToNonCustomer').checked;
    data.ChargeIncludeTax = document.getElementById('ChargeIncludeTax').checked;
    
    return data;
  }

  // Clear form
  function clearForm() {
    chargeForm.reset();
    document.getElementById('CreatedBy').value = '';
    document.getElementById('CreatedOn').value = '';
    document.getElementById('ModifiedBy').value = '';
    document.getElementById('ModifiedOn').value = '';
    document.getElementById('SupervisedBy').value = '';
    document.getElementById('SupervisedOn').value = '';
    currentCharge = null;
  }

  // Load charge data
  function loadCharge(data) {
    Object.keys(data).forEach(key => {
      const element = document.getElementById(key);
      if (element) {
        if (element.type === 'checkbox') {
          element.checked = data[key];
        } else {
          element.value = data[key];
        }
      }
    });
    currentCharge = data;
  }

  // Search button handlers
  const searchButtons = document.querySelectorAll('.btn-outline-primary');
  searchButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      console.log('Search clicked for:', this.previousElementSibling.id);
      // Implement search/lookup functionality here
    });
  });

  // Grid action buttons
  const gridButtons = document.querySelectorAll('.button-group .btn');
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

  // Navigation toggle handlers
  const navToggles = document.querySelectorAll('.cm-nav-toggle');
  navToggles.forEach(toggle => {
    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      const section = this.closest('.cm-nav-section');
      const items = section.querySelector('.cm-nav-items');
      const icon = this.querySelector('.bi');
      
      items.classList.toggle('is-collapsed');
      icon.classList.toggle('bi-chevron-down');
      icon.classList.toggle('bi-chevron-right');
    });
  });

  // Initialize
  initForm();

  // Sample data for testing
  const sampleCharge = {
    ChargeID: 'CBC',
    Description: 'Cheque Book Price',
    CurrencyID: 'ETB',
    BIRR: '',
    ProductTypes: 'Savings Bank, Overdraft...',
    ChargingMethod: 'Block Transaction if not h',
    ChargeType: 'Event Charge',
    ChargeOn: 'Cheque Book Charges at a',
    Rounding: 'Nearest 0.01',
    ApplyCharge: 'Immediately',
    CalculationMethod: 'Formula',
    ShareIncome: 'None',
    TaxID: 'VAT Payable',
    ChargeRecoveryMode: '--Select--',
    Taxable: true,
    CreatedBy: 'MY1201020869',
    CreatedOn: '24/Jun/2023',
    ModifiedBy: 'TW1201020861',
    ModifiedOn: '14/Apr/2025'
  };

  console.log('Charge Maintenance form initialized');
});
*/
