(function (global) {
  const root = document.querySelector('[data-lwrc-root]');
  if (!root) return;

  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => Array.from(root.querySelectorAll(sel));

  const addBtn = $('[data-action="add"]');
  const saveBtn = $('[data-action="save"]');
  const cancelBtn = $('[data-action="cancel"]');
  const backBtn = $('[data-action="back"]');

  const editable = [
    $('#Transaction'),
    $('#TrxAccountID'),
    $('#TrxAccountName'),
    $('#RecoveryGL'),
    $('#RecoveryGLName'),
    $('#Remarks'),
    $('#RecoveredAmountTrx'),
  ].filter(Boolean);

  const lookupButtons = $$('[data-lookup]');

  let mode = 'view'; // view | add

  function requestClose() {
    global.parent?.postMessage({ type: 'lm-subwindow-close' }, '*');
  }

  function setEnabled(enabled) {
    editable.forEach((el) => {
      if (!el) return;
      el.disabled = !enabled;
    });
    lookupButtons.forEach((btn) => {
      btn.disabled = !enabled;
    });
  }

  function clearTrxFields() {
    editable.forEach((el) => {
      if (!el) return;
      if (el.tagName === 'SELECT') el.value = '';
      else el.value = '';
    });
  }

  function setMode(next) {
    mode = next;

    if (mode === 'view') {
      setEnabled(false);
      if (addBtn) addBtn.disabled = false;
      if (saveBtn) saveBtn.disabled = true;
      if (cancelBtn) cancelBtn.disabled = false;
      return;
    }

    if (mode === 'add') {
      clearTrxFields();
      setEnabled(true);
      if (addBtn) addBtn.disabled = true;
      if (saveBtn) saveBtn.disabled = false;
      if (cancelBtn) cancelBtn.disabled = false;
      $('#Transaction')?.focus();
    }
  }

  addBtn?.addEventListener('click', () => setMode('add'));

  saveBtn?.addEventListener('click', () => {
    const payload = {
      transaction: $('#Transaction')?.value || '',
      trxAccountId: $('#TrxAccountID')?.value || '',
      recoveryGl: $('#RecoveryGL')?.value || '',
      remarks: $('#Remarks')?.value || '',
      recoveredAmount: $('#RecoveredAmountTrx')?.value || '',
    };
    console.log('[Writeoff Recovery] Save', payload);
    alert('Saved (prototype).');
    setMode('view');
  });

  cancelBtn?.addEventListener('click', () => {
    if (mode === 'view') {
      requestClose();
      return;
    }

    if (confirm('Cancel changes?')) {
      setMode('view');
    }
  });

  backBtn?.addEventListener('click', requestClose);

  lookupButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-lookup') || 'lookup';
      alert(`Lookup (${key}) is a prototype stub.`);
    });
  });

  // Seed some readonly values to match the look.
  const setIfEmpty = (id, value) => {
    const el = $(id);
    if (el && !el.value) el.value = value;
  };

  setIfEmpty('#Currency', '');
  setIfEmpty('#CurrencyName', '');
  setIfEmpty('#AccountID', '');
  setIfEmpty('#AccountName', '');
  setIfEmpty('#LoanSeries', '');
  setIfEmpty('#WriteOffBalance', '');
  setIfEmpty('#WriteOffAmount', '');
  setIfEmpty('#RecoveredAmount', '');
  setIfEmpty('#DisbursedAmount', '');
  setIfEmpty('#WriteOffDate', '');
  setIfEmpty('#LastRecoveryDate', '');

  setIfEmpty('#CreatedBy', '');
  setIfEmpty('#CreatedOn', '');
  setIfEmpty('#ModifiedBy', '');
  setIfEmpty('#ModifiedOn', '');
  setIfEmpty('#SupervisedBy', '');
  setIfEmpty('#SupervisedOn', '');

  setMode('view');
})(window);
