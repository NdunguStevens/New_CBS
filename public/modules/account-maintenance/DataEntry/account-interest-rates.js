(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-ir-window]');
    if (!root) return;
    root.classList.toggle('ir-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-ir-close]');
    var btnMin = document.querySelector('[data-ir-minimize]');
    var btnRefresh = document.querySelector('[data-ir-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-ir-window]');
        var minimized = root && root.classList.contains('ir-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireButtons() {
    var btnBack = document.querySelector('[data-ir-back]');
    if (btnBack) btnBack.addEventListener('click', postClose);

    var noopSelectors = [
      '[data-ir-view]',
      '[data-ir-add]',
      '[data-ir-edit]',
      '[data-ir-delete]',
      '[data-ir-save]',
      '[data-ir-cancel]',
      '[data-ir-prev]',
      '[data-ir-next]',
      '[data-ir-effective-lookup]'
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
    wireButtons();
  });
})();
