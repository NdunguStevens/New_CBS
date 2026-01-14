(function (global) {
  if (global.__LoanRescheduleInitiationLoaded) {
    console.warn("loan-reschedule-initiation.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanRescheduleInitiationLoaded = true;

  const formatMoney = (value) => {
    const number = Number(value);
    if (Number.isNaN(number)) return "";
    return number.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  function initEmbeddedState() {
    try {
      if (global.self !== global.top) {
        document.body.classList.add("lri-embedded");
      }
    } catch {
      document.body.classList.add("lri-embedded");
    }
  }

  function initLoanRescheduleInitiation() {
    const form = document.getElementById("loanRescheduleInitiationForm");
    if (!form) return;

    const modeBadge = form.querySelector("[data-form-mode]");
    const componentRowsBody = form.querySelector("[data-component-rows]");
    const componentEmpty = form.querySelector("[data-component-empty]");

    const actionButtons = {
      view: form.querySelector("[data-action='view']"),
      add: form.querySelector("[data-action='add']"),
      edit: form.querySelector("[data-action='edit']"),
      delete: form.querySelector("[data-action='delete']"),
      save: form.querySelector("[data-action='save']"),
      cancel: form.querySelector("[data-action='cancel']"),
      proceed: form.querySelector("[data-action='proceed']"),
      alter: form.querySelector("[data-action='alter']"),
      update: form.querySelector("[data-action='update']"),
      clear: form.querySelector("[data-action='clear']"),
      supervise: form.querySelector("[data-action='supervise']"),
      schedule: form.querySelector("[data-action='schedule']"),
      payment: form.querySelector("[data-action='payment']"),
      newSchedule: form.querySelector("[data-action='new-schedule']")
    };

    const fields = {
      branchId: form.elements.BranchID,
      clientId: form.elements.ClientID,
      accountId: form.elements.AccountID,
      loanSeries: form.elements.LoanSeries,
      proposedInterestRate: form.elements.ProposedInterestRate,
      fromInstallmentNo: form.elements.FromInstallmentNo,
      rescheduleStartDate: form.elements.RescheduleStartDate,
      term: form.elements.Term,
      proposedTerm: form.elements.ProposedTerm,
      repaymentFrequency: form.elements.RepaymentFrequency,
      component: form.elements.Component,
      actualAmount: form.elements.ActualAmount,
      proposedAmount: form.elements.ProposedAmount,
      outstandingActual: form.elements.OutstandingActual,
      outstandingProposed: form.elements.OutstandingProposed,
      btsLoanAmount: form.elements.BTSLoanAmount,
      btsOutstandingPrincipal: form.elements.BTSOutstandingPrincipal,
      btsOverduePrincipal: form.elements.BTSOverduePrincipal,
      btsOverdueInterest: form.elements.BTSOverdueInterest,
      btsTotalTerm: form.elements.BTSTotalTerm,
      btsBalanceTerm: form.elements.BTSBalanceTerm,
      btsProductId: form.elements.BTSProductID,
      btsMaturityDate: form.elements.BTSMaturityDate,
      btsStatus: form.elements.BTSStatus
    };

    const state = {
      mode: "view",
      selectedIndex: -1,
      components: []
    };

    const setBadge = (text, variant = "secondary") => {
      if (!modeBadge) return;
      modeBadge.textContent = text;
      modeBadge.className = `badge text-bg-${variant}`;
    };

    const setFormMode = (mode) => {
      state.mode = mode;
      const inputs = form.querySelectorAll("input, select, textarea");
      inputs.forEach((el) => {
        if (el.hasAttribute("readonly")) return;
        el.disabled = mode === "view";
      });

      if (actionButtons.save) actionButtons.save.disabled = mode === "view";
      if (actionButtons.cancel) actionButtons.cancel.disabled = mode === "view";
      if (actionButtons.add) actionButtons.add.disabled = mode !== "view";

      setBadge(mode === "view" ? "View" : mode === "add" ? "Add" : "Edit", mode === "view" ? "secondary" : "primary");
    };

    const calcOutstanding = () => {
      const actual = state.components.reduce((sum, row) => sum + Number(row.actualAmount || 0), 0);
      const proposed = state.components.reduce((sum, row) => sum + Number(row.proposedAmount || 0), 0);
      if (fields.outstandingActual) fields.outstandingActual.value = actual ? formatMoney(actual) : "";
      if (fields.outstandingProposed) fields.outstandingProposed.value = proposed ? formatMoney(proposed) : "";
    };

    const renderComponents = () => {
      if (!componentRowsBody) return;
      componentRowsBody.innerHTML = "";

      if (!state.components.length) {
        componentEmpty?.classList.remove("d-none");
        calcOutstanding();
        return;
      }

      componentEmpty?.classList.add("d-none");

      state.components.forEach((row, index) => {
        const tr = document.createElement("tr");
        tr.className = index === state.selectedIndex ? "table-active" : "";
        tr.innerHTML = `
          <td>${row.component}</td>
          <td class="text-end">${formatMoney(row.actualAmount)}</td>
          <td class="text-end">${formatMoney(row.proposedAmount)}</td>
        `;
        tr.addEventListener("click", () => {
          state.selectedIndex = index;
          if (fields.component) fields.component.value = row.component;
          if (fields.actualAmount) fields.actualAmount.value = row.actualAmount;
          if (fields.proposedAmount) fields.proposedAmount.value = row.proposedAmount;
          renderComponents();
        });
        componentRowsBody.appendChild(tr);
      });

      calcOutstanding();
    };

    const syncBehindTheScene = () => {
      // Placeholder demo values (fill in from API later).
      if (fields.btsProductId && !fields.btsProductId.value) fields.btsProductId.value = "LN";
      if (fields.btsStatus && !fields.btsStatus.value) fields.btsStatus.value = "Active";
      if (fields.btsLoanAmount && !fields.btsLoanAmount.value) fields.btsLoanAmount.value = "";
      if (fields.btsMaturityDate && !fields.btsMaturityDate.value) fields.btsMaturityDate.value = "";
      if (fields.btsOutstandingPrincipal && !fields.btsOutstandingPrincipal.value) fields.btsOutstandingPrincipal.value = "";
      if (fields.btsOverduePrincipal && !fields.btsOverduePrincipal.value) fields.btsOverduePrincipal.value = "";
      if (fields.btsOverdueInterest && !fields.btsOverdueInterest.value) fields.btsOverdueInterest.value = "";
      if (fields.btsTotalTerm && !fields.btsTotalTerm.value) fields.btsTotalTerm.value = "";
      if (fields.btsBalanceTerm && !fields.btsBalanceTerm.value) fields.btsBalanceTerm.value = "";
    };

    const validateProceed = () => {
      const clientId = String(fields.clientId?.value || "").trim();
      const accountId = String(fields.accountId?.value || "").trim();
      if (!clientId) {
        alert("Provide a Client ID before proceeding.");
        fields.clientId?.focus();
        return false;
      }
      if (!accountId) {
        alert("Provide an Account ID before proceeding.");
        fields.accountId?.focus();
        return false;
      }
      return true;
    };

    const handleProceed = () => {
      if (state.mode === "view") {
        alert("Click Add or Edit first.");
        return;
      }
      if (!validateProceed()) return;

      // Demo: populate draft components.
      state.components = [
        { component: "Principal", actualAmount: 0, proposedAmount: 0 },
        { component: "Interest", actualAmount: 0, proposedAmount: 0 },
        { component: "Penalty", actualAmount: 0, proposedAmount: 0 }
      ];
      state.selectedIndex = -1;
      renderComponents();
      syncBehindTheScene();
    };

    const clearEditor = () => {
      if (fields.component) fields.component.value = "";
      if (fields.actualAmount) fields.actualAmount.value = "";
      if (fields.proposedAmount) fields.proposedAmount.value = "";
      state.selectedIndex = -1;
      renderComponents();
    };

    const handleUpdate = () => {
      if (state.mode === "view") return;
      if (state.selectedIndex < 0) {
        alert("Select a component row to update.");
        return;
      }

      const component = String(fields.component?.value || "").trim();
      if (!component) {
        alert("Component is required.");
        fields.component?.focus();
        return;
      }

      const actualAmount = Number(fields.actualAmount?.value || 0);
      const proposedAmount = Number(fields.proposedAmount?.value || 0);

      state.components[state.selectedIndex] = { component, actualAmount, proposedAmount };
      renderComponents();
    };

    const handleAlter = () => {
      if (state.mode === "view") return;
      if (state.selectedIndex < 0) {
        alert("Select a component row to alter.");
        return;
      }
      fields.component?.focus();
    };

    const handleSave = () => {
      if (state.mode === "view") return;

      console.log("Saving loan reschedule initiation (prototype)", {
        header: {
          BranchID: fields.branchId?.value,
          ClientID: fields.clientId?.value,
          AccountID: fields.accountId?.value,
          LoanSeries: fields.loanSeries?.value
        },
        reschedule: {
          ProposedInterestRate: fields.proposedInterestRate?.value,
          FromInstallmentNo: fields.fromInstallmentNo?.value,
          RescheduleStartDate: fields.rescheduleStartDate?.value,
          Term: fields.term?.value,
          ProposedTerm: fields.proposedTerm?.value,
          RepaymentFrequency: fields.repaymentFrequency?.value
        },
        components: state.components
      });

      alert("Saved (prototype). Hook up API when ready.");
      setFormMode("view");
    };

    const handleCancel = () => {
      if (state.mode === "view") return;
      if (!confirm("Cancel changes?")) return;
      setFormMode("view");
      clearEditor();
    };

    const hookEvents = () => {
      form.querySelectorAll("[data-lookup]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const kind = btn.getAttribute("data-lookup");
          alert(`Lookup: ${kind} (prototype)`);
        });
      });

      actionButtons.view?.addEventListener("click", () => setFormMode("view"));
      actionButtons.add?.addEventListener("click", () => {
        setFormMode("add");
        clearEditor();
      });
      actionButtons.edit?.addEventListener("click", () => setFormMode("edit"));
      actionButtons.delete?.addEventListener("click", () => alert("Delete (prototype)."));
      actionButtons.save?.addEventListener("click", handleSave);
      actionButtons.cancel?.addEventListener("click", handleCancel);

      actionButtons.proceed?.addEventListener("click", handleProceed);
      actionButtons.alter?.addEventListener("click", handleAlter);
      actionButtons.update?.addEventListener("click", handleUpdate);
      actionButtons.clear?.addEventListener("click", clearEditor);

      actionButtons.supervise?.addEventListener("click", () => alert("Supervise (prototype)."));
      actionButtons.schedule?.addEventListener("click", () => alert("Schedule (prototype)."));
      actionButtons.payment?.addEventListener("click", () => alert("Payment (prototype)."));
      actionButtons.newSchedule?.addEventListener("click", () => alert("New Schedule (prototype)."));
    };

    setFormMode("view");
    renderComponents();
    syncBehindTheScene();
    hookEvents();
  }

  initEmbeddedState();
  global.addEventListener("DOMContentLoaded", initLoanRescheduleInitiation);
})(window);
