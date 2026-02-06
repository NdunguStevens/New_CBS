// Collateral More Detail - Kairo Banking Application

// ========== STATE MANAGEMENT ==========
let isEditMode = false;
let currentDetailRecord = null;

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  initializeServices();
  initializeDetailForm();
  setupDetailEventListeners();
  setupStandardShell();
  disableDetailEdit();
  
  // Load data from parent window's current record
  loadDataFromParent();
});

// ========== LOAD DATA FROM PARENT ==========
async function loadDataFromParent() {
  try {
    // Get the current record from parent window
    if (window.parent && window.parent.currentRecord) {
      const parentRecord = window.parent.currentRecord;
      console.log('Parent record found:', parentRecord);
      
      // If parent has the data, use it
      if (parentRecord._details01 || parentRecord._rawData) {
        bindBehindTheSceneData(parentRecord._details01 || {}, parentRecord._rawData || {});
      } else {
        // Fetch fresh data using branch and collateral IDs
        const branchId = parentRecord.branchId || (window.parent.document.getElementById('branchId')?.value);
        const collateralId = parentRecord.collateralId || (window.parent.document.getElementById('collateralId')?.value);
        
        if (branchId && collateralId) {
          await fetchAndBindCollateralData(branchId, collateralId);
        }
      }
    } else {
      // Try to get IDs from parent form directly
      const branchId = window.parent?.document.getElementById('branchId')?.value;
      const collateralId = window.parent?.document.getElementById('collateralId')?.value;
      
      if (branchId && collateralId) {
        await fetchAndBindCollateralData(branchId, collateralId);
      }
    }
  } catch (error) {
    console.error('Error loading data from parent:', error);
  }
}

