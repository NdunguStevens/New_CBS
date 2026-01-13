(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-ecs-window]');
    if (!root) return;
    root.classList.toggle('ecs-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-ecs-close]');
    var btnMin = document.querySelector('[data-ecs-minimize]');
    var btnRefresh = document.querySelector('[data-ecs-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);
    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-ecs-window]');
        var minimized = root && root.classList.contains('ecs-window--minimized');
        setMinimized(!minimized);
      });
    }
  }

  function wireButtons() {
    var cancel = document.querySelector('[data-ecs-cancel]');
    if (cancel) cancel.addEventListener('click', postClose);

    var view = document.querySelector('[data-ecs-view]');
    if (view) {
      view.addEventListener('click', function () {
        var edit = document.querySelector('[data-ecs-edit]');
        var approve = document.querySelector('[data-ecs-approve]');
        if (edit) edit.disabled = false;
        if (approve) approve.disabled = false;
      });
    }

    ['[data-ecs-edit]', '[data-ecs-approve]'].forEach(function (sel) {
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
