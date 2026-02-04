(function () {
  // ============================================
  // UTILITIES
  // ============================================
  function getParentFieldValue(fieldId) {
    try {
      return window.parent?.document?.getElementById(fieldId)?.value?.trim?.() || '';
    } catch (_) {
      return '';
    }
  }

  function getOperatorId() {
    return localStorage.getItem('OperatorID') || 'SYSTEM';
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${year}-${month}-${day}`;
  }

  function showMessage(message, type = 'info') {
    const msgBar = document.querySelector('.de-message-bar');
    const msgText = msgBar?.querySelector('span');
    const msgIcon = msgBar?.querySelector('i');
    
    if (msgBar && msgText && msgIcon) {
      msgText.textContent = message;
      msgBar.setAttribute('aria-label', message);
      
      msgIcon.className = type === 'error' ? 'bi bi-exclamation-circle' : 
                          type === 'success' ? 'bi bi-check-circle' :
                          'bi bi-info-circle';
      
      msgBar.style.display = 'flex';
      
      if (type !== 'error') {
        setTimeout(() => { msgBar.style.display = 'none'; }, 3000);
      }
    }
  }

  function setStatus(message) {
    const statusBar = document.querySelector('.de-status-bar');
    if (statusBar) statusBar.textContent = message;
  }

  function showLoading(show = true) {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.hidden = !show;
  }

  // ============================================
  // FORM DATA GATHERING
  // ============================================
  function getFormData() {
    return {
      OurBranchID: document.getElementById('branchId')?.value?.trim() || '',
      AccountID: document.getElementById('accountId')?.value?.trim() || '',
      ReminderID: document.getElementById('reminderId')?.value?.trim() || '0',
      Reminder: document.getElementById('reminder')?.value?.trim() || '',
      ColorID: document.getElementById('reminderColor')?.value?.trim() || '',
      ReminderStartDate: document.getElementById('fromDate')?.value?.trim() || '',
      ReminderEndDate: document.getElementById('toDate')?.value?.trim() || '',
      OperatorID: getOperatorId(),
      CreatedBy: getOperatorId(),
      CreatedOn: new Date().toISOString(),
      ModifiedBy: getOperatorId(),
      ModifiedOn: new Date().toISOString(),
      SupervisedBy: getOperatorId(),
      NewRecord: document.getElementById('reminderId')?.value?.trim() ? 0 : 1
    };
  }

  // ============================================
  // CLIENT DETAILS POPULATION
  // ============================================
  function populateClientDetails(accountData) {
    const clientFields = {
      clientId: accountData.ClientID || '',
      clientName: accountData.CustomerName || accountData.ClientName || '',
      address1: accountData.Address1 || '',
      address2: accountData.Address2 || '',
      city: accountData.City || '',
      country: accountData.Country || '',
      phoneHome: accountData.HomePhone || accountData.Phone || '',
      phoneWork: accountData.WorkPhone || '',
      faxNo: accountData.Fax || accountData.FaxNo || '',
      mobile: accountData.Mobile || '',
      emailId: accountData.Email || accountData.EmailID || ''
    };

    Object.entries(clientFields).forEach(([fieldId, value]) => {
      const element = document.getElementById(fieldId);
      if (element) {
        element.value = value || '';
      }
    });
  }

  function populateBranchAndAccountNames(accountData) {
    // Get the parent branch name if available, or try to extract from response
    const parentBranchName = getParentFieldValue('branchName') || getParentFieldValue('BranchName');
    const branchNameField = document.getElementById('branchName');
    
    if (branchNameField) {
      if (parentBranchName) {
        branchNameField.value = parentBranchName;
      } else if (accountData.BranchName) {
        branchNameField.value = accountData.BranchName;
      } else if (accountData.BranchDescription) {
        branchNameField.value = accountData.BranchDescription;
      }
    }

    // Populate account name from API response with fallback field names
    const accountNameField = document.getElementById('accountName');
    if (accountNameField) {
      const accountName = accountData.AccountName 
        || accountData.AccountDescription 
        || accountData.AccountTitle
        || accountData.CustomerName
        || '';
      accountNameField.value = accountName;
    }
  }

  // ============================================
  // API CALLS
  // ============================================
  function loadAccountDetails() {
    const branchId = document.getElementById('branchId')?.value?.trim();
    const accountId = document.getElementById('accountId')?.value?.trim();

    if (!branchId || !accountId) {
      showMessage('Please select a branch and account first', 'info');
      setStatus('Ready');
      return;
    }

    showLoading(true);
    setStatus('Loading account details...');

    const requestData = {
      OurBranchID: branchId,
      AccountID: accountId,
      OperatorID: getOperatorId()
    };

    AccountService.getAccount(requestData)
      .then(response => {
        showLoading(false);
        
        if (response.success && response.data) {
          const accountData = Array.isArray(response.data) ? response.data[0] : response.data;
          
          // Populate branch and account names
          populateBranchAndAccountNames(accountData);
          
          // Populate client details section
          populateClientDetails(accountData);
          
          setStatus('Account details loaded successfully');
          showMessage('Account details loaded', 'success');
        } else {
          setStatus('Failed to load account details');
          showMessage(response.error || 'Failed to load account details', 'error');
        }
      })
      .catch(error => {
        showLoading(false);
        setStatus('Error loading account details');
        showMessage(error.message || 'Error loading account details', 'error');
        console.error('Error loading account details:', error);
      });
  }

  function loadReminders() {
    const branchId = document.getElementById('branchId')?.value?.trim();
    const accountId = document.getElementById('accountId')?.value?.trim();

    if (!branchId || !accountId) {
      showMessage('Please select a branch and account first', 'info');
      setStatus('Ready');
      return;
    }

    showLoading(true);
    setStatus('Loading reminders...');

    const requestData = {
      OurBranchID: branchId,
      AccountID: accountId,
      ReminderID: 0,
      OperatorID: getOperatorId(),
      Direction: 0
    };

    AccountService.getAccountReminders(requestData)
      .then(response => {
        showLoading(false);
        
        if (response.success) {
          setStatus('Reminders loaded successfully');
          showMessage('Reminders loaded', 'success');
          // You can populate a list here if needed
        } else {
          setStatus('Failed to load reminders');
          showMessage(response.error || 'Failed to load reminders', 'error');
        }
      })
      .catch(error => {
        showLoading(false);
        setStatus('Error loading reminders');
        showMessage(error.message || 'Error loading reminders', 'error');
        console.error('Error loading reminders:', error);
      });
  }

  function saveReminder() {
    const data = getFormData();

    if (!data.OurBranchID || !data.AccountID) {
      showMessage('Branch and Account are required', 'error');
      return;
    }

    if (!data.Reminder) {
      showMessage('Reminder text is required', 'error');
      return;
    }

    showLoading(true);
    setStatus('Saving reminder...');

    AccountService.saveAccountReminder(data)
      .then(response => {
        showLoading(false);
        
        if (response.success) {
          setStatus('Reminder saved successfully');
          showMessage('Reminder saved successfully', 'success');
          // Optionally reload the reminders
          setTimeout(() => loadReminders(), 1000);
        } else {
          setStatus('Failed to save reminder');
          showMessage(response.error || 'Failed to save reminder', 'error');
        }
      })
      .catch(error => {
        showLoading(false);
        setStatus('Error saving reminder');
        showMessage(error.message || 'Error saving reminder', 'error');
        console.error('Error saving reminder:', error);
      });
  }

  // ============================================
  // EVENT HANDLERS
  // ============================================
  function wireActionButtons() {
    const actions = {
      'view': () => {
        loadAccountDetails();
        setTimeout(() => loadReminders(), 1000);
      },
      'add': () => {
        document.getElementById('reminderId').value = '';
        document.getElementById('reminder').value = '';
        document.getElementById('reminderColor').value = '';
        document.getElementById('reminderPriority').value = '';
        document.getElementById('fromDate').value = '';
        document.getElementById('toDate').value = '';
        showMessage('Ready to add new reminder', 'info');
      },
      'edit': () => {
        loadAccountDetails();
        setTimeout(() => loadReminders(), 1000);
      },
      'save': saveReminder,
      'delete': () => {
        if (confirm('Are you sure you want to delete this reminder?')) {
          showMessage('Delete functionality not yet implemented', 'info');
        }
      },
      'cancel': () => {
        document.getElementById('reminder').value = '';
        document.getElementById('reminderColor').value = '';
        document.getElementById('reminderPriority').value = '';
        document.getElementById('fromDate').value = '';
        document.getElementById('toDate').value = '';
        showMessage('Changes cancelled', 'info');
      },
      'close': () => {
        try {
          window.parent.postMessage({ type: 'submoduleClosed' }, '*');
          window.close();
        } catch (_) {
          // ignore
        }
      },
      'refresh': () => {
        location.reload();
      },
      'maximize': () => {
        try {
          window.parent.postMessage({ type: 'toggleSidebarForMaximize' }, '*');
        } catch (_) {
          // ignore
        }
      }
    };

    Object.keys(actions).forEach(action => {
      const buttons = document.querySelectorAll(`[data-action="${action}"]`);
      buttons.forEach(btn => {
        btn.addEventListener('click', e => {
          e.preventDefault();
          actions[action]();
        });
      });
    });
  }

  // ============================================
  // REMINDER DATA POPULATION
  // ============================================
  function populateReminderForm(reminderData) {
    // Populate reminder text
    const reminderField = document.getElementById('reminder');
    if (reminderField) {
      reminderField.value = reminderData.Reminder || reminderData.Remarks || '';
    }

    // Populate color
    const colorField = document.getElementById('reminderColor');
    if (colorField) {
      colorField.value = reminderData.ColorID || reminderData.SystemSubID || '';
    }

    // Populate priority if available
    const priorityField = document.getElementById('reminderPriority');
    if (priorityField && reminderData.Priority) {
      priorityField.value = reminderData.Priority;
    }

    // Populate dates
    const fromDateField = document.getElementById('fromDate');
    if (fromDateField && reminderData.ReminderStartDate) {
      const startDate = reminderData.ReminderStartDate;
      if (startDate) {
        const date = new Date(startDate);
        const day = String(date.getDate()).padStart(2, '0');
        const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()];
        const year = date.getFullYear();
        fromDateField.value = `${day}-${month}-${year}`;
      }
    }

    const toDateField = document.getElementById('toDate');
    if (toDateField && reminderData.ReminderEndDate) {
      const endDate = reminderData.ReminderEndDate;
      if (endDate) {
        const date = new Date(endDate);
        const day = String(date.getDate()).padStart(2, '0');
        const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()];
        const year = date.getFullYear();
        toDateField.value = `${day}-${month}-${year}`;
      }
    }

    // Populate audit fields (Behind the Scene)
    const makerId = document.getElementById('MakerID');
    if (makerId) makerId.textContent = reminderData.CreatedBy || '-';

    const makerDt = document.getElementById('MakerDT');
    if (makerDt && reminderData.CreatedOn) {
      const createdDate = new Date(reminderData.CreatedOn);
      makerDt.textContent = createdDate.toLocaleDateString() + ' ' + createdDate.toLocaleTimeString();
    } else if (makerDt) {
      makerDt.textContent = '-';
    }

    const checkerId = document.getElementById('CheckerID');
    if (checkerId) checkerId.textContent = reminderData.CheckedBy || reminderData.SupervisedBy || '-';

    const checkerDt = document.getElementById('CheckerDT');
    if (checkerDt && reminderData.CheckedOn) {
      const checkedDate = new Date(reminderData.CheckedOn);
      checkerDt.textContent = checkedDate.toLocaleDateString() + ' ' + checkedDate.toLocaleTimeString();
    } else if (checkerDt) {
      checkerDt.textContent = '-';
    }

    const modifierId = document.getElementById('ModifierID');
    if (modifierId) modifierId.textContent = reminderData.ModifiedBy || '-';

    const modifierDt = document.getElementById('ModifierDT');
    if (modifierDt && reminderData.ModifiedOn) {
      const modifiedDate = new Date(reminderData.ModifiedOn);
      modifierDt.textContent = modifiedDate.toLocaleDateString() + ' ' + modifiedDate.toLocaleTimeString();
    } else if (modifierDt) {
      modifierDt.textContent = '-';
    }
  }

  function loadReminderData(reminderId) {
    // Always read from the form control for the Reminder ID
    const remiderIdFromControl = document.getElementById('reminderId')?.value?.trim() || reminderId;
    
    console.log('[Account Reminders] loadReminderData called with reminderId:', remiderIdFromControl);
    const branchId = document.getElementById('branchId')?.value?.trim();
    const accountId = document.getElementById('accountId')?.value?.trim();

    console.log('[Account Reminders] Branch:', branchId, 'Account:', accountId, 'Reminder:', remiderIdFromControl);

    if (!branchId || !accountId || !remiderIdFromControl) {
      console.error('[Account Reminders] Missing required data:', { branchId, accountId, remiderIdFromControl });
      showMessage('Unable to load reminder - missing required information', 'error');
      return;
    }

    showLoading(true);
    setStatus('Loading reminder data...');

    const requestData = {
      OurBranchID: branchId,
      AccountID: accountId,
      ReminderID: remiderIdFromControl,
      OperatorID: getOperatorId(),
      Direction: 0
    };

    AccountService.getAccountReminders(requestData)
      .then(response => {
        console.log('[Account Reminders] API Response:', response);
        showLoading(false);

        if (response.success && response.data) {
          const reminderDataArray = Array.isArray(response.data) ? response.data : [response.data];
          
          if (reminderDataArray.length > 0) {
            const reminderData = reminderDataArray[0];
            console.log('[Account Reminders] Populating form with:', reminderData);
            populateReminderForm(reminderData);
            setStatus('Reminder loaded successfully');
            showMessage('Reminder data loaded successfully', 'success');
          } else {
            setStatus('No reminder data found');
            showMessage('No reminder data found for the selected reminder', 'info');
          }
        } else {
          setStatus('Failed to load reminder data');
          showMessage(response.error || 'Failed to load reminder data', 'error');
        }
      })
      .catch(error => {
        showLoading(false);
        setStatus('Error loading reminder data');
        showMessage(error.message || 'Error loading reminder data', 'error');
        console.error('Error loading reminder data:', error);
      });
  }

  // ============================================
  // LOOKUP HANDLERS
  // ============================================
  function wireBranchLookup() {
    const lookupBtn = document.querySelector('.kairo-branch-control__lookup');
    if (!lookupBtn) return;

    lookupBtn.addEventListener('click', e => {
      e.preventDefault();
      showMessage('Branch lookup not yet implemented', 'info');
    });
  }

  function wireAccountLookup() {
    const lookupBtn = document.querySelector('.kairo-account-control__lookup');
    if (!lookupBtn) return;

    lookupBtn.addEventListener('click', e => {
      e.preventDefault();
      showMessage('Account lookup not yet implemented', 'info');
    });
  }

  function wireReminderLookup() {
    const lookupBtn = document.querySelector('[data-lookup="reminderId"]');
    if (!lookupBtn) {
      console.warn('[Account Reminders] Reminder lookup button not found');
      return;
    }

    console.log('[Account Reminders] Reminder lookup button found and wired');
    lookupBtn.addEventListener('click', e => {
      console.log('[Account Reminders] Reminder lookup button clicked');
      e.preventDefault();
      
      // Check if Reminder ID field has a value
      const reminderId = document.getElementById('reminderId')?.value?.trim();
      if (reminderId) {
        // If Reminder ID is entered, load the reminder data directly
        console.log('[Account Reminders] Reminder ID found, loading data for ID:', reminderId);
        loadReminderData(reminderId);
      } else {
        // If no Reminder ID, open search modal
        console.log('[Account Reminders] No Reminder ID entered, opening search modal');
        openReminderSearch();
      }
    });

    // Also allow Enter key in Reminder ID field to load data
    const reminderIdField = document.getElementById('reminderId');
    if (reminderIdField) {
      reminderIdField.addEventListener('keypress', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const reminderId = reminderIdField.value?.trim();
          if (reminderId) {
            console.log('[Account Reminders] Enter pressed in Reminder ID field, loading data for ID:', reminderId);
            loadReminderData(reminderId);
          }
        }
      });
    }
  }

  async function openReminderSearch() {
    console.log('[Account Reminders] openReminderSearch() called');
    const branchId = document.getElementById('branchId')?.value?.trim();
    const accountId = document.getElementById('accountId')?.value?.trim();

    console.log('[Account Reminders] Branch ID:', branchId, 'Account ID:', accountId);
    if (!branchId || !accountId) {
      console.warn('[Account Reminders] Cannot open search - missing branch or account');
      showMessage('Please select branch and account first', 'error');
      return;
    }

    // Initialize search modal if not already done
    if (!window.reminderSearchModal) {
      window.reminderSearchModal = new SearchModal({
        prefix: 'reminder-search',
        moduleID: 8200, // Account Maintenance module ID
        getOperatorId: getOperatorId,
        getOurBranchId: () => branchId,
        onError: (msg) => showMessage(msg, 'error')
      });
    }

    const modal = window.reminderSearchModal;

    // Configure search fields
    const searchConfig = {
      title: 'Search Account Reminders',
      tableID: 'AccountReminderID',
      whereStmt: `OurBranchID = '${branchId}' AND AccountID = '${accountId}'`,
      advFilterString: `OurBranchID = '${branchId}' AND AccountID = '${accountId}'`,
      searchFields: [
        {
          label: 'Reminder ID',
          name: 'reminderId',
          column: 'ReminderID',
          icon: 'search'
        },
        {
          label: 'Reminder Text',
          name: 'reminder',
          column: 'Reminder',
          icon: 'chat-left-text'
        }
      ],
      resultFields: [
        { name: 'ReminderID', label: 'ID', width: '80px' },
        { name: 'Reminder', label: 'Description', width: '250px' },
        { name: 'ColorID', label: 'Color', width: '80px' },
        { name: 'CreatedBy', label: 'Created By', width: '100px' },
        { name: 'CreatedOn', label: 'Created On', width: '120px' }
      ],
      onSelect: (selectedRow) => {
        console.log('[Account Reminders] onSelect called with:', selectedRow);
        if (selectedRow && selectedRow.ReminderID) {
          const reminderId = selectedRow.ReminderID;
          console.log('[Account Reminders] Setting Reminder ID:', reminderId);
          document.getElementById('reminderId').value = reminderId;
          modal.close();
          // Load the full reminder data after modal closes
          setTimeout(() => {
            console.log('[Account Reminders] Calling loadReminderData for:', reminderId);
            loadReminderData(reminderId);
          }, 200);
        } else {
          console.warn('[Account Reminders] Invalid selectedRow or missing ReminderID:', selectedRow);
        }
      }
    };

    // Open search modal
    await modal.open(searchConfig);
  }

  // ============================================
  // INITIALIZATION
  // ============================================
  function initializeForm() {
    // Populate branch and account from parent form if available
    const parentBranchId = getParentFieldValue('branchId') || getParentFieldValue('BranchID');
    const parentAccountId = getParentFieldValue('accountId') || getParentFieldValue('AccountID');

    if (parentBranchId) {
      document.getElementById('branchId').value = parentBranchId;
    }

    if (parentAccountId) {
      document.getElementById('accountId').value = parentAccountId;
    }

    // Wire up button handlers
    wireActionButtons();
    wireBranchLookup();
    wireAccountLookup();
    wireReminderLookup();

    // Load account details and reminders if both branch and account are available
    if (parentBranchId && parentAccountId) {
      setTimeout(() => {
        loadAccountDetails();
        setTimeout(() => loadReminders(), 1000);
      }, 500);
    }

    setStatus('Ready');
    
    // Notify parent form that this module has opened
    try {
      window.parent.postMessage({ type: 'submoduleOpened', source: 'Reminders' }, '*');
    } catch (_) {
      // ignore
    }
  }

  // ============================================
  // DOCUMENT READY
  // ============================================
  document.addEventListener('DOMContentLoaded', initializeForm);
})();
