(function (global) {
    if (global.__billContractMaintenanceLoaded) {
        return;
    }
    global.__billContractMaintenanceLoaded = true;

    // ============================================
    // DOM ELEMENTS & STATE
    // ============================================

    const form = document.getElementById("bill-contract-form");
    const toastEl = document.getElementById("billContractToast");

    const supportedPages = ["bill-contract-maintenance"];
    const activePage = document.body?.dataset?.page;
    if (!supportedPages.includes(activePage)) {
        return;
    }

    let dependenciesReady = false;

    // Load dependencies using ServiceLoader
    (async () => {
        const { ServiceLoader } = global;
        if (!ServiceLoader) {
            console.error("[BillContractMaintenance] ServiceLoader not found!");
            return;
        }

        try {
            await ServiceLoader.loadCore();
            await ServiceLoader.loadAuthService();
            await ServiceLoader.loadBillAccountService();
            await ServiceLoader.loadLookupService();

            dependenciesReady = true;
            console.log("[BillContractMaintenance] Dependencies loaded");

            init();
        } catch (error) {
            console.error("[BillContractMaintenance] Failed to load dependencies:", error);
        }
    })();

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

    // ============================================
    // SEARCH FUNCTIONS (from bill-account-application.js)
    // ============================================

    function renderSearchFeedback(message, variant = "info") {
        setToast(message, variant);
    }

    function showSearchResults(label, results, idField, nameField, searchTerm, searchFnName) {
        console.log(`[BillContractMaintenance] showSearchResults: label="${label}", results.length=${results?.length}`);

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

        // Wire selection buttons
        modalEl.querySelectorAll('.select-result').forEach((btn, idx) => {
            btn.addEventListener('click', () => {
                const result = results[idx];
                console.log("[BillContractMaintenance] Search result selected:", result);
                modal.hide();

                // Populate form fields based on idField
                if (result[idField]) {
                    const idValue = result[idField] || '';
                    let nameValue = '';

                    // Determine name field value based on entity type
                    if (idField === 'BranchID') {
                        nameValue = result.BranchName || result.OurBranchName || '';
                    } else if (idField === 'ClientID') {
                        nameValue = result.ClientName || result.Name || '';
                    } else if (idField === 'ProductID') {
                        nameValue = result.ProductName || result.Name || '';
                    } else if (idField === 'AccountID' || idField.includes('Account')) {
                        nameValue = result.AccountName || result.Name || '';
                    } else if (idField === 'CurrencyID') {
                        nameValue = result.CurrencyName || result.Name || '';
                    } else if (idField === 'ApplicationID') {
                        nameValue = result.ClientName || '';
                    } else {
                        nameValue = result.Name || result.Description || '';
                    }

                    // Populate ID field
                    const idInput = form?.querySelector(`[name="${idField}"]`);
                    if (idInput) idInput.value = idValue;

                    // Populate name field if exists
                    if (nameField && nameValue) {
                        const nameInput = form?.querySelector(`[name="${nameField}"]`);
                        if (nameInput) nameInput.value = nameValue;
                    }

                    renderSearchFeedback(`${label} selected: ${idValue}`, "success");
                }

                setTimeout(() => modalEl.remove(), 500);
            });
        });

        // Wire pagination buttons
        const prevBtn = modalEl.querySelector(`#btn-prev-${modalId}`);
        const nextBtn = modalEl.querySelector(`#btn-next-${modalId}`);

        prevBtn?.addEventListener('click', () => {
            modal.hide();
            setTimeout(() => modalEl.remove(), 500);
            performLookupSearch({ term: searchTerm, label, searchFnName, idField, nameField, prevOrNext: 2 });
        });

        nextBtn?.addEventListener('click', () => {
            modal.hide();
            setTimeout(() => modalEl.remove(), 500);
            performLookupSearch({ term: searchTerm, label, searchFnName, idField, nameField, prevOrNext: 1 });
        });

        modal.show();
        renderSearchFeedback(`Found ${results.length} ${label} result(s).`, "success");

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

        console.log(`[BillContractMaintenance] performLookupSearch: ${label}, term="${searchTerm}", prevOrNext=${prevOrNext}`);

        const BillAccountService = global.BillAccountService;
        const LookupService = global.LookupService;

        const serviceFunc = searchFnName && BillAccountService && typeof BillAccountService[searchFnName] === "function"
            ? BillAccountService[searchFnName].bind(BillAccountService)
            : searchFnName && LookupService && typeof LookupService[searchFnName] === "function"
                ? LookupService[searchFnName].bind(LookupService)
                : null;

        if (!serviceFunc) {
            console.error(`[BillContractMaintenance] Service function not found: ${searchFnName}`);
            renderSearchFeedback(`${label} service is not available.`, "danger");
            return;
        }

        const displayMessage = cleaned ? `Searching ${label}...` : `Retrieving all ${label}...`;
        renderSearchFeedback(displayMessage, "info");

        try {
            console.log(`[BillContractMaintenance] Calling ${searchFnName}("${searchTerm}", ${prevOrNext})`);
            const response = await serviceFunc(searchTerm, prevOrNext);
            console.log(`[BillContractMaintenance] ${label} search response:`, response);

            let results = [];

            if (response?.success) {
                if (Array.isArray(response.data)) {
                    results = response.data;
                } else if (typeof response.data === 'object' && response.data !== null) {
                    if (Array.isArray(response.data.Details01)) results = response.data.Details01;
                    else if (Array.isArray(response.data.Details)) results = response.data.Details;
                    else if (Array.isArray(response.data.TableResults)) results = response.data.TableResults;
                    else if (Array.isArray(response.data.Result)) results = response.data.Result;
                    else if (Array.isArray(response.data.Results)) results = response.data.Results;
                    else {
                        for (const key of Object.keys(response.data)) {
                            if (Array.isArray(response.data[key]) && response.data[key].length > 0) {
                                results = response.data[key];
                                break;
                            }
                        }
                    }
                }
            }

            console.log(`[BillContractMaintenance] ${label} final results count:`, results.length);
            showSearchResults(label, results, idField, nameField, term, searchFnName);

        } catch (error) {
            console.error(`[BillContractMaintenance] ${label} search failed:`, error);
            renderSearchFeedback(error?.message || "Search failed", "danger");
        }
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

            let initialTerm = getTerm?.();
            await performLookupSearch({ term: initialTerm || "", label, searchFnName, idField, nameField });
        });
    }

    // ============================================
    // INITIALIZATION
    // ============================================

    function init() {
        console.log("[BillContractMaintenance] Initializing...");

        // Attach search handlers for all lookup buttons
        attachSearchHandler("[data-branch-search]", () => form?.querySelector("[name=BranchID]")?.value, "searchBranches", "Branch", "BranchID", "BranchName");
        attachSearchHandler("[data-application-search]", () => form?.querySelector("[name=ApplicationID]")?.value, "searchApplications", "Application", "ApplicationID", "");
        attachSearchHandler("[data-account-search]", () => form?.querySelector("[name=AccountID]")?.value, "searchAccounts", "Account", "AccountID", "AccountName");
        attachSearchHandler("[data-client-search]", () => form?.querySelector("[name=ClientID]")?.value, "searchClients", "Client", "ClientID", "ClientName");
        attachSearchHandler("[data-product-search]", () => form?.querySelector("[name=ProductID]")?.value, "searchProducts", "Product", "ProductID", "ProductName");
        attachSearchHandler("[data-currency-search]", () => form?.querySelector("[name=CurrencyID]")?.value, "searchCurrencies", "Currency", "CurrencyID", "CurrencyName");
        attachSearchHandler("[data-debit-account-search]", () => form?.querySelector("[name=DebitAccount]")?.value, "searchAccounts", "Debit Account", "AccountID", "AccountName");
        attachSearchHandler("[data-loan-account-search]", () => form?.querySelector("[name=LoanAccountID]")?.value, "searchAccounts", "Loan Account", "AccountID", "AccountName");
        attachSearchHandler("[data-margin-account-search]", () => form?.querySelector("[name=MarginAccount]")?.value, "searchAccounts", "Margin Account", "AccountID", "AccountName");
        attachSearchHandler("[data-margin-currency-search]", () => form?.querySelector("[name=MarginCurrency]")?.value, "searchCurrencies", "Margin Currency", "CurrencyID", "CurrencyName");

        console.log("[BillContractMaintenance] Initialization complete");
    }

})(window);
