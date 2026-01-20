(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-ciw-window]');
    if (!root) return;
    root.classList.toggle('ciw-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-ciw-close]');
    var btnMin = document.querySelector('[data-ciw-minimize]');
    var btnRefresh = document.querySelector('[data-ciw-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-ciw-window]');
        var minimized = root && root.classList.contains('ciw-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireNoops() {
    var noopSelectors = [
      '[data-ciw-from-picker]',
      '[data-ciw-to-picker]',
      '[data-ciw-view]',
      '[data-ciw-print]',
      '[data-ciw-reverse]',
      '[data-ciw-cancel]'
    ];

    noopSelectors.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      el.addEventListener('click', function (e) {
        e.preventDefault();
      });
    });

    var back = document.querySelector('[data-ciw-back]');
    if (back) back.addEventListener('click', postClose);
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireTitleBar();
    wireNoops();
  });
})();
