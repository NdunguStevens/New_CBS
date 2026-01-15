(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-acr-window]');
    if (!root) return;
    root.classList.toggle('acr-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    // Keep behavior consistent with other DataEntry forms: visual-only.
    // If needed later, we can wire this to reload lookup data.
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-acr-close]');
    var btnMin = document.querySelector('[data-acr-minimize]');
    var btnRefresh = document.querySelector('[data-acr-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-acr-window]');
        var minimized = root && root.classList.contains('acr-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireLookup() {
    var btn = document.querySelector('[data-acr-lookup]');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var input = document.querySelector('[data-acr-charge-id]');
      if (input) input.focus();
    });
  }

  function wireNoopButtons() {
    var selectors = [
      '[data-acr-new]',
      '[data-acr-alter]',
      '[data-acr-remove]',
      '[data-acr-update]',
      '[data-acr-clear]',
      '[data-acr-view]',
      '[data-acr-add]',
      '[data-acr-edit]',
      '[data-acr-delete]',
      '[data-acr-save]',
      '[data-acr-cancel]'
    ];

    selectors.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      el.addEventListener('click', function (e) {
        e.preventDefault();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireTitleBar();
    wireLookup();
    wireNoopButtons();
  });
})();
