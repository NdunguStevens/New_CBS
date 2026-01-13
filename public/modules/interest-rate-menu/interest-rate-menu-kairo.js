// Interest Rate Menu - Kairo Banking Application

// Toggle submenu visibility
function toggleSubmenu(element) {
  element.classList.toggle('expanded');
  const submenu = element.nextElementSibling;
  if (submenu && submenu.classList.contains('kairo-submenu')) {
    submenu.classList.toggle('active');
  }
}

// Open modal
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

// Close modal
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
  if (event.target.classList.contains('kairo-modal')) {
    const modalId = event.target.id;
    closeModal(modalId);
  }
});

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    const activeModal = document.querySelector('.kairo-modal.active');
    if (activeModal) {
      closeModal(activeModal.id);
    }
  }
});

// View Interest Rate Menu
function viewInterestRateMenu() {
  const rateMenuId = document.getElementById('rateMenuId').value;
  
  if (!rateMenuId) {
    alert('Please enter or select a Rate Menu ID');
    return;
  }
  
  // Set form to read-only mode
  setFormMode('view');
  
  // Here you would typically fetch data from the server
  console.log('Viewing Interest Rate Menu:', rateMenuId);
  
  // Disable save and cancel buttons
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
}

// Add new Interest Rate Menu
function addInterestRateMenu() {
  // Clear form
  document.getElementById('interestRateMenuForm').reset();
  
  // Set form to edit mode
  setFormMode('edit');
  
  // Enable save and cancel buttons
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  
  // Focus on Rate Menu ID field
  document.getElementById('rateMenuId').focus();
  
  console.log('Adding new Interest Rate Menu');
}

// Edit Interest Rate Menu
function editInterestRateMenu() {
  const rateMenuId = document.getElementById('rateMenuId').value;
  
  if (!rateMenuId) {
    alert('Please enter or select a Rate Menu ID to edit');
    return;
  }
  
  // Set form to edit mode
  setFormMode('edit');
  
  // Enable save and cancel buttons
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
  
  console.log('Editing Interest Rate Menu:', rateMenuId);
}

// Delete Interest Rate Menu
function deleteInterestRateMenu() {
  const rateMenuId = document.getElementById('rateMenuId').value;
  
  if (!rateMenuId) {
    alert('Please select an Interest Rate Menu to delete');
    return;
  }
  
  if (confirm('Are you sure you want to delete this Interest Rate Menu?')) {
    // Here you would typically send delete request to server
    console.log('Deleting Interest Rate Menu:', rateMenuId);
    
    // Clear form after deletion
    document.getElementById('interestRateMenuForm').reset();
    
    alert('Interest Rate Menu deleted successfully');
  }
}

// Save Interest Rate Menu
function saveInterestRateMenu() {
  const form = document.getElementById('interestRateMenuForm');
  
  // Validate required fields
  const rateMenuId = document.getElementById('rateMenuId').value;
  
  if (!rateMenuId) {
    alert('Rate Menu ID is required');
    document.getElementById('rateMenuId').focus();
    return;
  }
  
  // Collect form data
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
  
  // Here you would typically send data to server
  console.log('Saving Interest Rate Menu:', formData);
  
  // Simulate successful save
  alert('Interest Rate Menu saved successfully');
  
  // Set form to view mode
  setFormMode('view');
  
  // Disable save and cancel buttons
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  // Update audit fields
  updateAuditFields();
}

// Cancel Interest Rate Menu changes
function cancelInterestRateMenu() {
  if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
    const rateMenuId = document.getElementById('rateMenuId').value;
    
    if (rateMenuId) {
      // Reload original data
      viewInterestRateMenu();
    } else {
      // Clear form
      document.getElementById('interestRateMenuForm').reset();
      setFormMode('view');
    }
    
    // Disable save and cancel buttons
    document.getElementById('saveBtn').disabled = true;
    document.getElementById('cancelBtn').disabled = true;
  }
}

// Go back to previous page
function goBack() {
  if (confirm('Are you sure you want to go back? Any unsaved changes will be lost.')) {
    window.history.back();
  }
}

// Set form mode (view or edit)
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

// Update audit fields
function updateAuditFields() {
  const currentUser = 'SYSTEM'; // Replace with actual user
  const currentDate = new Date().toLocaleDateString();
  const currentTime = new Date().toLocaleTimeString();
  
  // Check if this is a new record or update
  if (!document.getElementById('createdBy').value) {
    document.getElementById('createdBy').value = currentUser;
    document.getElementById('createdOn').value = currentDate;
    document.getElementById('createdTime').value = currentTime;
  }
  
  document.getElementById('modifiedBy').value = currentUser;
  document.getElementById('modifiedOn').value = currentDate;
  document.getElementById('modifiedTime').value = currentTime;
}

// Initialize form
document.addEventListener('DOMContentLoaded', function() {
  // Set initial form mode to view
  setFormMode('view');
  
  // Add form validation
  const form = document.getElementById('interestRateMenuForm');
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    saveInterestRateMenu();
  });
  
  console.log('Interest Rate Menu form initialized');
});
