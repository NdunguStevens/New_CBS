(function (global) {
  if (global.__RescheduleTrxPostingLoaded) {
    console.warn("reschedule-trx-posting.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__RescheduleTrxPostingLoaded = true;

  const formatMoney = (value) => {
    const number = Number(value);
    if (Number.isNaN(number)) return "0.00";
    return number.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  function initEmbeddedState() {
    try {
      if (global.self !== global.top) {
        document.body.classList.add("rtp-embedded");
      }
    } catch {
      document.body.classList.add("rtp-embedded");
    }
  }

  function initRescheduleTrxPosting() {
    const form = document.getElementById("rescheduleTrxForm");
    if (!form) return;

    const modeBadge = document.querySelector("[data-form-mode]");

    const actionButtons = {
      view: form.querySelector("[data-action='view']"),
      add: form.querySelector("[data-action='add']"),
      save: form.querySelector("[data-action='save']"),
      cancel: form.querySelector("[data-action='cancel']"),
      proceed: form.querySelector("[data-action='proceed']")
    };

    const trxRowsBody = form.querySelector("[data-trx-rows]");
    const trxEmpty = form.querySelector("[data-trx-empty]");

    const fields = {
      branchId: form.elements.BranchID,
      clientId: form.elements.ClientID,
      accountId: form.elements.AccountID,
      loanSeries: form.elements.LoanSeries,
      clientContribution: form.elements.ClientContribution,
      localAmount: form.elements.LocalAmount,
      trxType: form.elements.TransactionType,
      accountType: form.elements.AccountType,
      contraAccountId: form.elements.ContraAccountID,
      valueDate: form.elements.ValueDate,
      referenceNo: form.elements.ReferenceNo,
      narration: form.elements.Narration,
      exchangeRate: form.elements.ExchangeRate,
      forexGainLoss: form.elements.ForexGainLoss,
      till: form.elements.Till,
      loanAmount: form.elements.LoanAmount,
      loanBalance: form.elements.LoanBalance,
      proposedAmount: form.elements.ProposedAmount,
      netAmount: form.elements.NetAmount,
      productId: form.elements.ProductID,
      status: form.elements.Status
    };

    const state = {
      mode: "view",
      transactions: []
    };

    const setBadge = (text, variant = "secondary") => {
      if (!modeBadge) return;
      modeBadge.textContent = text;
      modeBadge.className = `rtp-modebadge badge text-bg-${variant}`;
    };

    const setFormMode = (mode) => {
      state.mode = mode;

      const inputs = form.querySelectorAll("input, select, textarea");
      inputs.forEach((el) => {
        if (el.hasAttribute("readonly")) return;
        el.disabled = mode === "view";
      });

      if (actionButtons.proceed) actionButtons.proceed.disabled = mode === "view";
      if (actionButtons.save) actionButtons.save.disabled = mode === "view";
      if (actionButtons.cancel) actionButtons.cancel.disabled = mode === "view";

      if (actionButtons.add) actionButtons.add.disabled = mode !== "view";

      setBadge(mode === "view" ? "View" : "Add", mode === "view" ? "secondary" : "primary");
    };

    const renderTransactions = () => {
      if (!trxRowsBody) return;
      trxRowsBody.innerHTML = "";

      if (!state.transactions.length) {
        trxEmpty?.classList.remove("d-none");
        return;
      }

      trxEmpty?.classList.add("d-none");

      state.transactions.forEach((row) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${row.accountType}</td>
          <td>${row.branchId}</td>
          <td>${row.accountId}</td>
          <td>${row.name}</td>
          <td>${row.description}</td>
          <td>${row.transactionType}</td>
          <td class="text-end">${formatMoney(row.amount)}</td>
        `;
        trxRowsBody.appendChild(tr);
      });
    };

    const syncBehindTheScene = () => {
      const localAmount = Number(fields.localAmount?.value || 0);
      const contribution = Number(fields.clientContribution?.value || 0);
      const proposed = localAmount;
      const net = Math.max(0, localAmount - contribution);

      if (fields.loanAmount) fields.loanAmount.value = localAmount ? String(localAmount) : "";
      if (fields.loanBalance) fields.loanBalance.value = localAmount ? String(localAmount) : "";
      if (fields.proposedAmount) fields.proposedAmount.value = proposed ? String(proposed) : "";
      if (fields.netAmount) fields.netAmount.value = net ? String(net) : "";
      if (fields.productId && !fields.productId.value) fields.productId.value = "LN";
      if (fields.status && !fields.status.value) fields.status.value = "Draft";
    };

    const handleProceed = () => {
      if (state.mode === "view") return;

      const accountId = String(fields.accountId?.value || "").trim();
      const amount = Number(fields.localAmount?.value || 0);

      if (!accountId) {
        alert("Provide an Account ID before proceeding.");
        fields.accountId?.focus();
        return;
      }

      if (!amount || amount <= 0) {
        alert("Provide a positive Local Amount before proceeding.");
        fields.localAmount?.focus();
        return;
      }

      state.transactions.push({
        accountType: fields.accountType?.value || "—",
        branchId: fields.branchId?.value || "—",
        accountId,
        name: fields.clientId?.value ? `Client ${fields.clientId.value}` : "—",
        description: String(fields.narration?.value || "Reschedule trx posting").trim() || "Reschedule trx posting",
        transactionType: fields.trxType?.value || "—",
        amount
      });

      syncBehindTheScene();
      renderTransactions();
    };

    const handleSave = () => {
      if (state.mode === "view") return;

      if (!state.transactions.length) {
        alert("No transaction lines to save. Click Proceed to add a line.");
        return;
      }

      // Placeholder for API integration.
      console.log("Saving reschedule trx posting", {
        header: {
          BranchID: fields.branchId?.value,
          ClientID: fields.clientId?.value,
          AccountID: fields.accountId?.value,
          LoanSeries: fields.loanSeries?.value,
          ValueDate: fields.valueDate?.value,
          ReferenceNo: fields.referenceNo?.value,
          TransactionType: fields.trxType?.value,
          AccountType: fields.accountType?.value,
          ContraAccountID: fields.contraAccountId?.value
        },
        transactions: state.transactions
      });

      alert("Saved (prototype). Hook up API when ready.");
      setFormMode("view");
    };

    const clearEditableFields = () => {
      [
        "ClientID",
        "AccountID",
        "LoanSeries",
        "ClientContribution",
        "LocalAmount",
        "ContraAccountID",
        "ValueDate",
        "ReferenceNo",
        "Narration",
        "ExchangeRate",
        "ForexGainLoss",
        "Till"
      ].forEach((name) => {
        if (form.elements[name]) form.elements[name].value = "";
      });

      state.transactions = [];
      renderTransactions();
      syncBehindTheScene();
    };

    const hookEvents = () => {
      form.querySelectorAll("[data-lookup]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const kind = btn.getAttribute("data-lookup");
          alert(`Lookup (${kind}) not wired yet.`);
        });
      });

      actionButtons.view?.addEventListener("click", () => setFormMode("view"));
      actionButtons.add?.addEventListener("click", () => {
        clearEditableFields();
        setFormMode("add");
        fields.clientId?.focus();
      });
      actionButtons.save?.addEventListener("click", handleSave);
      actionButtons.cancel?.addEventListener("click", () => {
        if (state.mode === "view") return;
        if (confirm("Cancel changes? Unsaved changes will be lost.")) {
          clearEditableFields();
          setFormMode("view");
        }
      });
      actionButtons.proceed?.addEventListener("click", handleProceed);

      [fields.clientContribution, fields.localAmount].forEach((el) => {
        el?.addEventListener("input", syncBehindTheScene);
      });
    };

    initEmbeddedState();
    hookEvents();
    syncBehindTheScene();
    renderTransactions();
    setFormMode("view");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRescheduleTrxPosting);
  } else {
    initRescheduleTrxPosting();
  }
})(window);
