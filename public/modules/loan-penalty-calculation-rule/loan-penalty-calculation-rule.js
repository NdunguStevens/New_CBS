// Loan Penalty Calculation Rule - Kairo Banking Application

// ========== MODAL CLOSE FUNCTION ==========
function closeParentModal() {
  try {
    // Try to find and click the close button in parent window
    const closeBtn = window.parent.document.querySelector('#loanPenaltyCalculationRuleModal .window-control--close');
    if (closeBtn) {
      closeBtn.click();
    } else {
      // Fallback: hide modal using Bootstrap
      const modal = window.parent.document.getElementById('loanPenaltyCalculationRuleModal');
      if (modal) {
        const bsModal = window.parent.bootstrap.Modal.getInstance(modal);
        if (bsModal) {
          bsModal.hide();
        }
      }
    }
  } catch (e) {
    console.error('Error closing modal:', e);
  }
}

// ========== SIDEBAR TOGGLE FUNCTIONALITY ==========
function toggleSubmenu(btn) {
  const submenu = btn.nextElementSibling;
  if (submenu && submenu.classList.contains('sidebar-submenu')) {
    btn.classList.toggle('collapsed');
    submenu.classList.toggle('collapsed');
  }
}

// ========== CARD TOGGLE FUNCTIONALITY ==========
function toggleCard(header) {
  header.classList.toggle('collapsed');
  const body = header.nextElementSibling;
  if (body) {
    body.classList.toggle('collapsed');
  }
}

// ========== SEARCH FUNCTIONS ==========
function searchPenaltyRule() {
  console.log('Search Penalty Rule triggered');
  // Implement search functionality
}

// ========== FORM ACTIONS ==========
function viewPenaltyRule() {
  const ruleId = document.getElementById('penaltyRuleId').value;
  
  if (!ruleId) {
    showStatusMessage('Please enter or select a Penalty Rule ID', 'warning');
    return;
  }
  
  setFormMode('view');
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  console.log('Viewing Loan Penalty Rule:', ruleId);
  showStatusMessage('Viewing Loan Penalty Rule: ' + ruleId, 'info');
}

function addPenaltyRule() {
  document.getElementById('loanPenaltyCalcForm').reset();
  setFormMode('edit');
  
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  document.getElementById('penaltyRuleId').focus();
  
  console.log('Adding new Loan Penalty Rule');
  showStatusMessage('Ready to add new Loan Penalty Rule', 'info');
}

function editPenaltyRule() {
  const ruleId = document.getElementById('penaltyRuleId').value;
  
  if (!ruleId) {
    showStatusMessage('Please enter or select a Penalty Rule ID to edit', 'warning');
    return;
  }
  
  setFormMode('edit');
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  
  console.log('Editing Loan Penalty Rule:', ruleId);
  showStatusMessage('Editing Loan Penalty Rule: ' + ruleId, 'info');
}

function deletePenaltyRule() {
  const ruleId = document.getElementById('penaltyRuleId').value;
  
  if (!ruleId) {
    showStatusMessage('Please select a Loan Penalty Rule to delete', 'warning');
    return;
  }
  
  if (confirm('Are you sure you want to delete this Loan Penalty Rule?')) {
    console.log('Deleting Loan Penalty Rule:', ruleId);
    document.getElementById('loanPenaltyCalcForm').reset();
    showStatusMessage('Loan Penalty Rule deleted successfully', 'success');
  }
}

function savePenaltyRule() {
  const form = document.getElementById('loanPenaltyCalcForm');
  const ruleId = document.getElementById('penaltyRuleId').value;
  
  if (!ruleId) {
    showStatusMessage('Penalty Rule ID is required', 'error');
    document.getElementById('penaltyRuleId').focus();
    return;
  }
  
  const formData = {
    penaltyRuleId: ruleId,
    ruleName: document.getElementById('ruleName').value,
    penaltyType: document.getElementById('penaltyType').value,
    penaltyMethod: document.getElementById('penaltyMethod').value,
    penaltyBasis: document.getElementById('penaltyBasis').value,
    balanceType: document.getElementById('balanceType').value,
    triggerCondition: document.getElementById('triggerCondition').value,
    dayCountBasis: document.getElementById('dayCountBasis').value,
    daysThreshold: document.getElementById('daysThreshold').value,
    penaltyRateAmount: document.getElementById('penaltyRateAmount').value,
    effectiveDate: document.getElementById('effectiveDate').value,
    expiryDate: document.getElementById('expiryDate').value,
    waivePenalty: document.getElementById('waivePenalty').checked,
    cappedPenalty: document.getElementById('cappedPenalty').checked,
    compoundPenalty: document.getElementById('compoundPenalty').checked,
    autoApply: document.getElementById('autoApply').checked
  };
  
  console.log('Saving Loan Penalty Rule:', formData);
  
  showStatusMessage('Loan Penalty Rule saved successfully', 'success');
  setFormMode('view');
  
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  updateAuditFields();
}

