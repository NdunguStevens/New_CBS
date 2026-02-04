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

  let inlineAlertAutoHideTimer = null;

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function initSectionToggles() {
    const headers = qsa('[data-section-toggle]');

    function setCollapsed(section, collapsed) {
      if (!section) return;
      const content = qs('[data-section-content]', section);
      if (!content) return;

      if (collapsed) content.setAttribute('hidden', '');
      else content.removeAttribute('hidden');

      const header = qs('[data-section-toggle]', section);
      const toggleBtn = header ? qs('.section-toggle-btn', header) : null;
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(!collapsed));

      const icon = toggleBtn ? qs('i.bi', toggleBtn) : null;
      if (icon) {
        icon.classList.toggle('bi-chevron-up', !collapsed);
        icon.classList.toggle('bi-chevron-down', collapsed);
      }
    }

    headers.forEach((header) => {
      if (header.dataset.kairoSectionToggleBound === '1') return;
      header.dataset.kairoSectionToggleBound = '1';

      const section = header.closest('.form-section');
      if (!section) return;

      const content = qs('[data-section-content]', section);
      setCollapsed(section, !!content?.hasAttribute('hidden'));

      const toggle = (e) => {
        e?.preventDefault?.();
        const isCollapsed = !!qs('[data-section-content]', section)?.hasAttribute('hidden');
        setCollapsed(section, !isCollapsed);
      };

      header.addEventListener('click', toggle);

      const toggleBtn = qs('.section-toggle-btn', header);
      if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggle(e);
        });
      }
    });
  }

  function ensureToastContainer() {
    let el = document.querySelector('[data-kairo-toast-container]');
    if (el) return el;
    el = document.createElement('div');
    el.className = 'kairo-toast-container';
    el.setAttribute('data-kairo-toast-container', '');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-relevant', 'additions');
    document.body.appendChild(el);
    return el;
  }

  function showToast(message, { title = 'Message', variant = 'info', timeoutMs = 4500 } = {}) {
    const container = ensureToastContainer();

    const toast = document.createElement('div');
    toast.className = `kairo-toast${variant ? ` kairo-toast--${variant}` : ''}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-atomic', 'true');

    const header = document.createElement('div');
    header.className = 'kairo-toast__title';

    const titleEl = document.createElement('div');
    titleEl.textContent = title;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'kairo-toast__close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.textContent = '×';

    const body = document.createElement('div');
    body.className = 'kairo-toast__body';
    body.textContent = String(message || '');

    header.appendChild(titleEl);
    header.appendChild(closeBtn);
    toast.appendChild(header);
    toast.appendChild(body);
    container.appendChild(toast);

    const remove = () => {
      try {
        toast.classList.remove('is-show');
        setTimeout(() => toast.remove(), 160);
      } catch {
        // ignore
      }
    };

    closeBtn.addEventListener('click', remove);
    setTimeout(() => toast.classList.add('is-show'), 0);
    if (timeoutMs && timeoutMs > 0) setTimeout(remove, timeoutMs);
  }

  function setToast(message, variant = "success") {
    const inline = qs('[data-bin-maintenance-alert]');
    const inlineText = qs('[data-bin-maintenance-alert-text]', inline || undefined);
    const inlineClose = qs('[data-bin-maintenance-alert-close]', inline || undefined);

    const msg = String(message ?? '').trim();
    const normalized = String(variant || '').toLowerCase();

    const toastVariant =
      normalized === 'success'
        ? 'success'
        : normalized === 'warning'
          ? 'warning'
          : normalized === 'danger'
            ? 'danger'
            : 'info';

    const alertClass =
      toastVariant === 'success'
        ? 'alert-success'
        : toastVariant === 'warning'
          ? 'alert-warning'
          : toastVariant === 'info'
            ? 'alert-info'
            : 'alert-danger';

    if (inline && inlineText) {
      if (!msg) {
        if (inlineAlertAutoHideTimer) {
          clearTimeout(inlineAlertAutoHideTimer);
          inlineAlertAutoHideTimer = null;
        }
        inline.classList.add('d-none');
        inline.setAttribute('hidden', '');
        return;
      }

      inline.classList.remove('alert-success', 'alert-danger', 'alert-warning', 'alert-info');
      inline.classList.add(alertClass);
      inlineText.textContent = msg;
      inline.classList.remove('d-none');
      inline.removeAttribute('hidden');

      if (inlineAlertAutoHideTimer) {
        clearTimeout(inlineAlertAutoHideTimer);
        inlineAlertAutoHideTimer = null;
      }
      inlineAlertAutoHideTimer = setTimeout(() => {
        inline.classList.add('d-none');
        inline.setAttribute('hidden', '');
        inlineAlertAutoHideTimer = null;
      }, 6000);

      if (inlineClose && inlineClose.dataset.bound !== '1') {
        inlineClose.dataset.bound = '1';
        inlineClose.addEventListener('click', () => {
          if (inlineAlertAutoHideTimer) {
            clearTimeout(inlineAlertAutoHideTimer);
            inlineAlertAutoHideTimer = null;
          }
          inline.classList.add('d-none');
          inline.setAttribute('hidden', '');
        });
      }
      return;
    }

    if (!msg) return;
    showToast(msg, {
      title:
        toastVariant === 'danger'
          ? 'Error'
          : toastVariant === 'warning'
            ? 'Warning'
            : toastVariant === 'success'
              ? 'Success'
              : 'Info',
      variant: toastVariant,
    });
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

      if (confirm("Are you sure you want to delete this record?")) {
        setToast("Record deleted.");
        const form = qs("#bin-maintenance-form");
        if (form) form.reset();
        state.hasLoaded = false;
        updateActionButtons();
      }
    });
  }

  window.addEventListener("load", () => {
    initSectionToggles();
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);

    const refreshBtn = qs('.title-btn.refresh');
    refreshBtn?.addEventListener('click', () => {
      window.location.reload();
    });

    // Simulate loading a record if user searches (mock)
    const binSearchBtn = qs('[data-bm-lookup="bin"]') || qs("#Bin + .btn-lookup");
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

