(function () {
  const rowsHost = document.querySelector('[data-llex-rows]');
  const emptyState = document.querySelector('[data-llex-empty]');
  const errorBox = document.querySelector('[data-llex-error]');

  const state = {
    rows: [],
    selectedIndex: -1,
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

  function clearTxnFields() {
    setValue('ContraBranchID', '');
    setValue('ContraBranchName', '');
    setValue('ContraAccountID', '');
    setValue('ContraAccountName', '');
    setValue('FixedAmount', '0.00');
    setValue('LocalAmount', '0.00');
    setValue('ForexGainLoss', '0.00');
    setValue('ExchangeRate', '1.0000');
    setValue('ReferenceNo', '');
    setValue('Narration', '');
    setValue('Till', '');
    state.selectedIndex = -1;
    render();
  }

  function readTxnRowFromForm() {
    return {
      contraBranchId: getValue('ContraBranchID'),
      trxType: getValue('TransactionType') || 'Legal Expense',
      accountType: getValue('AccountType'),
      contraAccountId: getValue('ContraAccountID'),
      amount: getValue('FixedAmount'),
      localAmount: getValue('LocalAmount'),
      exchangeRate: getValue('ExchangeRate'),
      referenceNo: getValue('ReferenceNo'),
      trxDescription: getValue('Narration'),
    };
  }

  function applyTxnRowToForm(row) {
    setValue('ContraBranchID', row.contraBranchId || '');
    setValue('ContraAccountID', row.contraAccountId || '');
    setValue('FixedAmount', row.amount || '0.00');
    setValue('LocalAmount', row.localAmount || '0.00');
    setValue('ExchangeRate', row.exchangeRate || '1.0000');
    setValue('ReferenceNo', row.referenceNo || '');
    setValue('Narration', row.trxDescription || '');
  }

  function calcUnposted() {
    let total = 0;
    for (const r of state.rows) {
      const n = Number(String(r.amount || '').replace(/,/g, ''));
      if (!Number.isNaN(n)) total += n;
    }
    return total;
  }

  function showError(show) {
    if (!errorBox) return;
    if (show) errorBox.removeAttribute('hidden');
    else errorBox.setAttribute('hidden', '');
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
          <td>${escapeHtml(row.contraBranchId)}</td>
          <td>${escapeHtml(row.trxType)}</td>
          <td>${escapeHtml(row.accountType)}</td>
          <td>${escapeHtml(row.contraAccountId)}</td>
          <td class="text-end">${escapeHtml(row.amount)}</td>
          <td class="text-end">${escapeHtml(row.localAmount)}</td>
          <td class="text-end">${escapeHtml(row.exchangeRate)}</td>
          <td>${escapeHtml(row.referenceNo)}</td>
          <td>${escapeHtml(row.trxDescription)}</td>
        `;

        tr.addEventListener('click', () => {
          state.selectedIndex = index;
          applyTxnRowToForm(row);
          render();
        });

        rowsHost.appendChild(tr);
      });
    }

    const total = calcUnposted();
    setValue('UnpostedAmount', total.toFixed(2));
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function onMidAction(action) {
    showError(false);

    switch (action) {
      case 'new': {
        const row = readTxnRowFromForm();
        state.rows.push(row);
        state.selectedIndex = state.rows.length - 1;
        render();
        break;
      }
      case 'alter': {
        if (state.selectedIndex < 0) return;
        // Form is already populated; allow edits then Update.
        break;
      }
      case 'update': {
        if (state.selectedIndex < 0) return;
        state.rows[state.selectedIndex] = readTxnRowFromForm();
        render();
        break;
      }
      case 'remove': {
        if (state.selectedIndex < 0) return;
        state.rows.splice(state.selectedIndex, 1);
        state.selectedIndex = -1;
        render();
        break;
      }
      case 'clear': {
        clearTxnFields();
        break;
      }
      default:
        break;
    }
  }

  function onSideAction(action) {
    showError(false);

    switch (action) {
      case 'proceed':
        alert('Proceed (prototype)');
        break;
      case 'denomination':
        alert('Denomination (prototype)');
        break;
      case 'add':
        onMidAction('new');
        break;
      case 'save':
        console.log('[Legal Expense] Save', { rows: state.rows });
        // Show the legacy-style error text for realism if nothing looks valid.
        if (!state.rows.length) showError(true);
        break;
      case 'cancel':
      case 'back':
        closeSubwindow();
        break;
      default:
        break;
    }
  }

  function init() {
    if (isEmbedded()) document.body.classList.add('llex-embedded');

    document.querySelectorAll('[data-action]')?.forEach((btn) => {
      const action = btn.getAttribute('data-action');
      if (!action) return;

      const isMid = btn.classList.contains('llex-mid-btn');
      btn.addEventListener('click', () => {
        if (isMid) onMidAction(action);
        else onSideAction(action);
      });
    });

    // Initialize service
    if (typeof LegalExpenseService !== "undefined") {
      const service = new LegalExpenseService();

      // Track dynamic values
      const branchIDField = document.getElementById("BranchID");
      const clientIDField = document.getElementById("ClientID");
      const contraBranchIDField = document.getElementById("ContraBranchID");

      if (branchIDField) {
        service.setDynamicValue("BranchID", branchIDField.value);
        branchIDField.addEventListener("change", () => {
          service.setDynamicValue("BranchID", branchIDField.value);
        });
      }

      if (clientIDField) {
        clientIDField.addEventListener("change", () => {
          service.setDynamicValue("ClientID", clientIDField.value);
        });
      }

      if (contraBranchIDField) {
        contraBranchIDField.addEventListener("change", () => {
          service.setDynamicValue("ContraBranchID", contraBranchIDField.value);
        });
      }

      // Initialize lookup buttons
      service.initializeLookupButtons();
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
