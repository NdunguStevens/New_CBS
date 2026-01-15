(function () {
  const rowsHost = document.querySelector('[data-llrm-rows]');
  const emptyState = document.querySelector('[data-llrm-empty]');

  const btnAdd = document.querySelector('[data-action="add"]');
  const btnEdit = document.querySelector('[data-action="edit"]');
  const btnSave = document.querySelector('[data-action="save"]');
  const btnDelete = document.querySelector('[data-action="delete"]');
  const btnCancel = document.querySelector('[data-action="cancel"]');

  const formFields = Array.from(
    document.querySelectorAll(
      '#LegalReviewDate,#LegalRemarks,#CourtName,#CourtFileNumber'
    )
  );

  const state = {
    rows: [],
    selectedIndex: -1,
    mode: 'view', // view | editing
    nextRemarkNo: 1,
  };

  function isEmbedded() {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }

  function closeSubwindow() {
    if (!isEmbedded()) return;
    window.parent.postMessage({ type: 'lm-subwindow-close' }, '*');
  }

  function getValue(id) {
    const el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }

  function setValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value;
  }

  function getDateLabel() {
    const raw = getValue('LegalReviewDate');
    if (!raw) return '';
    if (raw === 'today') return new Date().toLocaleDateString();
    if (raw === 'yesterday') {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      return d.toLocaleDateString();
    }
    return raw;
  }

  function readForm() {
    return {
      remarkNo: null,
      remarkDate: getDateLabel(),
      remarks: getValue('LegalRemarks'),
      courtName: getValue('CourtName'),
      courtFileNumber: getValue('CourtFileNumber'),
    };
  }

  function applyRowToForm(row) {
    setValue('LegalRemarks', row.remarks || '');
    setValue('CourtName', row.courtName || '');
    setValue('CourtFileNumber', row.courtFileNumber || '');
  }

  function setFieldsEnabled(enabled) {
    formFields.forEach((el) => {
      if (!el) return;
      el.disabled = !enabled;
    });
  }

  function setMode(nextMode) {
    state.mode = nextMode;
    const hasSelection = state.selectedIndex >= 0;

    if (btnEdit) btnEdit.disabled = !hasSelection;
    if (btnDelete) btnDelete.disabled = !hasSelection;

    if (btnSave) btnSave.disabled = nextMode !== 'editing';

    setFieldsEnabled(nextMode === 'editing');
  }

  function clearForm() {
    setValue('LegalRemarks', '');
    setValue('CourtName', '');
    setValue('CourtFileNumber', '');
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function render() {
    if (!rowsHost) return;

    rowsHost.innerHTML = '';

    if (!state.rows.length) {
      if (emptyState) emptyState.style.display = '';
    } else {
      if (emptyState) emptyState.style.display = 'none';

      state.rows.forEach((row, index) => {
        const tr = document.createElement('tr');
        if (index === state.selectedIndex) tr.classList.add('is-selected');

        tr.innerHTML = `
          <td>${escapeHtml(row.remarkNo)}</td>
          <td>${escapeHtml(row.remarkDate)}</td>
          <td>${escapeHtml(row.remarks)}</td>
          <td>${escapeHtml(row.courtName)}</td>
          <td>${escapeHtml(row.courtFileNumber)}</td>
        `;

        tr.addEventListener('click', () => {
          state.selectedIndex = index;
          applyRowToForm(row);
          setMode('view');
          render();
        });

        rowsHost.appendChild(tr);
      });
    }

    setMode(state.mode);
  }

  function onAdd() {
    clearForm();
    state.selectedIndex = -1;
    setMode('editing');
    document.getElementById('LegalRemarks')?.focus();
    render();
  }

  function onEdit() {
    if (state.selectedIndex < 0) return;
    setMode('editing');
    render();
  }

  function onSave() {
    if (state.mode !== 'editing') return;

    const row = readForm();
    if (state.selectedIndex >= 0) {
      row.remarkNo = state.rows[state.selectedIndex].remarkNo;
      state.rows[state.selectedIndex] = row;
    } else {
      row.remarkNo = state.nextRemarkNo++;
      state.rows.unshift(row);
      state.selectedIndex = 0;
    }

    // Seed BTS fields in a lightweight way.
    const now = new Date().toLocaleString();
    setValue('CreatedBy', getValue('CreatedBy') || 'System');
    setValue('CreatedOn', getValue('CreatedOn') || now);
    setValue('ModifiedBy', 'System');
    setValue('ModifiedOn', now);

    setMode('view');
    render();
  }

  function onDelete() {
    if (state.selectedIndex < 0) return;
    state.rows.splice(state.selectedIndex, 1);
    state.selectedIndex = -1;
    clearForm();
    setMode('view');
    render();
  }

  function init() {
    if (isEmbedded()) document.body.classList.add('llrm-embedded');

    if (btnAdd) btnAdd.addEventListener('click', onAdd);
    if (btnEdit) btnEdit.addEventListener('click', onEdit);
    if (btnSave) btnSave.addEventListener('click', onSave);
    if (btnDelete) btnDelete.addEventListener('click', onDelete);
    if (btnCancel) btnCancel.addEventListener('click', closeSubwindow);

    setMode('view');
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
