(() => {
  if (window.__kairoMaintainVendorsLoaded) return;
  window.__kairoMaintainVendorsLoaded = true;

  const DEBUG = !!window.__kairoDebugMaintainVendors;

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
      const lsSession = (() => {
        try {
          const raw = window.localStorage?.getItem?.("nimble_auth_session");
          return raw ? JSON.parse(raw) : null;
        } catch {
          return null;
        }
      })();

      return (
        session?.operatorId ||
        session?.operatorID ||
        lsSession?.operatorId ||
        lsSession?.operatorID ||
        session?.name ||
        window.Environment?.defaultOperatorId ||
        window.Environment?.defaultOperatorID ||
        "web_portal"
      );
    } catch {
      return "web_portal";
    }
  }

  function getBranchId() {
    try {
      const session = window.AuthService?.getSession?.();
      return (
        session?.ourBranchId ||
        session?.ourBranchID ||
        session?.branchId ||
        session?.branchID ||
        window.Environment?.defaultOurBranchId ||
        window.Environment?.defaultOurBranchID ||
        window.localStorage?.getItem?.("kairo_ourBranchId") ||
        ""
      );
    } catch {
      return "";
    }
  }

  function getBankId() {
    try {
      const session = window.AuthService?.getSession?.();
      return (
        session?.bankId ||
        session?.bankID ||
        session?.BankId ||
        session?.BankID ||
        window.Environment?.defaultBankId ||
        window.Environment?.defaultBankID ||
        window.localStorage?.getItem?.("kairo_bankId") ||
        ""
      );
    } catch {
      return "";
    }
  }

  function persistContextFromSession() {
    try {
      const session = window.AuthService?.getSession?.();
      const bankId =
        session?.bankId || session?.bankID || session?.BankId || session?.BankID || "";
      const ourBranchId =
        session?.ourBranchId ||
        session?.ourBranchID ||
        session?.branchId ||
        session?.branchID ||
        "";

      if (bankId) window.localStorage?.setItem?.("kairo_bankId", String(bankId));
      if (ourBranchId)
        window.localStorage?.setItem?.("kairo_ourBranchId", String(ourBranchId));
    } catch {
      // ignore
    }
  }

  function persistContextFromEnvironment() {
    try {
      const bankId =
        window.Environment?.defaultBankId || window.Environment?.defaultBankID || "";
      const ourBranchId =
        window.Environment?.defaultOurBranchId ||
        window.Environment?.defaultOurBranchID ||
        "";

      if (bankId && !window.localStorage?.getItem?.("kairo_bankId")) {
        window.localStorage?.setItem?.("kairo_bankId", String(bankId));
      }
      if (ourBranchId && !window.localStorage?.getItem?.("kairo_ourBranchId")) {
        window.localStorage?.setItem?.("kairo_ourBranchId", String(ourBranchId));
      }
    } catch {
      // ignore
    }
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
    const hasBusinessKeys = keys.some(
      (k) =>
        k.includes("vendor") ||
        k.includes("name") ||
        k.includes("address") ||
        k.includes("phone") ||
        k.includes("mobile") ||
        k.includes("email") ||
        k.includes("fax") ||
        k.includes("country") ||
        k.includes("city") ||
        k.includes("zip") ||
        k.includes("contact")
    );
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
      // Some endpoints wrap datasets under `data` even when we already passed resp.data.
      if (payload.data && (Array.isArray(payload.data) || typeof payload.data === "object")) {
        const nested = extractRow(payload.data);
        if (nested) return nested;
      }

      const datasets = [];
      for (const [k, v] of Object.entries(payload)) {
        if (!Array.isArray(v) || !v.length) continue;
        datasets.push({ key: k, value: v });
      }

      function scoreRow(row) {
        if (!row || typeof row !== "object") return -9999;
        if (isMetaOnlyObject(row)) return -9999;
        const id = pickValue(row, ["VendorID", "VendorId"], ["vendorid"]);
        const name = pickValue(row, ["Name", "VendorName"], ["name", "vendorname"]);
        const address = pickValue(row, ["Address1", "Address"], ["address"]);
        const city = pickValue(row, ["CityID", "CityId", "City"], ["cityid", "city"]);
        const country = pickValue(row, ["CountryID", "CountryId", "Country"], ["countryid", "country"]);
        let score = 0;
        if (id != null) score += 100;
        if (name != null) score += 20;
        if (address != null) score += 10;
        if (city != null) score += 5;
        if (country != null) score += 5;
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
    if (match) {
      selectEl.value = match.value;
      return;
    }

    // If options are not yet loaded (or value is not present), inject a one-off option so it displays.
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    selectEl.appendChild(opt);
    selectEl.value = v;
  }

  function setSelectOptions(selectEl, options, placeholder = "--Select--") {
    if (!selectEl) return;
    const current = selectEl.value;

    selectEl.innerHTML = "";
    const ph = document.createElement("option");
    ph.value = "";
    ph.textContent = placeholder;
    selectEl.appendChild(ph);

    (options || []).forEach((o) => {
      const opt = document.createElement("option");
      opt.value = String(o?.value ?? "");
      opt.textContent = String(o?.label ?? o?.value ?? "");
      selectEl.appendChild(opt);
    });

    if (current) setSelectValue(selectEl, current);
  }

  async function populateLookups() {
    if (!window.ServiceLoader) return;
    await window.ServiceLoader.loadLookupService();

    if (!window.LookupService) return;
    const [cities, countries] = await Promise.all([
      window.LookupService.getCities?.().catch(() => []),
      window.LookupService.getCountries?.().catch(() => []),
    ]);

    if (Array.isArray(cities) && cities.length) setSelectOptions(qs("#City"), cities);
    if (Array.isArray(countries) && countries.length) setSelectOptions(qs("#Country"), countries);
  }

  function applyDataToForm(row) {
    if (!row || typeof row !== "object") return;

    const vendorId = pickValue(row, ["VendorID", "VendorId"], ["vendorid"]);
    const name = pickValue(row, ["Name", "VendorName"], ["name", "vendorname"]);
    const address1 = pickValue(row, ["Address1"], ["address1"]);
    const address2 = pickValue(row, ["Address2"], ["address2"]);
    const city = pickValue(row, ["CityID", "CityId", "City"], ["cityid", "city"]);
    const country = pickValue(row, ["CountryID", "CountryId", "Country"], ["countryid", "country"]);
    const zipCode = pickValue(row, ["ZipCode", "Zip"], ["zipcode", "zip"]);
    const emailId = pickValue(row, ["EmailId", "Email", "EmailID"], ["email"]);
    const phoneHome = pickValue(row, ["PhoneHome"], ["phonehome"]);
    const phoneWork = pickValue(row, ["PhoneWork"], ["phonework"]);
    const mobile = pickValue(row, ["Mobile", "MobileNo"], ["mobile"]);
    const faxNo = pickValue(row, ["FaxNo", "Fax"], ["fax"]);

    const contactPerson = pickValue(row, ["ContactPerson", "ContactPersonID"], ["contactperson"]);
    const contactPersonName = pickValue(row, ["ContactPersonName"], ["contactpersonname"]);
    const products = pickValue(row, ["ProductsDealingWith"], ["productsdealingwith"]);

    const createdBy = pickValue(row, ["CreatedBy"], ["createdby"]);
    const createdOn = pickValue(row, ["CreatedOn", "CreatedDate"], ["createdon", "createddate"]);
    const modifiedBy = pickValue(row, ["ModifiedBy"], ["modifiedby"]);
    const modifiedOn = pickValue(row, ["ModifiedOn", "ModifiedDate"], ["modifiedon", "modifieddate"]);
    const supervisedBy = pickValue(row, ["SupervisedBy"], ["supervisedby"]);
    const supervisedOn = pickValue(row, ["SupervisedOn", "SupervisedDate"], ["supervisedon", "superviseddate"]);

    if (vendorId != null) qs("#VendorId") && (qs("#VendorId").value = String(vendorId));
    if (name != null) qs("#Name") && (qs("#Name").value = String(name));
    if (address1 != null) qs("#Address1") && (qs("#Address1").value = String(address1));
    if (address2 != null) qs("#Address2") && (qs("#Address2").value = String(address2));
    if (zipCode != null) qs("#ZipCode") && (qs("#ZipCode").value = String(zipCode));
    if (emailId != null) qs("#EmailId") && (qs("#EmailId").value = String(emailId));
    if (phoneHome != null) qs("#PhoneHome") && (qs("#PhoneHome").value = String(phoneHome));
    if (phoneWork != null) qs("#PhoneWork") && (qs("#PhoneWork").value = String(phoneWork));
    if (mobile != null) qs("#Mobile") && (qs("#Mobile").value = String(mobile));
    if (faxNo != null) qs("#FaxNo") && (qs("#FaxNo").value = String(faxNo));

    if (city != null) setSelectValue(qs("#City"), city);
    if (country != null) setSelectValue(qs("#Country"), country);

    if (contactPerson != null) qs("#ContactPerson") && (qs("#ContactPerson").value = String(contactPerson));
    if (contactPersonName != null) qs("#ContactPersonName") && (qs("#ContactPersonName").value = String(contactPersonName));
    if (products != null) qs("#ProductsDealingWith") && (qs("#ProductsDealingWith").value = String(products));

    if (createdBy != null) qs("#CreatedBy") && (qs("#CreatedBy").value = String(createdBy));
    if (createdOn != null) qs("#CreatedOn") && (qs("#CreatedOn").value = String(createdOn));
    if (modifiedBy != null) qs("#ModifiedBy") && (qs("#ModifiedBy").value = String(modifiedBy));
    if (modifiedOn != null) qs("#ModifiedOn") && (qs("#ModifiedOn").value = String(modifiedOn));
    if (supervisedBy != null) qs("#SupervisedBy") && (qs("#SupervisedBy").value = String(supervisedBy));
    if (supervisedOn != null) qs("#SupervisedOn") && (qs("#SupervisedOn").value = String(supervisedOn));

    state.lastLoadedRow = { ...row };
  }

  function clearFormData(opts = {}) {
    const form = qs("#maintain-vendors-form");
    if (!form) return;
    const keepId = opts.keepId !== false;
    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        if (!keepId && (el.id === "VendorId" || el.name === "VendorId")) {
          el.value = "";
        }
        return;
      }
      if (el.type === "checkbox" || el.type === "radio") {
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
    state.lastLoadedRow = null;
  }

  function clearFormForAdd() {
    const keepId = qs("#VendorId")?.value?.trim() || "";
    clearFormData({ keepId: true });
    if (qs("#VendorId")) qs("#VendorId").value = keepId;
    state.canAddFromId = !!keepId;
  }

  async function ensureServicesLoaded() {
    if (!window.ServiceLoader) throw new Error("ServiceLoader missing");
    await window.ServiceLoader.loadCore();
    await window.ServiceLoader.loadStaticDataService();
    // Best-effort: load lookups for City/Country selects.
    try {
      await populateLookups();
    } catch {
      // ignore
    }
    if (!window.StaticDataService?.getVendors) throw new Error("StaticDataService.getVendors is not available");
    if (!window.StaticDataService?.addEditVendors) throw new Error("StaticDataService.addEditVendors is not available");
    if (!window.StaticDataService?.getContactPerson) {
      throw new Error("StaticDataService.getContactPerson is not available");
    }
  }

  function buildSavePayload() {
    const vendorId = qs("#VendorId")?.value?.trim() || "";
    if (!vendorId) throw new Error("Vendor ID is required");

    const bankId = getBankId();
    const operatorId = (getOperatorId() || "").trim();
    if (!operatorId || operatorId === "web_portal") {
      throw new Error("Operator ID is required for save (CreatedBy).");
    }

    // IMPORTANT: Keep RequestData minimal to avoid backend "too many arguments".
    // (Some OldAPI procs reject unknown keys.)
    const existingCreatedBy = qs("#CreatedBy")?.value?.trim() || "";
    const existingCreatedOn = qs("#CreatedOn")?.value?.trim() || "";
    const existingModifiedOn = qs("#ModifiedOn")?.value?.trim() || "";

    const payload = {
      BankID: bankId || "",
      VendorID: vendorId,
      VendorName: qs("#Name")?.value?.trim() || "",
      Address1: qs("#Address1")?.value?.trim() || "",
      Address2: qs("#Address2")?.value?.trim() || "",
      CityID: qs("#City")?.value?.trim() || "",
      CountryID: qs("#Country")?.value?.trim() || "",
      ZipCode: qs("#ZipCode")?.value?.trim() || "",
      Phone1: qs("#PhoneHome")?.value?.trim() || "",
      Phone2: qs("#PhoneWork")?.value?.trim() || "",
      Mobile: qs("#Mobile")?.value?.trim() || "",
      Email: qs("#EmailId")?.value?.trim() || "",
      Fax: qs("#FaxNo")?.value?.trim() || "",
      ContactPersonID: qs("#ContactPerson")?.value?.trim() || "",
      ContactPersonName: qs("#ContactPersonName")?.value?.trim() || "",
      ProductDetails: qs("#ProductsDealingWith")?.value?.trim() || "",

      // Backend contract uses audit operator fields rather than OperatorID.
      // For UPDATE, preserve CreatedBy/CreatedOn from the loaded record to avoid concurrency/ownership issues.
      CreatedBy: state.mode === MODES.ADD ? operatorId : existingCreatedBy,
      CreatedOn: state.mode === MODES.ADD ? "" : existingCreatedOn,
      ModifiedBy: operatorId,
      ModifiedOn: state.mode === MODES.ADD ? "" : existingModifiedOn,
      SupervisedBy: qs("#SupervisedBy")?.value?.trim() || "",
      NewRecord: state.mode === MODES.ADD ? 1 : 0,
    };

    if (state.mode === MODES.UPDATE && !payload.CreatedBy) {
      // If the record wasn't loaded properly, updating is unsafe.
      throw new Error("Load the record (View/Search) before editing.");
    }

    if (!payload.BankID) {
      console.warn("[MaintainVendors] Missing BankID for save", payload);
    }

    return payload;
  }

  async function populateContactPersonName() {
    const id = qs("#ContactPerson")?.value?.trim() || "";
    const nameEl = qs("#ContactPersonName");
    if (!id) {
      if (nameEl && state.mode !== MODES.VIEW) nameEl.value = "";
      return;
    }

    try {
      await ensureServicesLoaded();
      const resp = await window.StaticDataService.getContactPerson(id, 0);
      if (resp && typeof resp.success === "boolean" && !resp.success) {
        if (nameEl) nameEl.value = "";
        return;
      }

      const payload = resp?.data ?? resp?.Details ?? resp;
      const row = extractRow(payload);
      const nm =
        pickValue(row, ["ContactPersonName", "Name", "FullName"], ["contactpersonname", "name"]) ??
        "";
      if (nameEl) nameEl.value = nm ? String(nm) : "";
    } catch (e) {
      console.warn("[MaintainVendors] Contact person lookup failed", e);
    }
  }

  function getActionButtons() {
    return {
      view: qs('[data-shell-mode="View"]'),
      add: qs('[data-shell-mode="Add"]'),
      edit: qs('[data-shell-mode="Update"]'),
      del: qs('[data-mv-action="delete"]'),
      save: qs('[data-mv-action="save"]'),
      cancel: qs('[data-mv-action="cancel"]'),
      search: qs('[data-mv-action="search"]'),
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

  async function handleViewOrSearch() {
    if (state.isBusy) return;
    const id = qs("#VendorId")?.value?.trim() || "";
    if (!id) {
      setToast("Enter Vendor ID.", "warning");
      return;
    }

    state.isBusy = true;
    setToast("Loading...", "info");
    try {
      persistContextFromEnvironment();
      persistContextFromSession();
      await ensureServicesLoaded();

      const bankId = getBankId();
      const ourBranchId = getBranchId();
      const operatorId = getOperatorId();

      if (!bankId || !ourBranchId) {
        console.warn("[MaintainVendors] Missing context", {
          BankID: bankId,
          OurBranchID: ourBranchId,
          OperatorID: operatorId,
        });
        setToast(
          "Bank ID / Our Branch ID missing — configure Environment defaults or login to load session context.",
          "warning"
        );
      }

      const resp = await window.StaticDataService.getVendors({
        BankID: bankId,
        OurBranchID: ourBranchId,
        VendorID: id,
        OperatorID: operatorId,
        Direction: 0,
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
      if (DEBUG) {
        console.debug("[MaintainVendors] resp=", resp);
        console.debug("[MaintainVendors] payload keys=", payload && typeof payload === "object" ? Object.keys(payload) : typeof payload);
        console.debug("[MaintainVendors] selected row=", row);
      }
      if (!row) {
        console.warn("[MaintainVendors] Record not found (row extraction returned null)", {
          request: {
            BankID: bankId,
            OurBranchID: ourBranchId,
            VendorID: id,
            OperatorID: operatorId,
            Direction: 0,
          },
          response: resp,
          payload,
        });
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

    const form = qs("#maintain-vendors-form");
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

    const saveBtn = qs('[data-mv-action="save"]');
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
          const id = qs("#VendorId")?.value?.trim() || "";
          if (id) {
            await handleViewOrSearch();
            return;
          }
          setMode(MODES.VIEW);
          return;
        }

        if (nextMode === MODES.ADD) {
          const id = qs("#VendorId")?.value?.trim() || "";
          if (!id) {
            setToast("Enter Vendor ID first.", "warning");
            return;
          }
          if (!state.canAddFromId) {
            setToast("Click View/Search first to confirm it doesn't exist.", "warning");
            return;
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
    const { save, cancel, del, search, view } = getActionButtons();

    search?.addEventListener("click", () => void handleViewOrSearch());
    view?.addEventListener("click", () => void handleViewOrSearch());

    qs("#VendorId")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleViewOrSearch();
      }
    });

    const contactBtn = qs('button[aria-label="Search contact person"]');
    contactBtn?.addEventListener("click", () => void populateContactPersonName());

    qs("#ContactPerson")?.addEventListener("blur", () => void populateContactPersonName());
    qs("#ContactPerson")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        populateContactPersonName();
      }
    });

    save?.addEventListener("click", async () => {
      if (state.isBusy) return;
      if (state.mode === MODES.VIEW) return;

      state.isBusy = true;
      setToast("Saving...", "info");
      try {
        await ensureServicesLoaded();
        const payload = buildSavePayload();

        const resp = await window.StaticDataService.addEditVendors(payload);
        if (DEBUG) {
          console.debug("[MaintainVendors] save payload=", payload);
          console.debug("[MaintainVendors] save resp=", resp);
        }
        if (resp && typeof resp.success === "boolean" && !resp.success) {
          const msg = resp.message || "Save failed.";
          const code = resp.code ? ` (${resp.code})` : "";
          setToast(`${msg}${code}`, "danger");

          // Common concurrency message from legacy procs.
          const m = String(msg || "").toLowerCase();
          if (m.includes("another user") || m.includes("already done") || m.includes("already updated") || m.includes("concurrent")) {
            // Refresh to latest.
            try {
              setMode(MODES.VIEW);
              await handleViewOrSearch();
              setToast("Record changed by another user. Reloaded latest — try Edit again.", "warning");
            } catch {
              // ignore
            }
          }
          return;
        }

        // On success, switch to view and reload record.
        state.hasLoaded = true;
        state.canAddFromId = false;
        setMode(MODES.VIEW);
        setToast("Saved.", "success");
        await handleViewOrSearch();
      } catch (e) {
        console.error(e);
        setToast(e?.message || "Save failed.", "danger");
      } finally {
        state.isBusy = false;
        updateActionButtons();
      }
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

  function bindNav() {
    const prevBtn = qs('[data-mv-nav="prev"]');
    const nextBtn = qs('[data-mv-nav="next"]');

    prevBtn?.addEventListener("click", () => {
      // Placeholder (no dataset paging in this demo)
    });

    nextBtn?.addEventListener("click", () => {
      // Placeholder (no dataset paging in this demo)
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    bindNav();
    setMode(MODES.VIEW);
    updateActionButtons();

    // Seed default Bank/Branch context early (if configured).
    try {
      persistContextFromEnvironment();
      persistContextFromSession();
    } catch {
      // ignore
    }

    // Preload lookup dropdown options early.
    try {
      void populateLookups();
    } catch {
      // ignore
    }

    // Best-effort preload.
    try {
      void ensureServicesLoaded();
    } catch {
      // ignore
    }
  });
})();
