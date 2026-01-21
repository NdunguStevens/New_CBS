(function (global) {
  if (global.__ProductBranchDetailsLoaded) {
    console.warn("product-branch-details.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__ProductBranchDetailsLoaded = true;

  const MODES = {
    VIEW: "view",
    ADD: "add",
    EDIT: "edit"
  };

  const setFeedback = (message, variant = "info") => {
    const node = document.getElementById("pbdFeedback");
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
    const label = document.querySelector("[data-pbd-mode-label]");
    if (!label) return;
    const text = mode === MODES.ADD ? "Add" : mode === MODES.EDIT ? "Edit" : "View";
    label.textContent = text;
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

  const normalizeKey = (value) => {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  };

  const buildRecordIndex = (record) => {
    const index = new Map();
    if (!record || typeof record !== "object") return index;
    Object.keys(record).forEach((key) => {
      index.set(normalizeKey(key), key);
    });
    return index;
  };

  const coerceBoolean = (value) => {
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value === 1;
    const text = String(value ?? "").trim().toLowerCase();
    return text === "y" || text === "yes" || text === "true" || text === "1";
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

  const extractId = (value) => {
    const text = String(value ?? "").trim();
    if (!text) return "";
    // Common patterns: "AL" or "AL - Something" or "AL|Something"
    const match = text.match(/^([^\s\-|]+)\s*(?:-|\|)\s*.+$/);
    return match ? match[1].trim() : text;
  };

  const addSelectOptionIfMissing = (selectEl, value) => {
    if (!selectEl || selectEl.tagName !== "SELECT") return;
    const v = value == null ? "" : String(value);
    if (v === "") return;
    const exists = Array.from(selectEl.options).some((o) => o.value === v);
    if (exists) return;
    const opt = document.createElement("option");
    opt.value = v;
    // If it looks like a date/time, show a friendly label.
    opt.textContent = /^\d{4}-\d{2}-\d{2}/.test(v) ? formatDateDisplay(v) : v;
    selectEl.appendChild(opt);
  };

  const getMappedKeyCandidates = (keyMapValue) => {
    if (!keyMapValue) return [];
    if (Array.isArray(keyMapValue)) return keyMapValue;
    return [keyMapValue];
  };

  const findBestFuzzyKey = (recordIndex, normalizedFieldKey) => {
    // recordIndex: Map<normalizedKey, originalKey>
    const keys = Array.from(recordIndex.keys());
    const candidates = [];

    for (const normKey of keys) {
      if (!normKey) continue;
      if (normalizedFieldKey === normKey) continue;
      const containsEither = normalizedFieldKey.includes(normKey) || normKey.includes(normalizedFieldKey);
      if (!containsEither) continue;
      const score = Math.min(normKey.length, normalizedFieldKey.length);
      candidates.push({ normKey, score });
    }

    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    const second = candidates[1];

    // Guardrails: avoid accidental matches
    if (!best || best.score < 6) return null;
    if (second && second.score === best.score) return null;

    return recordIndex.get(best.normKey) || null;
  };

  const getUnprefixedKey = (rawKey) => {
    const text = String(rawKey || "");
    if (/^(Cr|Dr)[A-Z]/.test(text)) return text.slice(2);
    return "";
  };

  const bindRecordToForm = (form, record, keyMap = {}) => {
    if (!form || !record || typeof record !== "object") return;
    const recordIndex = buildRecordIndex(record);
    const fields = Array.from(form.querySelectorAll("input, select, textarea"));

    fields.forEach((field) => {
      const rawKey = field.id || field.name;
      if (!rawKey) return;

      const mapped = keyMap[rawKey] || keyMap[field.id] || keyMap[field.name] || null;
      const normalizedFieldKey = normalizeKey(rawKey);
      let recordKey = null;

      // 1) explicit mapping (can be multiple candidates)
      for (const candidate of getMappedKeyCandidates(mapped)) {
        const k = recordIndex.get(normalizeKey(candidate));
        if (k) {
          recordKey = k;
          break;
        }
      }

      // 2) direct match by field key
      if (!recordKey) {
        recordKey = recordIndex.get(normalizeKey(rawKey)) || null;
      }

      // 2b) if UI uses Cr*/Dr* prefix but backend doesn't (common for interest fields)
      if (!recordKey) {
        const unprefixed = getUnprefixedKey(rawKey);
        if (unprefixed) {
          recordKey = recordIndex.get(normalizeKey(unprefixed)) || null;
        }
      }

      // 3) fuzzy match as last resort
      if (!recordKey) {
        recordKey = findBestFuzzyKey(recordIndex, normalizedFieldKey);
      }
      if (!recordKey) return;

      const value = record[recordKey];
      if (field.type === "checkbox") {
        field.checked = coerceBoolean(value);
        return;
      }
      if (field.tagName === "SELECT") {
        const nextValue = value == null ? "" : String(value);
        addSelectOptionIfMissing(field, nextValue);
        field.value = nextValue;
        return;
      }

      const stringValue = value == null ? "" : String(value);
      const shouldFormatDate =
        /^\d{4}-\d{2}-\d{2}/.test(stringValue) &&
        /(date|from|to|createdon|modifiedon|supervisedon|accrual|accrued|applyon|applied|startdate|upto|up to)/i.test(
          rawKey
        );
      field.value = shouldFormatDate ? formatDateDisplay(stringValue) : stringValue;
    });
  };

  const setFieldFromRecord = (form, record, fieldId, candidates = []) => {
    const field = form?.querySelector?.(`#${CSS.escape(fieldId)}`);
    if (!field || !record || typeof record !== "object") return false;

    const recordIndex = buildRecordIndex(record);
    const attemptKeys = [fieldId, getUnprefixedKey(fieldId), ...candidates].filter(Boolean);
    let recordKey = null;

    for (const key of attemptKeys) {
      const k = recordIndex.get(normalizeKey(key));
      if (k) {
        recordKey = k;
        break;
      }
    }

    // As a last resort, scan for keys containing the important token
    if (!recordKey) {
      const token = normalizeKey(fieldId).replace(/^cr|^dr/, "");
      for (const normKey of recordIndex.keys()) {
        if (normKey && token && normKey.includes(token)) {
          recordKey = recordIndex.get(normKey);
          break;
        }
      }
    }

    if (!recordKey) return false;
    const value = record[recordKey];

    if (field.type === "checkbox") {
      field.checked = coerceBoolean(value);
      return true;
    }
    if (field.tagName === "SELECT") {
      const nextValue = value == null ? "" : String(value);
      addSelectOptionIfMissing(field, nextValue);
      field.value = nextValue;
      return true;
    }

    const stringValue = value == null ? "" : String(value);
    const formatted = /^\d{4}-\d{2}-\d{2}/.test(stringValue) ? formatDateDisplay(stringValue) : stringValue;
    field.value = formatted;
    return true;
  };

  const buildBindReport = (form, record, keyMap = {}) => {
    const report = {
      matched: [],
      unmatched: [],
      availableKeys: record && typeof record === "object" ? Object.keys(record) : []
    };
    if (!form || !record || typeof record !== "object") return report;

    const recordIndex = buildRecordIndex(record);
    const fields = Array.from(form.querySelectorAll("input, select, textarea"));

    fields.forEach((field) => {
      const rawKey = field.id || field.name;
      if (!rawKey) return;

      const mapped = keyMap[rawKey] || keyMap[field.id] || keyMap[field.name] || null;
      const normalizedFieldKey = normalizeKey(rawKey);
      let recordKey = null;

      for (const candidate of getMappedKeyCandidates(mapped)) {
        const k = recordIndex.get(normalizeKey(candidate));
        if (k) {
          recordKey = k;
          break;
        }
      }

      if (!recordKey) recordKey = recordIndex.get(normalizeKey(rawKey)) || null;

      if (!recordKey) {
        const unprefixed = getUnprefixedKey(rawKey);
        if (unprefixed) {
          recordKey = recordIndex.get(normalizeKey(unprefixed)) || null;
        }
      }

      if (!recordKey) recordKey = findBestFuzzyKey(recordIndex, normalizedFieldKey);

      if (recordKey) report.matched.push({ field: rawKey, recordKey });
      else report.unmatched.push({ field: rawKey });
    });

    return report;
  };

  const extractMergedRecord = (response) => {
    const payload = response?.data && typeof response.data === "object" ? response.data : response;

    // Merge Details, Details01, Details02... into one record.
    const merged = {};
    const detailKeys = Object.keys(payload || {}).filter((k) => /^Details\d*$/i.test(k));
    // Ensure Details01 comes before Details02...
    detailKeys.sort((a, b) => {
      const an = a.toLowerCase() === "details" ? 0 : Number(a.replace(/\D/g, "") || "0");
      const bn = b.toLowerCase() === "details" ? 0 : Number(b.replace(/\D/g, "") || "0");
      return an - bn;
    });

    const isNonEmpty = (v) => {
      if (v == null) return false;
      if (typeof v === "string") return v.trim() !== "";
      return true;
    };

    const mergeRecord = (record) => {
      if (!record || typeof record !== "object") return;
      for (const [k, v] of Object.entries(record)) {
        if (!k) continue;
        // Prefer the first non-empty value we see.
        if (!isNonEmpty(merged[k]) && isNonEmpty(v)) {
          merged[k] = v;
        }
        // Otherwise keep existing merged value.
        if (merged[k] === undefined) merged[k] = v;
      }
    };

    for (const key of detailKeys) {
      const value = payload[key];
      if (Array.isArray(value)) {
        value.forEach((row) => mergeRecord(row));
      } else {
        mergeRecord(value);
      }
    }

    // Fallback to response root if nothing merged
    if (!Object.keys(merged).length && payload && typeof payload === "object") {
      Object.assign(merged, payload);
    }

    return Object.keys(merged).length ? merged : null;
  };

  const setActionState = ({ canEdit, canDelete, canSave, canCancel }) => {
    const editBtn = document.querySelector("[data-pbd-action='edit']");
    const deleteBtn = document.querySelector("[data-pbd-action='delete']");
    const saveBtn = document.querySelector("[data-pbd-action='save']");
    const cancelBtn = document.querySelector("[data-pbd-action='cancel']");

    if (editBtn) editBtn.disabled = !canEdit;
    if (deleteBtn) deleteBtn.disabled = !canDelete;
    if (saveBtn) saveBtn.disabled = !canSave;
    if (cancelBtn) cancelBtn.disabled = !canCancel;
  };

  const init = () => {
    const form = document.getElementById("product-branch-details-form");
    if (!form) return;

    let hasLoadedRecord = false;

    const applyMode = (mode) => {
      form.dataset.pbdMode = mode;
      setModeLabel(mode);
      setFeedback(null);

      if (mode === MODES.VIEW) {
        toggleFormEnabled(form, false);
        setActionState({
          canEdit: hasLoadedRecord,
          canDelete: hasLoadedRecord,
          canSave: false,
          canCancel: false
        });
        return;
      }

      toggleFormEnabled(form, true);
      setActionState({ canEdit: false, canDelete: false, canSave: true, canCancel: true });
    };

    const viewBtn = document.querySelector("[data-pbd-action='view']");
    const addBtn = document.querySelector("[data-pbd-action='add']");
    const editBtn = document.querySelector("[data-pbd-action='edit']");
    const deleteBtn = document.querySelector("[data-pbd-action='delete']");
    const saveBtn = document.querySelector("[data-pbd-action='save']");
    const cancelBtn = document.querySelector("[data-pbd-action='cancel']");
    const viewAllBtn = document.querySelector("[data-pbd-action='viewAll']");
    const backBtn = document.querySelector("[data-pbd-action='back']");

    const fetchBranchDetail = async () => {
      if (!global.ServiceLoader?.loadProductLgLcService) {
        setFeedback("Service loader is not available on this page.", "warning");
        return;
      }

      const ourBranchId = String(document.getElementById("BranchId")?.value || "").trim();
      const productId = extractId(document.getElementById("ProductId")?.value);

      if (!ourBranchId || !productId) {
        setFeedback("Enter Branch ID and Product ID first.", "warning");
        return;
      }

      setFeedback("Loading branch details...", "info");

      await global.ServiceLoader.loadProductLgLcService();
      if (!global.ProductLgLcService?.getProductBranchDetail) {
        setFeedback("ProductLgLcService.getProductBranchDetail is not available.", "danger");
        return;
      }

      const session = global.AuthService?.getSession?.() || null;
      const operatorId = session?.operatorID || session?.OperatorID || session?.operatorId || "";

      const requestData = {
        OurBranchID: ourBranchId,
        ProductID: productId,
        OperatorID: operatorId || "JOY_WANJA",
        Direction: "0"
      };

      const response = await global.ProductLgLcService.getProductBranchDetail(requestData);
      console.log("Product Branch Detail Response:", response);
      global.__pbdLastGetBranchDetailResponse = response;

      if (!response?.success) {
        hasLoadedRecord = false;
        setFeedback(response?.message || "Failed to load branch details.", "danger");
        applyMode(MODES.VIEW);
        return;
      }

      const record = extractMergedRecord(response);
      if (!record) {
        hasLoadedRecord = false;
        setFeedback("No branch detail record returned.", "warning");
        applyMode(MODES.VIEW);
        return;
      }

      // Map request keys into existing fields if backend returns canonical names
      const keyMap = {
        BranchId: ["OurBranchID", "BranchID", "BranchId"],
        BranchName: ["BranchName", "OurBranchName", "BranchDesc", "BranchDescription"],
        ProductId: ["ProductID", "ProductId"],

        // Common checkbox name differences
        IsBlocked: ["IsBlocked", "BranchBlocked", "Blocked"],
        PrintPassbook: ["PrintPassbook", "PrintPassBook", "IsPrintPassbook"],

        // Common date name differences
        ValidFrom: ["ValidFrom", "ValidFromDate"],
        ValidTo: ["ValidTo", "ValidToDate"],

        // Limits / balances
        MaxActiveAccounts: ["MaxActiveAccounts", "MaxClientAccounts", "MaxAccountPerClient", "MaxAccountPerClient"],

        // Common LC/branch/product naming differences
        ProductTypes: ["ProductTypeID", "ProductType", "ProductTypes"],
        Currency: ["CurrencyID", "Currency", "CurrencyCode"],
        AccountPrefix: ["AccountPrefix", "AccountPrefixID", "Prefix"],

        // Credit interest fields sometimes come without Cr/Dr prefixes
        CrMinInterestPayable: ["CrMinInterestPayable", "MinInterestPayable", "MinCreditInterest"],
        CrMinInterestBearingBalance: ["CrMinInterestBearingBalance", "MinInterestBearingBalance", "MinIntBearingBalance"],
        CrNextInterestApplyOn: ["CrNextInterestApplyOn", "NextInterestApplyOn", "NextCrIntApplyDate"],
        CrInterestStartDate: ["CrInterestStartDate", "InterestStartDate", "CreditIntStartDate"],
        CrNextAccrualOn: ["CrNextAccrualOn", "NextAccrualOn", "NextCrIntAccrualDate"],

        CrInterestAppliedUpto: [
          "CrInterestAppliedUpto",
          "CrInterestAppliedUpTo",
          "InterestAppliedUpto",
          "InterestAppliedUptoCr",
          "InterestAppliedUptoCredit",
          "CrIntAppliedUpto",
          "CreditInterestAppliedUpto",
          "CreditInterestAppliedUpTo"
        ],
        CrInterestAccruedUpto: [
          "CrInterestAccruedUpto",
          "CrInterestAccruedUpTo",
          "InterestAccruedUpto",
          "InterestAccruedUptoCr",
          "InterestAccruedUptoCredit",
          "CrIntAccruedUpto",
          "CreditInterestAccruedUpto",
          "CreditInterestAccruedUpTo"
        ],

        DrMinInterestChargeable: ["DrMinInterestChargeable", "MinInterestChargeable", "MinDbInterest"],
        DrMinPenalInterest: ["DrMinPenalInterest", "MinPenalInterest", "MinPenaltyInterest"],
        DrNextInterestApplyOn: ["DrNextInterestApplyOn", "NextInterestApplyOn", "NextDbIntApplyDate"],
        DrInterestStartDate: ["DrInterestStartDate", "InterestStartDate", "DebitIntStartDate"],
        DrNextAccrualOn: ["DrNextAccrualOn", "NextAccrualOn", "NextDbAccrualDate"],
        DrNextLossProvisionOn: ["DrNextLossProvisionOn", "NextLossProvisionOn", "NextLossProvisionDate"],
        DrNextPenaltyApplyOn: ["DrNextPenaltyApplyOn", "NextPenaltyApplyOn", "NextPenaltyApplyDate"],

        DrEmiAccruedUpto: ["DrEmiAccruedUpto", "DrEMIAccruedUpto", "EmiAccruedUpto", "EMIAccruedUpto", "DbEMIAccruedDate"],
        DrInterestAppliedUpto: ["DrInterestAppliedUpto", "InterestAppliedUptoDr", "InterestAppliedUptoDebit"],
        DrLossProvisionUpto: ["DrLossProvisionUpto", "LossProvisionUpto", "LossProvisionUpTo", "DebitLossProvisionUpto"],
        DrInterestAccruedUpto: [
          "DrInterestAccruedUpto",
          "InterestAccruedUptoDr",
          "InterestAccruedUptoDebit",
          "DebitInterestAccruedUpto",
          "DebitInterestAccruedUpTo"
        ],
        DrPenaltyAppliedUpto: ["DrPenaltyAppliedUpto", "PenaltyAppliedUpto", "PenaltyAppliedUpTo"],

        // Audit fields
        CreatedBy: ["CreatedBy", "CreatedByID"],
        CreatedOn: ["CreatedOn", "CreatedDate"],
        ModifiedBy: ["ModifiedBy", "ModifiedByID"],
        ModifiedOn: ["ModifiedOn", "ModifiedDate"],
        SupervisedBy: ["SupervisedBy", "SupervisedByID"],
        SupervisedOn: ["SupervisedOn", "SupervisedDate"]
      };

      bindRecordToForm(form, record, keyMap);

      // Ensure accrued/applied date fields populate even when backend uses generic key names.
      const crAccruedOk = setFieldFromRecord(form, record, "CrInterestAccruedUpto", [
        "InterestAccruedUpto",
        "InterestAccruedUpTo",
        "InterestAccruedUptoDate",
        "CrInterestAccruedUptoDate",
        "CrIntAccruedUpto",
        "CrIntAccruedUpTo",
        "CrIntAccruedDate"
      ]);

      const drAccruedOk = setFieldFromRecord(form, record, "DrInterestAccruedUpto", [
        "InterestAccruedUpto",
        "InterestAccruedUpTo",
        "InterestAccruedUptoDate",
        "DrInterestAccruedUptoDate",
        "DrIntAccruedUpto",
        "DrIntAccruedUpTo",
        "DbIntAccruedDate"
      ]);

      setFieldFromRecord(form, record, "CrInterestAppliedUpto", [
        "InterestAppliedUpto",
        "InterestAppliedUpTo",
        "CrIntAppliedDate"
      ]);

      setFieldFromRecord(form, record, "DrInterestAppliedUpto", [
        "InterestAppliedUpto",
        "InterestAppliedUpTo",
        "DbIntAppliedDate"
      ]);

      setFieldFromRecord(form, record, "DrPenaltyAppliedUpto", ["PenaltyAppliedDate"]);
      setFieldFromRecord(form, record, "DrLossProvisionUpto", ["LossProvisionDate"]);

      if (!crAccruedOk) {
        console.warn("[PBD] Could not bind CrInterestAccruedUpto; check __pbdLastMergedRecord keys.");
      }
      if (!drAccruedOk) {
        console.warn("[PBD] Could not bind DrInterestAccruedUpto; check __pbdLastMergedRecord keys.");
      }
      const bindReport = buildBindReport(form, record, keyMap);
      global.__pbdLastMergedRecord = record;
      global.__pbdLastBindReport = bindReport;

      if (bindReport.unmatched.length) {
        console.groupCollapsed(`[PBD] Unmatched fields (${bindReport.unmatched.length})`);
        console.table(bindReport.unmatched);
        console.info("[PBD] Available record keys:", bindReport.availableKeys);
        console.groupEnd();
      }
      hasLoadedRecord = true;
      setFeedback("Branch details loaded.", "success");
      applyMode(MODES.VIEW);
    };

    viewBtn?.addEventListener("click", () => {
      applyMode(MODES.VIEW);
      fetchBranchDetail();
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

    viewAllBtn?.addEventListener("click", () => {
      setFeedback("View All is not wired yet (UI only).", "warning");
    });

    backBtn?.addEventListener("click", () => {
      setFeedback("Back is not wired yet (UI only).", "warning");
    });

    document.querySelectorAll("[data-pbd-search]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setFeedback("Search is not wired yet (UI only).", "warning");
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
    });

    applyMode(MODES.VIEW);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
