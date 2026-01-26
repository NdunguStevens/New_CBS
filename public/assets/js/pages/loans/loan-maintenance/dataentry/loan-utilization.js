(function (global) {
  const root = document.querySelector('[data-lutil-root]');
  if (!root) return;

  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => Array.from(root.querySelectorAll(sel));

  const actionButtons = $$('[data-action]');
  const lookupButtons = $$('[data-lookup]');

  const fields = [
    $('#ClientID'),
    $('#AccountID'),
    $('#LoanSeries'),
    $('#CenterID'),
    $('#SLNo'),
    $('#UtilizeDate'),
    $('#VerifiedBy'),
    $('#UtilizationType'),
    $('#UtilizationAmount'),
    $('#Description'),
  ].filter(Boolean);

  const rowsBody = root.querySelector('[data-lutil-rows]');

  let mode = 'view'; // view | add | edit
  let hasRecord = false;

  function requestClose() {
    global.parent?.postMessage({ type: 'lm-subwindow-close' }, '*');
  }

  function getAction(name) {
    return root.querySelector(`[data-action="${name}"]`);
  }

  function setFieldsEnabled(enabled) {
    fields.forEach((el) => {
      // keep Branch/BranchName readonly if present (not in fields list)
      if (!el) return;
      el.disabled = !enabled;
    });
  }

  function clearForm() {
    fields.forEach((el) => {
      if (!el) return;
      if (el.tagName === 'SELECT') {
        el.value = '';
      } else {
        el.value = '';
      }
    });
  }

  function setMode(next) {
    mode = next;

    const viewBtn = getAction('view');
    const addBtn = getAction('add');
    const editBtn = getAction('edit');
    const delBtn = getAction('delete');
    const saveBtn = getAction('save');
    const cancelBtn = getAction('cancel');

    if (viewBtn) viewBtn.classList.toggle('lutil-action-btn--primary', mode === 'view');

    if (mode === 'view') {
      setFieldsEnabled(false);
      if (addBtn) addBtn.disabled = false;
      if (editBtn) editBtn.disabled = !hasRecord;
      if (delBtn) delBtn.disabled = !hasRecord;
      if (saveBtn) saveBtn.disabled = true;
      if (cancelBtn) cancelBtn.disabled = false;
      return;
    }

    if (mode === 'add') {
      clearForm();
      setFieldsEnabled(true);
      if (addBtn) addBtn.disabled = true;
      if (editBtn) editBtn.disabled = true;
      if (delBtn) delBtn.disabled = true;
      if (saveBtn) saveBtn.disabled = false;
      if (cancelBtn) cancelBtn.disabled = false;
      $('#ClientID')?.focus();
      return;
    }

    if (mode === 'edit') {
      setFieldsEnabled(true);
      if (addBtn) addBtn.disabled = true;
      if (editBtn) editBtn.disabled = true;
      if (delBtn) delBtn.disabled = true;
      if (saveBtn) saveBtn.disabled = false;
      if (cancelBtn) cancelBtn.disabled = false;
    }
  }

  function renderEmptyRow() {
    if (!rowsBody) return;
    rowsBody.innerHTML = `
      <tr>
        <td colspan="7" class="py-3 px-2 text-muted">No Records To Display</td>
      </tr>
    `;
  }

  function renderOneRow(payload) {
    if (!rowsBody) return;
    rowsBody.innerHTML = `
      <tr>
        <td>${payload.slNo || ''}</td>
        <td>${payload.utilizeDate || ''}</td>
        <td>${payload.verifiedBy || ''}</td>
        <td>${payload.officerName || ''}</td>
        <td>${payload.utilizationType || ''}</td>
        <td class="text-end">${payload.amount || ''}</td>
        <td>${payload.description || ''}</td>
      </tr>
    `;
  }

  function readPayload() {
    return {
      slNo: $('#SLNo')?.value || '',
      utilizeDate: $('#UtilizeDate')?.value || '',
      verifiedBy: $('#VerifiedBy')?.value || '',
      officerName: '',
      utilizationType: $('#UtilizationType')?.value || '',
      amount: $('#UtilizationAmount')?.value || '',
      description: $('#Description')?.value || '',
    };
  }

  actionButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');

      switch (action) {
        case 'view':
          setMode('view');
          break;
        case 'add':
          hasRecord = false;
          setMode('add');
          break;
        case 'edit':
          if (!hasRecord) return;
          setMode('edit');
          break;
        case 'delete':
          if (!hasRecord) return;
          if (!confirm('Delete selected utilization record?')) return;
          hasRecord = false;
          clearForm();
          renderEmptyRow();
          setMode('view');
          break;
        case 'save': {
          const payload = readPayload();
          console.log('[Loan Utilization] Save', payload);
          hasRecord = true;
          renderOneRow(payload);
          setMode('view');
          alert('Saved (prototype).');
          break;
        }
        case 'cancel':
          if (mode === 'view') {
            requestClose();
            return;
          }
          if (confirm('Cancel changes?')) {
            setMode('view');
          }
          break;

        // Mid-row actions (prototype stubs)
        case 'new':
        case 'alter':
        case 'remove':
        case 'update':
        case 'clear':
          alert(`${action.toUpperCase()} (prototype).`);
          break;
      }
    });
  });

  lookupButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const key = btn.getAttribute("data-lookup") || "lookup";
      
      if (global.LoanUtilizationService) {
        if (key === "branch") {
          global.LoanUtilizationService.displaySearchModal("BranchID", "DIM_BRANCH", "IsActive=1");
        } else if (key === "client") {
          global.LoanUtilizationService.displaySearchModal("ClientID", "DIM_CLIENT", "IsActive=1 AND BranchID=$BranchID$");
        } else if (key === "account") {
          global.LoanUtilizationService.displaySearchModal("AccountID", "DIM_ACCOUNT", "IsActive=1 AND ClientID=$ClientID$ AND BranchID=$BranchID$");
        }
      }
    });
  });

  // Init
  renderEmptyRow();
  setMode('view');
  if (global.LoanUtilizationService) {
    global.LoanUtilizationService.initializeLookupButtons();
  }
})(window);
