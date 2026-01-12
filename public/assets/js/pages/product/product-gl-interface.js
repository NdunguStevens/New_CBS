(() => {
  if (window.__kairoProductGlInterfaceLoaded) return;
  window.__kairoProductGlInterfaceLoaded = true;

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
    const toast = qs("#pgiToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#pgi-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea, button", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }

      if (el.closest(".cm-legacy-nav") || el.closest(".cm-legacy-actions")) {
        el.disabled = false;
        return;
      }

      if (el.tagName === "BUTTON") {
        el.disabled = !isEditable;
        return;
      }

      el.disabled = !isEditable;
    });

    const saveBtn = qs('[data-pgi-action="save"]');
    const cancelBtn = qs('[data-pgi-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = !isEditable;

    qsa('[data-pgi-action="alter"], [data-pgi-action="remove"], [data-pgi-action="update-row"], [data-pgi-action="clear"]', form).forEach((btn) => {
      btn.disabled = !isEditable;
    });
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

  function bindLeftNav() {
    qsa("[data-pgi-left-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-pgi-left-nav") || "";
        if (target === "product-gl-interface") return;
        const label = btn.textContent?.trim() || target;
        setToast(`${label} opened (stub).`, "info");
      });
    });
  }

  function bindActions() {
    qs('[data-pgi-action="save"]')?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }
      setToast("GL interface saved.", "success");
      setMode(MODES.VIEW);
    });

    qs('[data-pgi-action="cancel"]')?.addEventListener("click", () => {
      setToast("Cancelled.", "info");
      setMode(MODES.VIEW);
    });

    qs('[data-pgi-action="delete"]')?.addEventListener("click", () => {
      setToast("Deleted (stub).", "danger");
      setMode(MODES.VIEW);
    });

    qs('[data-pgi-action="back"]')?.addEventListener("click", () => {
      window.location.href = "product-maintenance-treasury.html";
    });

    qsa('[data-pgi-action="alter"], [data-pgi-action="remove"], [data-pgi-action="update-row"], [data-pgi-action="clear"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-pgi-action");
        if (action === "alter") setToast("Alter (stub).", "info");
        if (action === "remove") setToast("Remove (stub).", "info");
        if (action === "update-row") setToast("Update (stub).", "info");
        if (action === "clear") setToast("Cleared.", "info");
      });
    });

    qs('[data-pgi-action="search-account"]')?.addEventListener("click", () => setToast("Account search opened (stub).", "info"));
    qs('[data-pgi-action="account-tools"]')?.addEventListener("click", () => setToast("Account tools opened (stub).", "info"));
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindLeftNav();
    bindActions();
    setMode(MODES.VIEW);
  });
})();
