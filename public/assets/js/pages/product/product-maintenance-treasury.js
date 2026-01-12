(() => {
  if (window.__kairoProductMaintenanceTreasuryLoaded) return;
  window.__kairoProductMaintenanceTreasuryLoaded = true;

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
    const toast = qs("#pmtToast");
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

    const form = qs("#pmt-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea, button", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }

      // Keep left nav + action buttons enabled
      if (el.closest(".cm-legacy-nav") || el.closest(".cm-legacy-actions") || el.closest(".pmt-nav-actions")) {
        el.disabled = false;
        return;
      }

      if (el.tagName === "BUTTON") {
        // Buttons inside field groups should follow editability
        el.disabled = !isEditable;
        return;
      }

      el.disabled = !isEditable;
    });

    const saveBtn = qs('[data-pmt-action="save"]');
    const cancelBtn = qs('[data-pmt-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = !isEditable;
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
    qsa("[data-pmt-left-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-pmt-left-nav") || "";
        const label = btn.textContent?.trim() || target;
        if (target === "product-gl-interface") {
          window.location.href = "product-gl-interface.html";
          return;
        }

        setToast(`${label} opened (stub).`, "info");
      });
    });
  }

  function bindActions() {
    const saveBtn = qs('[data-pmt-action="save"]');
    const cancelBtn = qs('[data-pmt-action="cancel"]');
    const deleteBtn = qs('[data-pmt-action="delete"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }
      setToast("Treasury product saved.", "success");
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

    qsa('[data-pmt-action="search-product"], [data-pmt-action="search-currency"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-pmt-action");
        if (action === "search-product") setToast("Product search opened (stub).", "info");
        if (action === "search-currency") setToast("Currency lookup opened (stub).", "info");
      });
    });

    qsa('[data-pmt-nav-action]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-pmt-nav-action");
        setToast(action === "back" ? "Back (stub)." : "Forward (stub).", "info");
      });
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindLeftNav();
    bindActions();
    setMode(MODES.VIEW);
  });
})();
