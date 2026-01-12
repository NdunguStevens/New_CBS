(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-acl-window]');
    if (!root) return;
    root.classList.toggle('acl-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-acl-close]');
    var btnMin = document.querySelector('[data-acl-minimize]');
    var btnRefresh = document.querySelector('[data-acl-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-acl-window]');
        var minimized = root && root.classList.contains('acl-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireButtons() {
    var btnBack = document.querySelector('[data-acl-back]');
    if (btnBack) btnBack.addEventListener('click', postClose);

    var noopSelectors = [
      '[data-acl-add]',
      '[data-acl-edit]',
      '[data-acl-save]',
      '[data-acl-delete]',
      '[data-acl-cancel]'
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
