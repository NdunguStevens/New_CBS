/**
 * Branch Search Service
 * Reusable service for branch search functionality across modules
 */
(function(window) {
  'use strict';

  const BranchSearchService = {
    /**
     * Get branches from backend
     */
    async getBranches(bankId = '00') {
      if (!window.CoreApi) throw new Error('CoreApi is not loaded');
      
      const now = new Date();
      const pad2 = n => String(n).padStart(2, '0');
      const reqTime = `${pad2(now.getMonth() + 1)}/${pad2(now.getDate())}/${now.getFullYear()} ${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
      
      const envelope = {
        RequestID: 'dbo.pc_SearchSystemBranches',
        FormId: 'dbo.pc_SearchSystemBranches',
        RequestData: { BankID: bankId },
        RequestTime: reqTime,
        AppName: 'PROJECT_KAIRO',
        Checksum: ''
      };
      
      // Use environment variable for API base URL
      const env = window.Environment || {};
      let apiUrl = '/api/OldAPI';
      if (env.baseUrlCommon) {
        apiUrl = `${env.baseUrlCommon.replace(/\/+$/, '')}/api/OldAPI`;
      }
      
      return await window.CoreApi.post(apiUrl, envelope);
    },

    /**
     * Open branch search modal
     * @param {Function} onSelectCallback - Callback function(branchId, branchName)
     */
    async openSearchModal(onSelectCallback) {
      let modal = document.getElementById('branchSearchModal');
      
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'branchSearchModal';
        modal.className = 'modal fade';
        modal.tabIndex = -1;
        modal.innerHTML = `
          <div class="modal-dialog modal-xl">
            <div class="modal-content shadow-lg border-0">
              <div class="modal-header bg-primary text-white py-3">
                <h5 class="modal-title fw-bold"><i class="bi bi-search me-2"></i>Branch Search</h5>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body p-4">
                <div class="card border-0 bg-light mb-4">
                  <div class="card-body">
                    <div class="row g-3">
                      <div class="col-md-5">
                        <label class="form-label fw-semibold mb-2 d-block">Branch ID</label>
                        <div class="input-group">
                          <select class="form-select form-select-sm" id="branchIdOperator" style="max-width: 90px; border-right: 0;">
                            <option value="Like">Like</option>
                            <option value="=">Exactly</option>
                          </select>
                          <input type="text" class="form-control form-control-sm" id="branchIdFilter" placeholder="Enter branch ID...">
                        </div>
                      </div>
                      <div class="col-md-5">
                        <label class="form-label fw-semibold mb-2 d-block">Branch Name</label>
                        <div class="input-group">
                          <select class="form-select form-select-sm" id="branchNameOperator" style="max-width: 90px; border-right: 0;">
                            <option value="Like">Like</option>
                            <option value="=">Exactly</option>
                          </select>
                          <input type="text" class="form-control form-control-sm" id="branchNameFilter" placeholder="Enter branch name...">
                        </div>
                      </div>
                      <div class="col-md-2 d-flex align-items-end">
                        <button type="button" class="btn btn-primary w-100 shadow-sm" id="branchSearchBtnModal">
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
                    <table class="table table-hover table-striped mb-0" id="branchSearchTable">
                      <thead class="table-light" style="position: sticky; top: 0; z-index: 10; box-shadow: 0 2px 2px -1px rgba(0,0,0,0.1);">
                        <tr>
                          <th style="width: 60px;" class="text-center">#</th>
                          <th style="width: 30%;">Branch ID</th>
                          <th>Branch Name</th>
                        </tr>
                      </thead>
                      <tbody></tbody>
                    </table>
                  </div>
                </div>
                <div class="mt-3 p-2 bg-light rounded">
                  <small class="text-muted"><i class="bi bi-info-circle me-1"></i><em>Tip: Click a row to select the branch.</em></small>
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
        
        // Add search button event listener
        const searchBtn = modal.querySelector('#branchSearchBtnModal');
        searchBtn.addEventListener('click', async () => {
          await BranchSearchService._performSearch(modal, onSelectCallback);
        });
      }
      
      try {
        // Show modal and trigger initial search
        const bsModal = window.bootstrap?.Modal.getOrCreateInstance(modal, { backdrop: 'static' });
        bsModal?.show();
        
        // Trigger initial search after modal is shown
        setTimeout(() => {
          modal.querySelector('#branchSearchBtnModal')?.click();
        }, 100);
      } catch (error) {
        console.error('[Branch Search] Error opening modal:', error);
        alert(`Error opening branch search: ${error.message || error}`);
      }
    },

    /**
     * Internal method to perform search
     */
    async _performSearch(modal, onSelectCallback) {
      try {
        const response = await BranchSearchService.getBranches('00');
        console.log('[Branch Search] Response:', response);
        let branches = response?.data || response?.Details || [];
        
        // Apply filters
        const branchIdFilter = modal.querySelector('#branchIdFilter').value.toLowerCase();
        const branchNameFilter = modal.querySelector('#branchNameFilter').value.toLowerCase();
        const branchIdOp = modal.querySelector('#branchIdOperator').value;
        const branchNameOp = modal.querySelector('#branchNameOperator').value;
        
        if (branchIdFilter) {
          branches = branches.filter(b => {
            const id = (b.BranchID || b.OurBranchID || b.branchId || '').toString().toLowerCase();
            return branchIdOp === 'Like' ? id.includes(branchIdFilter) : id === branchIdFilter;
          });
        }
        if (branchNameFilter) {
          branches = branches.filter(b => {
            const name = (b.BranchName || b.Name || b.branchName || '').toLowerCase();
            return branchNameOp === 'Like' ? name.includes(branchNameFilter) : name === branchNameFilter;
          });
        }
        
        const tbody = modal.querySelector('#branchSearchTable tbody');
        tbody.innerHTML = '';
        
        if (!Array.isArray(branches) || !branches.length) {
          tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-4"><i class="bi bi-inbox me-2"></i>No results found</td></tr>';
          return;
        }
        
        branches.forEach((branch, index) => {
          const branchId = branch.BranchID || branch.OurBranchID || branch.branchId || '';
          const branchName = branch.BranchName || branch.Name || branch.branchName || '';
          const tr = document.createElement('tr');
          tr.style.cursor = 'pointer';
          tr.innerHTML = `<td class="text-center fw-semibold">${index + 1}</td><td>${branchId}</td><td>${branchName}</td>`;
          tr.addEventListener('click', () => {
            if (onSelectCallback) {
              onSelectCallback(branchId, branchName);
            }
            const bsModal = window.bootstrap?.Modal.getOrCreateInstance(modal);
            bsModal?.hide();
          });
          tbody.appendChild(tr);
        });
      } catch (error) {
        const tbody = modal.querySelector('#branchSearchTable tbody');
        tbody.innerHTML = `<tr><td colspan="3" class="text-center text-danger py-4"><i class="bi bi-exclamation-triangle me-2"></i>Error: ${error.message || error}</td></tr>`;
      }
    }
  };

  // Expose to window
  window.BranchSearchService = BranchSearchService;

})(window);
