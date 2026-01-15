(() => {
  if (window.__kairoBinMaintenanceLoaded) return;
  window.__kairoBinMaintenanceLoaded = true;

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

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#bin-maintenance-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    // Keep search buttons enabled in all modes.
    qsa("[data-always-enabled]", form).forEach((el) => {
      el.disabled = false;
    });

    const saveBtn = qs('[data-bm-action="save"]');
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
    const saveBtn = qs('[data-bm-action="save"]');
    const cancelBtn = qs('[data-bm-action="cancel"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) return;
      setMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setMode(MODES.VIEW);
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);
  });
})();
