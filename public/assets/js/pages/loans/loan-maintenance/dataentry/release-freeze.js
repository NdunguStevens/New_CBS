(function (global) {
  if (global.__ReleaseFreezeLoaded) {
    console.warn("release-freeze.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__ReleaseFreezeLoaded = true;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const ReleaseFreezeService = global.LoanReleaseFreezeService;

  if (!ReleaseFreezeService) {
    console.error("[ReleaseFreezeInstruction] LoanReleaseFreezeService not loaded");
    return;
  }

  function init() {
    const root = $("[data-lrf-root]");
    if (!root) return;

    // ========================
    // DOM Element References
    // ========================
    const actionBtns = {
      view: $("[data-action='view']", root),
      edit: $("[data-action='edit']", root),
      save: $("[data-action='save']", root),
      cancel: $("[data-action='cancel']", root),
      back: $("[data-action='back']", root)
    };

    const selectAllCheckbox = $("#SelectAll", root);
    const rowsBody = $("[data-lrf-rows]", root);
    const emptyEl = $("[data-lrf-empty]", root);
    const statusEl = $("[data-lrf-status]", root);

    // Form fields
    const fields = {
      releaseReason: $("#ReleaseReason", root),
      reason: $("#Reason", root),
      referenceID: $("#ReferenceID", root),
      freezeValue: $("#FreezeValue", root),
      accountID: $("#AccountID", root),
      freezeDate: $("#FreezeDate", root),
      effectiveDate: $("#EffectiveDate", root),
      freezeCategory: $("#FreezeCategory", root),
      description: $("#Description", root),
      createdBy: $("#CreatedBy", root),
      modifiedBy: $("#ModifiedBy", root),
      supervisedBy: $("#SupervisedBy", root),
      createdOn: $("#CreatedOn", root),
      modifiedOn: $("#ModifiedOn", root),
      supervisedOn: $("#SupervisedOn", root)
    };

    // ========================
    // State Management
    // ========================
    let mode = 'view';
    let freezeRecords = [];
    let selectedIndices = new Set();
    let isSupervised = false;

    // ========================
    // Utility Functions
    // ========================
    function showMessage(msg, color = "Red") {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.style.color = color === "Red" ? "red" : color === "Green" ? "green" : "orange";
      statusEl.style.display = msg ? "block" : "none";
      console.log(`[ReleaseFreezeInstruction] ${color}: ${msg}`);
    }

    function clearMessage() {
      if (statusEl) {
        statusEl.textContent = "";
        statusEl.style.display = "none";
      }
    }

    function formatDate(val) {
      if (!val) return '';
      if (typeof val === 'string' && val.length >= 10) return val.substring(0, 10);
      return val;
    }

    function getContextFromParent() {
      const parentDoc = window.parent?.document;
      if (!parentDoc) {
        console.warn("[ReleaseFreezeInstruction] Cannot access parent document");
        return null;
      }

      const read = (id) => parentDoc?.getElementById(id)?.value?.trim?.() || "";
      const branchId = read("BranchID");
      const accountId = read("AccountID");
      const loanSeries = read("LoanSeries") || 0;

      if (ReleaseFreezeService) {
        ReleaseFreezeService.setDynamicValue("BranchID", branchId);
      }

      console.log("[ReleaseFreezeInstruction] Context from parent:", { branchId, accountId, loanSeries });
      return { branchId, accountId, loanSeries };
    }

    // ========================
    // Data Loading
    // ========================
    async function loadData() {
      const context = getContextFromParent();
      if (!context) {
        showMessage("Cannot retrieve account context", "Red");
        return;
      }

      try {
        const result = await ReleaseFreezeService.fetchFreezes(context);
        if (result.success) {
          freezeRecords = result.data || [];
          selectedIndices.clear();
          renderGrid(freezeRecords);
          clearMessage();
          console.log("[ReleaseFreezeInstruction] Loaded", freezeRecords.length, "freeze records");
        } else {
          showMessage("Failed to load freeze records", "Red");
        }
      } catch (error) {
        console.error("[ReleaseFreezeInstruction] Load error:", error);
        showMessage("Error loading data: " + error.message, "Red");
      }
    }

    // ========================
    // Grid Rendering
    // ========================
    function renderGrid(records) {
      if (!rowsBody) return;

      freezeRecords = records || [];
      rowsBody.innerHTML = "";

      if (freezeRecords.length === 0) {
        if (emptyEl) emptyEl.removeAttribute("hidden");
        return;
      }

      if (emptyEl) emptyEl.setAttribute("hidden", "");

      freezeRecords.forEach((record, idx) => {
        const row = document.createElement("tr");
        const isSelected = selectedIndices.has(idx);

        if (isSelected) {
          row.classList.add("table-active");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "form-check-input";
        checkbox.checked = isSelected;
        checkbox.addEventListener("change", (e) => {
          if (e.target.checked) {
            selectedIndices.add(idx);
          } else {
            selectedIndices.delete(idx);
          }
          row.classList.toggle("table-active", e.target.checked);
          updateBTSFields(idx);
        });

        row.addEventListener("click", () => {
          selectedIndices.clear();
          selectedIndices.add(idx);
          $$("tbody tr", rowsBody).forEach((r, i) => {
            r.classList.toggle("table-active", i === idx);
            const cb = r.querySelector("input[type='checkbox']");
            if (cb) cb.checked = i === idx;
          });
          updateBTSFields(idx);
        });

        const checkboxCell = document.createElement("td");
        checkboxCell.appendChild(checkbox);
        row.appendChild(checkboxCell);

        row.appendChild(createCell(record.ReferenceID || ""));
        row.appendChild(createCell(record.OurBranchID || ""));
        row.appendChild(createCell(record.AccountID || ""));
        row.appendChild(createCell(record.Description || record.Name || ""));
        row.appendChild(createCell(record.FreezeCategory || ""));
        row.appendChild(createCell(formatNumber(record.FreezedValue || 0), "text-end"));

        rowsBody.appendChild(row);
      });
    }

    function createCell(content, className = "") {
      const cell = document.createElement("td");
      cell.textContent = content;
      if (className) cell.className = className;
      return cell;
    }

    function formatNumber(num) {
      return parseFloat(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function updateBTSFields(index) {
      if (index < 0 || index >= freezeRecords.length) {
        clearBTSFields();
        return;
      }

      const record = freezeRecords[index];
      if (fields.reason) fields.reason.value = record.Reason || "";
      if (fields.referenceID) fields.referenceID.value = record.ReferenceID || "";
      if (fields.freezeValue) fields.freezeValue.value = record.FreezedValue || "";
      if (fields.accountID) fields.accountID.value = record.AccountID || "";
      if (fields.freezeDate) fields.freezeDate.value = formatDate(record.FreezedDate || "");
      if (fields.effectiveDate) fields.effectiveDate.value = formatDate(record.EffectiveDate || "");
      if (fields.freezeCategory) fields.freezeCategory.value = record.FreezeCategory || "";
      if (fields.description) fields.description.value = record.Description || record.Name || "";
      if (fields.createdBy) fields.createdBy.value = record.CreatedBy || "";
      if (fields.modifiedBy) fields.modifiedBy.value = record.ModifiedBy || "";
      if (fields.supervisedBy) fields.supervisedBy.value = record.SupervisedBy || "";
      if (fields.createdOn) fields.createdOn.value = formatDate(record.CreatedOn || "");
      if (fields.modifiedOn) fields.modifiedOn.value = formatDate(record.ModifiedOn || "");
      if (fields.supervisedOn) fields.supervisedOn.value = formatDate(record.SupervisedOn || "");
    }

    function clearBTSFields() {
      Object.values(fields).forEach((field) => {
        if (field && field.id !== 'ReleaseReason') field.value = "";
      });
    }

    // ========================
    // Mode Management
    // ========================
    function setMode(nextMode) {
      mode = nextMode;

      if (nextMode === 'view') {
        if (actionBtns.view) actionBtns.view.disabled = false;
        if (actionBtns.edit) actionBtns.edit.disabled = false;
        if (actionBtns.save) actionBtns.save.disabled = true;
        if (actionBtns.cancel) actionBtns.cancel.disabled = true;
        if (fields.releaseReason) fields.releaseReason.disabled = true;
        if (selectAllCheckbox) selectAllCheckbox.disabled = true;
        $$("tbody tr input[type='checkbox']", root).forEach((cb) => cb.disabled = true);
      }

      if (nextMode === 'edit') {
        if (actionBtns.view) actionBtns.view.disabled = true;
        if (actionBtns.edit) actionBtns.edit.disabled = true;
        if (actionBtns.save) actionBtns.save.disabled = false;
        if (actionBtns.cancel) actionBtns.cancel.disabled = false;
        if (fields.releaseReason) fields.releaseReason.disabled = false;
        if (selectAllCheckbox) selectAllCheckbox.disabled = false;
        $$("tbody tr input[type='checkbox']", root).forEach((cb) => cb.disabled = false);
        if (fields.releaseReason) fields.releaseReason.focus();
      }
    }

    // ========================
    // Validation
    // ========================
    function validateForm() {
      clearMessage();

      if (!fields.releaseReason || !fields.releaseReason.value.trim()) {
        showMessage("Release Reason is required", "Red");
        if (fields.releaseReason) fields.releaseReason.focus();
        return false;
      }

      if (selectedIndices.size === 0) {
        showMessage("Please select at least one freeze record", "Red");
        return false;
      }

      return true;
    }

    // ========================
    // Save Handler
    // ========================
    async function handleSave() {
      if (!validateForm()) {
        return;
      }

      const context = getContextFromParent();
      if (!context) {
        showMessage("Cannot retrieve account context", "Red");
        return;
      }

      try {
        // Build save requests for selected records
        const releaseReason = fields.releaseReason?.value?.trim() || "";
        const selectedRecords = Array.from(selectedIndices)
          .map((idx) => freezeRecords[idx])
          .filter(Boolean);

        if (selectedRecords.length === 0) {
          showMessage("No records selected", "Red");
          return;
        }

        // Save each selected record
        for (const record of selectedRecords) {
          const payload = {
            OurBranchID: context.branchId,
            AccountID: context.accountId,
            LoanSeries: context.loanSeries || 0,
            TableID: record.TableID || "",
            ReferenceID: record.ReferenceID || "",
            FreezeValue: record.FreezedValue || 0,
            Description: record.Description || record.Name || "",
            FreezedDate: record.FreezedDate || "",
            EffectiveDate: record.EffectiveDate || "",
            FreezeCategory: record.FreezeCategory || "",
            Reason: releaseReason,
            CreatedBy: record.CreatedBy || ReleaseFreezeService.getOperatorId(),
            CreatedOn: record.CreatedOn || "",
            ModifiedBy: ReleaseFreezeService.getOperatorId(),
            ModifiedOn: new Date().toISOString(),
            SupervisedBy: "",
            UpdateCount: record.UpdateCount || 0,
            NewRecord: 0
          };

          console.log("[ReleaseFreezeInstruction] Saving record:", payload);
          const result = await ReleaseFreezeService.saveFreezeRelease(payload);

          if (!result.success) {
            showMessage("Save failed: " + (result.error || "Unknown error"), "Red");
            return;
          }
        }

        alert("Data Saved Successfully");
        selectedIndices.clear();
        if (fields.releaseReason) fields.releaseReason.value = "";
        await loadData();
        setMode("view");
        clearMessage();
      } catch (error) {
        console.error("[ReleaseFreezeInstruction] Save error:", error);
        showMessage("Error saving: " + error.message, "Red");
      }
    }

    // ========================
    // Event Listeners
    // ========================
    actionBtns.view?.addEventListener("click", () => {
      setMode("view");
      loadData();
    });

    actionBtns.edit?.addEventListener("click", () => {
      setMode("edit");
    });

    actionBtns.save?.addEventListener("click", handleSave);

    actionBtns.cancel?.addEventListener("click", () => {
      if (confirm("Cancel changes?")) {
        setMode("view");
        if (fields.releaseReason) fields.releaseReason.value = "";
        selectedIndices.clear();
        renderGrid(freezeRecords);
        clearMessage();
      }
    });

    actionBtns.back?.addEventListener("click", () => {
      try {
        global.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
      } catch {
        // ignore
      }
    });

    selectAllCheckbox?.addEventListener("change", (e) => {
      if (e.target.checked) {
        freezeRecords.forEach((_, idx) => selectedIndices.add(idx));
      } else {
        selectedIndices.clear();
      }
      renderGrid(freezeRecords);
    });

    // ========================
    // Initialization
    // ========================
    console.log("[ReleaseFreezeInstruction] Initializing");
    setMode("view");
    loadData();
  }

  // Initialize on DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);

