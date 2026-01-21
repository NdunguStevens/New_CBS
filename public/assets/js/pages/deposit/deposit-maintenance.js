(function () {
  const pages = {
    "special-interest-rates": {
      title: "Special Interest Rates",
      src: "../data-entry/special-interest-rates.html",
    },
    "interest-payment": {
      title: "Interest Payment",
      src: "../data-entry/interest-payment.html",
    },
    "receipt-lost-marking": {
      title: "Receipt Lost Marking",
      src: "../data-entry/receipt-lost-marking.html",
    },
    "renew-receipt": {
      title: "Renew Receipt",
      src: "../data-entry/renew-receipt.html",
    },
    "close-receipt": {
      title: "Close Receipt",
      src: "../data-entry/close-receipt.html",
    },
    "lien-marking": {
      title: "Lien Marking",
      src: "../data-entry/lien-marking.html",
    },
  };

  const viewPages = {
    "deposit-portfolio": {
      title: "Deposit Portfolio",
      src: "../view/deposit-portfolio.html",
    },
    "receipt-statement": {
      title: "Receipt Statement",
      src: "../view/receipt-statement.html",
    },
  };

  const modalEl = document.getElementById("depositDataEntryModal");
  const titleEl = document.getElementById("depositDataEntryModalTitle");
  const iframeEl = document.getElementById("depositDataEntryIframe");
  if (!modalEl || !iframeEl) return;

  const dialogEl = modalEl.querySelector(".modal-dialog");

  const bsModal = new bootstrap.Modal(modalEl);
  modalEl.addEventListener("hidden.bs.modal", () => {
    iframeEl.src = "about:blank";
  });

  document.querySelectorAll("[data-deposit-dataentry]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-deposit-dataentry");
      const page = pages[key];
      if (!page) return;

      document
        .querySelectorAll("[data-deposit-dataentry].cm-legacy-nav__item")
        .forEach((el) => el.classList.remove("is-active"));
      btn.classList.add("is-active");

      if (titleEl) titleEl.textContent = page.title;
      iframeEl.title = page.title;
      iframeEl.src = page.src;

      if (dialogEl) {
        const isWide = key === "renew-receipt";
        dialogEl.classList.toggle("modal-xl", isWide);
        dialogEl.classList.toggle("modal-lg", !isWide);
      }

      bsModal.show();
    });
  });

  document.querySelectorAll("[data-deposit-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-deposit-view");
      const page = viewPages[key];
      if (!page) return;

      document
        .querySelectorAll(".cm-legacy-nav__item.is-active")
        .forEach((el) => el.classList.remove("is-active"));
      btn.classList.add("is-active");

      if (titleEl) titleEl.textContent = page.title;
      iframeEl.title = page.title;
      iframeEl.src = page.src;
      bsModal.show();
    });
  });
})();

(function () {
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
})();

