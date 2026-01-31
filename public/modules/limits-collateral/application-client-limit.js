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
  enableClientLimitFields();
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
  openLimitSearch();
}

function searchClient() {
  openClientSearch();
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
  enableClientLimitFields();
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
      const modifiedOnCheckbox = document.getElementById('chkModifiedOn');
      const supervisedByCheckbox = document.getElementById('chkSupervisedBy');
      const supervisedOnCheckbox = document.getElementById('chkSupervisedOn');
      const withdrawnDateCheckbox = document.getElementById('chkWithdrawnDate');
      if (modifiedOnCheckbox) modifiedOnCheckbox.checked = false;
      if (supervisedByCheckbox) supervisedByCheckbox.checked = false;
      if (supervisedOnCheckbox) supervisedOnCheckbox.checked = false;
      if (withdrawnDateCheckbox) withdrawnDateCheckbox.checked = false;
    }

    // Mark as modified when saving an existing record
    if (currentRecord) {
      const modifiedOnCheckbox = document.getElementById('chkModifiedOn');
      if (modifiedOnCheckbox) modifiedOnCheckbox.checked = true;
    }
    document.getElementById('status').value = 'Active';
    
    currentRecord = formData;
    showStatus('Client limit saved successfully', 'success');
    enableClientLimitFields();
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
      enableClientLimitFields();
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

function enableClientLimitFields() {
  // Enable only Client Limit Details section fields, keep Behind The Scene disabled
  const clientLimitInputs = [
    'branchId', 'branchName', 'referenceNo', 'limitId', 'clientId', 'currencyId',
    'limitType', 'effectiveDate', 'expiryDate', 'dpDefinition', 'appliedLimit', 'remarks'
  ];
  
  clientLimitInputs.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field && fieldId !== 'branchName') { // branchName should remain readonly
      field.disabled = false;
    }
  });
  
  // Keep Behind The Scene fields disabled (read-only)
  const behindSceneInputs = [
    'status', 'withdrawnDate', 'withdrawnReason', 'createdBy', 'createdOn',
    'chkWithdrawnDate', 'chkSupervisedBy', 'chkModifiedOn', 'chkSupervisedOn'
  ];
  
  behindSceneInputs.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) {
      field.disabled = true;
    }
  });
}

