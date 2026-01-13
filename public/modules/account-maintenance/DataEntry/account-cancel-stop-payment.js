(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-csp-window]');
    if (!root) return;
    root.classList.toggle('csp-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-csp-close]');
    var btnMin = document.querySelector('[data-csp-minimize]');
    var btnRefresh = document.querySelector('[data-csp-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-csp-window]');
        var minimized = root && root.classList.contains('csp-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireNoops() {
    var noopSelectors = [
      '[data-csp-branch-lookup]',
      '[data-csp-account-lookup]',
      '[data-csp-ref-lookup]',
      '[data-csp-view]',
      '[data-csp-add]',
      '[data-csp-edit]',
      '[data-csp-delete]',
      '[data-csp-save]',
      '[data-csp-cancel]'
    ];

    noopSelectors.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      el.addEventListener('click', function (e) {
        e.preventDefault();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireTitleBar();
    wireNoops();
  });
})();
