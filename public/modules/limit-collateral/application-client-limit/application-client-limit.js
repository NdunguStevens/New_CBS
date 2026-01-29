// Application Client Limit - Kairo Banking Application

// ========== STATE MANAGEMENT ==========
let isEditMode = false;
let currentRecord = null;

// Branch cache for efficient lookups
const branchMap = new Map();

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  initializeForm();
  setupEventListeners();
});

function initializeForm() {
  // Auto-populate branch from session/user context
  const sessionBranchId = '0101'; // Replace with actual session data
  const sessionBranchName = 'Head Office'; // Replace with actual session data
  document.getElementById('branchId').value = sessionBranchId;
  document.getElementById('branchName').value = sessionBranchName;
  branchMap.set(sessionBranchId, sessionBranchName);
}

function setupEventListeners() {
  // Form submit prevention
  document.getElementById('clientLimitForm').addEventListener('submit', function(e) {
    e.preventDefault();
  });

  // Branch ID auto-populate
  const branchIdInput = document.getElementById('branchId');
  branchIdInput.addEventListener('blur', fetchBranchName);
  branchIdInput.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
      fetchBranchName();
    }
  });

  // Lookup button handler
  document.querySelectorAll('.btn-inline-search').forEach(button => {
    button.addEventListener('click', function() {
      const lookupType = this.getAttribute('data-lookup');
      handleLookup(lookupType);
    });
  });

  // Modal keyboard shortcuts
  document.addEventListener('keydown', function(e) {
    const modal = document.getElementById('branchSearchModal');
    if (modal && modal.style.display !== 'none') {
      if (e.key === 'Escape') {
        closeBranchSearch();
      } else if (e.key === 'Enter' && (e.target.id === 'searchBranchId' || e.target.id === 'searchBranchName')) {
        searchBranches();
      }
    }
  });
}

// ========== SIDEBAR TOGGLE ==========
function toggleSubmenu(button) {
  const submenu = button.nextElementSibling;
  button.classList.toggle('collapsed');
  submenu.classList.toggle('collapsed');
}

// ========== SEARCH FUNCTIONS ==========
function searchLimit() {
  showStatus('Searching for limit...', 'info');
  // Implement search functionality
  setTimeout(() => {
    showStatus('Limit search completed', 'success');
  }, 500);
}

function searchClient() {
  showStatus('Searching for client...', 'info');
  // Implement search functionality
  setTimeout(() => {
    showStatus('Client search completed', 'success');
  }, 500);
}

function searchCurrency() {
  showStatus('Searching for currency...', 'info');
  // Implement search functionality
  setTimeout(() => {
    showStatus('Currency search completed', 'success');
  }, 500);
}

// ========== NAVIGATION FUNCTIONS ==========
function navigatePrevious() {
  showStatus('Navigating to previous record...', 'info');
  // Implement navigation logic
}

function navigateNext() {
  showStatus('Navigating to next record...', 'info');
  // Implement navigation logic
}

// ========== ACTION FUNCTIONS ==========
function handleView() {
  showStatus('View mode activated', 'info');
  disableFields();
  isEditMode = false;
}

function handleAdd() {
  showStatus('Add mode activated', 'success');
  clearForm();
  enableFields();
  isEditMode = true;
}

function handleEdit() {
  if (!validateFormHasData()) {
    showStatus('No record to edit', 'error');
    return;
  }
  showStatus('Edit mode activated', 'success');
  enableFields();
  isEditMode = true;
}

function handleSave() {
  if (!validateForm()) {
    showStatus('Please fill all required fields', 'error');
    return;
  }
  
  showStatus('Saving client limit...', 'info');
  
  // Collect form data
  const formData = {
    branchId: document.getElementById('branchId').value,
    limitId: document.getElementById('limitId').value,
    clientId: document.getElementById('clientId').value,
    currencyId: document.getElementById('currencyId').value,
    limitType: document.getElementById('limitType').value,
    effectiveDate: document.getElementById('effectiveDate').value,
    expiryDate: document.getElementById('expiryDate').value,
    dpDefinition: document.getElementById('dpDefinition').value,
    appliedLimit: document.getElementById('appliedLimit').value,
    remarks: document.getElementById('remarks').value,
    referenceNo: document.getElementById('referenceNo').value
  };
  
  // Simulate API call
  setTimeout(() => {
    // Update audit fields
    const now = new Date().toLocaleString();
    const user = 'Admin';
    
    if (!currentRecord) {
      document.getElementById('createdBy').value = user;
      document.getElementById('createdOn').value = now;
    }
    
    document.getElementById('modifiedBy').value = user;
    document.getElementById('modifiedOn').value = now;
    document.getElementById('status').value = 'Active';
    
    currentRecord = formData;
    showStatus('Client limit saved successfully', 'success');
    disableFields();
    isEditMode = false;
  }, 1000);
}

