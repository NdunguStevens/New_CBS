(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-fr-window]');
    if (!root) return;
    root.classList.toggle('fr-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-fr-close]');
    var btnMin = document.querySelector('[data-fr-minimize]');
    var btnRefresh = document.querySelector('[data-fr-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-fr-window]');
        var minimized = root && root.classList.contains('fr-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireNoops() {
    var noopSelectors = [
      '[data-fr-history]',
      '[data-fr-release]',
      '[data-fr-view]',
      '[data-fr-add]',
      '[data-fr-save]',
      '[data-fr-cancel]',
      '[data-fr-branch-lookup]',
      '[data-fr-account-lookup]',
      '[data-fr-ref-lookup]'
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
