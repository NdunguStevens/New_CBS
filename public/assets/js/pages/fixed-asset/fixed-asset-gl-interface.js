(() => {
  if (window.__kairoFixedAssetGlInterfaceLoaded) return;
  window.__kairoFixedAssetGlInterfaceLoaded = true;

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
    const toast = qs("#faGlToast");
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

    const form = qs("#fa-gl-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    const saveBtn = qs('[data-fa-gl-action="save"]');
    const cancelBtn = qs('[data-fa-gl-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = false;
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
    qsa("[data-fa-type-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-fa-type-nav") || "";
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
      });
    });

    qs('[data-fa-gl-action="save"]')?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }
      setToast("GL Interface saved.", "success");
      setMode(MODES.VIEW);
    });

    document.addEventListener("click", (e) => {
      const target = e.target.closest('[data-fa-gl-action="cancel"]');
      if (!target) return;

      e.preventDefault();
      const form = document.getElementById("fa-gl-form");
      if (form) {
        form.reset();
        form.querySelectorAll("input, select, textarea").forEach(el => {
          if (el.type === 'checkbox' || el.type === 'radio') el.checked = false;
          else el.value = "";
        });
      }
      setToast("Screen cleared", "success");
      setMode(MODES.VIEW);
    });

    qs('[data-fa-gl-action="delete"]')?.addEventListener("click", () => {
      setToast("Deleted (stub).", "danger");
      setMode(MODES.VIEW);
    });

    qs('[data-fa-gl-action="back"]')?.addEventListener("click", () => {
      window.location.href = "fixed-asset-type.html";
    });

    qsa("[data-fa-gl-grid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const label = btn.textContent?.trim() || "Action";
        setToast(`${label} (stub).`, "info");
      });
    });

    qs(".fa-gl-search")?.addEventListener("click", () => {
      setToast("Search (stub).", "info");
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);
  });
})();
