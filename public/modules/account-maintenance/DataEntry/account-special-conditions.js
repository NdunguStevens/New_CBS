(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-sc-window]');
    if (!root) return;
    root.classList.toggle('sc-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-sc-close]');
    var btnMin = document.querySelector('[data-sc-minimize]');
    var btnRefresh = document.querySelector('[data-sc-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-sc-window]');
        var minimized = root && root.classList.contains('sc-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireButtons() {
    var btnBack = document.querySelector('[data-sc-back]');
    if (btnBack) btnBack.addEventListener('click', postClose);

    var noopSelectors = ['[data-sc-edit]', '[data-sc-save]', '[data-sc-cancel]'];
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
