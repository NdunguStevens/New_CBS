// Collateral Maintenance - Kairo Banking Application

// ========== API/WIRING HELPERS ==========
function getOperatorId() {
  try {
    const sessionStr = localStorage.getItem('nimble_auth_session');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    return (
      session?.operatorID ||
      session?.operatorId ||
      session?.OperatorID ||
      session?.userId ||
      session?.username ||
      'CSADM'
    );
  } catch {
    return 'CSADM';
  }
}

/**
 * Ensure a select element has an option with the given value, creating it if needed.
 * This handles dropdown fields where backend codes might not be in static HTML options.
 * @param {HTMLSelectElement} selectEl - The select element
 * @param {string} value - The value/code to set (e.g., "01", "P")
 * @param {string} labelIfMissing - Optional label/description to display if option doesn't exist
 */
function setSelectValue(selectEl, value, labelIfMissing) {
  if (!selectEl || selectEl.tagName !== 'SELECT') return;
  
  // Handle empty values
  if (value === undefined || value === null || value === '') {
    selectEl.value = '';
    return;
  }
  
  const strVal = String(value).trim();
  if (!strVal) {
    selectEl.value = '';
    return;
  }
  
  // Check if option already exists
  const existing = Array.from(selectEl.options).some((opt) => opt.value === strVal);
  
  if (!existing) {
    // Create new option with code as value and description as label
    const opt = document.createElement('option');
    opt.value = strVal;
    // If label provided, use it; otherwise show the code
    opt.textContent = labelIfMissing || strVal;
    selectEl.appendChild(opt);
  }
  
  selectEl.value = strVal;
}

function toDateInputValue(isoDateTime) {
  if (!isoDateTime) return '';
  // Supports either "YYYY-MM-DD" or ISO strings
  const str = String(isoDateTime);
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

// ========== STATE MANAGEMENT ==========
let isEditMode = false;
let currentRecord = null;
let activeSection = 'dataentry';

let collateralLookupModal = null;

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  initializeForm();
  setupEventListeners();
  initializeLookupModal();
  disableEdit();
});

function initializeForm() {
  // Set default values
  document.getElementById('branchId').value = '0101';
  document.getElementById('status').value = 'Active';
  
  // Set current date as lodged date
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('lodgedDate').value = today;
}

// ========== SIDEBAR TOGGLE ==========
function toggleSubmenu(button) {
  const submenu = button.nextElementSibling;
  
  button.classList.toggle('collapsed');
  submenu.classList.toggle('collapsed');
}

// ========== CARD TOGGLE ==========
function toggleCard(header) {
  header.classList.toggle('collapsed');
  const body = header.nextElementSibling;
  if (body) {
    body.classList.toggle('collapsed');
  }
}

// ========== MODAL FUNCTIONS ==========
function openMoreDetailsModal(event) {
  if (event) {
    event.preventDefault();
  }
  
  const modal = document.getElementById('moreDetailsModal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    closeModal(e.target.id);
  }
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    const activeModal = document.querySelector('.modal-overlay.active');
    if (activeModal) {
      closeModal(activeModal.id);
    }
  }
});

// Make closeModal globally available for iframe communication
window.closeModal = closeModal;

// ========== EVENT LISTENERS ==========
function setupEventListeners() {
  // Form submit prevention
  document.getElementById('collateralForm').addEventListener('submit', function(e) {
    e.preventDefault();
  });

  // Convenience: press Enter on collateralId triggers view/fetch
  const collateralIdInput = document.getElementById('collateralId');
  if (collateralIdInput) {
    collateralIdInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleView();
      }
    });
  }

  // Insured checkbox dependency
  document.getElementById('insured').addEventListener('change', function() {
    if (this.checked) {
      showStatusMessage('Remember to update insurance details in Collateral Insurance section', 'info');
    }
  });

  // Collateral Age auto-calculation on buying date change
  document.getElementById('buyingDate').addEventListener('change', function() {
    calculateCollateralAge();
  });
}

// ========== LOOKUP MODAL (SEARCH) ==========
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
}

function initializeLookupModal() {
  collateralLookupModal = new CollateralLookupModal({
    searchService: window.SearchService,
    onSelect: (record) => {
      if (!record?.CollateralID) return;
      const collateralIdField = document.getElementById('collateralId');
      if (collateralIdField) {
        collateralIdField.value = record.CollateralID;
        collateralIdField.focus();
      }
      closeModal('collateralLookupModal');
      // Auto-fetch after selection (matches legacy "lookup then view" flow)
      handleView();
    }
  });
}

