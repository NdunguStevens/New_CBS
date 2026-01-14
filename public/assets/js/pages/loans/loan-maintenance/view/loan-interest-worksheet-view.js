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
      const range = {
        fromDate: fromDate?.value || "",
        toDate: toDate?.value || ""
      };
      alert(`View (prototype)\n\nFrom: ${range.fromDate}\nTo: ${range.toDate}`);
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
