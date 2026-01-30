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
    isLoading: false,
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
    if (!messageBar || !messageText) return;
    
    messageBar.classList.remove('error', 'success', 'warning');
    if (type === 'error') messageBar.classList.add('error');
    else if (type === 'success') messageBar.classList.add('success');
    else if (type === 'warning') messageBar.classList.add('warning');
    
    messageText.textContent = msg;
    messageBar.classList.add('show');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      messageBar.classList.remove('show');
    }, 5000);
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
        console.log('[AccountSignatories] Row fields available:', Object.keys(row));
        console.log('[AccountSignatories] First row values:', row);
      }
      
      // Try multiple field name variations for each column
      // Signatory ID - check all possible field names
      const signatoryId = row.ClientSignatoryID || row.SignatoryID || row.OperatorID || row.ClientID || row.ID || 
                          row.clientSignatoryID || row.signatoryID || row.operatorID || '-';
      
      // Signatory Name - check all possible field names
      const signatoryName = row.ClientSignatoryName || row.SignatoryName || row.OperatorName || row.Name || row.ClientName ||
                            row.clientSignatoryName || row.signatoryName || row.operatorName || row.name || '-';
      
      // Signatory Type - check all possible field names
      const sigType = row.SignatoryTypeID || row.SignatoryType || row.TypeDescription || row.SignatoryTypeDescription || 
                      row.Type || row.TypeID || row.signatoryTypeID || row.signatoryType || '-';
      
      // Group ID - check all possible field names
      const groupId = row.GroupID || row.GrpID || row.Group || row.groupID || row.grpID || '-';
      
      // Sequence Number - check all possible field names (use ?? for 0 handling)
      const seqNo = row.SequenceNo ?? row.Sequence ?? row.SeqNo ?? row.Seq ?? row.sequenceNo ?? row.sequence ?? '-';
      
      // Is Mandatory - check all possible field names and values
      const isMandatory = row.IsMandatory === true || row.IsMandatory === 1 || row.IsMandatory === '1' || row.IsMandatory === 'Y' ||
                          row.Mandatory === true || row.Mandatory === 1 || row.Mandatory === '1' || row.Mandatory === 'Y' ||
                          row.IsMandatoryYN === 'Y' || row.MandatoryYN === 'Y' ||
                          row.isMandatory === true || row.isMandatory === 1 || row.isMandatory === '1' || row.isMandatory === 'Y';
      
      return `
      <tr class="asg-table__row" data-index="${idx}" tabindex="0">
        <td>${escapeHtml(signatoryId)}</td>
        <td>${escapeHtml(signatoryName)}</td>
        <td>${escapeHtml(sigType)}</td>
        <td>${escapeHtml(groupId)}</td>
        <td>${escapeHtml(seqNo)}</td>
        <td>
          ${isMandatory ? 
            '<i class="bi bi-check-circle-fill asg-icon--yes" title="Yes"></i>' : 
            '<i class="bi bi-dash-circle asg-icon--no" title="No"></i>'}
        </td>
        <td>
          <div class="asg-row-actions">
            <button class="asg-row-btn" type="button" data-action="edit-row" data-index="${idx}" title="Edit">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="asg-row-btn asg-row-btn--danger" type="button" data-action="delete-row" data-index="${idx}" title="Delete">
              <i class="bi bi-trash3"></i>
            </button>
          </div>
        </td>
      </tr>
    `}).join('');

    updateStatus(`Ready - ${data.length} record${data.length !== 1 ? 's' : ''}`);
    bindRowEvents();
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
        if (data && confirm(`Delete signatory "${data.SignatoryName || data.OperatorName || data.SignatoryID}"?`)) {
          handleDelete(idx);
        }
      });
    });
  };

  const populateForm = (data) => {
    if (!data) return;
    
    const setValue = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.value = value ?? '';
    };
    
    setValue('signatoryId', data.SignatoryID || data.OperatorID);
    setValue('groupId', data.GroupID);
    setValue('signatoryType', data.SignatoryType || data.TypeID);
    setValue('sequenceNo', data.Sequence ?? data.SeqNo);
    setValue('limit', data.Limit);
    setValue('signatoryName', data.SignatoryName || data.OperatorName);
    
    const mandatory = document.getElementById('isMandatory');
    if (mandatory) {
      mandatory.checked = !!(data.IsMandatory || data.Mandatory);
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
    
    // Check if AccountService is available
    if (!window.AccountService?.getAccountOperatedBy) {
      console.error('[AccountSignatories] AccountService.getAccountOperatedBy not available');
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

      const result = await window.AccountService.getAccountOperatedBy(requestData);
      
      console.log('[AccountSignatories] Response:', result);

      if (!result?.success) {
        showMessage(result?.message || 'Failed to load signatories.', 'warning');
        renderGrid([]);
        return;
      }

      // Extract data from response - try various response structures
      let rows = [];
      
      // Log the full response structure for debugging
      console.log('[AccountSignatories] Full API response data:', JSON.stringify(result.data, null, 2));
      
      // Try to extract rows from different possible response structures
      const responseData = result.data;
      
      if (responseData) {
        // Check for nested Details arrays (Details, Details01, Details02, etc.)
        if (responseData.Details && Array.isArray(responseData.Details)) {
          rows = responseData.Details;
          console.log('[AccountSignatories] Extracted from Details:', rows.length, 'rows');
        } else {
          // Try Details01, Details02, etc. up to Details10
          for (let i = 1; i <= 10; i++) {
            const key = `Details${String(i).padStart(2, '0')}`;
            if (responseData[key] && Array.isArray(responseData[key])) {
              rows = responseData[key];
              console.log(`[AccountSignatories] Extracted from ${key}:`, rows.length, 'rows');
              break;
            }
          }
        }
        
        // If still empty, check if responseData itself is an array
        if (rows.length === 0 && Array.isArray(responseData)) {
          rows = responseData;
          console.log('[AccountSignatories] Extracted from array response:', rows.length, 'rows');
        }
        
        // If still empty, check for any array property
        if (rows.length === 0) {
          for (const key of Object.keys(responseData)) {
            if (Array.isArray(responseData[key]) && responseData[key].length > 0) {
              rows = responseData[key];
              console.log(`[AccountSignatories] Extracted from ${key}:`, rows.length, 'rows');
              break;
            }
          }
        }
      }
      
      // Log first row to see available fields
      if (rows.length > 0) {
        console.log('[AccountSignatories] First row fields:', Object.keys(rows[0]));
        console.log('[AccountSignatories] First row data:', rows[0]);
      }

      console.log('[AccountSignatories] Parsed rows:', rows);
      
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

  const handleDelete = async (index) => {
    // TODO: Implement delete API call
    console.log('[AccountSignatories] Delete requested for index:', index);
    showMessage('Delete functionality - to be implemented.', 'info');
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
      showMessage('Page refreshed.', 'success');
    });
  };

  const bindEvents = () => {
    // Title bar buttons
    document.querySelectorAll('.asg-title-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        if (action === 'refresh') refreshPage();
        if (action === 'minimize') windowEl?.classList.toggle('asg-window--minimized');
        if (action === 'close') postClose();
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
      }
    });
  };

  const handleAction = (action) => {
    switch (action) {
      case 'cancel':
      case 'close':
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
        showMessage('Adding new signatory. Fill the form and click Save.', 'info');
        break;
      case 'edit':
        if (state.selectedRow !== null) {
          state.mode = 'EDIT';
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
          if (data && confirm(`Delete signatory "${data.SignatoryName || data.OperatorName || data.SignatoryID}"?`)) {
            handleDelete(state.selectedRow);
          }
        } else {
          showMessage('Select a row to delete.', 'warning');
        }
        break;
      case 'signature':
      case 'photo':
      case 'both':
        showMessage(`${action.charAt(0).toUpperCase() + action.slice(1)} capture - to be implemented.`, 'info');
        break;
      default:
        console.log('[AccountSignatories] Unhandled action:', action);
    }
  };

  const handleSave = async () => {
    // TODO: Implement save API call
    console.log('[AccountSignatories] Save requested. Mode:', state.mode);
    showMessage('Save functionality - to be implemented.', 'info');
  };

  // ============================================================================
  // INITIALIZATION
  // ============================================================================
  const init = async () => {
    console.log('[AccountSignatories] Initializing...');
    
    // Get context from parent
    getContextFromParent();
    
    // Bind event handlers
    bindEvents();
    
    // Initialize multiselect dropdown behavior
    initMultiselectDropdown();
    
    // Initialize BTS section toggle
    initBtsToggle();
    
    // Initialize search modal for signatory lookup
    initSearchModal();
    
    // Load dropdowns and signatories grid in parallel
    showLoader(true);
    await Promise.all([
      loadDropdowns(),
      loadSignatories()
    ]);
    showLoader(false);
    
    console.log('[AccountSignatories] Initialization complete.');
    console.log('[AccountSignatories] AccountService available:', !!window.AccountService);
    if (window.AccountService) {
      console.log('[AccountSignatories] Service methods:', {
        getAccountOperatedBy: !!window.AccountService.getAccountOperatedBy,
        getSignatoryTypes: !!window.AccountService.getSignatoryTypes,
        getMandates: !!window.AccountService.getMandates
      });
    }
  };

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
