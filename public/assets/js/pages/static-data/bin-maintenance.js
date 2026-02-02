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
    isBusy: false,
    hasLoaded: false,
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "success") {
    if (window.Swal) {
      const icon =
        variant === "success"
          ? "success"
          : variant === "danger"
            ? "error"
            : variant === "warning"
              ? "warning"
              : "info";
      window.Swal.fire({
        icon,
        title: message,
        timer: 2500,
        showConfirmButton: false,
        position: "top-end",
        toast: true,
        timerProgressBar: true,
      });
      return;
    }
    console.log(`[Toast ${variant}] ${message}`);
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
      del: qs('[data-bm-action="delete"]'),
      save: qs('[data-bm-action="save"]'),
      cancel: qs('[data-bm-action="cancel"]'),
    };
  }

  function updateActionButtons() {
    const { view, add, edit, del, save, cancel } = getActionButtons();
    const isEditable = state.mode === MODES.ADD || state.mode === MODES.UPDATE;
    const isViewingData = state.mode === MODES.VIEW && state.hasLoaded;
    const hasBinInput = !!(qs("#Bin")?.value || "").trim();

    // View: enabled only in VIEW mode with no record loaded
    setButtonDisabled(view, state.mode !== MODES.VIEW || state.hasLoaded);

    // Add: enabled only in VIEW mode with no record loaded
    setButtonDisabled(add, state.mode !== MODES.VIEW || state.hasLoaded);

    // Edit: enabled only when record is loaded in VIEW mode
    setButtonDisabled(edit, !isViewingData);

    // Save: only in Add/Edit modes
    setButtonDisabled(save, !isEditable);

    // Cancel: enabled in edit modes, when viewing data, or when input is present
    setButtonDisabled(cancel, !(isEditable || isViewingData || hasBinInput));

    // Delete: only when record is loaded in VIEW mode
    setButtonDisabled(del, !isViewingData);
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const form = qs("#bin-maintenance-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false; // Always enabled fields (search inputs usually)
        return;
      }
      if (el.hasAttribute("readonly") && el.hasAttribute("disabled")) {
        // Keep fields that are permanently disabled (audit fields)
        return;
      }
      // For read-only fields that are not permanently disabled (like names populated by search),
      // we generally keep them readonly but maybe not disabled? 
      // In officer maint, names are readonly.

      if (el.readOnly && !el.classList.contains("bs-input-text")) {
        // If native readonly and not our text input style, maybe skip?
        // Actually officer maint disables everything in View mode except always-enabled.
      }

      el.disabled = !isEditable;
    });

    // Handle specific audit fields that are always disabled
    qsa("[data-bm-audit]", form).forEach(el => {
      el.disabled = true;
    });

    // Ensure search buttons are enabled if editable, or if always enabled
    qsa(".btn-lookup", form).forEach((btn) => {
      if (btn.hasAttribute("data-always-enabled")) {
        btn.disabled = false;
      } else {
        btn.disabled = !isEditable;
      }
    });

    updateActionButtons();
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
    const deleteBtn = qs('[data-bm-action="delete"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) return;
      // Mock save
      setToast("Record saved successfully.");
      setMode(MODES.VIEW);
      state.hasLoaded = true; // Assume we loaded/saved something
      updateActionButtons();
    });

    cancelBtn?.addEventListener("click", () => {
      if (state.mode !== MODES.VIEW) {
        // If cancelling edit/add, go back to view
        setMode(MODES.VIEW);
      } else {
        // If cancelling view (clear), clear form
        const form = qs("#bin-maintenance-form");
        if (form) form.reset();
        state.hasLoaded = false;
        state.mode = MODES.VIEW;
        updateActionButtons();

        // Manually clear text on buttons/etc if needed
        setToast("Form cleared.", "info");
      }
    });

    deleteBtn?.addEventListener("click", () => {
      if (!state.hasLoaded) return;

      if (window.Swal) {
        window.Swal.fire({
          title: 'Are you sure?',
          text: "You won't be able to revert this!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
          if (result.isConfirmed) {
            setToast("Record deleted.");
            const form = qs("#bin-maintenance-form");
            if (form) form.reset();
            state.hasLoaded = false;
            updateActionButtons();
          }
        })
      } else {
        if (confirm("Are you sure you want to delete this record?")) {
          setToast("Record deleted.");
          const form = qs("#bin-maintenance-form");
          if (form) form.reset();
          state.hasLoaded = false;
          updateActionButtons();
        }
      }
    });
  }

  // --- Collapsible Sections Logic ---
  // This is handled inline in HTML via onclick, but we can add helper if needed.
  // The inline onclick handles standard collapsing.

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);

    // Simulate loading a record if user searches (mock)
    const binSearchBtn = qs("#Bin + .btn-lookup");
    if (binSearchBtn) {
      binSearchBtn.addEventListener("click", () => {
        const binId = qs("#Bin").value;
        if (!binId && state.mode === MODES.VIEW) {
          // Mock finding a record
          qs("#Bin").value = "123456";
          qs("#PayableGlId").value = "GL001";
          qs("#PayableGlName").value = "Payable Assessment";
          qs("#ReceivableGlId").value = "GL002";
          qs("#ReceivableGlName").value = "Receivable Assessment";
          qs("#CreatedBy").value = "ADMIN";
          qs("#CreatedOn").value = "2024-01-01";

          state.hasLoaded = true;
          updateActionButtons();
          setToast("Record loaded (Mock).");
        }
      });
    }
  });
})();

