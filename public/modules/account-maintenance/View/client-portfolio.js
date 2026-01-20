(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-cp-window]');
    if (!root) return;
    root.classList.toggle('cp-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-cp-close]');
    var btnMin = document.querySelector('[data-cp-minimize]');
    var btnRefresh = document.querySelector('[data-cp-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-cp-window]');
        var minimized = root && root.classList.contains('cp-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireNoops() {
    var back = document.querySelector('[data-cp-back]');
    if (back) back.addEventListener('click', postClose);
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireTitleBar();
    wireNoops();
  });
})();
