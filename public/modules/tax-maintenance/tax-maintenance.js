// Tax Maintenance JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Form elements
  const taxForm = document.querySelector('.form-content');
  const taxIDInput = document.getElementById('TaxID');
  
  // Action buttons
  const viewBtn = document.querySelector('.action-btn:nth-child(1)');
  const addBtn = document.querySelector('.action-btn:nth-child(2)');
  const editBtn = document.querySelector('.action-btn:nth-child(3)');
  const deleteBtn = document.querySelector('.action-btn:nth-child(4)');
  const saveBtn = document.querySelector('.action-btn:nth-child(5)');
  const cancelBtn = document.querySelector('.action-btn:nth-child(6)');

  // Navigation arrows
  const prevBtn = document.querySelector('.nav-arrow-btn.prev');
  const nextBtn = document.querySelector('.nav-arrow-btn.next');

  // State management
  let isEditMode = false;
  let currentTax = null;

  // Initialize form
  function initForm() {
    setFormMode('view');
  }

  // Set form mode
  function setFormMode(mode) {
    const formInputs = taxForm.querySelectorAll('input:not([readonly]), select, textarea');
    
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
      taxIDInput.focus();
      console.log('Add mode activated');
    });
  }

  // Edit button handler
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      if (taxIDInput.value.trim()) {
        setFormMode('edit');
        console.log('Edit mode activated');
      } else {
        alert('Please select a tax to edit');
      }
    });
  }

  // Delete button handler
  if (deleteBtn) {
    deleteBtn.addEventListener('click', function() {
      if (taxIDInput.value.trim()) {
        if (confirm('Are you sure you want to delete this tax?')) {
          clearForm();
          console.log('Tax deleted');
        }
      } else {
        alert('Please select a tax to delete');
      }
    });
  }

  // Save button handler
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      if (validateForm()) {
        const formData = collectFormData();
        console.log('Saving tax:', formData);
        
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
        alert('Tax saved successfully');
      }
    });
  }

  // Cancel button handler
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
          if (currentTax) {
            loadTax(currentTax);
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
    const taxID = taxIDInput.value.trim();
    const description = document.getElementById('Description').value.trim();
    
    if (!taxID) {
      alert('Please enter a Tax ID');
      taxIDInput.focus();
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
      TaxID: document.getElementById('TaxID').value,
      Description: document.getElementById('Description').value,
      TaxType: document.getElementById('TaxType').value,
      CalculationMethod: document.getElementById('CalculationMethod').value,
      CessID: document.getElementById('CessID').value,
      RoundingCode: document.getElementById('RoundingCode').value,
      PayableGLID: document.getElementById('PayableGLID').value,
      PaidGLID: document.getElementById('PaidGLID').value,
      ReceivableGLID: document.getElementById('ReceivableGLID').value,
      PayableFrequency: document.getElementById('PayableFrequency').value,
      Remarks: document.getElementById('Remarks').value
    };
  }

  // Clear form
  function clearForm() {
    document.getElementById('TaxID').value = '';
    document.getElementById('Description').value = '';
    document.getElementById('TaxType').selectedIndex = 0;
    document.getElementById('CalculationMethod').selectedIndex = 0;
    document.getElementById('CessID').value = '';
    document.getElementById('RoundingCode').selectedIndex = 0;
    document.getElementById('PayableGLID').value = '';
    document.getElementById('PaidGLID').value = '';
    document.getElementById('ReceivableGLID').value = '';
    document.getElementById('PayableFrequency').selectedIndex = 0;
    document.getElementById('Remarks').value = '';
    
    document.getElementById('CreatedBy').value = '';
    document.getElementById('CreatedOn').value = '';
    document.getElementById('ModifiedBy').value = '';
    document.getElementById('ModifiedOn').value = '';
    document.getElementById('SupervisedBy').value = '';
    document.getElementById('SupervisedOn').value = '';
    
    currentTax = null;
  }

  // Load tax data
  function loadTax(data) {
    document.getElementById('TaxID').value = data.TaxID || '';
    document.getElementById('Description').value = data.Description || '';
    document.getElementById('TaxType').value = data.TaxType || '';
    document.getElementById('CalculationMethod').value = data.CalculationMethod || '';
    document.getElementById('CessID').value = data.CessID || '';
    document.getElementById('RoundingCode').value = data.RoundingCode || '';
    document.getElementById('PayableGLID').value = data.PayableGLID || '';
    document.getElementById('PaidGLID').value = data.PaidGLID || '';
    document.getElementById('ReceivableGLID').value = data.ReceivableGLID || '';
    document.getElementById('PayableFrequency').value = data.PayableFrequency || '';
    document.getElementById('Remarks').value = data.Remarks || '';
    
    document.getElementById('CreatedBy').value = data.CreatedBy || '';
    document.getElementById('CreatedOn').value = data.CreatedOn || '';
    document.getElementById('ModifiedBy').value = data.ModifiedBy || '';
    document.getElementById('ModifiedOn').value = data.ModifiedOn || '';
    document.getElementById('SupervisedBy').value = data.SupervisedBy || '';
    document.getElementById('SupervisedOn').value = data.SupervisedOn || '';
    
    currentTax = data;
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

  console.log('Tax Maintenance form initialized');
});
