(async function () {
  // Load required services
  const { ServiceLoader } = window;
  
  await ServiceLoader.loadCore();
  await ServiceLoader.loadLoanCollateralsService();
  await ServiceLoader.loadLookupService();
  
  // Get services
  const LoanCollateralsService = window.LoanCollateralsService;
  const LookupService = window.LookupService;
  const CoreApi = window.CoreApi;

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
  let currentApplicationID = "";
  let collateralsList = [];

  // ========== DATABASE FUNCTIONS ==========
  
  /**
   * Load collaterals data from database
   * @param {string} applicationID - Application ID to fetch collaterals for
   * @param {string} direction - Direction: 1 for forward, 0 for backward
   */
  async function loadCollateralsData(applicationID, direction = "1") {
    try {
      const requestData = {
        ModuleID: "1",
        OurBranchID: window.sessionStorage.getItem("branchID") || "0603",
        ApplicationID: applicationID,
        CollateralID: "",
        OperatorID: window.sessionStorage.getItem("operatorID") || "web_portal",
        Direction: direction
      };

      console.log("[Loan Collaterals] Fetching data:", requestData);
      
      const result = await LoanCollateralsService.getWFAdvCollaterals(requestData);
      
      if (result.success && result.data) {
        console.log("[Loan Collaterals] Response:", result.data);
        
        // Parse response data
        parseCollateralsResponse(result.data);
        
        return true;
      } else {
        console.error("[Loan Collaterals] Error:", result.message);
        alert(result.message || "Failed to load collaterals data");
        return false;
      }
    } catch (error) {
      console.error("[Loan Collaterals] Exception:", error);
      alert("Error loading collaterals: " + error.message);
      return false;
    }
  }

  /**
   * Parse collaterals response and populate UI
   * @param {Object} data - Response data from API
   */
  function parseCollateralsResponse(data) {
    // Expected structure: Details01 (collateral details), Details02 (loan details), Details03 (assigned collaterals)
    
    // Clear existing rows
    if (rowsBody) {
      rowsBody.innerHTML = "";
    }
    
    // Populate collateral details if available
    if (data.Details01 && data.Details01.length > 0) {
      const details = data.Details01[0];
      populateCollateralDetails(details);
    }
    
    // Populate loan details if available
    if (data.Details02 && data.Details02.length > 0) {
      const loanDetails = data.Details02[0];
      populateLoanDetails(loanDetails);
    }
    
    // Populate assigned collaterals grid
    if (data.Details03 && data.Details03.length > 0) {
      collateralsList = data.Details03;
      populateCollateralsGrid(data.Details03);
    } else {
      collateralsList = [];
    }
    
    ensureEmptyState();
  }

  /**
   * Populate collateral details section
   */
  function populateCollateralDetails(details) {
    const fields = {
      Owner: details.Owner || details.OwnerName || "",
      CollateralType: details.CollateralType || details.CollateralTypeName || "",
      CollateralValue: formatNumber(details.CollateralValue) || "",
      CurrencyID: details.CurrencyID || "",
      UsedCollateralValue: formatNumber(details.UsedCollateralValue) || ""
    };
    
    Object.entries(fields).forEach(([key, value]) => {
      const field = root.querySelector(`#${key}`);
      if (field) field.value = value;
    });
  }

  /**
   * Populate loan details section
   */
  function populateLoanDetails(details) {
    const fields = {
      SanctionAmount: formatNumber(details.SanctionAmount) || formatNumber(details.LoanAmount) || "",
      LoanCurrencyID: details.CurrencyID || details.LoanCurrencyID || ""
    };
    
    Object.entries(fields).forEach(([key, value]) => {
      const field = root.querySelector(`#${key}`);
      if (field) field.value = value;
    });
  }

  /**
   * Populate collaterals grid
   */
  function populateCollateralsGrid(collaterals) {
    if (!rowsBody) return;
    
    collaterals.forEach((item, index) => {
      const row = document.createElement("tr");
      row.setAttribute("data-row-id", item.CollateralID || index);
      row.innerHTML = `
        <td class="lcol-col-id">${item.CollateralID || ""}</td>
        <td class="lcol-col-val text-end">${formatNumber(item.ApportionedValue) || ""}</td>
        <td class="lcol-col-mgn text-end">${formatNumber(item.Margin) || ""}</td>
      `;
      
      row.addEventListener("click", () => {
        selectedRowId = item.CollateralID || index;
        Array.from(rowsBody.querySelectorAll("tr")).forEach((r) => r.classList.remove("is-selected"));
        row.classList.add("is-selected");
        
        // Populate form with selected row data
        populateFormWithRowData(item);
        setMode("view");
      });
      
      rowsBody.appendChild(row);
    });
  }

  /**
   * Populate form fields with selected row data
   */
  function populateFormWithRowData(item) {
    const fields = {
      CollateralID: item.CollateralID || "",
      ApportionedRatio: item.ApportionedRatio || "",
      ApportionedValue: formatNumber(item.ApportionedValue) || "",
      Margin: formatNumber(item.Margin) || "",
      ApportionedCollateralValue: formatNumber(item.ApportionedCollateralValue) || "",
      LoanCollateralValue: formatNumber(item.LoanCollateralValue) || "",
      ReferenceNo: item.ReferenceNo || item.RefNo || "",
      AssignedDate: item.AssignedDate || "",
      ExchangeRate: item.ExchangeRate || ""
    };
    
    Object.entries(fields).forEach(([key, value]) => {
      const field = root.querySelector(`#${key}`);
      if (field) field.value = value;
    });
  }

  /**
   * Format number with thousand separators
   */
  function formatNumber(value) {
    if (!value) return "";
    const num = parseFloat(value);
    if (isNaN(num)) return value;
    return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // ========== UI HELPER FUNCTIONS ==========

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

  // ========== INITIALIZATION ==========
  
  /**
   * Initialize the page
   */
  async function initPage() {
    // Get ApplicationID from URL params or sessionStorage
    const urlParams = new URLSearchParams(window.location.search);
    currentApplicationID = urlParams.get("ApplicationID") || 
                          urlParams.get("applicationID") || 
                          window.sessionStorage.getItem("currentApplicationID") ||
                          "";
    
    console.log("[Loan Collaterals] Current ApplicationID:", currentApplicationID);
    
    // Load data if ApplicationID is available
    if (currentApplicationID) {
      await loadCollateralsData(currentApplicationID);
    } else {
      console.warn("[Loan Collaterals] No ApplicationID found. Data will not be loaded.");
    }
    
    ensureEmptyState();
    setMode("view");
  }

  // Start initialization
  initPage();
})();
