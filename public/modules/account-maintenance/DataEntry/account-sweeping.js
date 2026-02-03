/**
 * Account Sweeping - Enterprise UI Controller
 * Loads sweeping configuration on page load following Account Maintenance patterns
 */
(() => {
  'use strict';

  // ============================================================================
  // DOM REFERENCES
  // ============================================================================
  const windowEl = document.querySelector('.de-window');
  const form = document.querySelector('.de-card__body');
  const tableBody = document.querySelector('#sweepingGrid tbody');
  const loadingOverlay = document.getElementById('loadingOverlay');
  const statusBar = document.querySelector('.de-status-bar');
  const messageBar = document.querySelector('.de-message-bar');
  const recordCountEl = document.getElementById('recordCount');

  // ============================================================================
  // STATE
  // ============================================================================
  const state = {
    mode: 'INIT', // INIT, VIEW, ADD, EDIT
    sweepingRecords: [],
    selectedRow: null,
    selectedRecord: null,
    isLoading: false,
    context: {
      OurBranchID: '',
      AccountID: '',
      OperatorID: ''
    },
    searchModal: null
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================
  const postClose = () => {
    window.parent?.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
  };

  const showLoader = (show) => {
    state.isLoading = show;
    if (loadingOverlay) {
      loadingOverlay.hidden = !show;
    }
    updateStatus(show ? 'Loading...' : 'Ready');
  };

  const updateStatus = (text) => {
    if (statusBar) {
      statusBar.textContent = text;
    }
  };

  const showMessage = (msg, type = 'info') => {
    if (!messageBar) return;
    
    messageBar.classList.remove('error', 'success', 'warning');
    if (type === 'error') messageBar.classList.add('error');
    else if (type === 'success') messageBar.classList.add('success');
    else if (type === 'warning') messageBar.classList.add('warning');
    
    const textEl = messageBar.querySelector('span');
    if (textEl) textEl.textContent = msg;
    messageBar.classList.add('show');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      messageBar.classList.remove('show');
    }, 5000);
  };

  const updateRecordCount = (count) => {
    if (recordCountEl) {
      recordCountEl.textContent = `${count} record${count !== 1 ? 's' : ''}`;
    }
  };

  const toggleLookupButtons = (enabled) => {
    document.querySelectorAll('.de-btn-lookup').forEach((btn) => {
      btn.disabled = !enabled;
    });
  };

  const clearForm = () => {
    if (!form) return;
    form.querySelectorAll('input[type="text"]').forEach((el) => (el.value = ''));
    form.querySelectorAll('select').forEach((el) => (el.selectedIndex = 0));
    form.querySelectorAll('input[type="checkbox"]').forEach((el) => (el.checked = false));
    state.selectedRow = null;
    state.selectedRecord = null;
  };

  // ============================================================================
  // CONTEXT FROM PARENT
  // ============================================================================
  const getContextFromParent = () => {
    try {
      // Try to get context from parent window (Account Maintenance)
      const parent = window.parent;
      if (parent && parent !== window) {
        // Check for AccountMaintenance state - this is the primary source
        if (parent.AccountMaintenanceState) {
          const parentState = parent.AccountMaintenanceState;
          console.log('[AccountSweeping] Parent AccountMaintenanceState:', parentState);
          
          state.context.OurBranchID = parentState.OurBranchID || '';
          state.context.AccountID = parentState.AccountID || '';
          state.context.OperatorID = parentState.OperatorID || '';
        } else {
          console.warn('[AccountSweeping] Parent AccountMaintenanceState not found');
        }
        
        // Fallback: try to read from parent's AuthService session
        if (!state.context.OurBranchID || !state.context.OperatorID) {
          try {
            const parentSession = parent.AuthService?.getSession?.();
            if (parentSession) {
              console.log('[AccountSweeping] Parent AuthService session:', parentSession);
              state.context.OurBranchID = state.context.OurBranchID || parentSession.branchID || parentSession.BranchID || parentSession.OurBranchID || '';
              state.context.OperatorID = state.context.OperatorID || parentSession.operatorID || parentSession.OperatorID || parentSession.operatorId || '';
            }
          } catch (authErr) {
            console.warn('[AccountSweeping] Could not read parent AuthService:', authErr);
          }
        }
      }
      
      // Local AuthService fallback
      if (!state.context.OurBranchID || !state.context.OperatorID) {
        try {
          const session = window.AuthService?.getSession?.();
          if (session) {
            console.log('[AccountSweeping] Local AuthService session:', session);
            state.context.OurBranchID = state.context.OurBranchID || session.branchID || session.BranchID || session.OurBranchID || '';
            state.context.OperatorID = state.context.OperatorID || session.operatorID || session.OperatorID || session.operatorId || '';
          }
        } catch (authErr) {
          console.warn('[AccountSweeping] Could not read local AuthService:', authErr);
        }
      }
      
      // Session storage fallback
      if (!state.context.OurBranchID || !state.context.OperatorID) {
        state.context.OurBranchID = state.context.OurBranchID || sessionStorage.getItem('OurBranchID') || sessionStorage.getItem('BranchID') || '';
        state.context.AccountID = state.context.AccountID || sessionStorage.getItem('AccountID') || '';
        state.context.OperatorID = state.context.OperatorID || sessionStorage.getItem('OperatorID') || '';
      }
      
      console.log('[AccountSweeping] Final context:', state.context);
      
    } catch (err) {
      console.error('[AccountSweeping] Error getting context from parent:', err);
    }
  };

  // ============================================================================
  // DATA LOADING
  // ============================================================================
  const loadSweepingData = async () => {
    const { OurBranchID, AccountID, OperatorID } = state.context;
    
    if (!OurBranchID || !AccountID) {
      console.warn('[AccountSweeping] Missing required context for loading data');
      showMessage('Missing Branch ID or Account ID. Please select an account first.', 'warning');
      renderEmptyGrid();
      return;
    }
    
    showLoader(true);
    
    try {
      const accountservice = window.accountservice || window.parent?.accountservice;
      
      if (!accountservice?.getAccountSweeping) {
        throw new Error('accountservice.getAccountSweeping is not available');
      }
      
      const payload = {
        OurBranchID,
        AccountID,
        OperatorID
      };
      
      console.log('[AccountSweeping] Loading with payload:', payload);
      
      const result = await accountservice.getAccountSweeping(payload);
      console.log('[AccountSweeping] API result:', result);
      
      // Extract data from response
      let records = [];
      if (result) {
        if (Array.isArray(result.Details) && result.Details.length > 0) {
          records = result.Details;
        } else if (Array.isArray(result.ResponseData) && result.ResponseData.length > 0) {
          records = result.ResponseData;
        } else if (Array.isArray(result.data) && result.data.length > 0) {
          records = result.data;
        } else if (Array.isArray(result) && result.length > 0) {
          records = result;
        }
      }
      
      state.sweepingRecords = records;
      state.selectedRecord = null; // Clear selection after reload
      state.selectedRow = null;
      console.log('[AccountSweeping] Loaded records:', records.length);
      
      renderGrid(records);
      updateRecordCount(records.length);
      state.mode = 'VIEW';
      updateButtonStates();
      
      if (records.length === 0) {
        showMessage('No sweeping configuration found for this account.', 'info');
      }
      
    } catch (error) {
      console.error('[AccountSweeping] Error loading data:', error);
      showMessage('Failed to load sweeping data: ' + error.message, 'error');
      renderEmptyGrid();
      state.mode = 'VIEW';
      updateButtonStates();
    } finally {
      showLoader(false);
    }
  };

  // ============================================================================
  // GRID RENDERING
  // ============================================================================
  const renderEmptyGrid = () => {
    if (!tableBody) return;
    tableBody.innerHTML = '<tr class="de-table__empty"><td colspan="5">No records to display.</td></tr>';
    updateRecordCount(0);
  };

  const renderGrid = (records) => {
    if (!tableBody) return;
    
    if (!records || records.length === 0) {
      renderEmptyGrid();
      return;
    }
    
    // Helper to find value case-insensitively
    const findValue = (record, ...keys) => {
      for (const key of keys) {
        const found = Object.keys(record).find(k => k.toLowerCase() === key.toLowerCase());
        if (found && record[found] !== undefined && record[found] !== null) {
          return record[found];
        }
      }
      return '—';
    };
    
    // Format currency values
    const formatAmount = (value) => {
      if (value === null || value === undefined || value === '—') return '—';
      const num = parseFloat(value);
      if (isNaN(num)) return value;
      return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };
    
    tableBody.innerHTML = records.map((record, idx) => {
      const sweepType = findValue(record, 'SweepType', 'SweepTypeID', 'Type', 'TransferType');
      const frequency = findValue(record, 'Frequency', 'FrequencyID', 'FrequencyType');
      const targetAccount = findValue(record, 'TargetAccountID', 'ToAccountID', 'DestinationAccount', 'TransferToAccount');
      const minBalance = formatAmount(findValue(record, 'MinimumBalance', 'MinBalance', 'ThresholdAmount', 'MinThreshold'));
      const status = findValue(record, 'Status', 'IsActive', 'Active');
      
      // Format status
      let statusDisplay = status;
      if (status === true || status === 'true' || status === '1' || status === 'Y') {
        statusDisplay = '<span class="status-active">Active</span>';
      } else if (status === false || status === 'false' || status === '0' || status === 'N') {
        statusDisplay = '<span class="status-inactive">Inactive</span>';
      }
      
      return `
        <tr data-index="${idx}" class="de-table__row">
          <td>${sweepType}</td>
          <td>${frequency}</td>
          <td>${targetAccount}</td>
          <td class="text-right">${minBalance}</td>
          <td>${statusDisplay}</td>
        </tr>
      `;
    }).join('');
    
    // Add row click handlers
    tableBody.querySelectorAll('tr[data-index]').forEach(row => {
      row.addEventListener('click', () => selectRow(row));
      row.addEventListener('dblclick', () => {
        selectRow(row);
        populateFormFromSelected();
      });
    });
  };

  const selectRow = (row) => {
    // Remove previous selection
    tableBody.querySelectorAll('tr').forEach(r => r.classList.remove('selected'));
    
    // Select new row
    row.classList.add('selected');
    state.selectedRow = row;
    
    const idx = parseInt(row.dataset.index, 10);
    state.selectedRecord = state.sweepingRecords[idx] || null;
    
    // Update button states based on selection
    updateButtonStates();
  };

  const populateFormFromSelected = () => {
    if (!state.selectedRecord || !form) return;
    
    const record = state.selectedRecord;
    
    // Helper to find value
    const findValue = (record, ...keys) => {
      for (const key of keys) {
        const found = Object.keys(record).find(k => k.toLowerCase() === key.toLowerCase());
        if (found && record[found] !== undefined && record[found] !== null) {
          return record[found];
        }
      }
      return '';
    };
    
    // Populate form fields
    const setField = (id, value) => {
      const el = document.getElementById(id);
      if (el) {
        if (el.type === 'checkbox') {
          el.checked = value === true || value === 'true' || value === '1' || value === 'Y';
        } else {
          el.value = value ?? '';
        }
      }
    };
    
    setField('sweepType', findValue(record, 'SweepType', 'SweepTypeID'));
    setField('frequency', findValue(record, 'Frequency', 'FrequencyID'));
    setField('targetAccountId', findValue(record, 'TargetAccountID', 'ToAccountID'));
    setField('targetAccountName', findValue(record, 'TargetAccountName', 'ToAccountName'));
    setField('minimumBalance', findValue(record, 'MinimumBalance', 'MinBalance'));
    setField('effectiveDate', findValue(record, 'EffectiveDate', 'StartDate'));
    setField('expiryDate', findValue(record, 'ExpiryDate', 'EndDate'));
    setField('isActive', findValue(record, 'IsActive', 'Status', 'Active'));
    
    // Populate BTS audit fields
    const setAuditField = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value || '—';
    };
    
    setAuditField('MakerID', findValue(record, 'MakerID', 'CreatedBy'));
    setAuditField('MakerDT', findValue(record, 'MakerDT', 'CreatedOn'));
    setAuditField('CheckerID', findValue(record, 'CheckerID', 'ApprovedBy'));
    setAuditField('CheckerDT', findValue(record, 'CheckerDT', 'ApprovedOn'));
    setAuditField('ModifierID', findValue(record, 'ModifierID', 'ModifiedBy'));
    setAuditField('ModifierDT', findValue(record, 'ModifierDT', 'ModifiedOn'));
  };

  // ============================================================================
  // EDIT MODE MANAGEMENT - Following BUTTON GUIDE.MD rules
  // ============================================================================
  const buttons = {
    view: document.querySelector('[data-action="view"]'),
    add: document.querySelector('[data-action="add"]'),
    edit: document.querySelector('[data-action="edit"]'),
    delete: document.querySelector('[data-action="delete"]'),
    save: document.querySelector('[data-action="save"]'),
    cancel: document.querySelector('[data-action="cancel"]'),
    close: document.querySelector('[data-action="close"]'),
    refresh: document.querySelector('[data-action="refresh"]')
  };

  const editableSelector = '.de-input:not([readonly]):not([disabled]), .de-select:not([disabled]), .de-checkbox';
  const getEditableControls = () => Array.from(form?.querySelectorAll(editableSelector) || []);

  const snapshot = new Map();
  const snapshotValues = () => {
    snapshot.clear();
    getEditableControls().forEach((el) => {
      const key = el.name || el.id;
      snapshot.set(key, el.type === 'checkbox' ? el.checked : el.value);
    });
  };

  const restoreValues = () => {
    getEditableControls().forEach((el) => {
      const key = el.name || el.id;
      if (!snapshot.has(key)) return;
      if (el.type === 'checkbox') {
        el.checked = snapshot.get(key);
      } else {
        el.value = String(snapshot.get(key) ?? '');
      }
    });
  };

  /**
   * Update button states based on current state
   * Following BUTTON GUIDE.MD rules:
   * 
   * | State              | View | Add | Edit | Delete | Save | Cancel |
   * |--------------------|------|-----|------|--------|------|--------|
   * | Default (No Data)  | ✅   | ✅  | ❌   | ❌     | ❌   | ✅     |
   * | Record Selected    | ✅   | ✅  | ✅   | ✅     | ❌   | ✅     |
   * | Add Mode           | ❌   | ❌  | ❌   | ❌     | ✅   | ✅     |
   * | Edit Mode          | ❌   | ❌  | ❌   | ❌     | ✅   | ✅     |
   */
  const updateButtonStates = () => {
    const isEditing = state.mode === 'ADD' || state.mode === 'EDIT';
    const hasRecords = state.sweepingRecords.length > 0;

    // Required rules
    const initMode = state.mode === 'INIT';
    if (buttons.view) buttons.view.disabled = isEditing || initMode ? true : false;
    if (buttons.add) buttons.add.disabled = isEditing ? true : false;
    // Edit/Delete not part of the current flow
    if (buttons.edit) buttons.edit.disabled = true;
    if (buttons.delete) buttons.delete.disabled = true;
    if (buttons.save) buttons.save.disabled = !isEditing;
    if (buttons.cancel) buttons.cancel.disabled = !isEditing;

    if (isEditing) {
      updateStatus(`${state.mode} mode`);
    } else if (hasRecords) {
      updateStatus(`${state.sweepingRecords.length} record(s) loaded`);
    } else {
      updateStatus('Ready');
    }
  };

  const setEditMode = (isEditing, modeType = null) => {
    state.mode = isEditing ? (modeType || 'ADD') : 'VIEW';
    getEditableControls().forEach((el) => (el.disabled = !isEditing));
    toggleLookupButtons(isEditing);
    updateButtonStates();
  };

  // ============================================================================
  // SAVE FUNCTIONALITY
  // ============================================================================
  const validateForm = () => {
    const required = [
      { id: 'sweepType', label: 'Sweep Type' },
      { id: 'frequency', label: 'Frequency' },
      { id: 'targetAccountId', label: 'Target Account' },
      { id: 'minimumBalance', label: 'Minimum Balance' }
    ];

    for (const field of required) {
      const val = document.getElementById(field.id)?.value?.trim();
      if (!val) return { ok: false, message: `${field.label} is required.` };
    }

    const minBalanceVal = document.getElementById('minimumBalance')?.value || '';
    const minBalanceNum = Number(minBalanceVal);
    if (Number.isNaN(minBalanceNum) || minBalanceNum < 0) {
      return { ok: false, message: 'Minimum Balance must be a valid number.' };
    }

    return { ok: true };
  };

  const saveRecord = async () => {
    const validation = validateForm();
    if (!validation.ok) {
      showMessage(validation.message, 'error');
      return;
    }

    const { OurBranchID, AccountID, OperatorID } = state.context;

    if (!OurBranchID || !AccountID) {
      showMessage('Missing Branch ID or Account ID.', 'error');
      return;
    }

    const getValue = (id) => {
      const el = document.getElementById(id);
      if (!el) return '';
      return el.type === 'checkbox' ? (el.checked ? 'Y' : 'N') : el.value?.trim();
    };

    const payload = {
      OurBranchID,
      AccountID,
      OperatorID,
      SweepTypeID: getValue('sweepType'),
      FrequencyID: getValue('frequency'),
      TargetAccountID: getValue('targetAccountId'),
      MinimumBalance: getValue('minimumBalance'),
      EffectiveDate: getValue('effectiveDate'),
      ExpiryDate: getValue('expiryDate'),
      IsActive: getValue('isActive')
    };

    if (state.mode === 'EDIT' && state.selectedRecord) {
      const findValue = (record, ...keys) => {
        for (const key of keys) {
          const found = Object.keys(record).find(k => k.toLowerCase() === key.toLowerCase());
          if (found) return record[found];
        }
        return '';
      };
      payload.SweepID = findValue(state.selectedRecord, 'SweepID', 'ID', 'RecordID');
    }

    showLoader(true);

    try {
      const accountservice = window.accountservice || window.parent?.accountservice;

      if (!accountservice?.addEditAccountSweeping) {
        throw new Error('accountservice.addEditAccountSweeping is not available');
      }

      console.log('[AccountSweeping] Saving with payload:', payload);

      const result = await accountservice.addEditAccountSweeping(payload);
      console.log('[AccountSweeping] Save result:', result);

      if (result && (result.success || result.code === '00')) {
        showMessage('Sweeping configuration saved successfully.', 'success');
        snapshotValues();
        setEditMode(false);
        await loadSweepingData();
      } else {
        throw new Error(result?.message || 'Save failed');
      }

    } catch (error) {
      console.error('[AccountSweeping] Error saving:', error);
      showMessage('Failed to save: ' + error.message, 'error');
    } finally {
      showLoader(false);
    }
  };

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================
  const initEventHandlers = () => {
    // Title bar buttons (refresh, maximize, close)
    document.querySelectorAll('.de-title-btn[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        switch (action) {
          case 'refresh':
            loadSweepingData();
            break;
          case 'maximize':
            const isMaximized = windowEl?.classList.toggle('de-window--maximized');
            // Toggle icon between square and restore
            const maxIcon = btn.querySelector('i');
            if (maxIcon) {
              maxIcon.className = isMaximized ? 'bi bi-fullscreen-exit' : 'bi bi-square';
            }
            btn.title = isMaximized ? 'Restore' : 'Maximize';
            btn.setAttribute('aria-label', isMaximized ? 'Restore window' : 'Maximize window');
            break;
          case 'close':
            postClose();
            break;
        }
      });
    });

    // Lookup buttons
    document.querySelectorAll('.de-btn-lookup').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.mode !== 'ADD' && state.mode !== 'EDIT') return;
        const targetId = btn.getAttribute('data-lookup') || '';
        document.getElementById(targetId)?.focus();
        openSearchModal();
      });
    });

    // Action buttons
    buttons.view?.addEventListener('click', () => {
      loadSweepingData();
    });

    buttons.add?.addEventListener('click', () => {
      snapshotValues();
      clearForm();
      state.selectedRecord = null;
      setEditMode(true, 'ADD');
      document.getElementById('sweepType')?.focus();
    });

    buttons.cancel?.addEventListener('click', () => {
      restoreValues();
      state.mode = 'VIEW';
      getEditableControls().forEach((el) => (el.disabled = true));
      toggleLookupButtons(false);
      updateButtonStates();
    });

    buttons.save?.addEventListener('click', saveRecord);

    buttons.close?.addEventListener('click', postClose);

    // BTS toggle
    const btsHeader = document.getElementById('btsHeader');
    const btsBody = document.getElementById('btsBody');
    if (btsHeader && btsBody) {
      btsHeader.addEventListener('click', () => {
        btsBody.classList.toggle('collapsed');
        const icon = btsHeader.querySelector('.de-bts-toggle i');
        if (icon) {
          icon.classList.toggle('bi-chevron-up');
          icon.classList.toggle('bi-chevron-down');
        }
      });
    }
  };

  // ============================================================================
  // INITIALIZATION
  // ============================================================================
  const initSearchModal = () => {
    if (!window.SearchModal || !window.SearchService) return;
    state.searchModal = new window.SearchModal(window.SearchService);
  };

  const openSearchModal = () => {
    if (!state.searchModal) return;
    state.searchModal.open({
      searchId: 'AccountActiveID',
      onSelect: (record) => {
        const acctId = record.AccountID || record.AccountNo || record.AccountNumber || record.ClientAccountID || '';
        const acctName = record.AccountName || record.AccountTitle || record.AccountDescription || '';
        const idEl = document.getElementById('targetAccountId');
        const nameEl = document.getElementById('targetAccountName');
        if (idEl) idEl.value = acctId;
        if (nameEl) nameEl.value = acctName;
      }
    });
  };

  const init = () => {
    console.log('[AccountSweeping] Initializing...');
    
    // Get context from parent
    getContextFromParent();
    
    // Initialize search modal
    initSearchModal();

    // Initialize event handlers
    initEventHandlers();
    
    // Set initial state - VIEW mode with form disabled
    state.mode = 'INIT';
    state.selectedRecord = null;
    snapshotValues();

    getEditableControls().forEach((el) => (el.disabled = true));
    toggleLookupButtons(false);

    updateButtonStates();

    loadSweepingData();
    
    console.log('[AccountSweeping] Initialization complete');
  };

  // Start initialization when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
