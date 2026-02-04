(() => {
  if (window.__kairoInsurancePolicyPageLoaded) return;
  window.__kairoInsurancePolicyPageLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
    hasLoadedPolicy: false,
    canAddFromCurrentPolicyNo: false,
  };

  let inlineAlertAutoHideTimer = null;

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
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

  function showToast(message, { title = 'Validation', variant = 'danger', timeoutMs = 4500 } = {}) {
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

  function setToast(message, variant = 'success') {
    const inline = qs('[data-insurance-policy-alert]');
    const inlineText = qs('[data-insurance-policy-alert-text]', inline || undefined);
    const inlineClose = qs('[data-insurance-policy-alert-close]', inline || undefined);

    const msg = String(message ?? '').trim();

    const normalized = String(variant || '').toLowerCase();
    const alertClass =
      normalized === 'success'
        ? 'alert-success'
        : normalized === 'warning'
          ? 'alert-warning'
          : normalized === 'info'
            ? 'alert-info'
            : 'alert-danger';

    // Prefer the inline banner inside the section (matches Account Maintenance screenshot style)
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
        try {
          inline.classList.add('d-none');
          inline.setAttribute('hidden', '');
        } finally {
          inlineAlertAutoHideTimer = null;
        }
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

    const title =
      normalized === 'success'
        ? 'Success'
        : normalized === 'warning'
          ? 'Warning'
          : normalized === 'info'
            ? 'Info'
            : 'Validation';

    // styles.css defines only success/danger variants.
    const toastVariant = normalized === 'success' ? 'success' : normalized === 'danger' ? 'danger' : '';
    if (!msg) return;
    showToast(msg, { title, variant: toastVariant, timeoutMs: 4500 });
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

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function getOperatorId() {
    try {
      const session = window.AuthService?.getSession?.();
      return session?.operatorId || session?.operatorID || session?.name || "web_portal";
    } catch {
      return "web_portal";
    }
  }

  function formatMDY(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    return `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}/${date.getFullYear()}`;
  }

  function formatMDYHMS(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    return `${formatMDY(date)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
  }

  function isoToMDY(isoDateString) {
    const iso = String(isoDateString || "").trim();
    if (!iso) return "";
    // Accept YYYY-MM-DD or any parseable string.
    const parts = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (parts) {
      return `${parts[2]}/${parts[3]}/${parts[1]}`;
    }
    const dt = new Date(iso);
    if (!Number.isNaN(dt.getTime())) return formatMDY(dt);
    return iso;
  }

  function clearPolicyFormForAdd() {
    const form = qs("#insurance-policy-form");
    if (!form) return;
    const keepPolicyNo = qs("#PolicyNo")?.value || "";
    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        // Keep PolicyNo (and the search button) enabled. Preserve entered PolicyNo for Add.
        if (el.id === "PolicyNo" || el.name === "PolicyNo") el.value = keepPolicyNo;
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

    state.hasLoadedPolicy = false;
    // Still allow Add for the entered PolicyNo.
    state.canAddFromCurrentPolicyNo = !!keepPolicyNo;
  }

  function clearPolicyFormAll() {
    const form = qs("#insurance-policy-form");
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

    state.hasLoadedPolicy = false;
    state.canAddFromCurrentPolicyNo = false;
  }

  function buildAddEditRequestData() {
    const now = new Date();
    const policyNo = qs("#PolicyNo")?.value?.trim() || "";
    const policyDateIso = qs("#PolicyDate")?.value || "";

    const requestData = {
      PolicyNo: policyNo,
      PolicyDate: isoToMDY(policyDateIso),
      InsuranceCode: qs("#InsuranceCode")?.value?.trim() || "",
      Description: qs("#InsuranceCodeDesc")?.value?.trim() || "",
      CompanyID: qs("#InsuranceCompanyId")?.value?.trim() || "",
      CompanyName: qs("#InsuranceCompanyName")?.value?.trim() || "",
      Address: qs("#Address")?.value?.trim() || "",
      CityID: qs("#City")?.value?.trim() || "",
      Phone: qs("#Phone")?.value?.trim() || "",
      CountryID: qs("#Country")?.value?.trim() || "",
      CountryName: qs("#CountryName")?.value?.trim() || "",
      AgentName: qs("#AgentName")?.value?.trim() || "",
      Status: qs("#IsActive")?.checked ? 1 : 0,
      CreatedBy: qs("#CreatedBy")?.value?.trim() || getOperatorId(),
      CreatedOn: qs("#CreatedOn")?.value?.trim() || formatMDYHMS(now),
      ModifiedBy: getOperatorId(),
      ModifiedOn: formatMDYHMS(now),
      NewRecord: state.mode === MODES.ADD ? 1 : 0,
    };

    // In update mode, preserve existing CreatedOn if backend returned it.
    if (state.mode === MODES.UPDATE) {
      requestData.CreatedBy = qs("#CreatedBy")?.value?.trim() || requestData.CreatedBy;
      requestData.CreatedOn = qs("#CreatedOn")?.value?.trim() || requestData.CreatedOn;
    }

    return requestData;
  }

  function toISODate(value) {
    if (!value) return "";
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`;
    }

    const raw = String(value).trim();
    if (!raw) return "";

    // Already ISO-ish
    const iso = raw.match(/^\d{4}-\d{2}-\d{2}/);
    if (iso) return iso[0];

    // 01/19/2026 or 19/01/2026
    const slashed = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (slashed) {
      const a = Number(slashed[1]);
      const b = Number(slashed[2]);
      const year = Number(slashed[3]);
      // If first part > 12 it's definitely DD/MM; otherwise assume MM/DD (matches your RequestTime sample).
      const month = a > 12 ? b : a;
      const day = a > 12 ? a : b;
      return `${year}-${pad2(month)}-${pad2(day)}`;
    }

    // 19-Jan-2026 / 01-Jan-2026
    const named = raw.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
    if (named) {
      const day = Number(named[1]);
      const mon = named[2].toLowerCase();
      const year = Number(named[3]);
      const map = {
        jan: 1,
        feb: 2,
        mar: 3,
        apr: 4,
        may: 5,
        jun: 6,
        jul: 7,
        aug: 8,
        sep: 9,
        oct: 10,
        nov: 11,
        dec: 12,
      };
      const month = map[mon];
      if (month) return `${year}-${pad2(month)}-${pad2(day)}`;
    }

    // Last resort: let Date try
    const dt = new Date(raw);
    if (!Number.isNaN(dt.getTime())) {
      return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
    }

    return "";
  }

  function coerceBool(value) {
    if (typeof value === "boolean") return value;
    const s = String(value ?? "").trim().toLowerCase();
    return s === "1" || s === "true" || s === "y" || s === "yes" || s === "active";
  }

  function setSelectValue(selectEl, value) {
    if (!selectEl) return;
    const v = value == null ? "" : String(value);
    console.log(`Setting ${selectEl.id} to value:`, v);
    const options = Array.from(selectEl.options);
    console.log(`Current options for ${selectEl.id}:`, options.map(o => ({value: o.value, text: o.text})));
    const has = options.some((o) => o.value === v);
    console.log(`Has option with value ${v}:`, has);
    if (!has && v) {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      selectEl.appendChild(opt);
      console.log(`Added option for ${selectEl.id}:`, v);
    }
    selectEl.value = v;
    console.log(`Set ${selectEl.id}.value to:`, selectEl.value);
  }

  function applyPolicyDataToForm(data) {
    if (!data || typeof data !== "object") return;

    // Prefer keys that match element IDs.
    for (const [key, value] of Object.entries(data)) {
      let el = document.getElementById(key);
      if (!el) {
        // Handle ID suffixes for selects
        if (key === "CityID") el = document.getElementById("City");
        else if (key === "CountryID") el = document.getElementById("Country");
      }
      if (!el) continue;

      if (el.type === "date") {
        el.value = toISODate(value);
        continue;
      }

      if (el.type === "checkbox") {
        el.checked = coerceBool(value);
        continue;
      }

      if (el.tagName === "SELECT") {
        setSelectValue(el, value);
        continue;
      }

      el.value = value == null ? "" : String(value);
    }
  }

  function setActionButtonsEnabled(nextMode, { initial = false } = {}) {
    const viewBtn = qs('[data-shell-mode="View"]');
    const addBtn = qs('[data-shell-mode="Add"]');
    const updateBtn = qs('[data-shell-mode="Update"]');
    const saveBtn = qs('[data-insurance-policy-action="save"]');
    const cancelBtn = qs('[data-insurance-policy-action="cancel"]');
    const deleteBtn = qs('[data-insurance-policy-action="delete"]');

    const all = [viewBtn, addBtn, updateBtn, saveBtn, cancelBtn, deleteBtn].filter(Boolean);
    for (const b of all) setButtonDisabled(b, true);

    if (initial) {
      if (viewBtn) setButtonDisabled(viewBtn, false);
      return;
    }

    if (nextMode === MODES.VIEW) {
      if (viewBtn) setButtonDisabled(viewBtn, false);
      const canAdd = state.hasLoadedPolicy || state.canAddFromCurrentPolicyNo;
      // Per spec: Add/Edit only become available after a successful View/Search load.
      if (addBtn) setButtonDisabled(addBtn, !canAdd);
      if (updateBtn) setButtonDisabled(updateBtn, !state.hasLoadedPolicy);
      // Allow Cancel to act as a Clear button after a record is loaded OR a not-found lookup.
      if (cancelBtn) setButtonDisabled(cancelBtn, !canAdd);
      // Delete should only be available in Edit mode.
      if (deleteBtn) setButtonDisabled(deleteBtn, true);
      return;
    }

    if (nextMode === MODES.ADD || nextMode === MODES.UPDATE) {
      if (saveBtn) setButtonDisabled(saveBtn, false);
      if (cancelBtn) setButtonDisabled(cancelBtn, false);
      // Allow delete only when editing an existing loaded record.
      if (deleteBtn) setButtonDisabled(deleteBtn, !(state.hasLoadedPolicy && nextMode === MODES.UPDATE));
    }
  }

  function setMode(nextMode, { initial = false } = {}) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#insurance-policy-form");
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

    setActionButtonsEnabled(nextMode, { initial });

    if (!initial && nextMode === MODES.ADD) {
      clearPolicyFormForAdd();
    }
  }

  async function loadPolicyFromService({ intentLabel }) {
    const policyNo = qs("#PolicyNo")?.value?.trim();
    if (!policyNo) {
      setToast("Enter Policy No.", "warning");
      return;
    }

    const svc = window.StaticDataService;
    if (!svc?.getInsurancePolicy) {
      setToast("StaticDataService not loaded.", "danger");
      return;
    }

    try {
      setToast(`${intentLabel} policy...`, "info");
      const result = await svc.getInsurancePolicy(policyNo);
      if (!result?.success) {
        setToast(result?.message || "Policy lookup failed.", "danger");
        return;
      }

      const payload = result.data;
      const row = Array.isArray(payload) ? payload[0] : payload;
      if (!row) {
        state.hasLoadedPolicy = false;
        state.canAddFromCurrentPolicyNo = true;
        setMode(MODES.VIEW);
        setToast("No policy found. Click Add to create.", "warning");
        return;
      }

      applyPolicyDataToForm(row);
      setToast("Policy loaded.", "success");
      state.hasLoadedPolicy = true;
      state.canAddFromCurrentPolicyNo = false;
      setMode(MODES.VIEW);
    } catch (error) {
      console.error("Policy lookup failed", error);
      setToast("Policy lookup failed.", "danger");
    }
  }

  function bindModeButtons() {
    const viewBtn = qs('[data-shell-mode="View"]');
    const addBtn = qs('[data-shell-mode="Add"]');
    const updateBtn = qs('[data-shell-mode="Update"]');

    viewBtn?.addEventListener("click", async () => {
      // View mode should load data from the service
      await loadPolicyFromService({ intentLabel: "Loading" });
    });

    addBtn?.addEventListener("click", () => {
      setMode(MODES.ADD);
    });

    updateBtn?.addEventListener("click", () => {
      if (!state.hasLoadedPolicy) {
        setToast("Load a policy first.", "warning");
        return;
      }
      setMode(MODES.UPDATE);
    });
  }

  function bindActions() {
    const searchBtn = qs('[data-insurance-policy-action="search"]');
    const saveBtn = qs('[data-insurance-policy-action="save"]');
    const cancelBtn = qs('[data-insurance-policy-action="cancel"]');
    const deleteBtn = qs('[data-insurance-policy-action="delete"]');

    searchBtn?.addEventListener("click", async () => {
      await loadPolicyFromService({ intentLabel: "Searching" });
    });

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }

      const form = qs("#insurance-policy-form");
      if (form && !form.checkValidity()) {
        form.reportValidity?.();
        setToast("Please fill the required fields.", "warning");
        return;
      }

      const svc = window.StaticDataService;
      if (!svc?.addEditInsurancePolicy) {
        setToast("StaticDataService not loaded.", "danger");
        return;
      }

      (async () => {
        try {
          setToast("Saving policy...", "info");
          const requestData = buildAddEditRequestData();
          const result = await svc.addEditInsurancePolicy(requestData);
          if (!result?.success) {
            setToast(result?.message || "Save failed.", "danger");
            return;
          }

          setToast("Insurance Policy saved.", "success");
          state.hasLoadedPolicy = true;
          setMode(MODES.VIEW);

          // Refresh with latest server state (audit fields, normalized values), if available.
          const policyNo = requestData.PolicyNo;
          if (policyNo && svc.getInsurancePolicy) {
            const refresh = await svc.getInsurancePolicy(policyNo);
            const payload = refresh?.data;
            const row = Array.isArray(payload) ? payload[0] : payload;
            if (refresh?.success && row) applyPolicyDataToForm(row);
          }
        } catch (error) {
          console.error("Save failed", error);
          setToast("Save failed.", "danger");
        }
      })();
    });

    cancelBtn?.addEventListener("click", () => {
      clearPolicyFormAll();
      setToast("Cleared.", "info");
      // Return to initial View state (only View enabled).
      setMode(MODES.VIEW, { initial: true });
    });

    deleteBtn?.addEventListener("click", async () => {
      if (state.mode !== MODES.UPDATE) {
        setToast("Switch to Edit before deleting.", "warning");
        return;
      }

      const policyNo = qs("#PolicyNo")?.value?.trim();
      if (!policyNo) {
        setToast("Enter Policy No to delete.", "warning");
        return;
      }

      if (!state.hasLoadedPolicy) {
        setToast("Load the policy first.", "warning");
        return;
      }

      const ok = window.confirm(`Delete Insurance Policy '${policyNo}'?`);
      if (!ok) return;

      const svc = window.StaticDataService;
      if (!svc?.deleteInsurancePolicy) {
        setToast("StaticDataService not loaded.", "danger");
        return;
      }

      try {
        setToast("Deleting policy...", "info");
        const result = await svc.deleteInsurancePolicy(policyNo);
        if (!result?.success) {
          setToast(result?.message || "Delete failed.", "danger");
          return;
        }

        setToast("Insurance Policy deleted.", "success");
        clearPolicyFormAll();
        // Return to initial View state (only View enabled).
        setMode(MODES.VIEW, { initial: true });
      } catch (error) {
        console.error("Delete failed", error);
        setToast("Delete failed.", "danger");
      }
    });
  }

  async function loadServices() {
    const { ServiceLoader } = window;
    if (!ServiceLoader) {
      console.warn("ServiceLoader not found; running Insurance Policy page without service bootstrapping.");
      return;
    }

    await ServiceLoader.loadCore();
    await ServiceLoader.loadStaticDataService();
  }

  // Populate City and Country dropdowns using LookupService
  async function populateDropdowns() {
    console.log('populateDropdowns called');
    // Wait for LookupService to be available
    let tries = 0;
    while ((!window.LookupService) && tries < 10) {
      console.log('Waiting for LookupService, try:', tries);
      await new Promise(r => setTimeout(r, 100));
      tries++;
    }
    console.log('LookupService available:', !!window.LookupService);
    const citySelect = qs('#City');
    const countrySelect = qs('#Country');
    console.log('City select found:', !!citySelect);
    console.log('Country select found:', !!countrySelect);
    if (window.LookupService) {
      // Populate City
      if (citySelect) {
        try {
          const cityResponse = await window.LookupService.getSystemCode({ CodeID: "CityID" });
          console.log('City response:', cityResponse);
          if (cityResponse.success && cityResponse.data) {
            const cities = Array.isArray(cityResponse.data) ? cityResponse.data : [cityResponse.data];
            console.log('Cities data:', cities);
            console.log('First city row:', cities[0]);
            const options = cities.map(row => ({
              value: row.SubCodeID ?? row.id ?? row.value ?? row.CodeID ?? row.CityID ?? row.CountryID ?? '',
              label: row.CodeDescription ?? row.name ?? row.label ?? row.CityName ?? row.CountryName ?? ''
            })).filter(opt => opt.value && opt.label).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
            console.log('City options:', options);
            console.log('City options length:', options.length);
            citySelect.innerHTML = '<option value="" selected>--Select--</option>' +
              options.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('');
            console.log('City select innerHTML set');
          }
        } catch (e) {
          console.warn('Failed to load cities', e);
        }
      }
      // Populate Country
      if (countrySelect) {
        try {
          const countryResponse = await window.LookupService.getSystemCode({ CodeID: "CountryID" });
          console.log('Country response:', countryResponse);
          if (countryResponse.success && countryResponse.data) {
            const countries = Array.isArray(countryResponse.data) ? countryResponse.data : [countryResponse.data];
            console.log('Countries data:', countries);
            console.log('First country row:', countries[0]);
            const options = countries.map(row => ({
              value: row.SubCodeID ?? row.id ?? row.value ?? row.CodeID ?? row.CityID ?? row.CountryID ?? '',
              label: row.CodeDescription ?? row.name ?? row.label ?? row.CityName ?? row.CountryName ?? ''
            })).filter(opt => opt.value && opt.label).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
            console.log('Country options:', options);
            console.log('Country options length:', options.length);
            countrySelect.innerHTML = '<option value="" selected>--Select--</option>' +
              options.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('');
            console.log('Country select innerHTML set');
          }
        } catch (e) {
          console.warn('Failed to load countries', e);
        }
      }
    }
  }

  window.addEventListener("load", async () => {
    initSectionToggles();
    try {
      await loadServices();
      await populateDropdowns();
    } catch (error) {
      console.warn("Failed to load Insurance Policy services", error);
    }

    bindModeButtons();
    bindActions();
    // Per spec: on first load only View is active.
    setMode(MODES.VIEW, { initial: true });

    // If user changes PolicyNo, require a fresh lookup before enabling Add/Edit.
    const policyNoEl = qs("#PolicyNo");
    policyNoEl?.addEventListener("input", () => {
      state.hasLoadedPolicy = false;
      state.canAddFromCurrentPolicyNo = false;
      setMode(MODES.VIEW, { initial: true });
    });
  });
})();
