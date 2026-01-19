(function () {
  const root = document.querySelector("[data-lco-root]");
  if (!root) return;

  const actionButtons = Array.from(root.querySelectorAll("[data-action]"));
  const statusEl = root.querySelector("[data-lco-status]");

  const editableFields = Array.from(
    root.querySelectorAll("#ClosingRemarks")
  );

  const btsFields = Array.from(
    root.querySelectorAll(
      "#BtsRemarks,#LoanBalance,#FreezedAmount,#ClosedBy,#LoanStatus,#ClosedOn"
    )
  );

  let mode = "view"; // view | edit

  function setStatus(message, kind) {
    if (!statusEl) return;
    statusEl.textContent = message || "";
    statusEl.classList.toggle("is-error", kind === "error");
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

  function setActionState() {
    const editBtn = getAction("edit");
    const saveBtn = getAction("save");

    if (mode === "view") {
      if (editBtn) editBtn.disabled = false;
      if (saveBtn) saveBtn.disabled = true;
      setFieldsEnabled(false);
      return;
    }

    if (mode === "edit") {
      if (editBtn) editBtn.disabled = true;
      if (saveBtn) saveBtn.disabled = false;
      setFieldsEnabled(true);
    }
  }

  function setMode(nextMode) {
    mode = nextMode;
    setStatus("", "");
    setActionState();
  }

  function readPayload() {
    return {
      remarks: root.querySelector("#ClosingRemarks")?.value || "",
    };
  }

  function hydrateBts() {
    // Prototype defaults, mirrors screenshot fields
    const defaults = {
      BtsRemarks: "",
      LoanBalance: "",
      FreezedAmount: "",
      ClosedBy: "",
      LoanStatus: "",
      ClosedOn: "",
    };

    btsFields.forEach((el) => {
      if (!el) return;
      el.value = defaults[el.id] ?? "";
      el.disabled = true;
    });
  }

  function closeSubwindow() {
    window.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
  }

  actionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-action");

      switch (action) {
        case "edit":
          setMode("edit");
          break;
        case "save": {
          const payload = readPayload();
          console.log("[Loan Closing/Opening] Save", payload);
          setMode("view");
          break;
        }
        case "cancel":
          if (mode === "edit") {
            if (confirm("Cancel changes?")) {
              setMode("view");
              setStatus("Failed to convert parameter value from a String to a Int16.", "error");
            }
          } else {
            closeSubwindow();
          }
          break;
        case "back":
          closeSubwindow();
          break;
      }
    });
  });

  hydrateBts();
  setMode("view");
  setStatus("Failed to convert parameter value from a String to a Int16.", "error");
})();
