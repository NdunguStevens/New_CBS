(() => {
  if (window.__kairoThirdPartyServiceProvidersLoaded) return;
  window.__kairoThirdPartyServiceProvidersLoaded = true;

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

  function setToast(message, variant = "info") {
    const toast = qs("#formToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2400);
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

  function getBranchId() {
    try {
      const session = window.AuthService?.getSession?.();
      return session?.branchId || session?.branchID || session?.ourBranchId || session?.ourBranchID || "";
    } catch {
      return "";
    }
  }

  function normKey(s) {
    return String(s ?? "")
      .trim()
      .toLowerCase()
      .replace(/[_\-\s]+/g, "");
  }

  function coerceBool(v) {
    if (v === true) return true;
    if (v === false) return false;
    const s = String(v ?? "").trim().toLowerCase();
    return s === "1" || s === "true" || s === "yes" || s === "y";
  }

  function isMetaOnlyObject(obj) {
    if (!obj || typeof obj !== "object") return false;
    const keys = Object.keys(obj).map(normKey);
    const hasMetaKeys = keys.some((k) => k === "eventid" || k === "updatecount" || k === "newdata" || k === "operatorid");
    const hasBusinessKeys = keys.some((k) => k.includes("provider") || k.includes("service") || k.includes("account") || k.includes("currency") || k.includes("export") || k.includes("posting"));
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
        const id = pickValue(row, ["ServiceProvider", "ID", "SystemSubID"], ["serviceprovider", "systemsubid", "provider", "id"]);
        const desc = pickValue(row, ["Description"], ["description"]);
        let score = 0;
        if (id != null) score += 100;
        if (desc != null) score += 25;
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

  function applyDataToForm(row) {
    if (!row || typeof row !== "object") return;

    const serviceProvider = pickValue(row, ["ServiceProvider", "ID", "SystemSubID"], ["serviceprovider", "systemsubid", "provider", "id"]);
    const description = pickValue(row, ["Description"], ["description"]);

    const accountId = pickValue(row, ["AccountId", "AccountID"], ["accountid"]);
    const accountName = pickValue(row, ["AccountName"], ["accountname"]);
    const webService = pickValue(row, ["WebService", "WebServiceURL", "WebServiceUrl"], ["webservice"]);
    const isLiveValidation = pickValue(row, ["IsLiveValidation"], ["islivevalidation", "livevalidation"]);
    const validationMethod = pickValue(row, ["ValidationMethod"], ["validationmethod"]);
    const postingMethod = pickValue(row, ["PostingMethod"], ["postingmethod"]);
    const isExport = pickValue(row, ["IsExport"], ["isexport", "export"]);
    const exportFormat = pickValue(row, ["ExportFormat"], ["exportformat"]);

    const currencyId = pickValue(row, ["CurrencyId", "CurrencyID"], ["currencyid"]);
    const currencyName = pickValue(row, ["CurrencyName"], ["currencyname"]);

    const createdBy = pickValue(row, ["CreatedBy"], ["createdby"]);
    const createdOn = pickValue(row, ["CreatedOn", "CreatedDate"], ["createdon", "createddate"]);
    const supervisedBy = pickValue(row, ["SupervisedBy"], ["supervisedby"]);
    const supervisedOn = pickValue(row, ["SupervisedOn", "SupervisedDate"], ["supervisedon", "superviseddate"]);

    if (serviceProvider != null) qs("#ServiceProvider") && (qs("#ServiceProvider").value = String(serviceProvider));
    if (description != null) qs("#Description") && (qs("#Description").value = String(description));

    if (accountId != null) qs("#AccountId") && (qs("#AccountId").value = String(accountId));
    if (accountName != null) qs("#AccountName") && (qs("#AccountName").value = String(accountName));
    if (webService != null) qs("#WebService") && (qs("#WebService").value = String(webService));

    if (isLiveValidation != null) qs("#IsLiveValidation") && (qs("#IsLiveValidation").checked = coerceBool(isLiveValidation));
    if (validationMethod != null) qs("#ValidationMethod") && (qs("#ValidationMethod").value = String(validationMethod));
    if (postingMethod != null) qs("#PostingMethod") && (qs("#PostingMethod").value = String(postingMethod));

    if (isExport != null) qs("#IsExport") && (qs("#IsExport").checked = coerceBool(isExport));
    if (exportFormat != null) qs("#ExportFormat") && (qs("#ExportFormat").value = String(exportFormat));

    if (currencyId != null) qs("#CurrencyId") && (qs("#CurrencyId").value = String(currencyId));
    if (currencyName != null) qs("#CurrencyName") && (qs("#CurrencyName").value = String(currencyName));

    if (createdBy != null) qs("#CreatedBy") && (qs("#CreatedBy").value = String(createdBy));
    if (createdOn != null) qs("#CreatedOn") && (qs("#CreatedOn").value = String(createdOn));
    if (supervisedBy != null) qs("#SupervisedBy") && (qs("#SupervisedBy").value = String(supervisedBy));
    if (supervisedOn != null) qs("#SupervisedOn") && (qs("#SupervisedOn").value = String(supervisedOn));

    state.lastLoadedRow = { ...row };
  }

  async function ensureServicesLoaded() {
    if (!window.ServiceLoader) throw new Error("ServiceLoader missing");
    await window.ServiceLoader.loadCore();
    await window.ServiceLoader.loadStaticDataService();
    if (!window.StaticDataService?.getThirdPartyProvider) {
      throw new Error("StaticDataService.getThirdPartyProvider is not available");
    }
  }

  function getActionButtons() {
    return {
      view: qs('[data-shell-mode="View"]'),
      add: qs('[data-shell-mode="Add"]'),
      edit: qs('[data-shell-mode="Update"]'),
      del: qs('[data-tpsp-action="delete"]'),
      save: qs('[data-tpsp-action="save"]'),
      cancel: qs('[data-tpsp-action="cancel"]'),
      search: qs('[data-tpsp-action="search"]'),
    };
  }

  function updateActionButtons() {
    const { view, add, edit, del, save, cancel } = getActionButtons();

    setButtonDisabled(view, false);

    const isEditable = state.mode === MODES.ADD || state.mode === MODES.UPDATE;
    const canCancelInView = state.hasLoaded || state.canAddFromId;

    setButtonDisabled(add, !(state.mode === MODES.VIEW && state.canAddFromId));
    setButtonDisabled(edit, !(state.mode === MODES.VIEW && state.hasLoaded));
    setButtonDisabled(del, !(state.mode === MODES.VIEW && state.hasLoaded));
    setButtonDisabled(save, !isEditable);
    setButtonDisabled(cancel, !(isEditable || (state.mode === MODES.VIEW && canCancelInView)));
  }

  function clearFormData(opts = {}) {
    const form = qs("#third-party-service-providers-form");
    if (!form) return;
    const keepId = opts.keepId !== false;
    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        if (!keepId && (el.id === "ServiceProvider" || el.name === "ServiceProvider")) {
          el.value = "";
        }
        return;
      }
      if (el.type === "checkbox" || el.type === "radio") {
        el.checked = false;
        return;
      }
      el.value = "";
    });
    state.hasLoaded = false;
    state.canAddFromId = false;
    state.lastLoadedRow = null;
  }

  function clearFormForAdd() {
    const keepId = qs("#ServiceProvider")?.value?.trim() || "";
    clearFormData({ keepId: true });
    if (qs("#ServiceProvider")) qs("#ServiceProvider").value = keepId;
    state.canAddFromId = !!keepId;
  }

  async function handleViewOrSearch() {
    if (state.isBusy) return;
    const id = qs("#ServiceProvider")?.value?.trim() || "";
    if (!id) {
      setToast("Enter Service Provider.", "warning");
      return;
    }

    state.isBusy = true;
    setToast("Loading...", "info");
    try {
      await ensureServicesLoaded();

      const resp = await window.StaticDataService.getThirdPartyProvider({
        ID: id,
        OurBranchID: getBranchId(),
        OperatorID: getOperatorId(),
      });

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

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#third-party-service-providers-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    // Keep search buttons enabled in all modes.
    qsa("[data-always-enabled]", form).forEach((el) => {
      el.disabled = false;
    });

    const saveBtn = qs('[data-tpsp-action="save"]');
    if (saveBtn) saveBtn.disabled = !isEditable;

    updateActionButtons();
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;

        const nextMode = MODES[next.toUpperCase()];

        if (nextMode === MODES.VIEW) {
          const id = qs("#ServiceProvider")?.value?.trim() || "";
          if (id) {
            await handleViewOrSearch();
            return;
          }
          setMode(MODES.VIEW);
          return;
        }

        if (nextMode === MODES.ADD) {
          const id = qs("#ServiceProvider")?.value?.trim() || "";
          if (!id) {
            setToast("Enter Service Provider first.", "warning");
            return;
          }

          // Only allow Add if View/Search established it does not exist.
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

    qs("#ServiceProvider")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleViewOrSearch();
      }
    });

    save?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) return;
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
