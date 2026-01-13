(function () {
  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-cm-window]');
    if (!root) return;
    root.classList.toggle('cm-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-cm-close]');
    var btnMin = document.querySelector('[data-cm-minimize]');
    var btnRefresh = document.querySelector('[data-cm-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-cm-window]');
        var minimized = root && root.classList.contains('cm-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireButtons() {
    var back = document.querySelector('[data-cm-back]');
    if (back) back.addEventListener('click', postClose);

    var add = document.querySelector('[data-cm-add]');
    if (add) {
      add.addEventListener('click', function () {
        // Stub behavior: enable Save/Cancel and keep look/feel.
        var save = document.querySelector('[data-cm-save]');
        var cancel = document.querySelector('[data-cm-cancel]');
        var edit = document.querySelector('[data-cm-edit]');
        var del = document.querySelector('[data-cm-delete]');

        if (save) save.disabled = false;
        if (cancel) cancel.disabled = false;
        if (edit) edit.disabled = true;
        if (del) del.disabled = true;
      });
    }

    ['[data-cm-edit]', '[data-cm-delete]', '[data-cm-save]', '[data-cm-cancel]'].forEach(function (sel) {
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