class CollateralLookupModal {
  constructor({ searchService, onSelect }) {
    this.searchService = searchService;
    this.onSelect = onSelect;

    this.modalElement = document.getElementById('collateralLookupModal');
    this.form = this.modalElement?.querySelector('[data-collateral-lookup-form]');
    this.resultsBody = this.modalElement?.querySelector('[data-collateral-lookup-results]');
    this.loadingState = this.modalElement?.querySelector('[data-collateral-lookup-loading]');
    this.emptyState = this.modalElement?.querySelector('[data-collateral-lookup-empty]');
    this.searchButton = this.modalElement?.querySelector('[data-collateral-lookup-submit]');
    this.resetButton = this.modalElement?.querySelector('[data-collateral-lookup-reset]');
    this.input = this.modalElement?.querySelector('#collateralLookupValue');

    this.results = [];

    this.bindEvents();
  }

  bindEvents() {
    this.form?.addEventListener('submit', (event) => {
      event.preventDefault();
      this.performSearch();
    });

    this.searchButton?.addEventListener('click', (event) => {
      event.preventDefault();
      this.performSearch();
    });

    this.resetButton?.addEventListener('click', (event) => {
      event.preventDefault();
      this.resetCriteria();
    });

    this.resultsBody?.addEventListener('click', (event) => {
      const button = event.target.closest?.('[data-select-index]');
      if (!button) return;
      const index = Number(button.getAttribute('data-select-index'));
      if (Number.isNaN(index)) return;
      this.applySelection(this.results[index]);
    });

    this.resultsBody?.addEventListener('dblclick', (event) => {
      const row = event.target.closest?.('tr[data-row-index]');
      if (!row) return;
      const index = Number(row.getAttribute('data-row-index'));
      if (Number.isNaN(index)) return;
      this.applySelection(this.results[index]);
    });
  }

  open(prefillValue = '') {
    if (!this.modalElement) {
      showStatusMessage('Lookup modal is missing in HTML', 'error');
      return;
    }
    openModal('collateralLookupModal');
    if (this.input) {
      this.input.value = prefillValue?.trim() || '';
      this.input.focus();
      this.input.select?.();
    }
    this.renderResults([]);
  }

  resetCriteria() {
    this.form?.querySelectorAll('[data-lookup-field]').forEach((field) => (field.value = ''));
    const mode = this.form?.querySelector("[data-lookup-mode='CollateralID']");
    if (mode) mode.value = 'Like';
    this.renderResults([]);
  }

  setLoading(isLoading) {
    if (this.loadingState) this.loadingState.style.display = isLoading ? 'block' : 'none';
    if (isLoading) {
      if (this.emptyState) this.emptyState.style.display = 'none';
    }
  }

  showEmptyState(message = 'No results.') {
    if (this.emptyState) {
      this.emptyState.textContent = message;
      this.emptyState.style.display = 'block';
    }
    if (this.resultsBody) this.resultsBody.innerHTML = '';
  }

  hideEmptyState() {
    if (this.emptyState) this.emptyState.style.display = 'none';
  }

