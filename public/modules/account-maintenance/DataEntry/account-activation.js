(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-aa-window]');
    if (!root) return;
    root.classList.toggle('aa-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-aa-close]');
    var btnMin = document.querySelector('[data-aa-minimize]');
    var btnRefresh = document.querySelector('[data-aa-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-aa-window]');
        var minimized = root && root.classList.contains('aa-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireNoops() {
    var noopSelectors = [
      '[data-aa-branch-lookup]',
      '[data-aa-account-lookup]',
      '[data-aa-view]',
      '[data-aa-edit]',
      '[data-aa-save]',
      '[data-aa-cancel]'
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
