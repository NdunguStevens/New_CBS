(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-cb-window]');
    if (!root) return;
    root.classList.toggle('cb-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-cb-close]');
    var btnMin = document.querySelector('[data-cb-minimize]');
    var btnRefresh = document.querySelector('[data-cb-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-cb-window]');
        var minimized = root && root.classList.contains('cb-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireTabs() {
    var tabButtons = document.querySelectorAll('[data-cb-tab]');
    if (!tabButtons.length) return;

    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        tabButtons.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
      });
    });
  }

  function wireNoops() {
    var noopSelectors = [
      '[data-cb-branch-lookup]',
      '[data-cb-account-lookup]',
      '[data-cb-approve]',
      '[data-cb-dispatch]',
      '[data-cb-view]',
      '[data-cb-add]',
      '[data-cb-edit]',
      '[data-cb-delete]',
      '[data-cb-save]',
      '[data-cb-cancel]'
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
    wireTabs();
    wireNoops();
  });
})();