  buildClause(column, mode, value) {
    if (!column || !value) return '';
    const sanitized = String(value).replace(/'/g, "''");
    if (mode === 'Exact') return `${column} = '${sanitized}'`;
    return `${column} like '%${sanitized}%'`;
  }

  buildSearchPayload() {
    const branchId = (document.getElementById('branchId')?.value || '0101').trim();
    const operatorId = getOperatorId();

    const value = this.form?.querySelector("[data-lookup-field='CollateralID']")?.value?.trim() || '';
    const mode = this.form?.querySelector("[data-lookup-mode='CollateralID']")?.value || 'Like';

    const whereStmt = this.buildClause('CollateralID', mode, value);

    return {
      TableID: 'CollateralID',
      AdvFilterString: '',
      WhereStmt: whereStmt,
      PrevOrNext: '1',
      RefID: '',
      OperatorID: operatorId,
      ModuleID: 1000,
      OurBranchID: branchId
    };
  }

  normalizeResults(response) {
    const raw =
      response?.Details?.SearchResults ||
      response?.data?.Details?.SearchResults ||
      response?.data?.SearchResults ||
      response?.data ||
      response?.Details ||
      response?.SearchResults ||
      [];

    const list = Array.isArray(raw) ? raw : [];
    return list.map((item) => ({
      CollateralID: item.CollateralID || item.collateralId || item.CollateralId || item.ID || '',
      Description: item.Description || item.CollateralDescription || item.Name || '',
      OurBranchID: item.OurBranchID || item.BranchID || item.BranchId || '',
      OwnerClientID: item.OwnerClientID || item.OwnerID || item.OwnerClientId || '',
      OwnerClient: item.OwnerClient || item.OwnerName || item.ClientName || ''
    }));
  }

  async performSearch() {
    if (!this.searchService || typeof this.searchService.searchClients !== 'function') {
      this.showEmptyState('SearchService not available (missing scripts)');
      return;
    }

    const payload = this.buildSearchPayload();
    if (!payload.WhereStmt) {
      this.showEmptyState('Enter a value to search.');
      return;
    }

    this.setLoading(true);
    try {
      const response = await this.searchService.searchClients(payload);
      const results = this.normalizeResults(response);
      this.renderResults(results);
    } catch (error) {
      console.error('Collateral lookup failed', error);
      this.showEmptyState(error?.message || 'Search failed');
    } finally {
      this.setLoading(false);
    }
  }

  renderResults(results) {
    if (!this.resultsBody) return;
    this.results = results || [];
    this.resultsBody.innerHTML = '';

    if (!this.results.length) {
      this.showEmptyState('No results.');
      return;
    }

    this.hideEmptyState();

    this.results.forEach((record, index) => {
      const tr = document.createElement('tr');
      tr.setAttribute('data-row-index', String(index));
      tr.style.cursor = 'pointer';
      tr.innerHTML = `
        <td style="padding:8px;border-bottom:1px solid #eef2f7;">${record.CollateralID || ''}</td>
        <td style="padding:8px;border-bottom:1px solid #eef2f7;">${record.Description || ''}</td>
        <td style="padding:8px;border-bottom:1px solid #eef2f7;">${record.OurBranchID || ''}</td>
        <td style="padding:8px;border-bottom:1px solid #eef2f7;">${record.OwnerClient || record.OwnerClientID || ''}</td>
        <td style="padding:8px;border-bottom:1px solid #eef2f7;text-align:right;">
          <button type="button" class="action-btn" style="height:28px;padding:2px 10px;" data-select-index="${index}">Select</button>
        </td>
      `;
      this.resultsBody.appendChild(tr);
    });
  }

  applySelection(record) {
    if (!record) return;
    this.onSelect?.(record);
  }
}

// ========== UTILITY FUNCTIONS ==========
function calculateCollateralAge() {
  const buyingDate = document.getElementById('buyingDate').value;
  if (buyingDate) {
    const today = new Date();
    const buying = new Date(buyingDate);
    const ageInYears = Math.floor((today - buying) / (365.25 * 24 * 60 * 60 * 1000));
    document.getElementById('collateralAge').value = ageInYears;
  }
}

// ========== SEARCH FUNCTIONS ==========
function searchCollateral() {
  const currentValue = document.getElementById('collateralId')?.value || '';
  if (!collateralLookupModal) {
    initializeLookupModal();
  }
  collateralLookupModal?.open(currentValue);
}

/**
 * Map backend collateral type codes to human-readable labels
 * Extend this as you encounter more codes from your API
 */
const COLLATERAL_TYPE_LABELS = {
  '01': 'Property/Land',
  '02': 'Vehicle',
  '03': 'Equipment',
  '04': 'Securities',
  '05': 'Cash Deposit',
  '06': 'Inventory',
  'PRO': 'Property',
  'VEH': 'Vehicle',
  'EQP': 'Equipment',
  'SEC': 'Securities',
  'CSH': 'Cash'
};

/**
 * Map backend nature of charge codes to descriptions
 */
const NATURE_OF_CHARGE_LABELS = {
  'P': 'Primary Charge',
  'S': 'Secondary Charge',
  'F': 'Fixed Charge',
  'FL': 'Floating Charge',
  'PL': 'Pledge',
  'M': 'Mortgage',
  'L': 'Lien'
};

function bindCollateralResponse(details01, details02) {
  // Details02: header/main
  if (details02) {
    if (details02.OurBranchID) document.getElementById('branchId').value = details02.OurBranchID;
    if (details02.CollateralID) document.getElementById('collateralId').value = details02.CollateralID;

    document.getElementById('description').value = details02.Description || '';
    document.getElementById('ownerId').value = details02.OwnerClientID || '';
    document.getElementById('lodgedDate').value = toDateInputValue(details02.LodgedDate);

    // Collateral Type: show code with description (e.g., "01 - Property/Land")
    if (details02.CollateralTypeID) {
      const typeCode = details02.CollateralTypeID;
      const typeLabel = COLLATERAL_TYPE_LABELS[typeCode] || typeCode;
      const displayLabel = typeLabel !== typeCode ? `${typeCode} - ${typeLabel}` : typeCode;
      setSelectValue(document.getElementById('collateralType'), typeCode, displayLabel);
    }

    // Nature of Charge: show code with description (e.g., "P - Primary Charge")
    if (details02.NatureOfChargeID) {
      const chargeCode = details02.NatureOfChargeID;
      const chargeLabel = NATURE_OF_CHARGE_LABELS[chargeCode] || chargeCode;
      const displayLabel = chargeLabel !== chargeCode ? `${chargeCode} - ${chargeLabel}` : chargeCode;
      setSelectValue(document.getElementById('natureOfCharge'), chargeCode, displayLabel);
    }

    document.getElementById('insured').checked = !!details02.IsInsured;
    document.getElementById('remarks').value = details02.Remarks || '';

    // Audit fields
    document.getElementById('createdBy').value = details02.CreatedBy || '';
    document.getElementById('createdOn').value = details02.CreatedOn || '';
    document.getElementById('modifiedBy').value = details02.ModifiedBy || '';
    document.getElementById('modifiedOn').value = details02.ModifiedOn || '';
    document.getElementById('supervisedBy').value = details02.SupervisedBy || '';
    document.getElementById('supervisedOn').value = details02.SupervisedOn || '';

    // Prefer a human status if available from Details01; otherwise map from CollateralStatusID
    if (details02.CollateralStatusID) {
      document.getElementById('status').value = details02.CollateralStatusID;
    }
  }

  // Details01: behind-the-scenes value/status
  if (details01) {
    document.getElementById('collateralValue').value = details01.CollateralValue ?? '';
    document.getElementById('usedCollateralValue').value = details01.CollateralValueUsed ?? '';
    document.getElementById('currencyId').value = details01.CurrencyID || '';
    document.getElementById('valueType').value = details01.CollateralValueTypeID || '';
    document.getElementById('withdrawnDate').value = toDateInputValue(details01.WithdrawnDate);
    document.getElementById('withdrawnReason').value = details01.WithdrawnReason || '';
    if (details01.CollateralStatus) {
      document.getElementById('status').value = details01.CollateralStatus;
    }
  }
}

function searchOwner() {
  showStatusMessage('Search functionality requires backend connection', 'info');
  console.log('Search Owner triggered');
}

// ========== CRUD OPERATIONS ==========
function handleView() {
  fetchAndBindCollateral();
}

function fetchAndBindCollateral() {
  const branchId = (document.getElementById('branchId')?.value || '').trim();
  const collateralId = (document.getElementById('collateralId')?.value || '').trim();
  const operatorId = getOperatorId();

  if (!branchId) {
    showStatusMessage('Branch ID is required', 'error');
    document.getElementById('branchId')?.focus();
    return;
  }

  if (!collateralId) {
    showStatusMessage('Collateral ID is required', 'error');
    document.getElementById('collateralId')?.focus();
    return;
  }

  if (!window.CollateralService || typeof window.CollateralService.getCollaterals !== 'function') {
    showStatusMessage('CollateralService not loaded (missing scripts)', 'error');
    return;
  }

  showStatusMessage('Fetching collateral details...', 'info');

  const requestData = {
    OurBranchID: branchId,
    CollateralID: collateralId,
    OperatorID: operatorId,
    Direction: '0'
  };

  window.CollateralService.getCollaterals(requestData)
    .then((res) => {
      if (!res?.success) {
        showStatusMessage(res?.message || 'Failed to fetch collateral', 'error');
        return;
      }

      const payload = res.data || {};
      const details01 = payload.Details01?.[0] || null;
      const details02 = payload.Details02?.[0] || null;

      if (!details01 && !details02) {
        showStatusMessage('No collateral records returned', 'warning');
        return;
      }

      bindCollateralResponse(details01, details02);
      currentRecord = { details01, details02 };
      disableEdit();
      showStatusMessage('Collateral loaded', 'success');
    })
    .catch((err) => {
      console.error('getCollaterals failed:', err);
      showStatusMessage(err?.message || 'Network request failed', 'error');
    });
}

function handleAdd() {
  isEditMode = true;
  currentRecord = null;
  
  clearForm();
  enableFormFields();
  
  // Focus first input
  document.getElementById('collateralId').focus();
  
  showStatusMessage('Add new collateral - fill in required fields', 'info');
}

function handleEdit() {
  if (!currentRecord) {
    showStatusMessage('Please select a record to edit', 'warning');
    return;
  }

  isEditMode = true;
  enableFormFields();
  
  // Collateral ID should remain readonly when editing
  document.getElementById('collateralId').readOnly = true;
  
  showStatusMessage('Edit mode enabled - modify fields and save', 'info');
}

function handleSave() {
  if (!validateForm()) {
    return;
  }

  const formData = collectFormData();
  
  if (currentRecord) {
    // Update existing record
    updateRecord(formData);
  } else {
    // Create new record
    createRecord(formData);
  }
}

function handleDelete() {
  if (!currentRecord) {
    showStatusMessage('Please select a record to delete', 'warning');
    return;
  }

  if (confirm('Are you sure you want to delete this collateral? This action cannot be undone.')) {
    deleteRecord(currentRecord);
  }
}

function handleCancel() {
  if (isEditMode) {
    if (confirm('Discard all changes?')) {
      isEditMode = false;
      
      if (currentRecord) {
        loadRecordData(currentRecord);
      } else {
        clearForm();
      }
      
      disableEdit();
      showStatusMessage('Changes discarded', 'info');
    }
  } else {
    clearForm();
    currentRecord = null;
    showStatusMessage('Form cleared', 'info');
  }
}

function handleWithdraw() {
  if (!currentRecord) {
    showStatusMessage('Please select a collateral to withdraw', 'warning');
    return;
  }

  const reason = prompt('Enter withdrawal reason:');
  if (reason) {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('withdrawnDate').value = today;
    document.getElementById('withdrawnReason').value = reason;
    document.getElementById('status').value = 'Withdrawn';
    
    showStatusMessage('Collateral marked as withdrawn', 'success');
  }
}

// ========== FORM MANAGEMENT ==========
function enableFormFields() {
  const form = document.getElementById('collateralForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  
  inputs.forEach(input => {
    // Don't enable Behind The Scene fields
    if (!input.closest('.kairo-card:nth-child(2)') || 
        input.id === 'collateralValue' || 
        input.id === 'currencyId' || 
        input.id === 'usedCollateralValue') {
      if (!input.id.startsWith('created') && 
          !input.id.startsWith('modified') && 
          !input.id.startsWith('supervised') &&
          !input.id.startsWith('withdrawn') &&
          input.id !== 'status' &&
          input.id !== 'valueType') {
        input.disabled = false;
      }
    }
  });
  
  document.getElementById('saveBtn').disabled = false;
  document.getElementById('cancelBtn').disabled = false;
}

function disableEdit() {
  const form = document.getElementById('collateralForm');
  const inputs = form.querySelectorAll('input, select, textarea');
  
  inputs.forEach(input => {
    input.disabled = true;
  });

  // Allow search parameters even in view mode
  const branchId = document.getElementById('branchId');
  const collateralId = document.getElementById('collateralId');
  if (branchId) branchId.disabled = false;
  if (collateralId) collateralId.disabled = false;
  
  document.getElementById('saveBtn').disabled = true;
  document.getElementById('cancelBtn').disabled = true;
  
  isEditMode = false;
}

function clearForm() {
  const form = document.getElementById('collateralForm');
  
  // Clear all text inputs except branch ID
  form.querySelectorAll('input[type="text"], input[type="date"], input[type="number"]').forEach(input => {
    if (!input.readOnly && input.id !== 'branchId') {
      input.value = '';
    }
  });
  
  // Clear textareas
  form.querySelectorAll('textarea').forEach(textarea => {
    textarea.value = '';
  });
  
  // Reset selects to first option
  form.querySelectorAll('select').forEach(select => {
    select.selectedIndex = 0;
  });
  
  // Uncheck all checkboxes
  form.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    checkbox.checked = false;
  });
  
