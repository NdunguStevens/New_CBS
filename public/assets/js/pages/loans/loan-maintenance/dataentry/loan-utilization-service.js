(function (global) {
  class LoanUtilizationService {
    constructor() {
      this.moduleID = "4425"; // Loan Utilization
      this.dynamicValues = {};
        this.searchModal = null;
        this.searchModalReady = this.ensureSearchModal();
    }

    setDynamicValue(key, value) {
      this.dynamicValues[key] = value;
    }

    getDynamicValue(key) {
      return this.dynamicValues[key] || null;
    }

    getOperatorId() {
      if (global.AuthService && global.AuthService.getSession) {
        const session = global.AuthService.getSession();
        return session?.operatorID || session?.operatorId || "web_portal";
      }
      return "web_portal";
    }

    getOurBranchId() {
      const field = document.querySelector('[data-lutil-root] #BranchID');
      return field?.value?.trim?.() || this.getDynamicValue("BranchID") || "";
    }

    resolvePlaceholders(stmt) {
      let resolved = stmt;
      resolved = resolved.replace(/\$BranchID\$/g, this.getOurBranchId());
      resolved = resolved.replace(/\$ClientID\$/g, this.getDynamicValue("ClientID") || "");
      return resolved;
    }

    displaySearchModal(fieldName, tableID, whereStmt) {
      const resolvedWhereStmt = this.resolvePlaceholders(whereStmt);
      this.setDynamicValue("BranchID", this.getOurBranchId());
      this.currentSearchField = fieldName;
      this.currentSearchConfig = { tableID, whereStmt: resolvedWhereStmt, fieldName };

      const existingModal = document.getElementById("search-modal-lutil");
      if (existingModal) existingModal.remove();

      const modalHTML = `
        <div id="search-modal-lutil" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border: 1px solid #ccc; border-radius: 4px; box-shadow: 0 2px 10px rgba(0,0,0,0.2); z-index: 10000; max-width: 800px; width: 90%; max-height: 600px; display: flex; flex-direction: column;">
          <div style="padding: 8px 16px; border-bottom: 1px solid #ccc; background: linear-gradient(to bottom, #f5f5f5, #e5e5e5); display: flex; justify-content: space-between; align-items: center;">
            <h3 style="margin: 0; font-size: 14px; font-weight: 600; color: #333;">Search Results</h3>
            <button type="button" id="lutil-modal-close" style="border: none; background: none; font-size: 18px; cursor: pointer; padding: 0; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; color: #666;">×</button>
          </div>
          <div style="padding: 16px; background: #f9f9f9; border-bottom: 1px solid #ddd;">
            <div id="lutil-search-criteria" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; margin-bottom: 12px;"></div>
            <div style="text-align: center;">
              <button type="button" id="lutil-search-btn" style="padding: 6px 32px; background: #e0e0e0; border: 1px solid #999; border-radius: 3px; cursor: pointer; font-size: 13px; font-weight: 500;">Search</button>
            </div>
          </div>
          <div id="lutil-search-loading" style="padding: 20px; text-align: center; display: none;">Loading...</div>
          <div id="lutil-search-results" style="overflow-y: auto; flex: 1; padding: 0;"></div>
          <div id="lutil-search-empty" style="padding: 20px; text-align: center; color: #666; display: none;">No results found</div>
          <div style="padding: 12px 16px; border-top: 1px solid #ccc; background: #f5f5f5; display: flex; justify-content: center;">
            <button type="button" id="lutil-modal-ok" style="padding: 6px 24px; background: #e0e0e0; border: 1px solid #999; border-radius: 3px; cursor: pointer; font-size: 13px; font-weight: 500;">OK</button>
          </div>
        </div>
      `;

      document.body.insertAdjacentHTML("beforeend", modalHTML);
      
      document.getElementById('lutil-modal-close').addEventListener('click', () => {
        document.getElementById('search-modal-lutil')?.remove();
      });
      document.getElementById('lutil-modal-ok').addEventListener('click', () => {
        document.getElementById('search-modal-lutil')?.remove();
      });
      document.getElementById('lutil-search-btn').addEventListener('click', () => {
        this.executeSearchWithCriteria();
      });

      this.renderSearchCriteria(tableID);
      setTimeout(() => this.executeSearchWithCriteria(), 100);
    }

    renderSearchCriteria(tableID) {
      const searchFields = {
        'BranchID': [
          { name: 'BranchID', label: 'Branch ID', column: 'OurBranchID' },
          { name: 'BranchName', label: 'Branch Name', column: 'BranchName' }
        ],
        'ClientAccountID': [
          { name: 'ClientID', label: 'Client ID', column: 'ClientID' },
          { name: 'ClientName', label: 'Client Name', column: 'ClientName' }
        ],
        'LoanID': [
          { name: 'AccountID', label: 'Account ID', column: 'AccountID' },
          { name: 'AccountName', label: 'Account Name', column: 'AccountName' }
        ]
      };

      const fields = searchFields[tableID] || [{ name: 'ID', label: 'ID', column: 'ID' }];
      const container = document.getElementById('lutil-search-criteria');
      if (!container) return;

      container.innerHTML = fields.map(field => `
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <label style="font-size: 12px; font-weight: 500; color: #555;">${field.label}</label>
          <div style="display: flex; gap: 8px;">
            <select data-search-mode="${field.name}" style="padding: 4px 8px; border: 1px solid #ccc; border-radius: 3px; font-size: 13px; flex: 0 0 80px;">
              <option value="Like">Like</option>
              <option value="Exact">Exact</option>
            </select>
            <input type="text" data-search-field="${field.name}" data-search-column="${field.column}" placeholder="Enter ${field.label}" style="flex: 1; padding: 4px 8px; border: 1px solid #ccc; border-radius: 3px; font-size: 13px;" />
          </div>
        </div>
      `).join('');
    }

    executeSearchWithCriteria() {
      if (!this.currentSearchConfig) return;

      const criteriaInputs = document.querySelectorAll('[data-search-field]');
      const filters = [];
      
      criteriaInputs.forEach(input => {
        const value = input.value?.trim();
        if (value) {
          const column = input.dataset.searchColumn;
          const mode = document.querySelector(`[data-search-mode="${input.dataset.searchField}"]`)?.value || 'Like';
          const sanitized = value.replace(/'/g, "''");
          
          if (mode === 'Exact') {
            filters.push(`${column} = '${sanitized}'`);
          } else {
            filters.push(`${column} LIKE '%${sanitized}%'`);
          }
        }
      });

      let whereStmt = this.currentSearchConfig.whereStmt || '';
      if (filters.length > 0) {
        const userFilter = filters.join(' AND ');
        whereStmt = whereStmt ? `${whereStmt} AND ${userFilter}` : userFilter;
      }

      const loadingDiv = document.getElementById('lutil-search-loading');
      const emptyDiv = document.getElementById('lutil-search-empty');
      
      loadingDiv.style.display = 'block';
      emptyDiv.style.display = 'none';

      const payload = {
        TableID: this.currentSearchConfig.tableID,
        WhereStmt: whereStmt,
        PrevOrNext: '1',
        RefID: '',
        OperatorID: this.getOperatorId(),
        ModuleID: this.moduleID,
        OurBranchID: this.getOurBranchId()
      };

      global.SearchService.search(payload)
        .then((result) => {
          loadingDiv.style.display = 'none';
          const normalizedResults = this.normalizeSearchResults(result);
          this.renderResultsTable(normalizedResults);
        })
        .catch((err) => {
          loadingDiv.style.display = 'none';
          emptyDiv.style.display = 'block';
          console.error('[LoanUtilizationService] Search failed:', err);
        });
    }

    normalizeSearchResults(response) {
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

    renderResultsTable(results) {
      const resultsDiv = document.getElementById('lutil-search-results');
      const emptyDiv = document.getElementById('lutil-search-empty');
      
      if (!results || results.length === 0) {
        resultsDiv.innerHTML = '';
        emptyDiv.style.display = 'block';
        return;
      }

      emptyDiv.style.display = 'none';
      this.allResults = results;

      const columns = Object.keys(results[0]);
      
      let tableHTML = `
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="background: linear-gradient(to bottom, #4a90e2, #357abd); color: white;">
              <th style="padding: 8px; text-align: center; border: 1px solid #2868ab; font-weight: 600; width: 40px;">#</th>
              ${columns.map(col => `<th style="padding: 8px; text-align: left; border: 1px solid #2868ab; font-weight: 600;">${col}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${results.map((result, index) => {
              const rowColor = index % 2 === 0 ? '#ffffff' : '#e8f4ff';
              return `
                <tr style="background: ${rowColor}; cursor: pointer; transition: background 0.2s;" 
                    class="lutil-search-result-row"
                    data-row-index="${index}"
                    onmouseover="this.style.background='#d0e8ff'"
                    onmouseout="this.style.background='${rowColor}'"
                    onclick="window.LoanUtilizationService.selectSearchResultByIndex(${index})">
                  <td style="padding: 6px 8px; text-align: center; border: 1px solid #ddd;">${index + 1}</td>
                  ${columns.map(col => {
                    const value = String(result[col] || '');
                    return `<td style="padding: 6px 8px; border: 1px solid #ddd;">${value}</td>`;
                  }).join('')}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;

      resultsDiv.innerHTML = tableHTML;
    }

    selectSearchResultByIndex(index) {
      if (!this.allResults || !this.allResults[index]) return;
      const record = this.allResults[index];
      this.handleSearchSelection(this.currentSearchField, record);
      document.getElementById('search-modal-lutil')?.remove();
    }

    handleSearchSelection(fieldName, record) {
      const root = document.querySelector('[data-lutil-root]');
      if (!root) return;

      const field = root.querySelector(`#${fieldName}`);
      if (field) {
        field.value = record.ID || record.id || "";
        this.setDynamicValue(fieldName, field.value);
      }
    }

    initializeLookupButtons() {
      const root = document.querySelector('[data-lutil-root]');
      if (!root) return;

      const lookupMap = [
        { selector: '[data-lookup="branch"]', fieldName: "BranchID", tableID: "BranchID", whereStmt: "" },
        { selector: '[data-lookup="client"]', fieldName: "ClientID", tableID: "ClientAccountID", whereStmt: "ProductTypeID='LN' AND OurBranchID = $BranchID$" },
        { selector: '[data-lookup="account"]', fieldName: "AccountID", tableID: "LoanID", whereStmt: "ProductTypeID='LN' AND ClientID = $ClientID$ AND OurBranchID = $BranchID$" }
      ];

      lookupMap.forEach(({ selector, fieldName, tableID, whereStmt }) => {
        const btn = root.querySelector(selector);
        if (btn) {
          btn.addEventListener("click", (e) => {
            e.preventDefault();

            if (fieldName === "ClientID") {
              const branchID = root.querySelector("#BranchID")?.value?.trim?.() || "";
              this.setDynamicValue("BranchID", branchID);
            } else if (fieldName === "AccountID") {
              const branchID = root.querySelector("#BranchID")?.value?.trim?.() || "";
              const clientID = root.querySelector("#ClientID")?.value?.trim?.() || "";
              this.setDynamicValue("BranchID", branchID);
              this.setDynamicValue("ClientID", clientID);
            }

            this.displaySearchModal(fieldName, tableID, whereStmt);
          });
        }
      });
    }
  }

  global.LoanUtilizationService = new LoanUtilizationService();
})(window);
