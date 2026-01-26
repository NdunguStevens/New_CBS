
// Helper: Format date as DD-MM-YYYY
function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  let text = String(dateStr);
  let match = text.match(/^(\d{4})[-\/](\d{2})[-\/](\d{2})$/);
  if (match) return `${match[3]}-${match[2]}-${match[1]}`;
  match = text.match(/^(\d{2})\/(\w{3})\/(\d{4})$/);
  if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  return text;
}

(function (global) {
  if (global.__LoanInterestWorksheetViewLoaded) {
    console.warn("loan-interest-worksheet-view.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanInterestWorksheetViewLoaded = true;


  const $ = (sel, root = document) => root.querySelector(sel);

  // Set default for StatementFor dropdown to 'CM' (Display 0) on load and set dates
  const statementForSelect = $("#StatementFor");
  const fromDateEl = $("#LIWFromDate");
  const toDateEl = $("#LIWToDate");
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
      fromDateEl.value = firstDay;
      toDateEl.value = lastDayStr;
      fromDateEl.setAttribute('readonly', 'readonly');
      toDateEl.setAttribute('readonly', 'readonly');
    }
    // Optionally, trigger change event if needed
    statementForSelect.dispatchEvent(new Event('change'));
  }

  function requestClose() {
    try {
      global.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
    } catch {}
  }

  // Helpers to get parent field values
  function getParentFieldValue(id) {
    try {
      if (window.parent && window.parent.document) {
        const el = window.parent.document.getElementById(id);
        return el ? el.value?.trim?.() : '';
      }
    } catch {}
    return '';
  }

  function renderGrid(rows) {
    const tbody = document.querySelector(".lm-liw-grid tbody");
    const statusEl = null; // No dedicated status element in this view
    if (!tbody) return;
    tbody.innerHTML = '';
    if (!rows || !rows.length) {
      // Show both grid message and status if needed
      tbody.innerHTML = '<tr><td colspan="8" class="lm-stmt-empty">No records to display.</td></tr>';
      // Optionally show a status message somewhere: 'No Details Found  [No:1011]'
      return;
    }
    for (const row of rows) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${row.MainRepaymentAccountID ?? ''}</td>
        <td>${formatDateDDMMYYYY(row.DisbursedDate) ?? ''}</td>
        <td>${row.Balance ?? ''}</td>
        <td>${row.PrincipalBalance ?? ''}</td>
        <td>${row.Interest ?? ''}</td>
        <td>${row.LoanAmountDue ?? ''}</td>
        <td>${row.PenaltyAccrued ?? ''}</td>
        <td>${row.Cumulative ?? ''}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  // Helper to format date for date input (YYYY-MM-DD)
  function formatDateOnly(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Helper to convert date value to smalldatetime format with default times
  function dateToSmallDateTime(dateValue, isEndDate = false) {
    if (!dateValue) return '';
    const time = isEndDate ? '23:59:59' : '00:00:00';
    return `${dateValue} ${time}`;
  }

  // Validate date format
  function isValidDate(value) {
    if (!value) return false;
    const date = new Date(value);
    return !isNaN(date.getTime());
  }

  // Calculate dates based on selected statement type
  function calculateDates(statementType) {
    const today = new Date();
    const fromDateEl = $("#LIWFromDate");
    const toDateEl = $("#LIWToDate");
    if (!fromDateEl || !toDateEl) return;
    let fromDate, toDate;
    if (statementType === 'CM') {
      fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
      toDate = today;
      fromDateEl.value = formatDateOnly(fromDate);
      toDateEl.value = formatDateOnly(toDate);
      fromDateEl.setAttribute('readonly', 'readonly');
      toDateEl.setAttribute('readonly', 'readonly');
    } else if (statementType === 'LM') {
      fromDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      toDate = today;
      fromDateEl.value = formatDateOnly(fromDate);
      toDateEl.value = formatDateOnly(toDate);
      fromDateEl.setAttribute('readonly', 'readonly');
      toDateEl.setAttribute('readonly', 'readonly');
    } else if (statementType === 'DR') {
      fromDateEl.value = '';
      toDateEl.value = '';
      fromDateEl.removeAttribute('readonly');
      toDateEl.removeAttribute('readonly');
    } else {
      fromDateEl.value = '';
      toDateEl.value = '';
      fromDateEl.setAttribute('readonly', 'readonly');
      toDateEl.setAttribute('readonly', 'readonly');
    }
  }

  async function loadWorksheet() {
    const statementType = $("#StatementFor")?.value?.trim?.();
    const fromDateValue = $("#LIWFromDate")?.value?.trim?.();
    const toDateValue = $("#LIWToDate")?.value?.trim?.();
    const OurBranchID = getParentFieldValue('BranchID');
    const AccountID = getParentFieldValue('AccountID');
    const LoanSeries = getParentFieldValue('LoanSeries');

    if (!statementType) {
      alert('Please select a statement type.');
      renderGrid([]);
      return;
    }
    if (!OurBranchID || !AccountID) {
      alert('Branch ID and Account ID are required from the parent form.');
      renderGrid([]);
      return;
    }
    if (!fromDateValue || !toDateValue) {
      alert('From Date and To Date are required.');
      renderGrid([]);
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
      renderGrid([]);
      return;
    }
    if (!isValidDate(toDateISO)) {
      alert('Invalid To Date format. Please select a valid date.');
      renderGrid([]);
      return;
    }
    const FromDate = dateToSmallDateTime(fromDateISO, false);
    const ToDate = dateToSmallDateTime(toDateISO, true);
    if (!window.LoanInterestWorksheetService) {
      alert('Error: Service not loaded. Please refresh the page.');
      renderGrid([]);
      return;
    }
    try {
      const rows = await window.LoanInterestWorksheetService.getWorksheet({
        FromDate,
        ToDate,
        OurBranchID,
        AccountID,
        LoanSeries
      });
      renderGrid(rows);
      if (!rows.length) {
        // Optionally show a status message somewhere: 'No Details Found  [No:1011]'
      }
    } catch (error) {
      alert(`Error: ${error.message || 'Failed to load worksheet. Please try again.'}`);
      renderGrid([]);
    }
  }

  function init() {
    const viewBtn = $("[data-action='view']");
    const printBtn = $("[data-action='print']");
    const reverseBtn = $("[data-action='reverse']");
    const cancelBtn = $("[data-action='cancel']");
    const backBtn = $("[data-action='back']");
    const statementForSelect = $("#StatementFor");
    statementForSelect?.addEventListener('change', (e) => {
      calculateDates(e.target.value);
    });
    viewBtn?.addEventListener("click", loadWorksheet);
    printBtn?.addEventListener("click", () => {
      try {
        global.print();
      } catch {
        alert("Print is not available in this context.");
      }
    });
    reverseBtn?.addEventListener("click", () => {
      alert("Reverse (prototype) not wired yet.");
    });
    cancelBtn?.addEventListener("click", () => requestClose());
    backBtn?.addEventListener("click", () => requestClose());
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
