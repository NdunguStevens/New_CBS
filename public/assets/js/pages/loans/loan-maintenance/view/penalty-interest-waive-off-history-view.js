(function (global) {
  if (global.__PenIntWaiveOffHistoryLoaded) {
    console.warn("penalty-interest-waive-off-history-view.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__PenIntWaiveOffHistoryLoaded = true;

  const $ = (sel, root = document) => root.querySelector(sel);

  function requestClose() {
    try {
      global.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
    } catch {
      // ignore
    }
  }

  function init() {
    const root = document;

    const fromDate = $("#FromDate", root);
    const toDate = $("#ToDate", root);

    $("[data-action='pick-from']", root)?.addEventListener("click", () => {
      alert("Date picker (prototype)\n\nFrom Date: " + (fromDate?.value || ""));
    });

    $("[data-action='pick-to']", root)?.addEventListener("click", () => {
      alert("Date picker (prototype)\n\nTo Date: " + (toDate?.value || ""));
    });

    $("[data-action='view']", root)?.addEventListener("click", () => {
      alert(`View (prototype)\n\nFrom: ${fromDate?.value || ""}\nTo: ${toDate?.value || ""}`);
    });

    $("[data-action='cancel']", root)?.addEventListener("click", requestClose);
    $("[data-action='back']", root)?.addEventListener("click", requestClose);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
