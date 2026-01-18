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

    // Initialize when DOM is ready
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  
  })(window);
