(() => {
  if (window.__kairoChannelsTransactionSettingsLoaded) return;
  window.__kairoChannelsTransactionSettingsLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setStatus(message) {
    const el = qs("[data-cts-status]");
    if (!el) return;
    el.textContent = message;
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#channels-transaction-settings-form");
    if (!form) return;

    const fields = qsa("input, select, textarea", form);
    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    for (const el of fields) {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        continue;
      }
      el.disabled = !isEditable;
    }

    // Grid toolbar buttons mimic legacy disabled state unless editing.
    qsa("[data-cts-grid-action]", form).forEach((btn) => {
      btn.disabled = !isEditable;
    });

    const saveBtn = qs('[data-cts-action="save"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;
        setMode(MODES[next.toUpperCase()]);
      });
    });
  }

  function bindActions() {
    const saveBtn = qs('[data-cts-action="save"]');
    const cancelBtn = qs('[data-cts-action="cancel"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) return;
      setStatus("Saved.");
      setMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setStatus("Cancelled.");
      setMode(MODES.VIEW);
    });

    qsa("[data-cts-grid-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-cts-grid-action") || "";
        setStatus(`${action.toUpperCase()} clicked.`);
      });
    });
  }

  window.addEventListener("load", () => {
    // Keep the legacy-like message visible by default.
    setStatus("Error On Page Load");
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);
  });
})();
