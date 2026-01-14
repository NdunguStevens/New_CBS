(() => {
  if (window.__kairoFixedAssetDepRatesLoaded) return;
  window.__kairoFixedAssetDepRatesLoaded = true;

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
    const toast = qs("#faToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function goTo(target) {
    if (target === "data-entry") {
      // Stay on this page.
      return;
    }
    if (target === "rate-details") {
      window.location.href = "fixed-asset-depreciation-rate-details.html";
    }
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#fa-depreciation-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    // Keep search buttons enabled.
    qsa("button[data-always-enabled]", form).forEach((btn) => {
      btn.disabled = false;
    });

    const saveBtn = qs('[data-fa-action="save"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
  }

  function bindNav() {
    qsa("[data-fa-nav-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-fa-nav-target");
        if (!target) return;
        goTo(target);
      });
    });

    qsa("[data-fa-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = btn.getAttribute("data-fa-nav") || "";
        setToast(`${dir.toUpperCase()} clicked.`, "info");
      });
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

  function bindActions() {
    const saveBtn = qs('[data-fa-action="save"]');
    const cancelBtn = qs('[data-fa-action="cancel"]');
    const deleteBtn = qs('[data-fa-action="delete"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }

      const rateId = (qs("#RateId")?.value || "").trim();
      if (!rateId) {
        setToast("Rate ID is required.", "warning");
        return;
      }

      setToast("Depreciation Rate saved.", "success");
      setMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setToast("Cancelled.", "info");
      setMode(MODES.VIEW);
    });

    deleteBtn?.addEventListener("click", () => {
      setToast("Deleted.", "danger");
      setMode(MODES.VIEW);
    });
  }

  window.addEventListener("load", () => {
    bindNav();
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);
  });
})();
