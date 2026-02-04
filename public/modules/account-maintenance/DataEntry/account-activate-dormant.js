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
  // INITIALIZATION
  // ============================================
  function initializeForm() {
    console.log('[Activate Dormant] Initializing form');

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

    // Notify parent form that this module has opened
    try {
      window.parent.postMessage({ action: 'submoduleOpened', source: 'ActivateDormant' }, '*');
    } catch (_) {
      // ignore
    }
    
    setStatus('Ready');
  }

  function wireWindowControls() {
    const buttons = document.querySelectorAll('[data-action]');
    buttons.forEach(btn => {
      const action = btn.getAttribute('data-action');

      if (action === 'refresh') {
        btn.addEventListener('click', () => {
          console.log('[Activate Dormant] Refresh clicked');
          location.reload();
        });
      } else if (action === 'maximize') {
        btn.addEventListener('click', () => {
          console.log('[Activate Dormant] Maximize clicked');
          window.parent.postMessage({ action: 'toggleSidebarForMaximize' }, '*');
        });
      } else if (action === 'close') {
        btn.addEventListener('click', () => {
          console.log('[Activate Dormant] Close clicked');
          window.parent.postMessage({ action: 'submoduleClosed', source: 'ActivateDormant' }, '*');
          setTimeout(() => {
            try {
              window.close();
            } catch (e) {
              console.log('[Activate Dormant] Could not close window:', e.message);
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
