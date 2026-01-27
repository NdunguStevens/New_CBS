/* global bootstrap */

(() => {
  const form = document.getElementById('scr-form');
  if (!form) return;

  const toastEl = document.getElementById('scrToast');

  const state = {
    mode: 'view', // view | add | edit
    dirty: false,
  };

  function showToast(message, type = 'info') {
    if (!toastEl) return;
    toastEl.classList.remove('d-none', 'alert-info', 'alert-success', 'alert-warning', 'alert-danger');
    toastEl.classList.add(`alert-${type}`);
    toastEl.textContent = message;

    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => {
      toastEl.classList.add('d-none');
    }, 2500);
  }

  function setEditable(enabled) {
    const editable = form.querySelectorAll('[data-editable="true"]');
    editable.forEach((el) => {
      if (el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
        el.disabled = !enabled;
        el.readOnly = !enabled && el.tagName === 'INPUT' && el.type !== 'checkbox' && el.type !== 'radio';
      }
    });

    const docActions = form.querySelectorAll('[data-scr-doc-action]');
    docActions.forEach((btn) => {
      btn.disabled = !enabled;
    });

    const lookups = form.querySelectorAll('[data-lookup]');
    lookups.forEach((btn) => {
      btn.disabled = !enabled;
    });

    const browse = form.querySelector('[data-scr-browse-image]');
    if (browse) browse.disabled = !enabled;
  }

  function setButtons() {
    const q = (sel) => form.querySelector(sel);

    const btnView = q('[data-scr-action="view"]');
    const btnAdd = q('[data-scr-action="add"]');
    const btnEdit = q('[data-scr-action="edit"]');
    const btnDelete = q('[data-scr-action="delete"]');
    const btnSave = q('[data-scr-action="save"]');
    const btnCancel = q('[data-scr-action="cancel"]');
    const btnShowImage = q('[data-scr-action="show-image"]');

    const approve = q('[data-scr-workflow="approve"]');
    const reject = q('[data-scr-workflow="reject"]');

    if (state.mode === 'view') {
      if (btnView) btnView.disabled = false;
      if (btnAdd) btnAdd.disabled = false;
      if (btnEdit) btnEdit.disabled = true;
      if (btnDelete) btnDelete.disabled = true;
      if (btnSave) btnSave.disabled = true;
      if (btnCancel) btnCancel.disabled = true;
      if (btnShowImage) btnShowImage.disabled = true;
      if (approve) approve.disabled = true;
      if (reject) reject.disabled = true;
      return;
    }

    // For add/edit modes, keep previous logic
    const canEdit = state.mode === 'edit' || state.mode === 'add';
    if (btnView) btnView.disabled = false;
    if (btnAdd) btnAdd.disabled = canEdit;
    if (btnEdit) btnEdit.disabled = canEdit;
    if (btnDelete) btnDelete.disabled = canEdit;
    if (btnSave) btnSave.disabled = !canEdit;
    if (btnCancel) btnCancel.disabled = !canEdit;
    if (btnShowImage) btnShowImage.disabled = true;
    if (approve) approve.disabled = true;
    if (reject) reject.disabled = true;
  }

  function setMode(mode) {
    state.mode = mode;
    state.dirty = false;
    setEditable(mode === 'add' || mode === 'edit');
    setButtons();

    if (mode === 'view') showToast('View mode.', 'info');
    if (mode === 'add') showToast('Add mode: enter details then Save.', 'success');
    if (mode === 'edit') showToast('Edit mode: update details then Save.', 'warning');
  }

  function validateRequired() {
    const required = form.querySelectorAll('[required]');
    let ok = true;

    required.forEach((el) => {
      const value = (el.value || '').trim();
      const valid = value.length > 0;

      el.classList.toggle('is-invalid', !valid);
      el.classList.toggle('is-valid', valid);

      if (!valid) ok = false;
    });

    return ok;
  }

  function clearValidation() {
    const fields = form.querySelectorAll('.is-valid, .is-invalid');
    fields.forEach((el) => {
      el.classList.remove('is-valid', 'is-invalid');
    });
  }

  function handleAction(action) {
    switch (action) {
      case 'view': {
        clearValidation();
        setMode('view');
        // pretend record loaded
        const btnEdit = form.querySelector('[data-scr-action="edit"]');
        const btnDelete = form.querySelector('[data-scr-action="delete"]');
        if (btnEdit) btnEdit.disabled = false;
        if (btnDelete) btnDelete.disabled = false;
        break;
      }
      case 'add':
        clearValidation();
        setMode('add');
        break;
      case 'edit':
        clearValidation();
        setMode('edit');
        break;
      case 'delete':
        showToast('Delete not wired in prototype.', 'warning');
        break;
      case 'save': {
        const ok = validateRequired();
        if (!ok) {
          showToast('Please fill required fields.', 'danger');
          return;
        }
        showToast('Saved (prototype).', 'success');
        setMode('view');
        const btnEdit = form.querySelector('[data-scr-action="edit"]');
        const btnDelete = form.querySelector('[data-scr-action="delete"]');
        if (btnEdit) btnEdit.disabled = false;
        if (btnDelete) btnDelete.disabled = false;
        break;
      }
      case 'cancel':
        clearValidation();
        setMode('view');
        break;
      case 'show-image':
        showToast('No image configured.', 'info');
        break;
      default:
        break;
    }
  }

  function handleLookup(kind) {
    showToast(`Lookup: ${kind} (placeholder).`, 'info');

    // Minimal placeholder behavior to make the UI feel alive
    if (kind === 'client') {
      const id = document.getElementById('ClientID');
      const name = document.getElementById('ClientName');
      if (id && !id.value) id.value = '0000001';
      if (name) name.value = name.value || 'Sample Client';
    }

    if (kind === 'currency') {
      const id = document.getElementById('CurrencyID');
      const name = document.getElementById('CurrencyName');
      if (id && !id.value) id.value = 'KES';
      if (name) name.value = name.value || 'Kenyan Shilling';
    }

    if (kind === 'branch') {
      // Branch selection should come from a real lookup; no hardcoded defaults.
      return;
    }
  }

  // Wire actions
  form.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-scr-action]');
    if (actionBtn) {
      e.preventDefault();
      handleAction(actionBtn.getAttribute('data-scr-action'));
      return;
    }

    const wfBtn = e.target.closest('[data-scr-workflow]');
    if (wfBtn) {
      e.preventDefault();
      showToast('Workflow not wired in prototype.', 'warning');
      return;
    }

    const lookupBtn = e.target.closest('[data-lookup]');
    if (lookupBtn && !lookupBtn.disabled) {
      e.preventDefault();
      handleLookup(lookupBtn.getAttribute('data-lookup'));
      return;
    }

    const browseImageBtn = e.target.closest('[data-scr-browse-image]');
    if (browseImageBtn && !browseImageBtn.disabled) {
      e.preventDefault();
      const docImage = document.getElementById('DocumentImage');
      if (docImage) docImage.value = 'N/A (prototype)';
      showToast('Browse image (placeholder).', 'info');
    }
  });

  // Populate simple dropdowns (kept light and safe)
  const mode = document.getElementById('ModeOfPayment');
  if (mode && mode.options.length <= 1) {
    ['CASH', 'TRANSFER', 'LC', 'DA', 'DP'].forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      mode.appendChild(opt);
    });
  }

  const location = document.getElementById('Location');
  if (location && location.options.length <= 1) {
    ['BRANCH', 'CUSTOMER', 'VAULT', 'ARCHIVE'].forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      location.appendChild(opt);
    });
  }

  // Start in view mode; fields non-editable until Add/Edit
  setMode('add');

  // Ensure bootstrap tabs are initialized for older browsers
  const tabTriggers = [].slice.call(document.querySelectorAll('button[data-bs-toggle="tab"]'));
  tabTriggers.forEach((triggerEl) => {
    try {
      bootstrap.Tab.getOrCreateInstance(triggerEl);
    } catch {
      // ignore
    }
  });
})();
