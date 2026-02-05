(() => {
  'use strict';

  const windowEl = document.querySelector('.window');
  if (!windowEl) return;

  const messageBar = document.querySelector('.am-message-panel');
  const loadingOverlay = document.getElementById('loadingOverlay');

  const state = {
    mode: 'VIEW',
    context: {
      OurBranchID: '',
      AccountID: '',
      OperatorID: ''
    }
  };

  const postClose = () => {
    window.parent?.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
  };

  const showMessage = (msg, type = 'info') => {
    if (!messageBar) return;
    
    messageBar.classList.remove('error', 'success', 'warning', 'info');
    messageBar.classList.add(type);
    
    const icon = messageBar.querySelector('i');
    if (icon) {
      icon.className = 'bi ' + (
        type === 'error' ? 'bi-exclamation-circle' :
        type === 'success' ? 'bi-check-circle' :
        'bi-info-circle'
      );
    }
    
    const span = messageBar.querySelector('span');
    if (span) span.textContent = msg;
    
    messageBar.classList.add('show');
    setTimeout(() => messageBar.classList.remove('show'), 5000);
  };

  const showLoader = (show) => {
    if (loadingOverlay) loadingOverlay.hidden = !show;
  };

  const pullContext = () => {
    const parentState = window.parent?.AccountMaintenanceState;
    if (parentState) {
      state.context.OurBranchID = parentState.OurBranchID || '';
      state.context.AccountID = parentState.AccountID || '';
      state.context.OperatorID = parentState.OperatorID || '';
    }
    if (!state.context.OperatorID) {
      const session = window.parent?.AuthService?.getSession?.() || window.AuthService?.getSession?.();
      if (session) {
        state.context.OperatorID = session.operatorID || session.OperatorID || session.operatorId || '';
        state.context.OurBranchID = state.context.OurBranchID || session.branchID || session.BranchID || session.OurBranchID || '';
      }
    }
  };

  // Section toggle functionality
  document.querySelectorAll('[data-section-toggle]').forEach(header => {
    header.addEventListener('click', () => {
      const section = header.closest('.form-section');
      const content = section.querySelector('[data-section-content]');
      const toggleBtn = header.querySelector('.section-toggle-btn i');
      
      if (content) {
        const isHidden = content.style.display === 'none';
        content.style.display = isHidden ? 'block' : 'none';
        if (toggleBtn) {
          toggleBtn.className = isHidden ? 'bi bi-chevron-up' : 'bi bi-chevron-down';
        }
      }
    });
  });

  const getInsertFlag = () => (state.mode === 'ADD' ? 'Y' : 'N');

  const buildRequestPayload = () => {
    pullContext();
    const { OurBranchID, AccountID, OperatorID } = state.context;
    return {
      OurBranchID,
      AccountID,
      OperatorID,
      InsertYN: getInsertFlag()
    };
  };

  const callService = async () => {
    const svc = window.accountservice || window.AccountService || window.parent?.accountservice;
    if (!svc?.getAccountClosingDetails) {
      throw new Error('accountservice.getAccountClosingDetails not available');
    }
    const requestData = buildRequestPayload();
    if (!requestData.OurBranchID || !requestData.AccountID) {
      throw new Error('Branch and Account are required to load closing details.');
    }
    return svc.getAccountClosingDetails(requestData);
  };

  const loadClosingDetails = async () => {
    showLoader(true);
    try {
      const result = await callService();
      console.log('[AccountClosing] Loaded details:', result);
      showMessage('Closing details loaded.', 'success');
    } catch (err) {
      console.error('[AccountClosing] Load error:', err);
      showMessage(err?.message || 'Failed to load closing details.', 'error');
    } finally {
      showLoader(false);
    }
  };

  const confirmDialog = async () => {
    if (window.showConfirmationDialog) {
      return window.showConfirmationDialog('Confirm', 'Do you want to close this account?', 'primary');
    }
    return window.confirm('Do you want to close this account?');
  };

  const confirmAndLoad = async () => {
    const ok = await confirmDialog();
    if (!ok) {
      showMessage('Account closing cancelled.', 'info');
      postClose();
      return;
    }
    await loadClosingDetails();
  };

  // Lookup buttons
  document.querySelectorAll('[data-lookup]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-lookup') || '';
      document.getElementById(targetId)?.focus();
    });
  });

  // Transaction toolbar placeholders
  ['txnNew', 'txnAlter', 'txnRemove', 'txnUpdate', 'txnClear']
    .map((k) => document.querySelector(`[data-action="${k}"]`))
    .filter(Boolean)
    .forEach((btn) => btn.addEventListener('click', () => {
      console.log(`[AccountClosing] ${btn.getAttribute('data-action')} clicked`);
    }));

  // Action buttons
  document.querySelector('[data-action="close"]')?.addEventListener('click', postClose);
  document.querySelector('[data-action="add"]')?.addEventListener('click', () => {
    state.mode = 'ADD';
    showMessage('Add mode activated', 'info');
  });
  document.querySelector('[data-action="save"]')?.addEventListener('click', () => {
    showMessage('Save functionality not yet implemented', 'warning');
  });
  document.querySelector('[data-action="cancel"]')?.addEventListener('click', () => {
    state.mode = 'VIEW';
    showMessage('Changes cancelled', 'info');
  });

  confirmAndLoad();
})();
