// Interest Calculation Rule - Kairo Banking Application

// ========== MODAL CLOSE FUNCTION ==========
function closeParentModal() {
  try {
    // Try to find and click the close button in parent window
    const closeBtn = window.parent.document.querySelector('#interestCalculationRuleModal .window-control--close');
    if (closeBtn) {
      closeBtn.click();
    } else {
      // Fallback: hide modal using Bootstrap
      const modal = window.parent.document.getElementById('interestCalculationRuleModal');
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

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  // Check if loaded in iframe/modal and hide header
  if (window.self !== window.top || window.opener) {
    document.body.classList.add('in-modal');
  }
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
