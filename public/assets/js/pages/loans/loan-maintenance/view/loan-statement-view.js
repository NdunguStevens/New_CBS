(function (global) {
  if (global.__LoanStatementViewLoaded) {
    console.warn("loan-statement-view.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanStatementViewLoaded = true;

  const $ = (sel, root = document) => root.querySelector(sel);

  function init() {
    const root = document;

    const viewBtn = $("[data-action='view']", root);
    const printBtn = $("[data-action='print']", root);
    const reverseBtn = $("[data-action='reverse']", root);
    const cancelBtn = $("[data-action='cancel']", root);
    const backBtn = $("[data-action='back']", root);

    const statementFor = $("#StatementFor", root);
    const fromDate = $("#FromDate", root);
    const toDate = $("#ToDate", root);
    const pickFrom = $("[data-action='pick-from']", root);
    const pickTo = $("[data-action='pick-to']", root);

    if (statementFor && !statementFor.value) statementFor.value = "current-month";

    if (fromDate && !fromDate.value) fromDate.value = "01/Aug/2025";
    if (toDate && !toDate.value) toDate.value = "29/Aug/2025";

    pickFrom?.addEventListener("click", () => {
      alert("Date picker (prototype)\n\nFrom Date: " + (fromDate?.value || ""));
    });

    pickTo?.addEventListener("click", () => {
      alert("Date picker (prototype)\n\nTo Date: " + (toDate?.value || ""));
    });

    if (viewBtn) {
      viewBtn.addEventListener("click", () => {
        const range = {
          statementFor: statementFor?.value || "",
          fromDate: fromDate?.value || "",
          toDate: toDate?.value || ""
        };
        alert(`View (prototype)\n\nStatement For: ${range.statementFor}\nFrom: ${range.fromDate}\nTo: ${range.toDate}`);
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", () => {
        try {
          global.print();
        } catch {
          alert("Print is not available in this context.");
        }
      });
    }

    if (reverseBtn) {
      reverseBtn.addEventListener("click", () => {
        alert("Reverse (prototype) not wired yet.");
      });
    }

    const closeHint = (label) => {
      alert(`${label}: this view is hosted inside Loan Maintenance. Use the parent window's Back/Close controls.`);
    };

    cancelBtn?.addEventListener("click", () => closeHint("Cancel"));
    backBtn?.addEventListener("click", () => closeHint("Back"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
