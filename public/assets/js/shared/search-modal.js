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
      this.createModal();
    }

    createModal() {
      const existing = document.getElementById(`${this.prefix}-search-modal`);
      if (existing) {
        this.modalEl = existing;
        return;
      }

      const html = `
        <div id="${this.prefix}-search-modal" style="display:none; position:fixed; top:0; left:0; right:0; bottom:0; background: rgba(0,0,0,0.45); z-index: 9999; justify-content: center; align-items: center;">
          <div style="background:#fff; border-radius:6px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); max-width:900px; width:90%; max-height:80vh; display:flex; flex-direction:column;">
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 20px; border-bottom:1px solid #e0e0e0; background: linear-gradient(to bottom, #f7f7f7, #e8e8e8);">
              <h5 id="${this.prefix}-title" style="margin:0; font-size:16px; font-weight:600; color:#333;">Search Results</h5>
              <button type="button" id="${this.prefix}-close" style="background:none; border:none; font-size:22px; cursor:pointer; color:#666;">&times;</button>
            </div>
            <div style="padding:12px 20px; border-bottom:1px solid #e0e0e0;">
              <div id="${this.prefix}-criteria" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:12px;"></div>
              <div style="text-align:center; margin-top:10px;">
                <button type="button" id="${this.prefix}-search-btn" style="padding:6px 28px; background:#e0e0e0; border:1px solid #999; border-radius:3px; cursor:pointer; font-size:13px; font-weight:500;">Search</button>
              </div>
            </div>
            <div style="flex:1; overflow-y:auto; padding:12px 20px;">
              <div id="${this.prefix}-loading" style="text-align:center; padding:24px; color:#666; display:none;">Loading...</div>
              <div id="${this.prefix}-results" style="display:none;"></div>
              <div id="${this.prefix}-empty" style="display:none; text-align:center; padding:24px; color:#999;">No results found</div>
            </div>
            <div style="padding:10px 16px; border-top:1px solid #e0e0e0; background:#f7f7f7; display:flex; justify-content:center;">
              <button type="button" id="${this.prefix}-ok" style="padding:6px 24px; background:#e0e0e0; border:1px solid #999; border-radius:3px; cursor:pointer; font-size:13px; font-weight:500;">OK</button>
            </div>
          </div>
        </div>`;

      document.body.insertAdjacentHTML('beforeend', html);
      this.modalEl = document.getElementById(`${this.prefix}-search-modal`);
      document.getElementById(`${this.prefix}-close`).addEventListener('click', () => this.close());
      document.getElementById(`${this.prefix}-ok`).addEventListener('click', () => this.close());
      document.getElementById(`${this.prefix}-search-btn`).addEventListener('click', () => this.executeSearch());
      this.modalEl.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });
    }

    open(config) {
      this.currentConfig = config;
      this.renderCriteria(config.searchFields || []);
      this.show();
      setTimeout(() => this.executeSearch(), 80);
    }

    show() {
      if (this.modalEl) this.modalEl.style.display = 'flex';
    }

    close() {
      if (this.modalEl) this.modalEl.style.display = 'none';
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
        const results = this.normalizeResults(resp);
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
      const columns = Object.keys(results[0]);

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
        th.textContent = col;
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
          td.textContent = row[col] || '';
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
