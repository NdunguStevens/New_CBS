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
      this.createModal(); // Call async method
    }

    async createModal() {
      const existing = document.getElementById(`${this.prefix}-search-modal`);
      if (existing) {
        this.modalEl = existing;
        return;
      }

      try {
        // Load CSS for search modal styling
        if (!document.querySelector('link[href="/modules/shared/search-modal.css"]')) {
          const cssLink = document.createElement('link');
          cssLink.rel = 'stylesheet';
          cssLink.href = '/modules/shared/search-modal.css';
          document.head.appendChild(cssLink);
        }

        // Load HTML template from file
        const response = await fetch('/modules/shared/search-modal.html');
        let html = await response.text();

        // Replace template placeholders with actual prefix
        html = html.replace(/{{prefix}}/g, this.prefix);

        document.body.insertAdjacentHTML('beforeend', html);
        this.modalEl = document.getElementById(`${this.prefix}-search-modal`);

        document.getElementById(`${this.prefix}-close`).addEventListener('click', () => this.close());
        document.getElementById(`${this.prefix}-ok`).addEventListener('click', () => this.close());
        document.getElementById(`${this.prefix}-search-btn`).addEventListener('click', () => this.executeSearch());
        this.modalEl.addEventListener('click', (e) => {
          if (e.target === this.modalEl) this.close();
        });
      } catch (error) {
        console.error('[SearchModal] Failed to load HTML template:', error);
      }
    }

    open(config) {
      this.currentConfig = config;
      // Set modal title if provided in config
      const titleEl = document.getElementById(`${this.prefix}-title`);
      if (titleEl && config.title) {
        titleEl.textContent = config.title;
      }
      this.renderCriteria(config.searchFields || []);
      this.show();
      setTimeout(() => this.executeSearch(), 80);
    }

    show() {
      if (this.modalEl) this.modalEl.style.display = 'flex';
    }

    close() {
      if (this.modalEl) {
        this.modalEl.style.display = 'none';
        // Clear the configuration to prevent stale config from persisting
        this.currentConfig = null;
        this.filteredResults = [];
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
        if (resultsDiv) resultsDiv.innerHTML = '';
        if (emptyDiv) emptyDiv.style.display = 'none';
        if (loadingDiv) loadingDiv.style.display = 'none';
      }
    }

    renderCriteria(fields) {
      const container = document.getElementById(`${this.prefix}-criteria`);
      if (!container) return;
      container.innerHTML = fields.map(field => `
        <div style="display:flex; flex-direction:column; gap:4px;">
          <label style="font-size:12px; font-weight:500; color:#555;">${field.label}</label>
          <div style="display:flex; gap:8px;">
            <select data-search-mode="${field.name}" style="padding:4px 8px; border:1px solid #ccc; border-radius:3px; font-size:13px; flex:0 0 80px;">
              <option value="Like">Like</option>
              <option value="Exact">Exact</option>
            </select>
            <input type="text" data-search-field="${field.name}" data-search-column="${field.column}" placeholder="Enter ${field.label}" style="flex:1; padding:4px 8px; border:1px solid #ccc; border-radius:3px; font-size:13px;" />
          </div>
        </div>
      `).join('');
    }

    buildWhereStmt(baseWhere) {
      const criteriaInputs = document.querySelectorAll(`[data-search-field]`);
      const filters = [];
      criteriaInputs.forEach(input => {
        const value = input.value?.trim();
        if (value) {
          const column = input.dataset.searchColumn;
          const mode = document.querySelector(`[data-search-mode="${input.dataset.searchField}"]`)?.value || 'Like';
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
        OurBranchID: this.getOurBranchId()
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
      if (!resultsDiv || !emptyDiv) return;

      if (!results || results.length === 0) {
        resultsDiv.innerHTML = '';
        emptyDiv.style.display = 'block';
        return;
      }

      emptyDiv.style.display = 'none';
      this.filteredResults = results;

      // Determine columns to display: use config.displayFields or all keys from first result
      let columns = [];
      if (this.currentConfig && this.currentConfig.displayFields) {
        columns = this.currentConfig.displayFields;
      } else {
        columns = Object.keys(results[0]).map(key => ({ key, label: key }));
      }

      const table = document.createElement('table');
      table.style.width = '100%';
      table.style.borderCollapse = 'collapse';
      table.style.fontSize = '13px';

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');
      headRow.style.background = 'linear-gradient(to bottom, #4a90e2, #357abd)';
      headRow.style.color = 'white';

      const numTh = document.createElement('th');
      numTh.textContent = '#';
      numTh.style.padding = '8px';
      numTh.style.textAlign = 'center';
      numTh.style.border = '1px solid #2868ab';
      numTh.style.fontWeight = '600';
      numTh.style.width = '40px';
      headRow.appendChild(numTh);

      columns.forEach(col => {
        const th = document.createElement('th');
        th.textContent = col.label;
        th.style.padding = '8px';
        th.style.textAlign = 'left';
        th.style.border = '1px solid #2868ab';
        th.style.fontWeight = '600';
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      results.forEach((row, idx) => {
        const tr = document.createElement('tr');
        const rowColor = idx % 2 === 0 ? '#ffffff' : '#e8f4ff';
        tr.style.background = rowColor;
        tr.style.cursor = 'pointer';
        tr.onmouseover = () => tr.style.background = '#d0e8ff';
        tr.onmouseout = () => tr.style.background = rowColor;
        tr.onclick = () => this.selectResult(idx);

        const numTd = document.createElement('td');
        numTd.textContent = idx + 1;
        numTd.style.padding = '6px 8px';
        numTd.style.textAlign = 'center';
        numTd.style.border = '1px solid #ddd';
        tbody.appendChild(tr);
        tr.appendChild(numTd);

        columns.forEach(col => {
          const td = document.createElement('td');

          // Case-insensitive key lookup
          const rowKeys = Object.keys(row);
          const targetKey = col.key.toLowerCase();
          const actualKey = rowKeys.find(k => k.toLowerCase() === targetKey);

          let val = actualKey ? row[actualKey] : '';

          // Special fallback for Name/ClientName common mismatch
          if (!val && targetKey === 'name') {
            const nameKey = rowKeys.find(k => k.toLowerCase() === 'clientname');
            if (nameKey) val = row[nameKey];
          }
          if (!val && targetKey === 'clientname') {
            const nameKey = rowKeys.find(k => k.toLowerCase() === 'name');
            if (nameKey) val = row[nameKey];
          }

          td.textContent = val || '';
          td.style.padding = '6px 8px';
          td.style.border = '1px solid #ddd';
          tr.appendChild(td);
        });
      });
      table.appendChild(tbody);

      resultsDiv.innerHTML = '';
      resultsDiv.appendChild(table);
      resultsDiv.style.display = 'block';
    }

    selectResult(index) {
      if (!this.filteredResults || !this.filteredResults[index]) return;
      const record = this.filteredResults[index];
      if (typeof this.currentConfig?.onSelect === 'function') {
        this.currentConfig.onSelect(record);
      }
      this.close();
    }
  }

  global.SearchModal = SearchModal;
})(window);
