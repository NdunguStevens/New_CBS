(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-sp-window]');
    if (!root) return;
    root.classList.toggle('sp-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-sp-close]');
    var btnMin = document.querySelector('[data-sp-minimize]');
    var btnRefresh = document.querySelector('[data-sp-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-sp-window]');
        var minimized = root && root.classList.contains('sp-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireNoops() {
    var noopSelectors = [
      '[data-sp-sig-tool-1]',
      '[data-sp-sig-tool-2]',
      '[data-sp-photo-tool-1]',
      '[data-sp-photo-tool-2]',
      '[data-sp-print]',
      '[data-sp-joint-limit]',
      '[data-sp-signature]',
      '[data-sp-photo]',
      '[data-sp-both]'
    ];

    noopSelectors.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      el.addEventListener('click', function (e) {
        e.preventDefault();
      });
    });

    var back = document.querySelector('[data-sp-back]');
    if (back) back.addEventListener('click', postClose);
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireTitleBar();
    wireNoops();
  });
})();
