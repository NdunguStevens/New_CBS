(function (global) {
  if (global.__RepaymentAccountsLoaded) {
    console.warn("repayment-accounts.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__RepaymentAccountsLoaded = true;

  function initRepaymentAccounts() {
    const shell = document.querySelector("[data-lra-shell]");
    if (!shell) return;

    const els = {
      isRepayment: document.getElementById("IsRepaymentAccount"),
      isMain: document.getElementById("IsMainRepaymentAccount"),
      recoveryOrder: document.getElementById("RecoveryOrder"),

      modifiedBy: document.getElementById("ModifiedBy"),
      modifiedOn: document.getElementById("ModifiedOn"),
      supervisedBy: document.getElementById("SupervisedBy"),
      supervisedOn: document.getElementById("SupervisedOn"),

      rowsBody: document.querySelector("[data-lra-rows]"),
      empty: document.querySelector("[data-lra-empty]")
    };

    const buttons = {
      edit: document.querySelector("[data-action='edit']"),
      save: document.querySelector("[data-action='save']"),
      cancel: document.querySelector("[data-action='cancel']"),
      back: document.querySelector("[data-action='back']"),

      alter: document.querySelector("[data-action='alter']"),
      update: document.querySelector("[data-action='update']"),
      clear: document.querySelector("[data-action='clear']")
    };

    const state = {
      mode: "view",
      selectedIndex: -1,
      rows: []
    };

    const setMode = (mode) => {
      state.mode = mode;
      const editable = mode === "edit";

      [els.isRepayment, els.isMain, els.recoveryOrder].forEach((el) => {
        if (!el) return;
        el.disabled = !editable;
      });

      if (buttons.alter) buttons.alter.disabled = !editable;
      if (buttons.update) buttons.update.disabled = !editable;
      if (buttons.clear) buttons.clear.disabled = !editable;

      if (buttons.edit) buttons.edit.disabled = editable;
      if (buttons.save) buttons.save.disabled = !editable;
      if (buttons.cancel) buttons.cancel.disabled = !editable;
    };

    const render = () => {
      if (!els.rowsBody) return;
      els.rowsBody.innerHTML = "";

      if (!state.rows.length) {
        els.empty?.classList.remove("d-none");
        return;
      }

      els.empty?.classList.add("d-none");

      state.rows.forEach((row, idx) => {
        const tr = document.createElement("tr");
        tr.className = idx === state.selectedIndex ? "table-active" : "";
        tr.innerHTML = `
          <td class="text-center"><input class="form-check-input" type="checkbox" ${row.isRepayment ? "checked" : ""} disabled></td>
          <td>${row.repaymentAccountId || ""}</td>
          <td>${row.accountName || ""}</td>
          <td class="text-center"><input class="form-check-input" type="checkbox" ${row.isMain ? "checked" : ""} disabled></td>
          <td class="text-end">${row.recoveryOrder ?? ""}</td>
        `;
        tr.addEventListener("click", () => {
          state.selectedIndex = idx;
          if (els.isRepayment) els.isRepayment.checked = !!row.isRepayment;
          if (els.isMain) els.isMain.checked = !!row.isMain;
          if (els.recoveryOrder) els.recoveryOrder.value = row.recoveryOrder ?? "";
          render();
        });
        els.rowsBody.appendChild(tr);
      });
    };

    const clearEditor = () => {
      if (els.isRepayment) els.isRepayment.checked = false;
      if (els.isMain) els.isMain.checked = false;
      if (els.recoveryOrder) els.recoveryOrder.value = "";
      state.selectedIndex = -1;
      render();
    };

    const handleUpdate = () => {
      if (state.mode !== "edit") return;
      if (state.selectedIndex < 0) {
        alert("Select a row to update.");
        return;
      }

      const existing = state.rows[state.selectedIndex];
      state.rows[state.selectedIndex] = {
        ...existing,
        isRepayment: !!els.isRepayment?.checked,
        isMain: !!els.isMain?.checked,
        recoveryOrder: String(els.recoveryOrder?.value || "").trim()
      };
      render();
    };

    const handleAlter = () => {
      if (state.mode !== "edit") return;
      if (state.selectedIndex < 0) {
        alert("Select a row to alter.");
        return;
      }
      els.recoveryOrder?.focus();
    };

    const handleSave = () => {
      if (state.mode !== "edit") return;
      console.log("Saving repayment accounts (prototype)", {
        rows: state.rows
      });
      alert("Saved (prototype). Hook up API when ready.");
      setMode("view");
    };

    const handleCancel = () => {
      if (state.mode !== "edit") return;
      if (!confirm("Cancel changes?")) return;
      setMode("view");
      clearEditor();
    };

    const requestClose = () => {
      try {
        global.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
      } catch {
        // ignore
      }
    };

    // Wire actions
    buttons.edit?.addEventListener("click", () => setMode("edit"));
    buttons.save?.addEventListener("click", handleSave);
    buttons.cancel?.addEventListener("click", handleCancel);
    buttons.back?.addEventListener("click", requestClose);

    buttons.alter?.addEventListener("click", handleAlter);
    buttons.update?.addEventListener("click", handleUpdate);
    buttons.clear?.addEventListener("click", clearEditor);

    // Demo initial state: empty grid like legacy screenshot.
    state.rows = [];

    setMode("view");
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRepaymentAccounts);
  } else {
    initRepaymentAccounts();
  }
})(window);
