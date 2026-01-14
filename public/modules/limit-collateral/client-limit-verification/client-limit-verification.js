// Client Limit Verification - Kairo Banking Application

// ========== STATE MANAGEMENT ==========
let isViewMode = true;
let currentRecord = null;

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  initializeForm();
  setupEventListeners();
  disableFields();
});

function initializeForm() {
  // Set default values
  document.getElementById('branchId').value = '0101';
  
  // Set current date as application date
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('applicationDate').value = today;
}

function setupEventListeners() {
  // Form submit prevention
  document.getElementById('clientLimitVerificationForm').addEventListener('submit', function(e) {
    e.preventDefault();
  });
}

// ========== SEARCH FUNCTIONS ==========
function searchWorkflowType() {
  showStatus('Searching for workflow type...', 'info');
  // Implement search functionality
  setTimeout(() => {
    showStatus('Workflow type search completed', 'success');
  }, 500);
}

function searchApplication() {
  showStatus('Searching for application...', 'info');
  // Implement search functionality
  setTimeout(() => {
    showStatus('Application search completed', 'success');
    // Simulate loading application data
    loadSampleApplication();
  }, 500);
}

function loadSampleApplication() {
  document.getElementById('applicationId').value = 'APP001';
  document.getElementById('clientId').value = 'CLI12345';
  document.getElementById('loanType').value = 'Personal Loan';
  document.getElementById('createdBy').value = 'Admin';
  document.getElementById('createdOn').value = new Date().toLocaleString();
}

// ========== ACTION FUNCTIONS ==========
function handleView() {
  if (!validateFormHasData()) {
    showStatus('No record to view', 'error');
    return;
  }
  showStatus('View mode activated', 'info');
  disableFields();
  isViewMode = true;
}

function handleVerify() {
  if (!validateForm()) {
    showStatus('Please fill all required fields', 'error');
    return;
  }
  
  if (confirm('Are you sure you want to verify this client limit application?')) {
    showStatus('Verifying client limit...', 'info');
    
    // Simulate verification process
    setTimeout(() => {
      const now = new Date().toLocaleString();
      const user = 'Verifier';
      
      document.getElementById('verifiedBy').value = user;
      document.getElementById('verifiedOn').value = now;
      
      showStatus('Client limit verified successfully', 'success');
      disableFields();
      isViewMode = true;
    }, 1000);
  }
}

function handleCancel() {
  if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
    clearForm();
    showStatus('Operation cancelled', 'info');
  }
}

// ========== FORM MANAGEMENT ==========
function enableFields() {
  const form = document.getElementById('clientLimitVerificationForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  inputs.forEach(input => {
    if (input.id !== 'branchId') {
      input.disabled = false;
    }
  });
}

function disableFields() {
  const form = document.getElementById('clientLimitVerificationForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  inputs.forEach(input => {
    input.disabled = true;
  });
}

function clearForm() {
  document.getElementById('clientLimitVerificationForm').reset();
  document.getElementById('branchId').value = '0101';
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('applicationDate').value = today;
  
  // Clear audit fields
  document.getElementById('loanType').value = '';
  document.getElementById('createdBy').value = '';
  document.getElementById('createdOn').value = '';
  document.getElementById('verifiedBy').value = '';
  document.getElementById('verifiedOn').value = '';
  
  currentRecord = null;
}

function validateForm() {
  const workflowTypeId = document.getElementById('workflowTypeId').value.trim();
  const applicationId = document.getElementById('applicationId').value.trim();
  
  return workflowTypeId && applicationId;
}

function validateFormHasData() {
  const applicationId = document.getElementById('applicationId').value.trim();
  return applicationId !== '';
}

// ========== STATUS MESSAGES ==========
function showStatus(message, type = 'info') {
  const statusDiv = document.getElementById('statusMessage');
  statusDiv.textContent = message;
  statusDiv.className = `status-message ${type}`;
  statusDiv.style.display = 'block';
  
  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 3000);
}

// ========== KEYBOARD SHORTCUTS ==========
document.addEventListener('keydown', function(e) {
  // Escape to Cancel
  if (e.key === 'Escape') {
    handleCancel();
  }
  
  // Ctrl+V for Verify
  if (e.ctrlKey && e.key === 'v') {
    e.preventDefault();
    handleVerify();
  }
});
