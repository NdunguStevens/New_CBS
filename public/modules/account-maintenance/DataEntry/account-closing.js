(() => {
  const windowEl = document.querySelector('.acl-window');
  if (!windowEl) return;

  const postClose = () => {
    window.parent?.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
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
  const tabs = Array.from(document.querySelectorAll('.acl-tab'));
  const panels = Array.from(document.querySelectorAll('.acl-panel'));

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
  document.querySelectorAll('.acl-btn-lookup').forEach((btn) => {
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

  buttons.back?.addEventListener('click', postClose);

  // Non-breaking placeholders
  [buttons.add, buttons.save, buttons.cancel].filter(Boolean).forEach((btn) => btn.addEventListener('click', () => {}));
})();
