(() => {
  if (window.__kairoFixedAssetRateDetailsLoaded) return;
  window.__kairoFixedAssetRateDetailsLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "info") {
    const toast = qs("#faRdToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function goTo(target) {
    if (target === "data-entry") {
      window.location.href = "fixed-asset-depreciation-rates.html";
      return;
    }
    if (target === "rate-details") {
      window.location.href = "fixed-asset-depreciation-rate-details.html";
    }
  }

  function setMode(nextMode) {
    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#fa-rate-details-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    qsa("button[data-always-enabled]", form).forEach((btn) => {
      btn.disabled = false;
    });
  }

  function bindLeftNav() {
    qsa("[data-fa-nav-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-fa-nav-target");
        if (!target) return;
        goTo(target);
      });
    });
  }

  function bindActions() {
    qsa("[data-rd-grid-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-rd-grid-action") || "";
        setToast(`${action.toUpperCase()} clicked.`, "info");
      });
    });

    const backBtn = qs('[data-fa-action="back"]');
    backBtn?.addEventListener("click", () => goTo("data-entry"));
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

  window.addEventListener("load", () => {
    bindLeftNav();
    bindActions();
    bindModeButtons();
    setMode(MODES.VIEW);
  });
})();