function handleCancel() {
  if (isEditMode) {
    if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
      if (currentRecord) {
        loadRecord(currentRecord);
      } else {
        clearForm();
      }
      disableFields();
      isEditMode = false;
      showStatus('Changes cancelled', 'info');
    }
  } else {
    showStatus('No active changes to cancel', 'info');
  }
}

// ========== FORM MANAGEMENT ==========
function enableFields() {
  const form = document.getElementById('clientLimitForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  inputs.forEach(input => {
    if (input.id !== 'branchId') {
      input.disabled = false;
    }
  });
}

function disableFields() {
  const form = document.getElementById('clientLimitForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  inputs.forEach(input => {
    input.disabled = false; // Enable all fields
  });
}

function clearForm() {
  document.getElementById('clientLimitForm').reset();
  document.getElementById('branchId').value = '0101';
  
  // Clear audit fields
  document.getElementById('status').value = '';
  document.getElementById('withdrawnDate').value = '';
  document.getElementById('withdrawnReason').value = '';
  document.getElementById('createdBy').value = '';
  document.getElementById('createdOn').value = '';
  document.getElementById('modifiedBy').value = '';
  document.getElementById('modifiedOn').value = '';
  document.getElementById('supervisedBy').value = '';
  document.getElementById('supervisedOn').value = '';
  
  currentRecord = null;
}

function loadRecord(data) {
  document.getElementById('limitId').value = data.limitId || '';
  document.getElementById('clientId').value = data.clientId || '';
  document.getElementById('currencyId').value = data.currencyId || '';
  document.getElementById('limitType').value = data.limitType || '';
  document.getElementById('effectiveDate').value = data.effectiveDate || '';
  document.getElementById('expiryDate').value = data.expiryDate || '';
  document.getElementById('dpDefinition').value = data.dpDefinition || '';
  document.getElementById('appliedLimit').value = data.appliedLimit || '';
  document.getElementById('remarks').value = data.remarks || '';
  document.getElementById('referenceNo').value = data.referenceNo || '';
}

function validateForm() {
  const limitId = document.getElementById('limitId').value.trim();
  const clientId = document.getElementById('clientId').value.trim();
  const currencyId = document.getElementById('currencyId').value.trim();
  
  return limitId && clientId && currencyId;
}

function validateFormHasData() {
  const limitId = document.getElementById('limitId').value.trim();
  return limitId !== '';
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
  // Ctrl+S to Save
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    handleSave();
  }
  
  // Escape to Cancel
  if (e.key === 'Escape') {
    handleCancel();
  }
  
  // Ctrl+N for New/Add
  if (e.ctrlKey && e.key === 'n') {
    e.preventDefault();
    handleAdd();
  }
  
  // Ctrl+E for Edit
  if (e.ctrlKey && e.key === 'e') {
    e.preventDefault();
    handleEdit();
  }
});

// ========== BRANCH SEARCH FUNCTIONS ==========
/**
 * Handle lookup button clicks
 */
function handleLookup(type) {
  if (type === 'branch') {
    openBranchSearch();
  }
}

/**
 * Fetch branch name when user tabs out of Branch ID field
 */
async function fetchBranchName() {
  const branchIdInput = document.getElementById('branchId');
  const branchNameInput = document.getElementById('branchName');
  const branchId = branchIdInput.value.trim();
  
  if (!branchId) {
    branchNameInput.value = '';
    return;
  }
  
  // Check cache first
  if (branchMap.has(branchId)) {
    branchNameInput.value = branchMap.get(branchId);
    return;
  }
  
  try {
    // Use tradeFinanceService or LookupService to fetch branch
    let branches = [];
    
    if (typeof tradeFinanceService !== 'undefined') {
      const response = await tradeFinanceService.searchBranches(branchId, '');
      branches = response?.data || response?.Details || response || [];
    } else if (typeof LookupService !== 'undefined') {
      const response = await LookupService.getBranches();
      branches = response?.data || response || [];
      branches = branches.filter(b => b.BranchID === branchId || b.BRANCH_ID === branchId);
    }
    
    if (branches.length > 0) {
      const branch = branches[0];
      const branchName = branch.BranchName || branch.BRANCH_NAME || '';
      branchNameInput.value = branchName;
      branchMap.set(branchId, branchName);
    } else {
      branchNameInput.value = '';
      showStatus('Branch not found', 'error');
    }
  } catch (error) {
    console.error('Error fetching branch:', error);
    branchNameInput.value = '';
    showStatus('Error fetching branch details', 'error');
  }
}

