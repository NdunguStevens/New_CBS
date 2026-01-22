(() => {
  if (window.__kairoCustodianPageLoaded) return;
  window.__kairoCustodianPageLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
    hasLoaded: false,
    canAddFromId: false,
    isBusy: false,
    lastLoadedRow: null,
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "success") {
    const toast = qs("#formToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2500);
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

  function getOperatorId() {
    try {
      const session = window.AuthService?.getSession?.();
      return session?.operatorId || session?.operatorID || session?.name || "web_portal";
    } catch {
      return "web_portal";
    }
  }

  function getActionButtons() {
    return {
      view: qs('[data-shell-mode="View"]'),
      add: qs('[data-shell-mode="Add"]'),
      edit: qs('[data-shell-mode="Update"]'),
      del: qs('[data-custodian-action="delete"]'),
      save: qs('[data-custodian-action="save"]'),
      cancel: qs('[data-custodian-action="cancel"]'),
      search: qs('[data-custodian-action="search"]'),
    };
  }

  function updateActionButtons() {
    const { view, add, edit, del, save, cancel } = getActionButtons();
    setButtonDisabled(view, false);

    const isEditable = state.mode === MODES.ADD || state.mode === MODES.UPDATE;
    const canCancelInView = state.hasLoaded || state.canAddFromId;

    // In View mode: Add becomes available only when View/Search confirmed not found.
    setButtonDisabled(add, !(state.mode === MODES.VIEW && state.canAddFromId));
    setButtonDisabled(edit, !(state.mode === MODES.VIEW && state.hasLoaded));
    setButtonDisabled(del, !(state.mode === MODES.VIEW && state.hasLoaded));
    setButtonDisabled(save, !isEditable);
    setButtonDisabled(cancel, !(isEditable || (state.mode === MODES.VIEW && canCancelInView)));
  }

  function normKey(s) {
    return String(s ?? "")
      .trim()
      .toLowerCase()
      .replace(/[_\-\s]+/g, "");
  }

  function isMetaOnlyObject(obj) {
    if (!obj || typeof obj !== "object") return false;
    const keys = Object.keys(obj).map(normKey);
    const hasMetaKeys = keys.some((k) => k === "eventid" || k === "updatecount" || k === "newdata" || k === "operatorid");
    const hasBusinessKeys = keys.some((k) => k.includes("custodian") || k.includes("department") || k.includes("section") || k.includes("name"));
    return hasMetaKeys && !hasBusinessKeys;
  }

  function pickValue(obj, preferredKeys = [], keyFragments = []) {
    if (!obj || typeof obj !== "object") return undefined;
    for (const k of preferredKeys) {
      if (Object.prototype.hasOwnProperty.call(obj, k)) return obj[k];
    }
    if (!keyFragments.length) return undefined;
    for (const [k, v] of Object.entries(obj)) {
      const nk = normKey(k);
      if (keyFragments.some((frag) => nk.includes(frag))) return v;
    }
    return undefined;
  }

  function extractRow(payload) {
    if (!payload) return null;
    if (Array.isArray(payload)) return payload[0] || null;

    if (typeof payload === "object" && payload !== null) {
      const datasets = [];
      for (const [k, v] of Object.entries(payload)) {
        if (!Array.isArray(v) || !v.length) continue;
        datasets.push({ key: k, value: v });
      }

      function scoreRow(row) {
        if (!row || typeof row !== "object") return -9999;
        if (isMetaOnlyObject(row)) return -9999;
        const id = pickValue(row, ["CustodianID", "CustodianId"], ["custodianid"]);
        const dept = pickValue(row, ["Department"], ["department"]);
        const name = pickValue(row, ["CustodianName", "Name"], ["custodianname", "name"]);
        let score = 0;
        if (id != null) score += 100;
        if (dept != null) score += 20;
        if (name != null) score += 10;
        return score;
      }

      let best = null;
      let bestScore = -9999;
      for (const ds of datasets) {
        for (const row of ds.value) {
          const s = scoreRow(row);
          if (s > bestScore) {
            bestScore = s;
            best = row;
          }
        }
      }
      if (best) return best;

      const details = payload.Details || payload.details;
      if (Array.isArray(details)) {
        return details.find((r) => r && typeof r === "object" && !isMetaOnlyObject(r)) || null;
      }
      if (details && typeof details === "object" && !Array.isArray(details)) {
        return isMetaOnlyObject(details) ? null : details;
      }

      return isMetaOnlyObject(payload) ? null : payload;
    }

    return null;
  }

  function setSelectValue(selectEl, value) {
    if (!selectEl) return;
    const v = value == null ? "" : String(value);
    if (!v) {
      selectEl.value = "";
      return;
    }
    const normalized = v.trim().toLowerCase();
    const match = Array.from(selectEl.options).find((o) => {
      const ov = String(o.value ?? "").trim().toLowerCase();
      const ot = String(o.textContent ?? "").trim().toLowerCase();
      return ov === normalized || ot === normalized;
    });
    if (match) selectEl.value = match.value;
    else selectEl.value = v;
  }

  function applyDataToForm(row) {
    if (!row || typeof row !== "object") return;

    const id = pickValue(row, ["CustodianID", "CustodianId"], ["custodianid"]);
    const name = pickValue(row, ["CustodianName", "Name"], ["custodianname", "name"]);
    const department = pickValue(row, ["Department"], ["department"]);
    const section = pickValue(row, ["Section"], ["section"]);

    const createdBy = pickValue(row, ["CreatedBy"], ["createdby"]);
    const createdOn = pickValue(row, ["CreatedOn", "CreatedDate"], ["createdon", "createddate"]);
    const modifiedBy = pickValue(row, ["ModifiedBy"], ["modifiedby"]);
    const modifiedOn = pickValue(row, ["ModifiedOn", "ModifiedDate"], ["modifiedon", "modifieddate"]);

    if (id != null) qs("#CustodianID") && (qs("#CustodianID").value = String(id));
    if (name != null) qs("#CustodianName") && (qs("#CustodianName").value = String(name));

    if (department != null) setSelectValue(qs("#Department"), department);
    if (section != null) setSelectValue(qs("#Section"), section);

    if (createdBy != null) qs("#CreatedBy") && (qs("#CreatedBy").value = String(createdBy));
    if (createdOn != null) qs("#CreatedOn") && (qs("#CreatedOn").value = String(createdOn));
    if (modifiedBy != null) qs("#ModifiedBy") && (qs("#ModifiedBy").value = String(modifiedBy));
    if (modifiedOn != null) qs("#ModifiedOn") && (qs("#ModifiedOn").value = String(modifiedOn));

    state.lastLoadedRow = { ...row };
  }

  function clearFormData(opts = {}) {
    const form = qs("#custodian-form");
    if (!form) return;
    const keepId = opts.keepId !== false;
    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        if (!keepId && (el.id === "CustodianID" || el.name === "CustodianID")) {
          el.value = "";
        }
        return;
      }

      if (el.tagName === "SELECT") {
        el.value = "";
        return;
      }

      el.value = "";
    });

    state.hasLoaded = false;
    state.canAddFromId = false;
    state.lastLoadedRow = null;
  }

  function clearFormForAdd() {
    const keepId = qs("#CustodianID")?.value?.trim() || "";
    clearFormData({ keepId: true });
    if (qs("#CustodianID")) qs("#CustodianID").value = keepId;
    state.canAddFromId = !!keepId;
  }

  async function ensureServicesLoaded() {
    if (!window.ServiceLoader) throw new Error("ServiceLoader missing");
    await window.ServiceLoader.loadCore();
    await window.ServiceLoader.loadStaticDataService();
    if (!window.StaticDataService?.getCustodian) {
      throw new Error("StaticDataService.getCustodian is not available");
    }
  }

  async function handleViewOrSearch() {
    if (state.isBusy) return;
    const id = qs("#CustodianID")?.value?.trim() || "";
    if (!id) {
      setToast("Enter Custodian ID.", "warning");
      return;
    }

    state.isBusy = true;
    setToast("Loading...", "info");
    try {
      await ensureServicesLoaded();

      const resp = await window.StaticDataService.getCustodian(id, 0);
      if (resp && typeof resp.success === "boolean" && !resp.success) {
        clearFormData({ keepId: true });
        state.canAddFromId = true;
        setMode(MODES.VIEW);
        const msg = resp.message || "Request failed.";
        const code = resp.code ? ` (${resp.code})` : "";
        setToast(`${msg}${code}`, "danger");
        return;
      }

      const payload = resp?.data ?? resp?.Details ?? resp;
      const row = extractRow(payload);
      if (!row) {
        clearFormData({ keepId: true });
        state.canAddFromId = true;
        setMode(MODES.VIEW);
        setToast("Record not found. Click Add.", "warning");
        return;
      }

      applyDataToForm(row);
      state.hasLoaded = true;
      state.canAddFromId = false;
      setMode(MODES.VIEW);
      setToast("Loaded.", "success");
    } catch (e) {
      console.error(e);
      setToast(e?.message || "Failed to load.", "danger");
    } finally {
      state.isBusy = false;
      updateActionButtons();
    }
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#custodian-form");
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
      btn.addEventListener("click", async () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;

        const nextMode = MODES[next.toUpperCase()];
        if (nextMode === MODES.VIEW) {
          const id = qs("#CustodianID")?.value?.trim() || "";
          if (id) {
            await handleViewOrSearch();
            return;
          }
          setMode(MODES.VIEW);
          return;
        }

        if (nextMode === MODES.ADD) {
          const id = qs("#CustodianID")?.value?.trim() || "";
          if (!id) {
            setToast("Enter Custodian ID first.", "warning");
            return;
          }
          if (!state.canAddFromId) {
            setToast("Click View/Search first to confirm it doesn't exist.", "warning");
            return;
          }
          clearFormForAdd();
          setMode(MODES.ADD);
          setToast("Add mode (save not wired yet).", "info");
          return;
        }

        if (nextMode === MODES.UPDATE) {
          if (!state.hasLoaded) {
            setToast("Load a record first (View/Search) before editing.", "warning");
            return;
          }
          setMode(MODES.UPDATE);
          setToast("Edit mode (save not wired yet).", "info");
          return;
        }

        setMode(nextMode);
      });
    });
  }

  function bindActions() {
    const { save, cancel, del, search, view } = getActionButtons();

    search?.addEventListener("click", () => void handleViewOrSearch());
    view?.addEventListener("click", () => void handleViewOrSearch());

    qs("#CustodianID")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleViewOrSearch();
      }
    });

    save?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }
      setToast("Save not wired yet for this screen.", "warning");
    });

    cancel?.addEventListener("click", () => {
      if (state.mode === MODES.ADD) {
        clearFormForAdd();
        setMode(MODES.VIEW);
        setToast("Cancelled.", "info");
        return;
      }

      if (state.mode === MODES.UPDATE) {
        if (state.lastLoadedRow) {
          applyDataToForm(state.lastLoadedRow);
          state.hasLoaded = true;
        }
        setMode(MODES.VIEW);
        setToast("Cancelled.", "info");
        return;
      }

      clearFormData({ keepId: false });
      setMode(MODES.VIEW);
      setToast("Cleared.", "info");
    });

    del?.addEventListener("click", () => {
      setToast("Delete not wired yet for this screen.", "warning");
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);
    updateActionButtons();

    // Best-effort preload.
    try {
      void ensureServicesLoaded();
    } catch {
      // ignore
    }
  });
})();
