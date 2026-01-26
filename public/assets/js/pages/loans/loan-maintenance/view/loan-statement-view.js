(function (global) {
  const root = document.querySelector('[data-lmstmt-root]');
  if (!root) return;

  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => Array.from(root.querySelectorAll(sel));

  function requestClose() {
    global.parent?.postMessage({ type: 'lm-subwindow-close' }, '*');
  }


  const buttons = {
    view: $('[data-action="view"]'),
    print: $('[data-action="print"]'),
    back: $('[data-action="back"]'),
  };

  // Set default for StatementFor dropdown to 'CM' (Display 0) on load and set dates
  const statementForSelect = $('#StatementFor');
  const fromDateEl = $('#FromDate');
  const toDateEl = $('#ToDate');
  if (statementForSelect) {
    statementForSelect.value = 'CM';
    // Set From and To Date for 'Current Month' on load in DD-MM-YYYY format
    if (fromDateEl && toDateEl) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const firstDay = `01-${mm}-${yyyy}`;
      const lastDay = new Date(yyyy, today.getMonth() + 1, 0);
      const lastDayStr = `${String(lastDay.getDate()).padStart(2, '0')}-${mm}-${yyyy}`;
      // Convert to DD-MM-YYYY if needed (should already be in correct format)
      fromDateEl.value = firstDay;
      toDateEl.value = lastDayStr;
      fromDateEl.setAttribute('readonly', 'readonly');
      toDateEl.setAttribute('readonly', 'readonly');
    }
    // Optionally, trigger change event if needed
    statementForSelect.dispatchEvent(new Event('change'));
  }

  buttons.view?.addEventListener('click', loadStatement);
  buttons.print?.addEventListener('click', () => alert('Print (prototype).'));
  buttons.back?.addEventListener('click', requestClose);

  // Optional: allow ESC to close.
  global.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') requestClose();
  });

  // ========== Loan Statement Logic ===========

  // Helper to get parent field value (from parent Loan Maintenance form)
  function getParentFieldValue(id) {
    try {
      if (window.parent && window.parent.document) {
        const el = window.parent.document.getElementById(id);
        return el ? el.value?.trim?.() : '';
      }
    } catch (e) {}
    return '';
  }

  // Helper to get logged-in operator
  function getLoggedInOperator() {
    try {
      // Try to get from auth service or config
      if (window.CoreBankingConfig?.auth?.operator) {
        return window.CoreBankingConfig.auth.operator;
      }
      // Fallback: check sessionStorage or localStorage
      const authSession = sessionStorage.getItem('nimble_auth_session');
      if (authSession) {
        const auth = JSON.parse(authSession);
        return auth.operator || auth.operatorId || auth.username || '';
      }
    } catch (e) {}
    return '';
  }

  // Helper to format date as smalldatetime: YYYY-MM-DD HH:mm:ss
  function formatDateTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  // Helper to format date for date input (YYYY-MM-DD)
  function formatDateOnly(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Helper to convert date value to smalldatetime format with default times
  // From date gets 00:00:00, To date gets 23:59:59
  function dateToSmallDateTime(dateValue, isEndDate = false) {
    if (!dateValue) return '';
    // date input format: YYYY-MM-DD
    const time = isEndDate ? '23:59:59' : '00:00:00';
    return `${dateValue} ${time}`;
  }

  // Validate date format
  function isValidDate(value) {
    if (!value) return false;
    // Check if it matches date format
    const date = new Date(value);
    return !isNaN(date.getTime());
  }

  // Calculate dates based on selected statement type
  function calculateDates(statementType) {
    const today = new Date();
    const fromDateEl = $('#FromDate');
    const toDateEl = $('#ToDate');

    if (!fromDateEl || !toDateEl) return;

    let fromDate, toDate;

    if (statementType === 'CM') {
      // Current Month: first day to today
      fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
      toDate = today;
      fromDateEl.value = formatDateOnly(fromDate);
      toDateEl.value = formatDateOnly(toDate);
      fromDateEl.setAttribute('readonly', 'readonly');
      toDateEl.setAttribute('readonly', 'readonly');
    } else if (statementType === 'LM') {
      // Last Month: start of last month to today
      fromDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      toDate = today;
      fromDateEl.value = formatDateOnly(fromDate);
      toDateEl.value = formatDateOnly(toDate);
      fromDateEl.setAttribute('readonly', 'readonly');
      toDateEl.setAttribute('readonly', 'readonly');
    } else if (statementType === 'DR') {
      // Date Range: user can edit
      fromDateEl.value = '';
      toDateEl.value = '';
      fromDateEl.removeAttribute('readonly');
      toDateEl.removeAttribute('readonly');
    } else {
      // Default: clear dates
      fromDateEl.value = '';
      toDateEl.value = '';
      fromDateEl.setAttribute('readonly', 'readonly');
      toDateEl.setAttribute('readonly', 'readonly');
    }
  }

  // Listen for statement type change
  // Use the already declared statementForSelect
  statementForSelect?.addEventListener('change', (e) => {
    calculateDates(e.target.value);
  });

  // Render results in the grid
  const statusEl = root.querySelector('.lmstmt-status');

  function renderGrid(rows) {
    const tbody = root.querySelector('.lmstmt-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (!rows || !rows.length) {
      if (statusEl) {
        statusEl.textContent = 'No Details Found  [No:1011]';
        statusEl.style.display = '';
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="9" class="text-start">No records to display.</td>`;
      tbody.appendChild(tr);
      return;
    }
    if (statusEl) {
      statusEl.textContent = '';
      statusEl.style.display = 'none';
    }
    for (const row of rows) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${row.TrxDate ? row.TrxDate.split('T')[0] : ''}</td>
        <td>${row.ValueDate ? row.ValueDate.split('T')[0] : ''}</td>
        <td>${row.Particulars ?? ''}</td>
        <td class="text-end">${row.Debit ?? ''}</td>
        <td class="text-end">${row.Credit ?? ''}</td>
        <td class="text-end">${row.Closing ?? ''}</td>
        <td>${row.OperatorID ?? ''}</td>
        <td>${row.SupervisorID ?? ''}</td>
        <td>${row.TrxRowID ?? ''}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  // Fetch and display loan statement
  async function loadStatement() {
    const statementType = statementForSelect?.value?.trim?.();
    const OurBranchID = getParentFieldValue('BranchID');
    const AccountID = getParentFieldValue('AccountID');
    const fromDateValue = $('#FromDate')?.value?.trim?.();
    const toDateValue = $('#ToDate')?.value?.trim?.();
    const OperatorID = getLoggedInOperator();

    // Validate inputs
    if (!statementType) {
      alert('Please select a statement type.');
      return;
    }
    if (!OurBranchID || !AccountID) {
      alert('Branch ID and Account ID are required from the parent form.');
      return;
    }
    if (!fromDateValue || !toDateValue) {
      alert('From Date and To Date are required.');
      return;
    }

    // Convert DD-MM-YYYY to YYYY-MM-DD for validation and API
    function toISODate(str) {
      if (!str) return '';
      const parts = str.split('-');
      if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
      return str;
    }
    const fromDateISO = toISODate(fromDateValue);
    const toDateISO = toISODate(toDateValue);
    if (!isValidDate(fromDateISO)) {
      alert('Invalid From Date format. Please select a valid date.');
      return;
    }
    if (!isValidDate(toDateISO)) {
      alert('Invalid To Date format. Please select a valid date.');
      return;
    }
    // Convert date to smalldatetime format
    // From date: start of day (00:00:00), To date: end of day (23:59:59)
    const FromDate = dateToSmallDateTime(fromDateISO, false);
    const ToDate = dateToSmallDateTime(toDateISO, true);
    if (!window.LoanStatementService) {
      console.error('LoanStatementService not loaded');
      alert('Error: Service not loaded. Please refresh the page.');
      renderGrid([]);
      return;
    }

    try {
      const resp = await window.LoanStatementService.getAccountTransactions({
        OurBranchID,
        AccountID,
        FromDate,
        ToDate,
        OperatorID
      });

      // Check for errors in response
      if (resp && !resp.success) {
        const errorMsg = resp.message || resp.error || 'Failed to retrieve loan statement';
        alert(`Database Error: ${errorMsg}`);
        console.error('Database error:', resp);
        renderGrid([]);
        return;
      }

      let rows = [];
      if (resp && resp.success && Array.isArray(resp.data)) {
        rows = resp.data;
      } else if (resp && resp.success && Array.isArray(resp.Details)) {
        rows = resp.Details;
      }
      // Do not sort rows; display as received from DB
      renderGrid(rows);
    } catch (error) {
      console.error('Error loading loan statement:', error);
      alert(`Error: ${error.message || 'Failed to load loan statement. Please try again.'}`);
      renderGrid([]);
    }
  }
})(window);
