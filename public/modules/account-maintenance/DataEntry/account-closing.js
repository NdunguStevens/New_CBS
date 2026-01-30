(() => {
  'use strict';

  const windowEl = document.querySelector('.acl-window');
  if (!windowEl) return;

  const messageBar = document.querySelector('.de-message-bar');

  const state = {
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
    messageBar.classList.remove('error', 'success', 'warning');
    if (type === 'error') messageBar.classList.add('error');
    else if (type === 'success') messageBar.classList.add('success');
    else if (type === 'warning') messageBar.classList.add('warning');
    const span = messageBar.querySelector('span');
    if (span) span.textContent = msg;
    messageBar.classList.add('show');
    setTimeout(() => messageBar.classList.remove('show'), 4000);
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
        state.context.OurBranchID = state.context.OurBranchID || session.branchID || session.BranchID || '';
      }
    }
  };

  // Title bar actions
  document.querySelectorAll('.acl-title-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');
      if (action === 'refresh') window.location.reload();
      if (action === 'minimize') windowEl.classList.toggle('acl-window--minimized');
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

  // Buttons
  const buttons = {
    add: document.querySelector('[data-action="add"]'),
    save: document.querySelector('[data-action="save"]'),
    cancel: document.querySelector('[data-action="cancel"]'),
    back: document.querySelector('[data-action="back"]')
  };

  // Lookup buttons inside transaction tab
  document.querySelectorAll('.acl-btn-lookup, .de-btn-lookup').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-lookup') || '';
      document.getElementById(targetId)?.focus();
    });
  });

  const loadClosingDetails = async () => {
    pullContext();
    const { OurBranchID, AccountID, OperatorID } = state.context;
    if (!OurBranchID || !AccountID) {
      showMessage('Branch and Account are required to load closing details.', 'error');
      return;
    }

    try {
      const svc = window.accountservice || window.parent?.accountservice;
      if (!svc?.getAccountClosingDetails) throw new Error('accountservice.getAccountClosingDetails not available');

      const payload = {
        OurBranchID,
        AccountID,
        OperatorID: OperatorID || ''
      };

      const result = await svc.getAccountClosingDetails(payload);
      console.log('[AccountClosing] Loaded details:', result);
      showMessage('Closing details loaded.', 'success');
    } catch (err) {
      console.error('[AccountClosing] Load error:', err);
      showMessage(err?.message || 'Failed to load closing details.', 'error');
    }
  };

  const confirmAndLoad = async () => {
    const ok = window.confirm('Do you want to close this account?');
    if (!ok) {
      postClose();
      return;
    }
    await loadClosingDetails();
  };

  // Transaction toolbar placeholders
  ['txnNew', 'txnAlter', 'txnRemove', 'txnUpdate', 'txnClear']
    .map((k) => document.querySelector(`[data-action="${k}"]`))
    .filter(Boolean)
    .forEach((btn) => btn.addEventListener('click', () => {}));

  buttons.back?.addEventListener('click', postClose);

  [buttons.add, buttons.save, buttons.cancel].filter(Boolean).forEach((btn) => btn.addEventListener('click', () => {}));

  confirmAndLoad();
})();