function cancelPenaltyRule() {
  if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
    const ruleId = document.getElementById('penaltyRuleId').value;
    
    if (ruleId) {
      viewPenaltyRule();
    } else {
      document.getElementById('loanPenaltyCalcForm').reset();
      setFormMode('view');
    }
    
    document.getElementById('saveBtn').disabled = true;
    document.getElementById('cancelBtn').disabled = true;
    showStatusMessage('Changes cancelled', 'info');
  }
}

function goBack() {
  if (confirm('Are you sure you want to go back? Any unsaved changes will be lost.')) {
    window.history.back();
  }
}

// ========== UTILITY FUNCTIONS ==========
function setFormMode(mode) {
  const form = document.getElementById('loanPenaltyCalcForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  
  inputs.forEach(input => {
    if (mode === 'view') {
      input.disabled = true;
    } else {
      input.disabled = false;
    }
  });
}

function updateAuditFields() {
  const currentUser = 'SYSTEM';
  const currentDate = new Date().toLocaleDateString();
  const currentTime = new Date().toLocaleTimeString();
  
  if (!document.getElementById('createdBy').value) {
    document.getElementById('createdBy').value = currentUser;
    document.getElementById('createdOn').value = currentDate;
    document.getElementById('createdTime').value = currentTime;
  }
  
  document.getElementById('modifiedBy').value = currentUser;
  document.getElementById('modifiedOn').value = currentDate;
  document.getElementById('modifiedTime').value = currentTime;
}

function showStatusMessage(message, type = 'info') {
  const statusDiv = document.getElementById('statusMessage');
  if (!statusDiv) return;
  
  statusDiv.textContent = message;
  statusDiv.className = 'status-message status-' + type;
  statusDiv.style.display = 'block';
  
  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 5000);
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  setFormMode('view');
  
  const form = document.getElementById('loanPenaltyCalcForm');
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    savePenaltyRule();
  });
  
  console.log('Loan Penalty Calculation Rule form initialized');
});

// ========== SIDEBAR TOGGLE FUNCTIONALITY ==========
function toggleSubmenu(btn) {
  const submenu = btn.nextElementSibling;
  if (submenu && submenu.classList.contains('sidebar-submenu')) {
    btn.classList.toggle('collapsed');
    submenu.classList.toggle('collapsed');
  }
}

// ========== CARD TOGGLE FUNCTIONALITY ==========
function toggleCard(header) {
  header.classList.toggle('collapsed');
  const body = header.nextElementSibling;
  if (body) {
    body.classList.toggle('collapsed');
  }
}

// ========== SEARCH FUNCTIONS ==========
function searchLoanRule() {
  console.log('Search Loan Rule triggered');
  // Implement search functionality
}

// ========== FORM ACTIONS ==========
function viewLoanRule() {
  const ruleId = document.getElementById('loanRuleId').value;
  
  if (!ruleId) {
    showStatusMessage('Please enter or select a Rule ID', 'warning');
    return;
  }
  
  setFormMode('view');
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  console.log('Viewing Loan Interest Rule:', ruleId);
  showStatusMessage('Viewing Loan Interest Rule: ' + ruleId, 'info');
}

function addLoanRule() {
  document.getElementById('loanInterestCalcForm').reset();
  setFormMode('edit');
  
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  document.getElementById('loanRuleId').focus();
  
  console.log('Adding new Loan Interest Rule');
  showStatusMessage('Ready to add new Loan Interest Rule', 'info');
}

function editLoanRule() {
  const ruleId = document.getElementById('loanRuleId').value;
  
  if (!ruleId) {
    showStatusMessage('Please enter or select a Rule ID to edit', 'warning');
    return;
  }
  
  setFormMode('edit');
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  
  console.log('Editing Loan Interest Rule:', ruleId);
  showStatusMessage('Editing Loan Interest Rule: ' + ruleId, 'info');
}

function deleteLoanRule() {
  const ruleId = document.getElementById('loanRuleId').value;
  
  if (!ruleId) {
    showStatusMessage('Please select a Loan Interest Rule to delete', 'warning');
    return;
  }
  
  if (confirm('Are you sure you want to delete this Loan Interest Rule?')) {
    console.log('Deleting Loan Interest Rule:', ruleId);
    document.getElementById('loanInterestCalcForm').reset();
    showStatusMessage('Loan Interest Rule deleted successfully', 'success');
  }
}

