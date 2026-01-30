/**
 * GL Account Search Service
 * Reusable service for GL Account search functionality across modules
 */
(function(window) {
  'use strict';

  const GLAccountSearchService = {
    /**
     * Get account tag filter configuration
     * Maps account tags to their search parameters
     */
    _getAccountTagFilter(accountTag) {
      const bankId = '00';
      
      // Map account tags to their specific GL category filters
      const filterMap = {
        'LC Contigent Liability Account': {
          tableID: 'GLActiveID',
          advFilterString: `BankID='${bankId}', GLCategoryID<>'Main' AND GLCategoryID='CONT'`,
          moduleID: 8155
        },
        'Control Account': {
          tableID: 'GLActiveID',
          advFilterString: `BankID='${bankId}' AND GLCategoryID<>'Main' AND GLCategoryID='CONT'`,
          moduleID: 8155
        },
        // Add more mappings as needed
        'default': {
          tableID: 'GLActiveID',
          advFilterString: `BankID='${bankId}'`,
          moduleID: 8155
        }
      };

      return filterMap[accountTag] || filterMap['default'];
    },

    /**
     * Search for GL Accounts
     */
    async searchGLAccounts(filters = {}) {
      if (!window.ServiceLoader?.loadProductLgLcService) {
        throw new Error('ServiceLoader is not available');
      }

      await window.ServiceLoader.loadProductLgLcService();
      
      if (!window.ProductLgLcService?.getSearchResult) {
        throw new Error('ProductLgLcService.getSearchResult is not available');
      }

      const session = window.AuthService?.getSession?.() || null;
      const branchId = session?.branchID || session?.BranchID || window.Environment?.BranchID || window.Environment?.branchID || "1201";
      const operatorId = session?.operatorID || session?.OperatorID || window.Environment?.OperatorID || "JOY_WANJA";

      // Get filter configuration based on account tag
      const tagFilter = GLAccountSearchService._getAccountTagFilter(filters.accountTag);

      // Build WHERE clause from search filters
      let whereConditions = [];
      if (filters.accountId && filters.accountId.trim()) {
        const accountIdOp = filters.accountIdOperator || 'Like';
        const accountIdValue = filters.accountId.trim().replace(/'/g, "''");
        if (accountIdOp === 'Like') {
          whereConditions.push(`GLAccountID like '%${accountIdValue}%'`);
        } else {
          whereConditions.push(`GLAccountID='${accountIdValue}'`);
        }
      }
      if (filters.accountName && filters.accountName.trim()) {
        const nameOp = filters.accountNameOperator || 'Like';
        const nameValue = filters.accountName.trim().replace(/'/g, "''");
        if (nameOp === 'Like') {
          whereConditions.push(`GLName like '%${nameValue}%'`);
        } else {
          whereConditions.push(`GLName='${nameValue}'`);
        }
      }

      const whereStmt = whereConditions.length > 0 ? whereConditions.join(' AND ') : "";

      const requestData = {
        TableID: tagFilter.tableID,
        AdvFilterString: tagFilter.advFilterString,
        WhereStmt: whereStmt,
        PrevOrNext: 0,
        RefID: null,
        OperatorID: operatorId,
        ModuleID: tagFilter.moduleID,
        OurBranchID: branchId,
        SearchKey: null,
        LanguageID: "en"
      };

      console.log("[GLAccountSearch] Search request:", requestData);
      return await window.ProductLgLcService.getSearchResult(requestData);
    },

    /**
     * Open GL Account search modal
     * @param {Function} onSelectCallback - Callback function(accountId, accountName)
     * @param {Object} options - Options like accountTag for filtering
     */
    async openSearchModal(onSelectCallback, options = {}) {
      let modal = document.getElementById('glAccountSearchModal');
      
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'glAccountSearchModal';
        modal.className = 'modal fade';
        modal.tabIndex = -1;
        modal.innerHTML = `
          <div class="modal-dialog modal-xl">
            <div class="modal-content shadow-lg border-0">
              <div class="modal-header bg-primary text-white py-3">
                <h5 class="modal-title fw-bold"><i class="bi bi-search me-2"></i>GL Account Search</h5>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body p-4">
                <div class="card border-0 bg-light mb-4">
                  <div class="card-body">
                    <div class="row g-3">
                      <div class="col-md-5">
                        <label class="form-label fw-semibold mb-2 d-block">Account ID</label>
                        <div class="input-group">
                          <select class="form-select form-select-sm" id="glAccountIdOperator" style="max-width: 90px; border-right: 0;">
                            <option value="Like">Like</option>
                            <option value="=">Exactly</option>
                          </select>
                          <input type="text" class="form-control form-control-sm" id="glAccountIdFilter" placeholder="Enter account ID...">
                        </div>
                      </div>
                      <div class="col-md-5">
                        <label class="form-label fw-semibold mb-2 d-block">Account Name</label>
                        <div class="input-group">
                          <select class="form-select form-select-sm" id="glAccountNameOperator" style="max-width: 90px; border-right: 0;">
                            <option value="Like">Like</option>
                            <option value="=">Exactly</option>
                          </select>
                          <input type="text" class="form-control form-control-sm" id="glAccountNameFilter" placeholder="Enter account name...">
                        </div>
                      </div>
                      <div class="col-md-2 d-flex align-items-end">
                        <button type="button" class="btn btn-primary w-100 shadow-sm" id="glAccountSearchBtnModal">
                          <i class="bi bi-search me-1"></i> Search
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="bg-primary bg-gradient text-white px-3 py-2 rounded-top d-flex align-items-center">
                  <i class="bi bi-table me-2"></i>
                  <strong>Search Results</strong>
                </div>
                <div class="border border-top-0 rounded-bottom">
                  <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                    <table class="table table-hover table-striped mb-0" id="glAccountSearchTable">
                      <thead class="table-light" style="position: sticky; top: 0; z-index: 10; box-shadow: 0 2px 2px -1px rgba(0,0,0,0.1);">
                        <tr>
                          <th style="width: 60px;" class="text-center">#</th>
                          <th style="width: 35%;">Account ID</th>
                          <th>Account Name</th>
                        </tr>
                      </thead>
                      <tbody></tbody>
                    </table>
                  </div>
                </div>
                <div class="mt-3 p-2 bg-light rounded">
                  <small class="text-muted"><i class="bi bi-info-circle me-1"></i><em>Tip: Click a row to select the account.</em></small>
                </div>
              </div>
              <div class="modal-footer bg-light">
                <button type="button" class="btn btn-secondary px-4" data-bs-dismiss="modal">
                  <i class="bi bi-x-circle me-1"></i> Close
                </button>
              </div>
            </div>
          </div>`;
        document.body.appendChild(modal);
        
        // Store account tag in modal for filtering
        modal.dataset.accountTag = options.accountTag || '';

        // Add search button event listener
        const searchBtn = modal.querySelector('#glAccountSearchBtnModal');
        searchBtn.addEventListener('click', async () => {
          await GLAccountSearchService._performSearch(modal, onSelectCallback);
        });

        // Add enter key support for search inputs
        const accountIdInput = modal.querySelector('#glAccountIdFilter');
        const accountNameInput = modal.querySelector('#glAccountNameFilter');
        [accountIdInput, accountNameInput].forEach(input => {
          input?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
              searchBtn?.click();
            }
          });
        });
      } else {
        // Update account tag if modal already exists
        modal.dataset.accountTag = options.accountTag || '';
      }
      
      try {
        // Show modal and trigger initial search
        const bsModal = window.bootstrap?.Modal.getOrCreateInstance(modal, { backdrop: 'static' });
        bsModal?.show();
        
        // Trigger initial search after modal is shown
        setTimeout(() => {
          modal.querySelector('#glAccountSearchBtnModal')?.click();
        }, 100);
      } catch (error) {
        console.error('[GL Account Search] Error opening modal:', error);
        alert(`Error opening GL account search: ${error.message || error}`);
      }
    },

    /**
     * Internal method to perform search
     */
    async _performSearch(modal, onSelectCallback) {
      const tbody = modal.querySelector('#glAccountSearchTable tbody');
      tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-4"><i class="bi bi-hourglass-split me-2"></i>Searching...</td></tr>';

      try {
        const accountIdFilter = modal.querySelector('#glAccountIdFilter').value;
        const accountNameFilter = modal.querySelector('#glAccountNameFilter').value;
        const accountIdOp = modal.querySelector('#glAccountIdOperator').value;
        const accountNameOp = modal.querySelector('#glAccountNameOperator').value;
        const accountTag = modal.dataset.accountTag || '';

        const response = await GLAccountSearchService.searchGLAccounts({
          accountId: accountIdFilter,
          accountName: accountNameFilter,
          accountIdOperator: accountIdOp,
          accountNameOperator: accountNameOp,
          accountTag: accountTag
        });

        console.log('[GL Account Search] Response:', response);
        
        if (!response?.success) {
          tbody.innerHTML = `<tr><td colspan="3" class="text-center text-warning py-4"><i class="bi bi-exclamation-triangle me-2"></i>${response?.message || 'No results found'}</td></tr>`;
          return;
        }

        const payload = response?.data || {};
        let accounts = [];

        if (Array.isArray(payload.SearchResults)) {
          accounts = payload.SearchResults;
        } else if (Array.isArray(payload.Details)) {
          accounts = payload.Details;
        } else if (Array.isArray(payload)) {
          accounts = payload;
        }
        
        if (!accounts.length) {
          tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-4"><i class="bi bi-inbox me-2"></i>No results found</td></tr>';
          return;
        }
        
        tbody.innerHTML = '';
        accounts.forEach((account, index) => {
          const accountId = account.GLAccountID || account.AccountID || account.RecGLAccountID || '';
          const accountName = account.GLName || account.AccountName || account.ShortName || account.Description || '';
          const tr = document.createElement('tr');
          tr.style.cursor = 'pointer';
          tr.innerHTML = `<td class="text-center fw-semibold">${index + 1}</td><td>${accountId}</td><td>${accountName}</td>`;
          tr.addEventListener('click', () => {
            if (onSelectCallback) {
              onSelectCallback(accountId, accountName);
            }
            const bsModal = window.bootstrap?.Modal.getOrCreateInstance(modal);
            bsModal?.hide();
          });
          tbody.appendChild(tr);
        });
      } catch (error) {
        console.error('[GL Account Search] Error:', error);
        tbody.innerHTML = `<tr><td colspan="3" class="text-center text-danger py-4"><i class="bi bi-exclamation-triangle me-2"></i>Error: ${error.message || error}</td></tr>`;
      }
    }
  };

  // Expose to window
  window.GLAccountSearchService = GLAccountSearchService;
  console.log('✅ GLAccountSearchService loaded');

})(window);
