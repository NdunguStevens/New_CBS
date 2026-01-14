(function () {
  const root = document.querySelector("[data-lcol-root]");
  if (!root) return;

  const rowsBody = root.querySelector("[data-lcol-rows]");
  const emptyEl = root.querySelector("[data-lcol-empty]");

  const actionButtons = Array.from(root.querySelectorAll("[data-action]"));
  const lookupButtons = Array.from(root.querySelectorAll("[data-lookup]"));

  const editableFields = Array.from(
    root.querySelectorAll(
      "#CollateralID,#ApportionedRatio,#ApportionedValue,#Margin,#ApportionedCollateralValue,#LoanCollateralValue,#ReferenceNo,#AssignedDate,#ExchangeRate"
    )
  );

  let mode = "view"; // view | add | edit
  let selectedRowId = null;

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

  function readPayload() {
    return {
      collateralId: root.querySelector("#CollateralID")?.value || "",
      apportionedRatio: root.querySelector("#ApportionedRatio")?.value || "",
      apportionedValue: root.querySelector("#ApportionedValue")?.value || "",
      margin: root.querySelector("#Margin")?.value || "",
      referenceNo: root.querySelector("#ReferenceNo")?.value || "",
      assignedDate: root.querySelector("#AssignedDate")?.value || "",
      exchangeRate: root.querySelector("#ExchangeRate")?.value || "",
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

  function addOrUpdateRow(payload) {
    if (!rowsBody) return;

    const id = payload.collateralId || "(new)";
    selectedRowId = id;

    let row = rowsBody.querySelector(`[data-row-id="${CSS.escape(id)}"]`);
    if (!row) {
      row = document.createElement("tr");
      row.setAttribute("data-row-id", id);
      row.innerHTML = `
        <td class="lcol-col-id"></td>
        <td class="lcol-col-val text-end"></td>
        <td class="lcol-col-mgn text-end"></td>
      `;
      rowsBody.appendChild(row);

      row.addEventListener("click", () => {
        selectedRowId = id;
        Array.from(rowsBody.querySelectorAll("tr")).forEach((r) => r.classList.remove("is-selected"));
        row.classList.add("is-selected");
        setMode("view");
      });
    }

    row.querySelector(".lcol-col-id").textContent = payload.collateralId;
    row.querySelector(".lcol-col-val").textContent = payload.apportionedValue;
    row.querySelector(".lcol-col-mgn").textContent = payload.margin;

    Array.from(rowsBody.querySelectorAll("tr")).forEach((r) => r.classList.remove("is-selected"));
    row.classList.add("is-selected");

    ensureEmptyState();
  }

  function deleteSelected() {
    if (!rowsBody || !selectedRowId) return;
    const row = rowsBody.querySelector(`[data-row-id="${CSS.escape(selectedRowId)}"]`);
    if (!row) return;
    if (!confirm("Delete selected collateral?")) return;
    row.remove();
    selectedRowId = null;
    ensureEmptyState();
    setMode("view");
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
          alert(`${action === "prev" ? "Previous" : "Next"} is a prototype stub.`);
          break;
        case "withdraw":
          alert("Withdraw is a prototype stub.");
          break;
        case "add":
          setMode("add");
          break;
        case "edit":
          if (!selectedRowId) return;
          setMode("edit");
          break;
        case "delete":
          deleteSelected();
          break;
        case "save": {
          const payload = readPayload();
          console.log("[Loan Collaterals] Save", payload);
          addOrUpdateRow(payload);
          setMode("view");
          break;
        }
        case "cancel":
          // On legacy screens Cancel is often present; here it closes if in view mode.
          if (mode === "view") {
            closeSubwindow();
            return;
          }
          if (confirm("Cancel changes?")) {
            setMode("view");
          }
          break;
        case "back":
          closeSubwindow();
          break;
      }
    });
  });

  lookupButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-lookup") || "lookup";
      alert(`Lookup (${key}) is a prototype stub.`);
    });
  });

  // Init
  ensureEmptyState();
  setMode("view");
})();
