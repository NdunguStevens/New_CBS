(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-rd-window]');
    if (!root) return;
    root.classList.toggle('rd-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-rd-close]');
    var btnMin = document.querySelector('[data-rd-minimize]');
    var btnRefresh = document.querySelector('[data-rd-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-rd-window]');
        var minimized = root && root.classList.contains('rd-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireNoops() {
    var noopSelectors = [
      '[data-rd-branch-lookup]',
      '[data-rd-account-lookup]',
      '[data-rd-reminder-lookup]',
      '[data-rd-view]',
      '[data-rd-add]',
      '[data-rd-edit]',
      '[data-rd-delete]',
      '[data-rd-save]',
      '[data-rd-cancel]'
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
