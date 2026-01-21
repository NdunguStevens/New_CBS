(() => {
  const SUPPORTED_PAGE = "lc-banks";

  function toast(message, variant = "info") {
    const el = document.getElementById("lcBanksToast");
    if (!el) return;

    el.classList.remove("alert-info", "alert-success", "alert-danger", "alert-warning", "is-visible");
    el.classList.add(`alert-${variant}`, "is-visible");
    el.textContent = message;

    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(() => el.classList.remove("is-visible"), 3500);
  }

  function postToParent(type, payload = {}) {
    try {
      window.parent?.postMessage({ type, ...payload }, "*");
    } catch {
      // ignore
    }
  }

  function setEditable(enabled) {
    document.querySelectorAll('[data-editable="true"]').forEach((node) => {
      if (node instanceof HTMLInputElement || node instanceof HTMLSelectElement || node instanceof HTMLTextAreaElement) {
        node.disabled = !enabled;
      }
    });

    // Keep identifiers editable for locate flows.
    const applicationId = document.getElementById("ApplicationID");
    if (applicationId) applicationId.disabled = false;
    const branchId = document.getElementById("BranchID");
    if (branchId) branchId.disabled = false;
  }

  function hasRecord() {
    return document.documentElement.dataset.lcBanksHasRecord === "true";
  }

  function setHasRecord(value) {
    document.documentElement.dataset.lcBanksHasRecord = value ? "true" : "false";
  }

  function setButtons(mode) {
    const buttons = {
      add: document.querySelector('[data-action="add"]'),
      edit: document.querySelector('[data-action="edit"]'),
      del: document.querySelector('[data-action="delete"]'),
      save: document.querySelector('[data-action="save"]'),
      cancel: document.querySelector('[data-action="cancel"]')
    };

    const isEditLike = mode === "add" || mode === "edit";

    if (buttons.add) buttons.add.disabled = isEditLike;
    if (buttons.save) buttons.save.disabled = !isEditLike;
    if (buttons.cancel) buttons.cancel.disabled = !isEditLike;

    const canEdit = mode === "view" && hasRecord();
    if (buttons.edit) buttons.edit.disabled = !canEdit;
    if (buttons.del) buttons.del.disabled = !canEdit;
  }

  function setMode(mode) {
    document.documentElement.dataset.lcBanksMode = mode;
    setEditable(mode === "add" || mode === "edit");
    setButtons(mode);
  }

  async function fetchLCBankDetails(branchId, applicationId) {
    console.log("[LC-Banks] fetchLCBankDetails called with:", { branchId, applicationId });
    
    if (!branchId || !applicationId) {
      console.warn("[LC-Banks] Missing branchId or applicationId");
      toast("Branch ID and Application ID are required.", "warning");
      return;
    }

    const operatorId = window.sessionStorage?.getItem?.("operatorId") || "SYSTEM";

    const requestData = {
      ApplicationID: applicationId,
      OurBranchID: branchId,
      OperatorID: operatorId
    };

    console.log("[LC-Banks] Request data:", requestData);

    try {
      toast("Loading bank details...", "info");

      if (!window.tradeFinanceService) {
        console.error("[LC-Banks] tradeFinanceService not available");
        toast("Service not available.", "danger");
        return;
      }

      console.log("[LC-Banks] Calling getLCBankDetails...");
      const response = await window.tradeFinanceService.getLCBankDetails(requestData);
      console.log("[LC-Banks] API Response:", response);

      if (!response) {
        console.error("[LC-Banks] No response from server");
        toast("No response from server.", "danger");
        return;
      }

      if (response.IsError || response.ErrorMessage) {
        console.error("[LC-Banks] API Error:", response.ErrorMessage);
        toast(response.ErrorMessage || "Failed to fetch bank details.", "danger");
        return;
      }

      // Extract bank details from response
      let bankData = null;
      
      console.log("[LC-Banks] Checking response structure:");
      console.log("[LC-Banks] response.data?.Details:", response.data?.Details);
      console.log("[LC-Banks] response.data?.Details01:", response.data?.Details01);
      console.log("[LC-Banks] response.Details:", response.Details);
      console.log("[LC-Banks] response.Details01:", response.Details01);
      
      // Log the actual content
      if (response.data?.Details?.[0]) {
        console.log("[LC-Banks] response.data.Details[0] (expanded):", JSON.stringify(response.data.Details[0], null, 2));
      }
      if (response.data?.Details01?.[0]) {
        console.log("[LC-Banks] response.data.Details01[0] (expanded):", JSON.stringify(response.data.Details01[0], null, 2));
      }
      
      // Check Details01 first as it contains the actual bank data
      if (response.data?.Details01 && response.data.Details01.length > 0) {
        bankData = response.data.Details01;
        console.log("[LC-Banks] Using response.data.Details01");
      } else if (response.Details01 && response.Details01.length > 0) {
        bankData = response.Details01;
        console.log("[LC-Banks] Using response.Details01");
      } else if (response.data?.Details && response.data.Details.length > 0) {
        bankData = response.data.Details;
        console.log("[LC-Banks] Using response.data.Details");
      } else if (response.Details && response.Details.length > 0) {
        bankData = response.Details;
        console.log("[LC-Banks] Using response.Details");
      }

      if (bankData && bankData.length > 0) {
        console.log("[LC-Banks] Bank data found, populating:", bankData.length, "records");
        populateBankDetails(bankData);
        toast("Bank details loaded.", "success");
      } else {
        console.warn("[LC-Banks] No bank data found in response");
        toast("No bank details found.", "info");
      }
    } catch (error) {
      console.error("[LC-Banks] Error fetching bank details:", error);
      toast(`Error: ${error.message || "Failed to fetch bank details."}`, "danger");
    }
  }

  function populateBankDetails(bankDataArray) {
    console.log("[LC-Banks] populateBankDetails called with:", bankDataArray);
    
    // Populate the first bank record if available
    if (bankDataArray.length > 0) {
      const firstBank = bankDataArray[0];
      console.log("[LC-Banks] First bank record:", firstBank);
      
      const fieldMap = {
        BankID: firstBank.BankID || "",
        BankName: firstBank.BankName || "",
        Branch: firstBank.BranchID || firstBank.Branch || "",
        BranchDesc: firstBank.BranchName || firstBank.BranchDesc || "",
        Address1: firstBank.Address1 || "",
        Address2: firstBank.Address2 || "",
        Phone: firstBank.Phone || "",
        Fax: firstBank.Fax || ""
      };

      console.log("[LC-Banks] Field map:", fieldMap);

      Object.keys(fieldMap).forEach((fieldId) => {
        const el = document.getElementById(fieldId);
        if (el) {
          console.log(`[LC-Banks] Setting ${fieldId} to:`, fieldMap[fieldId]);
          el.value = fieldMap[fieldId];
        } else {
          console.warn(`[LC-Banks] Element not found: ${fieldId}`);
        }
      });
    }

    // Populate the table with all bank records
    populateBankTable(bankDataArray);
  }

  function populateBankTable(bankDataArray) {
    const tbody = document.querySelector(".lc-table tbody");
    if (!tbody) {
      console.warn("[LC-Banks] Table tbody not found");
      return;
    }

    console.log("[LC-Banks] Populating table with", bankDataArray.length, "records");
    tbody.innerHTML = "";

    bankDataArray.forEach((bank, index) => {
      console.log(`[LC-Banks] Adding row ${index}:`, bank);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${bank.BankType || ""}</td>
        <td>${bank.BankID || ""}</td>
        <td>${bank.BranchID || bank.Branch || ""}</td>
        <td>${bank.Address1 || ""}</td>
        <td>${bank.Address2 || ""}</td>
        <td>${bank.Phone || ""}</td>
        <td>${bank.Fax || ""}</td>
      `;
      tbody.appendChild(row);
    });
    
    console.log("[LC-Banks] Table population complete");
  }

  function wireLookups() {
    document.querySelectorAll("[data-lookup]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toast("Lookup is not wired yet.", "warning");
      });
    });
  }

  function wireActions() {
    const form = document.getElementById("lcBanksForm");

    const addBtn = document.querySelector('[data-action="add"]');
    const editBtn = document.querySelector('[data-action="edit"]');
    const deleteBtn = document.querySelector('[data-action="delete"]');
    const saveBtn = document.querySelector('[data-action="save"]');
    const cancelBtn = document.querySelector('[data-action="cancel"]');
    const backBtn = document.querySelector('[data-action="back"]');

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        form?.classList.remove("was-validated");
        toast("Add mode.", "info");
        setMode("add");
      });
    }

    if (editBtn) {
      editBtn.addEventListener("click", () => {
        toast("Edit mode.", "info");
        setMode("edit");
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener("click", () => {
        toast("Delete is not enabled in this prototype.", "warning");
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        if (!form) return;

        form.classList.add("was-validated");
        if (!form.checkValidity()) {
          toast("Please fill the required fields.", "danger");
          return;
        }

        setHasRecord(true);
        toast("Saved (prototype).", "success");
        setMode("view");
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        form?.classList.remove("was-validated");
        toast("Cancelled.", "info");
        setMode("view");
      });
    }

    const close = () => postToParent("tradefinance:close-popout", { popout: "lc-banks" });

    if (backBtn) backBtn.addEventListener("click", close);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  function wireParentMessaging() {
    window.addEventListener("message", (event) => {
      const data = event?.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "tradefinance:init-banks") {
        console.log("LC Banks received init message:", data);
        const branchId = data.branchId || "";
        const applicationId = data.applicationId || "";
        
        // Populate BranchID and ApplicationID fields
        const branchIdField = document.getElementById("BranchID");
        const applicationIdField = document.getElementById("ApplicationID");
        
        if (branchIdField) branchIdField.value = branchId;
        if (applicationIdField) applicationIdField.value = applicationId;
        
        // Fetch bank details
        if (branchId && applicationId) {
          console.log("Fetching LC Bank details for:", { branchId, applicationId });
          fetchLCBankDetails(branchId, applicationId);
        } else {
          console.log("Skipping fetch - missing branchId or applicationId");
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body?.dataset?.page;
    if (page !== SUPPORTED_PAGE) return;

    setHasRecord(false);
    wireLookups();
    wireActions();
    wireParentMessaging();
    setMode("view");

    // Auto-fetch bank details if BranchID and ApplicationID are present
    setTimeout(() => {
      const branchId = document.getElementById("BranchID")?.value;
      const applicationId = document.getElementById("ApplicationID")?.value;
      
      if (branchId && applicationId) {
        fetchLCBankDetails(branchId, applicationId);
      }
    }, 500);
  });
})();
