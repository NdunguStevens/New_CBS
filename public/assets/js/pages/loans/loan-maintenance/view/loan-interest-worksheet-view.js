(function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  // Accepts YYYY-MM-DD, YYYY/MM/DD, or DD/Mon/YYYY
  let text = String(dateStr);
  // Try YYYY-MM-DD or YYYY/MM/DD
  let match = text.match(/^(\d{4})[-\/](\d{2})[-\/](\d{2})$/);
  if (match) return `${match[3]}-${match[2]}-${match[1]}`;
  // Try DD/Mon/YYYY (already readable)
  match = text.match(/^(\d{2})\/(\w{3})\/(\d{4})$/);
  if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  // Already DD-MM-YYYY or invalid, return as is
  return text;
})
(function (global) {
  if (global.__LoanInterestWorksheetViewLoaded) {
    console.warn("loan-interest-worksheet-view.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanInterestWorksheetViewLoaded = true;

  const $ = (sel, root = document) => root.querySelector(sel);

  function requestClose() {
    try {
      global.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
    } catch {
      // ignore
    }
  }

  function init() {
    const viewBtn = $("[data-action='view']");
    const printBtn = $("[data-action='print']");
    const reverseBtn = $("[data-action='reverse']");
    const cancelBtn = $("[data-action='cancel']");
    const backBtn = $("[data-action='back']");

    const fromDate = $("#LIWFromDate");
    const toDate = $("#LIWToDate");

    $("[data-action='pick-from']")?.addEventListener("click", () => {
      alert("Pick From Date (prototype). Enter date as DD/Mon/YYYY.");
      fromDate?.focus();
    });

    $("[data-action='pick-to']")?.addEventListener("click", () => {
      alert("Pick To Date (prototype). Enter date as DD/Mon/YYYY.");
      toDate?.focus();
    });

    viewBtn?.addEventListener("click", () => {
      // Example: fetch worksheet data and render rows (pseudo)
      const worksheetRows = global.LoanInterestWorksheetRows || [];
      const tbody = document.querySelector(".lm-liw-grid tbody");
      if (!tbody) return;
      if (!worksheetRows.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="lm-stmt-empty">No records to display.</td></tr>';
        return;
      }
      tbody.innerHTML = worksheetRows.map(row => `
        <tr>
          <td>${row.MainRepaymentAccountID ?? ''}</td>
          <td>${formatDateDDMMYYYY(row.DisbursedDate) ?? ''}</td>
          <td>${row.Balance ?? ''}</td>
          <td>${row.PrincipalBalance ?? ''}</td>
          <td>${row.Interest ?? ''}</td>
          <td>${row.LoanAmountDue ?? ''}</td>
          <td>${row.PenaltyAccrued ?? ''}</td>
          <td>${row.Cumulative ?? ''}</td>
        </tr>
      `).join('');
    });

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
