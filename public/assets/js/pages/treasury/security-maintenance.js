document.addEventListener("DOMContentLoaded", () => {
  // Coupon Schedule Popup
  const couponBtn = document.getElementById("smCouponScheduleBtn");
  const modalEl = document.getElementById("smCouponScheduleModal");
  const frameEl = document.getElementById("smCouponScheduleFrame");

  if (couponBtn && modalEl && frameEl) {
    const modal = new bootstrap.Modal(modalEl, {
      backdrop: "static",
      keyboard: true
    });

    couponBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (!frameEl.getAttribute("src")) {
        frameEl.setAttribute("src", "../data-entry/security-maintenance-coupon-schedule.html");
      }
      modal.show();
    });

    modalEl.addEventListener("hidden.bs.modal", () => {
      frameEl.removeAttribute("src");
    });
  }

  // View binding (Security Master Custom)
  const form = document.getElementById("security-maintenance-form");
  const viewBtn = document.querySelector('[data-sm-action="view"]');
  if (!form || !viewBtn) return;

  const normalizeKey = (value) => {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  };

  const buildRecordIndex = (record) => {
    const index = new Map();
    if (!record || typeof record !== "object") return index;
    Object.keys(record).forEach((key) => index.set(normalizeKey(key), key));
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

  const addSelectOptionIfMissing = (selectEl, value) => {
    if (!selectEl || selectEl.tagName !== "SELECT") return;
    const v = value == null ? "" : String(value);
    if (v === "") return;
    const exists = Array.from(selectEl.options).some((o) => o.value === v);
    if (exists) return;
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = /^\d{4}-\d{2}-\d{2}/.test(v) ? formatDateDisplay(v) : v;
    selectEl.appendChild(opt);
  };

  const getMappedKeyCandidates = (keyMapValue) => {
    if (!keyMapValue) return [];
    if (Array.isArray(keyMapValue)) return keyMapValue;
    return [keyMapValue];
  };

  const extractMergedRecord = (response) => {
    // For dbo.p_getSecurityMasterCustom: response.data.Details01 contains the security master record
    if (Array.isArray(response?.data?.Details01) && response.data.Details01.length) {
      return response.data.Details01[0];
    }

    if (Array.isArray(response?.data) && response.data.length) return response.data[0];
    if (Array.isArray(response?.Details) && response.Details.length) return response.Details[0];

    const payload = response?.data && typeof response.data === "object" ? response.data : response;
    const merged = {};
    const detailKeys = Object.keys(payload || {}).filter((k) => /^Details\d*$/i.test(k));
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
        if (!isNonEmpty(merged[k]) && isNonEmpty(v)) merged[k] = v;
        if (merged[k] === undefined) merged[k] = v;
      }
    };

    for (const key of detailKeys) {
      const value = payload[key];
      if (Array.isArray(value)) value.forEach((row) => mergeRecord(row));
      else mergeRecord(value);
    }

    if (!Object.keys(merged).length && payload && typeof payload === "object") {
      Object.assign(merged, payload);
    }

    return Object.keys(merged).length ? merged : null;
  };

  const bindRecordToForm = (formEl, record, keyMap = {}) => {
    if (!formEl || !record || typeof record !== "object") return;

    const recordIndex = buildRecordIndex(record);
    const fields = Array.from(formEl.querySelectorAll("input, select, textarea"));

    fields.forEach((field) => {
      const rawKey = field.id || field.name;
      if (!rawKey) return;

      const mapped = keyMap[rawKey] || keyMap[field.id] || keyMap[field.name] || null;
      let recordKey = null;

      for (const candidate of getMappedKeyCandidates(mapped)) {
        const k = recordIndex.get(normalizeKey(candidate));
        if (k) {
          recordKey = k;
          break;
        }
      }

      if (!recordKey) recordKey = recordIndex.get(normalizeKey(rawKey)) || null;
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
        /^\d{4}-\d{2}-\d{2}/.test(stringValue) && /(date|from|to|upto|tender|maturity|value)/i.test(rawKey);
      field.value = shouldFormatDate ? formatDateDisplay(stringValue) : stringValue;
    });
  };

  const getSession = () => window.AuthService?.getSession?.() || null;

  // Populate lookup dropdowns on page load
  const populateLookupDropdowns = async () => {
    if (!window.ServiceLoader?.loadLookupService) {
      console.warn("[SecurityMaintenance] ServiceLoader.loadLookupService not available.");
      return;
    }

    await window.ServiceLoader.loadLookupService();
    if (!window.LookupService) {
      console.warn("[SecurityMaintenance] LookupService not available.");
      return;
    }

    const lookupFields = form.querySelectorAll("[data-lookup]");
    const lookupPromises = [];

    lookupFields.forEach((field) => {
      const lookupKey = field.getAttribute("data-lookup");
      if (!lookupKey) return;

      const methodName = `get${lookupKey.charAt(0).toUpperCase()}${lookupKey.slice(1)}`;
      const lookupMethod = window.LookupService[methodName];

      if (typeof lookupMethod !== "function") {
        console.warn(`[SecurityMaintenance] LookupService.${methodName} not found for ${lookupKey}`);
        return;
      }

      const promise = lookupMethod.call(window.LookupService).then((options) => {
        if (!Array.isArray(options)) return;
        options.forEach((opt) => {
          const option = document.createElement("option");
          option.value = opt.value;
          option.textContent = opt.label;
          field.appendChild(option);
        });
      }).catch((err) => {
        console.error(`[SecurityMaintenance] Failed to load ${lookupKey}:`, err);
      });

      lookupPromises.push(promise);
    });

    await Promise.all(lookupPromises);
    console.info("[SecurityMaintenance] Lookup dropdowns populated.");
  };

  // Populate dropdowns on page load
  populateLookupDropdowns();

  viewBtn.addEventListener("click", async () => {
    if (!window.ServiceLoader?.loadTreasuryService) {
      console.error("[SecurityMaintenance] ServiceLoader.loadTreasuryService is not available.");
      return;
    }

    await window.ServiceLoader.loadTreasuryService();
    if (!window.TreasuryService?.getSecurityMasterCustom) {
      console.error("[SecurityMaintenance] TreasuryService.getSecurityMasterCustom is not available.");
      return;
    }

    const session = getSession();
    const operatorId = session?.operatorID || session?.OperatorID || session?.operatorId || "";
    const bankId = session?.bankID || session?.BankID || window.Environment?.BankID || window.Environment?.bankID || "00";
    const ourBranchId =
      session?.ourBranchID ||
      session?.OurBranchID ||
      session?.branchID ||
      session?.BranchID ||
      window.Environment?.OurBranchID ||
      window.Environment?.ourBranchID ||
      "";

    const issueNumber = String(document.getElementById("IssueNo")?.value || "").trim();

    if (!issueNumber) {
      console.warn("[SecurityMaintenance] Enter Issue No. first.");
      return;
    }

    if (!ourBranchId) {
      console.warn(
        "[SecurityMaintenance] OurBranchID is empty. Set it in environment/session; the SP may return no data without it."
      );
    }

    if (!operatorId) {
      console.warn(
        "[SecurityMaintenance] OperatorID is empty (Auth session missing). The SP may return no data without it."
      );
    }

    const numericSerialId = /^\d+$/.test(issueNumber) ? Number(issueNumber) : 0;

    const requestData = {
      BankID: '00',
      OurBranchID: ourBranchId,
      IssueNumber: issueNumber,
      OperatorID: 'JOY_WANJA',
      Direction: 0
    };

    window.__smLastGetSecurityMasterCustomRequestData = requestData;
    console.log("[SecurityMaintenance] GetSecurityMasterCustom requestData:", requestData);

    const response = await window.TreasuryService.getSecurityMasterCustom(requestData);
    window.__smLastGetSecurityMasterCustomResponse = response;
    console.log("[SecurityMaintenance] GetSecurityMasterCustom response:", response);

    if (!response?.success) {
      console.error("[SecurityMaintenance] GetSecurityMasterCustom failed:", response);
      return;
    }

    const record = extractMergedRecord(response);
    window.__smLastSecurityMasterCustomRecord = record;
    if (!record) {
      console.warn("[SecurityMaintenance] No record returned.");
      return;
    }

    const keyMap = {
      IssueNo: ["IssueNumber", "IssueNo", "IssueNo.", "IssueNo", "Issue"],
      TenderDate: ["TenderDate", "TenderDt"],
      SecurityType: ["SecurityType", "SecurityTypeID", "SecType", "SecTypeID"],
      ValueDate: ["ValueDate", "ValueDt"],
      SecurityCategory: ["SecurityCategory", "SecurityCategoryID", "SecCategory", "SecCategoryID"],
      TenorDays: ["TenorDays", "Tenor", "TenorDay"],
      Name: ["Name", "SecurityName", "SecurityDesc", "SecurityDescription"],
      CurrencyId: ["CurrencyID", "CurrencyId", "CurrencyCode"],
      MinAmount: ["MinAmount", "MinimumAmount", "MinAmt"],
      Rate: ["Rate", "InterestRate", "IntRate"],
      MaxAmount: ["MaxAmount", "MaximumAmount", "MaxAmt"],
      TaxRate: ["TaxRate", "Tax", "WithholdingTaxRate"],
      IsSuspended: ["IsSuspended", "Suspended", "IsSuspend"],
      MaturityDate: ["MaturityDate", "MaturityDt"],
      Remarks: ["Remarks", "Remark"],
      RedemptionType: ["ReedemptionType", "RedeemptionType", "RedemptionType", "RedemptionMode"],
      CreatedBy: ["CreatedBy", "CreatedByID"],
      CreatedOn: ["CreatedOn", "CreatedDate"],
      ModifiedBy: ["ModifiedBy", "ModifiedByID"],
      ModifiedOn: ["ModifiedOn", "ModifiedDate"],
      SupervisedBy: ["SupervisedBy", "SupervisedByID"],
      SupervisedOn: ["SupervisedOn", "SupervisedDate"]
    };

    bindRecordToForm(form, record, keyMap);
    console.info("[SecurityMaintenance] Security master details loaded.");
  });
});
