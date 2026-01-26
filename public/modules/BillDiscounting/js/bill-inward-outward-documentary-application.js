(function (global) {
  if (global.__BillInwardOutwardDocAppLoaded_v2) {
    return;
  }
  global.__BillInwardOutwardDocAppLoaded_v2 = true;

  // ============================================
  // DOM ELEMENTS & STATE
  // ============================================

  const form = document.getElementById("bill-inward-outward-form");
  const toastEl = document.getElementById("formToast");

  const supportedPages = ["bill-inward-outward-documentary-application"];
  const activePage = document.body?.dataset?.page;
  if (!supportedPages.includes(activePage)) {
    return;
  }

  let dependenciesReady = false;

  // Load dependencies using ServiceLoader
  (async () => {
    const { ServiceLoader } = global;
    if (!ServiceLoader) {
      console.error("[BillInwardOutwardDocApp] ServiceLoader not found!");
      return;
    }

    try {
      await ServiceLoader.loadCore();
      await ServiceLoader.loadAuthService();
      await ServiceLoader.loadBillAccountService();
      await ServiceLoader.loadLookupService();

      dependenciesReady = true;
      console.log("[BillInwardOutwardDocApp] Dependencies loaded");

      init();
    } catch (error) {
      console.error("[BillInwardOutwardDocApp] Failed to load dependencies:", error);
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

  function setMode(mode) {
    activeMode = (mode || "view").toLowerCase();
    hideToast();

    // Enable fields logic can be added here if needed

    document.querySelectorAll("[data-biod-mode]").forEach((btn) => {
      const btnMode = (btn.getAttribute("data-biod-mode") || "").toLowerCase();
      btn.classList.toggle("is-active", btnMode === activeMode);
    });
  }

  function setFieldValue(fieldName, value) {
    const el = form?.querySelector(`[name="${fieldName}"]`);
    if (!el) return;
    el.value = value ?? "";
  }

  async function resolveBranchName(branchId) {
    const id = (branchId || "").toString().trim();
    if (!id) return null;
    const BillAccountService = global.BillAccountService;
    if (!BillAccountService?.searchBranches) return null;
    try {
      const spinner = document.getElementById('header-branch-name-spinner');
      spinner?.classList.remove('d-none');
      const resp = await BillAccountService.searchBranches(id);
      console.log('[BillInwardOutward] resolveBranchName raw', resp);
      const rows = resp?.data?.Details01 || resp?.data?.Details || (Array.isArray(resp?.data) ? resp.data : []);
      const list = Array.isArray(rows) ? rows : [];
      const match = list.find(r => String(r?.BranchID ?? r?.branchId ?? r?.OurBranchID ?? '').trim() === id) || list[0];
      return match?.BranchName || match?.OurBranchName || null;
    } catch (err) { console.error(err); return null; } finally { document.getElementById('header-branch-name-spinner')?.classList.add('d-none'); }
  }

  async function resolveClientName(clientId) {
    const id = (clientId || "").toString().trim();
    if (!id) return null;
    const BillAccountService = global.BillAccountService;
    if (!BillAccountService?.searchClients) return null;
    try {
      const spinner = document.getElementById('header-client-name-spinner');
      spinner?.classList.remove('d-none');
      const resp = await BillAccountService.searchClients(id);
      console.log('[BillInwardOutward] resolveClientName raw', resp);
      const rows = resp?.data?.Details01 || resp?.data?.Details || (Array.isArray(resp?.data) ? resp.data : []);
      const list = Array.isArray(rows) ? rows : [];
      const match = list.find(r => String(r?.ClientID ?? r?.clientId ?? '').trim() === id) || list[0];
      return match?.ClientName || match?.Name || null;
    } catch (err) { console.error(err); return null; } finally { document.getElementById('header-client-name-spinner')?.classList.add('d-none'); }
  }

  async function resolveProductName(productId) {
    const id = (productId || "").toString().trim();
    if (!id) return null;
    const BillAccountService = global.BillAccountService;
    if (!BillAccountService?.searchProducts) return null;
    try {
      const spinner = document.getElementById('header-product-name-spinner');
      spinner?.classList.remove('d-none');
      const resp = await BillAccountService.searchProducts(id);
      console.log('[BillInwardOutward] resolveProductName raw', resp);
      const rows = resp?.data?.Details01 || resp?.data?.Details || (Array.isArray(resp?.data) ? resp.data : []);
      const list = Array.isArray(rows) ? rows : [];
      const match = list.find(r => String(r?.ProductID ?? r?.productId ?? '').trim() === id) || list[0];
      return match?.ProductName || match?.Description || null;
    } catch (err) { console.error(err); return null; } finally { document.getElementById('header-product-name-spinner')?.classList.add('d-none'); }
  }

  async function resolveAccountName(accountId) {
    const id = (accountId || "").toString().trim();
    if (!id) return null;
    const BillAccountService = global.BillAccountService;
    if (!BillAccountService?.searchAccounts) return null;
    try {
      const spinner = document.getElementById('header-account-name-spinner');
      spinner?.classList.remove('d-none');
      const resp = await BillAccountService.searchAccounts(id);
      console.log('[BillInwardOutward] resolveAccountName raw', resp);
      const rows = resp?.data?.Details01 || resp?.data?.Details || (Array.isArray(resp?.data) ? resp.data : []);
      const list = Array.isArray(rows) ? rows : [];
      const match = list.find(r => String(r?.AccountID ?? r?.accountId ?? r?.AccountId ?? '').trim() === id) || list[0];
      return match?.AccountName || match?.Description || null;
    } catch (err) { console.error(err); return null; } finally { document.getElementById('header-account-name-spinner')?.classList.add('d-none'); }
  }

  async function resolveApplicationName(applicationId) {
    const id = (applicationId || "").toString().trim();
    if (!id) return null;
    const BillAccountService = global.BillAccountService;
    if (!BillAccountService?.searchApplications) return null;
    try {
      const resp = await BillAccountService.searchApplications(id);
      const rows = resp?.data?.Details01 || (Array.isArray(resp?.data) ? resp.data : []);
      const match = rows.find(r => String(r?.ApplicationID ?? r?.applicationId ?? '').trim() === id) || rows[0];
      return match?.ClientName || match?.ApplicationID || null;
    } catch { return null; }
  }

  async function updateName(idFieldName, nameFieldName, resolveFn) {
    if (activeMode === MODES.VIEW) return;
    const input = form?.querySelector(`[name="${idFieldName}"]`);
    const id = (input?.value || '').trim();
    if (!id) {
      setFieldValue(nameFieldName, '');
      return;
    }
    setFieldValue(nameFieldName, 'Resolving...');
    const name = await resolveFn(id);
    setFieldValue(nameFieldName, name || '');
  }

  // ============================================
  // MODAL & SEARCH FUNCTIONS (Consistent with BillAccountApplication)
  // ============================================

  function renderSearchFeedback(message, variant = "info") {
    setToast(message, variant);
  }

  function showSearchResults(label, results, idField, nameField, searchTerm, searchFnName) {
    if (!results || results.length === 0) {
      renderSearchFeedback(`No ${label} results found.`, "warning");
      return;
    }

    const modalId = `search-results-${Date.now()}`;
    const firstResult = results[0];
    const columnKeys = Object.keys(firstResult || {});
    const displayKeys = columnKeys.filter(k =>
      !['UpdateCount', 'EventID', 'NewData', 'CreatedOn', 'ModifiedOn', 'SupervisedOn'].includes(k)
    );

    const tableHeaders = displayKeys.slice(0, 5).map(key => `<th>${key}</th>`).join('');

    const modalHTML = `
      <div class="modal fade" id="${modalId}" tabindex="-1" role="dialog">
        <div class="modal-dialog modal-xl">
          <div class="modal-content">
            <div class="modal-header d-flex align-items-center justify-content-between">
              <div class="d-flex align-items-center gap-3">
                <h5 class="modal-title mb-0">${label} Search Results (${results.length} found)</h5>
                <div class="input-group input-group-sm" style="width: 300px;">
                  <input type="text" class="form-control" id="inline-search-${modalId}" 
                         placeholder="Refine search..." value="${searchTerm || ''}">
                  <button class="btn btn-primary" type="button" id="inline-search-btn-${modalId}">
                    <i class="bi bi-search"></i> Find
                  </button>
                </div>
              </div>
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

    modalEl.querySelectorAll('.select-result').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const result = results[idx];
        modal.hide();

        const idValue = result[idField] || '';
        let nameValue = '';

        if (idField === 'BranchID') nameValue = result.BranchName || result.OurBranchName || '';
        else if (idField === 'ClientID') nameValue = result.ClientName || result.Name || '';
        else if (idField === 'ProductID') nameValue = result.ProductName || result.Name || '';
        else if (idField === 'AccountID') nameValue = result.AccountName || result.Name || '';
        else nameValue = result.Name || result.Description || '';

        if (idField) {
          const idInput = form?.querySelector(`[name="${idField}"]`);
          if (idInput) idInput.value = idValue;
        }
        if (nameField && nameValue) {
          const nameInput = form?.querySelector(`[name="${nameField}"]`);
          if (nameInput) nameInput.value = nameValue;
        }

        renderSearchFeedback(`${label} selected: ${idValue}`, "success");
        setTimeout(() => modalEl.remove(), 500);
      });
    });

    modalEl.querySelector(`#btn-prev-${modalId}`)?.addEventListener('click', () => {
      modal.hide();
      setTimeout(() => modalEl.remove(), 500);
      performLookupSearch({ term: searchTerm, label, searchFnName, idField, nameField, prevOrNext: 2 });
    });

    modalEl.querySelector(`#btn-next-${modalId}`)?.addEventListener('click', () => {
      modal.hide();
      setTimeout(() => modalEl.remove(), 500);
      performLookupSearch({ term: searchTerm, label, searchFnName, idField, nameField, prevOrNext: 1 });
    });

    modal.show();

    // Wire inline search
    const inlineInput = modalEl.querySelector(`#inline-search-${modalId}`);
    const inlineBtn = modalEl.querySelector(`#inline-search-btn-${modalId}`);

    const triggerRefinedSearch = () => {
      const term = inlineInput.value.trim();
      modal.hide();
      setTimeout(() => modalEl.remove(), 500);
      performLookupSearch({ term, label, searchFnName, idField, nameField });
    };

    inlineBtn?.addEventListener('click', triggerRefinedSearch);
    inlineInput?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') triggerRefinedSearch();
    });

    // Autofocus the inline search input
    setTimeout(() => {
      inlineInput?.focus();
      const val = inlineInput.value;
      inlineInput.value = '';
      inlineInput.value = val;
    }, 500);
  }

  async function performLookupSearch({ term, label, searchFnName, idField, nameField, prevOrNext = 0 }) {
    const cleaned = (term || "").trim();
    const searchTerm = cleaned || "%";

    const BillAccountService = global.BillAccountService;
    const LookupService = global.LookupService;

    const serviceFunc = searchFnName && BillAccountService && typeof BillAccountService[searchFnName] === "function"
      ? BillAccountService[searchFnName].bind(BillAccountService)
      : searchFnName && LookupService && typeof LookupService[searchFnName] === "function"
        ? LookupService[searchFnName].bind(LookupService)
        : null;

    if (!serviceFunc) {
      renderSearchFeedback(`${label} service is not available.`, "danger");
      return;
    }

    renderSearchFeedback(cleaned ? `Searching ${label}...` : `Retrieving all ${label}...`, "info");
    try {
      const response = await serviceFunc(searchTerm, prevOrNext);
      let results = [];

      if (response?.success) {
        if (Array.isArray(response.data)) {
          results = response.data;
        } else if (typeof response.data === 'object' && response.data !== null) {
          results = response.data.Details01 || response.data.Details || response.data.TableResults || response.data.Result || response.data.Results || [];
          if (results.length === 0) {
            for (const key of Object.keys(response.data)) {
              if (Array.isArray(response.data[key]) && response.data[key].length > 0) {
                results = response.data[key];
                break;
              }
            }
          }
        }
      }
      showSearchResults(label, results, idField, nameField, term, searchFnName);
    } catch (error) {
      renderSearchFeedback(error?.message || "Search failed", "danger");
    }
  }

  function attachSearchHandler(selector, getTerm, searchFnName, label, idField, nameField) {
    const button = document.querySelector(selector);
    button?.addEventListener("click", async (event) => {
      event.preventDefault();
      hideToast();
      let initialTerm = getTerm?.();
      await performLookupSearch({ term: initialTerm || "", label, searchFnName, idField, nameField });
    });
  }

  async function loadDocumentaryDataByApplicationId(applicationId) {
    const BillAccountService = global.BillAccountService;
    
    // Check which method is available - getBillApplication or getAccountApplication
    const getDataMethod = BillAccountService?.getBillApplication || BillAccountService?.getAccountApplication;
    
    if (!getDataMethod) {
      console.warn("[BillInwardOutwardDocApp] BillAccountService methods not available");
      setToast("Service method not available", "danger");
      return;
    }

    setToast("Loading documentary data...", "info");

    try {
      const payload = {
        ApplicationID: applicationId || "",
        OperatorID: getOperatorId?.() || "",
        Direction: 0,
        OurBranchID: "0101",
        BankID: "00"
      };

      console.log("[BillInwardOutwardDocApp] Loading documentary data with payload:", payload);
      const response = await getDataMethod.call(BillAccountService, payload);

      console.log("[BillInwardOutwardDocApp] API Response:", response);

      if (response?.success && response?.data) {
        // Get the data from Details01 array or directly from response.data
        const docData = (Array.isArray(response.data?.Details01) && response.data.Details01[0]) ||
                        (Array.isArray(response.data) && response.data[0]) ||
                        response.data;

        if (!docData || Object.keys(docData).length === 0) {
          setToast("No data found for this Application ID", "warning");
          return;
        }

        console.log("[BillInwardOutwardDocApp] Documentary data loaded:", docData);

        // Header Section Fields
        if (docData.BranchID) setFieldValue("HeaderBranchID", docData.BranchID);
        if (docData.BranchName) setFieldValue("HeaderBranchName", docData.BranchName);
        if (docData.ApplicationID) setFieldValue("HeaderApplicationID", docData.ApplicationID);
        if (docData.ClientID) setFieldValue("HeaderClientID", docData.ClientID);
        if (docData.ClientName) setFieldValue("HeaderClientName", docData.ClientName);
        if (docData.AccountID) setFieldValue("HeaderAccountID", docData.AccountID);
        if (docData.AccountName) setFieldValue("HeaderAccountName", docData.AccountName);
        if (docData.ProductID) setFieldValue("HeaderAccountProductID", docData.ProductID);
        if (docData.ProductName) setFieldValue("HeaderAccountProductName", docData.ProductName);
        if (docData.BillNo) setFieldValue("BillNo", docData.BillNo);
        if (docData.BillReferenceNo) setFieldValue("BillReferenceNo", docData.BillReferenceNo);

        // Application Tab Fields
        if (docData.LCPOApplicationID) setFieldValue("LCPOApplicationID", docData.LCPOApplicationID);
        if (docData.BillTypeID) setFieldValue("BillTypeID", docData.BillTypeID);
        if (docData.ContractType) setFieldValue("ContractType", docData.ContractType);
        if (docData.CurrencyID) setFieldValue("CurrencyID", docData.CurrencyID);
        if (docData.CurrencyName) setFieldValue("CurrencyName", docData.CurrencyName);
        if (docData.ExchangeRate) setFieldValue("ExchangeRate", docData.ExchangeRate);
        if (docData.Amount) setFieldValue("Amount", docData.Amount);
        if (docData.LocalAmount) setFieldValue("LocalAmount", docData.LocalAmount);
        if (docData.BillDate) setFieldValue("BillDate", docData.BillDate);
        if (docData.ExpiryDueDate) setFieldValue("ExpiryDueDate", docData.ExpiryDueDate);
        if (docData.InterestRate) setFieldValue("InterestRate", docData.InterestRate);
        if (docData.GracePeriod) setFieldValue("GracePeriod", docData.GracePeriod);
        if (docData.NumberOfDays) setFieldValue("NumberOfDays", docData.NumberOfDays);
        if (docData.DebitBranchID) setFieldValue("DebitBranchID", docData.DebitBranchID);
        if (docData.DebitBranchName) setFieldValue("DebitBranchName", docData.DebitBranchName);
        if (docData.CreditDebitAccountID) setFieldValue("CreditDebitAccountID", docData.CreditDebitAccountID);
        if (docData.CreditDebitAccountName) setFieldValue("CreditDebitAccountName", docData.CreditDebitAccountName);

        // Marginable Section
        if (docData.Marginable !== undefined) {
          const marginableCheckbox = form?.querySelector('[name="Marginable"]');
          if (marginableCheckbox) marginableCheckbox.checked = Boolean(docData.Marginable);
        }
        if (docData.MarginType) setFieldValue("MarginType", docData.MarginType);
        if (docData.MarginAccountID) setFieldValue("MarginAccountID", docData.MarginAccountID);
        if (docData.MarginAmount) setFieldValue("MarginAmount", docData.MarginAmount);
        if (docData.AccountMarginAmount) setFieldValue("AccountMarginAmount", docData.AccountMarginAmount);
        if (docData.MarginCurrency) setFieldValue("MarginCurrency", docData.MarginCurrency);

        // Behind The Scene Section
        if (docData.ApplicationStatus) setFieldValue("ApplicationStatus", docData.ApplicationStatus);
        if (docData.OutstandingContractAmount) setFieldValue("OutstandingContractAmount", docData.OutstandingContractAmount);
        if (docData.RejectedBy) setFieldValue("RejectedBy", docData.RejectedBy);
        if (docData.RejectedOn) setFieldValue("RejectedOn", docData.RejectedOn);
        if (docData.RejectReason) setFieldValue("RejectReason", docData.RejectReason);
        if (docData.ApprovedBy) setFieldValue("ApprovedBy", docData.ApprovedBy);
        if (docData.ApprovedOn) setFieldValue("ApprovedOn", docData.ApprovedOn);
        if (docData.CreatedBy) setFieldValue("CreatedBy", docData.CreatedBy);
        if (docData.CreatedOn) setFieldValue("CreatedOn", docData.CreatedOn);
        if (docData.ModifiedBy) setFieldValue("ModifiedBy", docData.ModifiedBy);
        if (docData.ModifiedOn) setFieldValue("ModifiedOn", docData.ModifiedOn);
        if (docData.CancelledBy) setFieldValue("CancelledBy", docData.CancelledBy);
        if (docData.CancellationDate) setFieldValue("CancellationDate", docData.CancellationDate);
        if (docData.CancelReason) setFieldValue("CancelReason", docData.CancelReason);

        setToast("Documentary data loaded successfully", "success");
      } else {
        const errorMsg = response?.message || "No documentary record found for this Application ID";
        console.warn("[BillInwardOutwardDocApp] Failed to load documentary data:", errorMsg);
        setToast(errorMsg, "warning");
      }
    } catch (error) {
      console.error("[BillInwardOutwardDocApp] Error loading documentary data:", error);
      setToast("Error loading documentary data: " + (error?.message || "Unknown error"), "danger");
    }
  }

  function getOperatorId() {
    try {
      const session = global.AuthService?.getSession?.();
      const rawSession = session || JSON.parse(localStorage.getItem('nimble_auth_session') || '{}');

      const opId = rawSession?.operatorId ||
        rawSession?.operatorID ||
        rawSession?.OperatorId ||
        rawSession?.OperatorID ||
        rawSession?.UserID ||
        rawSession?.userId ||
        localStorage.getItem("OperatorID");

      return opId;
    } catch (err) {
      console.error("[BillInwardOutwardDocApp] Error resolving OperatorID:", err);
      return null;
    }
  }

  function setFieldValue(fieldName, value) {
    const el = form?.querySelector(`[name="${fieldName}"]`);
    if (!el) return;
    el.value = value ?? "";
  }


  // ============================================
  // INITIALIZATION
  // ============================================

  function init() {
    console.log("[BillInwardOutwardDocApp] Initializing handlers...");

    // Search Handlers - updated to use Header* field names
    attachSearchHandler("[data-branch-search]", () => form?.querySelector("[name=HeaderBranchID]")?.value, "searchBranches", "Branch", "HeaderBranchID", "HeaderBranchName");
    attachSearchHandler("[data-application-search]", () => form?.querySelector("[name=HeaderApplicationID]")?.value, "searchApplications", "Application", "HeaderApplicationID", "HeaderApplicationName");
    attachSearchHandler("[data-client-search]", () => form?.querySelector("[name=HeaderClientID]")?.value, "searchClients", "Client", "HeaderClientID", "HeaderClientName");
    attachSearchHandler("[data-product-search]", () => form?.querySelector("[name=HeaderAccountProductID]")?.value, "searchProducts", "Product", "HeaderAccountProductID", "HeaderAccountProductName");
    attachSearchHandler("[data-account-search]", () => form?.querySelector("[name=HeaderAccountID]")?.value, "searchAccounts", "Account", "HeaderAccountID", "HeaderAccountName");

    // Blur & Double-click Handlers for auto-resolution - updated to use Header* field names
    const attachIdFieldHandlers = (idFieldName, nameFieldName, resolveFn) => {
      const idInput = form?.querySelector(`[name="${idFieldName}"]`);
      if (!idInput) return;
      
      const triggerResolve = () => updateName(idFieldName, nameFieldName, resolveFn);
      
      idInput.addEventListener("blur", triggerResolve);
      idInput.addEventListener("dblclick", triggerResolve);
      idInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          triggerResolve();
        }
      });
    };

    attachIdFieldHandlers("HeaderBranchID", "HeaderBranchName", resolveBranchName);
    attachIdFieldHandlers("HeaderApplicationID", "HeaderApplicationName", resolveApplicationName);
    attachIdFieldHandlers("HeaderClientID", "HeaderClientName", resolveClientName);
    attachIdFieldHandlers("HeaderAccountProductID", "HeaderAccountProductName", resolveProductName);
    attachIdFieldHandlers("HeaderAccountID", "HeaderAccountName", resolveAccountName);

    // Manual ApplicationID entry should auto-load the documentary when the user tabs out
    const applicationIdInput = form?.querySelector('[name="HeaderApplicationID"]');
    if (applicationIdInput) {
      const triggerLoad = () => {
        const appId = (applicationIdInput.value || '').toString().trim();
        if (!appId) return;
        
        // Call the loadDocumentaryDataByApplicationId function to load full application data
        if (global.BillAccountService && dependenciesReady) {
          loadDocumentaryDataByApplicationId(appId);
        }
      };

      applicationIdInput.addEventListener('change', triggerLoad);
      applicationIdInput.addEventListener('blur', triggerLoad);
      applicationIdInput.addEventListener('dblclick', triggerLoad);
      applicationIdInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          triggerLoad();
        }
      });
    }

    // Auto-load name resolution for all ID fields on blur (tab out)
    // The blur handlers above are already wired, so when user enters an ID and tabs out,
    // the corresponding name field will be populated automatically
    if (global.BillDiscountingAutoLoadUtil && dependenciesReady) {
        // The existing blur handlers handle name resolution
        // This is already sufficient for these forms' current functionality
        console.log("[BillInwardOutwardDocApp] Auto-load utilities available for enhanced functionality");
    }

    // Existing sidebar toggle logic is in the HTML, but we could move it here if desired

    // Mode switcher with focus management
    document.querySelectorAll("[data-shell-mode]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const mode = (btn.dataset.shellMode || "").toLowerCase();
        setMode(mode);
        
        // UX: focus should start in ClientID when adding
        if (mode === "add") {
          setTimeout(() => {
            form?.querySelector('[name="HeaderClientID"]')?.focus();
          }, 50);
        }
      });
    });

    console.log("[BillInwardOutwardDocApp] Initialization complete");
  }

})(window);
