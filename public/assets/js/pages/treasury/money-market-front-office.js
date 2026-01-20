(function () {
  // Page-specific wiring for Money Market - Front Office
  // Keep page scripts minimal and self-contained.

  const formEl = document.getElementById('mm-front-office-form');
  if (!formEl) return;

  const $ = (selector, root = formEl) => root.querySelector(selector);
  const $$ = (selector, root = formEl) => Array.from(root.querySelectorAll(selector));

  const modeLabelEl = document.querySelector('[data-mm-mode-label]');

  const actionButtons = $$('aside.cm-legacy-actions button.cm-shell__action');
  const getActionButton = (label) =>
    actionButtons.find((b) => (b.textContent || '').trim().toLowerCase() === label.toLowerCase()) || null;

  const btnView = getActionButton('View');
  const btnAdd = getActionButton('Add');
  const btnEdit = getActionButton('Edit');
  const btnDelete = getActionButton('Delete');
  const btnSave = getActionButton('Save');
  const btnCancel = getActionButton('Cancel');

  const getField = (id) => document.getElementById(id);
  const setFieldValue = (id, value) => {
    const el = getField(id);
    if (!el) return;
    el.value = value ?? '';
  };

  const setDisabled = (el, disabled) => {
    if (!el) return;
    el.disabled = Boolean(disabled);
  };

  const readForm = () => {
    const data = {};
    const fd = new FormData(formEl);
    for (const [k, v] of fd.entries()) data[k] = v;
    return data;
  };

  const restoreForm = (snapshot) => {
    if (!snapshot) return;
    for (const [name, value] of Object.entries(snapshot)) {
      const field = formEl.elements?.namedItem?.(name);
      if (!field) continue;
      if (field instanceof RadioNodeList) continue;
      try {
        field.value = value;
      } catch {
        // ignore
      }
    }
  };

  const nowLabel = () => new Date().toLocaleString();

  const getSessionUserLabel = () => {
    try {
      const session = window.AuthService?.getSession?.();
      return (
        session?.operatorID ||
        session?.operatorId ||
        session?.operatorName ||
        session?.username ||
        session?.userName ||
        ''
      );
    } catch {
      return '';
    }
  };

  const closeContainingModal = () => {
    try {
      const parentWin = window.parent;
      if (!parentWin || parentWin === window) return false;
      if (typeof parentWin.closeModalWindow !== 'function') return false;

      const parentDoc = parentWin.document;
      if (!parentDoc) return false;

      const iframes = Array.from(parentDoc.querySelectorAll('iframe'));
      const hostIframe = iframes.find((f) => f.contentWindow === window);
      if (!hostIframe) return false;

      const modalEl = hostIframe.closest('.legacy-modal');
      if (!modalEl) return false;

      parentWin.closeModalWindow(modalEl);
      return true;
    } catch {
      return false;
    }
  };

  const clearEditableFields = () => {
    // Preserve readonly companion display fields.
    const preserve = new Set(['ClientBranchName']);

    for (const el of $$('input, select, textarea')) {
      const id = el.id || '';
      if (preserve.has(id)) continue;
      if (el.hasAttribute('readonly')) continue;

      if (el.type === 'checkbox' || el.type === 'radio') {
        el.checked = false;
        continue;
      }

      if (el.tagName === 'SELECT') {
        el.selectedIndex = 0;
        continue;
      }

      el.value = '';
    }

    // Clear system fields explicitly
    setFieldValue('CreatedBy', '');
    setFieldValue('CreatedOn', '');
    setFieldValue('ModifiedBy', '');
    setFieldValue('ModifiedOn', '');
    setFieldValue('SupervisedBy', '');
    setFieldValue('SupervisedOn', '');
  };

  let mode = 'view'; // view | add | edit
  let formSnapshot = null;

  const setMode = (nextMode) => {
    mode = nextMode;
    formEl.dataset.mode = mode;
    if (modeLabelEl) modeLabelEl.textContent = mode.charAt(0).toUpperCase() + mode.slice(1);
    updateButtons();
  };

  const hasLoadedRecord = () => {
    const dealNo = (getField('DealNo')?.value || '').trim();
    return dealNo.length > 0;
  };

  const updateButtons = () => {
    const editing = mode === 'add' || mode === 'edit';
    const loaded = hasLoadedRecord();

    // In "view" mode, we allow edit/delete only if a dealNo exists.
    setDisabled(btnView, false);
    setDisabled(btnAdd, editing);
    setDisabled(btnEdit, editing || !loaded);
    setDisabled(btnDelete, editing || !loaded);

    setDisabled(btnSave, !editing);
    setDisabled(btnCancel, !editing);
  };

  const ensureDealNo = () => {
    const el = getField('DealNo');
    if (!el) return '';
    const current = (el.value || '').trim();
    if (current) return current;
    const generated = `MM${Date.now()}`;
    el.value = generated;
    return generated;
  };

  // --- Button wiring ---
  btnView?.addEventListener('click', () => {
    setMode('view');
  });

  btnAdd?.addEventListener('click', () => {
    formSnapshot = readForm();
    clearEditableFields();

    const user = getSessionUserLabel();
    if (user) setFieldValue('CreatedBy', user);
    setFieldValue('CreatedOn', nowLabel());

    setMode('add');
  });

  btnEdit?.addEventListener('click', () => {
    if (!hasLoadedRecord()) {
      window.alert('Enter or load a DealNo to edit.');
      return;
    }

    formSnapshot = readForm();
    const user = getSessionUserLabel();
    if (user) setFieldValue('ModifiedBy', user);
    setFieldValue('ModifiedOn', nowLabel());
    setMode('edit');
  });

  btnDelete?.addEventListener('click', () => {
    if (!hasLoadedRecord()) {
      window.alert('Enter or load a DealNo to delete.');
      return;
    }

    const dealNo = (getField('DealNo')?.value || '').trim();
    const ok = window.confirm(`Delete deal ${dealNo}?`);
    if (!ok) return;

    clearEditableFields();
    setMode('view');
  });

  btnSave?.addEventListener('click', () => {
    if (mode !== 'add' && mode !== 'edit') return;

    // No validations for now.
    ensureDealNo();

    if (mode === 'add') {
      // CreatedBy/On set at Add-time.
      // Optionally set Modified too for newly created records.
    }

    if (mode === 'edit') {
      const user = getSessionUserLabel();
      if (user) setFieldValue('ModifiedBy', user);
      setFieldValue('ModifiedOn', nowLabel());
    }

    setMode('view');
  });

  btnCancel?.addEventListener('click', () => {
    if (mode === 'add' || mode === 'edit') {
      restoreForm(formSnapshot);
      setMode('view');
      return;
    }

    // Currently disabled in view mode, but keep this for safety if enabled later.
    if (closeContainingModal()) return;
  });

  // When DealNo changes (manual load), refresh button enable/disable.
  getField('DealNo')?.addEventListener('input', () => {
    if (mode !== 'add' && mode !== 'edit') updateButtons();
  });

  // Init state
  setMode('view');
})();
