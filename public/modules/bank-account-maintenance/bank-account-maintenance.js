/* Bank Account Maintenance Module */

(async function () {
  'use strict';

  // Load dependencies
  const { ServiceLoader } = window;
  await ServiceLoader.loadCore();
  await ServiceLoader.loadOtherModulesService();
  await ServiceLoader.loadLookupService();

  // Get services
  const OtherModulesService = window.OtherModulesService;
  const LookupService = window.LookupService;

  // Wait for DOM to be fully ready
  setTimeout(() => {
    console.log('Initializing DOM elements and event listeners');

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
    if (recordData.GLSyncDate) document.getElementById('glSyncDate').value = recordData.GLSyncDate;
    if (recordData.ReconciledDate) document.getElementById('reconciliationDate').value = recordData.ReconciledDate;
    
    // Handle date fields
    if (recordData.StartDate) {
      const startDate = recordData.StartDate.split('T')[0];
      document.getElementById('startDate').value = startDate;
    }
    if (recordData.BankOpeningBalanceDate) {
      const balanceDate = recordData.BankOpeningBalanceDate.split('T')[0];
      document.getElementById('bankOpeningBalanceDate').value = balanceDate;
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
        StartDate: document.getElementById('startDate')?.value || '',
        BankOpeningBalance: document.getElementById('bankOpeningBalance')?.value || '0',
        BankOpeningBalanceDate: document.getElementById('bankOpeningBalanceDate')?.value || '',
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

  // Wire up search buttons
  const glAccountSearchBtn = document.querySelector('label[for="glAccountId"]').closest('.cbs-field').querySelector('.btn');
  const baseBranchSearchBtn = document.querySelector('label[for="baseBranch"]').closest('.cbs-field').querySelector('.btn');

  if (glAccountSearchBtn) {
    glAccountSearchBtn.addEventListener('click', async function() {
      const searchValue = document.getElementById('glAccountId')?.value || '';
      
      if (!searchValue) {
        showMessage('Please enter a GL Account ID to search', 'warning');
        return;
      }

      try {
        const requestData = {
          TableID: 'AccountID',
          AdvFilterString: '',
          WhereStmt: `AccountID like '%${searchValue}%'`,
          PrevOrNext: '1',
          RefID: '',
          OperatorID: 'CSADM',
          ModuleID: 1000,
          OurBranchID: '002'
        };

        console.log('Search GL Account Request:', requestData);
        const result = await OtherModulesService.searchRecords(requestData);
        console.log('Search GL Account Result:', result);

        if (result.success) {
          const details = result.data?.Details01 || result.data?.Details || [];
          if (details.length > 0) {
            showMessage(`Found ${details.length} result(s)`, 'success');
            console.log('Search Results:', details);
          } else {
            showMessage('No matching GL Account ID found. Try a different search term.', 'warning');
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