  // Clear audit fields
  document.getElementById('createdBy').value = '';
  document.getElementById('createdOn').value = '';
  document.getElementById('modifiedBy').value = '';
  document.getElementById('modifiedOn').value = '';
  document.getElementById('supervisedBy').value = '';
  document.getElementById('supervisedOn').value = '';
  
  // Clear Behind The Scene fields
  document.getElementById('collateralValue').value = '';
  document.getElementById('currencyId').value = '';
  document.getElementById('usedCollateralValue').value = '';
  document.getElementById('valueType').value = '';
  document.getElementById('withdrawnDate').value = '';
  document.getElementById('status').value = 'Active';
  document.getElementById('withdrawnReason').value = '';
  
  // Restore defaults
  initializeForm();
}

function loadRecordData(record) {
  // This function would load data from the record object
  // Backend connection required
  console.log('Loading record:', record);
  
  // Example: populate form fields from record
  // document.getElementById('collateralId').value = record.collateralId;
  // document.getElementById('description').value = record.description;
  // etc...
}

function collectFormData() {
  const form = document.getElementById('collateralForm');
  const formData = {};
  
  // Collect all form fields
  form.querySelectorAll('input, select, textarea').forEach(field => {
    if (field.type === 'checkbox') {
      formData[field.id] = field.checked;
    } else {
      formData[field.id] = field.value;
    }
  });
  
  return formData;
}