function disableFields() {
  // Disable all form fields except readonly ones
  const form = document.getElementById('clientLimitForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  inputs.forEach(input => {
    input.disabled = true;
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

  const modifiedOnCheckbox = document.getElementById('chkModifiedOn');
  const supervisedByCheckbox = document.getElementById('chkSupervisedBy');
  const supervisedOnCheckbox = document.getElementById('chkSupervisedOn');
  const withdrawnDateCheckbox = document.getElementById('chkWithdrawnDate');
  if (modifiedOnCheckbox) modifiedOnCheckbox.checked = false;
  if (supervisedByCheckbox) supervisedByCheckbox.checked = false;
  if (supervisedOnCheckbox) supervisedOnCheckbox.checked = false;
  if (withdrawnDateCheckbox) withdrawnDateCheckbox.checked = false;
  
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
  const limitType = document.getElementById('limitType').value.trim();
  const effectiveDate = document.getElementById('effectiveDate').value.trim();
  const dpDefinition = document.getElementById('dpDefinition').value.trim();
  
  return limitId && clientId && currencyId && limitType && effectiveDate && dpDefinition;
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
  console.log('[ApplicationClientLimit] Opening branch search modal...');
  const modal = document.getElementById('branchSearchModal');
  if (modal) {
    modal.style.display = 'flex';
    // Clear previous search
    document.getElementById('searchBranchId').value = '';
    document.getElementById('searchBranchName').value = '';
    console.log('[ApplicationClientLimit] Modal opened, calling searchBranches()...');
    // Auto-load all branches
    searchBranches();
  } else {
    console.error('[ApplicationClientLimit] Branch search modal not found!');
  }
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
  console.log('[ApplicationClientLimit] searchBranches() called');
  const branchId = document.getElementById('searchBranchId').value.trim();
  const branchName = document.getElementById('searchBranchName').value.trim();
  const resultsBody = document.getElementById('branchResultsBody');
  
  console.log('[ApplicationClientLimit] Search criteria:', { branchId, branchName });
  
  resultsBody.innerHTML = '<tr><td colspan="3" class="no-results">Searching...</td></tr>';
  
  try {
    // Ensure service is available
    console.log('[ApplicationClientLimit] Checking services...', {
      tradeFinanceService: typeof window.tradeFinanceService,
      searchBranches: typeof window.tradeFinanceService?.searchBranches,
      LookupService: typeof window.LookupService,
      getBranches: typeof window.LookupService?.getBranches
    });
    
    if (!window.tradeFinanceService?.searchBranches && !window.LookupService?.getBranches) {
      console.error('[ApplicationClientLimit] No branch service available!');
      resultsBody.innerHTML = '<tr><td colspan="3" class="no-results" style="color: #E74C3C;">Service not available</td></tr>';
      return;
    }

    let response;
    
    // Try tradeFinanceService first
    try {
      if (window.tradeFinanceService?.searchBranches) {
        console.log('[ApplicationClientLimit] Using tradeFinanceService.searchBranches({ BankID: "00" })');
        response = await window.tradeFinanceService.searchBranches({ BankID: "00" });
      } else if (window.LookupService?.getBranches) {
        console.log('[ApplicationClientLimit] Using LookupService.getBranches({ BankID: "00" })');
        response = await window.LookupService.getBranches({ BankID: "00" });
      }
    } catch (apiError) {
      console.error('[ApplicationClientLimit] API call failed:', apiError);
      resultsBody.innerHTML = '<tr><td colspan="3" class="no-results" style="color: #E74C3C;">Failed to load branches. Please check API connection.</td></tr>';
      showStatus('Failed to load branches from API', 'error');
      return;
    }
    
    console.log('[ApplicationClientLimit] Branch search raw response:', response);
    console.log('[ApplicationClientLimit] Response type:', typeof response);
    console.log('[ApplicationClientLimit] Response keys:', response ? Object.keys(response) : 'null');

    // Extract branches array - try all possible locations
    let branches = [];
    
    if (Array.isArray(response)) {
      console.log('[ApplicationClientLimit] Response is direct array');
      branches = response;
    } else if (response?.Details && Array.isArray(response.Details)) {
      console.log('[ApplicationClientLimit] Using response.Details');
      branches = response.Details;
    } else if (response?.data && Array.isArray(response.data)) {
      console.log('[ApplicationClientLimit] Using response.data');
      branches = response.data;
    } else if (response?.Details01 && Array.isArray(response.Details01)) {
      console.log('[ApplicationClientLimit] Using response.Details01');
      branches = response.Details01;
    } else if (response?.data?.Details && Array.isArray(response.data.Details)) {
      console.log('[ApplicationClientLimit] Using response.data.Details');
      branches = response.data.Details;
    }

    console.log('[ApplicationClientLimit] Extracted branches:', branches);
    console.log('[ApplicationClientLimit] Branches is array:', Array.isArray(branches));
    console.log('[ApplicationClientLimit] Branches count:', branches?.length || 0);
    
    // Ensure branches is always an array
    if (!Array.isArray(branches)) {
      console.error('[ApplicationClientLimit] Branches is not an array, setting to empty array');
      branches = [];
    }
    
    if (branches.length > 0) {
      console.log('[ApplicationClientLimit] First branch sample:', branches[0]);
      console.log('[ApplicationClientLimit] First branch keys:', Object.keys(branches[0]));
    }

    // Filter by search criteria
    if (branchId) {
      const lowerSearchId = branchId.toLowerCase();
      branches = branches.filter(b => 
        (b.OurBranchID || '').toLowerCase().includes(lowerSearchId) ||
        (b.BranchID || '').toLowerCase().includes(lowerSearchId)
      );
    }

    if (branchName) {
      const lowerSearchName = branchName.toLowerCase();
      branches = branches.filter(b => 
        (b.BranchName || '').toLowerCase().includes(lowerSearchName)
      );
    }
    
    if (branches.length === 0) {
      resultsBody.innerHTML = '<tr><td colspan="3" class="no-results">No branches found</td></tr>';
      return;
    }
    
    // Populate results table
    resultsBody.innerHTML = branches.map(branch => {
      const id = escapeHtml(branch.OurBranchID || branch.BranchID || '');
      const name = escapeHtml(branch.BranchName || '');
      const regionId = escapeHtml(branch.RegionID || '');
      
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
      const id = branch.OurBranchID || branch.BranchID || '';
      const name = branch.BranchName || '';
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
// ========== LIMIT SEARCH FUNCTIONS ==========
let limitSearchResults = [];
let selectedLimitIndex = -1;
let selectedLimitRecord = null;

function openLimitSearch() {
  const modal = document.getElementById('limitSearchModal');
  if (modal) {
    modal.style.display = 'flex';
    // Auto-load with empty search
    searchLimits();
  }
}

function closeLimitSearch() {
  const modal = document.getElementById('limitSearchModal');
  modal.style.display = 'none';
  // Clear search fields
  document.getElementById('searchLimitId').value = '';
  document.getElementById('searchLimitClientId').value = '';
  document.getElementById('searchLimitName').value = '';
  // Reset state
  limitSearchResults = [];
  selectedLimitIndex = -1;
  selectedLimitRecord = null;
  document.getElementById('limitOk').disabled = true;
}

function clearLimitSearch() {
  document.getElementById('searchLimitId').value = '';
  document.getElementById('searchLimitClientId').value = '';
  document.getElementById('searchLimitName').value = '';
  limitSearchResults = [];
  selectedLimitIndex = -1;
  selectedLimitRecord = null;
  document.getElementById('limitOk').disabled = true;
  document.getElementById('limitResults').style.display = 'none';
  document.getElementById('limitEmpty').style.display = 'none';
  document.getElementById('limitResultsCount').textContent = '';
}

function searchLimits() {
  const limitId = document.getElementById('searchLimitId').value.trim();
  const clientId = document.getElementById('searchLimitClientId').value.trim();
  const name = document.getElementById('searchLimitName').value.trim();
  
  const loadingDiv = document.getElementById('limitLoading');
  const emptyDiv = document.getElementById('limitEmpty');
  const resultsDiv = document.getElementById('limitResults');
  const countEl = document.getElementById('limitResultsCount');
  
  loadingDiv.style.display = 'block';
  emptyDiv.style.display = 'none';
  resultsDiv.style.display = 'none';
  
  // Mock data for demonstration
  setTimeout(() => {
    const mockLimits = [
      { limitId: 'LMT001', clientId: 'CLI001', clientName: 'ABC Corporation', limitType: 'OVERDRAFT', amount: '50000.00' },
      { limitId: 'LMT002', clientId: 'CLI002', clientName: 'XYZ Limited', limitType: 'LOAN', amount: '100000.00' },
      { limitId: 'LMT003', clientId: 'CLI003', clientName: 'DEF Industries', limitType: 'GUARANTEE', amount: '75000.00' }
    ];
    
    // Filter results based on search criteria
    let filteredLimits = mockLimits;
    if (limitId) {
      filteredLimits = filteredLimits.filter(limit => 
        limit.limitId.toLowerCase().includes(limitId.toLowerCase())
      );
    }
    if (clientId) {
      filteredLimits = filteredLimits.filter(limit => 
        limit.clientId.toLowerCase().includes(clientId.toLowerCase())
      );
    }
    if (name) {
      filteredLimits = filteredLimits.filter(limit => 
        limit.clientName.toLowerCase().includes(name.toLowerCase())
      );
    }
    
    loadingDiv.style.display = 'none';
    
    if (filteredLimits.length === 0) {
      emptyDiv.style.display = 'block';
      countEl.textContent = '';
      return;
    }
    
    limitSearchResults = filteredLimits;
    countEl.textContent = `${filteredLimits.length} record${filteredLimits.length !== 1 ? 's' : ''}`;
    
    displayLimitResults(filteredLimits);
    resultsDiv.style.display = 'block';
  }, 500);
}

function displayLimitResults(limits) {
  const resultsDiv = document.getElementById('limitResults');
  
  let tableHtml = `
    <div class="results-table-container">
      <div class="results-table-scroll">
        <table class="results-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Limit ID</th>
              <th>Client ID</th>
              <th>Client Name</th>
              <th>Type</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
  `;
  
  limits.forEach((limit, index) => {
    tableHtml += `
      <tr onclick="selectLimitRow(${index})" class="${index === selectedLimitIndex ? 'selected' : ''}">
        <td style="text-align: center; font-weight: 600;">${index + 1}</td>
        <td>${escapeHtml(limit.limitId)}</td>
        <td>${escapeHtml(limit.clientId)}</td>
        <td>${escapeHtml(limit.clientName)}</td>
        <td>${escapeHtml(limit.limitType)}</td>
        <td style="text-align: right;">${escapeHtml(limit.amount)}</td>
      </tr>
    `;
  });
  
  tableHtml += `
          </tbody>
        </table>
      </div>
    </div>
  `;
  
  resultsDiv.innerHTML = tableHtml;
}

function selectLimitRow(index) {
  selectedLimitIndex = index;
  selectedLimitRecord = limitSearchResults[index];
  
  // Update UI to highlight selected row
  const rows = document.querySelectorAll('#limitResults tbody tr');
  rows.forEach((row, i) => {
    if (i === index) {
      row.classList.add('selected');
    } else {
      row.classList.remove('selected');
    }
  });
  
  // Enable OK button and update navigation
  document.getElementById('limitOk').disabled = false;
  updateLimitNavigation();
}

function updateLimitNavigation() {
  const prevBtn = document.getElementById('limitPrev');
  const nextBtn = document.getElementById('limitNext');
  
  prevBtn.disabled = selectedLimitIndex <= 0;
  nextBtn.disabled = selectedLimitIndex >= limitSearchResults.length - 1;
}

function navigateLimitPrevious() {
  if (selectedLimitIndex > 0) {
    selectLimitRow(selectedLimitIndex - 1);
  }
}

function navigateLimitNext() {
  if (selectedLimitIndex < limitSearchResults.length - 1) {
    selectLimitRow(selectedLimitIndex + 1);
  }
}

function selectLimit() {
  if (selectedLimitRecord) {
    // Populate form fields
    document.getElementById('limitId').value = selectedLimitRecord.limitId;
    document.getElementById('clientId').value = selectedLimitRecord.clientId;
    
    closeLimitSearch();
    showStatus(`Selected limit: ${selectedLimitRecord.limitId}`, 'success');
  }
}

// ========== CLIENT SEARCH FUNCTIONS ==========
let clientSearchResults = [];
let selectedClientIndex = -1;
let selectedClientRecord = null;

function openClientSearch() {
  const modal = document.getElementById('clientSearchModal');
  if (modal) {
    modal.style.display = 'flex';
    // Auto-load with empty search
    searchClients();
  }
}

function closeClientSearch() {
  const modal = document.getElementById('clientSearchModal');
  modal.style.display = 'none';
  // Clear search fields
  document.getElementById('searchClientId').value = '';
  document.getElementById('searchClientName').value = '';
  // Reset state
  clientSearchResults = [];
  selectedClientIndex = -1;
  selectedClientRecord = null;
  document.getElementById('clientOk').disabled = true;
}

function clearClientSearch() {
  document.getElementById('searchClientId').value = '';
  document.getElementById('searchClientName').value = '';
  clientSearchResults = [];
  selectedClientIndex = -1;
  selectedClientRecord = null;
  document.getElementById('clientOk').disabled = true;
  document.getElementById('clientResults').style.display = 'none';
  document.getElementById('clientEmpty').style.display = 'none';
  document.getElementById('clientResultsCount').textContent = '';
}

function searchClients() {
  const clientId = document.getElementById('searchClientId').value.trim();
  const clientName = document.getElementById('searchClientName').value.trim();
  
  const loadingDiv = document.getElementById('clientLoading');
  const emptyDiv = document.getElementById('clientEmpty');
  const resultsDiv = document.getElementById('clientResults');
  const countEl = document.getElementById('clientResultsCount');
  
  loadingDiv.style.display = 'block';
  emptyDiv.style.display = 'none';
  resultsDiv.style.display = 'none';
  
  // Mock data for demonstration
  setTimeout(() => {
    const mockClients = [
      { clientId: 'CLI001', clientName: 'ABC Corporation', clientType: 'Corporate', status: 'Active' },
      { clientId: 'CLI002', clientName: 'XYZ Limited', clientType: 'SME', status: 'Active' },
      { clientId: 'CLI003', clientName: 'DEF Industries', clientType: 'Corporate', status: 'Active' },
      { clientId: 'CLI004', clientName: 'Individual Client', clientType: 'Individual', status: 'Active' }
    ];
    
    // Filter results based on search criteria
    let filteredClients = mockClients;
    if (clientId) {
      filteredClients = filteredClients.filter(client => 
        client.clientId.toLowerCase().includes(clientId.toLowerCase())
      );
    }
    if (clientName) {
      filteredClients = filteredClients.filter(client => 
        client.clientName.toLowerCase().includes(clientName.toLowerCase())
      );
    }
    
    loadingDiv.style.display = 'none';
    
    if (filteredClients.length === 0) {
      emptyDiv.style.display = 'block';
      countEl.textContent = '';
      return;
    }
    
    clientSearchResults = filteredClients;
    countEl.textContent = `${filteredClients.length} record${filteredClients.length !== 1 ? 's' : ''}`;
    
    displayClientResults(filteredClients);
    resultsDiv.style.display = 'block';
  }, 500);
}

function displayClientResults(clients) {
  const resultsDiv = document.getElementById('clientResults');
  
  let tableHtml = `
    <div class="results-table-container">
      <div class="results-table-scroll">
        <table class="results-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Client ID</th>
              <th>Client Name</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
  `;
  
  clients.forEach((client, index) => {
    tableHtml += `
      <tr onclick="selectClientRow(${index})" class="${index === selectedClientIndex ? 'selected' : ''}">
        <td style="text-align: center; font-weight: 600;">${index + 1}</td>
        <td>${escapeHtml(client.clientId)}</td>
        <td>${escapeHtml(client.clientName)}</td>
        <td>${escapeHtml(client.clientType)}</td>
        <td>${escapeHtml(client.status)}</td>
      </tr>
    `;
  });
  
  tableHtml += `
          </tbody>
        </table>
      </div>
    </div>
  `;
  
  resultsDiv.innerHTML = tableHtml;
}

function selectClientRow(index) {
  selectedClientIndex = index;
  selectedClientRecord = clientSearchResults[index];
  
  // Update UI to highlight selected row
  const rows = document.querySelectorAll('#clientResults tbody tr');
  rows.forEach((row, i) => {
    if (i === index) {
      row.classList.add('selected');
    } else {
      row.classList.remove('selected');
    }
  });
  
  // Enable OK button and update navigation
  document.getElementById('clientOk').disabled = false;
  updateClientNavigation();
}

function updateClientNavigation() {
  const prevBtn = document.getElementById('clientPrev');
  const nextBtn = document.getElementById('clientNext');
  
  prevBtn.disabled = selectedClientIndex <= 0;
  nextBtn.disabled = selectedClientIndex >= clientSearchResults.length - 1;
}

function navigateClientPrevious() {
  if (selectedClientIndex > 0) {
    selectClientRow(selectedClientIndex - 1);
  }
}

function navigateClientNext() {
  if (selectedClientIndex < clientSearchResults.length - 1) {
    selectClientRow(selectedClientIndex + 1);
  }
}

function selectClient() {
  if (selectedClientRecord) {
    // Populate form fields
    document.getElementById('clientId').value = selectedClientRecord.clientId;
    
    closeClientSearch();
    showStatus(`Selected client: ${selectedClientRecord.clientName}`, 'success');
  }
}

/**
 * Open Limit Client Details Modal
 */
function openLimitClientDetailsModal() {
  openCollateralDetails();
}

// ========== COLLATERAL DETAILS MODAL FUNCTIONS ==========
let collateralItems = [];
let selectedCollateralIndex = -1;

function openCollateralDetails() {
  const modal = document.getElementById('collateralDetailsModal');
  if (modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
    loadCollateralData();
    
    // Add event listeners for closing modal
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        closeCollateralDetails();
      }
    });
    
    // Add escape key listener
    document.addEventListener('keydown', handleCollateralEscapeKey);
  }
}

function closeCollateralDetails() {
  const modal = document.getElementById('collateralDetailsModal');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto'; // Restore background scrolling
    clearCollateralForm();
    
    // Remove event listener
    document.removeEventListener('keydown', handleCollateralEscapeKey);
  }
}

function handleCollateralEscapeKey(e) {
  if (e.key === 'Escape') {
    closeCollateralDetails();
  }
}

function loadCollateralData() {
  // Pre-populate with existing data if available
  // This would typically come from an API call
  const mockData = {
    collateralId: '',
    collateralReferenceNo: '',
    apportionedRatio: '',
    margin: '',
    apportionedValue: '',
    apportionedCollateralValue: '',
    assignedDate: ''
  };
  
  // Populate form fields
  Object.keys(mockData).forEach(key => {
    const field = document.getElementById(key);
    if (field) {
      field.value = mockData[key];
    }
  });
  
  // Load collateral items table
  refreshCollateralTable();
}

function clearCollateralForm() {
  const form = document.getElementById('collateralDetailsForm');
  if (form) {
    form.reset();
  }
  collateralItems = [];
  selectedCollateralIndex = -1;
  refreshCollateralTable();
}

function searchCollateral() {
  // Implement collateral search functionality
  showStatus('Collateral search not implemented yet', 'info');
}

function addCollateralItem() {
  const collateralId = document.getElementById('collateralId').value.trim();
  const referenceNo = document.getElementById('collateralReferenceNo').value.trim();
  const apportionedRatio = document.getElementById('apportionedRatio').value.trim();
  const margin = document.getElementById('margin').value.trim();
  const apportionedValue = document.getElementById('apportionedValue').value.trim();
  
  if (!collateralId || !apportionedRatio || !margin) {
    showStatus('Please fill required fields: Collateral ID, Apportioned Ratio, Margin', 'error');
    return;
  }
  
  // Calculate net collateral value
  const netValue = (parseFloat(apportionedValue) || 0) * (1 - (parseFloat(margin) || 0) / 100);
  
  const newItem = {
    collateralId,
    referenceNo,
    apportionedRatio: parseFloat(apportionedRatio),
    apportionedValue: parseFloat(apportionedValue) || 0,
    margin: parseFloat(margin),
    netCollateralValue: netValue.toFixed(2)
  };
  
  collateralItems.push(newItem);
  refreshCollateralTable();
  clearCollateralFormFields();
  showStatus('Collateral item added successfully', 'success');
}

function alterCollateralItem() {
  if (selectedCollateralIndex >= 0 && collateralItems[selectedCollateralIndex]) {
    const item = collateralItems[selectedCollateralIndex];
    
    // Populate form with selected item data
    document.getElementById('collateralId').value = item.collateralId;
    document.getElementById('collateralReferenceNo').value = item.referenceNo;
    document.getElementById('apportionedRatio').value = item.apportionedRatio;
    document.getElementById('margin').value = item.margin;
    document.getElementById('apportionedValue').value = item.apportionedValue;
    
    showStatus('Item loaded for editing', 'info');
  } else {
    showStatus('Please select an item to alter', 'error');
  }
}

function updateCollateralItem() {
  if (selectedCollateralIndex >= 0 && collateralItems[selectedCollateralIndex]) {
    const collateralId = document.getElementById('collateralId').value.trim();
    const referenceNo = document.getElementById('collateralReferenceNo').value.trim();
    const apportionedRatio = document.getElementById('apportionedRatio').value.trim();
    const margin = document.getElementById('margin').value.trim();
    const apportionedValue = document.getElementById('apportionedValue').value.trim();
    
    if (!collateralId || !apportionedRatio || !margin) {
      showStatus('Please fill required fields: Collateral ID, Apportioned Ratio, Margin', 'error');
      return;
    }
    
    // Calculate net collateral value
    const netValue = (parseFloat(apportionedValue) || 0) * (1 - (parseFloat(margin) || 0) / 100);
    
    // Update the item
    collateralItems[selectedCollateralIndex] = {
      collateralId,
      referenceNo,
      apportionedRatio: parseFloat(apportionedRatio),
      apportionedValue: parseFloat(apportionedValue) || 0,
      margin: parseFloat(margin),
      netCollateralValue: netValue.toFixed(2)
    };
    
    refreshCollateralTable();
    clearCollateralFormFields();
    selectedCollateralIndex = -1;
    showStatus('Collateral item updated successfully', 'success');
  } else {
    showStatus('Please select an item to update', 'error');
  }
}

function removeCollateralItem() {
  if (selectedCollateralIndex >= 0 && collateralItems[selectedCollateralIndex]) {
    if (confirm('Are you sure you want to remove this collateral item?')) {
      collateralItems.splice(selectedCollateralIndex, 1);
      refreshCollateralTable();
      clearCollateralFormFields();
      selectedCollateralIndex = -1;
      showStatus('Collateral item removed successfully', 'success');
    }
  } else {
    showStatus('Please select an item to remove', 'error');
  }
}

function clearCollateralTable() {
  if (confirm('Are you sure you want to clear all collateral items?')) {
    collateralItems = [];
    refreshCollateralTable();
    clearCollateralFormFields();
    selectedCollateralIndex = -1;
    showStatus('All collateral items cleared', 'success');
  }
}

function withdrawCollateralItem() {
  if (selectedCollateralIndex >= 0 && collateralItems[selectedCollateralIndex]) {
    if (confirm('Are you sure you want to withdraw this collateral item?')) {
      // Mark as withdrawn (you might want to keep a record instead of removing)
      collateralItems[selectedCollateralIndex].status = 'withdrawn';
      refreshCollateralTable();
      selectedCollateralIndex = -1;
      showStatus('Collateral item withdrawn', 'success');
    }
  } else {
    showStatus('Please select an item to withdraw', 'error');
  }
}

function selectCollateralRow(index) {
  selectedCollateralIndex = index;
  
  // Update UI to highlight selected row
  const rows = document.querySelectorAll('#collateralTableBody tr');
  rows.forEach((row, i) => {
    if (i === index) {
      row.classList.add('selected');
    } else {
      row.classList.remove('selected');
    }
  });
}

function refreshCollateralTable() {
  const tbody = document.getElementById('collateralTableBody');
  if (!tbody) return;
  
  if (collateralItems.length === 0) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="6">No records to display.</td></tr>';
    return;
  }
  
  let tableHtml = '';
  collateralItems.forEach((item, index) => {
    const statusClass = item.status === 'withdrawn' ? 'withdrawn' : '';
    tableHtml += `
      <tr onclick="selectCollateralRow(${index})" class="${index === selectedCollateralIndex ? 'selected' : ''} ${statusClass}">
        <td>${escapeHtml(item.collateralId)}</td>
        <td>${escapeHtml(item.referenceNo)}</td>
        <td class="text-right">${item.apportionedRatio}%</td>
        <td class="text-right">${formatCurrency(item.apportionedValue)}</td>
        <td class="text-right">${item.margin}%</td>
        <td class="text-right">${formatCurrency(item.netCollateralValue)}</td>
      </tr>
    `;
  });
  
  tbody.innerHTML = tableHtml;
}

