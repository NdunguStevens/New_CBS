(() => {
  const windowEl = document.querySelector('.anm-window');
  const form = document.querySelector('.anm-form');
  if (!form) return;

  const postClose = () => {
    window.parent?.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
  };

  document.querySelectorAll('.anm-title-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');
      if (action === 'refresh') window.location.reload();
      if (action === 'minimize') windowEl?.classList.toggle('anm-window--minimized');
      if (action === 'close') postClose();
    });
  });

  document.querySelectorAll('.anm-btn-lookup').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-lookup') || '';
      document.getElementById(targetId)?.focus();
    });
  });

  const buttons = {
    view: document.querySelector('[data-action="view"]'),
    add: document.querySelector('[data-action="add"]'),
    edit: document.querySelector('[data-action="edit"]'),
    delete: document.querySelector('[data-action="delete"]'),
    save: document.querySelector('[data-action="save"]'),
    cancel: document.querySelector('[data-action="cancel"]'),
    back: document.querySelector('[data-action="back"]')
  };

  const editableSelector = '.anm-input:not([readonly]):not([disabled]), .anm-select';
  const getEditableControls = () => Array.from(form.querySelectorAll(editableSelector));

  const snapshot = new Map();
  const snapshotValues = () => {
    snapshot.clear();
    getEditableControls().forEach((el) => snapshot.set(el.name || el.id, el.value));
    const dep = document.getElementById('isDependent');
    const roll = document.getElementById('isNominationRollover');
    snapshot.set('__isDependent', !!dep?.checked);
    snapshot.set('__isNominationRollover', !!roll?.checked);
  };

  const restoreValues = () => {
    getEditableControls().forEach((el) => {
      const key = el.name || el.id;
      if (!snapshot.has(key)) return;
      el.value = String(snapshot.get(key) ?? '');
    });
    const dep = document.getElementById('isDependent');
    const roll = document.getElementById('isNominationRollover');
    if (dep) dep.checked = !!snapshot.get('__isDependent');
    if (roll) roll.checked = !!snapshot.get('__isNominationRollover');
  };

  const setEditMode = (isEditing) => {
    getEditableControls().forEach((el) => (el.disabled = !isEditing));
    const dep = document.getElementById('isDependent');
    const roll = document.getElementById('isNominationRollover');
    if (dep) dep.disabled = !isEditing;
    if (roll) roll.disabled = !isEditing;

    buttons.view && (buttons.view.disabled = isEditing);
    buttons.add && (buttons.add.disabled = isEditing);
    buttons.edit && (buttons.edit.disabled = isEditing);
    buttons.delete && (buttons.delete.disabled = isEditing);
    buttons.save && (buttons.save.disabled = !isEditing);
    buttons.cancel && (buttons.cancel.disabled = !isEditing);
  };

  snapshotValues();
  setEditMode(false);

  buttons.view?.addEventListener('click', () => {
    restoreValues();
    setEditMode(false);
  });

  buttons.add?.addEventListener('click', () => {
    snapshotValues();
    getEditableControls().forEach((el) => (el.value = ''));
    const dep = document.getElementById('isDependent');
    const roll = document.getElementById('isNominationRollover');
    if (dep) dep.checked = false;
    if (roll) roll.checked = false;
    setEditMode(true);
    document.getElementById('nomineeId')?.focus();
  });

  buttons.edit?.addEventListener('click', () => {
    snapshotValues();
    setEditMode(true);
    document.getElementById('nominationPercentage')?.focus();
  });

  buttons.cancel?.addEventListener('click', () => {
    restoreValues();
    setEditMode(false);
  });

  buttons.save?.addEventListener('click', () => {
    snapshotValues();
    setEditMode(false);
  });

  buttons.delete?.addEventListener('click', () => {
    snapshotValues();
    getEditableControls().forEach((el) => (el.value = ''));
    setEditMode(false);
  });

  buttons.back?.addEventListener('click', postClose);
})();
