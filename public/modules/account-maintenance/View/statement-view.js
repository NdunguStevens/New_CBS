(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-sv-window]');
    if (!root) return;
    root.classList.toggle('sv-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-sv-close]');
    var btnMin = document.querySelector('[data-sv-minimize]');
    var btnRefresh = document.querySelector('[data-sv-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-sv-window]');
        var minimized = root && root.classList.contains('sv-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireNoops() {
    var noopSelectors = [
      '[data-sv-from-picker]',
      '[data-sv-to-picker]',
      '[data-sv-view]',
      '[data-sv-print]',
      '[data-sv-reverse]',
      '[data-sv-cancel]'
    ];

    noopSelectors.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      el.addEventListener('click', function (e) {
        e.preventDefault();
      });
    });

    var back = document.querySelector('[data-sv-back]');
    if (back) back.addEventListener('click', postClose);
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireTitleBar();
    wireNoops();
  });
})();