/**
 * Format currency values with proper formatting
 */
function formatCurrency(value) {
  const numValue = parseFloat(value) || 0;
  return numValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function clearCollateralFormFields() {
  // Clear all collateral form fields
  const fieldsToClear = [
    'collateralId', 'collateralReferenceNo', 'apportionedRatio', 
    'margin', 'apportionedValue', 'apportionedCollateralValue',
    'netCollateralValue', 'assignedDate',
    // Owner Details
    'collateralOwner', 'collateralOwnerName', 'limitCollateralValue',
    'usedCollateralValue', 'collateralType', 'collateralValue',
    'collateralStatus', 'collateralWithdrawnReason', 'collateralWithdrawnDate',
    // Behind The Scene
    'collateralCreatedBy', 'collateralModifiedBy', 'collateralSupervisedBy',
    'collateralCreatedOn', 'collateralModifiedOn', 'collateralSupervisedOn'
  ];
  
  fieldsToClear.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) {
      field.value = '';
    }
  });
}

function saveCollateralDetails() {
  // Validate and save collateral details
  const formData = {
    collateralId: document.getElementById('collateralId').value,
    collateralReferenceNo: document.getElementById('collateralReferenceNo').value,
    apportionedRatio: document.getElementById('apportionedRatio').value,
    margin: document.getElementById('margin').value,
    apportionedValue: document.getElementById('apportionedValue').value,
    apportionedCollateralValue: document.getElementById('apportionedCollateralValue').value,
    assignedDate: document.getElementById('assignedDate').value,
    netCollateralValue: document.getElementById('netCollateralValue')?.value || '',
    // Owner Details
    collateralOwner: document.getElementById('collateralOwner')?.value || '',
    limitCollateralValue: document.getElementById('limitCollateralValue')?.value || '',
    usedCollateralValue: document.getElementById('usedCollateralValue')?.value || '',
    collateralType: document.getElementById('collateralType')?.value || '',
    collateralValue: document.getElementById('collateralValue')?.value || '',
    collateralStatus: document.getElementById('collateralStatus')?.value || '',
    withdrawnReason: document.getElementById('collateralWithdrawnReason')?.value || '',
    withdrawnDate: document.getElementById('collateralWithdrawnDate')?.value || '',
    collateralItems: collateralItems
  };
  
  // Simulate API call
  showStatus('Saving collateral details...', 'info');
  setTimeout(() => {
    showStatus('Collateral details saved successfully', 'success');
    closeCollateralDetails();
  }, 1000);
}

