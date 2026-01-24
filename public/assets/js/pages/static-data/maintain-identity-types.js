(() => {
  if (window.__kairoMaintainIdentityTypesLoaded) return;
  window.__kairoMaintainIdentityTypesLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
    hasLoaded: false,
    isBusy: false,
    canAddFromId: false,
    lastLoadedRow: null,
    identityTypeId: "",
    updateCount: 0,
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

  function getActionButtons() {
    return {
      view: qs('[data-shell-mode="View"]'),
      add: qs('[data-shell-mode="Add"]'),
      edit: qs('[data-shell-mode="Update"]'),
      save: qs('[data-mit-action="save"]'),
      cancel: qs('[data-mit-action="cancel"]'),
      search: qs('[data-mit-action="search"]'),
    };
  }

  function updateActionButtons() {
    const { view, add, edit, save, cancel } = getActionButtons();

    // View is always available.
    setButtonDisabled(view, false);

    const isEditable = state.mode === MODES.ADD || state.mode === MODES.UPDATE;
    const canCancelInView = state.hasLoaded || state.canAddFromId;

    // Add only becomes available after we confirm "record not found" via View/Search.
    setButtonDisabled(add, !(state.mode === MODES.VIEW && state.canAddFromId));

    // Edit becomes available only after a successful View/Search.
    setButtonDisabled(edit, !(state.mode === MODES.VIEW && state.hasLoaded));

    // Save only in Add/Edit.
    setButtonDisabled(save, !isEditable);

    // Cancel in Add/Edit, and also in View when we have something to clear.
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
    const hasBusinessKeys = keys.some((k) => k.includes("identity") || k.includes("identification") || k.includes("format") || k.includes("length"));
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

  function coerceBool(v) {
    if (v === true) return true;
    if (v === false) return false;
    const s = String(v ?? "").trim().toLowerCase();
    return s === "1" || s === "true" || s === "yes" || s === "y";
  }

  function applyLengthTypeUI() {
    const form = qs("#maintain-identity-types-form");
    if (!form) return;

    const isEditable = state.mode === MODES.ADD || state.mode === MODES.UPDATE;
    if (!isEditable) return;

    const fixed = qs("#FixedLength")?.checked;
    const lengthEl = qs("#Length");
    const minEl = qs("#MinLength");
    const maxEl = qs("#MaxLength");

    if (fixed) {
      if (lengthEl) lengthEl.disabled = false;
      if (minEl) minEl.disabled = true;
      if (maxEl) maxEl.disabled = true;
    } else {
      if (lengthEl) lengthEl.disabled = true;
      if (minEl) minEl.disabled = false;
      if (maxEl) maxEl.disabled = false;
    }
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatMDYHMS(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    return `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}/${date.getFullYear()} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
  }

  function getAlphaNumericValue() {
    // Contract: AlphaNumeric int. Default mapping:
    // Alphanumeric -> 1, Numeric-only -> 0, Alpha-only -> 0.
    // If backend expects different codes, we can adjust once confirmed.
    if (qs("#IsNumeric")?.checked) return 0;
    if (qs("#IsAlphaOnly")?.checked) return 0;
    return 1;
  }

  function buildSavePayload() {
    const identityType = qs("#IdentificationType")?.value?.trim() || "";
    const description = qs("#IdentificationTypeDescription")?.value?.trim() || "";
    const isPrimary = !!qs("#IsPrimaryIdentificationType")?.checked;

    const isFixedLength = !!qs("#FixedLength")?.checked;
    const length = qs("#Length")?.value?.trim() || "";
    const minLength = qs("#MinLength")?.value?.trim() || "";
    const maxLength = qs("#MaxLength")?.value?.trim() || "";

    // Contract has Length + MaxLength.
    // Fixed length: Length=Length, MaxLength=Length.
    // Variable length: Length=MinLength, MaxLength=MaxLength.
    const lengthInt = isFixedLength ? Number(length || 0) : Number(minLength || 0);
    const maxLengthInt = isFixedLength ? Number(length || 0) : Number(maxLength || 0);

    const specialChars = !!qs("#SpecialChars")?.checked;
    const format = qs("#Format")?.value?.trim() || "";

    const operatorId = getOperatorId();
    const now = formatMDYHMS(new Date());

    const isNew = state.mode === MODES.ADD;
    const identityTypeId = state.identityTypeId || identityType;

    return {
      IdentityTypeID: identityTypeId,
      IdentityType: identityType,
      Description: description,
      IsFixedLength: isFixedLength,
      Length: lengthInt,
      MaxLength: maxLengthInt,
      AlphaNumeric: getAlphaNumericValue(),
      IsPrimary: isPrimary,
      SpecialChars: specialChars,
      Format: format,
      CreatedBy: isNew ? operatorId : (state.lastLoadedRow?.CreatedBy || operatorId),
      CreatedOn: isNew ? now : (state.lastLoadedRow?.CreatedOn || state.lastLoadedRow?.CreatedDate || now),
      ModifiedBy: isNew ? "" : operatorId,
      ModifiedOn: isNew ? "" : now,
      SupervisedBy: "",
      UpdateCount: isNew ? 0 : (state.updateCount || 0),
      NewRecord: isNew ? 1 : 0,
    };
  }

  async function handleSave() {
    if (state.isBusy) return;
    if (state.mode === MODES.VIEW) return;

    const identityType = qs("#IdentificationType")?.value?.trim() || "";
    const description = qs("#IdentificationTypeDescription")?.value?.trim() || "";
    if (!identityType) {
      setToast("Identification Type is required.", "warning");
      return;
    }
    if (!description) {
      setToast("Identification Type Description is required.", "warning");
      return;
    }

    state.isBusy = true;
    setToast("Saving...", "info");
    try {
      await ensureServicesLoaded();
      const payload = buildSavePayload();

      const resp = await window.StaticDataService.addEditIdentityTypes(payload);
      if (resp && typeof resp.success === "boolean" && !resp.success) {
        const msg = resp.message || "Save failed.";
        const code = resp.code ? ` (${resp.code})` : "";
        setToast(`${msg}${code}`, "danger");
        return;
      }

      // Reload into View.
      setMode(MODES.VIEW);
      await handleViewOrSearch();
      setToast("Saved.", "success");
    } catch (e) {
      console.error(e);
      setToast(e?.message || "Save failed.", "danger");
    } finally {
      state.isBusy = false;
    }
  }

  function clearFormForAdd() {
    const keepId = qs("#IdentificationType")?.value?.trim() || "";
    clearFormData();
    if (qs("#IdentificationType")) qs("#IdentificationType").value = keepId;

    // Defaults for Add: allow Min/Max editing immediately.
    setRadioById("VariableLength");
    setRadioById("IsAlphanumeric");

    state.canAddFromId = !!keepId;
    updateActionButtons();
  }

  function handleCancel() {
    if (state.isBusy) return;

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

    // View mode: treat Cancel like "Clear" so user can start fresh.
    clearFormData({ keepId: false });
    setMode(MODES.VIEW);
    setToast("Cleared.", "info");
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
        const id = pickValue(row, ["IdentityType", "IdentificationType"], ["identitytype", "identificationtype"]);
        const desc = pickValue(row, ["IdentityTypeDescription", "IdentificationTypeDescription", "Description"], ["description"]);
        const format = pickValue(row, ["Format"], ["format"]);
        let score = 0;
        if (id != null) score += 100;
        if (desc != null) score += 25;
        if (format != null) score += 10;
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

  function setRadioById(idToCheck) {
    const el = qs(`#${idToCheck}`);
    if (el) el.checked = true;
  }

  function applyDataToForm(row) {
    if (!row || typeof row !== "object") return;

    const identityTypeId = pickValue(row, ["IdentityTypeID", "IdentityTypeId"], ["identitytypeid"]);
    const identityType = pickValue(row, ["IdentityType", "IdentificationType"], ["identitytype", "identificationtype"]);
    const description = pickValue(
      row,
      ["IdentityTypeDescription", "IdentificationTypeDescription", "Description"],
      ["description"]
    );
    const isPrimary = pickValue(row, ["IsPrimaryIdentificationType", "IsPrimary"], ["isprimary"]);

    const isFixedLength = pickValue(row, ["IsFixedLength"], ["isfixedlength", "fixedlength"]);
    const lengthType = pickValue(row, ["LengthType"], ["lengthtype", "fixedlength", "variablelength"]);
    const length = pickValue(row, ["Length"], ["length"]);
    const minLength = pickValue(row, ["MinLength"], ["minlength"]);
    const maxLength = pickValue(row, ["MaxLength"], ["maxlength"]);

    const charType = pickValue(row, ["CharType"], ["chartype", "alphanumeric", "numericonly", "alphaonly"]);
    const isAlphaNumeric = pickValue(row, ["IsAlphanumeric"], ["isalphanumeric"]);
    const isNumeric = pickValue(row, ["IsNumeric"], ["isnumeric"]);
    const isAlphaOnly = pickValue(row, ["IsAlphaOnly"], ["isalphaonly"]);
    const specialChars = pickValue(row, ["SpecialChars"], ["specialchars"]);
    const format = pickValue(row, ["Format"], ["format"]);

    const createdBy = pickValue(row, ["CreatedBy"], ["createdby"]);
    const createdOn = pickValue(row, ["CreatedOn", "CreatedDate"], ["createdon", "createddate"]);
    const modifiedBy = pickValue(row, ["ModifiedBy"], ["modifiedby"]);
    const modifiedOn = pickValue(row, ["ModifiedOn", "ModifiedDate"], ["modifiedon", "modifieddate"]);
    const supervisedBy = pickValue(row, ["SupervisedBy"], ["supervisedby"]);
    const supervisedOn = pickValue(row, ["SupervisedOn"], ["supervisedon"]);

    const updateCount = pickValue(row, ["UpdateCount"], ["updatecount"]);

    state.identityTypeId = identityTypeId != null ? String(identityTypeId) : (identityType != null ? String(identityType) : "");
    state.updateCount = updateCount != null ? Number(updateCount) : (state.updateCount || 0);

    if (identityType != null) qs("#IdentificationType") && (qs("#IdentificationType").value = String(identityType));
    if (description != null) qs("#IdentificationTypeDescription") && (qs("#IdentificationTypeDescription").value = String(description));
    if (isPrimary != null) qs("#IsPrimaryIdentificationType") && (qs("#IsPrimaryIdentificationType").checked = coerceBool(isPrimary));

    if (length != null) qs("#Length") && (qs("#Length").value = String(length));
    if (minLength != null) qs("#MinLength") && (qs("#MinLength").value = String(minLength));
    if (maxLength != null) qs("#MaxLength") && (qs("#MaxLength").value = String(maxLength));
    if (format != null) qs("#Format") && (qs("#Format").value = String(format));

    const fixedFlag = isFixedLength != null ? coerceBool(isFixedLength) : null;
    if (fixedFlag === true) setRadioById("FixedLength");
    if (fixedFlag === false) setRadioById("VariableLength");

    const lengthTypeStr = String(lengthType ?? "").toLowerCase();
    if (lengthTypeStr.includes("var")) setRadioById("VariableLength");
    if (lengthTypeStr.includes("fix")) setRadioById("FixedLength");

    const charTypeStr = String(charType ?? "").toLowerCase();
    if (charTypeStr.includes("alpha") && charTypeStr.includes("num")) setRadioById("IsAlphanumeric");
    else if (charTypeStr.includes("num")) setRadioById("IsNumeric");
    else if (charTypeStr.includes("alpha")) setRadioById("IsAlphaOnly");

    // If backend uses boolean flags instead of a CharType string.
    if (isAlphaNumeric != null && coerceBool(isAlphaNumeric)) setRadioById("IsAlphanumeric");
    if (isNumeric != null && coerceBool(isNumeric)) setRadioById("IsNumeric");
    if (isAlphaOnly != null && coerceBool(isAlphaOnly)) setRadioById("IsAlphaOnly");

    if (specialChars != null) qs("#SpecialChars") && (qs("#SpecialChars").checked = coerceBool(specialChars));

    if (createdBy != null) qs("#CreatedBy") && (qs("#CreatedBy").value = String(createdBy));
    if (createdOn != null) qs("#CreatedOn") && (qs("#CreatedOn").value = String(createdOn));
    if (modifiedBy != null) qs("#ModifiedBy") && (qs("#ModifiedBy").value = String(modifiedBy));
    if (modifiedOn != null) qs("#ModifiedOn") && (qs("#ModifiedOn").value = String(modifiedOn));
    if (supervisedBy != null) qs("#SupervisedBy") && (qs("#SupervisedBy").value = String(supervisedBy));
    if (supervisedOn != null) qs("#SupervisedOn") && (qs("#SupervisedOn").value = String(supervisedOn));

    state.lastLoadedRow = { ...row };
    applyLengthTypeUI();
  }

  function getOperatorId() {
    try {
      const session = window.AuthService?.getSession?.();
      return session?.operatorId || session?.operatorID || session?.name || "web_portal";
    } catch {
      return "web_portal";
    }
  }

  async function ensureServicesLoaded() {
    if (!window.ServiceLoader) throw new Error("ServiceLoader missing");
    await window.ServiceLoader.loadCore();
    await window.ServiceLoader.loadStaticDataService();
    if (!window.StaticDataService?.getIdentityType) {
      throw new Error("StaticDataService.getIdentityType is not available");
    }
    if (!window.StaticDataService?.addEditIdentityTypes) {
      throw new Error("StaticDataService.addEditIdentityTypes is not available");
    }
  }

  function clearFormData(opts = {}) {
    const form = qs("#maintain-identity-types-form");
    if (!form) return;
    const keepId = opts.keepId !== false;
    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        if (!keepId && (el.id === "IdentificationType" || el.name === "IdentificationType")) {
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
    state.identityTypeId = "";
    state.updateCount = 0;
  }

  async function handleViewOrSearch() {
    if (state.isBusy) return;
    const id = qs("#IdentificationType")?.value?.trim() || "";
    if (!id) {
      setToast("Enter Identification Type.", "warning");
      return;
    }

    state.isBusy = true;
    setToast("Loading...", "info");
    try {
      await ensureServicesLoaded();

      const resp = await window.StaticDataService.getIdentityType({
        IdentityType: id,
        OperatorID: getOperatorId(),
      });

      if (resp && typeof resp.success === "boolean" && !resp.success) {
        clearFormData({ keepId: true });
        state.canAddFromId = true;
        const msg = resp.message || "Request failed.";
        const code = resp.code ? ` (${resp.code})` : "";
        setToast(`${msg}${code}`, "danger");
        setMode(MODES.VIEW);
        return;
      }

      const payload = resp?.data ?? resp?.Details ?? resp;
      const row = extractRow(payload);

      if (!row) {
        clearFormData({ keepId: true });
        state.canAddFromId = true;
        setToast("Record not found.", "warning");
        setMode(MODES.VIEW);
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
    }
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#maintain-identity-types-form");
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

    const saveBtn = qs('[data-mit-action="save"]');
    if (saveBtn) saveBtn.disabled = !isEditable;

    applyLengthTypeUI();

    updateActionButtons();
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;

        const nextMode = MODES[next.toUpperCase()];
        if (nextMode === MODES.VIEW) {
          const id = qs("#IdentificationType")?.value?.trim() || "";
          if (id) {
            await handleViewOrSearch();
            return;
          }
          setMode(MODES.VIEW);
          return;
        }

        if (nextMode === MODES.ADD) {
          const id = qs("#IdentificationType")?.value?.trim() || "";
          if (!id) {
            setToast("Enter Identification Type first.", "warning");
            return;
          }

          // Only allow Add if the ID does not already exist.
          try {
            await ensureServicesLoaded();
            const check = await window.StaticDataService.getIdentityType({
              IdentityType: id,
              OperatorID: getOperatorId(),
            });

            if (check?.success) {
              const payload = check?.data ?? check?.Details ?? check;
              const row = extractRow(payload);
              if (row) {
                applyDataToForm(row);
                state.hasLoaded = true;
                state.canAddFromId = false;
                setMode(MODES.VIEW);
                setToast("This ID already exists. Loaded in View.", "warning");
                return;
              }
            }
          } catch (e) {
            console.warn(e);
          }

          clearFormForAdd();
          setMode(MODES.ADD);
          setToast("Add mode.", "info");
          return;
        }

        if (nextMode === MODES.UPDATE) {
          if (!state.hasLoaded) {
            setToast("Load a record first (View/Search) before editing.", "warning");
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

  function bindActions() {
    const saveBtn = qs('[data-mit-action="save"]');
    const cancelBtn = qs('[data-mit-action="cancel"]');
    const searchBtn = qs('[data-mit-action="search"]');

    saveBtn?.addEventListener("click", () => void handleSave());

    cancelBtn?.addEventListener("click", () => void handleCancel());

    searchBtn?.addEventListener("click", () => void handleViewOrSearch());

    qs("#IdentificationType")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleViewOrSearch();
      }
    });

    qsa('input[name="LengthType"]').forEach((r) => {
      r.addEventListener("change", () => applyLengthTypeUI());
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);
    updateActionButtons();
  });
})();
