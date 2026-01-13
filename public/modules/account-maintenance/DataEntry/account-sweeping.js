(() => {
  const windowEl = document.querySelector('.asw-window');
  const form = document.querySelector('.asw-form');
  if (!form) return;

  const postClose = () => {
    window.parent?.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
  };

  document.querySelectorAll('.asw-title-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');
      if (action === 'refresh') window.location.reload();
      if (action === 'minimize') windowEl?.classList.toggle('asw-window--minimized');
      if (action === 'close') postClose();
    });
  });

  document.querySelectorAll('.asw-btn-lookup').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-lookup') || '';
      document.getElementById(targetId)?.focus();
    });
  });

  const buttons = {
    add: document.querySelector('[data-action="add"]'),
    edit: document.querySelector('[data-action="edit"]'),
    delete: document.querySelector('[data-action="delete"]'),
    save: document.querySelector('[data-action="save"]'),
    cancel: document.querySelector('[data-action="cancel"]'),
    back: document.querySelector('[data-action="back"]')
  };

  const editableSelector = '.asw-input:not([readonly]):not([disabled]), .asw-select';
  const getEditableControls = () => Array.from(form.querySelectorAll(editableSelector));

  const snapshot = new Map();
  const snapshotValues = () => {
    snapshot.clear();
    getEditableControls().forEach((el) => snapshot.set(el.name || el.id, el.value));
  };

  const restoreValues = () => {
    getEditableControls().forEach((el) => {
      const key = el.name || el.id;
      if (!snapshot.has(key)) return;
      el.value = String(snapshot.get(key) ?? '');
    });
  };

  const setEditMode = (isEditing) => {
    getEditableControls().forEach((el) => (el.disabled = !isEditing));

    buttons.add && (buttons.add.disabled = isEditing);
    buttons.edit && (buttons.edit.disabled = isEditing);
    buttons.delete && (buttons.delete.disabled = isEditing);
    buttons.save && (buttons.save.disabled = !isEditing);
    buttons.cancel && (buttons.cancel.disabled = !isEditing);
  };

  snapshotValues();
  setEditMode(false);

  buttons.add?.addEventListener('click', () => {
    snapshotValues();
    getEditableControls().forEach((el) => (el.value = ''));
    setEditMode(true);
    document.getElementById('accountTransfer')?.focus();
  });

  buttons.edit?.addEventListener('click', () => {
    snapshotValues();
    setEditMode(true);
    document.getElementById('minThreshold')?.focus();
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
