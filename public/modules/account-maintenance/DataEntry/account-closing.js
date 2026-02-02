(() => {
  'use strict';

  const windowEl = document.querySelector('.de-window');
  if (!windowEl) return;

  const messageBar = document.querySelector('.de-message-bar');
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
    // Use shared message bar (Signatory style)
    if (window.DataEntryBase && typeof window.DataEntryBase.showMessage === 'function') {
      window.DataEntryBase.showMessage(msg, type, 5000);
      return;
    }
    if (!messageBar) return;
    messageBar.classList.remove('error', 'success', 'warning');
    if (type === 'error') messageBar.classList.add('error');
    else if (type === 'success') messageBar.classList.add('success');
    else if (type === 'warning') messageBar.classList.add('warning');
    const span = messageBar.querySelector('span');
    if (span) span.textContent = msg;
    messageBar.classList.add('show');
    setTimeout(() => messageBar.classList.remove('show'), 5000);
  };

  const showLoader = (show) => {
    if (window.DataEntryBase && show) return window.DataEntryBase.showLoader('Loading...');
    if (window.DataEntryBase && !show) return window.DataEntryBase.hideLoader();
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

  // Title bar actions
  document.querySelectorAll('.de-title-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');
      if (action === 'refresh') window.location.reload();
      if (action === 'maximize') windowEl.classList.toggle('de-window--maximized');
      if (action === 'close') postClose();
    });
  });

  // Tabs
  const tabs = Array.from(document.querySelectorAll('.de-tab'));
  const panels = Array.from(document.querySelectorAll('.de-tab-panel'));

  const activateTab = (key) => {
    tabs.forEach((t) => {
      const isActive = t.getAttribute('data-tab') === key;
      t.classList.toggle('is-active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    panels.forEach((p) => {
      const isActive = p.getAttribute('data-panel') === key;
      p.hidden = !isActive;
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab.getAttribute('data-tab') || 'close'));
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

  // Lookup buttons inside transaction tab
  document.querySelectorAll('.de-btn-lookup').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-lookup') || '';
      document.getElementById(targetId)?.focus();
    });
  });

  // Transaction toolbar placeholders
  ['txnNew', 'txnAlter', 'txnRemove', 'txnUpdate', 'txnClear']
    .map((k) => document.querySelector(`[data-action="${k}"]`))
    .filter(Boolean)
    .forEach((btn) => btn.addEventListener('click', () => {}));

  document.querySelector('[data-action="close"]')?.addEventListener('click', postClose);

  confirmAndLoad();
})();
