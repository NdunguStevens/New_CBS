/**
 * Legal Expense Module
 * Modernized implementation aligned with legacy frmlegalExpense.js
 * Features: View account details, Manage transactions (New/Alter/Update/Remove), Calculate amounts, Save transactions
 */

(function (global) {
  if (global.__LegalExpenseLoaded) {
    console.warn("legal-expense.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LegalExpenseLoaded = true;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ========================================
  // STATE MANAGEMENT
  // ========================================
  const state = {
    transactions: [],           // Current transactions
    removedRows: [],            // Rows marked for removal (to send to DB with ButtonMark 'R')
    btsData: null,
    selectedIndex: -1,
    mode: 'view',               // 'view', 'edit', 'add', 'alter'
    hasRecords: false,
    hasChanges: false,          // Track unsaved changes
    addEnabled: true,           // Flag to control Add button (enabled on first load or after Cancel)
    loanSeries: null,
    accountCurrencyID: null,
    localCurrencyID: 'KES'
  };

  // ========================================
  // DOM ELEMENTS
  // ========================================
  const elements = {
    // Account Details Fields
    branchID: null,
    branchName: null,
    clientID: null,
    clientName: null,
    accountID: null,
    accountName: null,
    loanSeries: null,
    totalLegalExpense: null,

    // Transaction Fields
    transferType: null,
    till: null,
    transactionType: null,
    accountType: null,
    contraBranchID: null,
    contraBranchName: null,
    contraAccountID: null,
    contraAccountName: null,
    fixedAmount: null,
    exchangeRate: null,
    localAmount: null,
    referenceNo: null,
    forexGainLoss: null,
    narration: null,

    // Behind The Scene Fields
    currencyID: null,
    productID: null,
    systemDate: null,
    dayStatus: null,

    // Footer
    unpostedAmount: null,

    // Grid
    gridBody: null,
    emptyState: null,
    errorBox: null,
    errorMessage: null,

    // Buttons
    btnView: null,
    btnNew: null,
    btnAlter: null,
    btnRemove: null,
    btnUpdate: null,
    btnClear: null,
    btnProceed: null,
    btnDenomination: null,
    btnAdd: null,
    btnEdit: null,
    btnSave: null,
    btnCancel: null,
    btnBack: null
  };

  // ========================================
  // INITIALIZATION
  // ========================================
  function init() {
    console.log('[LegalExpense] Initializing...');
    
    const shell = $("[data-llex-root]");
    if (!shell) {
      console.error('[LegalExpense] Shell not found');
      return;
    }

    // Cache DOM elements
    cacheDomElements();
    
    // Initialize state from session
    initializeFromSession();
    
    // Bind event listeners
    bindEvents();
    
    // Initialize lookup functionality
    initializeLookups();
    
    // Set initial UI state
    disableTransactionFields();
    updateButtonStates();
    
    console.log('[LegalExpense] Initialization complete');
  }

  function cacheDomElements() {
    // Account Details
    elements.branchID = $('#BranchID');
    elements.branchName = $('#BranchName');
    elements.clientID = $('#ClientID');
    elements.clientName = $('#ClientName');
    elements.accountID = $('#AccountID');
    elements.accountName = $('#AccountName');
    elements.loanSeries = $('#LoanSeries');
    elements.totalLegalExpense = $('#TotalLegalExpense');

    // Transaction Fields
    elements.transferType = $('#TransferType');
    elements.till = $('#Till');
    elements.transactionType = $('#TransactionType');
    elements.accountType = $('#AccountType');
    elements.contraBranchID = $('#ContraBranchID');
    elements.contraBranchName = $('#ContraBranchName');
    elements.contraAccountID = $('#ContraAccountID');
    elements.contraAccountName = $('#ContraAccountName');
    elements.fixedAmount = $('#FixedAmount');
    elements.exchangeRate = $('#ExchangeRate');
    elements.localAmount = $('#LocalAmount');
    elements.referenceNo = $('#ReferenceNo');
    elements.forexGainLoss = $('#ForexGainLoss');
    elements.narration = $('#Narration');

    // Behind The Scene
    elements.currencyID = $('#CurrencyID');
    elements.productID = $('#ProductID');
    elements.systemDate = $('#SystemDate');
    elements.dayStatus = $('#DayStatus');

    // Footer
    elements.unpostedAmount = $('#UnpostedAmount');

    // Grid
    elements.gridBody = $('[data-llex-rows]');
    elements.emptyState = $('[data-llex-empty]');
    elements.errorBox = $('[data-llex-error]');
    elements.errorMessage = $('[data-error-message]');

    // Buttons - get by data-action
    elements.btnView = $('[data-action="view"]');
    elements.btnNew = $('[data-action="new"]');
    elements.btnAlter = $('[data-action="alter"]');
    elements.btnRemove = $('[data-action="remove"]');
    elements.btnUpdate = $('[data-action="update"]');
    elements.btnClear = $('[data-action="clear"]');
    elements.btnProceed = $('[data-action="proceed"]');
    elements.btnDenomination = $('[data-action="denomination"]');
    elements.btnAdd = $('[data-action="add"]');
    elements.btnEdit = $('[data-action="edit"]');
    elements.btnSave = $('[data-action="save"]');
    elements.btnCancel = $('[data-action="cancel"]');
    elements.btnBack = $('[data-action="back"]');
  }

  function initializeFromSession() {
    if (typeof AuthService !== 'undefined' && AuthService.getSession) {
      const session = AuthService.getSession();
      
      if (session) {
        // Set branch from session
        if (session.BranchID && elements.branchID) {
          elements.branchID.value = session.BranchID;
          elements.branchID.disabled = true;
        }
        if (session.BranchName && elements.branchName) {
          elements.branchName.value = session.BranchName;
        }

        // Set system date and day status
        if (session.SystemDate && elements.systemDate) {
          elements.systemDate.value = formatDate(session.SystemDate);
          state.workingDate = session.SystemDate;
        }
        if (session.DayStatus && elements.dayStatus) {
          elements.dayStatus.value = session.DayStatus;
        }
      }
    }
  }

  function bindEvents() {
    // Action buttons
    if (elements.btnView) elements.btnView.addEventListener('click', onViewClick);
    if (elements.btnNew) elements.btnNew.addEventListener('click', onNewClick);
    if (elements.btnAlter) elements.btnAlter.addEventListener('click', onAlterClick);
    if (elements.btnRemove) elements.btnRemove.addEventListener('click', onRemoveClick);
    if (elements.btnUpdate) elements.btnUpdate.addEventListener('click', onUpdateClick);
    if (elements.btnClear) elements.btnClear.addEventListener('click', onClearClick);
    if (elements.btnProceed) elements.btnProceed.addEventListener('click', onProceedClick);
    if (elements.btnDenomination) elements.btnDenomination.addEventListener('click', onDenominationClick);
    if (elements.btnAdd) elements.btnAdd.addEventListener('click', onAddClick);
    if (elements.btnEdit) elements.btnEdit.addEventListener('click', onEditClick);
    if (elements.btnSave) elements.btnSave.addEventListener('click', onSaveClick);
    if (elements.btnCancel) elements.btnCancel.addEventListener('click', onCancelClick);
    if (elements.btnBack) elements.btnBack.addEventListener('click', onBackClick);

    // Field change events
    if (elements.transferType) elements.transferType.addEventListener('change', onTransferTypeChange);
    if (elements.accountType) elements.accountType.addEventListener('change', onAccountTypeChange);
    if (elements.fixedAmount) elements.fixedAmount.addEventListener('input', onAmountChange);
    if (elements.exchangeRate) elements.exchangeRate.addEventListener('input', onExchangeRateChange);
  }

  // ========================================
  // BUTTON HANDLERS
  // ========================================

  /**
   * View button handler - Loads account details
   */
  async function onViewClick() {
    try {
      hideError();

      // Validate inputs
      if (!validateAccountInputs()) {
        return;
      }

      const params = {
        OurBranchID: elements.branchID.value,
        AccountID: elements.accountID.value
      };

      console.log('[LegalExpense] Loading account details:', params);
      showMessage('Loading account details...', 'info');

      const response = await LegalExpenseService.getLegalExpenseDetails(params);

      if (response.success) {
        // Bind data to Behind The Scene section
        if (response.Details02) {
          state.btsData = response.Details02;
          bindBehindTheSceneData(response.Details02);
        }

        // Load existing transactions if any
        if (response.Details01 && response.Details01.length > 0) {
          // Mark existing records with ButtonMark 'A' for alter
          state.transactions = response.Details01.map(row => ({
            ...row,
            ButtonMark: row.ButtonMark || 'A'
          }));
          state.removedRows = []; // Clear removed rows on data load
          bindTransactionsToGrid();
          calculateUnpostedAmount();
        }

        showMessage('Account details loaded successfully', 'success');
        state.hasRecords = true;
        state.hasChanges = false;
        state.addEnabled = true; // Enable Add on first data load
        state.mode = 'view';
        updateButtonStates();
      } else {
        showMessage(response.message || 'Failed to load account details', 'error');
      }
    } catch (error) {
      console.error('[LegalExpense] Error loading account details:', error);
      showMessage('An error occurred while loading account details', 'error');
    }
  }

  /**
   * Edit button handler - Enters edit mode and allows row selection
   */
  function onEditClick() {
    if (state.transactions.length === 0) {
      showMessage('No transactions to edit', 'warning');
      return;
    }

    console.log('[LegalExpense] Entering edit mode');
    state.mode = 'edit';
    state.selectedIndex = -1; // Clear any selection
    state.addEnabled = false; // Disable Add when in edit mode
    clearTransactionFields();
    enableTransactionFields();
    updateButtonStates();
    bindTransactionsToGrid(); // Re-render grid to enable selection
    
    showMessage('Click on a row to select it, or click New to add a new transaction', 'info');
  }

  /**
   * New button handler - Prepares form for new transaction
   */
  function onNewClick() {
    if (state.mode !== 'edit') {
      showMessage('Please click Edit first', 'warning');
      return;
    }

    console.log('[LegalExpense] Entering add mode');
    state.mode = 'add';
    state.selectedIndex = -1;
    clearTransactionFields();
    enableTransactionFields();
    
    // Set defaults
    if (elements.transactionType) elements.transactionType.value = 'LE';
    if (elements.accountType) elements.accountType.value = 'G';
    if (elements.exchangeRate) elements.exchangeRate.value = '1.0000';
    if (elements.fixedAmount) elements.fixedAmount.value = '0.00';
    if (elements.localAmount) elements.localAmount.value = '0.00';
    if (elements.forexGainLoss) elements.forexGainLoss.value = '0.00';
    
    updateButtonStates();
    bindTransactionsToGrid(); // Re-render to clear selection highlight
    
    if (elements.transferType) elements.transferType.focus();
  }

  /**
   * Alter button handler - Loads selected transaction for editing
   */
  function onAlterClick() {
    if (state.mode !== 'edit') {
      showMessage('Please click Edit first', 'warning');
      return;
    }

    if (state.selectedIndex < 0) {
      showMessage('Please select a transaction to alter', 'warning');
      return;
    }

    console.log('[LegalExpense] Entering alter mode for index:', state.selectedIndex);
    state.mode = 'alter';
    const txn = state.transactions[state.selectedIndex];
    loadTransactionToForm(txn);
    enableTransactionFields();
    updateButtonStates();
  }

  /**
   * Remove button handler - Marks selected transaction for removal
   */
  function onRemoveClick() {
    if (state.mode !== 'edit') {
      showMessage('Please click Edit first', 'warning');
      return;
    }

    if (state.selectedIndex < 0) {
      showMessage('Please select a transaction to remove', 'warning');
      return;
    }

    if (!confirm('Are you sure you want to remove this transaction?')) {
      return;
    }

    console.log('[LegalExpense] Removing transaction at index:', state.selectedIndex);
    
    // Get the row to remove
    const rowToRemove = state.transactions[state.selectedIndex];
    
    // Mark with ButtonMark 'R' for removal and add to removedRows
    rowToRemove.ButtonMark = 'R';
    state.removedRows.push(rowToRemove);
    
    // Remove from transactions array
    state.transactions.splice(state.selectedIndex, 1);
    
    // Reset selection and stay in edit mode
    state.selectedIndex = -1;
    state.hasChanges = true;
    
    bindTransactionsToGrid();
    calculateUnpostedAmount();
    clearTransactionFields();
    updateButtonStates();
    
    showMessage('Transaction marked for removal', 'success');
  }

  /**
   * Update button handler - Updates/adds transaction and returns to edit mode
   */
  function onUpdateClick() {
    if (state.mode !== 'add' && state.mode !== 'alter') {
      showMessage('No transaction in progress', 'warning');
      return;
    }

    if (!validateTransactionInputs()) {
      return;
    }

    const txn = readTransactionFromForm();

    if (state.mode === 'add') {
      // New transaction - set ButtonMark 'N'
      txn.ButtonMark = 'N';
      state.transactions.push(txn);
      console.log('[LegalExpense] Added new transaction with ButtonMark N');
      showMessage('Transaction added successfully', 'success');
    } else if (state.mode === 'alter') {
      // Altered transaction - set ButtonMark 'A'
      txn.ButtonMark = 'A';
      state.transactions[state.selectedIndex] = txn;
      console.log('[LegalExpense] Updated transaction at index', state.selectedIndex, 'with ButtonMark A');
      showMessage('Transaction updated successfully', 'success');
    }
    
    // Return to edit mode
    state.mode = 'edit';
    state.selectedIndex = -1;
    state.hasChanges = true;
    
    bindTransactionsToGrid();
    calculateUnpostedAmount();
    clearTransactionFields();
    updateButtonStates();
  }

  /**
   * Clear button handler - Clears transaction form and returns to edit mode
   */
  function onClearClick() {
    console.log('[LegalExpense] Clearing form, returning to edit mode');
    clearTransactionFields();
    state.selectedIndex = -1;
    state.mode = 'edit'; // Stay in edit mode
    updateButtonStates();
    bindTransactionsToGrid(); // Re-render to clear selection highlight
  }

  /**
   * Proceed button handler - Validates transactions before save
   */
  function onProceedClick() {
    if (state.transactions.length === 0) {
      showMessage('No transactions to proceed', 'warning');
      return;
    }

    // If in add mode, ask user to complete transaction first
    if (state.mode === 'add') {
      if (!validateTransactionInputs()) {
        return;
      }
      
      // Add current transaction with ButtonMark 'N'
      const txn = readTransactionFromForm();
      txn.ButtonMark = 'N';
      state.transactions.push(txn);
      state.hasChanges = true;
      bindTransactionsToGrid();
      calculateUnpostedAmount();
      clearTransactionFields();
      state.mode = 'view';
    }

    // Check if unposted amount matches
    const unpostedAmt = parseFloat(elements.unpostedAmount.value || '0');
    const totalExpense = parseFloat(elements.totalLegalExpense.value || '0');

    if (Math.abs(unpostedAmt - totalExpense) > 0.01) {
      showMessage(`Unposted amount (${unpostedAmt.toFixed(2)}) does not match Total Legal Expense (${totalExpense.toFixed(2)})`, 'warning');
      return;
    }

    showMessage('Ready to save. Click Save to proceed.', 'info');
    updateButtonStates();
  }

  /**
   * Denomination button handler (placeholder)
   */
  function onDenominationClick() {
    showMessage('Denomination functionality coming soon', 'info');
  }

  /**
   * Add button handler - Initiates adding a new transaction (only available when no data in grid)
   */
  function onAddClick() {
    if (!state.addEnabled) {
      showMessage('Add is not available. Use Edit to modify existing transactions.', 'warning');
      return;
    }

    if (state.transactions.length > 0) {
      showMessage('Cannot add when data exists in grid. Use Edit instead.', 'warning');
      return;
    }

    console.log('[LegalExpense] Starting new transaction via Add button');
    state.mode = 'add';
    state.selectedIndex = -1;
    state.addEnabled = false;
    
    clearTransactionFields();
    enableTransactionFields();
    
    // Set defaults
    if (elements.transactionType) elements.transactionType.value = 'LE';
    if (elements.accountType) elements.accountType.value = 'G';
    if (elements.exchangeRate) elements.exchangeRate.value = '1.0000';
    if (elements.fixedAmount) elements.fixedAmount.value = '0.00';
    if (elements.localAmount) elements.localAmount.value = '0.00';
    if (elements.forexGainLoss) elements.forexGainLoss.value = '0.00';
    
    updateButtonStates();
    
    if (elements.transferType) elements.transferType.focus();
  }
    
    showMessage('Transaction added successfully', 'success');
  }

  /**
   * Save button handler - Saves all transactions to database
   */
  async function onSaveClick() {
    try {
      if (state.transactions.length === 0) {
        showMessage('No transactions to save', 'warning');
        return;
      }

      if (!confirm('Are you sure you want to save these legal expense transactions?')) {
        return;
      }

      const params = {
        OurBranchID: elements.branchID.value,
        LoanAccountID: elements.accountID.value,
        LoanSeries: state.loanSeries,
        transactions: state.transactions
      };

      console.log('[LegalExpense] Saving transactions:', params);
      showMessage('Saving legal expense transactions...', 'info');

      const response = await LegalExpenseService.saveLegalExpenseTransaction(params);

      if (response.success) {
        showMessage('Legal expense transactions saved successfully', 'success');
        
        // Reset form after successful save
        setTimeout(() => {
          resetForm();
        }, 1500);
      } else {
        showMessage(response.message || 'Failed to save legal expense transactions', 'error');
      }
    } catch (error) {
      console.error('[LegalExpense] Error saving transactions:', error);
      showMessage('An error occurred while saving transactions', 'error');
    }
  }

  /**
   * Cancel button handler - Resets form and enables Add
   */
  function onCancelClick() {
    if (state.hasChanges) {
      if (!confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
        return;
      }
    }

    console.log('[LegalExpense] Cancelling, resetting to view mode');
    state.addEnabled = true; // Enable Add on Cancel
    resetForm();
  }

  /**
   * Back button handler - Closes subwindow
   */
  function onBackClick() {
    if (state.transactions.length > 0) {
      if (!confirm('Are you sure you want to go back? All unsaved transactions will be lost.')) {
        return;
      }
    }

    closeSubwindow();
  }

  // ========================================
  // FIELD CHANGE HANDLERS
  // ========================================

  function onTransferTypeChange() {
    const transferType = elements.transferType.value;
    
    // If Cash, enable Till field
    if (transferType === 'C') {
      if (elements.till) elements.till.disabled = false;
      // Contra fields might not be needed for cash
    } else if (transferType === 'T') {
      if (elements.till) {
        elements.till.disabled = true;
        elements.till.value = '';
      }
    }

    // Clear contra fields
    if (elements.contraBranchID) elements.contraBranchID.value = '';
    if (elements.contraBranchName) elements.contraBranchName.value = '';
    if (elements.contraAccountID) elements.contraAccountID.value = '';
    if (elements.contraAccountName) elements.contraAccountName.value = '';
  }

  function onAccountTypeChange() {
    // Clear contra account when account type changes
    if (elements.contraAccountID) elements.contraAccountID.value = '';
    if (elements.contraAccountName) elements.contraAccountName.value = '';
  }

  function onAmountChange() {
    calculateLocalAmount();
  }

  function onExchangeRateChange() {
    calculateLocalAmount();
  }

  // ========================================
  // VALIDATIONS
  // ========================================

  function validateAccountInputs() {
    if (!elements.branchID || !elements.branchID.value.trim()) {
      showMessage('Branch ID is required', 'error');
      if (elements.branchID) elements.branchID.focus();
      return false;
    }

    if (!elements.accountID || !elements.accountID.value.trim()) {
      showMessage('Account ID is required', 'error');
      if (elements.accountID) elements.accountID.focus();
      return false;
    }

    return true;
  }

  function validateTransactionInputs() {
    if (!elements.transferType || !elements.transferType.value) {
      showMessage('Transfer Type is required', 'error');
      if (elements.transferType) elements.transferType.focus();
      return false;
    }

    if (!elements.transactionType || !elements.transactionType.value) {
      showMessage('Transaction Type is required', 'error');
      if (elements.transactionType) elements.transactionType.focus();
      return false;
    }

    if (!elements.accountType || !elements.accountType.value) {
      showMessage('Account Type is required', 'error');
      if (elements.accountType) elements.accountType.focus();
      return false;
    }

    // Contra branch required for Transfer type
    if (elements.transferType.value === 'T') {
      if (!elements.contraBranchID || !elements.contraBranchID.value.trim()) {
        showMessage('Contra Branch ID is required for Transfer', 'error');
        if (elements.contraBranchID) elements.contraBranchID.focus();
        return false;
      }

      if (!elements.contraAccountID || !elements.contraAccountID.value.trim()) {
        showMessage('Contra Account ID is required for Transfer', 'error');
        if (elements.contraAccountID) elements.contraAccountID.focus();
        return false;
      }
    }

    if (!elements.fixedAmount || parseFloat(elements.fixedAmount.value || '0') <= 0) {
      showMessage('Fixed Amount must be greater than 0', 'error');
      if (elements.fixedAmount) elements.fixedAmount.focus();
      return false;
    }

    if (!elements.narration || !elements.narration.value.trim()) {
      showMessage('Narration is required', 'error');
      if (elements.narration) elements.narration.focus();
      return false;
    }

    return true;
  }

  // ========================================
  // DATA BINDING
  // ========================================

  function bindBehindTheSceneData(btsData) {
    if (!btsData) return;

    if (elements.currencyID && btsData.CurrencyID) {
      elements.currencyID.value = btsData.CurrencyID;
      state.accountCurrencyID = btsData.CurrencyID;
    }

    if (elements.productID && btsData.ProductID) {
      elements.productID.value = btsData.ProductID;
    }

    if (btsData.LoanSeries) {
      state.loanSeries = btsData.LoanSeries;
      if (elements.loanSeries) {
        elements.loanSeries.value = btsData.LoanSeries;
      }
    }

    if (btsData.TotalLegalExpense !== undefined) {
      if (elements.totalLegalExpense) {
        elements.totalLegalExpense.value = formatCurrency(btsData.TotalLegalExpense);
      }
    }

    if (btsData.AccountName && elements.accountName) {
      elements.accountName.value = btsData.AccountName;
    }
  }

  function bindTransactionsToGrid() {
    if (!elements.gridBody) return;

    elements.gridBody.innerHTML = '';

    if (!state.transactions || state.transactions.length === 0) {
      if (elements.emptyState) elements.emptyState.style.display = '';
      return;
    }

    if (elements.emptyState) elements.emptyState.style.display = 'none';

    state.transactions.forEach((txn, index) => {
      const tr = document.createElement('tr');
      
      if (index === state.selectedIndex) {
        tr.classList.add('table-active');
      }

      tr.innerHTML = `
        <td>${escapeHtml(txn.ContraBranchID || '')}</td>
        <td>${escapeHtml(txn.TrxTypeID || '')}</td>
        <td>${escapeHtml(txn.AccountType || '')}</td>
        <td>${escapeHtml(txn.ContraAccountID || '')}</td>
        <td class="text-end">${formatCurrency(txn.TrxAmount)}</td>
        <td class="text-end">${formatCurrency(txn.LocalAmount)}</td>
        <td class="text-end">${formatNumber(txn.ExchangeRate, 4)}</td>
        <td>${escapeHtml(txn.ReferenceNo || '')}</td>
        <td>${escapeHtml(txn.Narration || '')}</td>
      `;

      tr.style.cursor = 'pointer';
      tr.addEventListener('click', () => {
        // Allow selection in view mode or edit mode
        if (state.mode !== 'view' && state.mode !== 'edit') return;
        state.selectedIndex = index;
        loadTransactionToForm(state.transactions[index]);
        bindTransactionsToGrid(); // Re-render to update selection
        updateButtonStates(); // Update button states based on selection
      });

      elements.gridBody.appendChild(tr);
    });
  }

  function readTransactionFromForm() {
    return {
      TransferType: elements.transferType?.value || '',
      TrxTypeID: elements.transactionType?.value || 'LE',
      AccountType: elements.accountType?.value || 'G',
      ContraBranchID: elements.contraBranchID?.value || '',
      ContraAccountID: elements.contraAccountID?.value || '',
      TrxAmount: elements.fixedAmount?.value || '0.00',
      LocalAmount: elements.localAmount?.value || '0.00',
      ExchangeRate: elements.exchangeRate?.value || '1.0000',
      ForexGainLoss: elements.forexGainLoss?.value || '0.00',
      ReferenceNo: elements.referenceNo?.value || '',
      Narration: elements.narration?.value || '',
      TillID: elements.till?.value || ''
    };
  }

  function loadTransactionToForm(txn) {
    if (!txn) return;

    if (elements.transferType) elements.transferType.value = txn.TransferType || '';
    if (elements.transactionType) elements.transactionType.value = txn.TrxTypeID || 'LE';
    if (elements.accountType) elements.accountType.value = txn.AccountType || 'G';
    if (elements.contraBranchID) elements.contraBranchID.value = txn.ContraBranchID || '';
    if (elements.contraAccountID) elements.contraAccountID.value = txn.ContraAccountID || '';
    if (elements.fixedAmount) elements.fixedAmount.value = txn.TrxAmount || '0.00';
    if (elements.localAmount) elements.localAmount.value = txn.LocalAmount || '0.00';
    if (elements.exchangeRate) elements.exchangeRate.value = txn.ExchangeRate || '1.0000';
    if (elements.forexGainLoss) elements.forexGainLoss.value = txn.ForexGainLoss || '0.00';
    if (elements.referenceNo) elements.referenceNo.value = txn.ReferenceNo || '';
    if (elements.narration) elements.narration.value = txn.Narration || '';
    if (elements.till) elements.till.value = txn.TillID || '';
  }

  // ========================================
  // CALCULATIONS
  // ========================================

  function calculateLocalAmount() {
    const fixedAmt = parseFloat(elements.fixedAmount?.value || '0');
    const exRate = parseFloat(elements.exchangeRate?.value || '1');
    
    const localAmt = fixedAmt * exRate;
    
    if (elements.localAmount) {
      elements.localAmount.value = formatCurrency(localAmt);
    }

    // Calculate forex gain/loss if account currency differs from local
    if (state.accountCurrencyID && state.accountCurrencyID !== state.localCurrencyID) {
      // Placeholder - would need actual calculation logic from legacy system
      if (elements.forexGainLoss) {
        elements.forexGainLoss.value = '0.00';
      }
    }
  }

  function calculateUnpostedAmount() {
    let total = 0;
    
    state.transactions.forEach(txn => {
      const amt = parseFloat(String(txn.TrxAmount || '0').replace(/,/g, ''));
      if (!isNaN(amt)) {
        total += amt;
      }
    });

    if (elements.unpostedAmount) {
      elements.unpostedAmount.value = formatCurrency(total);
    }
  }

  // ========================================
  // UI HELPERS
  // ========================================

  function updateButtonStates() {
    const hasSelection = state.selectedIndex >= 0;
    const inEditMode = state.mode === 'edit'; // Edit mode is when Edit button was clicked
    const hasRecords = state.transactions.length > 0;
    const hasChanges = state.hasChanges;

    // Horizontal (form) buttons: New, Alter, Remove, Update, Clear
    // Disable all horizontal buttons by default
    if (elements.btnNew) elements.btnNew.disabled = true;
    if (elements.btnAlter) elements.btnAlter.disabled = true;
    if (elements.btnRemove) elements.btnRemove.disabled = true;
    if (elements.btnUpdate) elements.btnUpdate.disabled = true;
    if (elements.btnClear) elements.btnClear.disabled = true;

    // Horizontal button logic based on mode
    if (state.mode === 'edit') {
      // Edit clicked and NO row selected - enable New
      if (!hasSelection) {
        if (elements.btnNew) elements.btnNew.disabled = false;
      } else {
        // Row is selected - enable Alter, Remove, Update, Clear
        if (elements.btnAlter) elements.btnAlter.disabled = false;
        if (elements.btnRemove) elements.btnRemove.disabled = false;
        if (elements.btnUpdate) elements.btnUpdate.disabled = false;
        if (elements.btnClear) elements.btnClear.disabled = false;
      }
    } else if (state.mode === 'add') {
      // In add mode (New clicked) - enable Update and Clear
      if (elements.btnUpdate) elements.btnUpdate.disabled = false;
      if (elements.btnClear) elements.btnClear.disabled = false;
    } else if (state.mode === 'alter') {
      // In alter mode - enable Update and Clear
      if (elements.btnUpdate) elements.btnUpdate.disabled = false;
      if (elements.btnClear) elements.btnClear.disabled = false;
    }

    // Right-side buttons (View, Add, Edit, Delete, Save, Cancel)
    // View is always disabled
    if (elements.btnView) elements.btnView.disabled = true;
    
    // Add: Disabled if data exists in grid, otherwise check addEnabled
    if (elements.btnAdd) elements.btnAdd.disabled = hasRecords || !state.addEnabled;
    
    // Edit: Enabled if data exists in grid
    if (elements.btnEdit) elements.btnEdit.disabled = !hasRecords;
    
    // Proceed: Enable when there are transactions
    if (elements.btnProceed) elements.btnProceed.disabled = !hasRecords;
    
    // Save: Enabled when there are changes
    if (elements.btnSave) elements.btnSave.disabled = !hasChanges;
    
    // Cancel: Always enabled
    if (elements.btnCancel) elements.btnCancel.disabled = false;
  }

  function enableTransactionFields() {
    if (elements.transferType) elements.transferType.disabled = false;
    if (elements.transactionType) elements.transactionType.disabled = false;
    if (elements.accountType) elements.accountType.disabled = false;
    if (elements.contraBranchID) elements.contraBranchID.disabled = false;
    if (elements.contraAccountID) elements.contraAccountID.disabled = false;
    if (elements.fixedAmount) elements.fixedAmount.disabled = false;
    if (elements.exchangeRate) elements.exchangeRate.disabled = false;
    if (elements.referenceNo) elements.referenceNo.disabled = false;
    if (elements.narration) elements.narration.disabled = false;
  }

  function disableTransactionFields() {
    if (elements.transferType) elements.transferType.disabled = true;
    if (elements.till) elements.till.disabled = true;
    if (elements.transactionType) elements.transactionType.disabled = true;
    if (elements.accountType) elements.accountType.disabled = true;
    if (elements.contraBranchID) elements.contraBranchID.disabled = true;
    if (elements.contraAccountID) elements.contraAccountID.disabled = true;
    if (elements.fixedAmount) elements.fixedAmount.disabled = true;
    if (elements.exchangeRate) elements.exchangeRate.disabled = true;
    if (elements.referenceNo) elements.referenceNo.disabled = true;
    if (elements.narration) elements.narration.disabled = true;
  }

  function clearTransactionFields() {
    if (elements.transferType) elements.transferType.value = '';
    if (elements.till) elements.till.value = '';
    if (elements.transactionType) elements.transactionType.value = '';
    if (elements.accountType) elements.accountType.value = '';
    if (elements.contraBranchID) elements.contraBranchID.value = '';
    if (elements.contraBranchName) elements.contraBranchName.value = '';
    if (elements.contraAccountID) elements.contraAccountID.value = '';
    if (elements.contraAccountName) elements.contraAccountName.value = '';
    if (elements.fixedAmount) elements.fixedAmount.value = '0.00';
    if (elements.exchangeRate) elements.exchangeRate.value = '1.0000';
    if (elements.localAmount) elements.localAmount.value = '0.00';
    if (elements.forexGainLoss) elements.forexGainLoss.value = '0.00';
    if (elements.referenceNo) elements.referenceNo.value = '';
    if (elements.narration) elements.narration.value = '';
  }

  function resetForm() {
    // Clear account details
    if (elements.clientID) elements.clientID.value = '';
    if (elements.clientName) elements.clientName.value = '';
    if (elements.accountID) elements.accountID.value = '';
    if (elements.accountName) elements.accountName.value = '';
    if (elements.loanSeries) elements.loanSeries.value = '';
    if (elements.totalLegalExpense) elements.totalLegalExpense.value = '0.00';

    // Clear BTS fields
    if (elements.currencyID) elements.currencyID.value = '';
    if (elements.productID) elements.productID.value = '';

    // Clear transactions
    state.transactions = [];
    state.removedRows = [];
    state.btsData = null;
    state.selectedIndex = -1;
    state.mode = 'view';
    state.hasRecords = false;
    state.hasChanges = false;
    state.addEnabled = true;

    // Clear grid
    bindTransactionsToGrid();
    
    // Clear transaction fields
    clearTransactionFields();
    
    // Reset unposted amount
    if (elements.unpostedAmount) elements.unpostedAmount.value = '0.00';

    // Disable transaction fields
    disableTransactionFields();
    
    // Update button states
    updateButtonStates();
    
    // Clear any messages
    hideError();
  }

  // ========================================
  // LOOKUP INTEGRATION
  // ========================================

  function initializeLookups() {
    if (typeof SearchService === 'undefined') {
      console.warn('[LegalExpense] SearchService not available');
      return;
    }

    // Branch lookup
    const branchLookupBtn = $('[data-lookup="branch"]');
    if (branchLookupBtn && elements.branchID && elements.branchName) {
      SearchService.initializeSearchButton(
        branchLookupBtn,
        'DIM_BRANCH',
        elements.branchID,
        elements.branchName,
        'BranchID',
        'BranchName',
        'IsActive=1'
      );
    }

    // Client lookup
    const clientLookupBtn = $('[data-lookup="client"]');
    if (clientLookupBtn && elements.clientID && elements.clientName) {
      SearchService.initializeSearchButton(
        clientLookupBtn,
        'ClientActiveID',
        elements.clientID,
        elements.clientName,
        'ClientID',
        'ClientName',
        () => {
          const branchID = elements.branchID?.value;
          return branchID ? `IsActive=1 AND OurBranchID='${branchID}'` : 'IsActive=1';
        }
      );
    }

    // Account lookup
    const accountLookupBtn = $('[data-lookup="account"]');
    if (accountLookupBtn && elements.accountID && elements.accountName) {
      SearchService.initializeSearchButton(
        accountLookupBtn,
        'LoanID',
        elements.accountID,
        elements.accountName,
        'AccountID',
        'AccountName',
        () => {
          const branchID = elements.branchID?.value;
          const clientID = elements.clientID?.value;
          let where = "ProductTypeID='LN' AND LoanStatusID IN ('A','N')";
          if (branchID) where += ` AND OurBranchID='${branchID}'`;
          if (clientID) where += ` AND ClientID='${clientID}'`;
          return where;
        }
      );
    }

    // Contra Branch lookup
    const contraBranchLookupBtn = $('[data-lookup="contra-branch"]');
    if (contraBranchLookupBtn && elements.contraBranchID && elements.contraBranchName) {
      SearchService.initializeSearchButton(
        contraBranchLookupBtn,
        'DIM_BRANCH',
        elements.contraBranchID,
        elements.contraBranchName,
        'BranchID',
        'BranchName',
        'IsActive=1'
      );
    }

    // Contra Account lookup
    const contraAccountLookupBtn = $('[data-lookup="contra-account"]');
    if (contraAccountLookupBtn && elements.contraAccountID && elements.contraAccountName) {
      contraAccountLookupBtn.addEventListener('click', async () => {
        const accountType = elements.accountType?.value;
        const contraBranchID = elements.contraBranchID?.value;

        if (!accountType) {
          showMessage('Please select Account Type first', 'warning');
          return;
        }

        let tableID = 'AccountID';
        if (accountType === 'G') {
          tableID = 'GLID';
        } else if (accountType === 'C') {
          tableID = 'CASAID';
        }

        let whereStmt = 'IsActive=1';
        if (contraBranchID) {
          whereStmt += ` AND OurBranchID='${contraBranchID}'`;
        }

        SearchService.initializeSearchButton(
          contraAccountLookupBtn,
          tableID,
          elements.contraAccountID,
          elements.contraAccountName,
          'AccountID',
          'AccountName',
          whereStmt
        );

        // Trigger the search
        contraAccountLookupBtn.click();
      });
    }
  }

  // ========================================
  // UTILITY FUNCTIONS
  // ========================================

  function showMessage(message, type = 'info') {
    console.log(`[LegalExpense] ${type.toUpperCase()}: ${message}`);
    
    if (elements.errorBox && elements.errorMessage) {
      elements.errorMessage.textContent = message;
      elements.errorBox.classList.remove('alert-danger', 'alert-warning', 'alert-info', 'alert-success');
      
      if (type === 'error') {
        elements.errorBox.classList.add('alert-danger');
      } else if (type === 'warning') {
        elements.errorBox.classList.add('alert-warning');
      } else if (type === 'success') {
        elements.errorBox.classList.add('alert-success');
      } else {
        elements.errorBox.classList.add('alert-info');
      }
      
      elements.errorBox.removeAttribute('hidden');
      
      // Auto-hide success/info messages after 3 seconds
      if (type === 'success' || type === 'info') {
        setTimeout(() => {
          hideError();
        }, 3000);
      }
    }
  }

  function hideError() {
    if (elements.errorBox) {
      elements.errorBox.setAttribute('hidden', '');
    }
    if (elements.errorMessage) {
      elements.errorMessage.textContent = '';
    }
  }

  function formatCurrency(value) {
    const num = parseFloat(String(value).replace(/,/g, ''));
    if (isNaN(num)) return '0.00';
    return num.toFixed(2);
  }

  function formatNumber(value, decimals = 2) {
    const num = parseFloat(String(value).replace(/,/g, ''));
    if (isNaN(num)) return '0'.padEnd(decimals + 2, '0');
    return num.toFixed(decimals);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function closeSubwindow() {
    try {
      if (window.self !== window.top) {
        window.parent.postMessage({ type: 'lm-subwindow-close' }, '*');
      }
    } catch (error) {
      console.error('[LegalExpense] Error closing subwindow:', error);
    }
  }

  // ========================================
  // BOOTSTRAP
  // ========================================

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})(window);
