(() => {
  const SUPPORTED_PAGE = "lcpo-account-application";

  function openPopout(popout) {
    const mapping = {
      "lc-banks": "lcBanksPopout",
      "lc-more-info": "lcMoreInfoPopout"
    };

    const modalId = mapping[popout];
    if (!modalId) return;

    const modalEl = document.getElementById(modalId);
    if (!modalEl) {
      toast("Popout window is missing on the page.", "danger");
      return;
    }

    // Pass data to lc-banks popout
    if (popout === "lc-banks") {
      const branchId = document.getElementById("branchId")?.value || "";
      const applicationId = document.getElementById("applicationId")?.value || "";
      
      console.log("[LC-PO] Opening LC Banks with:", { branchId, applicationId });
      
      const iframe = modalEl.querySelector("iframe");
      if (iframe && iframe.contentWindow) {
        // Send data to iframe when it loads
        const sendData = () => {
          // Add a small delay to ensure iframe JS is ready
          setTimeout(() => {
            console.log("[LC-PO] Sending init message to LC Banks:", { branchId, applicationId });
            iframe.contentWindow.postMessage({
              type: "tradefinance:init-banks",
              branchId: branchId,
              applicationId: applicationId
            }, "*");
          }, 100);
        };
        
        // If iframe is already loaded, send immediately
        if (iframe.contentDocument?.readyState === "complete") {
          console.log("[LC-PO] Iframe already loaded, sending data");
          sendData();
        } else {
          // Otherwise wait for load
          console.log("[LC-PO] Waiting for iframe to load");
          iframe.addEventListener("load", sendData, { once: true });
        }
      }
    }

    // Pass data to lc-more-info popout
    if (popout === "lc-more-info") {
      const branchId = document.getElementById("branchId")?.value || "";
      const applicationId = document.getElementById("applicationId")?.value || "";
      
      console.log("[LC-PO] Opening LC More Info with:", { branchId, applicationId });
      
      const iframe = modalEl.querySelector("iframe");
      if (iframe && iframe.contentWindow) {
        // Send data to iframe when it loads
        const sendData = () => {
          // Add a small delay to ensure iframe JS is ready
          setTimeout(() => {
            console.log("[LC-PO] Sending init message to LC More Info:", { branchId, applicationId });
            iframe.contentWindow.postMessage({
              type: "tradefinance:init-moreinfo",
              branchId: branchId,
              applicationId: applicationId
            }, "*");
          }, 100);
        };
        
        // If iframe is already loaded, send immediately
        if (iframe.contentDocument?.readyState === "complete") {
          console.log("[LC-PO] Iframe already loaded, sending data");
          sendData();
        } else {
          // Otherwise wait for load
          console.log("[LC-PO] Waiting for iframe to load");
          iframe.addEventListener("load", sendData, { once: true });
        }
      }
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl, {
      backdrop: "static",
      keyboard: true,
      focus: true
    });

    // Also send data when modal is shown (as a backup)
    if (popout === "lc-banks") {
      modalEl.addEventListener('shown.bs.modal', function() {
        const branchId = document.getElementById("branchId")?.value || "";
        const applicationId = document.getElementById("applicationId")?.value || "";
        const iframe = modalEl.querySelector("iframe");
        
        if (iframe && iframe.contentWindow && (branchId || applicationId)) {
          console.log("Sending LC Banks data on modal shown:", { branchId, applicationId });
          iframe.contentWindow.postMessage({
            type: "tradefinance:init-banks",
            branchId: branchId,
            applicationId: applicationId
          }, "*");
        }
      }, { once: true });
    }

    // Also send data when modal is shown (as a backup) for more info
    if (popout === "lc-more-info") {
      modalEl.addEventListener('shown.bs.modal', function() {
        const branchId = document.getElementById("branchId")?.value || "";
        const applicationId = document.getElementById("applicationId")?.value || "";
        const iframe = modalEl.querySelector("iframe");
        
        if (iframe && iframe.contentWindow && (branchId || applicationId)) {
          console.log("Sending LC More Info data on modal shown:", { branchId, applicationId });
          iframe.contentWindow.postMessage({
            type: "tradefinance:init-moreinfo",
            branchId: branchId,
            applicationId: applicationId
          }, "*");
        }
      }, { once: true });
    }

    modal.show();
  }

  function closePopout(popout) {
    const mapping = {
      "lc-banks": "lcBanksPopout",
      "lc-more-info": "lcMoreInfoPopout"
    };

    const modalId = mapping[popout];
    if (!modalId) return;
    const modalEl = document.getElementById(modalId);
    if (!modalEl) return;

    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  function getToastEl() {
    return document.getElementById("lcpoToast");
  }

  function toast(message, variant = "info") {
    const el = getToastEl();
    if (!el) return;

    el.classList.remove("d-none", "alert-info", "alert-success", "alert-danger", "alert-warning");
    el.classList.add(`alert-${variant}`);
    el.textContent = message;

    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(() => {
      el.classList.add("d-none");
    }, 3500);
  }

  function setEditable(enabled) {
    const editable = document.querySelectorAll('[data-editable="true"]');
    editable.forEach((node) => {
      if (node.tagName === "SELECT" || node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
        node.disabled = !enabled;
      }
    });

    // Always keep application ID editable for search/locate flows.
    const applicationId = document.getElementById("applicationId");
    if (applicationId) applicationId.disabled = false;
  }

  function setButtons(mode) {
    const buttons = {
      view: document.querySelector('[data-lcpo-action="view"]'),
      add: document.querySelector('[data-lcpo-action="add"]'),
      edit: document.querySelector('[data-lcpo-action="edit"]'),
      del: document.querySelector('[data-lcpo-action="delete"]'),
      save: document.querySelector('[data-lcpo-action="save"]'),
      cancel: document.querySelector('[data-lcpo-action="cancel"]')
    };

    const isEditLike = mode === "add" || mode === "edit";

    if (buttons.view) buttons.view.disabled = false;
    if (buttons.add) buttons.add.disabled = isEditLike;

    // Edit/Delete only make sense once an Application ID exists.
    const applicationId = (document.getElementById("applicationId")?.value || "").trim();
    const canEditDelete = mode === "view" && applicationId.length > 0;

    if (buttons.edit) buttons.edit.disabled = !canEditDelete;
    if (buttons.del) buttons.del.disabled = !canEditDelete;

    if (buttons.save) buttons.save.disabled = !isEditLike;
    if (buttons.cancel) buttons.cancel.disabled = !isEditLike;
  }

  function setMode(mode) {
    document.documentElement.dataset.lcpoMode = mode;
    setEditable(mode === "add" || mode === "edit");
    setButtons(mode);
  }

  function formatDate(dateString) {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    } catch {
      return "";
    }
  }

  function formatDateTime(dateString) {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");
      const hh = String(date.getHours()).padStart(2, "0");
      const mi = String(date.getMinutes()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
    } catch {
      return "";
    }
  }

  function populateForm(data) {
    if (!data) return;

    // Populate main fields - map API response to form fields
    const fieldMap = {
      branchId: data.OurBranchID || "",
      branchName: data.OurBranchName || "",
      applicationId: data.ApplicationID || "",
      applicationDate: formatDate(data.ApplicationDate || data.IssueDate || data.CreatedOn),
      clientId: data.ClientID || "",
      clientName: data.ClientName || "",
      productId: data.ProductID || "",
      productName: data.ProductName || "",
      accountId: data.AccountID || "",
      accountName: data.AccountName || "",
      purposeId: data.PurposeID || data.AgreementTypeID || "",
      referenceNo: data.ReferenceNumber || data.LCNumber || "",
      remarks: data.Remarks || data.AdditionalConditions || "",
      applicationStatus: data.LCApplnStatusID || ""
    };

    Object.keys(fieldMap).forEach((fieldId) => {
      const el = document.getElementById(fieldId);
      if (el) {
        el.value = fieldMap[fieldId];
      }
    });

    // Populate Behind The Scene fields
    const btsMap = {
      rejectedBy: data.RejectedBy || "",
      rejectedOn: formatDateTime(data.RejectedOn),
      rejectionReason: data.RejectReason || "",
      createdBy: data.CreatedBy || "",
      modifiedBy: data.ModifiedBy || "",
      supervisedBy: data.SupervisedBy || "",
      createdOn: formatDateTime(data.CreatedOn),
      modifiedOn: formatDateTime(data.ModifiedOn),
      supervisedOn: formatDateTime(data.SupervisedOn)
    };

    Object.keys(btsMap).forEach((fieldId) => {
      const el = document.getElementById(fieldId);
      if (el) {
        el.value = btsMap[fieldId];
      }
    });
  }

  async function fetchLCApplication() {
    const branchId = (document.getElementById("branchId")?.value || "").trim();
    const applicationId = (document.getElementById("applicationId")?.value || "").trim();

    if (!branchId) {
      toast("Branch ID is required to view application.", "danger");
      return;
    }

    if (!applicationId) {
      toast("Application ID is required to view application.", "danger");
      return;
    }

    // Get OperatorID from session or use a default
    const operatorId = window.sessionStorage?.getItem?.("operatorId") || "SYSTEM";

    const requestData = {
      ApplicationID: applicationId,
      OurBranchID: branchId,
      OperatorID: operatorId,
      Direction: 0,
      BankID: ""
    };

    try {
      toast("Fetching application data...", "info");

      if (!window.tradeFinanceService) {
        toast("Service not available. Please check configuration.", "danger");
        return;
      }

      const response = await window.tradeFinanceService.getLCApplication(requestData);
      console.log("LC Application Response:", response);

      if (!response) {
        toast("No response from server.", "danger");
        return;
      }

      // Check for error response
      if (response.IsError || response.ErrorMessage) {
        toast(response.ErrorMessage || "Failed to fetch application.", "danger");
        return;
      }

      // Handle successful response - data is in Details01[0]
      let applicationData = null;
      
      if (response.data?.Details01 && response.data.Details01.length > 0) {
        applicationData = response.data.Details01[0];
      } else if (response.Details01 && response.Details01.length > 0) {
        applicationData = response.Details01[0];
      }

      if (applicationData) {
        console.log("Application data fields:", Object.keys(applicationData));
        console.log("Application data:", applicationData);
        populateForm(applicationData);
        toast("Application loaded successfully.", "success");
        setMode("view");
      } else {
        toast("No application data found.", "warning");
      }
    } catch (error) {
      console.error("Error fetching LC Application:", error);
      toast(`Error: ${error.message || "Failed to fetch application."}`, "danger");
    }
  }

  function wireLookups() {
    const lookupMapping = {
      branch: { tableId: "BranchID", displayField: "BranchName", valueField: "OurBranchID", idKey: "OurBranchID", nameKey: "BranchName", moduleId: 1000 },
      application: { tableId: "LCApplicationID", displayField: "ApplicationID", valueField: "ApplicationID", idKey: "APPLICATIONID", nameKey: null, moduleId: 1821 },
      client: { tableId: "ClientID", displayField: "ClientName", valueField: "ClientID", idKey: "ClientID", nameKey: "ClientName", moduleId: 1000 },
      product: { tableId: "ProductID", displayField: "ProductName", valueField: "ProductID", idKey: "ProductID", nameKey: "ProductName", moduleId: 1000 },
      account: { tableId: "AccountID", displayField: "AccountName", valueField: "AccountID", idKey: "AccountID", nameKey: "AccountName", moduleId: 1000 }
    };

    document.querySelectorAll("[data-lookup]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const lookupType = btn.getAttribute("data-lookup");
        const config = lookupMapping[lookupType];
        
        if (!config) {
          toast("Invalid lookup type.", "danger");
          return;
        }

        // Get the corresponding input field
        const inputGroup = btn.closest(".input-group");
        const valueInput = inputGroup?.querySelector("input:not([readonly])");
        const searchValue = valueInput?.value?.trim() || "";

        try {
          toast(`Searching for ${lookupType}...`, "info");

          const branchId = document.getElementById("branchId")?.value || "002";
          const operatorId = window.sessionStorage?.getItem?.("operatorId") || "web_portal";

          let response;

          // Branch search uses different endpoint
          if (lookupType === "branch") {
            const bankId = "00"; // Default bank ID to get all branches
            response = await window.tradeFinanceService.searchBranches({
              BankID: bankId
            });
          } else {
            // Other lookups use the standard search endpoint - fetch all pages
            const whereStmt = searchValue 
              ? `${config.valueField} like '%${searchValue}%'`
              : "";

            let allResults = [];
            let refId = "";
            let hasMore = true;
            let pageCount = 0;

            // Fetch all pages
            while (hasMore && pageCount < 100) { // Safety limit
              pageCount++;
              const requestData = {
                TableID: config.tableId,
                AdvFilterString: branchId ? `OurBranchID = '${branchId}'` : "",
                WhereStmt: whereStmt,
                PrevOrNext: "1",
                RefID: refId,
                OperatorID: operatorId,
                ModuleID: config.moduleId || 1000,
                OurBranchID: branchId,
                SearchKey: searchValue || "",
                LanguageID: "en"
              };

              console.log(`Fetching page ${pageCount} with RefID:`, refId);
              const pageResponse = await window.tradeFinanceService.search(requestData);
              
              // Extract results from this page
              let pageResults = [];
              if (pageResponse?.data?.Details && Array.isArray(pageResponse.data.Details)) {
                pageResults = pageResponse.data.Details;
              } else if (pageResponse?.Details && Array.isArray(pageResponse.Details)) {
                pageResults = pageResponse.Details;
              } else if (pageResponse?.data?.Details01 && Array.isArray(pageResponse.data.Details01)) {
                pageResults = pageResponse.data.Details01;
              }

              console.log(`Page ${pageCount} returned ${pageResults.length} results`);

              if (pageResults.length > 0) {
                allResults = allResults.concat(pageResults);
                // If we got less than 10 results, we're done
                if (pageResults.length < 10) {
                  console.log(`Last page reached (${pageResults.length} < 10)`);
                  hasMore = false;
                } else {
                  // Set RefID to the last record's ID for next page
                  const lastRecord = pageResults[pageResults.length - 1];
                  const newRefId = lastRecord[config.idKey] || lastRecord.ApplicationID || lastRecord.ID || "";
                  console.log(`Last record:`, lastRecord, `Next RefID:`, newRefId);
                  if (!newRefId || newRefId === refId) {
                    console.log(`Can't paginate - no valid RefID or same as previous`);
                    hasMore = false; // Can't paginate without RefID or if RefID didn't change
                  } else {
                    refId = newRefId;
                  }
                }
              } else {
                console.log(`No results returned, stopping pagination`);
                hasMore = false;
              }
            }

            console.log(`Total results fetched: ${allResults.length} across ${pageCount} pages`);

            // Create a mock response with all results
            response = {
              data: {
                Details: allResults
              }
            };
          }
          console.log(`${lookupType} search response:`, response);
          console.log(`${lookupType} search response.data:`, response?.data);

          if (!response) {
            toast("No response from server.", "danger");
            return;
          }

          // Extract search results - handle multiple response formats
          let results = [];
          
          // Try normalized response format first (from coreApi.js normalizeResponse)
          if (response.data) {
            console.log(`Checking response.data:`, response.data);
            
            // Check for Details property
            if (response.data.Details && Array.isArray(response.data.Details)) {
              results = response.data.Details;
              console.log(`Found results in response.data.Details:`, results.length);
            }
            // Check if data itself is array
            else if (Array.isArray(response.data)) {
              results = response.data;
              console.log(`Found results in response.data (array):`, results.length);
            }
            // Check for Details01, Details02 etc (like LC Application)
            else if (response.data.Details01 && Array.isArray(response.data.Details01)) {
              results = response.data.Details01;
              console.log(`Found results in response.data.Details01:`, results.length);
            }
          }
          
          // Try direct Details property
          if (results.length === 0 && response.Details) {
            if (Array.isArray(response.Details)) {
              results = response.Details;
              console.log(`Found results in response.Details:`, results.length);
            }
          }
          
          // Try ResponseData
          if (results.length === 0 && response.ResponseData) {
            if (Array.isArray(response.ResponseData)) {
              results = response.ResponseData;
              console.log(`Found results in response.ResponseData:`, results.length);
            }
          }

          console.log(`${lookupType} final results:`, results);
          console.log(`${lookupType} results count:`, results.length);

          if (results.length === 0) {
            toast("No results found.", "warning");
            return;
          }

          // Show all results in modal
          showSearchResults(lookupType, results, config);
        } catch (error) {
          console.error(`Error searching ${lookupType}:`, error);
          toast(`Error: ${error.message || "Search failed."}`, "danger");
        }
      });
    });
  }

  function populateLookupFields(lookupType, data) {
    const lookupMapping = {
      branch: { tableId: "BranchID", displayField: "BranchName", valueField: "OurBranchID", idKey: "OurBranchID", nameKey: "BranchName" },
      application: { tableId: "ApplicationID", displayField: "ApplicationID", valueField: "ApplicationID", idKey: "APPLICATIONID", nameKey: null },
      client: { tableId: "ClientID", displayField: "ClientName", valueField: "ClientID", idKey: "ClientID", nameKey: "ClientName" },
      product: { tableId: "ProductID", displayField: "ProductName", valueField: "ProductID", idKey: "ProductID", nameKey: "ProductName" },
      account: { tableId: "AccountID", displayField: "AccountName", valueField: "AccountID", idKey: "AccountID", nameKey: "AccountName" }
    };

    const fieldMappings = {
      branch: { id: "branchId", name: "branchName" },
      application: { id: "applicationId", name: null },
      client: { id: "clientId", name: "clientName" },
      product: { id: "productId", name: "productName" },
      account: { id: "accountId", name: "accountName" }
    };

    const config = lookupMapping[lookupType];
    const mapping = fieldMappings[lookupType];
    if (!mapping || !config) return;

    const idField = document.getElementById(mapping.id);
    if (idField && config.idKey) {
      idField.value = data[config.idKey] || "";
    }

    if (mapping.name && config.nameKey) {
      const nameField = document.getElementById(mapping.name);
      if (nameField) {
        nameField.value = data[config.nameKey] || "";
      }
    }

    // If application was selected, fetch full application data
    if (lookupType === "application") {
      setTimeout(() => {
        fetchLCApplication();
      }, 100);
    }
  }

  function showSearchResults(lookupType, results, config) {
    const modalEl = document.getElementById("searchResultsModal");
    if (!modalEl) {
      toast("Search results modal not found.", "danger");
      return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const titleEl = document.getElementById("searchResultsTitle");
    const headerEl = document.getElementById("searchResultsHeader");
    const bodyEl = document.getElementById("searchResultsBody");
    const emptyEl = document.getElementById("searchResultsEmpty");
    const containerEl = document.getElementById("searchResultsContainer");
    const filterInputEl = document.getElementById("searchResultsFilter");

    // Store all results for filtering
    modalEl._allResults = results;
    modalEl._config = config;
    modalEl._lookupType = lookupType;

    // Render initial results
    renderFilteredResults(results, config, lookupType);

    // Clear and setup filter input
    if (filterInputEl) {
      filterInputEl.value = "";
      filterInputEl.oninput = function(e) {
        const filterText = e.target.value.toLowerCase().trim();
        
        if (!filterText) {
          // Show all results
          renderFilteredResults(modalEl._allResults, modalEl._config, modalEl._lookupType);
        } else {
          // Filter results - search across all field values
          const filtered = modalEl._allResults.filter(result => {
            return Object.values(result).some(value => {
              if (value === null || value === undefined) return false;
              return String(value).toLowerCase().includes(filterText);
            });
          });
          renderFilteredResults(filtered, modalEl._config, modalEl._lookupType);
        }
      };
    }

    modal.show();

    // Focus the filter input when modal is shown
    modalEl.addEventListener('shown.bs.modal', function() {
      if (filterInputEl) filterInputEl.focus();
    }, { once: true });
  }

  function renderFilteredResults(results, config, lookupType) {
    const modalEl = document.getElementById("searchResultsModal");
    const titleEl = document.getElementById("searchResultsTitle");
    const headerEl = document.getElementById("searchResultsHeader");
    const bodyEl = document.getElementById("searchResultsBody");
    const emptyEl = document.getElementById("searchResultsEmpty");
    const containerEl = document.getElementById("searchResultsContainer");
    const totalResults = modalEl._allResults ? modalEl._allResults.length : results.length;

    // Set title with filter count
    if (titleEl) {
      if (modalEl._allResults && results.length < totalResults) {
        titleEl.textContent = `${lookupType.charAt(0).toUpperCase() + lookupType.slice(1)} Search Results (${results.length} of ${totalResults})`;
      } else {
        titleEl.textContent = `${lookupType.charAt(0).toUpperCase() + lookupType.slice(1)} Search Results (${results.length} found)`;
      }
    }

    if (results.length === 0) {
      containerEl.style.display = "none";
      emptyEl.style.display = "block";
      return;
    }

    containerEl.style.display = "block";
    emptyEl.style.display = "none";

    // Build table header dynamically from first result
    const firstResult = results[0];
    const columns = Object.keys(firstResult);
    
    let headerHtml = "<tr>";
    columns.forEach(col => {
      headerHtml += `<th>${col}</th>`;
    });
    headerHtml += "<th>Action</th></tr>";
    headerEl.innerHTML = headerHtml;

    // Build table body
    let bodyHtml = "";
    results.forEach((result, index) => {
      bodyHtml += "<tr>";
      columns.forEach(col => {
        const value = result[col] !== null && result[col] !== undefined ? result[col] : "";
        bodyHtml += `<td>${value}</td>`;
      });
      bodyHtml += `<td><button type="button" class="btn btn-sm btn-primary" data-select-index="${index}">Select</button></td>`;
      bodyHtml += "</tr>";
    });
    bodyEl.innerHTML = bodyHtml;

    // Wire up select buttons
    bodyEl.querySelectorAll("[data-select-index]").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.getAttribute("data-select-index"));
        populateLookupFields(lookupType, results[index]);
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
        toast("Record selected.", "success");
      });
    });
  }

  function wireActions() {
    const form = document.getElementById("lcpo-form");
    const applicationId = document.getElementById("applicationId");

    const viewBtn = document.querySelector('[data-lcpo-action="view"]');
    const addBtn = document.querySelector('[data-lcpo-action="add"]');
    const editBtn = document.querySelector('[data-lcpo-action="edit"]');
    const deleteBtn = document.querySelector('[data-lcpo-action="delete"]');
    const saveBtn = document.querySelector('[data-lcpo-action="save"]');
    const cancelBtn = document.querySelector('[data-lcpo-action="cancel"]');
    const refreshBtn = document.getElementById("refreshFormBtn");

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        if (form) {
          form.reset();
          form.classList.remove("was-validated");
        }
        
        // Reset date to today
        const dateEl = document.getElementById("applicationDate");
        if (dateEl) {
          const now = new Date();
          const yyyy = now.getFullYear();
          const mm = String(now.getMonth() + 1).padStart(2, "0");
          const dd = String(now.getDate()).padStart(2, "0");
          dateEl.value = `${yyyy}-${mm}-${dd}`;
        }

        setMode("add");
        toast("Form cleared.", "info");
      });
    }

    if (viewBtn) {
      viewBtn.addEventListener("click", () => {
        fetchLCApplication();
      });
    }

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        if (form) form.classList.remove("was-validated");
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

        toast("Saved (prototype).", "success");
        setMode("view");
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        if (form) form.classList.remove("was-validated");
        toast("Cancelled.", "info");
        setMode("view");
      });
    }

    if (applicationId) {
      applicationId.addEventListener("input", () => {
        const currentMode = document.documentElement.dataset.lcpoMode || "view";
        setButtons(currentMode);
      });
      
      // Load application data when Tab is pressed after entering ApplicationID
      applicationId.addEventListener("keydown", async (e) => {
        if (e.key === "Tab" && applicationId.value.trim()) {
          const branchIdEl = document.getElementById("branchId");
          const branchIdValue = branchIdEl?.value?.trim();
          const appIdValue = applicationId.value.trim();
          
          if (branchIdValue && appIdValue) {
            console.log("[LC-PO] Loading application data for:", { branchIdValue, appIdValue });
            
            // Call the existing locate function if available, or create a simple load
            const service = window.tradeFinanceService;
            if (service?.getLCApplication) {
              try {
                toast("Loading application...", "info");
                const operatorId = window.sessionStorage?.getItem?.("operatorId") || "SYSTEM";
                
                const response = await service.getLCApplication({
                  ApplicationID: appIdValue,
                  OurBranchID: branchIdValue,
                  OperatorID: operatorId,
                  Direction: 0,
                  BankID: ""
                });
                
                console.log("[LC-PO] Application load response:", response);
                
                if (response?.success && response?.data?.Details?.length > 0) {
                  const appData = response.data.Details[0];
                  
                  // Populate form fields with application data
                  Object.keys(appData).forEach(key => {
                    const el = document.getElementById(key) || document.getElementById(key.toLowerCase());
                    if (el && appData[key] !== null && appData[key] !== undefined) {
                      el.value = appData[key];
                    }
                  });
                  
                  toast("Application loaded successfully.", "success");
                  setMode("view");
                } else {
                  toast("No application data found.", "warning");
                }
              } catch (error) {
                console.error("[LC-PO] Error loading application:", error);
                toast("Failed to load application.", "danger");
              }
            }
          }
        }
      });
    }
    
    // Lookup branch name when Tab is pressed after entering BranchID
    const branchIdEl = document.getElementById("branchId");
    const branchNameEl = document.getElementById("branchName");
    
    if (branchIdEl && branchNameEl) {
      branchIdEl.addEventListener("keydown", async (e) => {
        if (e.key === "Tab" && branchIdEl.value.trim()) {
          const branchId = branchIdEl.value.trim();
          console.log("[LC-PO] Looking up branch name for:", branchId);
          
          const service = window.tradeFinanceService;
          if (service?.searchBranches) {
            try {
              const response = await service.searchBranches({
                BankID: "00" // Get all branches
              });
              
              console.log("[LC-PO] Branch lookup response:", response);
              
              if (response?.success && response?.data?.Details?.length > 0) {
                // Find the branch that matches the entered ID
                const branches = response.data.Details;
                const matchedBranch = branches.find(b => 
                  (b.OurBranchID === branchId || b.BranchID === branchId || b.BranchCode === branchId)
                );
                
                if (matchedBranch) {
                  const branchName = matchedBranch.BranchName || matchedBranch.BranchDescription || matchedBranch.Description || matchedBranch.Name || "";
                  
                  if (branchName) {
                    branchNameEl.value = branchName;
                    console.log("[LC-PO] Branch name populated:", branchName);
                  }
                } else {
                  console.log("[LC-PO] No matching branch found for ID:", branchId);
                }
              }
            } catch (error) {
              console.error("[LC-PO] Error looking up branch:", error);
            }
          }
        }
      });
    }

    document.querySelectorAll("[data-lcpo-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toast("Navigation is not wired yet.");
      });
    });
  }

  function wireDataEntry() {
    const items = Array.from(document.querySelectorAll("[data-lcpo-dataentry]"));
    if (!items.length) return;

    const setActive = (activeValue) => {
      items.forEach((item) => {
        const isActive = item.dataset.lcpoDataentry === activeValue;
        if (isActive) {
          item.setAttribute("aria-current", "true");
        } else {
          item.removeAttribute("aria-current");
        }
      });
    };

    // Default to first item (matches legacy feel).
    if (!items.some((item) => item.getAttribute("aria-current") === "true")) {
      setActive(items[0].dataset.lcpoDataentry);
    }

    items.forEach((item) => {
      item.addEventListener("click", () => {
        const value = item.dataset.lcpoDataentry;
        setActive(value);

        if (value === "lc-banks" || value === "lc-more-info") {
          openPopout(value);
          return;
        }

        toast(`${item.textContent.trim()} selected.`, "info");
      });
    });
  }

  function wirePopoutMessaging() {
    window.addEventListener("message", (event) => {
      const data = event?.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "tradefinance:close-popout") {
        closePopout(data.popout);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body?.dataset?.page;
    if (page !== SUPPORTED_PAGE) return;

    // Initialize with a sensible default date if empty (matches legacy feel).
    const dateEl = document.getElementById("applicationDate");
    if (dateEl && !dateEl.value) {
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const dd = String(now.getDate()).padStart(2, "0");
      dateEl.value = `${yyyy}-${mm}-${dd}`;
    }

    wireLookups();
    wireActions();
    wireDataEntry();
    wirePopoutMessaging();
    setMode("add");
  });
})();
