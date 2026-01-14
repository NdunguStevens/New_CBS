(() => {
  if (window.__kairoFixedAssetTypeLoaded) return;
  window.__kairoFixedAssetTypeLoaded = true;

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

  function setToast(message, variant = "info") {
    const toast = qs("#fatToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function setMode(nextMode, { source } = {}) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#fa-type-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    const saveBtn = qs('[data-fa-type-action="save"]');
    const cancelBtn = qs('[data-fa-type-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = !isEditable;
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;
        setMode(MODES[next.toUpperCase()], { source: "buttons" });
      });
    });
  }

  function bindLeftNav() {
    qsa("[data-fa-type-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-fa-type-nav") || "";
        const label = btn.textContent?.trim() || target;
        if (target === "gl-interface") {
          window.location.href = "fixed-asset-gl-interface.html";
          return;
        }
        if (target === "accounting-rule") {
          window.location.href = "fixed-asset-accounting-rule.html";
          return;
        }
        if (target === "asset-rate-history") {
          window.location.href = "fixed-asset-asset-rate-history.html";
          return;
        }
        setToast(`${label} opened (stub).`, "info");
      });
    });
  }

  function bindActions() {
    const saveBtn = qs('[data-fa-type-action="save"]');
    const cancelBtn = qs('[data-fa-type-action="cancel"]');
    const deleteBtn = qs('[data-fa-type-action="delete"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }
      setToast("Fixed Asset Type saved.", "success");
      setMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setToast("Cancelled.", "info");
      setMode(MODES.VIEW);
    });

    deleteBtn?.addEventListener("click", () => {
      setToast("Deleted (stub).", "danger");
      setMode(MODES.VIEW);
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindLeftNav();
    bindActions();
    setMode(MODES.VIEW);
  });
})();
