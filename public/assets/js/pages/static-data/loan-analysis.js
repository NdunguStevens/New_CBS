(() => {
  if (window.__kairoLoanAnalysisLoaded) return;
  window.__kairoLoanAnalysisLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update"
  };

  const state = {
    mode: MODES.VIEW,
    hasLoaded: false,
    isBusy: false,
  };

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

    const form = qs("#loan-analysis-form");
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

    const saveBtn = qs('[data-la-action="save"]');
    if (saveBtn) saveBtn.disabled = !isEditable;

    const deleteBtn = qs('[data-la-action="delete"]');
    if (deleteBtn) deleteBtn.disabled = !state.hasLoaded;

    qsa("[data-la-grid-action]", form).forEach((btn) => {
      btn.disabled = !isEditable;
    });
  }

  function setToast(message, variant = "success") {
    const toast = qs("#formToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2500);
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
    const hasBusinessKeys = keys.some((k) => k.includes("loananalysis") || k === "description" || k.includes("analysis"));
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

  function extractRow(payload, { loanAnalysisId } = {}) {
    if (!payload) return null;
    if (Array.isArray(payload)) return payload[0] || null;

    if (typeof payload === "object" && payload !== null) {
      const datasetArrays = [];
      for (const [k, v] of Object.entries(payload)) {
        if (!Array.isArray(v) || !v.length) continue;
        datasetArrays.push({ key: k, value: v });
      }

      function scoreRow(row) {
        if (!row || typeof row !== "object") return -9999;
        if (isMetaOnlyObject(row)) return -9999;

        const id = pickValue(row, ["LoanAnalysisID", "LoanAnalysisId"], ["loananalysisid"]);
        const desc = pickValue(row, ["Description"], ["description"]);
        const slabs = pickValue(row, ["NoOfSlabs", "NoOfSlab"], ["noofslabs", "slabs"]);
        const type = pickValue(row, ["AnalysisTypeID", "AnalysisTypeId"], ["analysistypeid"]);

        let score = 0;
        if (id != null) score += 100;
        if (desc != null) score += 10;
        if (slabs != null) score += 25;
        if (type != null) score += 15;

        if (loanAnalysisId && id != null && String(id).trim() === String(loanAnalysisId).trim()) {
          score += 200;
        }
        return score;
      }

      let best = null;
      let bestScore = -9999;

      for (const ds of datasetArrays) {
        for (const row of ds.value) {
          const s = scoreRow(row);
          if (s > bestScore) {
            bestScore = s;
            best = row;
          }
        }
      }

      if (best) return { row: best, score: bestScore };

      const details = payload.Details || payload.details;
      if (Array.isArray(details)) {
        const fallbackRow = details.find((r) => r && typeof r === "object" && !isMetaOnlyObject(r)) || null;
        return fallbackRow ? { row: fallbackRow, score: 0 } : null;
      }
      if (details && typeof details === "object" && !Array.isArray(details)) {
        return isMetaOnlyObject(details) ? null : { row: details, score: 0 };
      }
      return isMetaOnlyObject(payload) ? null : { row: payload, score: 0 };
    }

    return null;
  }

  function populateAnalysisTypeOptions(payload) {
    const select = qs("#AnalysisTypeId");
    if (!select || !payload || typeof payload !== "object") return;

    function rowLooksLikeType(r) {
      if (!r || typeof r !== "object") return false;
      const keys = Object.keys(r).map(normKey);
      const hasId = keys.some((k) => k === "analysistypeid" || k === "analysistype" || k.includes("analysistypeid"));
      const hasDesc = keys.some((k) => k === "description" || k.includes("description"));
      return hasId && hasDesc;
    }

    let rows = null;
    for (const v of Object.values(payload)) {
      if (!Array.isArray(v) || !v.length) continue;
      const business = v.filter(rowLooksLikeType);
      if (business.length) {
        rows = business;
        break;
      }
    }

    if (!rows) return;

    const existing = new Set(Array.from(select.options).map((o) => String(o.value)));
    for (const r of rows) {
      const id = pickValue(r, ["AnalysisTypeID", "AnalysisTypeId"], ["analysistypeid"]);
      const desc = pickValue(r, ["Description"], ["description"]);
      if (id == null) continue;
      const value = String(id).trim();
      if (!value || existing.has(value)) continue;
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = desc != null ? String(desc) : value;
      select.appendChild(opt);
      existing.add(value);
    }
  }

  function setSelectValue(selectEl, value) {
    if (!selectEl) return;
    const target = String(value ?? "").trim();
    if (!target) {
      selectEl.value = "";
      return;
    }

    const match = Array.from(selectEl.options).find((opt) => String(opt.value).trim() === target);
    if (match) {
      selectEl.value = match.value;
      return;
    }

    const opt = document.createElement("option");
    opt.value = target;
    opt.textContent = target;
    selectEl.appendChild(opt);
    selectEl.value = target;
  }

  function applyDataToForm(data) {
    if (!data || typeof data !== "object") return;

    const id = pickValue(data, ["LoanAnalysisID", "LoanAnalysisId", "LoanAnalysisID"], ["loananalysisid"]);
    const desc = pickValue(data, ["Description"], ["description"]);
    const analysisTypeId = pickValue(data, ["AnalysisTypeID", "AnalysisTypeId"], ["analysistypeid"]);
    const noOfSlabs = pickValue(data, ["NoOfSlabs", "NoOfSlab"], ["noofslabs", "slabs"]);

    const createdBy = pickValue(data, ["CreatedBy"], ["createdby"]);
    const modifiedBy = pickValue(data, ["ModifiedBy"], ["modifiedby"]);
    const supervisedBy = pickValue(data, ["SupervisedBy"], ["supervisedby"]);
    const createdOn = pickValue(data, ["CreatedOn", "CreatedDate"], ["createdon", "createddate"]);
    const modifiedOn = pickValue(data, ["ModifiedOn", "ModifiedDate"], ["modifiedon", "modifieddate"]);
    const supervisedOn = pickValue(data, ["SupervisedOn"], ["supervisedon"]);

    console.info("[LoanAnalysis] bind values", {
      id,
      desc,
      analysisTypeId,
      noOfSlabs,
      createdBy,
      modifiedBy,
      supervisedBy,
      createdOn,
      modifiedOn,
      supervisedOn,
    });

    if (id != null) {
      const el = qs("#LoanAnalysisId");
      if (el) el.value = String(id);
    }
    if (desc != null) {
      const el = qs("#Description");
      if (el) el.value = String(desc);
    }
    if (analysisTypeId != null) {
      setSelectValue(qs("#AnalysisTypeId"), analysisTypeId);
    }
    if (noOfSlabs != null) {
      const el = qs("#NoOfSlabs");
      if (el) el.value = String(noOfSlabs);
    }

    if (createdBy != null) qs("#CreatedBy") && (qs("#CreatedBy").value = String(createdBy));
    if (modifiedBy != null) qs("#ModifiedBy") && (qs("#ModifiedBy").value = String(modifiedBy));
    if (supervisedBy != null) qs("#SupervisedBy") && (qs("#SupervisedBy").value = String(supervisedBy));
    if (createdOn != null) qs("#CreatedOn") && (qs("#CreatedOn").value = String(createdOn));
    if (modifiedOn != null) qs("#ModifiedOn") && (qs("#ModifiedOn").value = String(modifiedOn));
    if (supervisedOn != null) qs("#SupervisedOn") && (qs("#SupervisedOn").value = String(supervisedOn));
  }

  function extractSlabs(payload) {
    if (!payload || typeof payload !== "object") return [];

    const arrays = [];
    for (const [k, v] of Object.entries(payload)) {
      if (!Array.isArray(v) || !v.length) continue;
      arrays.push({ key: k, value: v });
    }

    function rowLooksLikeSlab(r) {
      if (!r || typeof r !== "object") return false;
      if (isMetaOnlyObject(r)) return false;
      const keys = Object.keys(r).map(normKey);
      const hasFrom = keys.some((x) => x === "fromvalue" || x.includes("analysisfrom") || x.endsWith("from") || x.includes("fromvalue"));
      const hasTo = keys.some((x) => x === "tovalue" || x.includes("analysisto") || x.endsWith("to") || x.includes("tovalue"));
      return hasFrom && hasTo;
    }

    for (const ds of arrays) {
      const businessRows = ds.value.filter(rowLooksLikeSlab);
      if (businessRows.length) return businessRows;
    }
    return [];
  }

  function renderSlabs(slabs) {
    const tbody = qs(".cm-grid-table tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (!Array.isArray(slabs) || !slabs.length) {
      const tr = document.createElement("tr");
      tr.innerHTML = '<td colspan="3" class="cm-grid-empty">No records to display.</td>';
      tbody.appendChild(tr);
      return;
    }

    for (const row of slabs) {
      const desc = pickValue(row, ["Description", "DetailDescription"], ["description"]);
      const from = pickValue(row, ["FromValue", "AnalysisFrom"], ["fromvalue", "analysisfrom", "from"]);
      const to = pickValue(row, ["ToValue", "AnalysisTo"], ["tovalue", "analysisto", "to"]);

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${String(desc ?? "")}</td>
        <td>${String(from ?? "")}</td>
        <td>${String(to ?? "")}</td>
      `;
      tbody.appendChild(tr);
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

  function getBankId() {
    try {
      const session = window.AuthService?.getSession?.();
      return (
        qs("#BankID")?.value?.trim() ||
        session?.bankId ||
        session?.bankID ||
        window.localStorage?.getItem?.("kairo_bankId") ||
        ""
      );
    } catch {
      return qs("#BankID")?.value?.trim() || "";
    }
  }

  function getOurBranchId() {
    try {
      const session = window.AuthService?.getSession?.();
      return (
        qs("#OurBranchID")?.value?.trim() ||
        session?.ourBranchId ||
        session?.ourBranchID ||
        session?.branchId ||
        session?.branchID ||
        window.localStorage?.getItem?.("kairo_ourBranchId") ||
        ""
      );
    } catch {
      return qs("#OurBranchID")?.value?.trim() || "";
    }
  }

  function persistContext() {
    const bankId = qs("#BankID")?.value?.trim() || "";
    const branchId = qs("#OurBranchID")?.value?.trim() || "";
    if (bankId) window.localStorage?.setItem?.("kairo_bankId", bankId);
    if (branchId) window.localStorage?.setItem?.("kairo_ourBranchId", branchId);
  }

  async function ensureServicesLoaded() {
    if (!window.ServiceLoader) throw new Error("ServiceLoader missing");
    await window.ServiceLoader.loadCore();
    await window.ServiceLoader.loadStaticDataService();
    if (!window.StaticDataService?.getLoanAnalysis) {
      throw new Error("StaticDataService.getLoanAnalysis is not available");
    }
  }

  function clearFormData() {
    const form = qs("#loan-analysis-form");
    if (!form) return;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) return;
      el.value = "";
    });
    renderSlabs([]);
    state.hasLoaded = false;
  }

  async function handleSearch() {
    if (state.isBusy) return;

    const loanAnalysisId = qs("#LoanAnalysisId")?.value?.trim() || "";
    if (!loanAnalysisId) {
      setToast("Enter Loan Analysis ID.", "warning");
      return;
    }

    setToast("Loading...", "info");

    persistContext();

    const bankId = getBankId();
    const ourBranchId = getOurBranchId();
    const operatorId = qs("#OperatorID")?.value?.trim() || getOperatorId();

    if (!bankId || !ourBranchId) {
      setToast(
        "Bank ID / Our Branch ID missing — attempting request anyway.",
        "warning"
      );
    }

    state.isBusy = true;
    try {
      await ensureServicesLoaded();

      const resp = await window.StaticDataService.getLoanAnalysis({
        BankID: bankId,
        OurBranchID: ourBranchId,
        LoanAnalysisID: loanAnalysisId,
        OperatorID: operatorId,
      });

      console.info("[LoanAnalysis] OldAPI response", resp);

      if (resp && typeof resp.success === "boolean" && !resp.success) {
        clearFormData();
        const msg = resp.message || "Request failed.";
        const code = resp.code ? ` (${resp.code})` : "";
        setToast(`${msg}${code}`, "danger");
        setMode(MODES.VIEW);
        return;
      }

      const payload = resp?.data ?? resp?.Details ?? resp;

      if (payload && typeof payload === "object") {
        try {
          console.info("[LoanAnalysis] payload keys", Object.keys(payload));
        } catch {
          // ignore
        }
      }

      try {
        console.info("[LoanAnalysis] sample rows", {
          Details0: Array.isArray(payload?.Details) ? payload.Details[0] : payload?.Details,
          Details01_0: Array.isArray(payload?.Details01) ? payload.Details01[0] : payload?.Details01,
          Details02_0: Array.isArray(payload?.Details02) ? payload.Details02[0] : payload?.Details02,
        });
      } catch {
        // ignore
      }

      populateAnalysisTypeOptions(payload);
      const picked = extractRow(payload, { loanAnalysisId });
      const row = picked?.row || null;
      console.info("[LoanAnalysis] picked header row", { score: picked?.score, row });

      if (!row) {
        clearFormData();
        const msg = (resp && resp.message) ? resp.message : "Record not found.";
        setToast(msg, "warning");
        setMode(MODES.VIEW);
        return;
      }

      applyDataToForm(row);
      renderSlabs(extractSlabs(payload));
      state.hasLoaded = true;
      setMode(MODES.VIEW);
      setToast("Loaded.", "success");
    } catch (e) {
      console.error(e);
      setToast(e?.message || "Failed to load.", "danger");
    } finally {
      state.isBusy = false;
    }
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;

        const nextMode = MODES[next.toUpperCase()];
        if (nextMode === MODES.VIEW) {
          const loanAnalysisId = qs("#LoanAnalysisId")?.value?.trim() || "";
          if (loanAnalysisId) {
            await handleSearch();
            return;
          }

          setMode(MODES.VIEW);
          return;
        }

        setMode(nextMode);
      });
    });
  }

  function bindActions() {
    const saveBtn = qs('[data-la-action="save"]');
    const cancelBtn = qs('[data-la-action="cancel"]');
    const deleteBtn = qs('[data-la-action="delete"]');
    const searchBtn = qs('[data-la-action="search"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) return;
      setMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setMode(MODES.VIEW);
    });

    deleteBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) return;
      // Stub: return to view.
      setMode(MODES.VIEW);
    });

    searchBtn?.addEventListener("click", handleSearch);

    qs("#LoanAnalysisId")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleSearch();
      }
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);

    // Pre-fill operator/bank/branch if we have session or cached values.
    try {
      const session = window.AuthService?.getSession?.();
      const bankId = session?.bankId || session?.bankID || window.localStorage?.getItem?.("kairo_bankId") || "";
      const branchId =
        session?.ourBranchId ||
        session?.ourBranchID ||
        session?.branchId ||
        session?.branchID ||
        window.localStorage?.getItem?.("kairo_ourBranchId") ||
        "";
      const operatorId = getOperatorId();

      if (qs("#BankID") && !qs("#BankID").value) qs("#BankID").value = String(bankId || "");
      if (qs("#OurBranchID") && !qs("#OurBranchID").value) qs("#OurBranchID").value = String(branchId || "");
      if (qs("#OperatorID") && !qs("#OperatorID").value) qs("#OperatorID").value = String(operatorId || "");
    } catch {
      // ignore
    }
  });
})();
