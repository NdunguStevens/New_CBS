(function (global) {
  if (global.__BillInwardOutwardDocAppLoaded_v2) {
    return;
  }
  global.__BillInwardOutwardDocAppLoaded_v2 = true;

  // ============================================
  // DOM ELEMENTS & STATE
  // ============================================

  const form = document.getElementById("bill-inout-form");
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

  // ============================================
  // INITIALIZATION
  // ============================================

  function init() {
    console.log("[BillInwardOutwardDocApp] Initializing handlers...");

    // Search Handlers
    attachSearchHandler("[data-branch-search]", () => form?.querySelector("[name=BranchID]")?.value, "searchBranches", "Branch", "BranchID", "BranchName");
    attachSearchHandler("[data-application-search]", () => form?.querySelector("[name=ApplicationID]")?.value, "searchApplications", "Application", "ApplicationID", "ClientName");
    attachSearchHandler("[data-client-search]", () => form?.querySelector("[name=ClientID]")?.value, "searchClients", "Client", "ClientID", "ClientName");
    attachSearchHandler("[data-product-search]", () => form?.querySelector("[name=ProductID]")?.value, "searchProducts", "Product", "ProductID", "ProductName");
    attachSearchHandler("[data-account-search]", () => form?.querySelector("[name=AccountID]")?.value, "searchAccounts", "Account", "AccountID", "AccountName");

    // Existing sidebar toggle logic is in the HTML, but we could move it here if desired

    // Mode switcher
    document.querySelectorAll("[data-biod-mode]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        setMode(btn.dataset.biodMode);
      });
    });

    console.log("[BillInwardOutwardDocApp] Initialization complete");
  }

})(window);
