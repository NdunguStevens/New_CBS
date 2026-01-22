(() => {
  if (window.__kairoInsuranceCodePageLoaded) return;
  window.__kairoInsuranceCodePageLoaded = true;

  // Load SweetAlert2 for modern popups
  if (!window.Swal) {
    const script = document.createElement('script');
    script.src = '/assets/js/sweetalert2.min.js';
    document.head.appendChild(script);
  }

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
    hasLoaded: false,
    isBusy: false,
    recordNotFound: false,
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "success") {
    if (window.Swal) {
      const icon = variant === "success" ? "success" : variant === "danger" ? "error" : variant === "warning" ? "warning" : "info";
      window.Swal.fire({
        icon,
        title: message,
        timer: 2500,
        showConfirmButton: false,
        position: "top-end",
        toast: true,
        timerProgressBar: true,
      });
    } else {
      const toast = qs("#formToast");
      if (!toast) return;
      toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
      toast.classList.add(`alert-${variant}`);
      toast.textContent = message;
      window.setTimeout(() => toast.classList.add("d-none"), 2500);
    }
  }

  function clearForm({ keepId = true } = {}) {
    const form = qs("#insurance-code-form");
    if (!form) return;
    const id = qs("#InsuranceCode")?.value ?? "";
    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        if (!keepId) el.value = "";
        return;
      }
      if (el.type === "checkbox" || el.type === "radio") {
        el.checked = false;
        return;
      }
      el.value = "";
    });

    if (keepId && qs("#InsuranceCode")) qs("#InsuranceCode").value = id;
    state.hasLoaded = false;
    state.recordNotFound = false;
  }

  function setButtonDisabled(buttonEl, disabled) {
    if (!buttonEl) return;
    buttonEl.disabled = !!disabled;
    if (disabled) {
      buttonEl.setAttribute("disabled", "");
      buttonEl.setAttribute("aria-disabled", "true");
      buttonEl.classList.add("is-disabled");
    } else {
      buttonEl.removeAttribute("disabled");
      buttonEl.setAttribute("aria-disabled", "false");
      buttonEl.classList.remove("is-disabled");
    }
  }

  function getActionButtons() {
    return {
      view: qs('[data-shell-mode="View"]'),
      add: qs('[data-shell-mode="Add"]'),
      edit: qs('[data-shell-mode="Update"]'),
      save: qs('[data-insurance-code-action="save"]'),
      cancel: qs('[data-insurance-code-action="cancel"]'),
      del: qs('[data-insurance-code-action="delete"]'),
      search: qs('[data-insurance-code-action="search"]'),
    };
  }

  function updateActionButtons() {
    const { view, add, edit, save, cancel, del } = getActionButtons();
    const isEditable = state.mode === MODES.ADD || state.mode === MODES.UPDATE;

    setButtonDisabled(view, isEditable);
    setButtonDisabled(add, !state.recordNotFound);
    setButtonDisabled(edit, !state.hasLoaded || state.mode === MODES.UPDATE);
    setButtonDisabled(save, !isEditable);
    // Enable cancel if editing or if a record is loaded (so user can clear after view)
    setButtonDisabled(cancel, !(isEditable || state.hasLoaded || state.recordNotFound));
    setButtonDisabled(del, !state.hasLoaded);
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#insurance-code-form");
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

    const buttons = qsa("button", form);
    for (const b of buttons) {
      if (b.hasAttribute("data-always-enabled")) b.disabled = false;
    }

    updateActionButtons();
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;
        const nextMode = MODES[next.toUpperCase()];

        if (nextMode === MODES.ADD) {
          clearForm({ keepId: true });
          setMode(MODES.ADD);
          setToast("Add mode.", "info");
          return;
        }

        if (nextMode === MODES.UPDATE) {
          if (!state.hasLoaded) {
            setToast("Load a record first (Search/View) before editing.", "warning");
            return;
          }
          setMode(MODES.UPDATE);
          setToast("Edit mode.", "info");
          return;
        }

        setMode(nextMode);
      });
    });
  }

  async function handleSearchOrView() {
    if (state.isBusy) return;
    const id = qs("#InsuranceCode")?.value?.trim() || "";
    if (!id) {
      setToast("Enter Insurance Code.", "warning");
      return;
    }
    state.isBusy = true;
    setToast("Searching...", "info");
    try {
      const svc = window.StaticDataService;
      if (!svc?.getInsuranceCode) {
        setToast("Service not available.", "danger");
        return;
      }
      const resp = await svc.getInsuranceCode(id);
      console.log('[InsuranceCodePage] getInsuranceCode response:', resp);
      if (resp && resp.data && resp.data.length > 0) {
        const data = resp.data[0];
        qs("#InsuranceCode").value = data.InsuranceCode || data.insurancecode || data.Code || id;
        qs("#Description").value = data.Description || data.description || "";
        qs("#IsActive").checked = !!(data.Status || data.status || data.IsActive || data.isactive);
        qs("#CreatedBy").value = data.CreatedBy || data.createdby || "";
        qs("#CreatedOn").value = data.CreatedOn || data.createdon || "";
        qs("#ModifiedBy").value = data.ModifiedBy || data.modifiedby || "";
        qs("#ModifiedOn").value = data.ModifiedOn || data.modifiedon || "";
        console.log('Form populated, CreatedBy:', qs("#CreatedBy").value);
        setToast("Insurance Code loaded.", "success");
        state.hasLoaded = true;
        state.recordNotFound = false;
      } else {
        setToast("Record doesn't exist.", "warning");
        clearForm({ keepId: true });
        state.hasLoaded = false;
        state.recordNotFound = true;
      }
      setMode(MODES.VIEW);
    } catch (err) {
      setToast("Error searching Insurance Code.", "danger");
      clearForm({ keepId: true });
      state.hasLoaded = false;
      state.recordNotFound = false;
      setMode(MODES.VIEW);
    } finally {
      state.isBusy = false;
      updateActionButtons();
    }
  }

  function bindActions() {
    const { save, cancel, del, search, view } = getActionButtons();

    search?.addEventListener("click", () => void handleSearchOrView());
    view?.addEventListener("click", () => void handleSearchOrView());

    qs("#InsuranceCode")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleSearchOrView();
      }
    });

    save?.addEventListener("click", async () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }
      const InsuranceCode = qs("#InsuranceCode")?.value?.trim() || "";
      const Description = qs("#Description")?.value?.trim() || "";
      const IsActive = qs("#IsActive")?.checked ? 1 : 0;
      const CreatedBy = qs("#CreatedBy")?.value?.trim() || "";
      const CreatedOn = qs("#CreatedOn")?.value?.trim() || "";
      const ModifiedBy = qs("#ModifiedBy")?.value?.trim() || "";
      const ModifiedOn = qs("#ModifiedOn")?.value?.trim() || "";
      const NewRecord = state.mode === MODES.ADD ? 1 : 0;

      if (!InsuranceCode) {
        setToast("Insurance Code is required.", "warning");
        return;
      }

      const payload = {
        InsuranceCode,
        Description,
        Status: IsActive,
        CreatedBy,
        CreatedOn,
        ModifiedBy,
        ModifiedOn,
        NewRecord
      };

      setButtonDisabled(save, true);
      setToast("Saving...", "info");
      try {
        const svc = window.StaticDataService;
        if (!svc?.addEditInsuranceCode) {
          setToast("Service not available.", "danger");
          return;
        }
        const resp = await svc.addEditInsuranceCode(payload);
        if (resp?.success) {
          setToast("Insurance Code saved.", "success");
          clearForm({ keepId: false });
          setMode(MODES.VIEW);
          state.recordNotFound = false;
        } else {
          console.log('Save failed resp:', resp);
          setToast(resp?.message || "Save failed.", "danger");
        }
      } catch (err) {
        console.log('Save error:', err);
        setToast("Error saving Insurance Code.", "danger");
      } finally {
        setButtonDisabled(save, false);
        updateActionButtons();
      }
    });

    cancel?.addEventListener("click", () => {
      clearForm({ keepId: false });
      setToast("Cleared.", "info");
      setMode(MODES.VIEW);
      state.recordNotFound = false;
    });

    del?.addEventListener("click", async () => {
      if (!state.hasLoaded) {
        setToast("Load a record first before deleting.", "warning");
        return;
      }
      const InsuranceCode = qs("#InsuranceCode")?.value?.trim() || "";
      if (!InsuranceCode) {
        setToast("No Insurance Code to delete.", "warning");
        return;
      }
      if (!confirm("Are you sure you want to delete this Insurance Code?")) return;

      setButtonDisabled(del, true);
      setToast("Deleting...", "info");
      try {
        const svc = window.StaticDataService;
        if (!svc?.deleteInsuranceCode) {
          setToast("Service not available.", "danger");
          return;
        }
        const resp = await svc.deleteInsuranceCode(InsuranceCode);
        if (resp?.success) {
          setToast("Insurance Code deleted.", "success");
          clearForm({ keepId: false });
          setMode(MODES.VIEW);
          state.recordNotFound = false;
        } else {
          setToast(resp?.message || "Delete failed.", "danger");
        }
      } catch (err) {
        setToast("Error deleting Insurance Code.", "danger");
      } finally {
        setButtonDisabled(del, false);
        updateActionButtons();
      }
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);
    updateActionButtons();
  });
})();
