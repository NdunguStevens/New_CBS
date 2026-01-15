(function (global) {
  if (global.__LoanHistoryLoaded) {
    console.warn("loan-history-view.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanHistoryLoaded = true;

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

    $("[data-action='back']", root)?.addEventListener('click', requestClose);
    $("[data-action='print']", root)?.addEventListener('click', () => {
      alert('Print (prototype).');
    });

    // Disabled buttons are present for visual fidelity.
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
