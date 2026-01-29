/* Bank Account Maintenance Module */

(async function () {
  'use strict';

  // Load dependencies
  const { ServiceLoader } = window;
  await ServiceLoader.loadCore();
  await ServiceLoader.loadOtherModulesService();
  await ServiceLoader.loadLookupService();
  await ServiceLoader.loadSearchService();

  // Get services
  const OtherModulesService = window.OtherModulesService;
  const LookupService = window.LookupService;
  const SearchService = window.SearchService;

  // Date formatting functions
  function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  function parseDate(displayDate) {
    if (!displayDate) return '';

    // Accept ISO date directly (e.g., from native date inputs)
    if (/^\d{4}-\d{2}-\d{2}$/.test(displayDate)) {
      return displayDate;
    }

    const parts = displayDate.split('/');
    if (parts.length !== 3) return '';
    const day = parseInt(parts[0], 10);
    const month = new Date(Date.parse(parts[1] + " 1, 2000")).getMonth();
    const year = parseInt(parts[2], 10);
    const date = new Date(year, month, day);
    return date.toISOString().split('T')[0];
  }

  function formatDisplayDateFromIso(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return '';
    const day = d.getDate();
    const month = d.toLocaleString('en-US', { month: 'short' });
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  // Wait for DOM to be fully ready
  setTimeout(() => {
    console.log('Initializing DOM elements and event listeners');

  // Date pickers (native)
  function wireDatePicker(textInputId, pickerInputId, buttonId) {
    const textEl = document.getElementById(textInputId);
    const pickerEl = document.getElementById(pickerInputId);
    const btnEl = document.getElementById(buttonId);
    if (!textEl || !pickerEl || !btnEl) return;

    const syncPickerFromText = () => {
      const iso = parseDate(textEl.value);
      if (iso) pickerEl.value = iso;
    };

    btnEl.addEventListener('click', () => {
      syncPickerFromText();
      // Prefer the browser's native picker UI when available
      if (typeof pickerEl.showPicker === 'function') {
        pickerEl.showPicker();
      } else {
        pickerEl.click();
      }
    });

    pickerEl.addEventListener('change', () => {
      const iso = pickerEl.value;
      const display = formatDisplayDateFromIso(iso);
      if (display) textEl.value = display;
    });
  }

  wireDatePicker('startDate', 'startDatePicker', 'startDatePickBtn');
  wireDatePicker('bankOpeningBalanceDate', 'bankOpeningBalanceDatePicker', 'bankOpeningBalanceDatePickBtn');

  const buttons = {
    synchronize: document.getElementById('synchronizeBtn'),
    view: document.getElementById('viewBtn'),
    add: document.getElementById('addBtn'),
    edit: document.getElementById('editBtn'),
    delete: document.getElementById('deleteBtn'),
    save: document.getElementById('saveBtn'),
    cancel: document.getElementById('cancelBtn'),
    refresh: document.getElementById('refreshBtn')
  };
  
  // Debug: Check if buttons are found
  console.log('Button elements found:', {
    add: !!buttons.add,
    cancel: !!buttons.cancel,
    view: !!buttons.view,
    edit: !!buttons.edit,
    save: !!buttons.save,
    delete: !!buttons.delete,
    synchronize: !!buttons.synchronize
  });
  
  // Track form mode
  let formMode = 'view'; // 'view', 'add', 'edit'

  /**
   * Get form data for API requests
   */
  function getFormData() {
    return {
      BankID: '00',
      OurBranchID: document.getElementById('baseBranch')?.value || '',
      AccountID: document.getElementById('glAccountId')?.value || '',
      OperatorID: 'CSADM' // Default operator
    };
  }

  /**
   * Check if response data is empty
   */
  function isEmptyResponse(data) {
    // Check if data is null/undefined
    if (!data) return true;
    
    // Check if Details01 array exists and has data
    if (data.Details01 && Array.isArray(data.Details01)) {
      if (data.Details01.length === 0) return true;
      
      const firstDetail = data.Details01[0];
      // Check if first record has meaningful data
      if (firstDetail && !firstDetail.BankAccountID && !firstDetail.AccountID) {
        return true;
      }
      
      return false;
    }
    
    // Fallback: check if Details array exists and has empty fields
    if (data.Details && Array.isArray(data.Details)) {
      if (data.Details.length === 0) return true;
      
      const firstDetail = data.Details[0];
      // Check if all fields are empty/falsy
      if (firstDetail && 
          !firstDetail.OperatorID && 
          !firstDetail.EventID && 
          !firstDetail.NewData && 
          !firstDetail.CreatedOn) {
        return true;
      }
    }
    
    return true;
  }

  /**
   * Populate form with fetched data
   */
  function populateForm(data) {
    if (!data) return false;
    
    // Check for empty response
    if (isEmptyResponse(data)) {
      return false;
    }
    
    // Handle Details01 array structure (actual bank account data)
    let recordData = data;
    if (data.Details01 && Array.isArray(data.Details01) && data.Details01.length > 0) {
      recordData = data.Details01[0];
    } else if (data.Details && Array.isArray(data.Details) && data.Details.length > 0) {
      recordData = data.Details[0];
    }
    
    console.log('=== Populate Form Debug ===');
    console.log('Record Data:', recordData);
    console.log('UpdateCount from API:', recordData.UpdateCount);
    
    // Map API fields to form fields
    if (recordData.AccountID) document.getElementById('glAccountId').value = recordData.AccountID;
    if (recordData.OurBranchID) document.getElementById('baseBranch').value = recordData.OurBranchID;
    if (recordData.BankAccountID) {
      const bankAccountNoField = document.getElementById('bankAccountNo');
      bankAccountNoField.value = recordData.BankAccountID;
      // Store UpdateCount for edit operations
      bankAccountNoField.dataset.updateCount = recordData.UpdateCount || 0;
      console.log('Stored UpdateCount in dataset:', bankAccountNoField.dataset.updateCount);
    }
    if (recordData.BankAccountName) document.getElementById('bankAccountName').value = recordData.BankAccountName;
    if (recordData.BankOpeningBalance) document.getElementById('bankOpeningBalance').value = recordData.BankOpeningBalance;
    console.log('GLSyncDate:', recordData.GLSyncDate);
    console.log('ReconciledDate:', recordData.ReconciledDate);
    if (recordData.GLSyncDate) document.getElementById('glSyncDate').value = formatDate(recordData.GLSyncDate);
    if (recordData.ReconciledDate) document.getElementById('reconciliationDate').value = formatDate(recordData.ReconciledDate);
    
    // Handle date fields
    if (recordData.StartDate) {
      document.getElementById('startDate').value = formatDate(recordData.StartDate);
    }
    if (recordData.BankOpeningBalanceDate) {
      document.getElementById('bankOpeningBalanceDate').value = formatDate(recordData.BankOpeningBalanceDate);
    }
    
    // Checkboxes
    document.getElementById('checkIdAmount').checked = recordData.ChequeIDAndAmountKey || false;
    document.getElementById('referenceNoAmount').checked = recordData.RefIDAndAmountKey || false;
    
    return true;
  }

  /**
   * Clear form fields
   */
  function clearForm() {
    console.log('Clearing form fields');
    // Clear all input fields manually since there's no form element
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
      if (input.type === 'checkbox') {
        input.checked = false;
      } else {
        input.value = '';
      }
    });
    
    // Clear any stored data
    const bankAccountNoField = document.getElementById('bankAccountNo');
    if (bankAccountNoField) {
      bankAccountNoField.dataset.updateCount = '';
    }
    console.log('Form cleared successfully');
  }

  /**
   * Show status message as snack notification
   */
  function showMessage(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    
    const notification = document.createElement('div');
    notification.className = `bam-snackbar bam-snackbar-${type}`;
    notification.textContent = message;

    const styles = `
        position: fixed;
        left: 50%;
        bottom: 32px;
        transform: translateX(-50%);
        min-width: 220px;
        max-width: 400px;
        padding: 14px 28px;
        border-radius: 8px;
        font-size: 15px;
        font-weight: 500;
        box-shadow: 0 4px 16px rgba(0,0,0,0.18);
        z-index: 10001;
        animation: snackbarIn 0.25s cubic-bezier(.4,0,.2,1);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0.98;
    `;

    const typeStyles = {
        'success': 'background-color: #10b981; color: #fff;',
        'warning': 'background-color: #f59e0b; color: #fff;',
        'error': 'background-color: #ef4444; color: #fff;',
        'info': 'background-color: #3b82f6; color: #fff;'
    };

    notification.style.cssText = styles + (typeStyles[type] || typeStyles['info']);
    document.body.appendChild(notification);

    // Remove after 3s with fade out
    setTimeout(() => {
      notification.style.animation = 'snackbarOut 0.3s cubic-bezier(.4,0,.2,1)';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // Initialize event listeners
  if (buttons.view) {
    buttons.view.addEventListener('click', async function() {
      console.log('View clicked');
      
      const requestData = getFormData();
      console.log(requestData)
      
      // Validate required fields
      if (!requestData.BankID || !requestData.OurBranchID) {
        showMessage('Please fill in GL Account ID and Base Branch', 'warning');
        return;
      }

      try {
        // Show loading state
        buttons.view.disabled = true;
        buttons.view.textContent = 'Loading...';

        // Call the service
        const result = await OtherModulesService.getBankAccount(requestData);
        console.log(result.data)
        if (result.success) {
          // Check if response has data
          const hasData = populateForm(result.data);
          
          if (hasData) {
            formMode = 'view';
            showMessage('Bank account loaded successfully', 'success');
          } else {
            showMessage('No data found for the specified GL Account ID and Base Branch', 'warning');
            clearForm();
          }
        } else {
          showMessage(result.message || 'Failed to retrieve bank account data', 'error');
        }
      } catch (error) {
        console.error('Error fetching bank account:', error);
        showMessage('An error occurred while fetching data', 'error');
      } finally {
        // Reset button state
        buttons.view.disabled = false;
        buttons.view.textContent = 'View';
      }
    });
  }

  if (buttons.synchronize) {
    buttons.synchronize.addEventListener('click', async function() {
      console.log('Synchronize clicked');
      
      const requestData = getFormData();
      
      if (!requestData.AccountID) {
        showMessage('Please select a bank account first', 'warning');
        return;
      }

      try {
        buttons.synchronize.disabled = true;
        buttons.synchronize.textContent = 'Syncing...';

        const result = await OtherModulesService.synchronizeBankAccount(requestData);
        if (result.success) {
          showMessage('Bank account synchronized successfully', 'success');
          // Refresh data
          buttons.view.click();
        } else {
          showMessage(result.message || 'Synchronization failed', 'error');
        }
      } catch (error) {
        console.error('Error synchronizing:', error);
        showMessage('An error occurred during synchronization', 'error');
      } finally {
        buttons.synchronize.disabled = false;
        buttons.synchronize.textContent = 'Synchronize';
      }
    });
  }

  if (buttons.add) {
    buttons.add.addEventListener('click', function() {
      console.log('Add button clicked - starting add operation');
      formMode = 'add';
      clearForm();
      console.log('Form cleared, mode set to add');
      showMessage('Ready to create new bank account', 'info');
      console.log('Add operation completed');
    });
    console.log('Add button event listener attached successfully');
  } else {
    console.error('Add button not found in DOM');
  }

  if (buttons.edit) {
    buttons.edit.addEventListener('click', function() {
      console.log('Edit clicked');
      formMode = 'edit';
      showMessage('Edit mode enabled', 'info');
    });
  }

  if (buttons.delete) {
    buttons.delete.addEventListener('click', async function() {
      console.log('Delete clicked');
      
      // Validate required fields
      const glAccountId = document.getElementById('glAccountId')?.value;
      const baseBranch = document.getElementById('baseBranch')?.value;
      const bankAccountNoField = document.getElementById('bankAccountNo');
      const bankAccountNo = bankAccountNoField?.value;
      
      if (!glAccountId || !baseBranch || !bankAccountNo) {
        showMessage('Please view a bank account first before deleting', 'warning');
        return;
      }

      if (!confirm('Are you sure you want to delete this bank account? This action cannot be undone.')) {
        return;
      }

      try {
        buttons.delete.disabled = true;
        buttons.delete.textContent = 'Deleting...';

        // Get UpdateCount for optimistic concurrency
        const updateCount = parseInt(bankAccountNoField?.dataset?.updateCount || '0', 10);
        
        const requestData = {
          BankID: '00',
          OurBranchID: baseBranch,
          AccountID: glAccountId,
          UpdateCount: updateCount
        };

        console.log('Delete Request Data:', requestData);

        const result = await OtherModulesService.deleteBankAccount(requestData);

        if (result.success) {
          showMessage('Bank account deleted successfully', 'success');
          clearForm();
          formMode = 'view';
        } else {
          showMessage(result.message || 'Delete failed', 'error');
        }
      } catch (error) {
        console.error('Error deleting:', error);
        showMessage('An error occurred while deleting', 'error');
      } finally {
        buttons.delete.disabled = false;
        buttons.delete.textContent = 'Delete';
      }
    });
  }

  if (buttons.save) {
    buttons.save.addEventListener('click', async function(e) {
      e.preventDefault();
      console.log('Save clicked');
      
      // Validate mandatory fields
      const glAccountId = document.getElementById('glAccountId')?.value;
      const baseBranch = document.getElementById('baseBranch')?.value;
      
      if (!glAccountId || !baseBranch) {
        showMessage('Please fill in GL Account ID and Base Branch', 'warning');
        return;
      }
      
      const bankAccountNoField = document.getElementById('bankAccountNo');
      const bankAccountNo = bankAccountNoField?.value || '';
      
      // Determine if this is edit or add
      // Edit: formMode is 'edit' AND BankAccountID exists
      const isUpdate = formMode === 'edit' && bankAccountNo;
      
      // Get UpdateCount - critical for determining add vs edit
      const updateCount = isUpdate ? parseInt(bankAccountNoField?.dataset?.updateCount || '0', 10) : 0;
      
      console.log('=== Save Operation Debug ===');
      console.log('Form Mode:', formMode);
      console.log('Bank Account No:', bankAccountNo);
      console.log('Is Update:', isUpdate);
      console.log('UpdateCount from dataset:', bankAccountNoField?.dataset?.updateCount);
      console.log('UpdateCount to send:', updateCount);
      
      // Build request data - stored procedure requires ALL parameters
      const requestData = {
        BankID: '00',
        OurBranchID: baseBranch,
        AccountID: glAccountId,
        BankAccountID: bankAccountNo || '',
        BankAccountName: document.getElementById('bankAccountName')?.value || '',
        ChequeIDAndAmountKey: document.getElementById('checkIdAmount')?.checked ? 1 : 0,
        RefIDAndAmountKey: document.getElementById('referenceNoAmount')?.checked ? 1 : 0,
        StartDate: parseDate(document.getElementById('startDate')?.value) || '',
        BankOpeningBalance: document.getElementById('bankOpeningBalance')?.value || '0',
        BankOpeningBalanceDate: parseDate(document.getElementById('bankOpeningBalanceDate')?.value) || '',
        CreatedBy: 'CSADM',
        CreatedOn: new Date().toISOString(),
        ModifiedBy: 'CSADM',
        ModifiedOn: new Date().toISOString(),
        SupervisedBy: '',
        UpdateCount: updateCount
      };

      console.log('Full Request Data:', JSON.stringify(requestData, null, 2));

      try {
        buttons.save.disabled = true;
        buttons.save.textContent = 'Saving...';

        console.log('Request Data:', requestData);
        console.log('Form Mode:', formMode);
        console.log('Is Update:', isUpdate);

        const result = isUpdate 
          ? await OtherModulesService.updateBankAccount(requestData)
          : await OtherModulesService.createBankAccount(requestData);

        console.log('Save result:', result);

        if (result.success) {
          showMessage(`Bank account ${isUpdate ? 'updated' : 'created'} successfully`, 'success');
          formMode = 'view';
          
          // Refresh the form with latest data
          if (result.data) {
            populateForm(result.data);
          }
        } else {
          // Handle specific error messages
          let errorMessage = result.message || 'Save failed';
          let errorType = 'error';
          
          // Check for concurrency conflict
          if (errorMessage.toLowerCase().includes('already done by another user') || 
              errorMessage.toLowerCase().includes('concurrency') ||
              errorMessage.toLowerCase().includes('updatecount')) {
            errorMessage = 'This record was modified by another user. Please refresh and try again.';
            errorType = 'warning';
          }
          
          showMessage(errorMessage, errorType);
        }
      } catch (error) {
        console.error('Error saving:', error);
        showMessage('An error occurred while saving', 'error');
      } finally {
        buttons.save.disabled = false;
        buttons.save.textContent = 'Save';
      }
    });
  }

  if (buttons.cancel) {
    buttons.cancel.addEventListener('click', function() {
      console.log('Cancel clicked');
      
      if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
        clearForm();
        formMode = 'view';
        showMessage('Changes cancelled', 'info');
      }
    });
  }

  if (buttons.refresh) {
    buttons.refresh.addEventListener('click', function () {
      const hasUnsavedContext = formMode === 'add' || formMode === 'edit';
      if (hasUnsavedContext) {
        const ok = confirm('Refresh will discard any unsaved changes. Continue?');
        if (!ok) return;
      }

      window.location.reload();
    });
  }

  // Initialize page
  console.log('Bank Account Maintenance module initialized');
  console.log('OtherModulesService loaded:', !!OtherModulesService);

  // ============================================================================
  // GL ACCOUNT SEARCH PANEL
  // ============================================================================

  function openGLAccountSearchPanel() {
    const modalElement = document.getElementById('glAccountLookupModal');
    if (modalElement && bootstrap && bootstrap.Modal) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
      resetGLAccountSearchPanel();
      // Automatically load all GL accounts when modal opens
      setTimeout(() => performGLAccountSearch(null, true), 100);
    } else {
      console.error('Bootstrap Modal not available or modal element not found');
    }
  }

  function closeGLAccountSearchPanel() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('glAccountLookupModal'));
    if (modal) modal.hide();
  }

  function resetGLAccountSearchPanel() {
    document.getElementById('glAccountSearchId').value = '';
    document.getElementById('glAccountSearchDesc').value = '';
    document.getElementById('glAccountSearchModeId').value = 'Like';
    document.getElementById('glAccountSearchModeDesc').value = 'Like';
    document.getElementById('glAccountSearchResults').innerHTML = '';
    document.getElementById('glAccountSearchEmpty').style.display = 'block';
    document.getElementById('glAccountSearchEmpty').textContent = 'Enter at least one filter above and click Search to query GL accounts.';
    document.getElementById('glAccountSearchLoading').classList.add('d-none');
  }

  async function performGLAccountSearch(event, forceLoadAll = false) {
    if (event) event.preventDefault();
    const idValue = (document.getElementById('glAccountSearchId')?.value || '').trim();
    const descValue = (document.getElementById('glAccountSearchDesc')?.value || '').trim();
    const idMode = document.getElementById('glAccountSearchModeId')?.value || 'Like';
    const descMode = document.getElementById('glAccountSearchModeDesc')?.value || 'Like';
    const results = document.getElementById('glAccountSearchResults');
    const empty = document.getElementById('glAccountSearchEmpty');
    const loading = document.getElementById('glAccountSearchLoading');

    if (results) results.innerHTML = '';
    if (empty) empty.style.display = 'none';
    if (loading) loading.classList.remove('d-none');

    const clauses = [];
    const buildClause = (col, mode, val) => {
      if (!val) return null;
      const safe = val.replace(/'/g, "''");
      return mode === 'Exact' ? `${col} = '${safe}'` : `${col} like '%${safe}%'`;
    };
    const idClause = buildClause('AccountID', idMode, idValue);
    const descClause = buildClause('Description', descMode, descValue);
    [idClause, descClause].forEach(c => c && clauses.push(c));

    const whereStmt = clauses.join(' AND ');

    // Modal-open default behavior calls with forceLoadAll=true and no filters.
    // In that scenario, fetch only type 'A' from the DB.
    const isDefaultLoadAll = forceLoadAll && !whereStmt;

    // If no filters and not forcing load all, show empty message
    if (!whereStmt && !forceLoadAll) {
      if (loading) loading.classList.add('d-none');
      if (empty) {
        empty.textContent = 'Enter at least one filter above and click Search to query GL accounts.';
        empty.style.display = 'block';
      }
      return;
    }

    // For modal-open default load, filter at the DB level (avoid bringing back E/others).
    // NOTE: Column name is expected to be GLAccountTypeID based on returned row shape.
    const finalWhereStmt = isDefaultLoadAll ? "GLAccountTypeID = 'A'" : whereStmt;

    const payload = {
      TableID: 'GLAccountID',
      WhereStmt: finalWhereStmt,
      AdvFilterString: '',
      PrevOrNext: '1',
      RefID: '',
      OperatorID: 'web_portal',
      ModuleID: 1000,
      OurBranchID: document.getElementById('baseBranch')?.value || ''
    };

    try {
      const service = SearchService;
      if (!service || typeof service.search !== 'function') {
        throw new Error('Search service not available');
      }
      const response = await service.search(payload);
      let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
      if (!Array.isArray(rows)) rows = rows ? [rows] : [];
      if (!rows.length) {
        if (empty) {
          empty.textContent = 'No GL accounts matched the filters.';
          empty.style.display = 'block';
        }
        return;
      }

      const getGlAccountTypeId = (row) => {
        const raw = (
          row?.GlAccountTypeId ??
          row?.GLAccountTypeID ??
          row?.GLAccountTypeId ??
          row?.AccountTypeID ??
          row?.accountTypeId ??
          ''
        );
        return raw.toString().trim().toUpperCase();
      };

      // Sort rows: prioritize GlAccountTypeId = 'A', then AccountID ascending (numerically)
      rows.sort((a, b) => {
        const aType = getGlAccountTypeId(a);
        const bType = getGlAccountTypeId(b);

        const aIsA = aType === 'A';
        const bIsA = bType === 'A';
        if (aIsA && !bIsA) return -1;
        if (!aIsA && bIsA) return 1;

        const aId = (a.AccountID || a.GLAccountID || '').toString();
        const bId = (b.AccountID || b.GLAccountID || '').toString();
        
        // Try to parse as numbers for proper numeric sorting
        const aNum = parseInt(aId, 10);
        const bNum = parseInt(bId, 10);
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return aNum - bNum;
        }
        
        // Fallback to string comparison if not numeric
        return aId.localeCompare(bId, undefined, { numeric: true, sensitivity: 'base' });
      });
      if (results) {
        results.innerHTML = rows.map((r, idx) => {
          const accountId = r.AccountID || r.GLAccountID || '';
          const accountName = r.Description || r.AccountName || r.Name || '';
          const accountType = r.AccountType || r.Type || '';
          const glAccountTypeId = r.GlAccountTypeId || r.GLAccountTypeID || r.AccountTypeID || '';
          const currencyId = (r.CurrencyId || r.CurrencyID || r.Currency || r.currencyId || r.currencyID || r.currency || r.CURRENCYID || r.CURRENCY || r.CurrencyCode || r.currencyCode || r.CURRENCY_CODE || r.currency_code || '').trim() || 'ETB';
          return `<tr data-result-index="${idx}" style="cursor: pointer;">
            <td>${accountId}</td>
            <td>${accountName}</td>
            <td>${glAccountTypeId}</td>
            <td>${currencyId}</td>
            <td class="text-end">
              <button type="button" class="btn btn-sm btn-primary" data-result-index="${idx}">Select</button>
            </td>
          </tr>`;
        }).join('');
        results.querySelectorAll('button[data-result-index]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-result-index'));
            const selectedRow = rows[idx];
            if (selectedRow) {
              selectGLAccount(selectedRow);
            }
          });
        });
        results.querySelectorAll('tr[data-result-index]').forEach(tr => {
          tr.addEventListener('click', (e) => {
            if (e.target.tagName !== 'BUTTON') {
              const idx = parseInt(tr.getAttribute('data-result-index'));
              const selectedRow = rows[idx];
              if (selectedRow) {
                selectGLAccount(selectedRow);
              }
            }
          });
        });
      }
    } catch (error) {
      console.error('GL Account search error:', error);
      if (empty) {
        empty.textContent = `Search failed: ${error.message}`;
        empty.style.display = 'block';
      }
    } finally {
      if (loading) loading.classList.add('d-none');
    }
  }

  function selectGLAccount(glAccount) {
    const accountId = glAccount.AccountID || glAccount.GLAccountID || '';
    const accountName = glAccount.Description || glAccount.AccountName || glAccount.Name || '';
    document.getElementById('glAccountId').value = accountId;
    document.getElementById('glAccountDescription').value = accountName;

    closeGLAccountSearchPanel();
    showMessage(`GL Account ID - ${accountId} Description - ${accountName}`, 'success');
  }

  /**
   * Lookup modal handler
   */
  function handleLookup() {
    openGLAccountSearchPanel();
  }

  // ============================================================================
  // BRANCH SEARCH PANEL
  // ============================================================================

  function openBranchSearchPanel() {
    const modalElement = document.getElementById('branchLookupModal');
    if (modalElement && bootstrap && bootstrap.Modal) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
      resetBranchSearchPanel();
      // Automatically load all branches when modal opens
      setTimeout(() => performBranchSearch(null, true), 100);
    } else {
      console.error('Bootstrap Modal not available or modal element not found');
    }
  }

  function closeBranchSearchPanel() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('branchLookupModal'));
    if (modal) modal.hide();
  }

  function resetBranchSearchPanel() {
    document.getElementById('branchSearchId').value = '';
    document.getElementById('branchSearchName').value = '';
    document.getElementById('branchSearchModeId').value = 'Like';
    document.getElementById('branchSearchModeName').value = 'Like';
    document.getElementById('branchSearchResults').innerHTML = '';
    document.getElementById('branchSearchEmpty').style.display = 'block';
    document.getElementById('branchSearchEmpty').textContent = 'Enter at least one filter above and click Search to query branches.';
    document.getElementById('branchSearchLoading').classList.add('d-none');
  }

  async function performBranchSearch(event, forceLoadAll = false) {
    if (event) event.preventDefault();
    const idValue = (document.getElementById('branchSearchId')?.value || '').trim();
    const nameValue = (document.getElementById('branchSearchName')?.value || '').trim();
    const idMode = document.getElementById('branchSearchModeId')?.value || 'Like';
    const nameMode = document.getElementById('branchSearchModeName')?.value || 'Like';
    const results = document.getElementById('branchSearchResults');
    const empty = document.getElementById('branchSearchEmpty');
    const loading = document.getElementById('branchSearchLoading');

    if (results) results.innerHTML = '';
    if (empty) empty.style.display = 'none';
    if (loading) loading.classList.remove('d-none');

    const clauses = [];
    const buildClause = (col, mode, val) => {
      if (!val) return null;
      const prefix = mode === 'Exact' ? '=' : 'like';
      const value = mode === 'Exact' ? `'${val}'` : `'%${val}%'`;
      return `${col} ${prefix} ${value}`;
    };
    const idClause = buildClause('OurBranchID', idMode, idValue);
    const nameClause = buildClause('BranchName', nameMode, nameValue);
    [idClause, nameClause].forEach(c => c && clauses.push(c));

    const whereStmt = clauses.join(' AND ');

    // If no filters and not forcing load all, show empty message
    if (!whereStmt && !forceLoadAll) {
      if (empty) {
        empty.textContent = 'Enter at least one filter above and click Search to query branches.';
        empty.style.display = 'block';
      }
      if (loading) loading.classList.add('d-none');
      return;
    }

    // For loading all branches, use a condition that matches everything
    const finalWhereStmt = forceLoadAll && !whereStmt ? '1=1' : whereStmt;

    const payload = {
      TableID: 'BranchID',
      WhereStmt: finalWhereStmt,
      AdvFilterString: '',
      PrevOrNext: '1',
      RefID: '',
      OperatorID: 'web_portal',
      ModuleID: 1000,
      OurBranchID: document.getElementById('baseBranch')?.value || ''
    };

    try {
      const service = SearchService;
      if (!service || typeof service.search !== 'function') {
        throw new Error('Search service not available');
      }
      const response = await service.search(payload);
      let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
      if (!Array.isArray(rows)) rows = rows ? [rows] : [];
      if (!rows.length) {
        if (empty) {
          empty.textContent = 'No branches matched the filters.';
          empty.style.display = 'block';
        }
        return;
      }
      // Sort rows by BranchID ascending
      rows.sort((a, b) => {
        const aId = (a.OurBranchID || a.BranchID || '').toString();
        const bId = (b.OurBranchID || b.BranchID || '').toString();
        return aId.localeCompare(bId, undefined, { numeric: true, sensitivity: 'base' });
      });
      if (results) {
        results.innerHTML = rows.map((r, idx) => {
          const branchId = r.OurBranchID || r.BranchID || '';
          const branchName = r.BranchName || r.Name || '';
          return `<tr data-result-index="${idx}" style="cursor: pointer;">
            <td>${branchId}</td>
            <td>${branchName}</td>
            <td class="text-end">
              <button type="button" class="btn btn-sm btn-primary" data-result-index="${idx}">Select</button>
            </td>
          </tr>`;
        }).join('');
        // Add click handlers for rows and buttons
        results.querySelectorAll('tr[data-result-index]').forEach(row => {
          row.addEventListener('click', () => {
            const idx = parseInt(row.dataset.resultIndex);
            selectBranch(rows[idx]);
          });
        });
        results.querySelectorAll('button[data-result-index]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.dataset.resultIndex);
            selectBranch(rows[idx]);
          });
        });
      }
    } catch (error) {
      console.error('Branch search error:', error);
      if (empty) {
        empty.textContent = `Search failed: ${error.message}`;
        empty.style.display = 'block';
      }
    } finally {
      if (loading) loading.classList.add('d-none');
    }
  }

  function selectBranch(branch) {
    const branchId = branch.OurBranchID || branch.BranchID || '';
    const branchName = branch.BranchName || branch.Name || '';
    document.getElementById('baseBranch').value = branchId;
    document.getElementById('baseBranchDescription').value = branchName;

    closeBranchSearchPanel();
    showMessage(`Branch ID - ${branchId} Description - ${branchName}`, 'success');
  }

  /**
   * Branch lookup modal handler
   */
  function handleBranchLookup() {
    openBranchSearchPanel();
  }

  // Make functions globally available
  window.handleBranchLookup = handleBranchLookup;
  window.openBranchSearchPanel = openBranchSearchPanel;
  window.closeBranchSearchPanel = closeBranchSearchPanel;
  window.resetBranchSearchPanel = resetBranchSearchPanel;
  window.performBranchSearch = performBranchSearch;
  window.selectBranch = selectBranch;

  // Wire up Branch search modal
  document.getElementById('branchLookupForm')?.addEventListener('submit', performBranchSearch);
  document.getElementById('branchSearchReset')?.addEventListener('click', resetBranchSearchPanel);
  document.getElementById('branchSearchRefresh')?.addEventListener('click', () => {
    resetBranchSearchPanel();
    performBranchSearch();
  });
  document.getElementById('branchSearchCancel')?.addEventListener('click', closeBranchSearchPanel);

  // Make functions globally available
  window.handleLookup = handleLookup;
  window.openGLAccountSearchPanel = openGLAccountSearchPanel;
  window.closeGLAccountSearchPanel = closeGLAccountSearchPanel;
  window.resetGLAccountSearchPanel = resetGLAccountSearchPanel;
  window.performGLAccountSearch = performGLAccountSearch;
  window.selectGLAccount = selectGLAccount;

  // Wire up GL Account search modal
  document.getElementById('glAccountLookupForm')?.addEventListener('submit', performGLAccountSearch);
  document.getElementById('glAccountSearchReset')?.addEventListener('click', resetGLAccountSearchPanel);
  document.getElementById('glAccountSearchRefresh')?.addEventListener('click', () => {
    resetGLAccountSearchPanel();
    performGLAccountSearch();
  });
  document.getElementById('glAccountSearchCancel')?.addEventListener('click', closeGLAccountSearchPanel);

  if (baseBranchSearchBtn) {
    baseBranchSearchBtn.addEventListener('click', async function() {
      const searchValue = document.getElementById('baseBranch')?.value || '';
      
      if (!searchValue) {
        showMessage('Please enter a Base Branch to search', 'warning');
        return;
      }

      try {
        const requestData = {
          TableID: 'OurBranchID',
          AdvFilterString: '',
          WhereStmt: `OurBranchID like '%${searchValue}%'`,
          PrevOrNext: '1',
          RefID: '',
          OperatorID: 'CSADM',
          ModuleID: 1000,
          OurBranchID: '002'
        };

        console.log('Search Base Branch Request:', requestData);
        const result = await OtherModulesService.searchRecords(requestData);
        console.log('Search Base Branch Result:', result);

        if (result.success) {
          const details = result.data?.Details01 || result.data?.Details || [];
          if (details.length > 0) {
            showMessage(`Found ${details.length} result(s)`, 'success');
            console.log('Search Results:', details);
          } else {
            showMessage('No matching Base Branch found. Try a different search term.', 'warning');
          }
        } else {
          showMessage(result.message || 'Search failed', 'error');
        }
      } catch (error) {
        console.error('Search error:', error);
        showMessage('An error occurred during search', 'error');
      }
    });
  }

  }, 100); // End of setTimeout for DOM initialization

})();

// Handle lookup buttons (outside setTimeout to ensure Bootstrap is loaded)
document.addEventListener('click', function(e) {
  const target = e.target.closest('.btn-lookup');
  if (target && target.getAttribute('aria-label') === 'Lookup GL Account') {
    if (window.handleLookup) {
      window.handleLookup();
    } else {
      console.error('handleLookup function not found on window');
    }
  }
  if (target && target.getAttribute('aria-label') === 'Lookup Base Branch') {
    if (window.handleBranchLookup) {
      window.handleBranchLookup();
    } else {
      console.error('handleBranchLookup function not found on window');
    }
  }
});
