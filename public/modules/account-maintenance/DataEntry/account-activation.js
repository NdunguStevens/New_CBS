(function () {
  // ============================================
  // STATE VARIABLES
  // ============================================
  let currentUpdateCount = 0; // Store UpdateCount from viewed record

  // ============================================
  // UTILITIES
  // ============================================
  function getParentFieldValue(fieldId) {
    try {
      const parentForm = window.parent.document;
      const field = parentForm.getElementById(fieldId);
      return field ? field.value : null;
    } catch (_) {
      return null;
    }
  }

  function getOperatorId() {
    return localStorage.getItem('OperatorID') || 'SYSTEM';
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

  function showLoading(isLoading) {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.hidden = !isLoading;
  }

  // ============================================
  // DATA LOADING
  // ============================================
  function loadAccountActivationData() {
    const branchId = document.getElementById('branchId')?.value?.trim();
    const accountId = document.getElementById('accountId')?.value?.trim();

    if (!branchId || !accountId) {
      console.log('[Account Activation] Missing branch or account - skipping data load');
      return;
    }

    showLoading(true);

    const requestData = {
      OurBranchID: branchId,
      AccountID: accountId,
      OperatorID: getOperatorId()
    };

    console.log('[Account Activation] Loading activation data with:', requestData);

    AccountService.getAccountActivation(requestData)
      .then(response => {
        showLoading(false);
        console.log('[Account Activation] Response:', response);

        if (response && response.success) {
          // Response structure: { success: true, message: "...", Details: [ {...}, ... ] }
          const details = response.Details && response.Details[0];
          
          if (details) {
            populateActivationForm(details);
            showMessage(response.message || 'Account activation data loaded successfully', 'success');
          } else {
            showMessage('No activation data found for this account', 'info');
          }
        } else {
          showMessage(response?.message || 'Failed to load account activation data', 'error');
        }
      })
      .catch(error => {
        showLoading(false);
        showMessage(error.message || 'Error loading account activation data', 'error');
        console.error('[Account Activation] Error:', error);
      });
  }

  function populateActivationForm(data) {
    console.log('[Account Activation] Populating form with:', data);

    // Main fields
    setFieldValue('instructedBy', data.InstructedBy);
    setFieldValue('productId', data.ProductID);
    setFieldValue('comments', data.Comments);

    // Behind the Scene audit fields
    setFieldValue('availableBalance', data.AvailableBalance);
    setFieldValue('fixedAmount', data.FixedAmount);
    setFieldValue('lastCreditDate', data.LastCreditDate);

    // Audit trail
    setFieldValue('MakerID', data.CreatedBy || '-');
    setFieldValue('MakerDT', data.CreatedOn ? formatDate(data.CreatedOn) : '-');
    setFieldValue('CheckerID', data.CheckerID || data.SupervisedBy || '-');
    setFieldValue('CheckerDT', data.CheckedOn || '-');
    setFieldValue('ModifierID', data.ModifiedBy || '-');
    setFieldValue('ModifierDT', data.ModifiedOn ? formatDate(data.ModifiedOn) : '-');

    // Store UpdateCount for edit operation
    currentUpdateCount = data.UpdateCount || 0;
  }

  function setFieldValue(fieldId, value) {
    const field = document.getElementById(fieldId);
    if (!field) return;

    if (field.tagName === 'SPAN' || field.classList.contains('audit-value')) {
      field.textContent = value || '-';
    } else {
      field.value = value || '';
    }
  }

  function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? dateStr : date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  }

  // ============================================
  // INITIALIZATION
  // ============================================
  function initializeForm() {
    console.log('[Account Activation] Initializing form');

    // Populate branch and account from parent form if available
    const parentBranchId = getParentFieldValue('branchId') || getParentFieldValue('BranchID');
    const parentBranchName = getParentFieldValue('branchName') || getParentFieldValue('BranchName');
    const parentAccountId = getParentFieldValue('accountId') || getParentFieldValue('AccountID');
    const parentAccountName = getParentFieldValue('accountName') || getParentFieldValue('AccountName');

    if (parentBranchId) {
      document.getElementById('branchId').value = parentBranchId;
    }
    
    if (parentBranchName) {
      document.getElementById('branchName').value = parentBranchName;
    }

    if (parentAccountId) {
      document.getElementById('accountId').value = parentAccountId;
    }
    
    if (parentAccountName) {
      document.getElementById('accountName').value = parentAccountName;
    }

    // Wire window controls
    wireWindowControls();

    // Load account activation data if both branch and account are available
    if (parentBranchId && parentAccountId) {
      setTimeout(() => {
        loadAccountActivationData();
      }, 500);
    }

    // Notify parent form that this module has opened
    try {
      window.parent.postMessage({ action: 'submoduleOpened', source: 'Activation' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function wireWindowControls() {
    const buttons = document.querySelectorAll('[data-action]');
    buttons.forEach(btn => {
      const action = btn.getAttribute('data-action');

      if (action === 'refresh') {
        btn.addEventListener('click', () => {
          console.log('[Account Activation] Refresh clicked');
          location.reload();
        });
      } else if (action === 'maximize') {
        btn.addEventListener('click', () => {
          console.log('[Account Activation] Maximize clicked');
          window.parent.postMessage({ action: 'toggleSidebarForMaximize' }, '*');
        });
      } else if (action === 'close') {
        btn.addEventListener('click', () => {
          console.log('[Account Activation] Close clicked');
          window.parent.postMessage({ action: 'submoduleClosed', source: 'Activation' }, '*');
          setTimeout(() => {
            try {
              window.close();
            } catch (e) {
              console.log('[Account Activation] Could not close window:', e.message);
            }
          }, 100);
        });
      }
    });
  }

  // ============================================
  // DOCUMENT READY
  // ============================================
  document.addEventListener('DOMContentLoaded', initializeForm);
})();

