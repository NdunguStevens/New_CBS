// Cess On Tax JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Form elements
  const cessForm = document.querySelector('.form-content');
  const cessIDInput = document.getElementById('CessID');
  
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
  let currentCess = null;

  // Initialize form
  function initForm() {
    setFormMode('view');
  }

  // Set form mode
  function setFormMode(mode) {
    const formInputs = cessForm.querySelectorAll('input:not([readonly]), select, textarea');
    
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
      cessIDInput.focus();
      console.log('Add mode activated');
    });
  }

  // Edit button handler
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      if (cessIDInput.value.trim()) {
        setFormMode('edit');
        console.log('Edit mode activated');
      } else {
        alert('Please select a cess to edit');
      }
    });
  }

  // Delete button handler
  if (deleteBtn) {
    deleteBtn.addEventListener('click', function() {
      if (cessIDInput.value.trim()) {
        if (confirm('Are you sure you want to delete this cess?')) {
          clearForm();
          console.log('Cess deleted');
        }
      } else {
        alert('Please select a cess to delete');
      }
    });
  }

  // Save button handler
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      if (validateForm()) {
        const formData = collectFormData();
        console.log('Saving cess:', formData);
        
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
        alert('Cess saved successfully');
      }
    });
  }

  // Cancel button handler
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
          if (currentCess) {
            loadCess(currentCess);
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
    const cessID = cessIDInput.value.trim();
    const description = document.getElementById('Description').value.trim();
    
    if (!cessID) {
      alert('Please enter a Cess ID');
      cessIDInput.focus();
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
      CessID: document.getElementById('CessID').value,
      Description: document.getElementById('Description').value,
      Rounding: document.getElementById('Rounding').value,
      PayableGLID: document.getElementById('PayableGLID').value,
      PaidGLID: document.getElementById('PaidGLID').value,
      ReceivableGLID: document.getElementById('ReceivableGLID').value,
      AmountPercentage: document.getElementById('AmountPercentage').value,
      Cess: document.getElementById('Cess').value,
      MinimumCess: document.getElementById('MinimumCess').value,
      MaximumCess: document.getElementById('MaximumCess').value,
      Remarks: document.getElementById('Remarks').value
    };
  }

  // Clear form
  function clearForm() {
    document.getElementById('CessID').value = '';
    document.getElementById('Description').value = '';
    document.getElementById('Rounding').selectedIndex = 0;
    document.getElementById('PayableGLID').value = '';
    document.getElementById('PaidGLID').value = '';
    document.getElementById('ReceivableGLID').value = '';
    document.getElementById('AmountPercentage').selectedIndex = 0;
    document.getElementById('Cess').value = '';
    document.getElementById('MinimumCess').value = '';
    document.getElementById('MaximumCess').value = '';
    document.getElementById('Remarks').value = '';
    
    document.getElementById('CreatedBy').value = '';
    document.getElementById('CreatedOn').value = '';
    document.getElementById('ModifiedBy').value = '';
    document.getElementById('ModifiedOn').value = '';
    document.getElementById('SupervisedBy').value = '';
    document.getElementById('SupervisedOn').value = '';
    
    currentCess = null;
  }

  // Load cess data
  function loadCess(data) {
    document.getElementById('CessID').value = data.CessID || '';
    document.getElementById('Description').value = data.Description || '';
    document.getElementById('Rounding').value = data.Rounding || '';
    document.getElementById('PayableGLID').value = data.PayableGLID || '';
    document.getElementById('PaidGLID').value = data.PaidGLID || '';
    document.getElementById('ReceivableGLID').value = data.ReceivableGLID || '';
    document.getElementById('AmountPercentage').value = data.AmountPercentage || '';
    document.getElementById('Cess').value = data.Cess || '';
    document.getElementById('MinimumCess').value = data.MinimumCess || '';
    document.getElementById('MaximumCess').value = data.MaximumCess || '';
    document.getElementById('Remarks').value = data.Remarks || '';
    
    document.getElementById('CreatedBy').value = data.CreatedBy || '';
    document.getElementById('CreatedOn').value = data.CreatedOn || '';
    document.getElementById('ModifiedBy').value = data.ModifiedBy || '';
    document.getElementById('ModifiedOn').value = data.ModifiedOn || '';
    document.getElementById('SupervisedBy').value = data.SupervisedBy || '';
    document.getElementById('SupervisedOn').value = data.SupervisedOn || '';
    
    currentCess = data;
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

  console.log('Cess On Tax form initialized');
});
