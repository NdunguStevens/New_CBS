(() => {
  const windowEl = document.querySelector('.asg-window');
  const form = document.querySelector('.asg-form');
  if (!form) return;

  const postClose = () => {
    window.parent?.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
  };

  document.querySelectorAll('.asg-title-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');
      if (action === 'refresh') window.location.reload();
      if (action === 'minimize') windowEl?.classList.toggle('asg-window--minimized');
      if (action === 'close') postClose();
    });
  });

  form.querySelectorAll('.asg-btn-lookup').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-lookup') || '';
      document.getElementById(targetId)?.focus();
    });
  });

  const toolbarRoot = document.querySelector('.asg-toolbar');
  const rightActionsRoot = document.querySelector('.asg-action-group--bottom');

  const toolbar = {
    new: toolbarRoot?.querySelector('[data-action="new"]') || null,
    alter: toolbarRoot?.querySelector('[data-action="alter"]') || null,
    remove: toolbarRoot?.querySelector('[data-action="remove"]') || null,
    update: toolbarRoot?.querySelector('[data-action="update"]') || null,
    clear: toolbarRoot?.querySelector('[data-action="clear"]') || null,
    close: toolbarRoot?.querySelector('[data-action="close"]') || null
  };

  const rightActions = {
    add: rightActionsRoot?.querySelector('[data-action="add"]') || null,
    edit: rightActionsRoot?.querySelector('[data-action="edit"]') || null,
    save: rightActionsRoot?.querySelector('[data-action="save"]') || null,
    cancel: rightActionsRoot?.querySelector('[data-action="cancel"]') || null,
    back: rightActionsRoot?.querySelector('[data-action="back"]') || null
  };

  toolbar.clear?.addEventListener('click', () => {
    form.querySelectorAll('input[type="text"]').forEach((el) => (el.value = ''));
    form.querySelectorAll('select').forEach((el) => (el.value = ''));
    const mandatory = document.getElementById('isMandatory');
    if (mandatory) mandatory.checked = false;
  });

  toolbar.close?.addEventListener('click', postClose);
  rightActions.back?.addEventListener('click', postClose);

  // Placeholder actions; keep non-breaking.
  [toolbar.new, toolbar.alter, toolbar.remove, toolbar.update, rightActions.add, rightActions.edit, rightActions.save, rightActions.cancel]
    .filter(Boolean)
    .forEach((btn) => btn.addEventListener('click', () => {}));
})();