(function (global) {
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
    // When the backend returns a single table, CoreApi normalizes it as an array.
    // Example:
    // { success: true, data: [ { ... } ], Details: [ { ... } ] }
    if (Array.isArray(response?.data) && response.data.length) {
      return response.data[0];
    }
    if (Array.isArray(response?.Details) && response.Details.length) {
      return response.Details[0];
    }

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

  const bindRecordToForm = (form, record, keyMap = {}) => {
    if (!form || !record || typeof record !== "object") return;

    const recordIndex = buildRecordIndex(record);
    const fields = Array.from(form.querySelectorAll("input, select, textarea"));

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
        /^\d{4}-\d{2}-\d{2}/.test(stringValue) && /(date|from|to|upto|accru)/i.test(rawKey);
      field.value = shouldFormatDate ? formatDateDisplay(stringValue) : stringValue;
    });
  };

  const initViewBinding = () => {
    const form = document.getElementById("deposit-maintenance-form");
    if (!form) return;

    const viewBtn = document.querySelector('[data-dm-action="view"]');
    if (!viewBtn) return;

    viewBtn.addEventListener("click", async () => {
      const branchId = String(document.getElementById("BranchId")?.value || "").trim();
      const accountId = String(document.getElementById("AccountId")?.value || "").trim();

      if (!branchId || !accountId) {
        console.warn("[DepositMaintenance] Enter Branch ID and Account ID first.");
        return;
      }

      if (!global.ServiceLoader?.loadDepositService) {
        console.error("[DepositMaintenance] ServiceLoader.loadDepositService is not available.");
        return;
      }

      await global.ServiceLoader.loadDepositService();
      if (!global.DepositService?.getDepositAccountDetails) {
        console.error("[DepositMaintenance] DepositService.getDepositAccountDetails is not available.");
        return;
      }

      const session = global.AuthService?.getSession?.() || null;
      const operatorId = session?.operatorID || session?.OperatorID || session?.operatorId || "";
      const bankId = session?.bankID || session?.BankID || global.Environment?.BankID || global.Environment?.bankID || "00";

      const requestData = {
        BankID: bankId,
        OurBranchID: branchId,
        AccountID: accountId,
        OperatorID: operatorId
      };

      const response = await global.DepositService.getDepositAccountDetails(requestData);
      global.__dmLastGetDepositAccountDetailsResponse = response;
      console.log("[DepositMaintenance] GetDepositAccountDetails response:", response);

      if (!response?.success) {
        console.error("[DepositMaintenance] GetDepositAccountDetails failed:", response);
        return;
      }

      const record = extractMergedRecord(response);
      global.__dmLastDepositAccountRecord = record;
      if (!record) {
        console.warn("[DepositMaintenance] No record returned.");
        return;
      }

      const keyMap = {
        BranchId: ["OurBranchID", "BranchID", "BranchId"],
        BranchName: ["BranchName", "OurBranchName", "OurBranchDesc", "BranchDesc", "BranchDescription"],
        ClientId: ["ClientID", "ClientId", "CustomerID", "CustomerId"],
        ClientName: ["Name", "ClientName", "CustomerName", "ClientFullName"],
        ProductId: ["ProductID", "ProductId"],
        ProductName: ["ProductName", "ProductDesc", "ProductDescription"],
        BtsProductId: ["ProductID", "ProductId"],
        AccountId: ["AccountID", "AccountId"],
        AccountName: ["AccountName", "AccountTitle", "AccountDesc", "AccountDescription", "AcctName"],
        ReceiptId: ["ReceiptID", "ReceiptId"],
        CurrencyId: ["CurrencyID", "CurrencyId", "CurrencyCode"],
        ValueDate: ["ValueDate", "ValueDt"],
        ReceiptDate: ["ReceiptDate", "RcptDate"],
        ReceiptAmount: ["ReceiptAmount", "Amount", "ReceiptAmt"],
        InterestRate: ["InterestRate", "IntRate"],
        MaturityDate: ["MaturityDate", "MaturityDt"],
        MaturityAmount: ["MaturityAmount", "MaturityAmt"],
        AccruedInterest: ["AccruedInterest", "AccruedInt"],
        AccruedUpto: ["AccruedUpto", "AccruedUpTo", "AccruedDate"],
        ClearBalance: ["ClearBalance", "ClearBal"],
        TotalLien: ["TotalLien", "LienTotal", "AccountLienTotal"],
        CreatedBy: ["CreatedBy", "CreatedByID"],
        CreatedOn: ["CreatedOn", "CreatedDate"],
        ModifiedBy: ["ModifiedBy", "ModifiedByID"],
        ModifiedOn: ["ModifiedOn", "ModifiedDate"],
        SupervisedBy: ["SupervisedBy", "SupervisedByID"],
        SupervisedOn: ["SupervisedOn", "SupervisedDate"]
      };

      bindRecordToForm(form, record, keyMap);
      console.info("[DepositMaintenance] Deposit account details loaded.");
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initViewBinding);
  } else {
    initViewBinding();
  }
})(window);
