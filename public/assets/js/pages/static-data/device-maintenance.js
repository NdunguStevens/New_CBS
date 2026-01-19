(() => {
  if (window.__kairoDeviceMaintenanceLoaded) return;
  window.__kairoDeviceMaintenanceLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
    selectedIndex: -1,
    rows: [],
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "info") {
    const toast = qs("#dmToast");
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

    const form = qs("#device-maintenance-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    // Keep lookup buttons enabled.
    qsa("button[data-always-enabled]", form).forEach((btn) => {
      btn.disabled = false;
    });

    // Grid toolbar buttons mimic legacy disabled state unless editing.
    qsa("[data-dm-grid-action]", form).forEach((btn) => {
      btn.disabled = !isEditable;
    });

    const saveBtn = qs('[data-dm-action="save"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
  }

  function getFormData() {
    const form = qs("#device-maintenance-form");
    if (!form) return null;

    const fd = new FormData(form);
    const isActive = Boolean(qs("#IsActive")?.checked);
    const isLocal = Boolean(qs("#IsLocal")?.checked);

    return {
      BranchId: (fd.get("BranchId") || "").toString().trim(),
      BranchName: (fd.get("BranchName") || "").toString().trim(),
      DeviceId: (fd.get("DeviceId") || "").toString().trim(),
      DeviceDescription: (fd.get("DeviceDescription") || "").toString().trim(),
      SettlementGl: (fd.get("SettlementGl") || "").toString().trim(),
      SettlementGlName: (fd.get("SettlementGlName") || "").toString().trim(),
      ReceivableGl: (fd.get("ReceivableGl") || "").toString().trim(),
      ReceivableGlName: (fd.get("ReceivableGlName") || "").toString().trim(),
      BankId: (fd.get("BankId") || "").toString().trim(),
      IsActive: isActive,
      IsLocal: isLocal,
    };
  }

  function setFormData(row) {
    if (!row) return;
    const setValue = (id, value) => {
      const el = qs(`#${id}`);
      if (!el) return;
      el.value = value ?? "";
    };

    setValue("BranchId", row.BranchId);
    setValue("BranchName", row.BranchName);
    setValue("DeviceId", row.DeviceId);
    setValue("DeviceDescription", row.DeviceDescription);
    setValue("SettlementGl", row.SettlementGl);
    setValue("SettlementGlName", row.SettlementGlName);
    setValue("ReceivableGl", row.ReceivableGl);
    setValue("ReceivableGlName", row.ReceivableGlName);
    setValue("BankId", row.BankId);

    const isActive = qs("#IsActive");
    if (isActive) isActive.checked = Boolean(row.IsActive);

    const isLocal = qs("#IsLocal");
    if (isLocal) isLocal.checked = Boolean(row.IsLocal);
  }

  function renderGrid() {
    const body = qs("[data-dm-grid-body]");
    if (!body) return;

    body.innerHTML = "";

    if (!state.rows.length) {
      const tr = document.createElement("tr");
      tr.className = "dm-empty";
      tr.innerHTML = `<td colspan="6" class="text-muted">No records to display.</td>`;
      body.appendChild(tr);
      return;
    }

    state.rows.forEach((row, idx) => {
      const tr = document.createElement("tr");
      tr.tabIndex = 0;
      tr.dataset.dmRowIndex = String(idx);
      if (idx === state.selectedIndex) tr.classList.add("table-active");

      tr.innerHTML = `
        <td>${escapeHtml(row.DeviceId)}</td>
        <td>${escapeHtml(row.BranchId)}</td>
        <td>${escapeHtml(row.SettlementGl)}</td>
        <td>${escapeHtml(row.ReceivableGl)}</td>
        <td>${row.IsActive ? "Yes" : "No"}</td>
        <td>${escapeHtml(row.DeviceDescription)}</td>
      `;

      tr.addEventListener("click", () => selectRow(idx));
      tr.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectRow(idx);
        }
      });

      body.appendChild(tr);
    });
  }

  function selectRow(index) {
    state.selectedIndex = index;
    const row = state.rows[index];
    if (row) setFormData(row);
    renderGrid();
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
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
    const saveBtn = qs('[data-dm-action="save"]');
    const cancelBtn = qs('[data-dm-action="cancel"]');
    const backBtn = qs('[data-dm-action="back"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }

      const data = getFormData();
      if (!data) return;
      if (!data.BranchId || !data.DeviceId) {
        setToast("Branch ID and Device ID are required.", "warning");
        return;
      }

      if (state.mode === MODES.ADD) {
        state.rows.unshift(data);
        state.selectedIndex = 0;
        setToast("Device saved.", "success");
      } else if (state.mode === MODES.UPDATE) {
        if (state.selectedIndex < 0 || state.selectedIndex >= state.rows.length) {
          setToast("Select a row to edit.", "warning");
          return;
        }
        state.rows[state.selectedIndex] = data;
        setToast("Device updated.", "success");
      }

      renderGrid();
      setMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setMode(MODES.VIEW);
      setToast("Cancelled.", "info");
    });

    backBtn?.addEventListener("click", () => {
      if (tryCloseHostModal()) return;
      window.history.back();
    });

    qsa("[data-dm-grid-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-dm-grid-action") || "";
        setToast(`${action.toUpperCase()} clicked.`, "info");
      });
    });

    qsa("[data-dm-lookup]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-dm-lookup") || "";
        setToast(`Lookup: ${target}`, "info");
      });
    });
  }

  function tryCloseHostModal() {
    try {
      const frame = window.frameElement;
      const hostDoc = window.parent?.document;
      const hostBootstrap = window.parent?.bootstrap;
      if (!frame || !hostDoc || !hostBootstrap?.Modal) return false;

      const modalEl = frame.closest?.(".modal") || hostDoc.querySelector(".modal.show");
      if (!modalEl) return false;
      const instance = hostBootstrap.Modal.getOrCreateInstance(modalEl, { backdrop: false, focus: false });
      instance.hide();
      return true;
    } catch {
      return false;
    }
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    renderGrid();
    setMode(MODES.VIEW);
  });
})();
