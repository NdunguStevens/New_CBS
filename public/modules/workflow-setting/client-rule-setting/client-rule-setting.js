// Client Rule Setting - Kairo Banking Application

// ========== STATE MANAGEMENT ==========
let isEditMode = false;
let selectedRules = new Set();

// Sample data for demonstration
const rulesData = {
  individual: {
    system: [
      { id: 1, description: 'Mandatory KYC Verification', moduleName: 'Customer Module' },
      { id: 2, description: 'Age Verification (18+)', moduleName: 'Customer Module' },
      { id: 3, description: 'ID Document Required', moduleName: 'Document Module' },
      { id: 4, description: 'Minimum Balance Check', moduleName: 'Account Module' },
      { id: 5, description: 'Address Proof Mandatory', moduleName: 'Document Module' }
    ],
    custom: [
      { id: 6, description: 'Custom Credit Score Check', moduleName: 'Loan Module' },
      { id: 7, description: 'Employment Verification', moduleName: 'Customer Module' }
    ],
    validation: [
      { id: 8, description: 'Phone Number Format', moduleName: 'Customer Module' },
      { id: 9, description: 'Email Validation', moduleName: 'Customer Module' }
    ],
    approval: [
      { id: 10, description: 'Manager Approval Required', moduleName: 'Workflow Module' }
    ]
  },
  corporate: {
    system: [
      { id: 11, description: 'Business Registration Required', moduleName: 'Customer Module' },
      { id: 12, description: 'Tax ID Verification', moduleName: 'Document Module' },
      { id: 13, description: 'Board Resolution Required', moduleName: 'Document Module' }
    ]
  }
};

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  initializeForm();
  setupEventListeners();
  disableEdit();
  loadRules();
});

function initializeForm() {
  console.log('Client Rule Setting form initialized');
}

// ========== EVENT LISTENERS ==========
function setupEventListeners() {
  // Form submit prevention
  document.getElementById('clientRuleForm').addEventListener('submit', function(e) {
    e.preventDefault();
  });
}

// ========== LOAD RULES ==========
function loadRules() {
  const clientType = document.getElementById('clientType').value;
  const ruleType = document.getElementById('ruleType').value;
  const gridBody = document.getElementById('rulesGridBody');

  if (!clientType || !ruleType) {
    gridBody.innerHTML = '<div class="empty-state">Please select both Client Type and Rule Type.</div>';
    return;
  }

  // Get rules based on selection
  const rules = rulesData[clientType]?.[ruleType] || [];

  if (rules.length === 0) {
    gridBody.innerHTML = '<div class="empty-state">No records to display.</div>';
    return;
  }

  // Build grid rows
  let html = '';
  rules.forEach(rule => {
    const isChecked = selectedRules.has(rule.id) ? 'checked' : '';
    html += `
      <div class="grid-row">
        <div style="text-align: center;">
          <input type="checkbox" class="rule-checkbox" data-rule-id="${rule.id}" ${isChecked} onchange="handleRuleSelection(${rule.id})">
        </div>
        <div>${rule.description}</div>
        <div>${rule.moduleName}</div>
      </div>
    `;
  });

  gridBody.innerHTML = html;
}

// ========== SELECTION HANDLERS ==========
function toggleSelectAll() {
  const selectAll = document.getElementById('selectAll');
  const checkboxes = document.querySelectorAll('.rule-checkbox');
  
  checkboxes.forEach(checkbox => {
    checkbox.checked = selectAll.checked;
    const ruleId = parseInt(checkbox.dataset.ruleId);
    if (selectAll.checked) {
      selectedRules.add(ruleId);
    } else {
      selectedRules.delete(ruleId);
    }
  });
}

function handleRuleSelection(ruleId) {
  if (selectedRules.has(ruleId)) {
    selectedRules.delete(ruleId);
  } else {
    selectedRules.add(ruleId);
  }

  // Update select all checkbox
  const checkboxes = document.querySelectorAll('.rule-checkbox');
  const allChecked = Array.from(checkboxes).every(cb => cb.checked);
  document.getElementById('selectAll').checked = allChecked;
}

// ========== CRUD OPERATIONS ==========
function handleView() {
  if (selectedRules.size === 0) {
    showStatusMessage('Please select at least one rule to view', 'warning');
    return;
  }

  disableEdit();
  showStatusMessage('Viewing selected rules in read-only mode', 'info');
}

function handleEdit() {
  if (selectedRules.size === 0) {
    showStatusMessage('Please select at least one rule to edit', 'warning');
    return;
  }

  isEditMode = true;
  enableFormFields();
  
  showStatusMessage('Edit mode enabled - modify rules and save', 'info');
}

function handleSave() {
  if (selectedRules.size === 0) {
    showStatusMessage('No rules selected to save', 'error');
    return;
  }

  const clientType = document.getElementById('clientType').value;
  const ruleType = document.getElementById('ruleType').value;

  // Simulate save
  console.log('Saving rules:', {
    clientType,
    ruleType,
    selectedRules: Array.from(selectedRules)
  });

  const currentUser = 'System User';
  const currentDateTime = new Date().toLocaleString();

  if (!document.getElementById('createdBy').value) {
    document.getElementById('createdBy').value = currentUser;
    document.getElementById('createdOn').value = currentDateTime;
  }

  document.getElementById('supervisedBy').value = currentUser;
  document.getElementById('supervisedOn').value = currentDateTime;

  isEditMode = false;
  disableEdit();

  showStatusMessage(`${selectedRules.size} rule(s) saved successfully`, 'success');
}

function handleCancel() {
  if (isEditMode) {
    if (confirm('Discard all changes?')) {
      isEditMode = false;
      disableEdit();
      showStatusMessage('Changes discarded', 'info');
    }
  } else {
    selectedRules.clear();
    loadRules();
    document.getElementById('selectAll').checked = false;
    showStatusMessage('Selection cleared', 'info');
  }
}

// ========== FORM MANAGEMENT ==========
function enableFormFields() {
  document.getElementById('clientType').disabled = false;
  document.getElementById('ruleType').disabled = false;
  
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
}

function disableEdit() {
  document.getElementById('clientType').disabled = true;
  document.getElementById('ruleType').disabled = true;
  
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  isEditMode = false;
}

// ========== STATUS MESSAGING ==========
function showStatusMessage(message, type = 'info') {
  const statusDiv = document.getElementById('statusMessage');
  
  let icon = '';
  switch(type) {
    case 'success':
      icon = '<i class="bi bi-check-circle"></i>';
      break;
    case 'error':
      icon = '<i class="bi bi-exclamation-triangle"></i>';
      break;
    case 'warning':
      icon = '<i class="bi bi-exclamation-circle"></i>';
      break;
    case 'info':
      icon = '<i class="bi bi-info-circle"></i>';
      break;
  }
  
  statusDiv.innerHTML = `${icon} <span>${message}</span>`;
  statusDiv.className = `status-message ${type} show`;
  
  setTimeout(() => {
    statusDiv.classList.remove('show');
  }, 5000);
}

// ========== KEYBOARD NAVIGATION ==========
document.addEventListener('keydown', function(e) {
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    if (isEditMode) {
      handleSave();
    }
  }
  
  if (e.key === 'Escape') {
    if (isEditMode) {
      handleCancel();
    }
  }
});
