(() => {
  if (window.__kairoContactPersonLoaded) return;
  window.__kairoContactPersonLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
    hasLoaded: false,
    canAddFromId: false,
  };

  function getOperatorId() {
    try {
      const session = window.AuthService?.getSession?.();
      return session?.operatorId || session?.operatorID || session?.name || "web_portal";
    } catch {
      return "web_portal";
    }
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatMDYHMS(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    return `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}/${date.getFullYear()} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
  }

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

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

  function coerceBool(v) {
    if (v === true) return true;
    if (v === false) return false;
    const s = String(v ?? "").trim().toLowerCase();
    return s === "1" || s === "true" || s === "yes" || s === "y";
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
    const hasBusinessKeys = keys.some((k) => k.includes("contactperson") || k === "name" || k.includes("title") || k.includes("email") || k.includes("phone") || k.includes("isactive") || k.includes("active"));
    return hasMetaKeys && !hasBusinessKeys;
  }

  function setSelectValue(selectEl, value) {
    if (!selectEl) return;
    const v = value == null ? "" : String(value);
    const normalized = v.trim().toLowerCase().replace(/[\s_]+/g, "-");
    if (!normalized) {
      selectEl.value = "";
      return;
    }

    const match = Array.from(selectEl.options).find((o) => {
      const ov = String(o.value ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
      const ot = String(o.textContent ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
      return ov === normalized || ot === normalized;
    });
    if (match) selectEl.value = match.value;
  }

  function pickValue(obj, preferredKeys = [], keyFragments = []) {
    if (!obj || typeof obj !== "object") return undefined;

    for (const k of preferredKeys) {
      if (Object.prototype.hasOwnProperty.call(obj, k)) return obj[k];
    }

    if (!keyFragments.length) return undefined;
    const entries = Object.entries(obj);
    for (const [k, v] of entries) {
      const nk = normKey(k);
      if (keyFragments.some((frag) => nk.includes(frag))) return v;
    }
    return undefined;
  }

  function applyDataToForm(data) {
    if (!data || typeof data !== "object") return;

    const id = pickValue(data, ["ContactPersonID", "ContactPersonId", "ID"], ["contactpersonid"]);
    const titleRaw = pickValue(data, ["Title"], ["title"]);
    const name = pickValue(data, ["Name", "FullName"], ["name", "fullname"]);
    const phone = pickValue(data, ["Phone", "PhoneNo", "Mobile", "MobileNo"], ["phone", "mobile"]);
    const email = pickValue(data, ["Email", "EmailAddress"], ["email"]);
    const isActive = pickValue(data, ["IsActive", "Active"], ["isactive", "active"]);

    const createdBy = pickValue(data, ["CreatedBy"], ["createdby"]);
    const createdOn = pickValue(data, ["CreatedOn", "CreatedDate"], ["createdon", "createddate"]);
    const modifiedBy = pickValue(data, ["ModifiedBy"], ["modifiedby"]);
    const modifiedOn = pickValue(data, ["ModifiedOn", "ModifiedDate"], ["modifiedon", "modifieddate"]);

    const normalizeTitle = (t) => {
      const s = String(t ?? "").trim();
      if (!s) return "";
      const n = s.toLowerCase().replace(/[\s_]+/g, "-");
      if (n === "dr" || n === "doctor") return "Doctor";
      if (n === "mr") return "Mr";
      if (n === "ms") return "Ms";
      if (n === "mrs") return "Mrs";
      if (n === "not-specified" || n === "notspecified") return "Not-Specified";
      if (n === "prof" || n === "professor") return "Professor";
      if (n === "amb" || n === "ambassador") return "Ambassador";
      if (n === "priest") return "Priest";
      // Fallback: return original value as-is.
      return s;
    };

    const title = normalizeTitle(titleRaw);

    if (id != null && qs("#ContactPersonID")) qs("#ContactPersonID").value = String(id);
    if (titleRaw != null) setSelectValue(qs("#Title"), title);
    if (name != null) qs("#Name") && (qs("#Name").value = String(name));
    if (phone != null) qs("#Phone") && (qs("#Phone").value = String(phone));
    if (email != null) qs("#Email") && (qs("#Email").value = String(email));
    if (isActive != null) qs("#IsActive") && (qs("#IsActive").checked = coerceBool(isActive));

    if (createdBy != null) qs("#CreatedBy") && (qs("#CreatedBy").value = String(createdBy));
    if (createdOn != null) qs("#CreatedOn") && (qs("#CreatedOn").value = String(createdOn));
    if (modifiedBy != null) qs("#ModifiedBy") && (qs("#ModifiedBy").value = String(modifiedBy));
    if (modifiedOn != null) qs("#ModifiedOn") && (qs("#ModifiedOn").value = String(modifiedOn));
  }

  function clearFormAll() {
    const form = qs("#contact-person-form");
    if (!form) return;
    qsa("input, select, textarea", form).forEach((el) => {
      if (el.type === "checkbox") {
        el.checked = false;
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
  }

  function clearFormForAdd() {
    const form = qs("#contact-person-form");
    if (!form) return;
    const keepId = qs("#ContactPersonID")?.value || "";
    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        if (el.id === "ContactPersonID" || el.name === "ContactPersonID") el.value = keepId;
        return;
      }
      if (el.type === "checkbox") {
        el.checked = false;
        return;
      }
      if (el.tagName === "SELECT") {
        el.value = "";
        return;
      }
      el.value = "";
    });

    // Audit fields stay blank & disabled.
    qs("#CreatedBy") && (qs("#CreatedBy").value = "");
    qs("#CreatedOn") && (qs("#CreatedOn").value = "");
    qs("#ModifiedBy") && (qs("#ModifiedBy").value = "");
    qs("#ModifiedOn") && (qs("#ModifiedOn").value = "");

    state.hasLoaded = false;
    state.canAddFromId = !!keepId;
  }

  function getActionButtons() {
    return {
      view: qs('[data-shell-mode="View"]'),
      add: qs('[data-shell-mode="Add"]'),
      edit: qs('[data-shell-mode="Update"]'),
      del: qs('[data-contact-action="delete"]'),
      save: qs('[data-contact-action="save"]'),
      cancel: qs('[data-contact-action="cancel"]'),
    };
  }

  function setMode(nextMode, { initial = false } = {}) {
    state.mode = nextMode;
    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#contact-person-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    // Disable/enable inputs.
    qsa("input, select, textarea", form).forEach((el) => {
      // Always enabled: ID and search button.
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }

      // Audit fields are always read-only.
      if (["CreatedBy", "CreatedOn", "ModifiedBy", "ModifiedOn"].includes(el.id)) {
        el.disabled = true;
        return;
      }

      el.disabled = !isEditable;
    });

    qsa("button[data-always-enabled]", form).forEach((btn) => (btn.disabled = false));

    const { view, add, edit, del, save, cancel } = getActionButtons();
    setButtonDisabled(view, false);

    if (initial) {
      setButtonDisabled(add, true);
      setButtonDisabled(edit, true);
      setButtonDisabled(del, true);
      setButtonDisabled(save, true);
      setButtonDisabled(cancel, true);
      return;
    }

    const id = qs("#ContactPersonID")?.value?.trim() || "";
    const canAddNow = !!id && !state.hasLoaded;
    setButtonDisabled(add, !(canAddNow || isEditable || nextMode === MODES.ADD));

    setButtonDisabled(edit, !state.hasLoaded);

    // Save enabled only in Add/Edit.
    setButtonDisabled(save, !isEditable);
    // Delete enabled when an existing record is loaded (View or Edit).
    setButtonDisabled(del, !(state.hasLoaded && nextMode !== MODES.ADD));

    const canCancelInView = state.hasLoaded || state.canAddFromId;
    setButtonDisabled(cancel, !(isEditable || canCancelInView));
  }

  async function ensureServicesLoaded() {
    if (!window.ServiceLoader) throw new Error("ServiceLoader missing");
    await window.ServiceLoader.loadCore();
    await window.ServiceLoader.loadStaticDataService();
    if (!window.StaticDataService?.getContactPerson) {
      throw new Error("StaticDataService.getContactPerson is not available");
    }
    if (!window.StaticDataService?.addEditContactPerson) {
      throw new Error("StaticDataService.addEditContactPerson is not available");
    }
    if (!window.StaticDataService?.deleteContactPerson) {
      throw new Error("StaticDataService.deleteContactPerson is not available");
    }
  }

  function extractRow(payload) {
    if (!payload) return null;
    // CoreApi may return `data` as array, object, or multi-dataset object.
    if (Array.isArray(payload)) return payload[0] || null;
    if (typeof payload === "object" && payload !== null) {
      // OldAPI sometimes returns multiple datasets: Details (meta), Details01/Details02 (business).
      // Search across any array-like dataset keys and pick the first non-meta business row.
      const datasetArrays = [];
      for (const [k, v] of Object.entries(payload)) {
        if (!Array.isArray(v) || !v.length) continue;
        const nk = normKey(k);
        // Prefer known dataset naming first.
        const weight = nk === "details" || nk === "detail" ? 10 : nk.startsWith("details") ? 1 : 5;
        datasetArrays.push({ key: k, value: v, weight });
      }
      datasetArrays.sort((a, b) => a.weight - b.weight);
      for (const ds of datasetArrays) {
        const firstBusiness = ds.value.find((r) => r && typeof r === "object" && !isMetaOnlyObject(r));
        if (firstBusiness) return firstBusiness;
      }

      const details = payload.Details || payload.details;
      if (Array.isArray(details)) {
        const firstBusiness = details.find((r) => r && typeof r === "object" && !isMetaOnlyObject(r));
        return firstBusiness || null;
      }
      if (details && typeof details === "object" && !Array.isArray(details)) {
        return isMetaOnlyObject(details) ? null : details;
      }

      return isMetaOnlyObject(payload) ? null : payload;
    }
    return null;
  }

  async function handleSearchOrView(options = {}) {
    const quiet = !!options.quiet;
    const id = qs("#ContactPersonID")?.value?.trim() || "";
    if (!id) {
      if (!quiet) setToast("Enter Contact Person ID.", "warning");
      return;
    }

    try {
      await ensureServicesLoaded();
      const result = await window.StaticDataService.getContactPerson(id, 0);
      console.info("[ContactPerson] dbo.p_GetContactPerson", result);

      if (!result?.success) {
        state.hasLoaded = false;
        state.canAddFromId = true;
        clearFormForAdd();
        setMode(MODES.VIEW);
        if (!quiet) setToast("Record doesn't exist. Click Add.", "warning");
        return;
      }

      const row = extractRow(result.data);
      if (!row || typeof row !== "object") {
        state.hasLoaded = false;
        state.canAddFromId = true;
        clearFormForAdd();
        setMode(MODES.VIEW);
        if (!quiet) setToast("Record doesn't exist. Click Add.", "warning");
        return;
      }

      applyDataToForm(row);
      state.hasLoaded = true;
      state.canAddFromId = false;
      setMode(MODES.VIEW);
      if (!quiet) setToast("Loaded.", "success");
    } catch (e) {
      console.error(e);
      if (!quiet) setToast(e?.message || "Failed to load contact person.", "danger");
      else throw e;
    }
  }

  async function handleSave() {
    if (state.mode === MODES.VIEW) {
      setToast("Switch to Add/Edit before saving.", "warning");
      return;
    }

    const form = qs("#contact-person-form");
    if (form && typeof form.reportValidity === "function") {
      const ok = form.reportValidity();
      if (!ok) {
        setToast("Please fill the required fields.", "warning");
        return;
      }
    }

    const id = qs("#ContactPersonID")?.value?.trim() || "";
    if (!id) {
      setToast("Enter Contact Person ID.", "warning");
      return;
    }

    const name = qs("#Name")?.value?.trim() || "";
    if (!name) {
      setToast("Enter Name.", "warning");
      return;
    }

    const now = new Date();
    const operatorId = getOperatorId();
    const createdByExisting = qs("#CreatedBy")?.value?.trim() || "";
    const createdOnExisting = qs("#CreatedOn")?.value?.trim() || "";

    const requestData = {
      ContactPersonID: id,
      Name: name,
      Title: qs("#Title")?.value?.trim() || "",
      Email: qs("#Email")?.value?.trim() || "",
      Phone: qs("#Phone")?.value?.trim() || "",
      IsActive: !!qs("#IsActive")?.checked,
      CreatedBy: createdByExisting || operatorId,
      CreatedOn: createdOnExisting || formatMDYHMS(now),
      ModifiedBy: operatorId,
      ModifiedOn: formatMDYHMS(now),
      NewRecord: state.mode === MODES.ADD ? 1 : 0,
    };

    console.groupCollapsed("[ContactPerson] dbo.P_AddEditContactPerson");
    console.info("RequestData", requestData);

    try {
      const { save, cancel, add, edit, del, view } = getActionButtons();
      // Prevent double-submit while request is in-flight.
      setButtonDisabled(save, true);
      setButtonDisabled(cancel, true);
      setButtonDisabled(add, true);
      setButtonDisabled(edit, true);
      setButtonDisabled(del, true);
      setButtonDisabled(view, true);
      setToast("Saving...", "info");

      await ensureServicesLoaded();
      const result = await window.StaticDataService.addEditContactPerson(requestData);
      console.info("Raw result", result);

      if (!result?.success) {
        setToast(result?.message || "Save failed.", "danger");
        console.groupEnd();
        return;
      }

      setToast("Saved.", "success");
      state.hasLoaded = true;
      state.canAddFromId = false;
      setMode(MODES.VIEW);
      console.groupEnd();

      // Refresh with latest server state (audit fields, normalized values).
      await handleSearchOrView({ quiet: true });
    } catch (e) {
      console.error(e);
      setToast(e?.message || "Save failed.", "danger");
      console.groupEnd();
    } finally {
      // Restore button state for current mode.
      setMode(state.mode);
    }
  }

  async function handleDelete() {
    if (!state.hasLoaded) {
      setToast("Load a record before deleting.", "warning");
      return;
    }

    const id = qs("#ContactPersonID")?.value?.trim() || "";
    if (!id) {
      setToast("Enter Contact Person ID to delete.", "warning");
      return;
    }

    const ok = window.confirm(`Delete Contact Person '${id}'?`);
    if (!ok) return;

    console.groupCollapsed("[ContactPerson] dbo.P_DeleteContactPerson");
    console.info("ContactPersonID", id);

    try {
      setToast("Deleting...", "info");
      await ensureServicesLoaded();
      const result = await window.StaticDataService.deleteContactPerson(id);
      console.info("Raw result", result);
      if (!result?.success) {
        setToast(result?.message || "Delete failed.", "danger");
        console.groupEnd();
        return;
      }

      setToast("Deleted.", "success");
      clearFormAll();
      setMode(MODES.VIEW, { initial: true });
      console.groupEnd();
    } catch (e) {
      console.error(e);
      setToast(e?.message || "Delete failed.", "danger");
      console.groupEnd();
    }
  }

  function bindActions() {
    qs('[data-contact-action="search"]')?.addEventListener("click", () => void handleSearchOrView());
    qs('[data-shell-mode="View"]')?.addEventListener("click", () => void handleSearchOrView());

    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;

        const nextMode = MODES[next.toUpperCase()];

        if (nextMode === MODES.ADD) {
          const id = qs("#ContactPersonID")?.value?.trim() || "";
          if (!id) {
            setToast("Enter Contact Person ID first.", "warning");
            return;
          }

          // Only allow Add if the ID does not already exist.
          try {
            await ensureServicesLoaded();
            const check = await window.StaticDataService.getContactPerson(id, 0);
            if (check?.success) {
              const row = extractRow(check.data);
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

        if (nextMode === MODES.VIEW) {
          if (!state.hasLoaded) {
            setToast("Load a record before deleting.", "warning");
            return;
          }
        }
      });
    });

    qs('[data-contact-action="cancel"]')?.addEventListener("click", () => {
      clearFormAll();
      setMode(MODES.VIEW, { initial: true });
      setToast("Cleared.", "info");
    });

    qs('[data-contact-action="save"]')?.addEventListener("click", () => void handleSave());

    qs('[data-contact-action="delete"]')?.addEventListener("click", () => void handleDelete());
  }

  window.addEventListener("load", async () => {
    bindActions();
    // Initial state: only View enabled.
    state.hasLoaded = false;
    state.canAddFromId = false;
    setMode(MODES.VIEW, { initial: true });

    // Best-effort preload.
    try {
      await ensureServicesLoaded();
    } catch (e) {
      console.warn(e);
    }
  });
})();
