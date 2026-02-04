/**
 * Rule Details Data Entry Module
 * Handles CRUD operations for Accounting Rule Details
 */
(() => {
  if (window.__kairoRuleDetailsLoaded) return;
  window.__kairoRuleDetailsLoaded = true;

  console.log("[RuleDetails] Script loaded");

  // ============================================
  // CONSTANTS
  // ============================================
  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  // ============================================
  // STATE
  // ============================================
  const state = {
    mode: MODES.VIEW,
    currentRecord: null,
    selectedRowIndex: -1,
    hasLoadedRecord: false,
    parentData: null,
    // Dropdown data
    events: [],
    components: [],
    accountTags: [],
    // Grid data
    ruleDetails: [],
  };

  // ============================================
  // HELPERS
  // ============================================
  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function getFieldValue(fieldId) {
    const field = qs(`#${fieldId}`);
    if (!field) return "";
    if (field.type === "checkbox") return field.checked;
    return (field.value || "").trim();
  }

  function setFieldValue(fieldId, value) {
    const field = qs(`#${fieldId}`);
    if (!field) return;
    if (field.type === "checkbox") {
      field.checked = value === true || value === 1 || value === "1" || value === "Y";
    } else {
      field.value = value == null ? "" : String(value);
    }
  }

  function showLoading(show = true) {
    const overlay = qs("#loadingOverlay");
    if (overlay) {
      overlay.hidden = !show;
    }
  }

  function showMessage(message, type = "info") {
    const panel = qs(".am-message-panel");
    if (!panel) return;

    panel.className = `am-message-panel am-message-panel--${type}`;
    const icon = panel.querySelector("i");
    const span = panel.querySelector("span");

    if (icon) {
      const icons = {
        success: "bi-check-circle",
        error: "bi-exclamation-triangle",
        warning: "bi-exclamation-circle",
        info: "bi-info-circle",
      };
      icon.className = `bi ${icons[type] || icons.info}`;
    }
    if (span) {
      span.textContent = message;
    }

    panel.hidden = false;
    setTimeout(() => {
      panel.hidden = true;
    }, 4000);
  }

  function clearFormFields() {
    setFieldValue("Component", "");
    setFieldValue("DebitAccountTag", "");
    setFieldValue("CreditAccountTag", "");
    setFieldValue("Narration", "");
    qs("#ComponentDetails").textContent = "Component details will appear here";
  }

  function setFormFieldsEnabled(enabled) {
    const fields = ["Component", "DebitAccountTag", "CreditAccountTag", "Narration"];
    fields.forEach((id) => {
      const field = qs(`#${id}`);
      if (field) field.disabled = !enabled;
    });

    // Enable/disable inline action buttons based on mode
    qsa("[data-inline-action]").forEach((btn) => {
      const action = btn.getAttribute("data-inline-action");
      if (action === "new") {
        btn.disabled = state.mode === MODES.VIEW && !state.hasLoadedRecord;
      } else if (action === "clear") {
        btn.disabled = state.mode === MODES.VIEW;
      } else {
        btn.disabled = state.mode === MODES.VIEW || state.selectedRowIndex < 0;
      }
    });
  }

  // ============================================
  // API CALLS
  // ============================================
  async function callApi(formId, requestData) {
    const env = window.Environment || {};
    const baseUrl = env.baseUrlSystemCodes || "http://localhost:5059";

    const envelope = {
      RequestID: formId,
      FormId: formId,
      RequestData: requestData,
      RequestTime: new Date().toISOString().split(".")[0],
      AppName: "PROJECT_KAIRO",
      Checksum: "",
    };

    console.log(`[RuleDetails] API Call - ${formId}:`, envelope);

    try {
      const response = await fetch(`${baseUrl}/api/PostRequest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          skipToken: "true",
        },
        body: JSON.stringify(envelope),
      });

      const data = await response.json();
      console.log(`[RuleDetails] API Response - ${formId}:`, data);

      // Normalize response
      if (data?.ResponseCode === "00" || data?.responseCode === "00") {
        return {
          success: true,
          data: data.Details || data.details || data,
        };
      }

      return {
        success: false,
        message: data?.ResponseMessage || data?.responseMessage || "API call failed",
        data: null,
      };
    } catch (error) {
      console.error(`[RuleDetails] API Error - ${formId}:`, error);
      return {
        success: false,
        message: error.message || "Network error",
        data: null,
      };
    }
  }

  // ============================================
  // DROPDOWN POPULATION
  // ============================================
  function populateDropdown(selectId, items, valueKey, textKey, placeholder = "--Select--") {
    const select = qs(`#${selectId}`);
    if (!select) return;

    select.innerHTML = "";
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = placeholder;
    select.appendChild(opt);

    (items || []).forEach((item) => {
      const option = document.createElement("option");
      option.value = item[valueKey] || "";
      option.textContent = item[textKey] || item[valueKey] || "";
      select.appendChild(option);
    });
  }

  async function loadEvents() {
    // Load events for the accounting rule
    const result = await callApi("dbo.p_GetAccountingEvents", {
      OurBranchID: state.parentData?.RequestData?.OurBranchID || "0101",
      BankID: state.parentData?.RequestData?.BankID || "00",
    });

    if (result.success && Array.isArray(result.data)) {
      state.events = result.data;
      populateDropdown("Event", state.events, "EventID", "EventDescription");
    } else {
      // Fallback - populate with sample events if API fails
      state.events = [
        { EventID: "DISBURSEMENT", EventDescription: "Disbursement" },
        { EventID: "REPAYMENT", EventDescription: "Repayment" },
        { EventID: "INTEREST_ACCRUAL", EventDescription: "Interest Accrual" },
        { EventID: "FEE_COLLECTION", EventDescription: "Fee Collection" },
      ];
      populateDropdown("Event", state.events, "EventID", "EventDescription");
    }
  }

  async function loadComponents() {
    const result = await callApi("dbo.p_GetAccountingComponents", {
      OurBranchID: state.parentData?.RequestData?.OurBranchID || "0101",
      BankID: state.parentData?.RequestData?.BankID || "00",
      ProductType: state.parentData?.RequestData?.ProductType || "",
    });

    if (result.success && Array.isArray(result.data)) {
      state.components = result.data;
      populateDropdown("Component", state.components, "ComponentID", "ComponentDescription");
    } else {
      // Fallback
      state.components = [
        { ComponentID: "PRINCIPAL", ComponentDescription: "Principal" },
        { ComponentID: "INTEREST", ComponentDescription: "Interest" },
        { ComponentID: "FEE", ComponentDescription: "Fee" },
        { ComponentID: "PENALTY", ComponentDescription: "Penalty" },
      ];
      populateDropdown("Component", state.components, "ComponentID", "ComponentDescription");
    }
  }

  async function loadAccountTags() {
    const result = await callApi("dbo.p_GetAccountTags", {
      OurBranchID: state.parentData?.RequestData?.OurBranchID || "0101",
      BankID: state.parentData?.RequestData?.BankID || "00",
    });

    if (result.success && Array.isArray(result.data)) {
      state.accountTags = result.data;
    } else {
      // Fallback
      state.accountTags = [
        { TagID: "LOAN_ACCOUNT", TagDescription: "Loan Account" },
        { TagID: "INTEREST_RECEIVABLE", TagDescription: "Interest Receivable" },
        { TagID: "INTEREST_INCOME", TagDescription: "Interest Income" },
        { TagID: "FEE_INCOME", TagDescription: "Fee Income" },
        { TagID: "CUSTOMER_ACCOUNT", TagDescription: "Customer Account" },
      ];
    }

    populateDropdown("DebitAccountTag", state.accountTags, "TagID", "TagDescription");
    populateDropdown("CreditAccountTag", state.accountTags, "TagID", "TagDescription");
  }

  // ============================================
  // GRID / TABLE
  // ============================================
  function renderGrid() {
    const tbody = qs("#RuleDetailsBody");
    if (!tbody) return;

    if (state.ruleDetails.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="py-2">No records to display.</td>
        </tr>
      `;
      updateRecordCount();
      return;
    }

    tbody.innerHTML = state.ruleDetails
      .map(
        (row, index) => `
        <tr data-row-index="${index}" class="${index === state.selectedRowIndex ? "table-primary" : ""}">
          <td>${row.ComponentDescription || row.Component || ""}</td>
          <td>${row.DebitAccountTagDescription || row.DebitAccountTag || ""}</td>
          <td>${row.CreditAccountTagDescription || row.CreditAccountTag || ""}</td>
          <td>${row.DebitTrxID || ""}</td>
          <td>${row.CreditTrxID || ""}</td>
        </tr>
      `
      )
      .join("");

    // Attach click handlers to rows
    qsa("#RuleDetailsBody tr[data-row-index]").forEach((tr) => {
      tr.addEventListener("click", () => {
        const index = parseInt(tr.getAttribute("data-row-index"), 10);
        selectRow(index);
      });
    });

    updateRecordCount();
  }

  function updateRecordCount() {
    const countEl = qs("#recordCount");
    if (countEl) {
      countEl.textContent = `${state.ruleDetails.length} record${state.ruleDetails.length !== 1 ? "s" : ""}`;
    }
  }

  function selectRow(index) {
    state.selectedRowIndex = index;
    const record = state.ruleDetails[index];

    // Highlight selected row
    qsa("#RuleDetailsBody tr").forEach((tr, i) => {
      tr.classList.toggle("table-primary", i === index);
    });

    // Populate form with selected row data
    if (record) {
      setFieldValue("Component", record.ComponentID || record.Component || "");
      setFieldValue("DebitAccountTag", record.DebitAccountTagID || record.DebitAccountTag || "");
      setFieldValue("CreditAccountTag", record.CreditAccountTagID || record.CreditAccountTag || "");
      setFieldValue("Narration", record.Narration || "");

      // Update component details
      const componentDetails = qs("#ComponentDetails");
      if (componentDetails) {
        componentDetails.textContent = record.ComponentDescription || "Component details";
      }
    }

    // Update button states
    setFormFieldsEnabled(state.mode !== MODES.VIEW);
  }

  // ============================================
  // LOAD RULE DETAILS
  // ============================================
  async function loadRuleDetails() {
    if (!state.parentData?.RequestData?.AccountingRuleId) {
      showMessage("No Accounting Rule ID provided", "warning");
      return;
    }

    showLoading(true);

    const result = await callApi("dbo.p_GetRuleDetails", {
      OurBranchID: state.parentData.RequestData.OurBranchID || "0101",
      BankID: state.parentData.RequestData.BankID || "00",
      AccountingRuleId: state.parentData.RequestData.AccountingRuleId,
      ProductType: state.parentData.RequestData.ProductType || "",
      OperatorID: state.parentData.RequestData.OperatorID || "ADMIN",
    });

    showLoading(false);

    if (result.success && Array.isArray(result.data)) {
      state.ruleDetails = result.data;
      state.hasLoadedRecord = true;
      renderGrid();
      showMessage(`Loaded ${state.ruleDetails.length} rule detail(s)`, "success");
    } else {
      state.ruleDetails = [];
      renderGrid();
      showMessage(result.message || "No rule details found", "info");
    }

    setFormFieldsEnabled(false);
  }

  // ============================================
  // INLINE ACTIONS (New, Alter, Remove, Update, Clear)
  // ============================================
  function handleNew() {
    state.mode = MODES.ADD;
    state.selectedRowIndex = -1;
    clearFormFields();
    setFormFieldsEnabled(true);

    // Focus on first field
    const componentField = qs("#Component");
    if (componentField) componentField.focus();

    showMessage("Enter new rule detail", "info");
  }

  function handleAlter() {
    if (state.selectedRowIndex < 0) {
      showMessage("Please select a row to alter", "warning");
      return;
    }

    state.mode = MODES.UPDATE;
    setFormFieldsEnabled(true);
    showMessage("Modify the selected record and click Update", "info");
  }

  function handleRemove() {
    if (state.selectedRowIndex < 0) {
      showMessage("Please select a row to remove", "warning");
      return;
    }

    if (confirm("Are you sure you want to remove this record?")) {
      state.ruleDetails.splice(state.selectedRowIndex, 1);
      state.selectedRowIndex = -1;
      clearFormFields();
      renderGrid();
      showMessage("Record removed. Click Save to persist changes.", "success");
    }
  }

  function handleUpdate() {
    if (state.mode === MODES.ADD) {
      // Add new record
      const newRecord = {
        ComponentID: getFieldValue("Component"),
        Component: getFieldValue("Component"),
        ComponentDescription: qs("#Component option:checked")?.textContent || getFieldValue("Component"),
        DebitAccountTagID: getFieldValue("DebitAccountTag"),
        DebitAccountTag: getFieldValue("DebitAccountTag"),
        DebitAccountTagDescription: qs("#DebitAccountTag option:checked")?.textContent || getFieldValue("DebitAccountTag"),
        CreditAccountTagID: getFieldValue("CreditAccountTag"),
        CreditAccountTag: getFieldValue("CreditAccountTag"),
        CreditAccountTagDescription: qs("#CreditAccountTag option:checked")?.textContent || getFieldValue("CreditAccountTag"),
        Narration: getFieldValue("Narration"),
        DebitTrxID: "", // Will be generated by backend
        CreditTrxID: "", // Will be generated by backend
      };

      if (!newRecord.ComponentID) {
        showMessage("Please select a component", "warning");
        return;
      }

      state.ruleDetails.push(newRecord);
      state.selectedRowIndex = state.ruleDetails.length - 1;
      renderGrid();
      showMessage("Record added. Click Save to persist changes.", "success");
    } else if (state.mode === MODES.UPDATE && state.selectedRowIndex >= 0) {
      // Update existing record
      const record = state.ruleDetails[state.selectedRowIndex];
      record.ComponentID = getFieldValue("Component");
      record.Component = getFieldValue("Component");
      record.ComponentDescription = qs("#Component option:checked")?.textContent || getFieldValue("Component");
      record.DebitAccountTagID = getFieldValue("DebitAccountTag");
      record.DebitAccountTag = getFieldValue("DebitAccountTag");
      record.DebitAccountTagDescription = qs("#DebitAccountTag option:checked")?.textContent || getFieldValue("DebitAccountTag");
      record.CreditAccountTagID = getFieldValue("CreditAccountTag");
      record.CreditAccountTag = getFieldValue("CreditAccountTag");
      record.CreditAccountTagDescription = qs("#CreditAccountTag option:checked")?.textContent || getFieldValue("CreditAccountTag");
      record.Narration = getFieldValue("Narration");

      renderGrid();
      showMessage("Record updated. Click Save to persist changes.", "success");
    }

    state.mode = MODES.VIEW;
    setFormFieldsEnabled(false);
  }

  function handleClear() {
    clearFormFields();
    state.selectedRowIndex = -1;
    qsa("#RuleDetailsBody tr").forEach((tr) => tr.classList.remove("table-primary"));
    showMessage("Form cleared", "info");
  }

  // ============================================
  // ORDER CONTROLS
  // ============================================
  function handleOrderUp() {
    if (state.selectedRowIndex <= 0) return;

    const temp = state.ruleDetails[state.selectedRowIndex];
    state.ruleDetails[state.selectedRowIndex] = state.ruleDetails[state.selectedRowIndex - 1];
    state.ruleDetails[state.selectedRowIndex - 1] = temp;
    state.selectedRowIndex--;
    renderGrid();
  }

  function handleOrderDown() {
    if (state.selectedRowIndex < 0 || state.selectedRowIndex >= state.ruleDetails.length - 1) return;

    const temp = state.ruleDetails[state.selectedRowIndex];
    state.ruleDetails[state.selectedRowIndex] = state.ruleDetails[state.selectedRowIndex + 1];
    state.ruleDetails[state.selectedRowIndex + 1] = temp;
    state.selectedRowIndex++;
    renderGrid();
  }

  // ============================================
  // ACTION PANEL (View, Edit, Save, Cancel, Back)
  // ============================================
  function handleView() {
    loadRuleDetails();
  }

  function handleEdit() {
    if (!state.hasLoadedRecord) {
      showMessage("Please load data first using View", "warning");
      return;
    }
    state.mode = MODES.UPDATE;
    setFormFieldsEnabled(true);

    // Enable action panel buttons
    qsa(".action-panel [data-action]").forEach((btn) => {
      const action = btn.getAttribute("data-action");
      btn.disabled = action === "view" || action === "edit";
    });

    showMessage("Edit mode enabled", "info");
  }

  async function handleSave() {
    if (state.ruleDetails.length === 0) {
      showMessage("No records to save", "warning");
      return;
    }

    showLoading(true);

    const result = await callApi("dbo.p_SaveRuleDetails", {
      OurBranchID: state.parentData?.RequestData?.OurBranchID || "0101",
      BankID: state.parentData?.RequestData?.BankID || "00",
      AccountingRuleId: state.parentData?.RequestData?.AccountingRuleId,
      ProductType: state.parentData?.RequestData?.ProductType || "",
      OperatorID: state.parentData?.RequestData?.OperatorID || "ADMIN",
      RuleDetails: state.ruleDetails,
    });

    showLoading(false);

    if (result.success) {
      showMessage("Rule details saved successfully", "success");
      state.mode = MODES.VIEW;
      setFormFieldsEnabled(false);

      // Reset action panel buttons
      qsa(".action-panel [data-action]").forEach((btn) => {
        const action = btn.getAttribute("data-action");
        btn.disabled = action === "save" || action === "cancel";
      });
    } else {
      showMessage(result.message || "Failed to save rule details", "error");
    }
  }

  function handleCancel() {
    state.mode = MODES.VIEW;
    clearFormFields();
    state.selectedRowIndex = -1;
    setFormFieldsEnabled(false);

    // Reload original data
    if (state.hasLoadedRecord) {
      loadRuleDetails();
    }

    showMessage("Changes cancelled", "info");
  }

  function handleBack() {
    closeSubmodule();
  }

  function closeSubmodule() {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          action: "submoduleClosed",
          source: "rule-details",
        },
        "*"
      );
    } else {
      window.location.href = "../product/accounting-rule.html";
    }
  }

  // ============================================
  // EVENT HANDLERS
  // ============================================
  function handleComponentChange() {
    const componentId = getFieldValue("Component");
    const component = state.components.find((c) => c.ComponentID === componentId);
    const detailsEl = qs("#ComponentDetails");
    if (detailsEl) {
      detailsEl.textContent = component?.ComponentDescription || "Component details will appear here";
    }
  }

  function handleEventChange() {
    const eventId = getFieldValue("Event");
    console.log("[RuleDetails] Event changed:", eventId);
    // Could trigger loading of event-specific data
  }

  // ============================================
  // INITIALIZATION
  // ============================================
  function bindEventHandlers() {
    // Inline actions
    qsa("[data-inline-action]").forEach((btn) => {
      const action = btn.getAttribute("data-inline-action");
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        switch (action) {
          case "new":
            handleNew();
            break;
          case "alter":
            handleAlter();
            break;
          case "remove":
            handleRemove();
            break;
          case "update":
            handleUpdate();
            break;
          case "clear":
            handleClear();
            break;
        }
      });
    });

    // Order controls
    qsa("[data-order-action]").forEach((btn) => {
      const action = btn.getAttribute("data-order-action");
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        if (action === "up") handleOrderUp();
        if (action === "down") handleOrderDown();
      });
    });

    // Action panel
    qsa(".action-panel [data-action]").forEach((btn) => {
      const action = btn.getAttribute("data-action");
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        switch (action) {
          case "view":
            handleView();
            break;
          case "edit":
            handleEdit();
            break;
          case "save":
            handleSave();
            break;
          case "cancel":
            handleCancel();
            break;
          case "back":
            handleBack();
            break;
        }
      });
    });

    // Field change handlers
    const componentSelect = qs("#Component");
    if (componentSelect) {
      componentSelect.addEventListener("change", handleComponentChange);
    }

    const eventSelect = qs("#Event");
    if (eventSelect) {
      eventSelect.addEventListener("change", handleEventChange);
    }
  }

  async function init(parentData) {
    console.log("[RuleDetails] Initializing with data:", parentData);

    state.parentData = parentData;

    // Set product type from parent
    if (parentData?.RequestData?.ProductTypeDescription) {
      setFieldValue("ProductTypes", parentData.RequestData.ProductTypeDescription);
    }

    // Bind event handlers
    bindEventHandlers();

    // Load dropdowns
    showLoading(true);
    await Promise.all([loadEvents(), loadComponents(), loadAccountTags()]);
    showLoading(false);

    // Set initial button states
    qsa(".action-panel [data-action]").forEach((btn) => {
      const action = btn.getAttribute("data-action");
      btn.disabled = action === "edit" || action === "save" || action === "cancel";
    });

    setFormFieldsEnabled(false);
    showMessage("Click View to load rule details", "info");
  }

  // ============================================
  // MESSAGE LISTENER
  // ============================================
  window.addEventListener("message", function (event) {
    if (event.data?.type === "init") {
      console.log("[RuleDetails] Received init message:", event.data);
      init(event.data.data);
    }
  });

  // ============================================
  // EXPOSE FOR DEBUGGING
  // ============================================
  window.RuleDetailsModule = {
    state,
    init,
    loadRuleDetails,
    handleNew,
    handleAlter,
    handleRemove,
    handleUpdate,
    handleClear,
    handleSave,
  };

  console.log("[RuleDetails] Module ready");
})();
