(function (global) {
  if (global.__LoanDisbursementReversalLoaded) {
    console.warn("loan-disbursement-reversal.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanDisbursementReversalLoaded = true;

  const formatMoney = (value) => {
    const number = Number(value);
    if (Number.isNaN(number)) return "";
    return number.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  function initEmbeddedState() {
    try {
      if (global.self !== global.top) {
        document.body.classList.add("ldr-embedded");
      }
    } catch {
      document.body.classList.add("ldr-embedded");
    }
  }

  function initLoanDisbursementReversal() {
    const form = document.getElementById("loanDisbursementReversalForm");
    if (!form) return;

    let currentEventType = "None";

    const actionButtons = {
      view: form.querySelector("[data-action='view']"),
      edit: form.querySelector("[data-action='edit']"),
      save: form.querySelector("[data-action='save']"),
      cancel: form.querySelector("[data-action='cancel']")
    };

    const state = {
      mode: "view",
      snapshot: null
    };

    const editableNames = ["ClientID", "AccountID", "LoanSeries", "Reason", "Remarks"];

    const setFormMode = (mode) => {
      state.mode = mode;

      editableNames.forEach((name) => {
        const el = form.elements[name];
        if (!el) return;
        el.disabled = mode === "view";
      });

      actionButtons.save && (actionButtons.save.disabled = mode === "view");
      actionButtons.cancel && (actionButtons.cancel.disabled = mode === "view");
      actionButtons.edit && (actionButtons.edit.disabled = mode !== "view");
      actionButtons.view && (actionButtons.view.disabled = mode === "view");
    };

    const takeSnapshot = () => {
      const snapshot = {};
      editableNames.forEach((name) => {
        const el = form.elements[name];
        if (!el) return;
        snapshot[name] = el.value;
      });
      state.snapshot = snapshot;
    };

    const restoreSnapshot = () => {
      if (!state.snapshot) return;
      Object.entries(state.snapshot).forEach(([name, value]) => {
        const el = form.elements[name];
        if (!el) return;
        el.value = value;
      });
    };

    const seedBTS = () => {
      const bts = {
        BTSLoanAmount: 0,
        BTSProductID: "LN",
        BTSMaturityDate: "",
        BTSLastDisbursementDate: "",
        BTSReversalType: "",
        BTSLoanBalance: 0,
        BTSCurrencyID: "KES",
        BTSLoanStatus: "",
        BTSDisbursedBy: "",
        BTSLoanType: ""
      };

      Object.entries(bts).forEach(([name, value]) => {
        const el = form.elements[name];
        if (!el) return;
        if (name === "BTSLoanAmount" || name === "BTSLoanBalance") {
          el.value = value ? formatMoney(value) : "";
        } else {
          el.value = String(value ?? "");
        }
      });
    };

    const hookEvents = () => {
      form.querySelectorAll("[data-lookup]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          if (global.LoanDisbursementReversalService?.initializeLookupButtons) {
            global.LoanDisbursementReversalService.initializeLookupButtons();
          }
        });
      });

      actionButtons.view?.addEventListener("click", () => {
        syncEventType("View");
        restoreSnapshot();
        setFormMode("view");
      });

      actionButtons.edit?.addEventListener("click", () => {
        syncEventType("Edit");
        takeSnapshot();
        setFormMode("edit");
        form.elements.ClientID?.focus();
      });

      actionButtons.cancel?.addEventListener("click", () => {
        if (state.mode === "view") return;
        if (confirm("Cancel changes? Unsaved changes will be lost.")) {
          restoreSnapshot();
          setFormMode("view");
        }
      });

      actionButtons.save?.addEventListener("click", () => {
        if (state.mode === "view") return;

        console.log("Saving loan disbursement reversal (prototype)", {
          header: {
            BranchID: form.elements.BranchID?.value,
            ClientID: form.elements.ClientID?.value,
            AccountID: form.elements.AccountID?.value,
            LoanSeries: form.elements.LoanSeries?.value,
            EventType: currentEventType
          },
          cancellation: {
            Reason: form.elements.Reason?.value,
            Remarks: form.elements.Remarks?.value
          }
        });

        alert("Saved (prototype). Hook up API when ready.");
        takeSnapshot();
        setFormMode("view");
      });
    };

    const syncEventType = (nextType) => {
      currentEventType = nextType || "None";
      if (global.LoanDisbursementReversalService?.setEventType) {
        global.LoanDisbursementReversalService.setEventType(currentEventType);
      }
    };

    const bindEventTypeButtons = () => {
      if (actionButtons.view) {
        actionButtons.view.addEventListener("click", () => syncEventType("View"));
      }
      if (actionButtons.edit) {
        actionButtons.edit.addEventListener("click", () => syncEventType("Edit"));
      }
    };

    initEmbeddedState();
    hookEvents();
    bindEventTypeButtons();
    syncEventType("None");
    if (global.LoanDisbursementReversalService?.initializeLookupButtons) {
      global.LoanDisbursementReversalService.initializeLookupButtons();
    }
    seedBTS();
    takeSnapshot();
    setFormMode("view");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLoanDisbursementReversal);
  } else {
    initLoanDisbursementReversal();
  }
})(window);
