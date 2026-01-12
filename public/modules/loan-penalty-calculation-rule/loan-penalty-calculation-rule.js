// Loan Penalty Calculation Rule JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Form elements
  const penaltyForm = document.querySelector('.form-content');
  const penaltyCodeInput = document.getElementById('PenaltyCode');
  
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
  let currentPenalty = null;

  // Initialize form
  function initForm() {
    setFormMode('view');
  }

  // Set form mode
  function setFormMode(mode) {
    const formInputs = penaltyForm.querySelectorAll('input:not([readonly]), select, textarea');
    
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
      penaltyCodeInput.focus();
      console.log('Add mode activated');
    });
  }

  // Edit button handler
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      if (penaltyCodeInput.value.trim()) {
        setFormMode('edit');
        console.log('Edit mode activated');
      } else {
        alert('Please select a penalty to edit');
      }
    });
  }

  // Delete button handler
  if (deleteBtn) {
    deleteBtn.addEventListener('click', function() {
      if (penaltyCodeInput.value.trim()) {
        if (confirm('Are you sure you want to delete this penalty?')) {
          clearForm();
          console.log('Penalty deleted');
        }
      } else {
        alert('Please select a penalty to delete');
      }
    });
  }

  // Save button handler
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      if (validateForm()) {
        const formData = collectFormData();
        console.log('Saving penalty:', formData);
        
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
        alert('Penalty saved successfully');
      }
    });
  }

  // Cancel button handler
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
          if (currentPenalty) {
            loadPenalty(currentPenalty);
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
    const penaltyCode = penaltyCodeInput.value.trim();
    const description = document.getElementById('Description').value.trim();
    
    if (!penaltyCode) {
      alert('Please enter a Penalty Code');
      penaltyCodeInput.focus();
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
      PenaltyCode: document.getElementById('PenaltyCode').value,
      Description: document.getElementById('Description').value,
      CurrencyID: document.getElementById('CurrencyID').value,
      LoanType: document.getElementById('LoanType').value,
      PenaltyType: document.getElementById('PenaltyType').value,
      CalculationMethod: document.getElementById('CalculationMethod').value,
      DayCountBasis: document.getElementById('DayCountBasis').value,
      CalculationComponent: document.getElementById('CalculationComponent').value,
      Penalty: document.getElementById('Penalty').value,
      MinCharge: document.getElementById('MinCharge').value,
      Rounding: document.getElementById('Rounding').value,
      IsPenaltyIntAccrual: document.getElementById('IsPenaltyIntAccrual').checked,
      IsBadDebtPenInterestAccrual: document.getElementById('IsBadDebtPenInterestAccrual').checked,
      IsPenaltyIntAccrualOnNPA: document.getElementById('IsPenaltyIntAccrualOnNPA').checked,
      IsCat3PenInterestAccrual: document.getElementById('IsCat3PenInterestAccrual').checked,
      PenaltyAccrlFrequency: document.getElementById('PenaltyAccrlFrequency').value,
      PenaltyApplFrequency: document.getElementById('PenaltyApplFrequency').value
    };
  }

  // Clear form
  function clearForm() {
    document.getElementById('PenaltyCode').value = '';
    document.getElementById('Description').value = '';
    document.getElementById('CurrencyID').value = '';
    document.getElementById('LoanType').selectedIndex = 0;
    document.getElementById('PenaltyType').selectedIndex = 0;
    document.getElementById('CalculationMethod').selectedIndex = 0;
    document.getElementById('DayCountBasis').selectedIndex = 0;
    document.getElementById('CalculationComponent').selectedIndex = 0;
    document.getElementById('Penalty').value = '';
    document.getElementById('MinCharge').value = '';
    document.getElementById('Rounding').selectedIndex = 0;
    document.getElementById('IsPenaltyIntAccrual').checked = false;
    document.getElementById('IsBadDebtPenInterestAccrual').checked = false;
    document.getElementById('IsPenaltyIntAccrualOnNPA').checked = false;
    document.getElementById('IsCat3PenInterestAccrual').checked = false;
    document.getElementById('PenaltyAccrlFrequency').selectedIndex = 0;
    document.getElementById('PenaltyApplFrequency').selectedIndex = 0;
    
    document.getElementById('CreatedBy').value = '';
    document.getElementById('CreatedOn').value = '';
    document.getElementById('ModifiedBy').value = '';
    document.getElementById('ModifiedOn').value = '';
    document.getElementById('SupervisedBy').value = '';
    document.getElementById('SupervisedOn').value = '';
    
    currentPenalty = null;
  }

  // Load penalty data
  function loadPenalty(data) {
    document.getElementById('PenaltyCode').value = data.PenaltyCode || '';
    document.getElementById('Description').value = data.Description || '';
    document.getElementById('CurrencyID').value = data.CurrencyID || '';
    document.getElementById('LoanType').value = data.LoanType || '';
    document.getElementById('PenaltyType').value = data.PenaltyType || '';
    document.getElementById('CalculationMethod').value = data.CalculationMethod || '';
    document.getElementById('DayCountBasis').value = data.DayCountBasis || '';
    document.getElementById('CalculationComponent').value = data.CalculationComponent || '';
    document.getElementById('Penalty').value = data.Penalty || '';
    document.getElementById('MinCharge').value = data.MinCharge || '';
    document.getElementById('Rounding').value = data.Rounding || '';
    document.getElementById('IsPenaltyIntAccrual').checked = data.IsPenaltyIntAccrual || false;
    document.getElementById('IsBadDebtPenInterestAccrual').checked = data.IsBadDebtPenInterestAccrual || false;
    document.getElementById('IsPenaltyIntAccrualOnNPA').checked = data.IsPenaltyIntAccrualOnNPA || false;
    document.getElementById('IsCat3PenInterestAccrual').checked = data.IsCat3PenInterestAccrual || false;
    document.getElementById('PenaltyAccrlFrequency').value = data.PenaltyAccrlFrequency || '';
    document.getElementById('PenaltyApplFrequency').value = data.PenaltyApplFrequency || '';
    
    document.getElementById('CreatedBy').value = data.CreatedBy || '';
    document.getElementById('CreatedOn').value = data.CreatedOn || '';
    document.getElementById('ModifiedBy').value = data.ModifiedBy || '';
    document.getElementById('ModifiedOn').value = data.ModifiedOn || '';
    document.getElementById('SupervisedBy').value = data.SupervisedBy || '';
    document.getElementById('SupervisedOn').value = data.SupervisedOn || '';
    
    currentPenalty = data;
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

  console.log('Loan Penalty Calculation Rule form initialized');
});