function saveLoanRule() {
  const form = document.getElementById('loanInterestCalcForm');
  const ruleId = document.getElementById('loanRuleId').value;
  
  if (!ruleId) {
    showStatusMessage('Rule ID is required', 'error');
    document.getElementById('loanRuleId').focus();
    return;
  }
  
  const formData = {
    loanRuleId: ruleId,
    ruleName: document.getElementById('ruleName').value,
    loanType: document.getElementById('loanType').value,
    repaymentMethod: document.getElementById('repaymentMethod').value,
    calculationBasis: document.getElementById('calculationBasis').value,
    balanceType: document.getElementById('balanceType').value,
    repaymentFrequency: document.getElementById('repaymentFrequency').value,
    dayCountBasis: document.getElementById('dayCountBasis').value,
    gracePeriod: document.getElementById('gracePeriod').value,
    penaltyRate: document.getElementById('penaltyRate').value,
    effectiveDate: document.getElementById('effectiveDate').value,
    expiryDate: document.getElementById('expiryDate').value,
    amortizeR78: document.getElementById('amortizeR78').checked,
    allowPrepayment: document.getElementById('allowPrepayment').checked,
    applyPenalty: document.getElementById('applyPenalty').checked,
    compoundInterest: document.getElementById('compoundInterest').checked
  };
  
  console.log('Saving Loan Interest Rule:', formData);
  
  showStatusMessage('Loan Interest Rule saved successfully', 'success');
  setFormMode('view');
  
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  updateAuditFields();
}

function cancelLoanRule() {
  if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
    const ruleId = document.getElementById('loanRuleId').value;
    
    if (ruleId) {
      viewLoanRule();
    } else {
      document.getElementById('loanInterestCalcForm').reset();
      setFormMode('view');
    }
    
    document.getElementById('saveBtn').disabled = true;
    document.getElementById('cancelBtn').disabled = true;
    showStatusMessage('Changes cancelled', 'info');
  }
}

function goBack() {
  if (confirm('Are you sure you want to go back? Any unsaved changes will be lost.')) {
    window.history.back();
  }
}

// ========== UTILITY FUNCTIONS ==========
function setFormMode(mode) {
  const form = document.getElementById('loanInterestCalcForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  
  inputs.forEach(input => {
    if (mode === 'view') {
      input.disabled = true;
    } else {
      input.disabled = false;
    }
  });
}

function updateAuditFields() {
  const currentUser = 'SYSTEM';
  const currentDate = new Date().toLocaleDateString();
  const currentTime = new Date().toLocaleTimeString();
  
  if (!document.getElementById('createdBy').value) {
    document.getElementById('createdBy').value = currentUser;
    document.getElementById('createdOn').value = currentDate;
    document.getElementById('createdTime').value = currentTime;
  }
  
  document.getElementById('modifiedBy').value = currentUser;
  document.getElementById('modifiedOn').value = currentDate;
  document.getElementById('modifiedTime').value = currentTime;
}

function showStatusMessage(message, type = 'info') {
  const statusDiv = document.getElementById('statusMessage');
  if (!statusDiv) return;
  
  statusDiv.textContent = message;
  statusDiv.className = 'status-message status-' + type;
  statusDiv.style.display = 'block';
  
  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 5000);
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  setFormMode('view');
  
  const form = document.getElementById('loanInterestCalcForm');
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    saveLoanRule();
  });
  
  console.log('Loan Interest Calculation Rule form initialized');
});

// ========== SIDEBAR TOGGLE FUNCTIONALITY ==========
function toggleSubmenu(btn) {
  const submenu = btn.nextElementSibling;
  if (submenu && submenu.classList.contains('sidebar-submenu')) {
    btn.classList.toggle('collapsed');
    submenu.classList.toggle('collapsed');
  }
}

// ========== CARD TOGGLE FUNCTIONALITY ==========
function toggleCard(header) {
  header.classList.toggle('collapsed');
  const body = header.nextElementSibling;
  if (body) {
    body.classList.toggle('collapsed');
  }
}

// ========== SEARCH FUNCTIONS ==========
function searchInterestCalc() {
  console.log('Search Interest Calculation triggered');
  // Implement search functionality
}

// ========== FORM ACTIONS ==========
function viewInterestCalc() {
  const calcId = document.getElementById('interestCalculationId').value;
  
  if (!calcId) {
    showStatusMessage('Please enter or select an Interest Calculation ID', 'warning');
    return;
  }
  
  setFormMode('view');
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  console.log('Viewing Interest Calculation Rule:', calcId);
  showStatusMessage('Viewing Interest Calculation Rule: ' + calcId, 'info');
}