async function fetchAndBindCollateralData(branchId, collateralId) {
  const apiUrl = (window.Environment?.baseUrlCommon || 'http://172.16.2.31:3306') + '/api/OldAPI';
  const operatorId = sessionStorage.getItem('operatorId') || sessionStorage.getItem('username') || 'ADMIN';
  
  const requestBody = {
    RequestID: "dbo.p_GetCollaterals",
    FormId: "dbo.p_GetCollaterals",
    RequestData: {
      OurBranchID: branchId,
      CollateralID: collateralId,
      OperatorID: operatorId,
      Direction: "0"
    },
    RequestTime: new Date().toISOString().split('.')[0],
    AppName: "PROJECT_KAIRO",
    Checksum: ""
  };
  
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': '*/*'
      },
      body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
      throw new Error('API request failed');
    }
    
    const data = await response.json();
    console.log('More Details - p_GetCollaterals Response:', data);
    
    const details01 = data.Details01 && data.Details01[0] ? data.Details01[0] : {};
    const details02 = data.Details02 && data.Details02[0] ? data.Details02[0] : {};
    
    bindBehindTheSceneData(details01, details02);
  } catch (error) {
    console.error('Error fetching collateral data:', error);
    showDetailStatusMessage('Error loading collateral data', 'error');
  }
}

function bindBehindTheSceneData(details01, details02) {
  console.log('Binding Behind The Scene data:', { details01, details02 });
  
  // Behind The Scene fields (primarily from Details01)
  const collateralValueEl = document.getElementById('collateralValueDetail');
  const currencyIdEl = document.getElementById('currencyIdDetail');
  const usedCollateralValueEl = document.getElementById('usedCollateralValueDetail');
  const withdrawnDateEl = document.getElementById('withdrawnDateDetail');
  const collateralStatusEl = document.getElementById('collateralStatus');
  const recordStatusEl = document.getElementById('recordStatus');
  
  if (collateralValueEl) {
    collateralValueEl.value = details01.CollateralValue ?? details02.CollateralValue ?? '';
  }
  if (currencyIdEl) {
    currencyIdEl.value = details01.CurrencyID ?? details02.CurrencyID ?? '';
  }
  if (usedCollateralValueEl) {
    usedCollateralValueEl.value = details01.CollateralValueUsed ?? details02.UsedCollateralValue ?? '';
  }
  if (withdrawnDateEl) {
    withdrawnDateEl.value = formatDateForInput(details01.WithdrawnDate ?? details02.WithdrawnDate);
  }
  if (collateralStatusEl) {
    collateralStatusEl.value = details01.CollateralStatus ?? details02.Status ?? 'Active';
  }
  if (recordStatusEl) {
    recordStatusEl.value = details01.CollateralStatus ?? details02.Status ?? 'Active';
  }
  
  // Audit fields (from Details02)
  const createdByEl = document.getElementById('createdByDetail');
  const createdOnEl = document.getElementById('createdOnDetail');
  const supervisedByEl = document.getElementById('supervisedByDetail');
  const supervisedOnEl = document.getElementById('supervisedOnDetail');
  
  if (createdByEl) {
    createdByEl.value = details02.CreatedBy ?? '';
  }
  if (createdOnEl) {
    createdOnEl.value = formatDateForDisplay(details02.CreatedOn);
  }
  if (supervisedByEl) {
    supervisedByEl.value = details02.SupervisedBy ?? '';
  }
  if (supervisedOnEl) {
    supervisedOnEl.value = formatDateForDisplay(details02.SupervisedOn);
  }
  
  console.log('Behind The Scene data bound successfully');
}

// Helper function to format date for input[type="date"]
function formatDateForInput(dateValue) {
  if (!dateValue) return '';
  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
  } catch (e) {
    return '';
  }
}

// Helper function to format date for display
function formatDateForDisplay(dateValue) {
  if (!dateValue) return '';
  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return '';
  }
}

function setupStandardShell() {
  // Sidebar collapse
  const sidebar = document.getElementById('main-sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  if (sidebar && sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      const isCollapsed = sidebar.classList.toggle('collapsed');
      sidebarToggle.setAttribute('aria-expanded', String(!isCollapsed));
    });
  }

  // Nav section expand/collapse
  document.querySelectorAll('.nav-arrow[aria-controls]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const controlsId = btn.getAttribute('aria-controls');
      const target = controlsId ? document.getElementById(controlsId) : null;
      if (!target) return;

      const isExpanded = btn.getAttribute('aria-expanded') !== 'false';
      btn.setAttribute('aria-expanded', String(!isExpanded));
      const section = btn.closest('[data-nav-section]');
      if (section) section.classList.toggle('is-open', !isExpanded);
    });
  });

  // Form section collapse/expand
  document.querySelectorAll('[data-section-toggle]').forEach((header) => {
    header.addEventListener('click', (e) => {
      const toggleBtn = header.querySelector('.section-toggle-btn');
      if (!toggleBtn) return;

      // Ignore clicks on interactive elements inside header
      if (e.target instanceof Element) {
        const isInteractive = e.target.closest('button, a, input, select, textarea');
        if (isInteractive && isInteractive !== toggleBtn) return;
      }

      const section = header.closest('.form-section');
      const content = section ? section.querySelector('[data-section-content]') : null;
      if (!section || !content) return;

      const isCollapsed = section.classList.contains('collapsed');
      section.classList.toggle('collapsed', !isCollapsed);
      toggleBtn.setAttribute('aria-expanded', isCollapsed ? 'true' : 'false');
    });
  });

  // Window control wiring (iframe-safe)
  document.querySelectorAll('[data-action="close"]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      closeModal();
    });
  });
}

// ========== SERVICE INITIALIZATION ==========
async function initializeServices() {
  try {
    // Wait for services to be available
    await waitForServices();
    
    // Load dropdown options from database
    await Promise.all([
      loadCities(),
      loadBuildingTypes()
    ]);
    
    console.log('More Detail services initialized successfully');
  } catch (error) {
    console.error('Error initializing services:', error);
  }
}

function waitForServices() {
  return new Promise((resolve) => {
    const checkServices = () => {
      if (typeof LookupService !== 'undefined' && LookupService.getSystemCodeOptions) {
        resolve();
      } else {
        setTimeout(checkServices, 100);
      }
    };
    checkServices();
  });
}

// ========== DROPDOWN LOADING ==========
async function loadCities() {
  try {
    const citySelect = document.getElementById('city');
    if (!citySelect) return;
    
    const options = await LookupService.getSystemCodeOptions('CityID');
    
    // Clear existing options except placeholder
    citySelect.innerHTML = '<option value="">--Select--</option>';
    
    // Add options from database
    options.forEach(option => {
      const optElement = document.createElement('option');
      optElement.value = option.value;
      optElement.textContent = option.label;
      citySelect.appendChild(optElement);
    });
    
    console.log('Cities loaded:', options.length);
  } catch (error) {
    console.error('Error loading cities:', error);
  }
}

async function loadBuildingTypes() {
  try {
    const buildingTypeSelect = document.getElementById('typeOfBuilding');
    if (!buildingTypeSelect) return;
    
    const options = await LookupService.getSystemCodeOptions('BuildingTypeID');
    
    // Clear existing options except placeholder
    buildingTypeSelect.innerHTML = '<option value="">--Select--</option>';
    
    // Add options from database
    options.forEach(option => {
      const optElement = document.createElement('option');
      optElement.value = option.value;
      optElement.textContent = option.label;
      buildingTypeSelect.appendChild(optElement);
    });
    
    console.log('Building types loaded:', options.length);
  } catch (error) {
    console.error('Error loading building types:', error);
  }
}

function initializeDetailForm() {
  // Set default values
  document.getElementById('collateralStatus').value = 'Active';
  document.getElementById('recordStatus').value = 'Active';
  
  // Set default coordinates
  document.getElementById('latitude').placeholder = '-1.304804';
  document.getElementById('longitude').placeholder = '36.847397';
}

// ========== EVENT LISTENERS ==========
function setupDetailEventListeners() {
  // Form submit prevention
  document.getElementById('moreDetailsForm').addEventListener('submit', function(e) {
    e.preventDefault();
  });

  // Leased checkbox dependency
  document.getElementById('leased').addEventListener('change', function() {
    const leaseExpiryDate = document.getElementById('leaseExpiryDate');
    const leaseLoanAmount = document.getElementById('leaseLoanAmount');
    
    if (this.checked) {
      leaseExpiryDate.disabled = false;
      leaseLoanAmount.disabled = false;
    } else {
      leaseExpiryDate.disabled = true;
      leaseLoanAmount.disabled = true;
      leaseExpiryDate.value = '';
      leaseLoanAmount.value = '';
    }
  });

  // Initialize leased field state
  const leased = document.getElementById('leased');
  document.getElementById('leaseExpiryDate').disabled = !leased.checked;
  document.getElementById('leaseLoanAmount').disabled = !leased.checked;
}

// ========== MODAL FUNCTIONS ==========
function closeModal() {
  if (window.parent && window.parent.closeModal) {
    window.parent.closeModal('moreDetailsModal');
  }
}

// ========== CRUD OPERATIONS ==========
function addDetail() {
  isEditMode = true;
  currentDetailRecord = null;
  
  clearDetailForm();
  enableDetailFormFields();
  
  document.getElementById('documentNo').focus();
  showDetailStatusMessage('Add new detail - fill in required fields', 'info');
}

function editDetail() {
  if (!currentDetailRecord) {
    showDetailStatusMessage('Please select a record to edit', 'warning');
    return;
  }

  isEditMode = true;
  enableDetailFormFields();
  
  showDetailStatusMessage('Edit mode enabled - modify fields and save', 'info');
}

function saveDetail() {
  if (!validateDetailForm()) {
    return;
  }

  const formData = collectDetailFormData();
  
  if (currentDetailRecord) {
    updateDetailRecord(formData);
  } else {
    createDetailRecord(formData);
  }
}

function deleteDetail() {
  if (!currentDetailRecord) {
    showDetailStatusMessage('Please select a record to delete', 'warning');
    return;
  }

  if (confirm('Are you sure you want to delete this detail record?')) {
    deleteDetailRecord(currentDetailRecord);
  }
}

function cancelDetail() {
  if (isEditMode) {
    if (confirm('Discard all changes?')) {
      isEditMode = false;
      
      if (currentDetailRecord) {
        loadDetailRecordData(currentDetailRecord);
      } else {
        clearDetailForm();
      }
      
      disableDetailEdit();
      showDetailStatusMessage('Changes discarded', 'info');
    }
  } else {
    clearDetailForm();
    currentDetailRecord = null;
    showDetailStatusMessage('Form cleared', 'info');
  }
}

function goBackToMain() {
  closeModal();
}

// ========== VIEW MAP ==========
function viewMap() {
  const latitude = document.getElementById('latitude').value || '-1.304804';
  const longitude = document.getElementById('longitude').value || '36.847397';
  
  const mapUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
  window.open(mapUrl, '_blank');
}

// ========== FORM MANAGEMENT ==========
function enableDetailFormFields() {
  const form = document.getElementById('moreDetailsForm');
  const inputs = form.querySelectorAll('input:not([readonly]), select, textarea');
  
  inputs.forEach(input => {
    if (!input.id.includes('Detail') || 
        input.id === 'remarksDetail') {
      if (!input.id.startsWith('created') && 
          !input.id.startsWith('supervised') &&
          !input.id.includes('Status') &&
          input.id !== 'collateralValueDetail' &&
          input.id !== 'currencyIdDetail' &&
          input.id !== 'usedCollateralValueDetail' &&
          input.id !== 'withdrawnDateDetail') {
        input.disabled = false;
      }
    }
  });
  
  document.getElementById('saveDetailBtn').disabled = false;
  document.getElementById('cancelDetailBtn').disabled = false;
}

function disableDetailEdit() {
  const form = document.getElementById('moreDetailsForm');
  const inputs = form.querySelectorAll('input, select, textarea');
  
  inputs.forEach(input => {
    input.disabled = true;
  });
  
  document.getElementById('saveDetailBtn').disabled = true;
  document.getElementById('cancelDetailBtn').disabled = true;
  
  isEditMode = false;
}

function clearDetailForm() {
  const form = document.getElementById('moreDetailsForm');
  
  // Clear all text inputs
  form.querySelectorAll('input[type="text"], input[type="date"], input[type="number"]').forEach(input => {
    if (!input.readOnly) {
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
  
  // Clear readonly fields
  document.getElementById('collateralValueDetail').value = '';
  document.getElementById('currencyIdDetail').value = '';
  document.getElementById('usedCollateralValueDetail').value = '';
  document.getElementById('withdrawnDateDetail').value = '';
  document.getElementById('createdByDetail').value = '';
  document.getElementById('createdOnDetail').value = '';
  document.getElementById('supervisedByDetail').value = '';
  document.getElementById('supervisedOnDetail').value = '';
  
  initializeDetailForm();
}

function loadDetailRecordData(record) {
  console.log('Loading detail record:', record);
  // Backend integration required
}

function collectDetailFormData() {
  const form = document.getElementById('moreDetailsForm');
  const formData = {};
  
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
function validateDetailForm() {
  const requiredFields = [
    { id: 'documentNo', label: 'Document No' }
  ];
  
  for (const field of requiredFields) {
    const input = document.getElementById(field.id);
    
    if (!input.value.trim()) {
      showDetailStatusMessage(`${field.label} is required`, 'error');
      input.focus();
      
      return false;
    }
  }
  
  return true;
}

// ========== DATA OPERATIONS ==========
function createDetailRecord(formData) {
  console.log('Creating detail record:', formData);
  
  const currentUser = 'System User';
  const currentDateTime = new Date().toLocaleString();
  
  document.getElementById('createdByDetail').value = currentUser;
  document.getElementById('createdOnDetail').value = currentDateTime;
  document.getElementById('collateralStatus').value = 'Active';
  document.getElementById('recordStatus').value = 'Active';
  
  currentDetailRecord = { ...formData, id: Date.now() };
  isEditMode = false;
  disableDetailEdit();
  
  showDetailStatusMessage('Detail record created successfully', 'success');
}

function updateDetailRecord(formData) {
  console.log('Updating detail record:', formData);
  
  const currentUser = 'System User';
  const currentDateTime = new Date().toLocaleString();
  
  document.getElementById('supervisedByDetail').value = currentUser;
  document.getElementById('supervisedOnDetail').value = currentDateTime;
  
  currentDetailRecord = { ...currentDetailRecord, ...formData };
  isEditMode = false;
  disableDetailEdit();
  
  showDetailStatusMessage('Detail record updated successfully', 'success');
}

function deleteDetailRecord(record) {
  console.log('Deleting detail record:', record);
  
  currentDetailRecord = null;
  clearDetailForm();
  disableDetailEdit();
  
  showDetailStatusMessage('Detail record deleted successfully', 'success');
}

// ========== STATUS MESSAGING ==========
function showDetailStatusMessage(message, type = 'info') {
  // Try to show message in parent window if available
  if (window.parent && window.parent.showStatusMessage) {
    window.parent.showStatusMessage(message, type);
    return;
  }

  // Local fallback (use shared message panel if present)
  const panel = document.querySelector('.am-message-panel');
  if (panel) {
    panel.classList.remove('error', 'success', 'info', 'warning', 'show');
    panel.classList.add(type);
    const text = panel.querySelector('span');
    if (text) text.textContent = message;
    panel.classList.add('show');
    return;
  }

  console.log(`[${type.toUpperCase()}] ${message}`);
}

// ========== KEYBOARD NAVIGATION ==========
document.addEventListener('keydown', function(e) {
  // Ctrl+S to save
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    if (isEditMode) {
      saveDetail();
    }
  }
  
  // Escape to cancel or close
  if (e.key === 'Escape') {
    if (isEditMode) {
      cancelDetail();
    } else {
      closeModal();
    }
  }
});