/**
 * Open branch search modal
 */
function openBranchSearch() {
  const modal = document.getElementById('branchSearchModal');
  modal.style.display = 'flex';
  document.getElementById('searchBranchId').focus();
}

/**
 * Close branch search modal
 */
function closeBranchSearch() {
  const modal = document.getElementById('branchSearchModal');
  modal.style.display = 'none';
  document.getElementById('searchBranchId').value = '';
  document.getElementById('searchBranchName').value = '';
  document.getElementById('branchResultsBody').innerHTML = '<tr><td colspan="3" class="no-results">Click Search to load branches</td></tr>';
}

/**
 * Search for branches based on filters
 */
async function searchBranches() {
  const branchId = document.getElementById('searchBranchId').value.trim();
  const branchName = document.getElementById('searchBranchName').value.trim();
  const resultsBody = document.getElementById('branchResultsBody');
  
  resultsBody.innerHTML = '<tr><td colspan="3" class="no-results">Searching...</td></tr>';
  
  try {
    let branches = [];
    
    // Use tradeFinanceService or fallback to LookupService
    if (typeof tradeFinanceService !== 'undefined') {
      const response = await tradeFinanceService.searchBranches(branchId, branchName);
      branches = response?.data || response?.Details || response || [];
    } else if (typeof LookupService !== 'undefined') {
      const response = await LookupService.getBranches();
      branches = response?.data || response || [];
      
      // Filter by search criteria
      if (branchId) {
        branches = branches.filter(b => 
          (b.BranchID || b.BRANCH_ID || '').toString().toLowerCase().includes(branchId.toLowerCase())
        );
      }
      if (branchName) {
        branches = branches.filter(b => 
          (b.BranchName || b.BRANCH_NAME || '').toLowerCase().includes(branchName.toLowerCase())
        );
      }
    }
    
    if (branches.length === 0) {
      resultsBody.innerHTML = '<tr><td colspan="3" class="no-results">No branches found</td></tr>';
      return;
    }
    
    // Populate results table
    resultsBody.innerHTML = branches.map(branch => {
      const id = escapeHtml(branch.BranchID || branch.BRANCH_ID || '');
      const name = escapeHtml(branch.BranchName || branch.BRANCH_NAME || '');
      const regionId = escapeHtml(branch.RegionID || branch.REGION_ID || '');
      
      return `
        <tr onclick="selectBranch('${id}', '${name}')">
          <td>${id}</td>
          <td>${name}</td>
          <td>${regionId}</td>
        </tr>
      `;
    }).join('');
    
    // Cache results
    branches.forEach(branch => {
      const id = branch.BranchID || branch.BRANCH_ID || '';
      const name = branch.BranchName || branch.BRANCH_NAME || '';
      if (id && name) {
        branchMap.set(id, name);
      }
    });
    
  } catch (error) {
    console.error('Error searching branches:', error);
    resultsBody.innerHTML = '<tr><td colspan="3" class="no-results">Error loading branches</td></tr>';
    showStatus('Error searching branches', 'error');
  }
}

/**
 * Select a branch from search results
 */
function selectBranch(branchId, branchName) {
  document.getElementById('branchId').value = branchId;
  document.getElementById('branchName').value = branchName;
  branchMap.set(branchId, branchName);
  closeBranchSearch();
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ========== MODAL FUNCTIONS ==========
/**
 * Open Limit Client Details Modal
 */
function openLimitClientDetailsModal() {
  // Check if we're in an iframe (inside dashboard modal)
  if (window.parent && window.parent !== window) {
    // We're inside dashboard, trigger modal from parent
    window.parent.postMessage({
      action: 'openModal',
      modalId: 'limitClientDetailsModal'
    }, '*');
  } else {
    // Standalone - open in new window or show message
    window.open('limit-client-details.html', 'Limit Client Details', 'width=1400,height=900');
  }
}
