(function (global) {
    if (global.__LoanMaintenanceLoaded) {
      console.warn("loan-maintenance.js already loaded; skipping duplicate execution.");
      return;
    }
    global.__LoanMaintenanceLoaded = true;

    let dependenciesReady = false;

    // Load dependencies
    (async () => {
      const { ServiceLoader } = global;
      if (!ServiceLoader) return;
      
      try {
        await ServiceLoader.loadCore();
        await ServiceLoader.loadCommonServices();
        await ServiceLoader.loadLoansService();
        await ServiceLoader.loadUIComponents(['lookupField']);
        
        const basePath = ServiceLoader.getBasePath();
        await ServiceLoader.loadScripts([
          `${basePath}data/countries.js`,
          `${basePath}auth/auth.config.js`,
          `${basePath}auth/auth.service.js`,
          `${basePath}app.js`
        ]);
        
        dependenciesReady = true;
        console.log('[LoanMaintenance] Dependencies loaded');
        
        // Initialize after dependencies ready
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => {
            if (dependenciesReady) init();
          });
        } else if (dependenciesReady) {
          init();
        }
      } catch (error) {
        console.error('[LoanMaintenance] Failed to load dependencies:', error);
      }
    })();
  
    // DOM Elements
    const form = document.getElementById("loan-form");
    const navButtons = Array.from(document.querySelectorAll("[data-lm-nav]"));
    
    // Selects
    const selects = [
        'LoanPurpose',
        'HealthCode',
        'RepaymentMethod', 
        'LineOfBusiness',
        'LegalStatus'
    ];

    function init() {
        console.log("Loan Maintenance Initialized");
        populatePlaceholders();
        initNavigation();
        initLoanLookup();
        initShellActions();
    }

    function initShellActions() {
      const viewBtn = document.querySelector('[data-shell-mode="View"]');
      if (!viewBtn) return;
      if (viewBtn.dataset.lmBound === "1") return;
      viewBtn.dataset.lmBound = "1";

      viewBtn.addEventListener("click", (e) => {
        e.preventDefault();
        tryGetLoan();
      });
    }

    function getOperatorId() {
      try {
        const session = global.AuthService?.getSession?.();
        return session?.operatorId || session?.operatorID || session?.name || "web_portal";
      } catch {
        return "web_portal";
      }
    }

    function readField(id) {
      const el = document.getElementById(id);
      return el?.value?.trim?.() || "";
    }

    function buildGetLoanRequestData() {
      return {
        OurBranchID: readField("BranchID"),
        ClientID: readField("ClientID"),
        AccountID: readField("AccountID"),
        LoanSeries: readField("LoanSeries"),
        LoanRefNo: readField("LoanRefNo"),
        OperatorID: getOperatorId(),
        Direction: 1,
        DirectionType: "N"
      };
    }

    function setInputValue(id, value) {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = value == null ? "" : String(value);
    }

    function toDateOnly(value) {
      if (!value) return "";
      const text = String(value);
      // Common API format: 2024-12-17T00:00:00
      if (text.includes("T")) return text.split("T")[0];
      return text;
    }

    function setDateValue(id, value) {
      setInputValue(id, toDateOnly(value));
    }

    function setCheckboxValue(id, value) {
      const el = document.getElementById(id);
      if (!el || el.type !== "checkbox") return;
      el.checked = value === true || value === 1 || value === "1" || String(value).toLowerCase() === "true";
    }

    function ensureSelectValue(id, value, label) {
      const el = document.getElementById(id);
      if (!el || el.tagName !== "SELECT") return;
      const strValue = value == null ? "" : String(value);
      if (!strValue) return;

      const existing = Array.from(el.options).some((opt) => opt.value === strValue);
      if (!existing) {
        const opt = document.createElement("option");
        opt.value = strValue;
        opt.textContent = label == null ? strValue : String(label);
        el.appendChild(opt);
      }
      el.value = strValue;
    }

    function populateSelectFromList(selectId, items, valueKey, labelKey) {
      const el = document.getElementById(selectId);
      if (!el || el.tagName !== "SELECT") return;
      if (!Array.isArray(items) || items.length === 0) return;

      const existingValues = new Set(Array.from(el.options).map((o) => o.value));
      const seen = new Set();
      items.forEach((item) => {
        const value = item?.[valueKey];
        if (value == null) return;
        const strValue = String(value);
        if (!strValue || existingValues.has(strValue) || seen.has(strValue)) return;
        seen.add(strValue);

        const opt = document.createElement("option");
        opt.value = strValue;
        opt.textContent = item?.[labelKey] == null ? strValue : String(item[labelKey]);
        el.appendChild(opt);
      });
    }

    function bindLoanToForm(payload) {
      if (!payload || typeof payload !== "object") {
        console.warn('[LoanMaintenance] No payload to bind', payload);
        return;
      }

      const status = Array.isArray(payload.Details01) ? payload.Details01[0] : null;
      const header = Array.isArray(payload.Details02) ? payload.Details02[0] : null;
      const healthCodes = Array.isArray(payload.Details03) ? payload.Details03 : [];

      // Dropdown options from response
      // HealthCode options are returned in Details03 as { SubCodeID, Description }
      populateSelectFromList("HealthCode", healthCodes, "SubCodeID", "Description");

      // Top identifiers
      if (header) {
        setInputValue("BranchID", header.OurBranchID);
        setInputValue("BranchName", header.BranchName);
        setInputValue("ClientID", header.ClientID);
        setInputValue("AccountID", header.AccountID);
        setInputValue("LoanSeries", header.LoanSeries);
        setInputValue("LoanRefNo", header.LoanRefNo);
        setInputValue("FileNumber", header.FileNumber);
        setInputValue("RepaymentAccountID", header.RepaymentAccountID);

        // Loan Information section
        ensureSelectValue("LoanPurpose", header.PurposeCodeID);
        ensureSelectValue("RepaymentMethod", header.RepaymentMethodID);
        ensureSelectValue("LineOfBusiness", header.BusinessLineID);
        ensureSelectValue("HealthCode", header.HealthCodeID);

        setInputValue("FundID", header.FundID);
        setInputValue("LoanType", header.LoanType);
        setInputValue("CreditOfficer", header.CreditOfficer);
        setCheckboxValue("StopInterestAccrual", header.StopInterestAccrual);

        // Audit trail (Behind The Scene)
        setInputValue("CreatedBy", header.CreatedBy);
        setInputValue("ModifiedBy", header.ModifiedBy);
        setInputValue("SupervisedBy", header.SupervisedBy);
        setDateValue("CreatedOn", header.CreatedOn);
        setDateValue("ModifiedOn", header.ModifiedOn);
        setDateValue("SupervisedOn", header.SupervisedOn);
      }

      // Current Status + Loan Details from Details01
      if (status) {
        // Current Status
        setInputValue("LoanBalance", status.LoanBalance);
        setInputValue("LoanAmount", status.LoanAmount);
        setInputValue("DisbursedAmount", status.DisbursedAmount);
        setDateValue("FirstDisbursementDate", status.FirstDisbursementDate);
        setInputValue("UnearnedInterest", status.UnearnedInterest);
        setInputValue("OutstandingPrincipal", status.OutstandingPrincipal);
        setInputValue("InterestReceivable", status.InterestReceivable);
        setInputValue("OutstandingInterest", status.OutstandingInterest);
        setInputValue("ODueInterestReceivable", status.ODueInterestReceivable);
        setInputValue("PenaltyReceivable", status.PenaltyReceivable);
        setInputValue("LossProvisionAmount", status.LossProvisionAmount);
        setInputValue("InterestSuspended", status.InterestSuspended);
        setInputValue("LoanStatus", status.LoanStatus);
        setInputValue("ArrearAmount", status.ArrearAmount);
        setInputValue("ArrearDays", status.ArrearDays);
        setDateValue("LastRescheduleDate", status.LastRescheduleDate);
        setInputValue("NoOfReschedule", status.NoOfReschedule);

        // Loan Details tab
        setInputValue("ProductID", status.ProductID);
        setInputValue("CurrencyID", status.CurrencyID);
        setInputValue("SanctionAmount", status.SanctionedAmount);
        setDateValue("SanctionDate", status.SanctionedDate);
        setInputValue("BookedAmount", status.BookedAmount);
        setInputValue("Term", status.Term);
        setInputValue("RepaymentTerm", status.RepaymentTerm);
        setInputValue("RepaymentFrequency", status.RepaymentFrequency);
        setInputValue("InterestRateType", status.InterestType);
        setInputValue("InterestRate", status.InterestRate);
        setDateValue("InstallmentStartDate", status.InstallmentStartDate);
        setDateValue("MaturityDate", status.MaturityDate);
      }
    }

    let lastGetLoanKey = "";
    async function tryGetLoan() {
      const LoansService = global.LoansService;
      if (!LoansService?.getLoan) {
        console.warn('[LoanMaintenance] LoansService not available yet');
        return;
      }

      const payload = buildGetLoanRequestData();
      if (!payload.OurBranchID || !payload.AccountID || !payload.LoanSeries || !payload.LoanRefNo) {
        console.warn('[LoanMaintenance] Missing required identifiers for GetLoan', payload);
        return;
      }

      const requestKey = `${payload.OurBranchID}|${payload.AccountID}|${payload.LoanSeries}|${payload.LoanRefNo}`;
      if (requestKey === lastGetLoanKey) return;
      lastGetLoanKey = requestKey;

      console.log('[LoanMaintenance] Calling dbo.p_GetLoan', payload);
      const result = await LoansService.getLoan(payload);
      if (!result?.success) {
        console.error('[LoanMaintenance] GetLoan failed', result);
        return;
      }

      console.log('[LoanMaintenance] GetLoan success', result.data);
      bindLoanToForm(result.data);
    }

    function initLoanLookup() {
      const loanRefNoEl = document.getElementById("LoanRefNo");
      if (!loanRefNoEl) return;

      loanRefNoEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          tryGetLoan();
        }
      });

      loanRefNoEl.addEventListener("blur", () => {
        if (loanRefNoEl.value?.trim()) {
          tryGetLoan();
        }
      });
    }

  function initNavigation() {
    const navButtons = Array.from(document.querySelectorAll("[data-lm-nav]"));

    const subwindow = document.getElementById("lmSubwindow");
    const subwindowFrame = document.getElementById("lmSubwindowFrame");
    const subwindowTitle = document.getElementById("lmSubwindowTitle");
    const closeBtn = document.getElementById("lmSubwindowClose");
    const cancelBtn = document.getElementById("lmSubwindowCancel");
    const backBtn = document.getElementById("lmSubwindowBack");

    const viewRoutes = new Map([
      ["installment-schedule", "view/installment-schedule.html"],
      ["loan-statement", "view/loan-statement.html"],
      ["penalty-interest-waive-off-history", "view/penalty-interest-waive-off-history.html"],
      ["loan-history", "view/loan-history.html"],
      ["guarantors", "view/guarantors.html"],
      ["loan-interest-worksheet", "view/loan-interest-worksheet.html"],
    ]);

    const dataEntryRoutes = new Map([
      ["loan-collaterals", "dataentry/loan-collaterals.html"],
      ["writeoff-recovery", "dataentry/writeoff-recovery.html"],
      ["insurance", "dataentry/insurance.html"],
      ["guarantor", "dataentry/guarantor.html"],
      ["user-defined-fields", "dataentry/user-defined-fields.html"],
      ["release-freeze", "dataentry/release-freeze.html"],
      // Legacy alias: these were treated as two separate menus, but are one module.
      ["instruction", "dataentry/release-freeze.html"],
      ["loan-closing-opening", "dataentry/loan-closing-opening.html"],
      ["loan-legal-remarks", "dataentry/loan-legal-remarks.html"],
      ["loan-utilization", "dataentry/loan-utilization.html"],
      ["loan-repayment-reversal", "dataentry/loan-repayment-reversal.html"],
      ["legal-expense", "dataentry/legal-expense.html"],
      ["repayment-accounts", "dataentry/repayment-accounts.html"],
    ]);

    let currentMainKey = "view";

    function clearNavActive() {
      navButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.removeAttribute("aria-current");
      });
    }

    function setNavActive(button) {
      clearNavActive();
      if (!button) return;
      button.classList.add("is-active");
      button.setAttribute("aria-current", "page");
    }

    function findButtonByKey(key) {
      return navButtons.find((b) => b.getAttribute("data-lm-nav") === key) || null;
    }

    function closeSubwindow() {
      if (!subwindow) return;
      subwindow.setAttribute("hidden", "");
      if (subwindowFrame) subwindowFrame.src = "about:blank";
      document.body.classList.remove("lm-subwindow-open");
      subwindow.style.removeProperty("top");
      setNavActive(findButtonByKey(currentMainKey));
    }

    function openViewBase(sourceButton) {
      currentMainKey = "view";
      closeSubwindow();
      setNavActive(sourceButton);
    }

    function openSubwindow(key, sourceButton) {
      if (!subwindow || !subwindowFrame) return;
      const url = dataEntryRoutes.get(key) || viewRoutes.get(key);
      if (!url) return;

      // Integrate the subwindow into the main module by hiding the outer action rail.
      document.body.classList.add("lm-subwindow-open");

      // Some legacy screens include their own action rail (View/Reverse/Back etc).
      // For those, hide the generic subwindow action rail to avoid duplication.
      subwindow.classList.toggle(
        "lm-subwindow--no-actions",
        key === "loan-repayment-reversal" ||
          key === "installment-schedule" ||
          key === "guarantors" ||
          key === "writeoff-recovery" ||
          key === "release-freeze" ||
          key === "instruction" ||
          key === "repayment-accounts" ||
          key === "guarantor" ||
          key === "loan-collaterals" ||
          key === "loan-closing-opening" ||
          key === "loan-utilization" ||
          key === "loan-statement" ||
          key === "penalty-interest-waive-off-history" ||
          key === "loan-interest-worksheet" ||
          key === "insurance" ||
          key === "legal-expense" ||
          key === "loan-legal-remarks" ||
          key === "user-defined-fields"
      );

      const label =
        (sourceButton && (sourceButton.textContent || "").trim()) ||
        (key || "Data Entry").replace(/-/g, " ");
      if (subwindowTitle) subwindowTitle.textContent = label;

      subwindowFrame.setAttribute("src", url);
      subwindow.removeAttribute("hidden");
      setNavActive(sourceButton);

      // With the identifiers area hidden while open, keep the subwindow pinned near the top.
      subwindow.style.top = "8px";

      // Ensure the subwindow starts scrolled to top each open.
      const content = subwindow.querySelector(".lm-subwindow__content");
      if (content) content.scrollTop = 0;
    }

    navButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-lm-nav");
        if (!target) return;

        if (target === "view") {
          openViewBase(btn);
          return;
        }

        if (viewRoutes.has(target)) {
          openSubwindow(target, btn);
          return;
        }

        if (dataEntryRoutes.has(target)) {
          openSubwindow(target, btn);
          return;
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeSubwindow);
    if (cancelBtn) cancelBtn.addEventListener("click", closeSubwindow);
    if (backBtn) backBtn.addEventListener("click", closeSubwindow);

    // Allow embedded pages to request closing the subwindow.
    global.addEventListener("message", (event) => {
      const data = event?.data;
      if (data && data.type === "lm-subwindow-close") {
        closeSubwindow();
      }
    });

    // Default state: keep overlay closed and select View.
    openViewBase(findButtonByKey("view"));
  }

    function populatePlaceholders() {
        // Just for demo purposes based on screenshot
        // In real app, these would come from an API or config
    }

    // Note: initialization is handled after dependencies load above.
  })(window);