// ========== VALIDATION ==========
function validateForm() {
  const requiredFields = [
    { id: 'branchId', label: 'Branch ID' },
    { id: 'collateralId', label: 'Collateral ID' },
    { id: 'description', label: 'Description' },
    { id: 'collateralType', label: 'Collateral Type' }
  ];
  
  for (const field of requiredFields) {
    const input = document.getElementById(field.id);
    
    if (!input.value.trim()) {
      showStatusMessage(`${field.label} is required`, 'error');
      input.focus();
      input.style.borderColor = '#E74C3C';
      
      setTimeout(() => {
        input.style.borderColor = '';
      }, 3000);
      
      return false;
    }
  }
  
  // Validate date range
  const lodgedDate = document.getElementById('lodgedDate').value;
  const buyingDate = document.getElementById('buyingDate').value;
  
  if (buyingDate && lodgedDate && new Date(lodgedDate) < new Date(buyingDate)) {
    showStatusMessage('Lodged Date must be after or equal to Buying Date', 'error');
    document.getElementById('lodgedDate').focus();
    return false;
  }
  
  return true;
}

// ========== DATA OPERATIONS (Backend Integration Required) ==========
function createRecord(formData) {
  // Backend API call required
  console.log('Creating record:', formData);
  
  // Simulate success
  const currentUser = 'System User';
  const currentDateTime = new Date().toLocaleString();
  
  document.getElementById('createdBy').value = currentUser;
  document.getElementById('createdOn').value = currentDateTime;
  document.getElementById('status').value = 'Active';
  
  currentRecord = { ...formData, id: Date.now() };
  isEditMode = false;
  disableEdit();
  
  showStatusMessage('Collateral created successfully', 'success');
}

