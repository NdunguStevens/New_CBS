(function (global) {
  if (global.__billAccountApplicationLoaded) {
    return;
  }
  global.__billAccountApplicationLoaded = true;

  // ============================================
  // DOM ELEMENTS & STATE
  // ============================================

  const form = document.getElementById("bill-account-form");
  const toastEl = document.getElementById("billAccountToast");

  const supportedPages = ["bill-account-application"];
  const activePage = document.body?.dataset?.page;
  if (!supportedPages.includes(activePage)) {
    return;
  }

  let dependenciesReady = false;

  // Load dependencies using ServiceLoader
  (async () => {
    const { ServiceLoader } = global;
    if (!ServiceLoader) {
      console.error("[BillAccountApplication] ServiceLoader not found!");
      return;
    }

    try {
      await ServiceLoader.loadCore();
      await ServiceLoader.loadAuthService();
      await ServiceLoader.loadBillAccountService();
      await ServiceLoader.loadLookupService();

      dependenciesReady = true;
      console.log("[BillAccountApplication] Dependencies loaded");

      init();
    } catch (error) {
      console.error("[BillAccountApplication] Failed to load dependencies:", error);
    }
  })();

  // ============================================
  // CONSTANTS & STATE
  // ============================================

  const MODES = {
    VIEW: "view",
    ADD: "add",
    UPDATE: "update"
  };

  let activeMode = MODES.VIEW;

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================

  function setToast(message, variant = "success") {
    if (!toastEl) return;
    toastEl.classList.remove("d-none", "alert-success", "alert-info", "alert-warning", "alert-danger");
    toastEl.classList.add(`alert-${variant}`);
    toastEl.textContent = message;
  }

  function hideToast() {
    toastEl?.classList.add("d-none");
  }

  function normalizeMode(value) {
    const raw = (value || "").trim().toLowerCase();
    if (raw === "add") return MODES.ADD;
    if (raw === "update" || raw === "edit") return MODES.UPDATE;
    return MODES.VIEW;
  }

  function setFieldsDisabled(shouldDisable) {
    if (!form) return;
    const fields = Array.from(form.querySelectorAll("input, select, textarea"));
    fields.forEach((field) => {
      if (field.hasAttribute("readonly")) {
        return;
      }
      field.disabled = Boolean(shouldDisable);
    });
  }

  function applyVisibilityRules() {
    if (!form) return;
    form.querySelectorAll("[data-visible-when]").forEach((node) => {
      const when = (node.dataset.visibleWhen || "").trim().toLowerCase();
      node.hidden = when && when !== activeMode;
    });

    const deleteBtn = form.querySelector("[data-submit-action='delete']");
    if (deleteBtn) {
      deleteBtn.disabled = activeMode === MODES.ADD;
    }
  }

  function setMode(mode) {
    activeMode = normalizeMode(mode);
    hideToast();

    setFieldsDisabled(false); // Always enable fields
    applyVisibilityRules();

    // Enable all search and interactive buttons
    document.querySelectorAll("[data-open-parent-modal], [data-client-search], [data-account-search], [data-branch-search], [data-product-search], [data-application-search], .cm-dataentry-toggle").forEach((button) => {
      button.removeAttribute?.("disabled");
      if ("disabled" in button) {
        button.disabled = false;
      }
    });

    document.querySelectorAll("[data-shell-mode]").forEach((btn) => {
      const btnMode = normalizeMode(btn.dataset.shellMode);
      btn.classList.toggle("is-active", btnMode === activeMode);
    });
  }

  function scrollToSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function getFormPayload() {
    if (!form) return {};
    return Object.fromEntries(new FormData(form).entries());
  }

  function populateForm(data) {
    if (!form || !data) {
      console.warn("[BillAccountApplication] populateForm: form or data is null/undefined");
      return;
    }

    console.log("[BillAccountApplication] populateForm: Starting form population");
    console.log("[BillAccountApplication] Form element:", form);

    let populatedCount = 0;
    let fieldsMissed = [];

    Object.keys(data).forEach(key => {
      const input = form.querySelector(`[name="${key}"]`);
      if (input) {
        const oldValue = input.value;
        input.value = data[key];
        populatedCount++;
        console.log(`[BillAccountApplication] ✓ Field "${key}": "${oldValue}" → "${data[key]}"`);
      } else {
        fieldsMissed.push(key);
      }
    });

    console.log(`[BillAccountApplication] populateForm complete: ${populatedCount} fields populated`);
    if (fieldsMissed.length > 0) {
      console.warn(`[BillAccountApplication] Fields in response but no matching form inputs: ${fieldsMissed.join(", ")}`);
    }
  }

  function getOperatorId() {
    try {
      // Priority 1: AuthService (if loaded)
      const session = global.AuthService?.getSession?.();

      // Priority 2: Direct localStorage check (if AuthService missing/failed)
      // The key found in auth.service.js is 'nimble_auth_session'
      const rawSession = session || JSON.parse(localStorage.getItem('nimble_auth_session') || '{}');

      // Inspect structure based on AuthService.login: payload has operatorID, but response 'entity' is stored.
      // Usually entity matches the model. Let's try common casings.
      const opId = rawSession?.operatorId ||
        rawSession?.operatorID ||
        rawSession?.OperatorId ||
        rawSession?.OperatorID ||
        rawSession?.UserID ||
        rawSession?.userId ||
        localStorage.getItem("OperatorID"); // Legacy fallback

      if (!opId) {
        console.warn("[BillAccountApplication] Warning: No OperatorID found in session ('nimble_auth_session') or legacy storage.");
        console.log("[BillAccountApplication] Raw Session Data:", rawSession);
      } else {
        console.log("[BillAccountApplication] Found OperatorID:", opId);
      }
      return opId;
    } catch (err) {
      console.error("[BillAccountApplication] Error resolving OperatorID:", err);
      return null;
    }
  }

  // ============================================
  // MODAL & SEARCH FUNCTIONS
  // ============================================

  function renderSearchFeedback(message, variant = "info") {
    setToast(message, variant);
  }

  function showSearchResults(label, results, idField, nameField, searchTerm, searchFnName) {
    console.log(`[BillAccountApplication] showSearchResults called: label="${label}", results.length=${results?.length}, idField="${idField}", nameField="${nameField}", searchTerm="${searchTerm}"`);
    console.log(`[BillAccountApplication] results array:`, results);

    if (!results || results.length === 0) {
      console.warn(`[BillAccountApplication] No results to display for ${label}`);
      renderSearchFeedback(`No ${label} results found.`, "warning");
      return;
    }

    const modalId = `search-results-${Date.now()}`;

    // Get column headers from first result
    const firstResult = results[0];
    const columnKeys = Object.keys(firstResult || {});

    console.log(`[BillAccountApplication] First result keys:`, columnKeys);

    // Filter out internal/metadata fields
    const displayKeys = columnKeys.filter(k =>
      !['UpdateCount', 'EventID', 'NewData', 'CreatedOn', 'ModifiedOn', 'SupervisedOn'].includes(k)
    );

    const tableHeaders = displayKeys.slice(0, 5).map(key => `<th>${key}</th>`).join('');

    const modalHTML = `
      <div class="modal fade" id="${modalId}" tabindex="-1" role="dialog">
        <div class="modal-dialog modal-xl">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">${label} Search Results (${results.length} found)</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="table-responsive">
                <table class="table table-hover table-sm">
                  <thead class="table-dark">
                    <tr>
                      ${tableHeaders}
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${results.slice(0, 50).map((item, idx) => `
                      <tr data-result-index="${idx}">
                        ${displayKeys.slice(0, 5).map(key => `<td>${item[key] || ''}</td>`).join('')}
                        <td>
                          <button type="button" class="btn btn-sm btn-primary select-result">
                            Select
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
            <div class="modal-footer justify-content-between">
              <button type="button" class="btn btn-outline-secondary" id="btn-prev-${modalId}">
                <i class="bi bi-chevron-left"></i> Previous
              </button>
              <button type="button" class="btn btn-outline-primary" id="btn-next-${modalId}">
                Next <i class="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);

    const modalEl = document.getElementById(modalId);
    const modal = new (window.bootstrap?.Modal || window.Modal)(modalEl, { backdrop: 'static', keyboard: false });

    // Wire selection buttons
    modalEl.querySelectorAll('.select-result').forEach((btn, idx) => {
      btn.addEventListener('click', async () => {
        const result = results[idx];
        console.log("[BillAccountApplication] Search result selected:", { result, idField, label });
        modal.hide();

        // For ApplicationID: fetch complete application details
        const appId = result.ApplicationID || result.ApplicationId || result.applicationId || result.applicationID;

        if (idField === 'ApplicationID' && appId) {
          console.log(`[BillAccountApplication] ApplicationID selected (${appId}), fetching full application data...`);
          // Populate the ApplicationID field
          const idInput = form?.querySelector(`[name="ApplicationID"]`);
          if (idInput) {
            idInput.value = appId;
          }
          // Trigger view to fetch all application details
          setTimeout(() => {
            onViewData();
          }, 300);
        }
        // For other lookups: populate available fields from search result
        else if (result[idField]) {
          const idValue = result[idField] || '';
          let nameValue = '';
          if (idField === 'BranchID') {
            nameValue = result.BranchName || result.OurBranchName || '';
          } else if (idField === 'ClientID') {
            nameValue = result.ClientName || result.Name || '';
          } else if (idField === 'ProductID') {
            nameValue = result.ProductName || result.Name || '';
          } else if (idField === 'AccountID') {
            nameValue = result.AccountName || result.Name || '';
          } else {
            nameValue = result.Name || result.Description || '';
          }

          if (idField) {
            const idInput = form?.querySelector(`[name="${idField}"]`);
            if (idInput) idInput.value = idValue;
          }
          if (nameField && nameValue) {
            const nameInput = form?.querySelector(`[name="${nameField}"]`);
            if (nameInput) nameInput.value = nameValue;
          }
          renderSearchFeedback(`${label} selected: ${idValue}`, "success");
        } else {
          renderSearchFeedback(`Could not select ${label} - no matching data found`, "warning");
        }

        setTimeout(() => {
          modalEl.remove();
        }, 500);
      });
    });

    // Wire pagination buttons
    const prevBtn = modalEl.querySelector(`#btn-prev-${modalId}`);
    const nextBtn = modalEl.querySelector(`#btn-next-${modalId}`);

    prevBtn?.addEventListener('click', () => {
      console.log("[BillAccountApplication] Previous clicked");
      modal.hide();
      setTimeout(() => modalEl.remove(), 500);
      // 2 usually indicates "Previous" or "back" in these DB procs
      performLookupSearch({ term: searchTerm, label, searchFnName, idField, nameField, prevOrNext: 2 });
    });

    nextBtn?.addEventListener('click', () => {
      console.log("[BillAccountApplication] Next clicked");
      modal.hide();
      setTimeout(() => modalEl.remove(), 500);
      // 1 usually indicates "Next" or "forward"
      performLookupSearch({ term: searchTerm, label, searchFnName, idField, nameField, prevOrNext: 1 });
    });

    modal.show();
    renderSearchFeedback(`Found ${results.length} ${label} result(s).`, "success");
  }

  async function performLookupSearch({ term, label, searchFnName, idField, nameField, prevOrNext = 0 }) {
    // Allow empty term to retrieve all records
    const cleaned = (term || "").trim();
    const searchTerm = cleaned || "%"; // Use wildcard to get all if empty

    console.log(`[BillAccountApplication] performLookupSearch START - Label: ${label}, SearchTerm: "${searchTerm}", prevOrNext: ${prevOrNext}`);

    const BillAccountService = global.BillAccountService;
    const LookupService = global.LookupService;

    const serviceFunc = searchFnName && BillAccountService && typeof BillAccountService[searchFnName] === "function"
      ? BillAccountService[searchFnName].bind(BillAccountService)
      : searchFnName && LookupService && typeof LookupService[searchFnName] === "function"
        ? LookupService[searchFnName].bind(LookupService)
        : null;

    if (!serviceFunc) {
      console.error(`[BillAccountApplication] Service function not found: ${searchFnName}`);
      renderSearchFeedback(`${label} service is not available.`, "danger");
      return;
    }

    const displayMessage = cleaned ? `Searching ${label} (Page request: ${prevOrNext})...` : `Retrieving all ${label} (Page request: ${prevOrNext})...`;
    renderSearchFeedback(displayMessage, "info");
    try {
      console.log(`[BillAccountApplication] Calling ${searchFnName}("${searchTerm}", ${prevOrNext})`);
      const response = await serviceFunc(searchTerm, prevOrNext);
      console.log(`[BillAccountApplication] ${label} search response received:`, JSON.stringify(response, null, 2));

      // Handle different response structures
      let results = [];

      if (response?.success) {
        if (Array.isArray(response.data)) {
          results = response.data;
        }
        else if (typeof response.data === 'object' && response.data !== null) {
          if (Array.isArray(response.data.Details01) && response.data.Details01.length > 0) results = response.data.Details01;
          else if (Array.isArray(response.data.Details) && response.data.Details.length > 0) results = response.data.Details;
          else if (Array.isArray(response.data.TableResults) && response.data.TableResults.length > 0) results = response.data.TableResults;
          else if (Array.isArray(response.data.Result) && response.data.Result.length > 0) results = response.data.Result;
          else if (Array.isArray(response.data.Results) && response.data.Results.length > 0) results = response.data.Results;
          else {
            for (const key of Object.keys(response.data)) {
              if (Array.isArray(response.data[key]) && response.data[key].length > 0) {
                results = response.data[key];
                break;
              }
            }
          }
        }
      } else {
        console.error(`[BillAccountApplication] ✗ Response success: false`);
      }

      console.log(`[BillAccountApplication] ${label} final results count:`, results.length);

      // Pass the original search term and function name back to showSearchResults for pagination buttons
      showSearchResults(label, results, idField, nameField, term, searchFnName);

    } catch (error) {
      console.error(`[BillAccountApplication] ${label} search failed:`, error);
      renderSearchFeedback(error?.message || "Search failed", "danger");
    }
  }

  function showSearchInputModal(label, onSearch) {
    const modalId = `search-input-${Date.now()}`;
    const modalHTML = `
      <div class="modal fade" id="${modalId}" tabindex="-1" role="dialog">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Search ${label}</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="form-group">
                <label for="search-input-${modalId}" class="form-label">Enter ${label} to search:</label>
                <small class="text-muted d-block mb-2">Leave empty to retrieve all ${label}</small>
                <input type="text" class="form-control" id="search-input-${modalId}" placeholder="Search term (optional)..." autofocus>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
              <button type="button" class="btn btn-primary" id="search-btn-${modalId}">Search</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);

    const modalEl = document.getElementById(modalId);
    const inputEl = document.getElementById(`search-input-${modalId}`);
    const searchBtn = document.getElementById(`search-btn-${modalId}`);
    const modal = new (window.bootstrap?.Modal || window.Modal)(modalEl, { backdrop: 'static', keyboard: false });

    const performSearch = async () => {
      const searchTerm = inputEl.value.trim();
      modal.hide();
      await onSearch(searchTerm); // Pass even if empty
      setTimeout(() => modalEl.remove(), 500);
    };

    searchBtn?.addEventListener('click', performSearch);
    inputEl?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') performSearch();
    });

    modal.show();
  }

  function attachSearchHandler(selector, getTerm, searchFnName, label, idField, nameField) {
    const button = document.querySelector(selector);
    button?.addEventListener("click", async (event) => {
      event.preventDefault();
      hideToast();
      if (!searchFnName) {
        setToast(`${label} search is not wired yet.`, "info");
        return;
      }

      // First try to get value from form field (for refinement searches)
      let initialTerm = getTerm?.();

      // If no initial term, show search input modal
      // Directly perform search. If initialTerm is empty, it will retrieve all records.
      await performLookupSearch({ term: initialTerm || "", label, searchFnName, idField, nameField });
    });
  }

  // ============================================
  // VIEW DATA HANDLER (onProcess-style)
  // ============================================

  async function onViewData(e) {
    console.log("[BillAccountApplication] ========== onViewData START ==========");

    if (e) {
      e.preventDefault();
    }

    if (!dependenciesReady) {
      console.warn("[BillAccountApplication] Dependencies not ready!");
      setToast("System is still loading dependencies. Please wait.", "warning");
      return;
    }

    const BillAccountService = global.BillAccountService;
    console.log("[BillAccountApplication] BillAccountService available:", !!BillAccountService);

    if (!BillAccountService) {
      console.error("[BillAccountApplication] BillAccountService not available");
      setToast("Service not available", "danger");
      return;
    }

    const formData = getFormPayload();
    console.log("[BillAccountApplication] Form data collected:", formData);
    console.log("[BillAccountApplication] ApplicationID:", formData.ApplicationID);
    console.log("[BillAccountApplication] AccountID:", formData.AccountID);

    // Validate input
    if (!formData.ApplicationID && !formData.AccountID) {
      console.warn("[BillAccountApplication] No ApplicationID or AccountID provided");
      setToast("Please enter either an Application ID or Account ID to retrieve data.", "warning");
      return;
    }

    setToast("Retrieving data...", "info");

    const payload = {
      ApplicationID: formData.ApplicationID || "",
      AccountID: formData.AccountID || "",
      OperatorID: getOperatorId(),
      Direction: 0,
      OurBranchID: "0101",
      BankID: "00"
    };

    console.log("[BillAccountApplication] Final payload to send:", JSON.stringify(payload, null, 2));

    try {
      console.log("[BillAccountApplication] Making API call...");
      const response = await BillAccountService.getAccountApplication(payload);

      console.log("[BillAccountApplication] API response status:", response?.success);
      console.log("[BillAccountApplication] API response:", JSON.stringify(response, null, 2));
      console.log("[BillAccountApplication] Response code:", response?.code);
      console.log("[BillAccountApplication] Response message:", response?.message);
      console.log("[BillAccountApplication] Response data type:", typeof response?.data);
      console.log("[BillAccountApplication] Response data:", response?.data);

      if (response?.success) {
        console.log("[BillAccountApplication] ✓ Response successful");

        let responseData = null;

        // Log the raw response for debugging
        console.log("[BillAccountApplication] === RAW RESPONSE ===");
        console.log(JSON.stringify(response, null, 2));
        console.log("[BillAccountApplication] === END RAW RESPONSE ===");

        // The stored procedure returns result sets wrapped in an object:
        // response.data.Details: Metadata (OperatorID, EventID, etc)
        // response.data.Details01: Actual Application Data (ApplicationID, ClientID, etc)

        console.log("[BillAccountApplication] DEBUG: response.data type:", typeof response.data);
        console.log("[BillAccountApplication] DEBUG: response.data keys:", Object.keys(response.data || {}));

        // The actual data is in Details01 array
        if (response.data?.Details01 && Array.isArray(response.data.Details01)) {
          console.log("[BillAccountApplication] Found Details01 array, length:", response.data.Details01.length);
          responseData = response.data.Details01[0];
          console.log("[BillAccountApplication] Extracted first item from Details01");
          console.log("[BillAccountApplication] Response data:", JSON.stringify(responseData, null, 2));
        } else if (Array.isArray(response.data)) {
          // Fallback: if data is directly an array
          console.log("[BillAccountApplication] Data is array, length:", response.data.length);
          responseData = response.data.find(item => item.ApplicationID) || response.data[0];
          console.log("[BillAccountApplication] Response data:", JSON.stringify(responseData, null, 2));
        } else if (typeof response.data === 'object' && response.data !== null) {
          // Fallback: if data is a direct object with ApplicationID
          console.log("[BillAccountApplication] Data is object with keys:", Object.keys(response.data));
          if (response.data.ApplicationID) {
            responseData = response.data;
          }
        }

        console.log("[BillAccountApplication] Found ApplicationID:", !!responseData?.ApplicationID);

        console.log("[BillAccountApplication] Final responseData to populate:", JSON.stringify(responseData, null, 2));

        if (responseData && responseData.ApplicationID) {
          console.log("[BillAccountApplication] ✓ Data found, populating form...");

          // Helper: Convert datetime string to date-only format (YYYY-MM-DD)
          const extractDatePart = (dateStr) => {
            if (!dateStr) return '';
            // Handle formats: 
            // "2025-08-29T00:00:00" -> "2025-08-29"
            // "2025-08-29 00:00:00" -> "2025-08-29"
            return dateStr.split('T')[0].split(' ')[0];
          };

          // Map all response fields to form fields
          // Response fields -> Form field names
          const mappedData = {
            ApplicationID: responseData.ApplicationID,
            OurBranchID: responseData.OurBranchID,
            BranchID: responseData.OurBranchID,
            BranchName: responseData.BranchName || responseData.OurBranchName,
            ClientID: responseData.ClientID,
            ClientName: responseData.ClientName,
            ProductID: responseData.ProductID,
            ProductName: responseData.ProductName,
            ApplicationDate: extractDatePart(responseData.ApplicationDate),
            AccountID: responseData.AccountID,
            AccountName: responseData.AccountName,
            ReferenceNumber: responseData.ReferenceNumber,
            Amount: responseData.Amount,
            ExpiryDate: extractDatePart(responseData.ExpiryDate),
            InterestRate: responseData.InterestRate,
            CreditAccountID: responseData.CreditAccountID,
            CreditAccountName: responseData.CreditAccountName,
            OverdueAccountID: responseData.OverdueAccountID,
            OverdueAccountName: responseData.OverdueAccountName,
            ExchangeRate: responseData.ExchangeRate,
            LocalAmount: responseData.LocalAmount,
            CurrencyID: responseData.CurrencyID,
            Remarks: responseData.Remarks,
            ApplicationStatus: responseData.BDAplnStatusID || responseData.BDApplnStatusID || responseData.ApplicationStatus,
            RejectedReason: responseData.RejectedReason,
            CreatedBy: responseData.CreatedBy,
            CreatedOn: extractDatePart(responseData.CreatedOn),
            ModifiedBy: responseData.ModifiedBy,
            ModifiedOn: extractDatePart(responseData.ModifiedOn),
            SupervisedBy: responseData.SupervisedBy,
            SupervisedOn: extractDatePart(responseData.SupervisedOn),
            UpdateCount: responseData.UpdateCount
          };

          console.log("[BillAccountApplication] Mapped data:", JSON.stringify(mappedData, null, 2));
          populateForm(mappedData);
          setToast("Data retrieved successfully.", "success");
          console.log("[BillAccountApplication] ✓ Form populated");
        } else {
          console.warn("[BillAccountApplication] ⚠ No ApplicationID found in response data");
          setToast("No data found for the provided criteria.", "info");
        }
      } else {
        const errorMsg = response?.message || "Failed to retrieve data.";
        console.error("[BillAccountApplication] ✗ API returned success: false");
        console.error("[BillAccountApplication] Error message:", errorMsg);
        setToast(errorMsg, "danger");
      }
    } catch (error) {
      console.error("[BillAccountApplication] ✗ Exception caught:", error);
      console.error("[BillAccountApplication] Error message:", error?.message);
      console.error("[BillAccountApplication] Error stack:", error?.stack);
      setToast(error?.message || "An error occurred while fetching data.", "danger");
    }

    console.log("[BillAccountApplication] ========== onViewData END ==========");
  }

  // ============================================
  // OTHER HANDLERS
  // ============================================

  function openParentModal(modalId, fallbackUrl) {
    if (!modalId) return false;

    try {
      const parent = window.parent;
      const parentBootstrap = parent?.bootstrap;
      const modalEl = parent?.document?.getElementById(modalId);
      if (parentBootstrap?.Modal && modalEl) {
        if (modalId === "billSanctionDetailsModal") {
          const sourceModal = parent?.document?.getElementById("billAccountApplicationModal");
          const sourceDialog = sourceModal?.querySelector?.(".modal-dialog");
          const targetDialog = modalEl?.querySelector?.(".modal-dialog");

          const sourceWidth = sourceDialog?.getBoundingClientRect?.().width;
          const viewportWidth = parent?.window?.innerWidth;

          if (targetDialog && sourceWidth && viewportWidth) {
            const desiredWidth = Math.round(sourceWidth * 0.9);
            const clampedWidth = Math.min(desiredWidth, Math.round(viewportWidth * 0.98));
            targetDialog.style.maxWidth = `${clampedWidth}px`;
            targetDialog.style.width = `${clampedWidth}px`;
          }
        }

        parentBootstrap.Modal.getOrCreateInstance(modalEl, {
          backdrop: false,
          focus: false,
          keyboard: true
        }).show();
        return true;
      }
    } catch {
      // Ignore cross-frame errors
    }

    if (fallbackUrl) {
      window.open(fallbackUrl, "_blank", "noopener,noreferrer");
      return true;
    }
    return false;
  }

  function openSanctionDetails(modalId) {
    const fallbackUrl = "../form/bill-sanction-details.html";
    const opened = openParentModal(modalId, fallbackUrl);
    if (!opened) {
      setToast("Unable to open Account Sanction Details.", "warning");
    }
  }

  function clearForm() {
    form?.reset();
    hideToast();
  }

  function handleSave() {
    const payload = getFormPayload();
    console.info("[BillAccountApplication] Save clicked", payload);
    setToast("Saved (UI stub). Backend endpoint not wired yet.", "success");
  }

  function handleDelete() {
    if (activeMode === MODES.ADD) return;
    const ok = window.confirm("Delete this Bill Account Application record? (UI stub)");
    if (!ok) return;
    console.info("[BillAccountApplication] Delete clicked", getFormPayload());
    setToast("Deleted (UI stub).", "warning");
  }

  function handleCancel() {
    setMode(MODES.VIEW);
    setToast("Cancelled.", "info");
  }

  const sections = () => Array.from(document.querySelectorAll("[data-section]"));

  function getActiveSectionIndex() {
    const nodes = sections();
    if (!nodes.length) return -1;
    const top = (document.scrollingElement || document.documentElement).scrollTop;
    let bestIndex = 0;
    let bestDistance = Number.POSITIVE_INFINITY;

    nodes.forEach((node, index) => {
      const distance = Math.abs(node.getBoundingClientRect().top);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });

    return bestIndex;
  }

  function goPrevNext(direction) {
    const nodes = sections();
    if (!nodes.length) return;
    const index = getActiveSectionIndex();
    const nextIndex = Math.min(nodes.length - 1, Math.max(0, index + direction));
    const target = nodes[nextIndex];
    if (target?.id) {
      scrollToSection(target.id);
    }
  }

  // ============================================
  // INITIALIZATION
  // ============================================

  function init() {
    console.log("[BillAccountApplication] Initializing...");

    // Attach search handlers
    attachSearchHandler("[data-branch-search]", () => form?.querySelector("[name=BranchID]")?.value, "searchBranches", "Branch", "BranchID", "BranchName");
    attachSearchHandler("[data-client-search]", () => form?.querySelector("[name=ClientID]")?.value, "searchClients", "Client", "ClientID", "ClientName");
    attachSearchHandler("[data-product-search]", () => form?.querySelector("[name=ProductID]")?.value, "searchProducts", "Product", "ProductID", "ProductName");
    attachSearchHandler("[data-account-search]", () => form?.querySelector("[name=AccountID]")?.value, "searchAccounts", "Account", "AccountID", "AccountName");
    attachSearchHandler("[data-application-search]", () => form?.querySelector("[name=ApplicationID]")?.value, "searchApplications", "Application", "ApplicationID", "ClientName");

    // Attach View button and mode handlers
    document.querySelectorAll("[data-shell-mode]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        const newMode = button.dataset.shellMode;
        console.log("[BillAccountApplication] Mode changed to:", newMode);
        setMode(newMode);

        if (normalizeMode(newMode) === MODES.VIEW) {
          console.log("[BillAccountApplication] Triggering onViewData");
          onViewData();
        }
      });
    });

    // Attach other action buttons
    document.querySelector("[data-submit-action='save']")?.addEventListener("click", (event) => {
      event.preventDefault();
      handleSave();
    });

    document.querySelector("[data-submit-action='delete']")?.addEventListener("click", (event) => {
      event.preventDefault();
      handleDelete();
    });

    document.querySelector("[data-submit-action='clear']")?.addEventListener("click", (event) => {
      event.preventDefault();
      clearForm();
      setToast("Cleared.", "info");
    });

    document.querySelector("[data-submit-action='cancel']")?.addEventListener("click", (event) => {
      event.preventDefault();
      handleCancel();
    });

    // Attach navigation handlers
    document.querySelectorAll("[data-dataentry-link]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        const sectionId = button.dataset.dataentryLink;
        if (sectionId) {
          scrollToSection(sectionId);
        }
      });
    });

    document.querySelectorAll("[data-stepper-action]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        const dir = (button.dataset.stepperAction || "").toLowerCase() === "next" ? 1 : -1;
        goPrevNext(dir);
      });
    });

    // Attach modal handlers
    document.addEventListener(
      "click",
      (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const opener = target.closest?.("[data-open-parent-modal]");
        if (!opener) return;
        if (("disabled" in opener && opener.disabled) || opener.getAttribute?.("aria-disabled") === "true") {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        openSanctionDetails(opener.dataset.openParentModal);
      },
      true
    );

    // Initialize mode
    setMode(MODES.VIEW);
    console.log("[BillAccountApplication] Initialization complete");
  }

})(window);
