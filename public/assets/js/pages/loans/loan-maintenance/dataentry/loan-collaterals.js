(function () {
  const root = document.querySelector("[data-lcol-root]");
  if (!root) return;

  const rowsBody = root.querySelector("[data-lcol-rows]");
  const emptyEl = root.querySelector("[data-lcol-empty]");

  const actionButtons = Array.from(root.querySelectorAll("[data-action]"));

  const editableFields = Array.from(
    root.querySelectorAll(
      "#CollateralID,#ApportionedRatio,#ApportionedValue,#Margin,#ApportionedCollateralValue,#LoanCollateralValue,#ReferenceNo,#AssignedDate,#ExchangeRate,#Owner,#CollateralType,#CollateralValue,#CurrencyID,#UsedCollateralValue,#LoanCurrencyID,#SanctionAmount"
    )
  );

    let mode = "view"; // view | add | edit
    let selectedRowId = null;
    let dataRows = [];

    function ensureEmptyState() {
      if (!rowsBody || !emptyEl) return;
      const hasRows = rowsBody.children.length > 0;
      emptyEl.toggleAttribute("hidden", hasRows);
    }

    function getAction(name) {
      return root.querySelector(`[data-action="${name}"]`);
    }

    function setFieldsEnabled(enabled) {
      editableFields.forEach((el) => {
        if (!el) return;
        el.disabled = !enabled;
      });
    }

    function clearTopForm() {
      editableFields.forEach((el) => {
        if (!el) return;
        el.value = "";
      });
    }

    function getContextFromParent() {
      const parentDoc = window.parent?.document;
      const read = (id) => parentDoc?.getElementById(id)?.value?.trim?.() || "";
      const branchId = read("BranchID");
      const accountId = read("AccountID");
      const loanSeries = read("LoanSeries");
      const loanRefNo = read("LoanRefNo");
      if (window.LoanCollateralsService) {
        window.LoanCollateralsService.setDynamicValue("BranchID", branchId);
      }
      return { branchId, accountId, loanSeries, loanRefNo };
    }

    function fillForm(row) {
      if (!row) return;
      const set = (id, val) => {
        const el = root.querySelector(`#${id}`);
        if (el) el.value = val == null ? "" : String(val);
      };

      set("CollateralID", row.CollateralID || row.collateralId);
      set("ReferenceNo", row.RefNo || row.referenceNo);
      set("AssignedDate", row.AssignedDate || row.assignedDate);
      set("ApportionedRatio", row.ApportionedRatio || row.apportionedRatio);
      set("ApportionedValue", row.ApportionedValue || row.apportionedValue);
      set("Margin", row.Margin || row.margin);
      set("ApportionedCollateralValue", row.ApportionedCollateralValue || row.apportionedCollateralValue);
      set("LoanCollateralValue", row.LoanCollateralValue || row.loanCollateralValue);
      set("ExchangeRate", row.ExchangeRate || row.exchangeRate);
      set("Owner", row.Owner || row.OwnerClientID);
      set("CollateralType", row.CollateralType || row.CollateralTypeName);
      set("CollateralValue", row.CollateralValue);
      set("CurrencyID", row.CurrencyID);
      set("UsedCollateralValue", row.UsedCollateralValue);
      set("LoanCurrencyID", row.AccountCurrencyID || row.LoanCurrencyID);
      set("SanctionAmount", row.SanctionedAmount || row.SanctionAmount);
    }

    function readPayload(context) {
      const read = (id) => root.querySelector(`#${id}`)?.value?.trim() || "";
      return {
        OurBranchID: context.branchId,
        AccountID: context.accountId,
        LoanSeries: context.loanSeries,
        LoanRefNo: context.loanRefNo,
        CollateralID: read("CollateralID"),
        RefNo: read("ReferenceNo"),
        AssignedDate: read("AssignedDate"),
        ApportionedRatio: read("ApportionedRatio"),
        ApportionedValue: read("ApportionedValue"),
        Margin: read("Margin"),
        ApportionedCollateralValue: read("ApportionedCollateralValue"),
        LoanCollateralValue: read("LoanCollateralValue"),
        ExchangeRate: read("ExchangeRate"),
        Owner: read("Owner"),
        CollateralType: read("CollateralType"),
        CollateralValue: read("CollateralValue"),
        CurrencyID: read("CurrencyID"),
        UsedCollateralValue: read("UsedCollateralValue"),
        LoanCurrencyID: read("LoanCurrencyID"),
        SanctionAmount: read("SanctionAmount"),
        Mode: mode,
        OperatorID: window.LoanCollateralsService?.getOperatorId?.() || "web_portal"
      };
    }

    function setMode(nextMode) {
      mode = nextMode;

      const editBtn = getAction("edit");
      const deleteBtn = getAction("delete");
      const saveBtn = getAction("save");
      const cancelBtn = getAction("cancel");

      if (mode === "view") {
        setFieldsEnabled(false);
        if (editBtn) editBtn.disabled = !selectedRowId;
        if (deleteBtn) deleteBtn.disabled = !selectedRowId;
        if (saveBtn) saveBtn.disabled = true;
        if (cancelBtn) cancelBtn.disabled = false;
        return;
      }

      if (mode === "add") {
        clearTopForm();
        setFieldsEnabled(true);
        selectedRowId = null;
        if (editBtn) editBtn.disabled = true;
        if (deleteBtn) deleteBtn.disabled = true;
        if (saveBtn) saveBtn.disabled = false;
        if (cancelBtn) cancelBtn.disabled = false;
        return;
      }

      if (mode === "edit") {
        setFieldsEnabled(true);
        if (editBtn) editBtn.disabled = true;
        if (deleteBtn) deleteBtn.disabled = true;
        if (saveBtn) saveBtn.disabled = false;
        if (cancelBtn) cancelBtn.disabled = false;
      }
    }

    function renderRows(rows) {
      if (!rowsBody) return;
      rowsBody.innerHTML = "";

      rows.forEach((r) => {
        const id = r.CollateralID || r.collateralId || "";
        const rowEl = document.createElement("tr");
        rowEl.setAttribute("data-row-id", id || "(new)");
        rowEl.innerHTML = `
          <td class="lcol-col-id"></td>
          <td class="lcol-col-val text-end"></td>
          <td class="lcol-col-mgn text-end"></td>
        `;
        rowEl.querySelector(".lcol-col-id").textContent = id;
        rowEl.querySelector(".lcol-col-val").textContent = r.ApportionedValue || r.apportionedValue || "";
        rowEl.querySelector(".lcol-col-mgn").textContent = r.Margin || r.margin || "";

        rowEl.addEventListener("click", () => {
          selectedRowId = id;
          Array.from(rowsBody.querySelectorAll("tr")).forEach((x) => x.classList.remove("is-selected"));
          rowEl.classList.add("is-selected");
          fillForm(r);
          setMode("view");
        });

        rowsBody.appendChild(rowEl);
      });

      ensureEmptyState();
    }

    function validatePayload(payload) {
      if (!payload.CollateralID) {
        alert("Collateral ID is required.");
        return false;
      }
      if (!payload.ApportionedValue) {
        alert("Apportioned Value is required.");
        return false;
      }
      return true;
    }

    async function loadData() {
      try {
        const ctx = getContextFromParent();
        const rows = await window.LoanCollateralsService.fetchCollaterals(ctx);
        dataRows = rows || [];
        renderRows(dataRows);
        setMode("view");
      } catch (err) {
        console.error("[Loan Collaterals] loadData error", err);
      }
    }

    async function handleSave() {
      const ctx = getContextFromParent();
      const payload = readPayload(ctx);
      if (!validatePayload(payload)) return;
      try {
        await window.LoanCollateralsService.saveCollateral(payload);
        await loadData();
        setMode("view");
      } catch (err) {
        console.error("[Loan Collaterals] save error", err);
        alert("Save failed: " + (err.message || "Unknown error"));
      }
    }

    function closeSubwindow() {
      window.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
    }

    actionButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-action");

        switch (action) {
          case "prev":
          case "next":
            alert(`${action === "prev" ? "Previous" : "Next"} not implemented.`);
            break;
          case "withdraw":
            alert("Withdraw not implemented.");
            break;
          case "add":
            setMode("add");
            break;
          case "edit":
            if (!selectedRowId) return;
            const row = dataRows.find((r) => (r.CollateralID || r.collateralId) === selectedRowId);
            fillForm(row);
            setMode("edit");
            break;
          case "delete":
            alert("Delete not implemented.");
            break;
          case "save": {
            handleSave();
            break;
          }
          case "cancel":
            if (mode === "view") {
              closeSubwindow();
              return;
            }
            setMode("view");
            if (selectedRowId) {
              const rowSel = dataRows.find((r) => (r.CollateralID || r.collateralId) === selectedRowId);
              fillForm(rowSel);
            } else {
              clearTopForm();
            }
            break;
          case "back":
            closeSubwindow();
            break;
        }
      });
    });

  // Lookup buttons use shared service wiring
  if (window.LoanCollateralsService) {
    window.LoanCollateralsService.initializeLookupButtons();
  }

  ensureEmptyState();
  setMode("view");
  loadData();
})();