/**
 * Add a new collateral record - enables form fields for entry
 */
function addCollateralRecord() {
  // Enable editable fields for new entry
  enableCollateralFormFields();
  clearCollateralFormFields();
  
  // Reset selection
  selectedCollateralIndex = -1;
  
  showStatus('Enter new collateral details', 'info');
}

/**
 * Edit selected collateral record
 */
function editCollateralRecord() {
  if (selectedCollateralIndex < 0 || !collateralItems[selectedCollateralIndex]) {
    showStatus('Please select a collateral item to edit', 'warning');
    return;
  }
  
  enableCollateralFormFields();
  showStatus('Editing collateral record', 'info');
}

/**
 * Cancel any unsaved changes
 */
function cancelCollateralChanges() {
  // Restore previous values if editing
  if (selectedCollateralIndex >= 0 && collateralItems[selectedCollateralIndex]) {
    const item = collateralItems[selectedCollateralIndex];
    populateCollateralForm(item);
  } else {
    clearCollateralFormFields();
  }
  
  disableCollateralFormFields();
  showStatus('Changes cancelled', 'info');
}

/**
 * Enable form fields for editing
 */
function enableCollateralFormFields() {
  const editableFields = [
    'collateralId', 'collateralReferenceNo', 'apportionedRatio', 
    'margin', 'apportionedValue', 'assignedDate'
  ];
  
  editableFields.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) {
      field.removeAttribute('readonly');
      field.removeAttribute('disabled');
    }
  });
}