function updateRecord(formData) {
  // Backend API call required
  console.log('Updating record:', formData);
  
  // Simulate success
  const currentUser = 'System User';
  const currentDateTime = new Date().toLocaleString();
  
  document.getElementById('modifiedBy').value = currentUser;
  document.getElementById('modifiedOn').value = currentDateTime;
  
  currentRecord = { ...currentRecord, ...formData };
  isEditMode = false;
  disableEdit();
  
  showStatusMessage('Collateral updated successfully', 'success');
}

function deleteRecord(record) {
  // Backend API call required
  console.log('Deleting record:', record);
  
  // Simulate success
  currentRecord = null;
  clearForm();
  disableEdit();
  
  showStatusMessage('Collateral deleted successfully', 'success');
}

// ========== STATUS MESSAGING ==========
function showStatusMessage(message, type = 'info') {
  const statusDiv = document.getElementById('statusMessage');
  
  // Set icon based on type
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
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    statusDiv.classList.remove('show');
  }, 5000);
}

// ========== KEYBOARD NAVIGATION ==========
document.addEventListener('keydown', function(e) {
  // Ctrl+S to save
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    if (isEditMode) {
      handleSave();
    }
  }
  
  // Escape to cancel
  if (e.key === 'Escape') {
    if (isEditMode) {
      handleCancel();
    }
  }
});
