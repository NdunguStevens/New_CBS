/**
 * Repayment Accounts Module
 * 
 * Business logic for Repayment Accounts screen in Loan Maintenance module.
 * Based on legacy implementation: frmLoanRepaymentAccount.js
 * 
 * Module ID: 3119
 * Location: Loans > Loan Maintenance > Data Entry > Repayment Accounts
 * 
 * Key Features:
 * - Load repayment account records
 * - Edit mode with Alter, Update, Clear operations
 * - Validations: Recovery order uniqueness, Main account restriction
 * - Grid selection and data binding
 * - Save with supervisor support
 * - User rights management
 * 
 * @author CBS Development Team
 * @date January 30, 2026
 */

(function (global) {
  'use strict';

  // Module guard
  if (global.__RepaymentAccountsLoaded) {
    console.warn('repayment-accounts.js already loaded; skipping duplicate execution.');
    return;
  }
  global.__RepaymentAccountsLoaded = true;

  // ============================================================================
  // SELECTORS
  // ============================================================================

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  const state = {
    repaymentAccounts: [],          // Array of repayment account records
    repaymentAccountsLocal: [],     // Local copy for comparison
    selectedIndex: -1,              // Currently selected row index
    mode: 'VIEW',                   // Current mode: VIEW, EDIT
    isEdited: false,                // Flag to track if data has been edited
    hasRecords: false,              // Flag to check if records are loaded
    // Session data from parent
    OurBranchID: '',
    AccountID: '',
    LoanSeries: '',
    ApplicationID: '',
    BankID: '',
    OperatorID: '',
    SystemDate: '',
    DayStatus: '',
    // Behind The Scene tracking
    hdnIsSupervised: '0',
    hdnEditOperator: '',
    hdnEditMode: 'NONE',
    hdnSVUpdateCount: '0',
    hdnEventID: '',
    RepaymentAccountRequired: false // Whether repayment account is required
  };

  // ============================================================================
  // DOM ELEMENTS
  // ============================================================================

  const elements = {
    // Fields
    isRepaymentAccount: null,
    isMainRepaymentAccount: null,
    recoveryOrder: null,
    modifiedBy: null,
    modifiedOn: null,
    supervisedBy: null,
    supervisedOn: null,
    // Grid
    rowsBody: null,
    emptyState: null,
    // Error display
    errorDisplay: null,
    errorMessage: null,
    // Buttons - Main actions
    btnEdit: null,
    btnSave: null,
    btnCancel: null,
    btnBack: null,
    // Buttons - Row actions
    btnAlter: null,
    btnUpdate: null,
    btnClear: null
  };

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  /**
   * Initialize the module
   */
  function init() {
    console.log('Initializing Repayment Accounts module...');
    
    cacheDomElements();
    initializeFromSession();
    bindEvents();
    loadRepaymentAccountData();
  }

  /**
   * Cache DOM elements
   */
  function cacheDomElements() {
    // Fields
    elements.isRepaymentAccount = $('#IsRepaymentAccount');
    elements.isMainRepaymentAccount = $('#IsMainRepaymentAccount');
    elements.recoveryOrder = $('#RecoveryOrder');
    elements.modifiedBy = $('#ModifiedBy');
    elements.modifiedOn = $('#ModifiedOn');
    elements.supervisedBy = $('#SupervisedBy');
    elements.supervisedOn = $('#SupervisedOn');
    
    // Grid
    elements.rowsBody = $('[data-lra-rows]');
    elements.emptyState = $('[data-lra-empty]');
    
    // Error display
    elements.errorDisplay = $('[data-lra-error]');
    elements.errorMessage = $('[data-error-message]');
    
    // Buttons - Main actions
    elements.btnEdit = $('[data-action="edit"]');
    elements.btnSave = $('[data-action="save"]');
    elements.btnCancel = $('[data-action="cancel"]');
    elements.btnBack = $('[data-action="back"]');
    
    // Buttons - Row actions
    elements.btnAlter = $('[data-action="alter"]');
    elements.btnUpdate = $('[data-action="update"]');
    elements.btnClear = $('[data-action="clear"]');
  }

  /**
   * Initialize data from session storage
   */
  function initializeFromSession() {
    try {
      if (typeof AuthService !== 'undefined') {
        state.OperatorID = AuthService.getOperatorID() || '';
        state.BankID = AuthService.getBankID() || '';
        state.SystemDate = AuthService.getSystemDate() || '';
        state.DayStatus = AuthService.getDayStatus() || '';
      }
      
      // Get session data from parent window
      const sessionData = getSessionData();
      if (sessionData) {
        state.OurBranchID = sessionData.OurBranchID || '';
        state.AccountID = sessionData.AccountID || '';
        state.LoanSeries = sessionData.LoanSeries || '';
        state.ApplicationID = sessionData.ApplicationID || '';
        state.RepaymentAccountRequired = sessionData.RepaymentAccountRequired || false;
      }
      
      console.log('Session data initialized:', {
        OurBranchID: state.OurBranchID,
        AccountID: state.AccountID,
        LoanSeries: state.LoanSeries,
        ApplicationID: state.ApplicationID
      });
    } catch (error) {
      console.error('Error initializing from session:', error);
    }
  }

  /**
   * Get session data from parent window
   */
  function getSessionData() {
    try {
      // Try to get data from sessionStorage
      const sessionStr = sessionStorage.getItem('lm-repayment-accounts-context');
      if (sessionStr) {
        return JSON.parse(sessionStr);
      }
      
      // Try to get data from parent window
      if (global.parent && global.parent !== global) {
        const parentData = global.parent.getLoanMaintenanceContext?.();
        if (parentData) {
          return parentData;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error getting session data:', error);
      return null;
    }
  }

  /**
   * Bind event listeners
   */
  function bindEvents() {
    // Main action buttons
    if (elements.btnEdit) {
      elements.btnEdit.addEventListener('click', onEditClick);
    }
    if (elements.btnSave) {
      elements.btnSave.addEventListener('click', onSaveClick);
    }
    if (elements.btnCancel) {
      elements.btnCancel.addEventListener('click', onCancelClick);
    }
    if (elements.btnBack) {
      elements.btnBack.addEventListener('click', onBackClick);
    }
    
    // Row action buttons
    if (elements.btnAlter) {
      elements.btnAlter.addEventListener('click', onAlterClick);
    }
    if (elements.btnUpdate) {
      elements.btnUpdate.addEventListener('click', onUpdateClick);
    }
    if (elements.btnClear) {
      elements.btnClear.addEventListener('click', onClearClick);
    }
    
    // Field change events
    if (elements.isRepaymentAccount) {
      elements.isRepaymentAccount.addEventListener('change', onIsRepaymentAccountChange);
    }
    if (elements.isMainRepaymentAccount) {
      elements.isMainRepaymentAccount.addEventListener('change', onIsMainRepaymentAccountChange);
    }
  }

  // ============================================================================
  // DATA LOADING
  // ============================================================================

  /**
   * Load repayment account data from API
   */
  async function loadRepaymentAccountData() {
    try {
      hideError();
      
      // Validate required session data
      if (!state.OurBranchID || !state.AccountID) {
        showMessage('Branch ID and Account ID are required.', 'error');
        enableButtons(['btnBack']);
        disableButtons(['btnEdit', 'btnSave', 'btnCancel']);
        return;
      }
      
      const params = {
        OurBranchID: state.OurBranchID,
        AccountID: state.AccountID,
        LoanSeries: state.LoanSeries,
        ApplicationID: state.ApplicationID
      };
      
      const response = await RepaymentAccountsService.getRepaymentAccountDetails(params);
      
      if (response && response.success) {
        handleDataLoadSuccess(response.data);
      } else {
        handleDataLoadError(response);
      }
    } catch (error) {
      console.error('Error loading repayment account data:', error);
      showMessage('Failed to load repayment account data. Please try again.', 'error');
      enableButtons(['btnBack']);
      disableButtons(['btnEdit', 'btnSave', 'btnCancel']);
    }
  }

  /**
   * Handle successful data load
   */
  function handleDataLoadSuccess(data) {
    try {
      // Parse response data (similar to legacy eval(response.value.ResponseValue))
      if (data.RepaymentAccounts && Array.isArray(data.RepaymentAccounts)) {
        state.repaymentAccounts = data.RepaymentAccounts.map(record => ({
          RepaymentAccountID: record.RepaymentAccountID || '',
          AccountName: record.AccountName || '',
          Applicable: record.Applicable || false,
          IsMainRepaymentAccount: record.IsMainRepaymentAccount || false,
          RecoveryOrder: record.RecoveryOrder || 0,
          CreatedBy: record.CreatedBy || '',
          ModifiedBy: record.ModifiedBy || '',
          ModifiedOn: record.ModifiedOn || '',
          SupervisedBy: record.SupervisedBy || '',
          SupervisedOn: record.SupervisedOn || '',
          UpdateCount: record.UpdateCount || 1,
          ApplicationID: record.ApplicationID || state.ApplicationID,
          AccountID: record.AccountID || state.AccountID,
          LoanSeries: record.LoanSeries || state.LoanSeries,
          OurBranchID: record.OurBranchID || state.OurBranchID,
          ButtonMark: '',
          WFAppStatusID: record.WFAppStatusID || '',
          WFAdvStageID: record.WFAdvStageID || ''
        }));
        
        // Make a deep copy for local comparison
        state.repaymentAccountsLocal = JSON.parse(JSON.stringify(state.repaymentAccounts));
        
        // Check for special conditions (similar to legacy)
        checkEventStatus();
        
        // Render grid
        renderGrid();
        
        // Update button states
        state.hasRecords = state.repaymentAccounts.length > 0;
        if (state.hasRecords) {
          enableButtons(['btnEdit', 'btnBack']);
        } else {
          showMessage('No records to display.', 'info');
          disableButtons(['btnEdit']);
          enableButtons(['btnBack']);
        }
        
        state.hdnEditMode = 'NONE';
      } else {
        showMessage('No records to display.', 'info');
        disableButtons(['btnEdit']);
        enableButtons(['btnBack']);
      }
    } catch (error) {
      console.error('Error handling data load success:', error);
      showMessage('Error processing repayment account data.', 'error');
    }
  }

  /**
   * Handle data load error
   */
  function handleDataLoadError(response) {
    const message = response?.message || 'Failed to load repayment account data.';
    showMessage(message, 'error');
    enableButtons(['btnBack']);
    disableButtons(['btnEdit', 'btnSave', 'btnCancel']);
  }

  /**
   * Check event status (similar to legacy event ID checks)
   */
  function checkEventStatus() {
    // Check if record is in Edit mode by another operator
    if (state.hdnEventID === '3' && state.hdnEditOperator !== state.OperatorID) {
      showMessage('Record is being edited by another operator.', 'warning');
      disableButtons(['btnEdit', 'btnCancel', 'btnSave']);
      enableButtons(['btnBack']);
      return;
    }
    
    if (state.hdnEventID === '3' && state.hdnEditOperator === state.OperatorID) {
      showMessage('Record is being edited by another operator.', 'warning');
      enableButtons(['btnEdit', 'btnBack']);
      disableButtons(['btnSave', 'btnCancel']);
      return;
    }
    
    // Check if record is in disbursed state (DIS status)
    if (state.repaymentAccounts.length > 0) {
      const firstRecord = state.repaymentAccounts[0];
      if (firstRecord.WFAppStatusID === 'DIS' && firstRecord.WFAdvStageID === '60DISB') {
        showMessage(`Record is in ${firstRecord.WFAdvStage} status and cannot be edited.`, 'warning');
        state.hdnEditMode = 'NONE';
        enableButtons(['btnBack']);
        disableButtons(['btnEdit', 'btnSave', 'btnCancel']);
        return;
      }
    }
  }

  // ============================================================================
  // BUTTON HANDLERS - MAIN ACTIONS
  // ============================================================================

  /**
   * Handle Edit button click
   */
  async function onEditClick() {
    try {
      hideError();
      
      if (!state.hasRecords) {
        showMessage('No records to edit.', 'error');
        return;
      }
      
      // Check user rights
      const hasRights = await checkUserRights('EDIT');
      if (!hasRights) {
        return;
      }
      
      // Set edit mode
      state.mode = 'EDIT';
      state.hdnEditMode = 'EDIT';
      
      // Update UI
      disableButtons(['btnEdit', 'btnBack']);
      enableButtons(['btnSave', 'btnCancel']);
      
      // Reload data from local copy (for cancel functionality)
      state.repaymentAccounts = JSON.parse(JSON.stringify(state.repaymentAccountsLocal));
      renderGrid();
      
      // Clear editor fields
      clearEditorFields();
      
      console.log('Edit mode activated');
    } catch (error) {
      console.error('Error in onEditClick:', error);
      showMessage('Failed to enter edit mode.', 'error');
    }
  }

  /**
   * Handle Save button click
   */
  async function onSaveClick() {
    try {
      hideError();
      
      if (state.mode !== 'EDIT') {
        return;
      }
      
      // Validate data
      if (!validateBeforeSave()) {
        return;
      }
      
      // Confirm save
      const confirmed = await showConfirmDialog('Are you sure you want to save the changes?');
      if (!confirmed) {
        return;
      }
      
      // Disable save button to prevent double-click
      disableButtons(['btnSave']);
      
      // Get remarks if supervised
      let remarks = '';
      if (state.hdnIsSupervised === '1') {
        remarks = await getRemarks();
        if (remarks === null) {
          enableButtons(['btnSave']);
          return;
        }
      }
      
      // Prepare save parameters
      const params = {
        OurBranchID: state.OurBranchID,
        AccountID: state.AccountID,
        LoanSeries: state.LoanSeries,
        ApplicationID: state.ApplicationID,
        RepaymentAccounts: state.repaymentAccounts,
        Remarks: remarks,
        UpdateCount: state.hdnSVUpdateCount,
        IsSupervised: state.hdnIsSupervised
      };
      
      // Call save API
      const response = await RepaymentAccountsService.saveRepaymentAccounts(params);
      
      if (response && response.success) {
        handleSaveSuccess(response);
      } else {
        handleSaveError(response);
      }
    } catch (error) {
      console.error('Error in onSaveClick:', error);
      showMessage('Failed to save repayment accounts.', 'error');
      enableButtons(['btnSave']);
    }
  }

  /**
   * Handle successful save
   */
  async function handleSaveSuccess(response) {
    state.isEdited = false;
    
    if (state.hdnIsSupervised === '1') {
      // Supervised transaction
      enableButtons(['btnBack']);
      disableButtons(['btnEdit', 'btnSave', 'btnCancel']);
      showMessage('Repayment accounts saved successfully and sent for supervision.', 'success');
      renderGrid();
    } else {
      // Non-supervised transaction
      state.hdnEditMode = 'ONSAVE';
      enableButtons(['btnBack', 'btnEdit']);
      disableButtons(['btnSave', 'btnCancel']);
      state.isEdited = true;
      
      // Reload data
      await loadRepaymentAccountData();
      
      showMessage('Repayment accounts saved successfully.', 'success');
    }
    
    // Clear Behind The Scene fields
    clearBehindTheSceneFields();
  }

  /**
   * Handle save error
   */
  function handleSaveError(response) {
    const message = response?.message || 'Failed to save repayment accounts.';
    showMessage(message, 'error');
    enableButtons(['btnSave']);
  }

  /**
   * Handle Cancel button click
   */
  async function onCancelClick() {
    try {
      hideError();
      
      if (state.mode !== 'EDIT') {
        return;
      }
      
      // Confirm cancel
      const confirmed = await showConfirmDialog('Are you sure you want to cancel? All unsaved changes will be lost.');
      if (!confirmed) {
        return;
      }
      
      // Reset mode
      state.mode = 'VIEW';
      state.hdnEditMode = 'NONE';
      
      // Check user rights for NONE mode
      await checkUserRights('NONE');
      
      // Reload data from local copy
      state.repaymentAccounts = JSON.parse(JSON.stringify(state.repaymentAccountsLocal));
      renderGrid();
      
      // Clear editor fields
      clearEditorFields();
      
      // Update button states
      enableButtons(['btnEdit', 'btnBack']);
      disableButtons(['btnSave', 'btnCancel']);
      
      hideError();
      
      console.log('Edit mode cancelled');
    } catch (error) {
      console.error('Error in onCancelClick:', error);
      showMessage('Failed to cancel edit mode.', 'error');
    }
  }

  /**
   * Handle Back button click
   */
  async function onBackClick() {
    try {
      // Check if in edit mode
      if (state.mode === 'EDIT') {
        const confirmed = await showConfirmDialog('You have unsaved changes. Are you sure you want to go back?');
        if (!confirmed) {
          return;
        }
        
        // Release edit lock
        await checkUserRights('NONE');
      }
      
      // Close subwindow
      closeSubwindow();
    } catch (error) {
      console.error('Error in onBackClick:', error);
      closeSubwindow();
    }
  }

  // ============================================================================
  // BUTTON HANDLERS - ROW ACTIONS
  // ============================================================================

  /**
   * Handle Alter button click
   */
  function onAlterClick() {
    try {
      hideError();
      
      if (state.mode !== 'EDIT') {
        return;
      }
      
      if (state.selectedIndex < 0) {
        showMessage('Please select a record to alter.', 'error');
        return;
      }
      
      // Enable fields based on current state
      disableButtons(['btnAlter', 'btnUpdate', 'btnClear']);
      enableButtons(['btnUpdate', 'btnClear']);
      
      if (elements.isRepaymentAccount) {
        elements.isRepaymentAccount.disabled = false;
        
        // If IsRepaymentAccount is checked, enable related fields
        if (elements.isRepaymentAccount.checked) {
          if (elements.isMainRepaymentAccount) {
            elements.isMainRepaymentAccount.disabled = false;
          }
          if (elements.recoveryOrder) {
            elements.recoveryOrder.disabled = elements.isMainRepaymentAccount?.checked || false;
          }
        }
      }
      
      // Focus on recovery order field
      if (elements.recoveryOrder && !elements.recoveryOrder.disabled) {
        elements.recoveryOrder.focus();
      }
      
      console.log('Alter mode activated for row:', state.selectedIndex);
    } catch (error) {
      console.error('Error in onAlterClick:', error);
      showMessage('Failed to alter record.', 'error');
    }
  }

  /**
   * Handle Update button click
   */
  function onUpdateClick() {
    try {
      hideError();
      
      if (state.mode !== 'EDIT') {
        return;
      }
      
      if (state.selectedIndex < 0) {
        showMessage('Please select a record to update.', 'error');
        return;
      }
      
      // Validate update
      if (!validateUpdate()) {
        return;
      }
      
      // Read values from editor
      const updatedRecord = state.repaymentAccounts[state.selectedIndex];
      const isRepayment = elements.isRepaymentAccount?.checked || false;
      const isMain = elements.isMainRepaymentAccount?.checked || false;
      const order = parseInt(elements.recoveryOrder?.value || '0');
      
      // Update record
      const originalRecord = state.repaymentAccountsLocal[state.selectedIndex];
      
      if (originalRecord.Applicable === true || originalRecord.Applicable === 'true') {
        // Existing record - mark as modified
        updatedRecord.ModifiedBy = state.OperatorID;
        updatedRecord.UpdateCount = parseInt(originalRecord.UpdateCount || 0) + 1;
      } else {
        // New record - mark as created
        updatedRecord.CreatedBy = state.OperatorID;
        updatedRecord.UpdateCount = 2;
      }
      
      updatedRecord.Applicable = isRepayment;
      updatedRecord.IsMainRepaymentAccount = isMain;
      updatedRecord.RecoveryOrder = order;
      updatedRecord.ApplicationID = state.ApplicationID;
      updatedRecord.AccountID = state.AccountID;
      updatedRecord.LoanSeries = state.LoanSeries;
      updatedRecord.OurBranchID = state.OurBranchID;
      updatedRecord.ButtonMark = 'A'; // Mark as altered
      
      // Clear editor and re-render
      clearEditorFields();
      disableButtons(['btnAlter', 'btnUpdate', 'btnClear']);
      renderGrid();
      
      console.log('Record updated:', updatedRecord);
    } catch (error) {
      console.error('Error in onUpdateClick:', error);
      showMessage('Failed to update record.', 'error');
    }
  }

  /**
   * Handle Clear button click
   */
  async function onClearClick() {
    try {
      hideError();
      
      if (state.mode !== 'EDIT') {
        return;
      }
      
      // Confirm clear
      const confirmed = await showConfirmDialog('Are you sure you want to clear the current selection?');
      if (!confirmed) {
        return;
      }
      
      // Clear editor fields
      clearEditorFields();
      disableButtons(['btnAlter', 'btnUpdate', 'btnClear']);
      
      console.log('Editor cleared');
    } catch (error) {
      console.error('Error in onClearClick:', error);
    }
  }

  // ============================================================================
  // FIELD CHANGE HANDLERS
  // ============================================================================

  /**
   * Handle IsRepaymentAccount checkbox change
   */
  function onIsRepaymentAccountChange() {
    const isChecked = elements.isRepaymentAccount?.checked || false;
    
    if (isChecked) {
      // Enable related fields
      if (elements.isMainRepaymentAccount) {
        elements.isMainRepaymentAccount.disabled = false;
      }
      if (elements.recoveryOrder) {
        elements.recoveryOrder.disabled = false;
      }
    } else {
      // Disable and clear related fields
      if (elements.isMainRepaymentAccount) {
        elements.isMainRepaymentAccount.checked = false;
        elements.isMainRepaymentAccount.disabled = true;
      }
      if (elements.recoveryOrder) {
        elements.recoveryOrder.value = '';
        elements.recoveryOrder.disabled = true;
      }
    }
  }

  /**
   * Handle IsMainRepaymentAccount checkbox change
   */
  function onIsMainRepaymentAccountChange() {
    const isChecked = elements.isMainRepaymentAccount?.checked || false;
    
    if (isChecked) {
      // Set recovery order to 1 and disable field
      if (elements.recoveryOrder) {
        elements.recoveryOrder.value = '1';
        elements.recoveryOrder.disabled = true;
      }
    } else {
      // Enable recovery order field
      if (elements.recoveryOrder) {
        elements.recoveryOrder.disabled = false;
      }
    }
  }

  // ============================================================================
  // VALIDATIONS
  // ============================================================================

  /**
   * Validate before save
   */
  function validateBeforeSave() {
    let countRepaymentAccount = 0;
    let countMainRepaymentAccount = 0;
    let isEdited = false;
    
    for (let i = 0; i < state.repaymentAccounts.length; i++) {
      const record = state.repaymentAccounts[i];
      
      if (record.Applicable === 'true' || record.Applicable === true) {
        countRepaymentAccount++;
      }
      
      if (record.IsMainRepaymentAccount === 'true' || record.IsMainRepaymentAccount === true) {
        countMainRepaymentAccount++;
      }
      
      if (record.ButtonMark === 'A') {
        isEdited = true;
      }
    }
    
    // Check if any changes were made
    if (!isEdited) {
      showMessage('No changes to save.', 'error');
      return false;
    }
    
    // Check if at least one repayment account is selected (if required)
    if (countRepaymentAccount < 1 && state.RepaymentAccountRequired) {
      showMessage('At least one repayment account must be selected.', 'error');
      return false;
    }
    
    // Check if exactly one main repayment account is selected (if any repayment account is selected)
    if (countRepaymentAccount > 0 && countMainRepaymentAccount < 1) {
      showMessage('Exactly one main repayment account must be selected.', 'error');
      return false;
    }
    
    return true;
  }

  /**
   * Validate update operation
   */
  function validateUpdate() {
    const isRepayment = elements.isRepaymentAccount?.checked || false;
    
    if (isRepayment) {
      const order = elements.recoveryOrder?.value?.trim() || '';
      
      // Check if recovery order is provided
      if (order === '' || order === null || order === undefined) {
        showMessage('Recovery Order is required when Is Repayment Account is checked.', 'error');
        return false;
      }
      
      // Check if is main repayment account is selected
      const isMain = elements.isMainRepaymentAccount?.checked || false;
      
      // Check if another record already has IsMainRepaymentAccount = true
      for (let i = 0; i < state.repaymentAccounts.length; i++) {
        if (i !== state.selectedIndex && isMain) {
          const record = state.repaymentAccounts[i];
          if (record.IsMainRepaymentAccount === 'true' || record.IsMainRepaymentAccount === true) {
            showMessage('Only one main repayment account can be selected.', 'error');
            return false;
          }
        }
        
        // Check if recovery order is unique
        if (i !== state.selectedIndex) {
          const record = state.repaymentAccounts[i];
          if (parseInt(order) === parseInt(record.RecoveryOrder)) {
            showMessage('Recovery Order must be unique.', 'error');
            return false;
          }
        }
      }
    }
    
    return true;
  }

  // ============================================================================
  // GRID MANAGEMENT
  // ============================================================================

  /**
   * Render grid with repayment account records
   */
  function renderGrid() {
    if (!elements.rowsBody) return;
    
    elements.rowsBody.innerHTML = '';
    
    if (!state.repaymentAccounts || state.repaymentAccounts.length === 0) {
      if (elements.emptyState) {
        elements.emptyState.style.display = 'block';
      }
      return;
    }
    
    if (elements.emptyState) {
      elements.emptyState.style.display = 'none';
    }
    
    state.repaymentAccounts.forEach((record, index) => {
      const tr = document.createElement('tr');
      tr.style.cursor = 'pointer';
      
      // Highlight selected row
      if (index === state.selectedIndex) {
        tr.classList.add('table-active');
      }
      
      // Build row HTML
      const isRepaymentChecked = (record.Applicable === true || record.Applicable === 'true') ? 'checked' : '';
      const isMainChecked = (record.IsMainRepaymentAccount === true || record.IsMainRepaymentAccount === 'true') ? 'checked' : '';
      
      tr.innerHTML = `
        <td class="text-center">
          <input class="form-check-input" type="checkbox" ${isRepaymentChecked} disabled />
        </td>
        <td>${escapeHtml(record.RepaymentAccountID || '')}</td>
        <td>${escapeHtml(record.AccountName || '')}</td>
        <td class="text-center">
          <input class="form-check-input" type="checkbox" ${isMainChecked} disabled />
        </td>
        <td class="text-end">${record.RecoveryOrder || ''}</td>
      `;
      
      // Add click handler
      tr.addEventListener('click', () => {
        selectRow(index, record);
      });
      
      elements.rowsBody.appendChild(tr);
    });
  }

  /**
   * Select a row in the grid
   */
  function selectRow(index, record) {
    state.selectedIndex = index;
    
    // Load record data into editor
    if (elements.isRepaymentAccount) {
      elements.isRepaymentAccount.checked = (record.Applicable === true || record.Applicable === 'true');
    }
    if (elements.isMainRepaymentAccount) {
      elements.isMainRepaymentAccount.checked = (record.IsMainRepaymentAccount === true || record.IsMainRepaymentAccount === 'true');
    }
    if (elements.recoveryOrder) {
      elements.recoveryOrder.value = record.RecoveryOrder || '';
    }
    
    // Load Behind The Scene data
    if (elements.modifiedBy) {
      elements.modifiedBy.value = record.ModifiedBy || '';
    }
    if (elements.modifiedOn) {
      elements.modifiedOn.value = formatDate(record.ModifiedOn) || '';
    }
    if (elements.supervisedBy) {
      elements.supervisedBy.value = record.SupervisedBy || '';
    }
    if (elements.supervisedOn) {
      elements.supervisedOn.value = formatDate(record.SupervisedOn) || '';
    }
    
    // Enable Alter button if in edit mode
    if (state.hdnEditMode === 'EDIT') {
      disableButtons(['btnAlter', 'btnUpdate', 'btnClear']);
      enableButtons(['btnAlter']);
    }
    
    // Re-render grid to highlight selection
    renderGrid();
    
    console.log('Row selected:', index, record);
  }

  // ============================================================================
  // UI HELPERS
  // ============================================================================

  /**
   * Clear editor fields
   */
  function clearEditorFields() {
    if (elements.isRepaymentAccount) {
      elements.isRepaymentAccount.checked = false;
      elements.isRepaymentAccount.disabled = true;
    }
    if (elements.isMainRepaymentAccount) {
      elements.isMainRepaymentAccount.checked = false;
      elements.isMainRepaymentAccount.disabled = true;
    }
    if (elements.recoveryOrder) {
      elements.recoveryOrder.value = '';
      elements.recoveryOrder.disabled = true;
    }
    
    state.selectedIndex = -1;
    renderGrid();
  }

  /**
   * Clear Behind The Scene fields
   */
  function clearBehindTheSceneFields() {
    if (elements.modifiedBy) elements.modifiedBy.value = '';
    if (elements.modifiedOn) elements.modifiedOn.value = '';
    if (elements.supervisedBy) elements.supervisedBy.value = '';
    if (elements.supervisedOn) elements.supervisedOn.value = '';
  }

  /**
   * Enable specific buttons
   */
  function enableButtons(buttonNames) {
    buttonNames.forEach(name => {
      const btn = elements[name];
      if (btn) {
        btn.disabled = false;
      }
    });
  }

  /**
   * Disable specific buttons
   */
  function disableButtons(buttonNames) {
    buttonNames.forEach(name => {
      const btn = elements[name];
      if (btn) {
        btn.disabled = true;
      }
    });
  }

  /**
   * Show message
   */
  function showMessage(message, type = 'info') {
    if (!elements.errorDisplay || !elements.errorMessage) return;
    
    elements.errorMessage.textContent = message;
    elements.errorDisplay.className = 'alert mt-2 px-2';
    
    switch (type) {
      case 'error':
        elements.errorDisplay.classList.add('alert-danger');
        break;
      case 'success':
        elements.errorDisplay.classList.add('alert-success');
        break;
      case 'warning':
        elements.errorDisplay.classList.add('alert-warning');
        break;
      default:
        elements.errorDisplay.classList.add('alert-info');
    }
    
    elements.errorDisplay.style.display = 'block';
    
    console.log(`[${type.toUpperCase()}] ${message}`);
  }

  /**
   * Hide error message
   */
  function hideError() {
    if (elements.errorDisplay) {
      elements.errorDisplay.style.display = 'none';
    }
  }

  /**
   * Show confirm dialog
   */
  function showConfirmDialog(message) {
    return new Promise((resolve) => {
      const confirmed = confirm(message);
      resolve(confirmed);
    });
  }

  /**
   * Get remarks from user (for supervised transactions)
   */
  function getRemarks() {
    return new Promise((resolve) => {
      const remarks = prompt('Please enter remarks for this transaction:');
      resolve(remarks);
    });
  }

  /**
   * Check user rights
   */
  async function checkUserRights(mode) {
    try {
      const params = {
        Mode: mode,
        OurBranchID: state.OurBranchID,
        AccountID: state.AccountID,
        LoanSeries: state.LoanSeries,
        ApplicationID: state.ApplicationID,
        BankID: state.BankID,
        UpdateCount: state.hdnSVUpdateCount
      };
      
      const response = await RepaymentAccountsService.getUserRights(params);
      
      if (response && response.success) {
        state.hdnIsSupervised = response.data?.IsSupervised || '0';
        return true;
      } else {
        showMessage(response?.message || 'Failed to check user rights.', 'error');
        return false;
      }
    } catch (error) {
      console.error('Error checking user rights:', error);
      showMessage('Failed to check user rights.', 'error');
      return false;
    }
  }

  /**
   * Close subwindow
   */
  function closeSubwindow() {
    try {
      global.parent?.postMessage({ type: 'lm-subwindow-close' }, '*');
    } catch (error) {
      console.error('Error closing subwindow:', error);
      window.close();
    }
  }

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  /**
   * Format date for display
   */
  function formatDate(dateStr) {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    } catch {
      return dateStr;
    }
  }

  /**
   * Escape HTML special characters
   */
  function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return String(text).replace(/[&<>"']/g, m => map[m]);
  }

  // ============================================================================
  // BOOTSTRAP
  // ============================================================================

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})(window);

