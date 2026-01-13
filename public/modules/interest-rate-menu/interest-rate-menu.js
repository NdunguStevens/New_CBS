// Interest Rate Menu - Kairo Banking Application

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

// ========== MODAL MANAGEMENT ==========
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Expose closeModal to window for iframe access
window.closeModal = closeModal;

// Close modal when clicking outside
document.addEventListener('click', function(event) {
  if (event.target.classList.contains('modal-overlay')) {
    const modalId = event.target.id;
    closeModal(modalId);
  }
});

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    const activeModal = document.querySelector('.modal-overlay.active');
    if (activeModal) {
      closeModal(activeModal.id);
    }
  }
});

// ========== SEARCH FUNCTIONS ==========
function searchRateMenu() {
  console.log('Search Rate Menu triggered');
  // Implement search functionality
}

function searchCurrency() {
  console.log('Search Currency triggered');
  // Implement search functionality
}

function searchBaseRate() {
  console.log('Search Base Rate triggered');
  // Implement search functionality
}

// ========== FORM ACTIONS ==========
function viewInterestRateMenu() {
  const rateMenuId = document.getElementById('rateMenuId').value;
  
  if (!rateMenuId) {
    showStatusMessage('Please enter or select a Rate Menu ID', 'warning');
    return;
  }
  
  setFormMode('view');
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  console.log('Viewing Interest Rate Menu:', rateMenuId);
  showStatusMessage('Viewing Interest Rate Menu: ' + rateMenuId, 'info');
}

function addInterestRateMenu() {
  document.getElementById('interestRateMenuForm').reset();
  setFormMode('edit');
  
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  document.getElementById('rateMenuId').focus();
  
  console.log('Adding new Interest Rate Menu');
  showStatusMessage('Ready to add new Interest Rate Menu', 'info');
}

function editInterestRateMenu() {
  const rateMenuId = document.getElementById('rateMenuId').value;
  
  if (!rateMenuId) {
    showStatusMessage('Please enter or select a Rate Menu ID to edit', 'warning');
    return;
  }
  
  setFormMode('edit');
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  
  console.log('Editing Interest Rate Menu:', rateMenuId);
  showStatusMessage('Editing Interest Rate Menu: ' + rateMenuId, 'info');
}

function deleteInterestRateMenu() {
  const rateMenuId = document.getElementById('rateMenuId').value;
  
  if (!rateMenuId) {
    showStatusMessage('Please select an Interest Rate Menu to delete', 'warning');
    return;
  }
  
  if (confirm('Are you sure you want to delete this Interest Rate Menu?')) {
    console.log('Deleting Interest Rate Menu:', rateMenuId);
    document.getElementById('interestRateMenuForm').reset();
    showStatusMessage('Interest Rate Menu deleted successfully', 'success');
  }
}

function saveInterestRateMenu() {
  const form = document.getElementById('interestRateMenuForm');
  const rateMenuId = document.getElementById('rateMenuId').value;
  
  if (!rateMenuId) {
    showStatusMessage('Rate Menu ID is required', 'error');
    document.getElementById('rateMenuId').focus();
    return;
  }
  
  const formData = {
    rateMenuId: rateMenuId,
    description: document.getElementById('description').value,
    interestType: document.getElementById('interestType').value,
    rateType: document.getElementById('rateType').value,
    currencyId: document.getElementById('currencyId').value,
    baseRateId: document.getElementById('baseRateId').value,
    lowerVariance: document.getElementById('lowerVariance').value,
    upperVariance: document.getElementById('upperVariance').value,
    termPeriod: document.getElementById('termPeriod').value,
    tierBased: document.getElementById('tierBased').checked
  };
  
  console.log('Saving Interest Rate Menu:', formData);
  
  showStatusMessage('Interest Rate Menu saved successfully', 'success');
  setFormMode('view');
  
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  updateAuditFields();
}

function cancelInterestRateMenu() {
  if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
    const rateMenuId = document.getElementById('rateMenuId').value;
    
    if (rateMenuId) {
      viewInterestRateMenu();
    } else {
      document.getElementById('interestRateMenuForm').reset();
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
  const form = document.getElementById('interestRateMenuForm');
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
  
  const form = document.getElementById('interestRateMenuForm');
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    saveInterestRateMenu();
  });
  
  console.log('Interest Rate Menu form initialized');
});
