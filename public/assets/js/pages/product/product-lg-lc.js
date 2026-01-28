(function (global) {
  if (global.__ProductLgLcLoaded) {
    console.warn("product-lg-lc.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__ProductLgLcLoaded = true;

  const MODES = {
    VIEW: "view",
    ADD: "add",
    EDIT: "edit"
  };

  const setFeedback = (message, variant = "info") => {
    const node = document.getElementById("plglcFeedback");
    if (!node) return;
    if (!message) {
      node.className = "alert d-none mb-2";
      node.textContent = "";
      return;
    }
    node.className = `alert alert-${variant} mb-2`;
    node.textContent = message;
  };

  const setModeLabel = (mode) => {
    const label = document.querySelector("[data-plglc-mode-label]");
    if (!label) return;
    label.textContent = mode === MODES.ADD ? "Add" : mode === MODES.EDIT ? "Edit" : "View";
  };

  const setHeader = ({ title, subtitle }) => {
    const titleEl = document.querySelector("[data-plglc-title]");
    const subtitleEl = document.querySelector("[data-plglc-subtitle]");
    if (titleEl && typeof title === "string") titleEl.textContent = title;
    if (subtitleEl && typeof subtitle === "string") subtitleEl.textContent = subtitle;
  };

  const openDataEntryPage = ({ title, src }) => {
    const modalEl = document.getElementById("productDataEntryModal");
    const titleEl = document.getElementById("productDataEntryModalTitle");
    const iframeEl = document.getElementById("productDataEntryIframe");
    const bootstrapLib = window.bootstrap;

    if (!modalEl || !iframeEl || !bootstrapLib?.Modal) {
      setFeedback("Data Entry popup is unavailable on this page.", "warning");
      return null;
    }

    const instance = bootstrapLib.Modal.getOrCreateInstance(modalEl);
    if (titleEl) titleEl.textContent = title;
    iframeEl.title = title;
    iframeEl.src = src;
    instance.show();
    return instance;
  };

  const toggleFormEnabled = (form, enabled) => {
    if (!form) return;
    const fields = Array.from(form.querySelectorAll("input, select, textarea"));
    fields.forEach((field) => {
      if (field.readOnly) return;
      if (field.closest("[data-always-enabled]")) return;
      field.disabled = !enabled;
    });
  };

  const getSessionValue = (session, ...keys) => {
    if (!session) return "";
    for (const key of keys) {
      const value = session[key];
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        return String(value).trim();
      }
    }
    return "";
  };

  const normalizeKey = (value) => {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  };

  const coerceBoolean = (value) => {
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value === 1;
    const text = String(value ?? "").trim().toLowerCase();
    return text === "y" || text === "yes" || text === "true" || text === "1";
  };

  const buildRecordIndex = (record) => {
    const index = new Map();
    if (!record || typeof record !== "object") return index;
    Object.keys(record).forEach((key) => {
      index.set(normalizeKey(key), key);
    });
    return index;
  };

  const bindRecordToForm = (form, record, keyMap = {}) => {
    if (!form || !record || typeof record !== "object") return;

    const recordIndex = buildRecordIndex(record);
    const fields = Array.from(form.querySelectorAll("input, select, textarea"));

    fields.forEach((field) => {
      const rawKey = field.id || field.name;
      if (!rawKey) return;
      const mappedRecordKey = keyMap[rawKey] || keyMap[field.id] || keyMap[field.name] || null;
      const recordKey = mappedRecordKey
        ? recordIndex.get(normalizeKey(mappedRecordKey))
        : recordIndex.get(normalizeKey(rawKey));
      if (!recordKey) return;

      const value = record[recordKey];

      if (field.type === "checkbox") {
        field.checked = coerceBoolean(value);
        return;
      }

      if (field.tagName === "SELECT") {
        const nextValue = value == null ? "" : String(value);
        const optionExists = Array.from(field.options).some((opt) => opt.value === nextValue);
        if (!optionExists && nextValue !== "") {
          const opt = document.createElement("option");
          opt.value = nextValue;
          opt.textContent = nextValue;
          field.appendChild(opt);
        }
        field.value = nextValue;
        return;
      }

      field.value = value == null ? "" : String(value);
    });
  };

  const ensureBlankOption = (selectEl) => {
    if (!selectEl || selectEl.tagName !== "SELECT") return;
    const hasBlank = Array.from(selectEl.options).some((o) => o.value === "");
    if (hasBlank) return;
    const blank = document.createElement("option");
    blank.value = "";
    blank.textContent = "--Select--";
    selectEl.insertBefore(blank, selectEl.firstChild);
  };

  const upsertSelectOptions = (selectEl, values, { includeBlank = true } = {}) => {
    if (!selectEl || selectEl.tagName !== "SELECT") return;
    const existing = new Set(Array.from(selectEl.options).map((o) => o.value));

    if (includeBlank) {
      ensureBlankOption(selectEl);
      existing.add("");
    }

    (values || []).forEach((value) => {
      const v = value == null ? "" : String(value);
      if (v === "" || existing.has(v)) return;
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      selectEl.appendChild(opt);
      existing.add(v);
    });
  };

  const setSelectOptions = (selectEl, options, { keepExisting = false, includeBlank = true } = {}) => {
    if (!selectEl || selectEl.tagName !== "SELECT") return;

    if (!keepExisting) {
      const blank = Array.from(selectEl.options).find((o) => o.value === "");
      selectEl.innerHTML = "";
      if (blank) {
        selectEl.appendChild(blank);
      }
    }

    if (includeBlank) ensureBlankOption(selectEl);

    const existing = new Set(Array.from(selectEl.options).map((o) => o.value));
    (options || []).forEach((optLike) => {
      const value = optLike?.value == null ? "" : String(optLike.value);
      if (value === "" || existing.has(value)) return;
      const label = optLike?.label != null && String(optLike.label).trim() !== "" ? String(optLike.label) : value;
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = label;
      selectEl.appendChild(opt);
      existing.add(value);
    });
  };

  const parseSystemCodeOptions = (rows) => {
    const list = Array.isArray(rows) ? rows : rows ? [rows] : [];
    return list
      .map((row) => ({
        value: row?.SubCodeID,
        label: row?.CodeDescription,
        order: row?.DisplayOrder ?? 0
      }))
      .filter((o) => o.value != null && String(o.value).trim() !== "")
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  };

  const formatDateISO = (value) => {
    if (!value) return "";
    const text = String(value);
    const match = text.match(/^\d{4}-\d{2}-\d{2}/);
    return match ? match[0] : text;
  };

  const formatDateDisplay = (value) => {
    const iso = formatDateISO(value);
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    const [yyyy, mm, dd] = iso.split("-");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthIdx = Math.max(0, Math.min(11, Number(mm) - 1));
    return `${dd}/${months[monthIdx]}/${yyyy}`;
  };

  const ensureSelectValue = (selectEl, value, { label } = {}) => {
    if (!selectEl || selectEl.tagName !== "SELECT") return;
    const v = value == null ? "" : String(value);
    if (v === "") return;
    const exists = Array.from(selectEl.options).some((o) => o.value === v);
    if (exists) return;
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = label != null && String(label).trim() !== "" ? String(label) : v;
    selectEl.appendChild(opt);
  };

  const extractId = (raw) => {
    const text = String(raw || "").trim();
    if (!text) return "";
    // Supports inputs like: "ELCG" or "ELCG - Export LC GBP"
    const first = text.split(/\s+-\s+|\s+\|\s+|\s+/)[0];
    return String(first || "").trim();
  };

  const populateFromStructuredResponse = (form, response) => {
    const payload = response?.data && typeof response.data === "object" ? response.data : response;

    const mainRecord =
      (Array.isArray(payload?.Details01) ? payload.Details01[0] : null) ||
      (payload?.Details01 && typeof payload.Details01 === "object" ? payload.Details01 : null);

    if (!mainRecord) {
      return { ok: false, message: "No product record found in Details01." };
    }

    // Drop-down list: Customer Restriction (Details02)
    const customerRestrictionValues = Array.isArray(payload?.Details02)
      ? payload.Details02.map((row) => row?.CustomerRestrictionID).filter(Boolean)
      : [];
    upsertSelectOptions(document.getElementById("CustomerRestriction"), customerRestrictionValues);

    // Ensure selects can accept values returned by API even if not preloaded
    upsertSelectOptions(document.getElementById("ProductTypes"), [mainRecord.ProductTypeID]);
    upsertSelectOptions(document.getElementById("ProductCategory"), [mainRecord.ProductCategoryID]);
    upsertSelectOptions(document.getElementById("AccountClassId"), [mainRecord.ProductClassID]);
    upsertSelectOptions(document.getElementById("ContractType"), [mainRecord.ContractType]);
    upsertSelectOptions(document.getElementById("AccountingRule"), [mainRecord.AccountingRuleID]);
    upsertSelectOptions(document.getElementById("AccrualFrequency"), [mainRecord.AccrualFrequency]);
    upsertSelectOptions(document.getElementById("IncoTerms"), [mainRecord.INCOTerms]);
    upsertSelectOptions(document.getElementById("IccApplicableRules"), [mainRecord.ICCApplicableRules]);
    const validFromIso = formatDateISO(mainRecord.ValidFrom);
    const validToIso = formatDateISO(mainRecord.ValidTo);
    ensureSelectValue(document.getElementById("ValidFrom"), validFromIso, { label: formatDateDisplay(validFromIso) });
    ensureSelectValue(document.getElementById("ValidTo"), validToIso, { label: validToIso ? formatDateDisplay(validToIso) : "" });

    // Map API keys to existing form field ids
    const keyMap = {
      Product: "ProductID",
      ProductTypes: "ProductTypeID",
      ProductCategory: "ProductCategoryID",
      AccountClassId: "ProductClassID",
      Currency: "CurrencyID",
      ValidFrom: "ValidFrom",
      ValidTo: "ValidTo",
      AccountingRule: "AccountingRuleID",
      ContractType: "ContractType",
      IncoTerms: "INCOTerms",
      IccApplicableRules: "ICCApplicableRules",
      AccrualFrequency: "AccrualFrequency",

      // Checkboxes use different ids than API fields
      IsExpiryAdviseRequired: "ExpiryAdvice",
      IsCloseAdviceRequired: "CloseAdvice",
      IsConfirmationRequired: "Confirmation"
    };

    // Bind most fields
    bindRecordToForm(form, mainRecord, keyMap);

    // Set select values
    const validFromEl = document.getElementById("ValidFrom");
    if (validFromEl && validFromEl.tagName === "SELECT") validFromEl.value = validFromIso;
    const validToEl = document.getElementById("ValidTo");
    if (validToEl && validToEl.tagName === "SELECT") validToEl.value = validToIso;

    // Populate extra display fields to match legacy UI
    const productDescEl = document.getElementById("ProductDescription");
    if (productDescEl) productDescEl.value = mainRecord.Description == null ? "" : String(mainRecord.Description);
    const currencyEl = document.getElementById("Currency");
    if (currencyEl) currencyEl.value = mainRecord.CurrencyID == null ? "" : String(mainRecord.CurrencyID);
    const currencyNameEl = document.getElementById("CurrencyName");
    if (currencyNameEl) currencyNameEl.value = mainRecord.CurrencyName == null ? "" : String(mainRecord.CurrencyName);

    // Format audit date fields similar to screenshot
    ["CreatedOn", "ModifiedOn", "SupervisedOn"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const v = mainRecord[id];
      if (v != null && String(v).trim() !== "") {
        el.value = formatDateDisplay(v);
      }
    });

    // Customer Restriction: set if main record contains it (some procs do)
    if (mainRecord.CustomerRestrictionID) {
      const crEl = document.getElementById("CustomerRestriction");
      if (crEl && crEl.tagName === "SELECT") crEl.value = String(mainRecord.CustomerRestrictionID);
    }

    return { ok: true, record: mainRecord };
  };

  const setActionState = ({ canAdd, canEdit, canDelete, canSave, canCancel }) => {
    const addBtn = document.querySelector("[data-plglc-action='add']");
    const editBtn = document.querySelector("[data-plglc-action='edit']");
    const deleteBtn = document.querySelector("[data-plglc-action='delete']");
    const saveBtn = document.querySelector("[data-plglc-action='save']");
    const cancelBtn = document.querySelector("[data-plglc-action='cancel']");

    if (addBtn) addBtn.disabled = !canAdd;
    if (editBtn) editBtn.disabled = !canEdit;
    if (deleteBtn) deleteBtn.disabled = !canDelete;
    if (saveBtn) saveBtn.disabled = !canSave;
    if (cancelBtn) cancelBtn.disabled = !canCancel;
  };

  const init = () => {
    const form = document.getElementById("product-lg-lc-form");
    if (!form) return;

    let hasLoadedRecord = false;

    // Match Deposit Maintenance: collapsible left nav sections.
    document.querySelectorAll(".cm-dataentry-toggle[aria-controls]").forEach((toggle) => {
      toggle.addEventListener("click", () => {
        const targetId = toggle.getAttribute("aria-controls");
        if (!targetId) return;

        const list = document.getElementById(targetId);
        if (!list) return;

        const isExpanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!isExpanded));
        list.classList.toggle("is-collapsed", isExpanded);
      });
    });

    // Match Deposit Maintenance: clear iframe when modal closes.
    const productDataEntryModalEl = document.getElementById("productDataEntryModal");
    const productDataEntryIframeEl = document.getElementById("productDataEntryIframe");
    productDataEntryModalEl?.addEventListener("hidden.bs.modal", () => {
      if (productDataEntryIframeEl) productDataEntryIframeEl.src = "about:blank";
    });

    const setActiveNav = (key) => {
      const items = Array.from(document.querySelectorAll(".cm-legacy-nav__item[data-plglc-dataentry]"));
      if (!items.length) return;
      items.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.plglcDataentry === key));
    };

    const applyMode = (mode) => {
      form.dataset.plglcMode = mode;
      setModeLabel(mode);
      setFeedback(null);

      if (mode === MODES.VIEW) {
        toggleFormEnabled(form, false);
        setActionState({
          canAdd: false,
          canEdit: hasLoadedRecord,
          canDelete: hasLoadedRecord,
          canSave: false,
          canCancel: false
        });
        return;
      }

      toggleFormEnabled(form, true);
      if (mode === MODES.ADD) {
        setActionState({ canAdd: false, canEdit: false, canDelete: false, canSave: true, canCancel: true });
        return;
      }

      setActionState({ canAdd: false, canEdit: false, canDelete: hasLoadedRecord, canSave: true, canCancel: true });
    };

    const viewBtn = document.querySelector("[data-plglc-action='view']");
    const addBtn = document.querySelector("[data-plglc-action='add']");
    const editBtn = document.querySelector("[data-plglc-action='edit']");
    const deleteBtn = document.querySelector("[data-plglc-action='delete']");
    const saveBtn = document.querySelector("[data-plglc-action='save']");
    const cancelBtn = document.querySelector("[data-plglc-action='cancel']");
    const prevBtn = document.querySelector("[data-plglc-action='prev']");
    const nextBtn = document.querySelector("[data-plglc-action='next']");

    const fetchProduct = async () => {
      if (!global.ServiceLoader?.loadProductLgLcService) {
        setFeedback("Service loader is not available on this page.", "warning");
        return;
      }

      const productId = extractId(document.getElementById("Product")?.value);
      if (!productId) {
        setFeedback("Enter a Product ID first.", "warning");
        return;
      }

      setFeedback("Loading product...", "info");

      await global.ServiceLoader.loadProductLgLcService();

      if (!global.ProductLgLcService?.getProduct) {
        setFeedback("ProductLgLcService failed to load.", "danger");
        return;
      }

      const session = global.AuthService?.getSession?.() || null;

      const requestData = {
        BankID:"00",
        OurBranchID: "1201",
        ProductID: productId,
        OperatorID: 'JOY_WANJA',
        Direction: "0"
      };
      console.log("ProductLgLcService.getProduct request", requestData);

      const response = await global.ProductLgLcService.getProduct(requestData);
      global.__plglcLastGetProductResponse = response;

      console.log("ProductLgLcService.getProduct response", response.data);
      if (!response?.success) {
        hasLoadedRecord = false;
        setFeedback(response?.message || "Failed to load product.", "danger");
        applyMode(MODES.VIEW);
        return;
      }

      hasLoadedRecord = true;
      const result = populateFromStructuredResponse(form, response);
      if (!result.ok) {
        hasLoadedRecord = false;
        setFeedback(result.message || "Could not populate form from server response.", "warning");
        applyMode(MODES.VIEW);
        return;
      }
      setFeedback("Product loaded.", "success");
      applyMode(MODES.VIEW);

      if (global.CoreBankingConfig?.enableLogging) {
        console.info("[ProductLgLc] GetProduct response", response);
      }
    };

    const populateDropdowns = async () => {
      if (!global.ServiceLoader?.loadLookupService) {
        return;
      }

      await global.ServiceLoader.loadLookupService();
      if (!global.LookupService?.getSystemCode) {
        return;
      }

      const loadCodes = async (codeCandidates = []) => {
        for (const codeId of codeCandidates) {
          try {
            const resp = await global.LookupService.getSystemCode({ CodeID: codeId });
            if (!resp?.success) continue;

            // lookupService.getSystemCode() normalizes data into resp.data
            const options = parseSystemCodeOptions(resp.data);
            if (options.length) return options;
          } catch (error) {
            // ignore and try next
          }
        }
        return [];
      };

      // Only fill selects that are currently “empty” (placeholder-only), to avoid overwriting hardcoded lists.
      const isPlaceholderOnly = (selectEl) => {
        if (!selectEl || selectEl.tagName !== "SELECT") return false;
        const nonBlank = Array.from(selectEl.options).filter((o) => o.value !== "");
        return nonBlank.length === 0;
      };

      // Always refresh ProductTypes from system codes so labels match legacy UI
      const productTypesEl = document.getElementById("ProductTypes");
      if (productTypesEl) {
        const opts = await loadCodes(["ProductTypeID", "ProductTypes", "ProductType"]);
        if (opts.length) {
          setSelectOptions(productTypesEl, opts, { keepExisting: false });
        }
      }

      const accountingRuleEl = document.getElementById("AccountingRule");
      if (isPlaceholderOnly(accountingRuleEl)) {
        const opts = await loadCodes(["AccountingRuleID", "AccountingRule"]);
        setSelectOptions(accountingRuleEl, opts);
      }

      const productCategoryEl = document.getElementById("ProductCategory");
      if (isPlaceholderOnly(productCategoryEl)) {
        const opts = await loadCodes(["ProductCategoryID", "ProductCategory"]);
        setSelectOptions(productCategoryEl, opts);
      }

      const accountClassEl = document.getElementById("AccountClassId");
      if (isPlaceholderOnly(accountClassEl)) {
        const opts = await loadCodes(["ProductClassID", "AccountClassID", "AccountClassId"]);
        setSelectOptions(accountClassEl, opts);
      }

      const customerRestrictionEl = document.getElementById("CustomerRestriction");
      if (isPlaceholderOnly(customerRestrictionEl)) {
        const opts = await loadCodes(["CustomerRestrictionID", "CustomerRestriction"]);
        setSelectOptions(customerRestrictionEl, opts);
      }

      const contractTypeEl = document.getElementById("ContractType");
      if (isPlaceholderOnly(contractTypeEl)) {
        const opts = await loadCodes(["ContractTypeID", "ContractType"]);
        setSelectOptions(contractTypeEl, opts);
      }

      const incoTermsEl = document.getElementById("IncoTerms");
      if (isPlaceholderOnly(incoTermsEl)) {
        const opts = await loadCodes(["INCOTermsID", "INCOTerms", "IncoTerms"]);
        setSelectOptions(incoTermsEl, opts);
      }

      const accrualFreqEl = document.getElementById("AccrualFrequency");
      if (isPlaceholderOnly(accrualFreqEl)) {
        const opts = await loadCodes(["AccrualFrequencyID", "AccrualFrequency"]);
        setSelectOptions(accrualFreqEl, opts);
      }

      const iccRulesEl = document.getElementById("IccApplicableRules");
      // Keep the hardcoded “UCP Latest Version” option if present.
      if (iccRulesEl) {
        const opts = await loadCodes(["ICCApplicableRulesID", "ICCApplicableRules"]);
        setSelectOptions(iccRulesEl, opts, { keepExisting: true });
      }
    };

    viewBtn?.addEventListener("click", () => {
      applyMode(MODES.VIEW);
      fetchProduct();
    });
    addBtn?.addEventListener("click", () => applyMode(MODES.ADD));
    editBtn?.addEventListener("click", () => applyMode(MODES.EDIT));

    deleteBtn?.addEventListener("click", () => {
      setFeedback("Delete is not wired yet (UI only).", "warning");
    });

    saveBtn?.addEventListener("click", () => {
      setFeedback("Saved (UI stub). Hook this to your API when ready.", "success");
      applyMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setFeedback("Cancelled (UI stub).", "info");
      applyMode(MODES.VIEW);
    });

    prevBtn?.addEventListener("click", () => {
      setFeedback("Previous is not wired yet (UI only).", "warning");
    });

    nextBtn?.addEventListener("click", () => {
      setFeedback("Next is not wired yet (UI only).", "warning");
    });

    document.querySelectorAll("[data-plglc-search]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setFeedback("Search is not wired yet (UI only).", "warning");
      });
    });

    const dataEntryPages = {
      "gl-interface": {
        title: "Product GL Interface",
        src: "../data-entry/product-gl-interface.html"
      },
      documents: {
        title: "Product Documents",
        src: "../data-entry/product-documents.html"
      },
      udf: {
        title: "User Defined Fields",
        src: "../data-entry/product-udf.html"
      },
      charges: {
        title: "Product Charges",
        src: "../data-entry/product-charges.html"
      }
    };

    document.querySelectorAll(".cm-legacy-nav__item[data-plglc-dataentry]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.plglcDataentry;
        setActiveNav(key);

        const page = dataEntryPages[key];
        if (!page) {
          setFeedback("This submenu section is not wired yet (UI only).", "info");
          return;
        }

        setFeedback(null);
        openDataEntryPage(page);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
    });

    // Default state in legacy screenshot: View enabled, others disabled.
    applyMode(MODES.VIEW);
    setActiveNav("gl-interface");
    setHeader({ title: "Product (LG,LC)", subtitle: "Maintain LG/LC product parameters." });

    // Best-effort: load dropdown options for selection fields.
    populateDropdowns().catch(() => {
      // Non-blocking; form can still load and View can still populate current values.
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
