/**
 * Account Signatories - Enterprise UI Controller
 * Loads signatories grid on page load following Account Maintenance patterns
 */
(() => {
  'use strict';

  // ============================================================================
  // DOM REFERENCES
  // ============================================================================
  const windowEl = document.querySelector('.asg-window');
  const form = document.querySelector('.asg-card__body');
  const tableBody = document.getElementById('signatoryTableBody');
  const loadingOverlay = document.getElementById('loadingOverlay');
  const statusText = document.querySelector('.asg-status-text');
  const messageBar = document.querySelector('.asg-message-bar');
  const messageText = document.querySelector('.asg-message');

  // ============================================================================
  // STATE
  // ============================================================================
  const state = {
    mode: 'VIEW', // VIEW, ADD, EDIT
    signatories: [],
    selectedRow: null,
    pendingDeleteIndex: null, // Index of signatory pending delete confirmation
    pendingChanges: [], // Track new/modified/deleted items: { action: 'add'|'edit'|'delete', data: {...}, index: number }
    isLoading: false,
    updateCount: 0,
    context: {
      OurBranchID: '',   // Inherited from parent AccountMaintenanceState
      AccountID: '',     // Inherited from parent AccountMaintenanceState
      OperatorID: '',    // Inherited from parent AccountMaintenanceState
      ClientID: ''       // Inherited from parent AccountMaintenanceState
    },
    searchModal: null  // SearchModal instance for signatory lookup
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
    if (statusText) {
      statusText.textContent = text;
    }
  };

  const showMessage = (msg, type = 'info') => {
    // Route all messages to the validation summary area at top of form
    if (type === 'error' || type === 'warning') {
      showErrorMessage(msg);
    } else if (type === 'success') {
      showSuccessMessage(msg);
    } else {
      // For info messages, use the info variant of validation summary
      showInfoMessage(msg);
    }
  };

  /**
   * Show validation/error message in summary area at top of form
   */
  const showErrorMessage = (message) => {
    const formBody = document.querySelector('.asg-card__body');
    if (!formBody) return;
    
    let summary = formBody.querySelector('.asg-validation-summary');
    if (!summary) {
      summary = document.createElement('div');
      summary.className = 'asg-validation-summary';
      summary.setAttribute('role', 'alert');
      summary.setAttribute('aria-live', 'polite');
      
      const icon = document.createElement('i');
      icon.className = 'bi bi-exclamation-circle asg-validation-summary__icon';
      
      const text = document.createElement('span');
      text.className = 'asg-validation-summary__text';
      
      const closeBtn = document.createElement('button');
      closeBtn.className = 'asg-validation-summary__close';
      closeBtn.setAttribute('type', 'button');
      closeBtn.setAttribute('aria-label', 'Close notification');
      closeBtn.innerHTML = '<i class="bi bi-x"></i>';
      closeBtn.addEventListener('click', () => hideValidationSummary());
      
      summary.appendChild(icon);
      summary.appendChild(text);
      summary.appendChild(closeBtn);
      
      formBody.insertBefore(summary, formBody.firstChild);
    }
    
    // Update for error styling
    summary.classList.remove('asg-validation-summary--success');
    const iconEl = summary.querySelector('.asg-validation-summary__icon');
    if (iconEl) iconEl.className = 'bi bi-exclamation-circle asg-validation-summary__icon';
    
    const textEl = summary.querySelector('.asg-validation-summary__text');
    if (textEl) textEl.textContent = message;
    summary.classList.add('is-visible');
  };

  /**
   * Show success message in summary area at top of form
   */
  const showSuccessMessage = (message) => {
    const formBody = document.querySelector('.asg-card__body');
    if (!formBody) return;
    
    let summary = formBody.querySelector('.asg-validation-summary');
    if (!summary) {
      summary = document.createElement('div');
      summary.className = 'asg-validation-summary';
      summary.setAttribute('role', 'status');
      summary.setAttribute('aria-live', 'polite');
      
      const icon = document.createElement('i');
      icon.className = 'bi bi-check-circle asg-validation-summary__icon';
      
      const text = document.createElement('span');
      text.className = 'asg-validation-summary__text';
      
      const closeBtn = document.createElement('button');
      closeBtn.className = 'asg-validation-summary__close';
      closeBtn.setAttribute('type', 'button');
      closeBtn.setAttribute('aria-label', 'Close notification');
      closeBtn.innerHTML = '<i class="bi bi-x"></i>';
      closeBtn.addEventListener('click', () => hideValidationSummary());
      
      summary.appendChild(icon);
      summary.appendChild(text);
      summary.appendChild(closeBtn);
      
      formBody.insertBefore(summary, formBody.firstChild);
    }
    
    // Update for success styling
    summary.classList.add('asg-validation-summary--success');
    const iconEl = summary.querySelector('.asg-validation-summary__icon');
    if (iconEl) iconEl.className = 'bi bi-check-circle asg-validation-summary__icon';
    
    const textEl = summary.querySelector('.asg-validation-summary__text');
    if (textEl) textEl.textContent = message;
    summary.classList.add('is-visible');
  };

  /**
   * Hide validation summary
   */
  const hideValidationSummary = () => {
    const summaries = document.querySelectorAll('.asg-validation-summary');
    summaries.forEach(s => {
      s.classList.remove('is-visible');
      s.classList.remove('asg-validation-summary--success');
      s.classList.remove('asg-validation-summary--info');
    });
  };

  /**
   * Show info message in summary area at top of form
   */
  const showInfoMessage = (message) => {
    const formBody = document.querySelector('.asg-card__body');
    if (!formBody) return;
    
    let summary = formBody.querySelector('.asg-validation-summary');
    if (!summary) {
      summary = document.createElement('div');
      summary.className = 'asg-validation-summary asg-validation-summary--info';
      summary.setAttribute('role', 'status');
      summary.setAttribute('aria-live', 'polite');
      
      const icon = document.createElement('i');
      icon.className = 'bi bi-info-circle asg-validation-summary__icon';
      
      const text = document.createElement('span');
      text.className = 'asg-validation-summary__text';
      
      const closeBtn = document.createElement('button');
      closeBtn.className = 'asg-validation-summary__close';
      closeBtn.setAttribute('type', 'button');
      closeBtn.setAttribute('aria-label', 'Close notification');
      closeBtn.innerHTML = '<i class="bi bi-x"></i>';
      closeBtn.addEventListener('click', () => hideValidationSummary());
      
      summary.appendChild(icon);
      summary.appendChild(text);
      summary.appendChild(closeBtn);
      
      formBody.insertBefore(summary, formBody.firstChild);
    }
    
    // Update for info styling
    summary.className = 'asg-validation-summary asg-validation-summary--info';
    const iconEl = summary.querySelector('.asg-validation-summary__icon');
    if (iconEl) iconEl.className = 'bi bi-info-circle asg-validation-summary__icon';
    
    const textEl = summary.querySelector('.asg-validation-summary__text');
    if (textEl) textEl.textContent = message;
    summary.classList.add('is-visible');
  };

  /**
   * Show delete confirmation in validation summary with Yes/No buttons
   */
  const showDeleteConfirmation = (message) => {
    const formBody = document.querySelector('.asg-card__body');
    if (!formBody) return;
    
    // Remove existing summary
    let summary = formBody.querySelector('.asg-validation-summary');
    if (summary) {
      summary.remove();
    }
    
    summary = document.createElement('div');
    summary.className = 'asg-validation-summary asg-validation-summary--warning';
    summary.setAttribute('role', 'alert');
    summary.setAttribute('aria-live', 'polite');
    
    const icon = document.createElement('i');
    icon.className = 'bi bi-exclamation-triangle asg-validation-summary__icon';
    
    const text = document.createElement('span');
    text.className = 'asg-validation-summary__text';
    text.textContent = message;
    
    const btnGroup = document.createElement('div');
    btnGroup.className = 'asg-validation-summary__buttons';
    
    const yesBtn = document.createElement('button');
    yesBtn.className = 'asg-btn asg-btn--danger asg-btn--sm';
    yesBtn.type = 'button';
    yesBtn.textContent = 'Yes, Delete';
    yesBtn.addEventListener('click', () => {
      summary.remove();
      if (state.pendingDeleteIndex !== null) {
        handleDelete(state.pendingDeleteIndex);
        state.pendingDeleteIndex = null;
      }
    });
    
    const noBtn = document.createElement('button');
    noBtn.className = 'asg-btn asg-btn--secondary asg-btn--sm';
    noBtn.type = 'button';
    noBtn.textContent = 'Cancel';
    noBtn.addEventListener('click', () => {
      summary.remove();
      state.pendingDeleteIndex = null;
    });
    
    btnGroup.appendChild(yesBtn);
    btnGroup.appendChild(noBtn);
    
    summary.appendChild(icon);
    summary.appendChild(text);
    summary.appendChild(btnGroup);
    
    formBody.insertBefore(summary, formBody.firstChild);
  };

  const clearForm = () => {
    if (!form) return;
    form.querySelectorAll('input[type="text"]').forEach((el) => (el.value = ''));
    form.querySelectorAll('select').forEach((el) => (el.value = ''));
    const mandatory = document.getElementById('isMandatory');
    if (mandatory) mandatory.checked = false;
    state.selectedRow = null;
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
          console.log('[AccountSignatories] Parent AccountMaintenanceState:', parentState);
          
          // Inherit Branch and Operator from parent
          state.context.OurBranchID = parentState.OurBranchID || '';
          state.context.AccountID = parentState.AccountID || '';
          state.context.OperatorID = parentState.OperatorID || '';
          state.context.ClientID = parentState.ClientID || '';
          
          // Inherit Operating Mode and Instructions from parent
          state.context.OperatingModeID = parentState.OperatingModeID || '';
          state.context.OperatingModeDescription = parentState.OperatingModeDescription || '';
          state.context.OperatingInstructions = parentState.OperatingInstructions || '';
        } else {
          console.warn('[AccountSignatories] Parent AccountMaintenanceState not found');
        }
        
        // Fallback: try to read from parent's AuthService session
        if (!state.context.OurBranchID || !state.context.OperatorID) {
          try {
            const parentSession = parent.AuthService?.getSession?.();
            if (parentSession) {
              console.log('[AccountSignatories] Parent AuthService session:', parentSession);
              state.context.OurBranchID = state.context.OurBranchID || parentSession.branchID || parentSession.BranchID || parentSession.OurBranchID || '';
              state.context.OperatorID = state.context.OperatorID || parentSession.operatorID || parentSession.OperatorID || parentSession.operatorId || '';
            }
          } catch (authErr) {
            console.warn('[AccountSignatories] Could not read parent AuthService:', authErr);
          }
        }
      }
      
      // Local AuthService fallback (this iframe's window)
      if (!state.context.OurBranchID || !state.context.OperatorID) {
        try {
          const session = window.AuthService?.getSession?.();
          if (session) {
            console.log('[AccountSignatories] Local AuthService session:', session);
            state.context.OurBranchID = state.context.OurBranchID || session.branchID || session.BranchID || session.OurBranchID || '';
            state.context.OperatorID = state.context.OperatorID || session.operatorID || session.OperatorID || session.operatorId || '';
          }
        } catch (authErr) {
          console.warn('[AccountSignatories] Could not read local AuthService:', authErr);
        }
      }
      
      // Local session storage fallback (only if still missing)
      if (!state.context.OurBranchID || !state.context.OperatorID) {
        state.context.OurBranchID = state.context.OurBranchID || sessionStorage.getItem('OurBranchID') || sessionStorage.getItem('BranchID') || '';
        state.context.AccountID = state.context.AccountID || sessionStorage.getItem('AccountID') || '';
        state.context.OperatorID = state.context.OperatorID || sessionStorage.getItem('OperatorID') || '';
      }
      
      // Log warning if required values are still missing
      if (!state.context.OurBranchID) {
        console.warn('[AccountSignatories] MISSING: OurBranchID - will try to load dropdowns anyway');
      }
      if (!state.context.OperatorID) {
        console.warn('[AccountSignatories] MISSING: OperatorID - will try to load dropdowns anyway');
      }
      
      console.log('[AccountSignatories] Context loaded:', state.context);
      
      // Populate BTS fields from parent context
      populateBtsFromParent();
      
    } catch (err) {
      console.error('[AccountSignatories] Could not get parent context:', err);
    }
  };

  // ============================================================================
  // BTS (Behind The Scene) FUNCTIONS
  // ============================================================================
  const populateBtsFromParent = () => {
    const operatingModeEl = document.getElementById('operatingMode');
    const operatingInstructionEl = document.getElementById('operatingInstruction');
    
    if (operatingModeEl) {
      operatingModeEl.textContent = state.context.OperatingModeDescription || state.context.OperatingModeID || '-';
    }
    if (operatingInstructionEl) {
      operatingInstructionEl.textContent = state.context.OperatingInstructions || '-';
    }
  };

  const initBtsToggle = () => {
    const btsSection = document.getElementById('btsSection');
    const btsHeader = document.getElementById('btsHeader');
    const btsToggle = btsHeader?.querySelector('.asg-bts-toggle');
    
    if (!btsHeader || !btsSection) return;
    
    // Toggle collapse on header click
    btsHeader.addEventListener('click', (e) => {
      // Prevent toggle if clicking on specific interactive elements
      if (e.target.closest('button') && !e.target.closest('.asg-bts-toggle')) return;
      
      const isCollapsed = btsSection.classList.contains('collapsed');
      btsSection.classList.toggle('collapsed', !isCollapsed);
      btsHeader.setAttribute('aria-expanded', isCollapsed ? 'true' : 'false');
    });
  };

  // ============================================================================
  // SIGNATORY SEARCH (SearchService)
  // ============================================================================
  const initSearchModal = () => {
    // Initialize SearchModal if available
    if (typeof window.SearchModal === 'function') {
      state.searchModal = new window.SearchModal({
        prefix: 'asg',
        moduleID: '1000',
        getOperatorId: () => state.context.OperatorID || 'web_portal',
        getOurBranchId: () => state.context.OurBranchID || '',
        onError: (err) => {
          console.error('[AccountSignatories] Search error:', err);
          showMessage('Search failed: ' + (err?.message || err), 'error');
        }
      });
    } else {
      console.warn('[AccountSignatories] SearchModal not available');
    }
  };

  const openSignatorySearch = () => {
    if (!state.searchModal) {
      showMessage('Search functionality not available.', 'warning');
      return;
    }

    // Get ClientID from parent context for filtering
    let clientId = state.context.ClientID || '';
    
    // If not in context, try to read directly from parent form
    if (!clientId) {
      try {
        const parent = window.parent;
        if (parent && parent !== window) {
          // Try to read from parent's ClientID input field
          const parentClientIdEl = parent.document.getElementById('ClientID');
          if (parentClientIdEl) {
            clientId = parentClientIdEl.value?.trim() || '';
            // Update context for future use
            if (clientId) {
              state.context.ClientID = clientId;
              console.log('[AccountSignatories] ClientID read from parent form:', clientId);
            }
          }
        }
      } catch (err) {
        console.warn('[AccountSignatories] Could not read ClientID from parent form:', err);
      }
    }
    
    if (!clientId) {
      showMessage('Client ID is required to search signatories.', 'warning');
      return;
    }

    state.searchModal.open({
      tableID: 'ClientSignatoryID',
      whereStmt: `ClientID='${clientId}'`,
      searchFields: [
        { name: 'signatoryId', label: 'Signatory ID', column: 'SignatoryID' },
        { name: 'signatoryName', label: 'Signatory Name', column: 'SignatoryName' }
      ],
      onSelect: (record) => {
        // Populate form fields from selected record
        const sigIdEl = document.getElementById('signatoryId');
        const sigNameEl = document.getElementById('signatoryName');
        
        if (sigIdEl) {
          sigIdEl.value = record.SignatoryID || record.ClientSignatoryID || record.ID || '';
        }
        if (sigNameEl) {
          sigNameEl.value = record.SignatoryName || record.Name || record.ClientName || '';
        }
        
        console.log('[AccountSignatories] Signatory selected:', record);
      }
    });
  };

  // ============================================================================
  // GRID RENDERING
  // ============================================================================
  const renderGrid = (data) => {
    if (!tableBody) return;
    
    state.signatories = data || [];
    
    if (!Array.isArray(data) || data.length === 0) {
      tableBody.innerHTML = `
        <tr class="asg-table__empty">
          <td colspan="7">
            <div class="asg-empty-state">
              <i class="bi bi-inbox"></i>
              <span>No signatories found</span>
            </div>
          </td>
        </tr>
      `;
      updateStatus(`Ready - No records`);
      return;
    }

    tableBody.innerHTML = data.map((row, idx) => {
      // Log first row to see actual field names
      if (idx === 0) {
        console.log('[AccountSignatories] renderGrid - Row fields available:', Object.keys(row));
        console.log('[AccountSignatories] renderGrid - First row data:', JSON.stringify(row, null, 2));
      }
      
      // Get all keys from the row to dynamically map values
      const keys = Object.keys(row);
      
      // Helper function to find a value by partial key match (case-insensitive)
      // Returns the value even if it's 0 or empty string, only returns null if truly not found
      const findValue = (patterns) => {
        for (const pattern of patterns) {
          // First try exact match
          if (row.hasOwnProperty(pattern) && row[pattern] !== undefined && row[pattern] !== null) {
            return row[pattern];
          }
          // Then try case-insensitive match
          const lowerPattern = pattern.toLowerCase();
          for (const key of keys) {
            if (key.toLowerCase() === lowerPattern && row.hasOwnProperty(key) && row[key] !== undefined && row[key] !== null) {
              return row[key];
            }
          }
        }
        return null;
      };
      
      // Signatory ID - procedure returns SignatoryID
      const signatoryId = findValue([
        'SignatoryID', 'signatoryID', 'signatoryId', 'Signatoryid',
        'OperatorID', 'operatorID', 'operatorId',
        'ClientSignatoryID', 'clientSignatoryID',
        'ReferenceID', 'referenceID',
        'ID', 'Id', 'id'
      ]);
      
      // Signatory Name - procedure returns SignatoryName
      const signatoryName = findValue([
        'SignatoryName', 'signatoryName', 'Signatoryname',
        'OperatorName', 'operatorName',
        'ClientSignatoryName', 'clientSignatoryName',
        'Name', 'name'
      ]);
      
      // Signatory Type - procedure returns SignatoryType and SignatoryTypeID
      const sigType = findValue([
        'SignatoryType', 'signatoryType', 'Signatorytype',
        'SignatoryTypeID', 'signatoryTypeID',
        'TypeDescription', 'typeDescription',
        'Type', 'type'
      ]);
      
      // Limit - procedure returns Limit field
      const limit = findValue([
        'Limit', 'limit', 'LIMIT',
        'GroupID', 'groupID', 'groupId'
      ]);
      
      // Reference ID - procedure returns ReferenceID
      const seqNo = findValue([
        'ReferenceID', 'referenceID', 'referenceId', 'Referenceid',
        'SequenceNo', 'sequenceNo',
        'SeqNo', 'seqNo',
        'Sequence', 'sequence'
      ]);
      
      // Is Mandatory - check all possible field names and values
      const mandatoryVal = findValue([
        'IsMandatory', 'isMandatory', 'Ismandatory',
        'Mandatory', 'mandatory'
      ]);
      const isMandatory = mandatoryVal === true || mandatoryVal === 1 || mandatoryVal === '1' || 
                          mandatoryVal === 'Y' || mandatoryVal === 'Yes' || mandatoryVal === 'yes';
      
      // Display values - convert to string or show dash
      const displaySignatoryId = signatoryId !== null && signatoryId !== '' ? String(signatoryId) : '-';
      const displaySignatoryName = signatoryName !== null && signatoryName !== '' ? String(signatoryName) : '-';
      const displaySigType = sigType !== null && sigType !== '' ? String(sigType) : '-';
      const displayLimit = limit !== null && limit !== '' ? String(limit) : '-';
      const displaySeqNo = seqNo !== null && seqNo !== '' ? String(seqNo) : '-';
      
      // Check for new/modified status
      const isNewRow = row._isNew === true;
      const isModifiedRow = row._isModified === true;
      const rowClass = isNewRow ? 'asg-table__row asg-table__row--new' : 
                       isModifiedRow ? 'asg-table__row asg-table__row--modified' : 
                       'asg-table__row';
      const statusIndicator = isNewRow ? '<span class="asg-row-status asg-row-status--new" title="New (unsaved)">NEW</span>' :
                              isModifiedRow ? '<span class="asg-row-status asg-row-status--modified" title="Modified (unsaved)">MOD</span>' : '';
      
      return `
      <tr class="${rowClass}" data-index="${idx}" tabindex="0">
        <td>${escapeHtml(displaySignatoryId)} ${statusIndicator}</td>
        <td>${escapeHtml(displaySignatoryName)}</td>
        <td>${escapeHtml(displaySigType)}</td>
        <td>${escapeHtml(displayLimit)}</td>
        <td>${escapeHtml(displaySeqNo)}</td>
        <td>
          ${isMandatory ? 
            '<i class="bi bi-check-circle-fill asg-icon--yes" title="Yes"></i>' : 
            '<i class="bi bi-dash-circle asg-icon--no" title="No"></i>'}
        </td>
        <td>
          <div class="asg-row-actions">
            <button class="asg-row-btn asg-row-btn--edit" type="button" data-action="edit-row" data-index="${idx}" title="Edit" disabled>
              <i class="bi bi-pencil"></i>
            </button>
            <button class="asg-row-btn asg-row-btn--danger asg-row-btn--delete" type="button" data-action="delete-row" data-index="${idx}" title="Delete" disabled>
              <i class="bi bi-trash3"></i>
            </button>
          </div>
        </td>
      </tr>
    `}).join('');

    updateStatus(`Ready - ${data.length} record${data.length !== 1 ? 's' : ''}`);
    bindRowEvents();
    
    // Update button states based on whether grid has data
    updateButtonStates();
  };

  /**
   * Enable or disable row action buttons (edit/delete on each row)
   */
  const setRowActionsEnabled = (enabled) => {
    document.querySelectorAll('.asg-row-btn--edit, .asg-row-btn--delete').forEach(btn => {
      btn.disabled = !enabled;
    });
  };

  const escapeHtml = (text) => {
    if (text === null || text === undefined) return '';
    const str = String(text);
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  };

  const bindRowEvents = () => {
    // Row selection
    tableBody.querySelectorAll('.asg-table__row').forEach((row) => {
      row.addEventListener('click', (e) => {
        // Don't select if clicking action buttons
        if (e.target.closest('.asg-row-btn')) return;
        
        // Remove previous selection
        tableBody.querySelectorAll('.asg-table__row.selected').forEach(r => r.classList.remove('selected'));
        
        // Select this row
        row.classList.add('selected');
        state.selectedRow = parseInt(row.dataset.index, 10);
        
        // Populate form with row data
        const data = state.signatories[state.selectedRow];
        if (data) {
          populateForm(data);
        }
      });
      
      // Keyboard navigation
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          row.click();
        }
      });
    });

    // Row action buttons
    tableBody.querySelectorAll('[data-action="edit-row"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index, 10);
        const data = state.signatories[idx];
        if (data) {
          populateForm(data);
          state.selectedRow = idx;
          state.mode = 'EDIT';
          showMessage('Editing signatory. Make changes and click Save.', 'info');
        }
      });
    });

    tableBody.querySelectorAll('[data-action="delete-row"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index, 10);
        const data = state.signatories[idx];
        if (data) {
          // Show confirmation message in validation summary
          const sigName = data.SignatoryName || data.OperatorName || data.SignatoryID;
          state.pendingDeleteIndex = idx;
          showDeleteConfirmation(`Are you sure you want to delete signatory "${sigName}"?`);
        }
      });
    });
  };

  const populateForm = (data) => {
    if (!data) return;
    
    console.log('[AccountSignatories] Populating form with data:', data);
    
    const setValue = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.value = value ?? '';
    };
    
    // Signatory ID
    setValue('signatoryId', data.SignatoryID || data.OperatorID || data.signatoryID || '');
    
    // Group ID
    setValue('groupId', data.GroupID || data.groupID || '');
    
    // Signatory Type - try SignatoryTypeID first (for select dropdown), then SignatoryType
    const sigTypeSelect = document.getElementById('signatoryType');
    if (sigTypeSelect) {
      const typeValue = data.SignatoryTypeID || data.signatoryTypeID || data.SignatoryType || data.TypeID || '';
      sigTypeSelect.value = typeValue;
      // If exact match not found, try matching by text content
      if (!sigTypeSelect.value && data.SignatoryType) {
        Array.from(sigTypeSelect.options).forEach(opt => {
          if (opt.text === data.SignatoryType || opt.textContent === data.SignatoryType) {
            sigTypeSelect.value = opt.value;
          }
        });
      }
    }
    
    // Sequence No / Reference ID
    setValue('sequenceNo', data.ReferenceID || data.Sequence || data.SeqNo || data.SequenceNo || '');
    
    // Limit
    setValue('limit', data.Limit ?? data.limit ?? '');
    
    // Is Mandatory
    const mandatory = document.getElementById('isMandatory');
    if (mandatory) {
      const mandatoryVal = data.IsMandatory || data.isMandatory || data.Mandatory;
      mandatory.checked = mandatoryVal === true || mandatoryVal === 1 || mandatoryVal === '1' || 
                          mandatoryVal === 'Y' || mandatoryVal === 'Yes';
    }
    
    // Handle multi-select mandates
    const mandatesSelect = document.getElementById('mandates');
    if (mandatesSelect) {
      // Clear existing selections
      Array.from(mandatesSelect.options).forEach(opt => opt.selected = false);
      
      // Get mandates from data (could be comma-separated string or array)
      let mandateValues = [];
      if (data.Mandates) {
        if (Array.isArray(data.Mandates)) {
          mandateValues = data.Mandates;
        } else if (typeof data.Mandates === 'string') {
          mandateValues = data.Mandates.split(',').map(v => v.trim());
        }
      } else if (data.MandateIDs) {
        if (Array.isArray(data.MandateIDs)) {
          mandateValues = data.MandateIDs;
        } else if (typeof data.MandateIDs === 'string') {
          mandateValues = data.MandateIDs.split(',').map(v => v.trim());
        }
      }
      
      // Select matching options
      mandateValues.forEach(val => {
        const option = mandatesSelect.querySelector(`option[value="${val}"]`);
        if (option) option.selected = true;
      });
    }
    
    // BTS fields - update IDs to match actual elements
    const setAuditValue = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value ?? '-';
    };
    
    setAuditValue('createdBy', data.CreatedBy);
    setAuditValue('createdOn', data.CreatedOn ? formatDate(data.CreatedOn) : '-');
    setAuditValue('modifiedBy', data.ModifiedBy);
    setAuditValue('modifiedOn', data.ModifiedOn ? formatDate(data.ModifiedOn) : '-');
    setAuditValue('supervisedBy', data.SupervisedBy);
    setAuditValue('supervisedOn', data.SupervisedOn ? formatDate(data.SupervisedOn) : '-');
  };

  const formatDate = (value) => {
    if (!value) return '-';
    if (window.DataEntryUtils?.formatDate) {
      return window.DataEntryUtils.formatDate(value);
    }
    try {
      const d = new Date(value);
      if (isNaN(d.getTime())) return value;
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return value;
    }
  };

  // ============================================================================
  // API CALLS
  // ============================================================================
  const loadSignatories = async () => {
    console.log('[AccountSignatories] Loading signatories...');
    
    // Check if accountservice is available
    if (!window.accountservice?.getAccountOperatedBy) {
      console.error('[AccountSignatories] accountservice.getAccountOperatedBy not available');
      showMessage('Account service not available. Please refresh the page.', 'error');
      renderGrid([]);
      return;
    }

    // Validate required context - AccountID is needed to load signatories
    if (!state.context.AccountID) {
      console.warn('[AccountSignatories] No AccountID - showing empty grid');
      renderGrid([]);
      return;
    }

    showLoader(true);

    try {
      // Only send parameters the SP expects - OurBranchID, AccountID, OperatorID
      const requestData = {
        OurBranchID: state.context.OurBranchID || '',
        AccountID: state.context.AccountID,
        OperatorID: state.context.OperatorID || ''
      };

      console.log('[AccountSignatories] Request:', requestData);

      const result = await window.accountservice.getAccountOperatedBy(requestData);
      
      console.log('[AccountSignatories] Response:', result);

      if (!result?.success) {
        showMessage(result?.message || 'Failed to load signatories.', 'warning');
        renderGrid([]);
        return;
      }

      // Extract data from response - handle various response structures
      // The procedure returns TWO result sets:
      // 1. Status row (OperatorID, EventID, NewData, CreatedOn, UpdateCount)
      // 2. Actual signatory data (OurBranchID, AccountID, SignatoryID, SignatoryName, etc.)
      let rows = [];
      
      // Log the full response structure for debugging
      console.log('[AccountSignatories] Full API response:', result);
      console.log('[AccountSignatories] result.data:', result.data);
      console.log('[AccountSignatories] result.Details:', result.Details);
      
      const responseData = result.data;
      let statusRow = null;
      
      // Helper function to check if an array contains signatory data (not status data)
      const isSignatoryData = (arr) => {
        if (!Array.isArray(arr) || arr.length === 0) return false;
        const firstItem = arr[0];
        if (!firstItem || typeof firstItem !== 'object') return false;
        // Check for signatory-specific fields
        return (firstItem.SignatoryID !== undefined || 
                firstItem.SignatoryName !== undefined ||
                firstItem.signatoryID !== undefined ||
                firstItem.signatoryName !== undefined);
      };
      
      // Helper function to check if an array is a status/audit row
      const isStatusData = (arr) => {
        if (!Array.isArray(arr) || arr.length === 0) return false;
        const firstItem = arr[0];
        if (!firstItem || typeof firstItem !== 'object') return false;
        // Status rows typically have these fields
        return (firstItem.ResponseCode !== undefined || 
                firstItem.responseCode !== undefined ||
                firstItem.UpdateCount !== undefined ||
                firstItem.EventID !== undefined ||
                (firstItem.OperatorID !== undefined && firstItem.SignatoryID === undefined));
      };

      // Capture status/audit row (typically Details01) to retain UpdateCount
      if (responseData) {
        if (responseData.Details01 && isStatusData(responseData.Details01)) {
          statusRow = responseData.Details01[0];
        } else if (responseData.Details && isStatusData(responseData.Details)) {
          statusRow = responseData.Details[0];
        }

        if (!statusRow) {
          for (const key of Object.keys(responseData)) {
            const val = responseData[key];
            if (isStatusData(val)) {
              statusRow = val[0];
              break;
            }
          }
        }
      }

      if (!statusRow && result.Details && isStatusData(result.Details)) {
        statusRow = result.Details[0];
      }
      
      if (responseData) {
        console.log('[AccountSignatories] responseData type:', typeof responseData);
        console.log('[AccountSignatories] responseData keys:', Object.keys(responseData));
        
        // Check Details02 first (second result set - likely the actual data)
        if (responseData.Details02 && isSignatoryData(responseData.Details02)) {
          rows = responseData.Details02;
          console.log('[AccountSignatories] Found signatory data in Details02:', rows.length, 'rows');
        }
        // Then check Details01
        else if (responseData.Details01 && isSignatoryData(responseData.Details01)) {
          rows = responseData.Details01;
          console.log('[AccountSignatories] Found signatory data in Details01:', rows.length, 'rows');
        }
        // Check Details
        else if (responseData.Details && isSignatoryData(responseData.Details)) {
          rows = responseData.Details;
          console.log('[AccountSignatories] Found signatory data in Details:', rows.length, 'rows');
        }
        // If responseData itself is an array with signatory data
        else if (isSignatoryData(responseData)) {
          rows = responseData;
          console.log('[AccountSignatories] responseData is signatory array:', rows.length, 'rows');
        }
        // Scan all DetailsXX properties for signatory data
        else {
          for (let i = 1; i <= 10; i++) {
            const key = `Details${String(i).padStart(2, '0')}`;
            if (responseData[key] && isSignatoryData(responseData[key])) {
              rows = responseData[key];
              console.log(`[AccountSignatories] Found signatory data in ${key}:`, rows.length, 'rows');
              break;
            }
          }
        }
        
        // If still empty, scan all properties for arrays with signatory data
        if (rows.length === 0) {
          for (const key of Object.keys(responseData)) {
            const val = responseData[key];
            if (isSignatoryData(val) && !isStatusData(val)) {
              rows = val;
              console.log(`[AccountSignatories] Found signatory data in ${key}:`, rows.length, 'rows');
              break;
            }
          }
        }
      }
      
      // Also try result.Details directly
      if (rows.length === 0 && result.Details) {
        if (isSignatoryData(result.Details)) {
          rows = result.Details;
          console.log('[AccountSignatories] Found signatory data in result.Details:', rows.length, 'rows');
        }
      }

      if (statusRow && statusRow.UpdateCount !== undefined) {
        state.updateCount = Number(statusRow.UpdateCount) || 0;
        console.log('[AccountSignatories] Captured UpdateCount:', state.updateCount);
      }
      
      // Log what we found
      if (rows.length > 0) {
        console.log('[AccountSignatories] SUCCESS - First row keys:', Object.keys(rows[0]));
        console.log('[AccountSignatories] SUCCESS - First row data:', JSON.stringify(rows[0], null, 2));
      } else {
        console.log('[AccountSignatories] WARNING - No signatory data rows found');
        // Log all available arrays for debugging
        if (responseData) {
          for (const key of Object.keys(responseData)) {
            const val = responseData[key];
            if (Array.isArray(val) && val.length > 0) {
              console.log(`[AccountSignatories] Available array ${key}:`, Object.keys(val[0]));
            }
          }
        }
      }

      console.log('[AccountSignatories] Final parsed rows:', rows.length);
      
      renderGrid(rows);
      
      if (rows.length > 0) {
        showMessage(`Loaded ${rows.length} signator${rows.length !== 1 ? 'ies' : 'y'}.`, 'success');
      }

    } catch (err) {
      console.error('[AccountSignatories] Load error:', err);
      showMessage(err?.message || 'Failed to load signatories.', 'error');
      renderGrid([]);
    } finally {
      showLoader(false);
    }
  };

  const persistSignatories = async () => {
    if (!window.accountservice?.addEditAccountOperatedBy) {
      console.error('[AccountSignatories] accountservice.addEditAccountOperatedBy not available');
      showMessage('Account service not available. Please refresh and try again.', 'error');
      return;
    }

    if (!state.context.OurBranchID || !state.context.AccountID) {
      showMessage('Branch and Account are required to save signatories.', 'error');
      return;
    }

    if (!Array.isArray(state.signatories) || state.signatories.length === 0) {
      showMessage('No signatories in the grid to save.', 'warning');
      return;
    }

    const requestData = {
      OurBranchID: state.context.OurBranchID,
      AccountID: state.context.AccountID,
      OperatedBy: state.context.OperatorID || '',
      OperatedOn: null,
      SupervisedBy: state.context.SupervisedBy || state.context.OperatorID || '',
      UpdateCount: state.updateCount || 0,
      signatories: state.signatories
    };

    console.log('[AccountSignatories] Persisting signatories with request:', requestData);

    showLoader(true);

    try {
      const result = await window.accountservice.addEditAccountOperatedBy(requestData);
      console.log('[AccountSignatories] Persist response:', result);

      if (!result?.success) {
        showMessage(result?.message || 'Failed to save signatories.', 'error');
        return;
      }

      const responseData = result.data || {};
      const nextUpdateCount = responseData.UpdateCount ?? responseData?.Details01?.[0]?.UpdateCount ?? state.updateCount;
      if (nextUpdateCount !== undefined) {
        state.updateCount = Number(nextUpdateCount) || state.updateCount;
      }

      // Clear new/modified markers after successful save
      state.signatories = state.signatories.map((row) => ({ ...row, _isNew: false, _isModified: false }));
      state.pendingChanges = [];

      showMessage('Signatories saved successfully.', 'success');
    } catch (err) {
      console.error('[AccountSignatories] Persist error:', err);
      showMessage(err?.message || 'Failed to save signatories.', 'error');
    } finally {
      showLoader(false);
    }
  };

  const handleDelete = async (index) => {
    // TODO: Implement delete API call
    console.log('[AccountSignatories] Delete requested for index:', index);
    showMessage('Delete functionality - to be implemented.', 'info');
  };

  let signaturePhotoOverlay = null;
  let signaturePhotoIframe = null;
  let signaturePhotoListenerBound = false;

  const ensureSignaturePhotoOverlay = () => {
    if (signaturePhotoOverlay && signaturePhotoIframe) return;

    // Inject minimal styles once for the overlay
    if (!document.getElementById('signaturePhotoOverlayStyles')) {
      const style = document.createElement('style');
      style.id = 'signaturePhotoOverlayStyles';
      style.textContent = `
        .sp-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.55); z-index: 9999; display: flex; align-items: center; justify-content: center; }
        .sp-overlay__card { position: relative; width: 90vw; height: 88vh; background: #0d1b2a; border-radius: 12px; box-shadow: 0 16px 48px rgba(0,0,0,0.35); overflow: hidden; border: 1px solid #16324f; }
        .sp-overlay__iframe { width: 100%; height: 100%; border: none; background: #0d1b2a; }
      `;
      document.head.appendChild(style);
    }

    signaturePhotoOverlay = document.createElement('div');
    signaturePhotoOverlay.className = 'sp-overlay';
    signaturePhotoOverlay.hidden = true;

    const card = document.createElement('div');
    card.className = 'sp-overlay__card';

    signaturePhotoIframe = document.createElement('iframe');
    signaturePhotoIframe.className = 'sp-overlay__iframe';
    signaturePhotoIframe.allowFullscreen = true;
    signaturePhotoIframe.setAttribute('title', 'Signature and Photo');

    card.appendChild(signaturePhotoIframe);
    signaturePhotoOverlay.appendChild(card);
    document.body.appendChild(signaturePhotoOverlay);

    // Allow clicking the dark backdrop to close
    signaturePhotoOverlay.addEventListener('click', (e) => {
      if (e.target === signaturePhotoOverlay) {
        closeSignaturePhotoOverlay();
      }
    });
  };

  const closeSignaturePhotoOverlay = () => {
    if (signaturePhotoOverlay) signaturePhotoOverlay.hidden = true;
    if (signaturePhotoIframe) signaturePhotoIframe.src = 'about:blank';
  };

  const openSignaturePhotoOverlay = () => {
    ensureSignaturePhotoOverlay();

    if (!signaturePhotoListenerBound) {
      window.addEventListener('message', (event) => {
        const data = event?.data;
        if (!data || typeof data !== 'object') return;
        if (data.type === 'accountMaintenanceChildClose') {
          closeSignaturePhotoOverlay();
        }
      });
      signaturePhotoListenerBound = true;
    }

    // Expose current context so the view inside iframe can read it from parent
    window.AccountMaintenanceState = {
      OurBranchID: state.context.OurBranchID,
      AccountID: state.context.AccountID,
      ClientID: state.context.ClientID,
      OperatorID: state.context.OperatorID,
      OperatingMode: state.context.OperatingMode,
      OperatingInstruction: state.context.OperatingInstruction
    };

    if (signaturePhotoIframe) {
      // Bust cache to force reload with latest context
      const cacheBust = `t=${Date.now()}`;
      signaturePhotoIframe.src = `../view/signature-photo.html?${cacheBust}`;
    }

    if (signaturePhotoOverlay) {
      signaturePhotoOverlay.hidden = false;
    }
  };

  /**
   * Open image capture popup for signature/photo
   * @param {string} captureType - 'signature', 'photo', or 'both'
   */
  const openImageCapture = (captureType) => {
    // Check if a signatory is selected
    if (state.selectedRow === null || !state.signatories[state.selectedRow]) {
      showMessage('Please select a signatory from the grid first.', 'warning');
      return;
    }

    const signatory = state.signatories[state.selectedRow];
    const signatoryId = signatory.SignatoryID || signatory.OperatorID || signatory.signatoryID || '';
    const signatoryName = signatory.SignatoryName || signatory.OperatorName || signatory.signatoryName || '';

    console.log('[AccountSignatories] Opening Signature/Photo overlay for signatory:', signatoryId, signatoryName, 'captureType:', captureType);

    // Store selected signatory hints in context for the overlay (optional use by iframe)
    state.context.SelectedSignatoryID = signatoryId;
    state.context.SelectedSignatoryName = signatoryName;
    state.context.CaptureType = captureType;

    openSignaturePhotoOverlay();
  };

  /**
   * Fetch and display signatory image (signature/photo)
   * @param {string} signatoryId - The signatory ID
   * @param {string} imageType - 'S' for signature, 'P' for photo
   */
  const fetchSignatoryImage = async (signatoryId, imageType) => {
    if (!signatoryId) return null;

    try {
      if (!window.accountservice?.getSignatoryImage) {
        console.warn('[AccountSignatories] accountservice.getSignatoryImage not available');
        return null;
      }

      const requestData = {
        SignID: signatoryId,
        PhotoID: signatoryId,
        DocumentID: 0
      };

      const response = await window.accountservice.getSignatoryImage(requestData);
      console.log('[AccountSignatories] Image response:', response);

      if (response?.success && response?.data) {
        // Extract image data based on type
        const details = response.data.Details || response.data.Details01 || [];
        if (Array.isArray(details)) {
          const imageRecord = details.find(r => {
            const type = (r.ImageTypeID || r.Type || '').toString().toUpperCase();
            return type === imageType || 
                   (imageType === 'S' && type === 'SIGNATURE') ||
                   (imageType === 'P' && type === 'PHOTO');
          });
          return imageRecord?.sImage || imageRecord?.Image || null;
        }
      }
      return null;
    } catch (err) {
      console.error('[AccountSignatories] Error fetching signatory image:', err);
      return null;
    }
  };

  // ============================================================================
  // DROPDOWN LOADING
  // ============================================================================
  const loadSignatoryTypes = async () => {
    console.log('[AccountSignatories] Loading signatory types via LookupService...');
    
    const select = document.getElementById('signatoryType');
    if (!select) {
      console.warn('[AccountSignatories] signatoryType select not found');
      return;
    }

    if (!window.LookupService?.getSignatoryTypes) {
      console.error('[AccountSignatories] LookupService.getSignatoryTypes not available');
      return;
    }

    try {
      // Use LookupService - same pattern as city/country in Account Maintenance
      const options = await window.LookupService.getSignatoryTypes();
      
      console.log('[AccountSignatories] getSignatoryTypes Response:', options);

      // Populate dropdown - LookupService returns { value, label, order } format
      select.innerHTML = '<option value="">Select...</option>';
      
      if (Array.isArray(options) && options.length > 0) {
        options.forEach((opt) => {
          const option = document.createElement('option');
          option.value = opt.value;
          option.textContent = opt.label;
          select.appendChild(option);
        });
        console.log(`[AccountSignatories] Loaded ${options.length} signatory types`);
      } else {
        console.warn('[AccountSignatories] No signatory types returned from LookupService');
      }

    } catch (err) {
      console.error('[AccountSignatories] Error loading signatory types:', err);
    }
  };

  const loadMandates = async () => {
    console.log('[AccountSignatories] Loading mandates via LookupService...');
    
    const mandatesList = document.getElementById('mandatesList');
    const mandatesTrigger = document.getElementById('mandatesTrigger');
    
    if (!mandatesList) {
      console.warn('[AccountSignatories] mandatesList not found');
      return;
    }

    if (!window.LookupService?.getMandates) {
      console.error('[AccountSignatories] LookupService.getMandates not available');
      return;
    }

    try {
      // Use LookupService - same pattern as city/country in Account Maintenance
      const options = await window.LookupService.getMandates();
      
      console.log('[AccountSignatories] getMandates Response:', options);

      // Populate checkbox list - LookupService returns { value, label, order } format
      mandatesList.innerHTML = '';
      
      if (Array.isArray(options) && options.length > 0) {
        options.forEach((opt, index) => {
          const item = document.createElement('div');
          item.className = 'asg-multiselect__item';
          item.innerHTML = `
            <input type="checkbox" id="mandate_${index}" value="${opt.value}" data-label="${opt.label}">
            <label for="mandate_${index}">${opt.label}</label>
          `;
          
          // Click on item toggles checkbox
          item.addEventListener('click', (e) => {
            if (e.target.tagName !== 'INPUT') {
              const checkbox = item.querySelector('input[type="checkbox"]');
              checkbox.checked = !checkbox.checked;
            }
            updateMandatesTriggerText();
          });
          
          mandatesList.appendChild(item);
        });
        console.log(`[AccountSignatories] Loaded ${options.length} mandates`);
      } else {
        console.warn('[AccountSignatories] No mandates returned from LookupService');
      }

    } catch (err) {
      console.error('[AccountSignatories] Error loading mandates:', err);
    }
  };

  // Update trigger text based on selected mandates
  const updateMandatesTriggerText = () => {
    const trigger = document.getElementById('mandatesTrigger');
    const textSpan = trigger?.querySelector('.asg-multiselect__text');
    if (!textSpan) return;

    const checkboxes = document.querySelectorAll('#mandatesList input[type="checkbox"]:checked');
    
    if (checkboxes.length === 0) {
      textSpan.textContent = 'Select mandates...';
      textSpan.classList.add('asg-multiselect__text--placeholder');
    } else if (checkboxes.length === 1) {
      textSpan.textContent = checkboxes[0].dataset.label || checkboxes[0].value;
      textSpan.classList.remove('asg-multiselect__text--placeholder');
    } else {
      textSpan.textContent = `${checkboxes.length} mandates selected`;
      textSpan.classList.remove('asg-multiselect__text--placeholder');
    }
  };

  // Get selected mandate values
  const getSelectedMandates = () => {
    const checkboxes = document.querySelectorAll('#mandatesList input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(cb => cb.value);
  };

  // Initialize multiselect dropdown behavior
  const initMultiselectDropdown = () => {
    const trigger = document.getElementById('mandatesTrigger');
    const dropdown = document.getElementById('mandatesDropdown');
    const container = document.getElementById('mandatesContainer');
    
    if (!trigger || !dropdown) return;

    // Toggle dropdown on trigger click
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const isOpen = !dropdown.hidden;
      
      if (isOpen) {
        dropdown.hidden = true;
        trigger.classList.remove('active');
      } else {
        dropdown.hidden = false;
        trigger.classList.add('active');
      }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (container && !container.contains(e.target)) {
        dropdown.hidden = true;
        trigger.classList.remove('active');
      }
    });
  };

  const loadDropdowns = async () => {
    console.log('[AccountSignatories] Loading dropdowns...');
    
    // Load dropdowns in parallel
    await Promise.all([
      loadSignatoryTypes(),
      loadMandates()
    ]);

    console.log('[AccountSignatories] Dropdowns loaded');
  };

  // ============================================================================
  // EVENT BINDINGS
  // ============================================================================
  
  // Page refresh - reload the entire form to initial state
  const refreshPage = () => {
    // Clear all state
    state.mode = 'VIEW';
    state.signatories = [];
    state.selectedRow = null;
    
    // Clear form
    clearForm();
    
    // Re-get context from parent and reload everything
    getContextFromParent();
    
    // Reload dropdowns and grid
    showLoader(true);
    Promise.all([
      loadDropdowns(),
      loadSignatories()
    ]).finally(() => {
      showLoader(false);
    });
  };

  const bindEvents = () => {
    // Title bar buttons (refresh, maximize, close)
    document.querySelectorAll('.asg-title-btn[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        
        switch(action) {
          case 'refresh':
            refreshPage();
            break;
          case 'maximize':
            const isMaximized = windowEl?.classList.toggle('asg-window--maximized');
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
    document.querySelectorAll('.asg-btn-lookup').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-lookup') || '';
        
        // Handle Signatory ID lookup with SearchService
        if (targetId === 'signatoryId') {
          openSignatorySearch();
          return;
        }
        
        // Other lookups - focus field for now
        document.getElementById(targetId)?.focus();
      });
    });

    // Clear button in card header
    document.querySelector('[data-action="clear"]')?.addEventListener('click', () => {
      clearForm();
      state.mode = 'VIEW';
    });

    // Action panel buttons
    document.querySelectorAll('.asg-action-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        handleAction(action);
      });
    });

    // Grid toolbar buttons
    document.querySelectorAll('.asg-btn-tool').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const action = btn.getAttribute('data-action');
        if (action === 'add') {
          clearForm();
          state.mode = 'ADD';
          state.selectedRow = null;
          updateButtonStates();
          showMessage('Adding new signatory. Fill the form and click Save.', 'info');
        }
        if (action === 'refresh') {
          // Refresh entire page to initial state
          refreshPage();
        }
      });
    });

    // Listen for messages from parent
    window.addEventListener('message', (event) => {
      if (event.data?.type === 'accountContext') {
        state.context = { ...state.context, ...event.data.context };
        console.log('[AccountSignatories] Context updated from parent:', state.context);
        loadSignatories();
      } else if (event.data?.type === 'accountMaintenanceChildClose') {
        closeSignaturePhotoOverlay();
      }
    });
  };

  /**
   * Enable or disable the Save and Cancel buttons
   */
  const setSaveCancelEnabled = (enabled) => {
    const saveBtn = document.querySelector('.asg-action-btn[data-action="save"]');
    const cancelBtn = document.querySelector('.asg-action-btn[data-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !enabled;
    if (cancelBtn) cancelBtn.disabled = !enabled;
  };

  /**
   * Enable or disable the Add button
   */
  const setAddEnabled = (enabled) => {
    const addBtn = document.querySelector('.asg-action-btn[data-action="add"]');
    if (addBtn) addBtn.disabled = !enabled;
  };

  /**
   * Enable or disable the Edit button (only if grid has rows)
   */
  const setEditEnabled = (enabled) => {
    const editBtn = document.querySelector('.asg-action-btn[data-action="edit"]');
    const hasRows = Array.isArray(state.signatories) && state.signatories.length > 0;
    if (editBtn) editBtn.disabled = !(enabled && hasRows);
  };

  /**
   * Unified button state updater
   */
  const updateButtonStates = () => {
    const hasRows = Array.isArray(state.signatories) && state.signatories.length > 0;
    const isEditing = state.mode === 'EDIT' || state.mode === 'ADD';

    // Add only in VIEW mode
    setAddEnabled(state.mode === 'VIEW');

    // Edit only if rows exist and in VIEW mode
    setEditEnabled(state.mode === 'VIEW' && hasRows);

    // Save/Cancel only in edit/add modes
    setSaveCancelEnabled(isEditing);

    // Row buttons only in EDIT mode
    setRowActionsEnabled(state.mode === 'EDIT');
  };

  const handleAction = (action) => {
    switch (action) {
      case 'cancel':
      case 'close':
        state.mode = 'VIEW';
        updateButtonStates();
        postClose();
        break;
      case 'view':
        if (state.selectedRow !== null && state.signatories[state.selectedRow]) {
          populateForm(state.signatories[state.selectedRow]);
          state.mode = 'VIEW';
        } else {
          showMessage('Select a row to view.', 'warning');
        }
        break;
      case 'add':
        clearForm();
        state.mode = 'ADD';
        state.selectedRow = null;
        updateButtonStates();
        showMessage('Adding new signatory. Fill the form and click Save.', 'info');
        break;
      case 'edit':
        if (state.selectedRow !== null) {
          state.mode = 'EDIT';
          updateButtonStates();
          showMessage('Editing signatory. Make changes and click Save.', 'info');
        } else {
          showMessage('Select a row to edit.', 'warning');
        }
        break;
      case 'save':
        handleSave();
        break;
      case 'delete':
        if (state.selectedRow !== null) {
          const data = state.signatories[state.selectedRow];
          if (data) {
            // Show confirmation message in validation summary
            const sigName = data.SignatoryName || data.OperatorName || data.SignatoryID;
            state.pendingDeleteIndex = state.selectedRow;
            showDeleteConfirmation(`Are you sure you want to delete signatory "${sigName}"?`);
          }
        } else {
          showMessage('Select a row to delete.', 'warning');
        }
        break;
      case 'signature':
      case 'photo':
      case 'both':
        openImageCapture(action);
        break;
      default:
        console.log('[AccountSignatories] Unhandled action:', action);
    }
  };

  const handleSave = async () => {
    console.log('[AccountSignatories] Save requested. Mode:', state.mode);
    
    // Collect form data
    const formData = collectFormData();
    
    // Validate required fields
    const validation = validateFormData(formData);
    if (!validation.isValid) {
      showMessage(validation.message, 'error');
      return;
    }
    
    let hasChanges = false;
    
    if (state.mode === 'ADD') {
      // Add to grid locally (staging)
      addToGridLocally(formData);
      showMessage('Signatory added. Saving changes...', 'success');
      hasChanges = true;
      
      // Clear form for next entry
      clearForm();
      state.mode = 'VIEW';
      
    } else if (state.mode === 'EDIT' && state.selectedRow !== null) {
      // Update existing row in grid locally
      updateGridRowLocally(state.selectedRow, formData);
      showMessage('Signatory updated. Saving changes...', 'success');
      hasChanges = true;
      
      state.mode = 'VIEW';
    }

    if (hasChanges) {
      updateButtonStates();
      await persistSignatories();
    }
  };

  /**
   * Collect form data from input fields
   */
  const collectFormData = () => {
    const getValue = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : '';
    };
    
    const getChecked = (id) => {
      const el = document.getElementById(id);
      return el ? el.checked : false;
    };
    
    const sigTypeSelect = document.getElementById('signatoryType');
    const sigTypeText = sigTypeSelect ? sigTypeSelect.options[sigTypeSelect.selectedIndex]?.text : '';
    
    return {
      SignatoryID: getValue('signatoryId'),
      SignatoryName: getValue('signatoryId'), // Use ID as name for display if no separate name field
      GroupID: getValue('groupId'),
      SignatoryTypeID: getValue('signatoryType'),
      SignatoryType: sigTypeText,
      ReferenceID: getValue('sequenceNo'),
      Limit: getValue('limit'),
      IsMandatory: getChecked('isMandatory'),
      _isNew: true, // Mark as new (not yet saved to database)
      _isModified: false
    };
  };

  /**
   * Validate form data
   */
  const validateFormData = (data) => {
    if (!data.SignatoryID) {
      return { isValid: false, message: 'Signatory ID is required.' };
    }
    if (!data.SignatoryTypeID) {
      return { isValid: false, message: 'Signatory Type is required.' };
    }
    
    // Check for duplicate SignatoryID in grid (for ADD mode)
    if (state.mode === 'ADD') {
      const duplicate = state.signatories.find(s => 
        (s.SignatoryID || s.OperatorID) === data.SignatoryID
      );
      if (duplicate) {
        return { isValid: false, message: `Signatory "${data.SignatoryID}" already exists in the grid.` };
      }
    }
    
    return { isValid: true };
  };

  /**
   * Add new signatory to grid locally (staging before final save)
   */
  const addToGridLocally = (formData) => {
    // Add to signatories array
    state.signatories.push(formData);
    
    // Track as pending change
    state.pendingChanges.push({
      action: 'add',
      data: formData,
      index: state.signatories.length - 1
    });
    
    // Re-render grid
    renderGrid(state.signatories);
    
    console.log('[AccountSignatories] Added to grid locally:', formData);
    console.log('[AccountSignatories] Pending changes:', state.pendingChanges);
  };

  /**
   * Update existing row in grid locally
   */
  const updateGridRowLocally = (index, formData) => {
    // Preserve _isNew flag if it was already new
    const wasNew = state.signatories[index]?._isNew;
    
    // Update the row data
    state.signatories[index] = {
      ...formData,
      _isNew: wasNew,
      _isModified: !wasNew // Only mark as modified if it wasn't new
    };
    
    // Track as pending change (only if not already in pending as 'add')
    if (!wasNew) {
      const existingChangeIdx = state.pendingChanges.findIndex(c => c.index === index && c.action === 'edit');
      if (existingChangeIdx >= 0) {
        state.pendingChanges[existingChangeIdx].data = formData;
      } else {
        state.pendingChanges.push({
          action: 'edit',
          data: formData,
          index: index
        });
      }
    }
    
    // Re-render grid
    renderGrid(state.signatories);
    
    console.log('[AccountSignatories] Updated row locally:', index, formData);
  };

  /**
   * Initialize default button behavior
   * - View button receives initial focus
   * - Enter key triggers View action (not Save)
   * - Tab order places View before Save
   */
  const initDefaultButton = () => {
    const viewBtn = document.querySelector('.asg-action-btn[data-action="view"]');
    const saveBtn = document.querySelector('.asg-action-btn[data-action="save"]');
    
    // Set tabindex to ensure View comes before Save in tab order
    if (viewBtn) {
      viewBtn.setAttribute('tabindex', '1');
    }
    if (saveBtn) {
      saveBtn.setAttribute('tabindex', '2');
    }
    
    // Focus on View button after a short delay to allow DOM to settle
    setTimeout(() => {
      if (viewBtn) {
        viewBtn.focus();
      }
    }, 100);
    
    // Handle Enter key to trigger View action (not Save)
    document.addEventListener('keydown', (e) => {
      // Only handle Enter key
      if (e.key !== 'Enter') return;
      
      // Don't intercept Enter in textareas (allow line breaks)
      if (e.target.tagName === 'TEXTAREA') return;
      
      // Don't intercept if user explicitly focuses a button
      if (e.target.classList.contains('asg-action-btn') || 
          e.target.classList.contains('asg-btn') ||
          e.target.classList.contains('asg-btn-lookup')) return;
      
      // Don't intercept if in a grid/table row (allow row selection)
      if (e.target.closest('tr[data-index]')) return;
      
      // Don't intercept if a modal is open
      if (document.querySelector('.modal.show')) return;
      
      // Trigger View button if it exists and is enabled
      if (viewBtn && !viewBtn.disabled) {
        e.preventDefault();
        viewBtn.click();
      }
    });
  };

  // ============================================================================
  // INITIALIZATION
  // ============================================================================
  const init = async () => {
    console.log('[AccountSignatories] Initializing...');
    
    // Bind event handlers first
    bindEvents();
    
    // Initialize multiselect dropdown behavior
    initMultiselectDropdown();
    
    // Initialize BTS section toggle
    initBtsToggle();
    
    // Initialize search modal for signatory lookup
    initSearchModal();
    
    // Initialize default button behavior (View is default)
    initDefaultButton();
    
    // Set initial button states - Add enabled, Save/Cancel/Edit disabled
    setAddEnabled(true);
    setSaveCancelEnabled(false);
    setEditEnabled(false);
    setRowActionsEnabled(false);

    // Load dropdowns (these don't depend on context)
    showLoader(true);
    await loadDropdowns();
    
    // Try to get context from parent
    getContextFromParent();
    
    // If we have AccountID, load signatories immediately
    if (state.context.AccountID) {
      console.log('[AccountSignatories] AccountID available, loading signatories:', state.context.AccountID);
      await loadSignatories();
    } else {
      console.log('[AccountSignatories] No AccountID yet, waiting for context message...');
      renderGrid([]); // Show empty grid
      
      // Request context from parent
      requestContextFromParent();
    }
    
    showLoader(false);
    
    console.log('[AccountSignatories] Initialization complete.');
    console.log('[AccountSignatories] Context:', state.context);
  };

  /**
   * Request context from parent window
   */
  const requestContextFromParent = () => {
    try {
      const parent = window.parent;
      if (parent && parent !== window) {
        // Send a request to parent for context
        parent.postMessage({ type: 'accountSignatoriesReady', requestContext: true }, '*');
        console.log('[AccountSignatories] Sent context request to parent');
        
        // Also try to get context directly with a small delay (parent may still be initializing)
        setTimeout(() => {
          if (!state.context.AccountID) {
            getContextFromParent();
            if (state.context.AccountID) {
              console.log('[AccountSignatories] Got context on retry, loading signatories');
              loadSignatories();
            }
          }
        }, 500);
        
        // Another retry after 1.5 seconds
        setTimeout(() => {
          if (!state.context.AccountID) {
            getContextFromParent();
            if (state.context.AccountID) {
              console.log('[AccountSignatories] Got context on second retry, loading signatories');
              loadSignatories();
            }
          }
        }, 1500);
      }
    } catch (err) {
      console.warn('[AccountSignatories] Error requesting context:', err);
    }
  };

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

