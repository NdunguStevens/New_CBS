// Loan Interest Calculation Rule JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Form elements
  const loanRuleForm = document.querySelector('.form-content');
  const ruleIDInput = document.getElementById('RuleID');
  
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
  let currentLoanRule = null;

  // Initialize form
  function initForm() {
    setFormMode('view');
  }

  // Set form mode
  function setFormMode(mode) {
    const formInputs = loanRuleForm.querySelectorAll('input:not([readonly]), select, textarea');
    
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
      ruleIDInput.focus();
      console.log('Add mode activated');
    });
  }

  // Edit button handler
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      if (ruleIDInput.value.trim()) {
        setFormMode('edit');
        console.log('Edit mode activated');
      } else {
        alert('Please select a loan rule to edit');
      }
    });
  }

  // Delete button handler
  if (deleteBtn) {
    deleteBtn.addEventListener('click', function() {
      if (ruleIDInput.value.trim()) {
        if (confirm('Are you sure you want to delete this loan rule?')) {
          clearForm();
          console.log('Loan rule deleted');
        }
      } else {
        alert('Please select a loan rule to delete');
      }
    });
  }

  // Save button handler
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      if (validateForm()) {
        const formData = collectFormData();
        console.log('Saving loan rule:', formData);
        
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
        alert('Loan rule saved successfully');
      }
    });
  }

  // Cancel button handler
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
          if (currentLoanRule) {
            loadLoanRule(currentLoanRule);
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
    const ruleID = ruleIDInput.value.trim();
    const ruleName = document.getElementById('RuleName').value.trim();
    
    if (!ruleID) {
      alert('Please enter a Rule ID');
      ruleIDInput.focus();
      return false;
    }
    
    if (!ruleName) {
      alert('Please enter a Rule Name');
      document.getElementById('RuleName').focus();
      return false;
    }
    
    return true;
  }

  // Collect form data
  function collectFormData() {
    return {
      RuleID: document.getElementById('RuleID').value,
      RuleName: document.getElementById('RuleName').value,
      LoanType: document.getElementById('LoanType').value,
      RepaymentCalculationMethod: document.getElementById('RepaymentCalculationMethod').value,
      CalculationBasis: document.getElementById('CalculationBasis').value,
      CalculationMethod: document.getElementById('CalculationMethod').value,
      BalanceType: document.getElementById('BalanceType').value,
      DayCountBasis: document.getElementById('DayCountBasis').value,
      AmortizeUsingR78: document.getElementById('AmortizeUsingR78').checked,
      FirstInstallmentInterest: document.getElementById('FirstInstallmentInterest').value
    };
  }

  // Clear form
  function clearForm() {
    document.getElementById('RuleID').value = '';
    document.getElementById('RuleName').value = '';
    document.getElementById('LoanType').selectedIndex = 0;
    document.getElementById('RepaymentCalculationMethod').selectedIndex = 0;
    document.getElementById('CalculationBasis').selectedIndex = 0;
    document.getElementById('CalculationMethod').selectedIndex = 0;
    document.getElementById('BalanceType').selectedIndex = 0;
    document.getElementById('DayCountBasis').selectedIndex = 0;
    document.getElementById('AmortizeUsingR78').checked = false;
    document.getElementById('FirstInstallmentInterest').selectedIndex = 0;
    
    document.getElementById('CreatedBy').value = '';
    document.getElementById('CreatedOn').value = '';
    document.getElementById('ModifiedBy').value = '';
    document.getElementById('ModifiedOn').value = '';
    document.getElementById('SupervisedBy').value = '';
    document.getElementById('SupervisedOn').value = '';
    
    currentLoanRule = null;
  }

  // Load loan rule data
  function loadLoanRule(data) {
    document.getElementById('RuleID').value = data.RuleID || '';
    document.getElementById('RuleName').value = data.RuleName || '';
    document.getElementById('LoanType').value = data.LoanType || '';
    document.getElementById('RepaymentCalculationMethod').value = data.RepaymentCalculationMethod || '';
    document.getElementById('CalculationBasis').value = data.CalculationBasis || '';
    document.getElementById('CalculationMethod').value = data.CalculationMethod || '';
    document.getElementById('BalanceType').value = data.BalanceType || '';
    document.getElementById('DayCountBasis').value = data.DayCountBasis || '';
    document.getElementById('AmortizeUsingR78').checked = data.AmortizeUsingR78 || false;
    document.getElementById('FirstInstallmentInterest').value = data.FirstInstallmentInterest || '';
    
    document.getElementById('CreatedBy').value = data.CreatedBy || '';
    document.getElementById('CreatedOn').value = data.CreatedOn || '';
    document.getElementById('ModifiedBy').value = data.ModifiedBy || '';
    document.getElementById('ModifiedOn').value = data.ModifiedOn || '';
    document.getElementById('SupervisedBy').value = data.SupervisedBy || '';
    document.getElementById('SupervisedOn').value = data.SupervisedOn || '';
    
    currentLoanRule = data;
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

  console.log('Loan Interest Calculation Rule form initialized');
});
