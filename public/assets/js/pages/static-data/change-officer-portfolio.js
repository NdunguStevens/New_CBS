(() => {
  if (window.__kairoChangeOfficerPortfolioLoaded) return;
  window.__kairoChangeOfficerPortfolioLoaded = true;

  const MODES = {
    VIEW: "View",
    CHANGE: "Change",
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

    const form = qs("#change-officer-portfolio-form");
    if (!form) return;

    const isEditable = nextMode === MODES.CHANGE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      if (el.disabled && el.getAttribute("name") && el.getAttribute("aria-label")) {
        // allow read-only name fields to stay disabled
        return;
      }
      if (el.id && /Name$/.test(el.id)) {
        // keep lookup name columns read-only
        el.disabled = true;
        return;
      }
      el.disabled = !isEditable;
    });

    qsa("[data-always-enabled]", form).forEach((el) => {
      el.disabled = false;
    });

    const saveBtn = qs('[data-cop-action="save"]');
    const cancelBtn = qs('[data-cop-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = !isEditable;
  }

  function bindModeButtons() {
    qsa("[data-cop-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-cop-mode");
        if (!next || !MODES[next.toUpperCase()]) return;
        setMode(MODES[next.toUpperCase()]);
      });
    });
  }

  function bindActions() {
    const saveBtn = qs('[data-cop-action="save"]');
    const cancelBtn = qs('[data-cop-action="cancel"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode !== MODES.CHANGE) return;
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