/**
 * Disable form fields after save/cancel
 */
function disableCollateralFormFields() {
  const editableFields = [
    'apportionedRatio', 'margin', 'apportionedValue', 'assignedDate'
  ];
  
  editableFields.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) {
      field.setAttribute('readonly', true);
    }
  });
}

/**
 * Populate collateral form with item data
 */
function populateCollateralForm(item) {
  if (!item) return;
  
  const fieldMap = {
    'collateralId': item.collateralId,
    'collateralReferenceNo': item.referenceNo,
    'apportionedRatio': item.apportionedRatio,
    'margin': item.margin,
    'apportionedValue': item.apportionedValue,
    'apportionedCollateralValue': item.apportionedCollateralValue,
    'netCollateralValue': item.netCollateralValue,
    'assignedDate': item.assignedDate,
    'collateralOwner': item.owner,
    'collateralOwnerName': item.ownerName,
    'limitCollateralValue': item.limitCollateralValue,
    'usedCollateralValue': item.usedCollateralValue,
    'collateralType': item.collateralType,
    'collateralValue': item.collateralValue,
    'collateralStatus': item.status,
    'collateralWithdrawnReason': item.withdrawnReason,
    'collateralWithdrawnDate': item.withdrawnDate,
    'collateralCreatedBy': item.createdBy,
    'collateralModifiedBy': item.modifiedBy,
    'collateralSupervisedBy': item.supervisedBy,
    'collateralCreatedOn': item.createdOn,
    'collateralModifiedOn': item.modifiedOn,
    'collateralSupervisedOn': item.supervisedOn
  };
  
  Object.keys(fieldMap).forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field && fieldMap[fieldId] !== undefined) {
      field.value = fieldMap[fieldId];
    }
  });
}

/**
 * Calculate net collateral value based on apportioned value and margin
 */
function calculateNetCollateralValue() {
  const apportionedValue = parseFloat(document.getElementById('apportionedValue')?.value) || 0;
  const margin = parseFloat(document.getElementById('margin')?.value) || 0;
  
  const netValue = apportionedValue - (apportionedValue * margin / 100);
  
  const netField = document.getElementById('netCollateralValue');
  if (netField) {
    netField.value = netValue.toFixed(2);
  }
  
  // Also update apportioned collateral value
  const apportionedCollateralField = document.getElementById('apportionedCollateralValue');
  if (apportionedCollateralField) {
    apportionedCollateralField.value = netValue.toFixed(2);
  }
  
  return netValue;
}

// Add event listeners for automatic calculations
document.addEventListener('DOMContentLoaded', function() {
  const apportionedValueField = document.getElementById('apportionedValue');
  const marginField = document.getElementById('margin');
  
  if (apportionedValueField) {
    apportionedValueField.addEventListener('input', calculateNetCollateralValue);
  }
  
  if (marginField) {
    marginField.addEventListener('input', calculateNetCollateralValue);
  }
});
