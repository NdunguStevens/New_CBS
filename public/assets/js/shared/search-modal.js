(function (global) {
  class SearchModal {
    constructor(options = {}) {
      this.prefix = options.prefix || 'search';
      this.moduleID = options.moduleID || '';
      this.getOperatorId = options.getOperatorId || (() => 'web_portal');
      this.getOurBranchId = options.getOurBranchId || (() => '');
      this.onError = options.onError || ((msg) => console.error(msg));
      this.modalEl = null;
      this.currentConfig = null;
      this.filteredResults = [];
      this.selectedIndex = -1;
      this.modalReady = this.createModal(); // Store the promise
    }

    async createModal() {
      const existing = document.getElementById(`${this.prefix}-search-modal`);
      if (existing) {
        this.modalEl = existing;
        console.log(`[SearchModal] Found existing modal: ${this.prefix}-search-modal`);
        return;
      }

      console.log(`[SearchModal] Creating new modal with prefix: ${this.prefix}`);

      try {
        // Use inline template directly - more reliable than fetch in iframe contexts
        const html = this.getInlineTemplate().replace(/{{prefix}}/g, this.prefix);

        document.body.insertAdjacentHTML('beforeend', html);
        this.modalEl = document.getElementById(`${this.prefix}-search-modal`);

        if (!this.modalEl) {
          console.error(`[SearchModal] Modal element not found after insertion: ${this.prefix}-search-modal`);
          console.error(`[SearchModal] document.body innerHTML length: ${document.body.innerHTML.length}`);
          return;
        }

        const closeBtn = document.getElementById(`${this.prefix}-close`);
        const cancelBtn = document.getElementById(`${this.prefix}-cancel`);
        const okBtn = document.getElementById(`${this.prefix}-ok`);
        const searchBtn = document.getElementById(`${this.prefix}-search-btn`);
        const clearBtn = document.getElementById(`${this.prefix}-clear-btn`);
        const prevBtn = document.getElementById(`${this.prefix}-prev`);
        const nextBtn = document.getElementById(`${this.prefix}-next`);
        

        console.log(`[SearchModal] Wiring buttons - close: ${!!closeBtn}, ok: ${!!okBtn}, search: ${!!searchBtn}`);

        if (closeBtn) closeBtn.addEventListener('click', () => this.close());
        if (cancelBtn) cancelBtn.addEventListener('click', () => this.close());
        if (okBtn) okBtn.addEventListener('click', () => this.confirmSelection());
        if (searchBtn) searchBtn.addEventListener('click', () => this.executeSearch());

        this.modalEl.addEventListener('click', (e) => {
          if (e.target === this.modalEl) this.close();
        });

        console.log(`[SearchModal] Modal created successfully with prefix: ${this.prefix}`);
      } catch (error) {
        console.error('[SearchModal] Failed to create modal:', error);
      }
    }

    getInlineTemplate() {
      return `<div id="{{prefix}}-search-modal" class="modal-overlay" style="display:none;">
  <div class="modal-dialog modal-lg">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title" id="{{prefix}}-title">
          <i class="bi bi-search"></i>
          Limit New Client
        </h2>
        <button type="button" class="modal-close" id="{{prefix}}-close">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>
      <div class="modal-body">
        <!-- Search Filters -->
        <div class="search-filters-vertical">
          <div class="search-criteria-section">
            <h3 class="section-subtitle">
              <i class="bi bi-funnel"></i>
              <span>Search criteria</span>
            </h3>
            <div id="{{prefix}}-criteria"></div>
            <div class="search-actions-vertical">
              <button type="button" class="btn-search-primary" id="{{prefix}}-search-btn">
                <i class="bi bi-search"></i>
                <span>Search</span>
              </button>
              <button type="button" class="btn-clear-secondary" id="{{prefix}}-clear-btn">
                <i class="bi bi-arrow-counterclockwise"></i>
                <span>Clear</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Search Results -->
        <div class="search-results">
          <h3 class="results-section-title">
            <i class="bi bi-list-ul"></i>
            <span>Search results</span>
            <span class="results-count" id="{{prefix}}-results-count"></span>
          </h3>
          <div id="{{prefix}}-loading" class="no-results" style="display:none;">Searching...</div>
          <div id="{{prefix}}-empty" class="no-results" style="display:none;">No results found</div>
          <div id="{{prefix}}-results" style="display:none;"></div>
        </div>
      </div>
      <div class="modal-footer">
        <div class="navigation-arrows">
          <button type="button" class="btn-nav-arrow" id="{{prefix}}-prev" title="Previous">
            <i class="bi bi-arrow-left"></i>
          </button>
          <button type="button" class="btn-nav-arrow" id="{{prefix}}-next" title="Next">
            <i class="bi bi-arrow-right"></i>
          </button>
        </div>
        <button type="button" class="btn-modal-primary" id="{{prefix}}-ok" disabled>
          <i class="bi bi-check-circle"></i>
          <span>OK</span>
        </button>
        <button type="button" class="btn-modal-cancel" id="{{prefix}}-cancel">
          <i class="bi bi-x-circle"></i>
          <span>Cancel</span>
        </button>
      </div>
    </div>
  </div>
</div>

<style>
/* Modal Overlay */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-dialog {
  max-width: 800px;
  width: 90%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.modal-lg {
  max-width: 900px;
}

.modal-content {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  max-height: 90vh;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 2px solid #E1E8ED;
  background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
  border-radius: 8px 8px 0 0;
}

.modal-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #FFFFFF;
}

.modal-title i {
  font-size: 20px;
}

.modal-close {
  background: transparent;
  border: none;
  color: #FFFFFF;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.modal-close:hover {
  opacity: 0.8;
  transform: scale(1.1);
}

.modal-body {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.search-filters-vertical {
  background: linear-gradient(135deg, #FAFBFC 0%, #F8F9FA 100%);
  border: 1px solid #E1E8ED;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.search-criteria-section {
  max-width: 650px;
  margin: 0 auto;
}

.section-subtitle {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 700;
  color: #2C3E50;
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 3px solid #4A90E2;
  letter-spacing: 0.3px;
}

.section-subtitle i {
  color: #4A90E2;
  font-size: 16px;
}

.form-group-vertical {
  margin-bottom: 16px;
  padding: 12px;
  background: #FFFFFF;
  border-radius: 6px;
  border: 1px solid #E8ECEF;
  transition: all 0.2s ease;
}

.form-group-vertical:hover {
  border-color: #D1D8E0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
}

.form-group-vertical:focus-within {
  border-color: #4A90E2;
  box-shadow: 0 2px 8px rgba(74, 144, 226, 0.15);
}

.label-vertical {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  color: #2C3E50;
  margin-bottom: 8px;
  letter-spacing: 0.3px;
}

.label-vertical i {
  color: #4A90E2;
  font-size: 14px;
}

.input-with-operator {
  display: flex;
  gap: 8px;
  align-items: stretch;
}

.operator-select {
  flex: 0 0 100px;
  padding: 6px 8px;
  border: 2px solid #BDC3C7;
  border-radius: 6px;
  background: #FFFFFF;
  font-size: 11px;
  color: #2C3E50;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.operator-select:hover {
  border-color: #4A90E2;
  background: #F8F9FA;
}

.operator-select:focus {
  outline: none;
  border-color: #4A90E2;
  box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.15);
}

.search-input {
  flex: 1;
  padding: 6px 10px;
  border: 2px solid #BDC3C7;
  border-radius: 6px;
  font-size: 11px;
  color: #2C3E50;
  transition: all 0.2s ease;
}

.search-input:hover {
  border-color: #4A90E2;
  background: #F8F9FA;
}

.search-input:focus {
  outline: none;
  border-color: #4A90E2;
  background: #FFFFFF;
  box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.15);
}

.search-input::placeholder {
  color: #95A5A6;
  font-style: italic;
}

.search-actions-vertical {
  display: flex;
  gap: 12px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 2px solid #E1E8ED;
}

.btn-search-primary {
  flex: 1;
  padding: 10px 20px;
  background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
  border: none;
  border-radius: 6px;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
  box-shadow: 0 4px 6px rgba(74, 144, 226, 0.3);
}

.btn-search-primary:hover {
  background: linear-gradient(135deg, #357ABD 0%, #2C5F9A 100%);
  box-shadow: 0 6px 8px rgba(74, 144, 226, 0.4);
  transform: translateY(-1px);
}

.btn-search-primary:active {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(74, 144, 226, 0.3);
}

.btn-clear-secondary {
  flex: 0 0 auto;
  padding: 10px 20px;
  background: #FFFFFF;
  border: 2px solid #BDC3C7;
  border-radius: 6px;
  color: #7F8C8D;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.btn-clear-secondary:hover {
  background: #F8F9FA;
  border-color: #95A5A6;
  color: #2C3E50;
}

.btn-clear-secondary:active {
  background: #ECF0F1;
}

.search-results {
  margin-top: 24px;
}

.results-section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  font-weight: 700;
  color: #2C3E50;
  margin-bottom: 16px;
  padding: 14px 18px;
  background: linear-gradient(135deg, #ECF0F1 0%, #F8F9FA 100%);
  border-left: 5px solid #4A90E2;
  border-radius: 6px;
  letter-spacing: 0.3px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.results-section-title i {
  color: #4A90E2;
  font-size: 16px;
}

.results-count {
  margin-left: auto;
  padding: 6px 14px;
  background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
  color: #FFFFFF;
  border-radius: 14px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3px;
  box-shadow: 0 2px 4px rgba(74, 144, 226, 0.3);
}

.results-count:empty {
  display: none;
}

.results-table-container {
  background: #FFFFFF;
  border: 2px solid #E1E8ED;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.06);
}

.results-table {
  width: 100%;
  border-collapse: collapse;
}

.results-table thead {
  background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
  color: #FFFFFF;
  position: sticky;
  top: 0;
  z-index: 10;
}

.results-table th {
  padding: 12px 16px;
  text-align: left;
  font-weight: 700;
  font-size: 12px;
  white-space: nowrap;
  letter-spacing: 0.3px;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
}

.results-table th:last-child {
  border-right: none;
}

.results-table-scroll {
  max-height: 300px;
  overflow-y: auto;
}

.results-table tbody tr {
  border-bottom: 1px solid #E8ECEF;
  cursor: pointer;
  transition: all 0.15s ease;
}

.results-table tbody tr:hover {
  background: #F0F7FF;
}

.results-table tbody tr:active {
  background: #E3F2FD;
}

.results-table tbody tr.selected {
  background: #E3F2FD;
  border-left: 4px solid #4A90E2;
}

.results-table tbody tr.selected td {
  color: #2C3E50;
  font-weight: 600;
}

.results-table td {
  padding: 12px 16px;
  color: #2C3E50;
  font-size: 12px;
}

.no-results {
  text-align: center;
  color: #95A5A6;
  font-style: italic;
  padding: 32px;
  font-size: 13px;
}

.modal-footer {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-top: 2px solid #E1E8ED;
  background: linear-gradient(135deg, #FAFBFC 0%, #F8F9FA 100%);
}

.navigation-arrows {
  display: flex;
  gap: 8px;
  margin-right: auto;
}

.btn-nav-arrow {
  min-width: 36px;
  min-height: 36px;
  padding: 8px 14px;
  background: #FFFFFF;
  border: 2px solid #BDC3C7;
  border-radius: 6px;
  color: #2C3E50;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-nav-arrow:hover {
  background: #F8F9FA;
  border-color: #4A90E2;
  color: #4A90E2;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-nav-arrow:active {
  background: #E3F2FD;
  transform: translateY(0);
}

.btn-nav-arrow:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background: #F8F9FA;
  border-color: #E8ECEF;
  color: #BDC3C7;
}

.btn-nav-arrow i {
  font-size: 16px;
  font-weight: bold;
}

.btn-modal-primary {
  padding: 10px 20px;
  background: linear-gradient(135deg, #27AE60 0%, #229954 100%);
  border: none;
  border-radius: 6px;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  box-shadow: 0 4px 6px rgba(39, 174, 96, 0.3);
}

.btn-modal-primary:hover {
  background: linear-gradient(135deg, #229954 0%, #1E8449 100%);
  box-shadow: 0 6px 8px rgba(39, 174, 96, 0.4);
  transform: translateY(-1px);
}

.btn-modal-primary:active {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(39, 174, 96, 0.3);
}

.btn-modal-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: #BDC3C7;
  box-shadow: none;
}

.btn-modal-primary i {
  font-size: 14px;
}

.btn-modal-cancel {
  padding: 10px 20px;
  background: #FFFFFF;
  border: 2px solid #BDC3C7;
  border-radius: 6px;
  color: #7F8C8D;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.btn-modal-cancel:hover {
  background: #F8F9FA;
  border-color: #95A5A6;
  color: #2C3E50;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-modal-cancel:active {
  background: #ECF0F1;
  transform: translateY(0);
}

.btn-modal-cancel i {
  font-size: 14px;
}
</style>`;
    }

    async open(config) {
      console.log('[SearchModal] open() called with config:', config?.tableID);

      // Wait for modal to be ready before opening
      await this.modalReady;

      if (!this.modalEl) {
        console.error('[SearchModal] Modal element not available after waiting');
        this.onError('Search modal failed to initialize');
        return;
      }

      console.log('[SearchModal] Modal element ready:', this.modalEl.id);

      this.currentConfig = config;
      // Set modal title if provided in config
      const titleEl = document.getElementById(`${this.prefix}-title`);
      if (titleEl && config.title) {
        titleEl.textContent = config.title;
      }
      this.renderCriteria(config.searchFields || []);
      this.show();
      
      // Always execute search when modal opens
      // This shows all records if fields are blank, or filtered records if fields have values
      setTimeout(() => this.executeSearch(), 80);
    }

    show() {
      console.log('[SearchModal] show() called, modalEl:', !!this.modalEl);
      if (this.modalEl) {
        this.modalEl.style.display = 'flex';
        console.log('[SearchModal] Modal display set to flex, current display:', this.modalEl.style.display);
      }
    }

    close() {
      if (this.modalEl) {
        this.modalEl.style.display = 'none';
        // Clear the configuration to prevent stale config from persisting
        this.currentConfig = null;
        this.filteredResults = [];
        this.selectedIndex = -1;
        
        // Clear search input fields - scope to this modal only
        const criteriaContainer = document.getElementById(`${this.prefix}-criteria`);
        if (criteriaContainer) {
          const criteriaInputs = criteriaContainer.querySelectorAll(`[data-search-field]`);
          criteriaInputs.forEach(input => {
            if (input) input.value = '';
          });
        }
        
        // Clear results display
        const resultsDiv = document.getElementById(`${this.prefix}-results`);
        const emptyDiv = document.getElementById(`${this.prefix}-empty`);
        const loadingDiv = document.getElementById(`${this.prefix}-loading`);
        const countEl = document.getElementById(`${this.prefix}-results-count`);
        
        if (resultsDiv) {
          resultsDiv.innerHTML = '';
          resultsDiv.style.display = 'none';
        }
        if (emptyDiv) emptyDiv.style.display = 'none';
        if (loadingDiv) loadingDiv.style.display = 'none';
        if (countEl) countEl.textContent = '';
        
        // Disable OK button
        const okBtn = document.getElementById(`${this.prefix}-ok`);
        if (okBtn) okBtn.disabled = true;
        
        // Reset navigation buttons
        this.updateNavButtons();
      }
    }
    
    clearSearch() {
      // Clear all search inputs
      const criteriaContainer = document.getElementById(`${this.prefix}-criteria`);
      if (criteriaContainer) {
        const criteriaInputs = criteriaContainer.querySelectorAll(`[data-search-field]`);
        criteriaInputs.forEach(input => {
          if (input) input.value = '';
        });
      }
      
      // Clear results
      this.filteredResults = [];
      this.selectedIndex = -1;
      
      const resultsDiv = document.getElementById(`${this.prefix}-results`);
      const emptyDiv = document.getElementById(`${this.prefix}-empty`);
      const countEl = document.getElementById(`${this.prefix}-results-count`);
      
      if (resultsDiv) {
        resultsDiv.innerHTML = '';
        resultsDiv.style.display = 'none';
      }
      if (emptyDiv) emptyDiv.style.display = 'none';
      if (countEl) countEl.textContent = '';
      
      // Disable OK button
      const okBtn = document.getElementById(`${this.prefix}-ok`);
      if (okBtn) okBtn.disabled = true;
      
      // Reset navigation buttons
      this.updateNavButtons();
    }

    renderCriteria(fields) {
      const container = document.getElementById(`${this.prefix}-criteria`);
      if (!container) return;
      container.innerHTML = fields.map(field => `
        <div class="form-group-vertical">
          <label class="label-vertical">
            <i class="bi bi-${this.getIconForField(field.name)}"></i>
            <span>${field.label}</span>
          </label>
          <div class="input-with-operator">
            <select data-search-mode="${field.name}" class="operator-select">
              <option value="Like">Contains</option>
              <option value="Exact">Exact match</option>
            </select>
            <input 
              type="text" 
              data-search-field="${field.name}" 
              data-search-column="${field.column}" 
              placeholder="Enter ${field.label.toLowerCase()}" 
              class="search-input" 
            />
          </div>
        </div>
      `).join('');
    }

    getIconForField(fieldName) {
      const iconMap = {
        clientId: 'person-badge',
        clientName: 'person',
        limitId: 'tag',
        branchId: 'building',
        branchName: 'building'
      };
      return iconMap[fieldName] || 'search';
    }

    buildWhereStmt(baseWhere) {
      if (!this.modalEl) return baseWhere || '';
      const criteriaInputs = this.modalEl.querySelectorAll(`[data-search-field]`);
      const filters = [];
      criteriaInputs.forEach(input => {
        const value = input.value?.trim();
        if (value) {
          const column = input.dataset.searchColumn;
          const mode = this.modalEl.querySelector(`[data-search-mode="${input.dataset.searchField}"]`)?.value || 'Like';
          const sanitized = value.replace(/'/g, "''");
          filters.push(mode === 'Exact' ? `${column} = '${sanitized}'` : `${column} LIKE '%${sanitized}%'`);
        }
      });
      let whereStmt = baseWhere || '';
      if (filters.length > 0) {
        const userFilter = filters.join(' AND ');
        whereStmt = whereStmt ? `${whereStmt} AND ${userFilter}` : userFilter;
      }
      return whereStmt;
    }

    normalizeResults(response) {
      if (!response) return [];
      let results = response?.Details?.SearchResults
        || response?.Details
        || response?.data?.SearchResults
        || response?.data
        || response?.SearchResults
        || response?.result?.ResultSets?.[0]
        || response?.result
        || response?.Data?.RecordSet
        || [];
      if (!Array.isArray(results)) {
        results = results ? [results] : [];
      }
      return results;
    }

    async executeSearch() {
      if (!this.currentConfig) return;
      const loadingDiv = document.getElementById(`${this.prefix}-loading`);
      const emptyDiv = document.getElementById(`${this.prefix}-empty`);
      const resultsDiv = document.getElementById(`${this.prefix}-results`);
      if (loadingDiv) loadingDiv.style.display = 'block';
      if (emptyDiv) emptyDiv.style.display = 'none';
      if (resultsDiv) resultsDiv.style.display = 'none';

      const whereStmt = this.buildWhereStmt(this.currentConfig.whereStmt);
      const payload = {
        TableID: this.currentConfig.tableID,
        WhereStmt: whereStmt,
        PrevOrNext: '1',
        RefID: '',
        OperatorID: this.getOperatorId(),
        ModuleID: this.moduleID,
        OurBranchID: this.getOurBranchId(),
        AdvFilterString: this.currentConfig.advFilterString || '',
        SearchKey: this.currentConfig.searchKey || ''
      };

      try {
        const resp = await global.SearchService.search(payload);
        let results = this.normalizeResults(resp);
        console.log('[SearchModal] Raw results normalized:', results);

        // Deduplicate if requested in config
        if (this.currentConfig.uniqueBy && results.length > 0) {
          const uniqueKeys = Array.isArray(this.currentConfig.uniqueBy)
            ? this.currentConfig.uniqueBy
            : [this.currentConfig.uniqueBy];

          const seen = new Set();
          results = results.filter(row => {
            const rowKeys = Object.keys(row);
            // Create a composite key based on the specified unique fields
            const compositeKey = uniqueKeys.map(k => {
              const targetK = k.toLowerCase();
              const actualK = rowKeys.find(rk => rk.toLowerCase() === targetK);
              const val = actualK ? row[actualK] : '';
              return String(val).trim();
            }).join('|');

            if (seen.has(compositeKey)) return false;
            seen.add(compositeKey);
            return true;
          });
          console.log(`[SearchModal] Deduplicated ${results.length} unique records`);
        }

        this.renderResults(results);
      } catch (err) {
        this.onError(err);
        if (emptyDiv) emptyDiv.style.display = 'block';
      } finally {
        if (loadingDiv) loadingDiv.style.display = 'none';
      }
    }

    renderResults(results) {
      const resultsDiv = document.getElementById(`${this.prefix}-results`);
      const emptyDiv = document.getElementById(`${this.prefix}-empty`);
      const countEl = document.getElementById(`${this.prefix}-results-count`);
      
      if (!resultsDiv || !emptyDiv) return;

      if (!results || results.length === 0) {
        resultsDiv.innerHTML = '';
        resultsDiv.style.display = 'none';
        emptyDiv.style.display = 'block';
        if (countEl) countEl.textContent = '';
        return;
      }

      emptyDiv.style.display = 'none';
      this.filteredResults = results;
      
      // Update results count
      if (countEl) {
        countEl.textContent = `${results.length} record${results.length !== 1 ? 's' : ''}`;
      }

      // Determine columns to display: use config.displayFields or all keys from first result
      let columns = [];
      if (this.currentConfig && this.currentConfig.displayFields) {
        columns = this.currentConfig.displayFields;
      } else {
        columns = Object.keys(results[0]).map(key => ({ key, label: key }));
      }

      // Create table structure with proper CSS classes
      const tableContainer = document.createElement('div');
      tableContainer.className = 'results-table-container';
      
      const table = document.createElement('table');
      table.className = 'results-table';

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');

      const numTh = document.createElement('th');
      numTh.textContent = '#';
      numTh.style.width = '50px';
      numTh.style.textAlign = 'center';
      headRow.appendChild(numTh);

      columns.forEach(col => {
        const th = document.createElement('th');
        th.textContent = col.label;
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      results.forEach((row, idx) => {
        const tr = document.createElement('tr');
        tr.dataset.index = idx;
        tr.onclick = () => this.selectResult(idx);
        tr.ondblclick = () => {
          this.selectResult(idx);
          setTimeout(() => this.confirmSelection(), 50);
        };

        const numTd = document.createElement('td');
        numTd.textContent = idx + 1;
        numTd.style.textAlign = 'center';
        numTd.style.fontWeight = '600';
        tr.appendChild(numTd);

        columns.forEach(col => {
          const td = document.createElement('td');

          // Case-insensitive key lookup
          const rowKeys = Object.keys(row);
          const targetKey = col.key.toLowerCase();
          const actualKey = rowKeys.find(k => k.toLowerCase() === targetKey);

          let val = actualKey ? row[actualKey] : '';

          // Special fallback for Name/ClientName common mismatch
          if (!val && (targetKey === 'name' || targetKey === 'clientname')) {
            const nameKey = rowKeys.find(k => k.toLowerCase() === 'name' || k.toLowerCase() === 'clientname' || k.toLowerCase() === 'fullname');
            if (nameKey) val = row[nameKey];
          }

          // Special fallback for Description/AccountName mismatch
          if (!val && (targetKey === 'description' || targetKey === 'accountname')) {
            const descKey = rowKeys.find(k => k.toLowerCase() === 'description' || k.toLowerCase() === 'accountname' || k.toLowerCase() === 'accountdescription');
            if (descKey) val = row[descKey];
          }

          td.textContent = val || '';
          tr.appendChild(td);
        });
        
        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      
      // Wrap table in scroll container
      const scrollContainer = document.createElement('div');
      scrollContainer.className = 'results-table-scroll';
      scrollContainer.appendChild(table);
      
      tableContainer.appendChild(scrollContainer);
      
      resultsDiv.innerHTML = '';
      resultsDiv.appendChild(tableContainer);
      resultsDiv.style.display = 'block';
    }

    selectResult(index) {
      if (!this.filteredResults || !this.filteredResults[index]) return;
      
      // Update selectedIndex
      this.selectedIndex = index;
      
      // Update UI - highlight selected row
      const resultsDiv = document.getElementById(`${this.prefix}-results`);
      if (resultsDiv) {
        const rows = resultsDiv.querySelectorAll('tbody tr');
        rows.forEach((row, idx) => {
          if (idx === index) {
            row.classList.add('selected');
          } else {
            row.classList.remove('selected');
          }
        });
      }
      
      // Enable OK button
      const okBtn = document.getElementById(`${this.prefix}-ok`);
      if (okBtn) okBtn.disabled = false;
      
      // Update navigation buttons
      this.updateNavButtons();
    }
    
    updateNavButtons() {
      const prevBtn = document.getElementById(`${this.prefix}-prev`);
      const nextBtn = document.getElementById(`${this.prefix}-next`);
      
      if (prevBtn) {
        prevBtn.disabled = this.selectedIndex <= 0;
      }
      if (nextBtn) {
        nextBtn.disabled = !this.filteredResults || this.selectedIndex >= this.filteredResults.length - 1;
      }
    }
    
    navigatePrevious() {
      if (this.selectedIndex > 0) {
        this.selectResult(this.selectedIndex - 1);
      }
    }
    
    navigateNext() {
      if (this.filteredResults && this.selectedIndex < this.filteredResults.length - 1) {
        this.selectResult(this.selectedIndex + 1);
      }
    }
    
    confirmSelection() {
      console.log('[SearchModal] confirmSelection() called, selectedIndex:', this.selectedIndex);
      if (this.selectedIndex >= 0 && this.filteredResults && this.filteredResults[this.selectedIndex]) {
        const record = this.filteredResults[this.selectedIndex];
        console.log('[SearchModal] Selected record:', record);
        if (typeof this.currentConfig?.onSelect === 'function') {
          console.log('[SearchModal] Calling onSelect callback');
          this.currentConfig.onSelect(record);
        }
        this.close();
      } else {
        console.warn('[SearchModal] Cannot confirm - no selection or results');
      }
    }
  }

  global.SearchModal = SearchModal;
})(window);
