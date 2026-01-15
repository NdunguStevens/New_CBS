(function () {
  const root = document.querySelector("[data-lmg-root]");
  if (!root) return;

  const actionButtons = Array.from(root.querySelectorAll("[data-action]"));
  const lookupButtons = Array.from(root.querySelectorAll("[data-lookup]"));

  const fields = Array.from(
    root.querySelectorAll(
      "#GuarantorType,#GuarantorID,#InstitutionID,#ClientID,#GuaranteeAmount,#Remarks"
    )
  );

  const statusEl = root.querySelector("[data-lmg-status]");
  const rowsBody = root.querySelector("[data-lmg-rows]");
  const emptyEl = root.querySelector("[data-lmg-empty]");

  let mode = "view"; // view | add | edit
  let selectedRowId = null;

  function setStatus(message, kind) {
    if (!statusEl) return;
    statusEl.textContent = message || "";
    statusEl.classList.toggle("is-error", kind === "error");
  }

  function setFieldsEnabled(enabled) {
    fields.forEach((el) => {
      if (!el) return;
      el.disabled = !enabled;
    });
  }

  function getAction(name) {
    return root.querySelector(`[data-action="${name}"]`);
  }

  function setActionState() {
    const addBtn = getAction("add");
    const editBtn = getAction("edit");
    const saveBtn = getAction("save");
    const cancelBtn = getAction("cancel");

    if (mode === "view") {
      if (addBtn) addBtn.disabled = false;
      if (editBtn) editBtn.disabled = !selectedRowId;
      if (saveBtn) saveBtn.disabled = true;
      if (cancelBtn) cancelBtn.disabled = true;
      setFieldsEnabled(false);
      return;
    }

    if (mode === "add" || mode === "edit") {
      if (addBtn) addBtn.disabled = true;
      if (editBtn) editBtn.disabled = true;
      if (saveBtn) saveBtn.disabled = false;
      if (cancelBtn) cancelBtn.disabled = false;
      setFieldsEnabled(true);
    }
  }

  function clearForm() {
    const guarantorType = root.querySelector("#GuarantorType");
    const guarantorId = root.querySelector("#GuarantorID");
    const institutionId = root.querySelector("#InstitutionID");
    const clientId = root.querySelector("#ClientID");
    const guaranteeAmount = root.querySelector("#GuaranteeAmount");
    const remarks = root.querySelector("#Remarks");

    if (guarantorType) guarantorType.value = "";
    if (guarantorId) guarantorId.value = "";
    if (institutionId) institutionId.value = "";
    if (clientId) clientId.value = "";
    if (guaranteeAmount) guaranteeAmount.value = "";
    if (remarks) remarks.value = "";
  }

  function readPayload() {
    const payload = {
      guarantorType: root.querySelector("#GuarantorType")?.value || "",
      guarantorId: root.querySelector("#GuarantorID")?.value || "",
      institutionId: root.querySelector("#InstitutionID")?.value || "",
      clientId: root.querySelector("#ClientID")?.value || "",
      guaranteeAmount: root.querySelector("#GuaranteeAmount")?.value || "",
      remarks: root.querySelector("#Remarks")?.value || "",
    };
    return payload;
  }

  function ensureRowsVisible() {
    if (!rowsBody || !emptyEl) return;
    const hasRows = rowsBody.children.length > 0;
    emptyEl.toggleAttribute("hidden", hasRows);
  }

  function addOrUpdateRow(payload) {
    if (!rowsBody) return;

    // For prototype purposes: treat Guarantor ID as the unique key
    const id = payload.guarantorId || "(new)";
    selectedRowId = id;

    let row = rowsBody.querySelector(`[data-row-id="${CSS.escape(id)}"]`);
    if (!row) {
      row = document.createElement("tr");
      row.setAttribute("data-row-id", id);
      row.innerHTML = `
        <td class="lmg-col-id"></td>
        <td class="lmg-col-name"></td>
        <td class="lmg-col-amt text-end"></td>
      `;
      rowsBody.appendChild(row);

      row.addEventListener("click", () => {
        selectedRowId = id;
        Array.from(rowsBody.querySelectorAll("tr")).forEach((r) => r.classList.remove("is-selected"));
        row.classList.add("is-selected");
        setActionState();
      });
    }

    row.querySelector(".lmg-col-id").textContent = payload.guarantorId || "";
    row.querySelector(".lmg-col-name").textContent = payload.guarantorType ? `${payload.guarantorType}` : "";
    row.querySelector(".lmg-col-amt").textContent = payload.guaranteeAmount || "";

    // Select it
    Array.from(rowsBody.querySelectorAll("tr")).forEach((r) => r.classList.remove("is-selected"));
    row.classList.add("is-selected");

    ensureRowsVisible();
  }

  function setMode(nextMode) {
    mode = nextMode;
    setStatus("", "");
    setActionState();

    if (mode === "add") {
      clearForm();
      setStatus("Enter Guarantor details.", "");
    }

    if (mode === "edit") {
      setStatus("Edit Guarantor details.", "");
    }

    if (mode === "view") {
      setStatus("", "");
    }
  }

  function closeSubwindow() {
    window.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
  }

  actionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-action");

      switch (action) {
        case "add":
          setMode("add");
          break;
        case "edit":
          if (!selectedRowId) return;
          setMode("edit");
          break;
        case "save": {
          const payload = readPayload();
          console.log("[Loan Guarantor] Save", payload);

          if (!payload.guarantorId) {
            setStatus("Please Enter Valid Guarantor ID [No:403005]", "error");
            return;
          }

          addOrUpdateRow(payload);
          setMode("view");
          break;
        }
        case "cancel":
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
  ensureRowsVisible();
  setMode("view");
})();