function addInterestCalc() {
  document.getElementById('interestCalcForm').reset();
  setFormMode('edit');
  
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  document.getElementById('interestCalculationId').focus();
  
  console.log('Adding new Interest Calculation Rule');
  showStatusMessage('Ready to add new Interest Calculation Rule', 'info');
}

function editInterestCalc() {
  const calcId = document.getElementById('interestCalculationId').value;
  
  if (!calcId) {
    showStatusMessage('Please enter or select an Interest Calculation ID to edit', 'warning');
    return;
  }
  
  setFormMode('edit');
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  
  console.log('Editing Interest Calculation Rule:', calcId);
  showStatusMessage('Editing Interest Calculation Rule: ' + calcId, 'info');
}

function deleteInterestCalc() {
  const calcId = document.getElementById('interestCalculationId').value;
  
  if (!calcId) {
    showStatusMessage('Please select an Interest Calculation Rule to delete', 'warning');
    return;
  }
  
  if (confirm('Are you sure you want to delete this Interest Calculation Rule?')) {
    console.log('Deleting Interest Calculation Rule:', calcId);
    document.getElementById('interestCalcForm').reset();
    showStatusMessage('Interest Calculation Rule deleted successfully', 'success');
  }
}

function saveInterestCalc() {
  const form = document.getElementById('interestCalcForm');
  const calcId = document.getElementById('interestCalculationId').value;
  
  if (!calcId) {
    showStatusMessage('Interest Calculation ID is required', 'error');
    document.getElementById('interestCalculationId').focus();
    return;
  }
  
  const formData = {
    interestCalculationId: calcId,
    description: document.getElementById('description').value,
    productTypes: document.getElementById('productTypes').value,
    interestType: document.getElementById('interestType').value,
    basis: document.getElementById('basis').value,
    balanceType: document.getElementById('balanceType').value,
    interestPeriod: document.getElementById('interestPeriod').value,
    dayCountBasis: document.getElementById('dayCountBasis').value,
    roundingMethod: document.getElementById('roundingMethod').value,
    compoundingFrequency: document.getElementById('compoundingFrequency').value,
    effectiveDate: document.getElementById('effectiveDate').value,
    expiryDate: document.getElementById('expiryDate').value,
    applyOnWeekends: document.getElementById('applyOnWeekends').checked,
    applyOnHolidays: document.getElementById('applyOnHolidays').checked,
    accrueDaily: document.getElementById('accrueDaily').checked,
    capitalizeInterest: document.getElementById('capitalizeInterest').checked
  };
  
  console.log('Saving Interest Calculation Rule:', formData);
  
  showStatusMessage('Interest Calculation Rule saved successfully', 'success');
  setFormMode('view');
  
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  updateAuditFields();
}

function cancelInterestCalc() {
  if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
    const calcId = document.getElementById('interestCalculationId').value;
    
    if (calcId) {
      viewInterestCalc();
    } else {
      document.getElementById('interestCalcForm').reset();
      setFormMode('view');
    }
    
    document.getElementById('saveBtn').disabled = true;
    document.getElementById('cancelBtn').disabled = true;
    showStatusMessage('Changes cancelled', 'info');
  }
}

function goBack() {
  if (confirm('Are you sure you want to go back? Any unsaved changes will be lost.')) {
    window.history.back();
  }
}

// ========== UTILITY FUNCTIONS ==========
function setFormMode(mode) {
  const form = document.getElementById('interestCalcForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  
  inputs.forEach(input => {
    if (mode === 'view') {
      input.disabled = true;
    } else {
      input.disabled = false;
    }
  });
}

function updateAuditFields() {
  const currentUser = 'SYSTEM';
  const currentDate = new Date().toLocaleDateString();
  const currentTime = new Date().toLocaleTimeString();
  
  if (!document.getElementById('createdBy').value) {
    document.getElementById('createdBy').value = currentUser;
    document.getElementById('createdOn').value = currentDate;
    document.getElementById('createdTime').value = currentTime;
  }
  
  document.getElementById('modifiedBy').value = currentUser;
  document.getElementById('modifiedOn').value = currentDate;
  document.getElementById('modifiedTime').value = currentTime;
}

function showStatusMessage(message, type = 'info') {
  const statusDiv = document.getElementById('statusMessage');
  if (!statusDiv) return;
  
  statusDiv.textContent = message;
  statusDiv.className = 'status-message status-' + type;
  statusDiv.style.display = 'block';
  
  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 5000);
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  setFormMode('view');
  
  const form = document.getElementById('interestCalcForm');
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    saveInterestCalc();
  });
  
  console.log('Interest Calculation Rule form initialized');
});
