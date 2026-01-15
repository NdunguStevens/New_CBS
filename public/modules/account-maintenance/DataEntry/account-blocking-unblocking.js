(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-abu-window]');
    if (!root) return;
    root.classList.toggle('abu-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-abu-close]');
    var btnMin = document.querySelector('[data-abu-minimize]');
    var btnRefresh = document.querySelector('[data-abu-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-abu-window]');
        var minimized = root && root.classList.contains('abu-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireActionButtons() {
    var btnBack = document.querySelector('[data-abu-back]');
    if (btnBack) btnBack.addEventListener('click', postClose);

    var noopSelectors = [
      '[data-abu-history]',
      '[data-abu-edit]',
      '[data-abu-save]',
      '[data-abu-cancel]'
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
    wireActionButtons();
  });
})();
