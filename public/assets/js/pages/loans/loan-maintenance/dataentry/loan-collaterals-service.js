(function (global) {
  const CoreApi = global.CoreApi;
  const Environment = global.Environment || {};
  const SearchService = global.SearchService;
  const BASE_URL = (Environment.baseUrlLoans || Environment.baseUrlCommon || "http://localhost:XXXX").replace(/\/+$/, "");
  const ENDPOINT = `${BASE_URL}/api/OldAPI`;

  class LoanCollateralsService {
    constructor() {
      this.moduleID = "4310"; // Loan Collaterals
      this.dynamicValues = {};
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
      return this.getDynamicValue("BranchID") || "";
    }

    resolvePlaceholders(stmt) {
      if (!stmt) return "";
      let resolved = stmt;
      resolved = resolved.replace(/\$BranchID\$/g, this.getOurBranchId());
      return resolved;
    }

    async fetchCollaterals(context = {}) {
      const payload = {
        OurBranchID: context.branchId || this.getOurBranchId(),
        AccountID: context.accountId || "",
        LoanSeries: context.loanSeries || "",
        LoanRefNo: context.loanRefNo || "",
        OperatorID: this.getOperatorId(),
        ModuleID: this.moduleID
      };

      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetLoanCollaterals", payload);
      console.log("[LoanCollateralsService] fetchCollaterals payload", payload);

      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(envelope)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const raw = await response.json();
      console.log("[LoanCollateralsService] fetchCollaterals raw", raw);

      const rows = this.normalizeRows(raw);
      return rows;
    }

    async saveCollateral(payload) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_EditLoanCollateral", payload);
      console.log("[LoanCollateralsService] saveCollateral payload", payload);

      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(envelope)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const raw = await response.json();
      console.log("[LoanCollateralsService] saveCollateral raw", raw);

      return { success: true, message: "Collateral saved" };
    }

    normalizeRows(raw) {
      if (!raw) return [];
      if (Array.isArray(raw.Details)) return raw.Details;
      if (raw.Details01) return raw.Details01;
      if (raw.result?.ResultSets?.[0]) return raw.result.ResultSets[0];
      if (raw.Data?.RecordSet) return raw.Data.RecordSet;
      return [];
    }

    displaySearchModal(fieldName, tableID, whereStmt) {
      const resolvedWhereStmt = this.resolvePlaceholders(whereStmt);

      const existingModal = document.getElementById("search-modal-lcol");
      if (existingModal) existingModal.remove();

      const modalHTML = `
        <div id="search-modal-lcol" class="modal fade" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-lg">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">Search ${fieldName}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body">
                <div class="mb-3">
                  <input type="text" id="search-filter-${fieldName}" class="form-control" placeholder="Filter..." />
                </div>
                <table class="table table-sm table-hover">
                  <thead class="table-light">
                    <tr id="search-headers-${fieldName}"></tr>
                  </thead>
                  <tbody id="search-results-${fieldName}"></tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      `;

      document.body.insertAdjacentHTML("beforeend", modalHTML);
      const modalEl = document.getElementById("search-modal-lcol");
      const modal = new (global.bootstrap?.Modal || window.bootstrap.Modal)(modalEl);

      this.executeSearch(fieldName, tableID, resolvedWhereStmt, modal);
      modal.show();
    }

    executeSearch(fieldName, tableID, whereStmt, modal) {
      const requestData = {
        TableID: tableID,
        WhereStmt: whereStmt,
        PrevOrNext: "1",
        RefID: "",
        OperatorID: this.getOperatorId(),
        ModuleID: this.moduleID,
        OurBranchID: this.getOurBranchId()
      };

      const envelope = CoreApi.makeRequestEnvelope(tableID, requestData);

      if (SearchService && SearchService.search) {
        SearchService.search(envelope)
          .then((result) => {
            this.populateSearchResults(fieldName, result, modal);
          })
          .catch((err) => {
            console.error("Search error:", err);
            alert("Search failed. Please try again.");
          });
      }
    }

    populateSearchResults(fieldName, result, modal) {
      const headersRow = document.getElementById(`search-headers-${fieldName}`);
      const resultsBody = document.getElementById(`search-results-${fieldName}`);

      if (!headersRow || !resultsBody) return;

      headersRow.innerHTML = "";
      resultsBody.innerHTML = "";

      const records = this.normalizeRows(result) || [];
      if (!records.length) {
        resultsBody.innerHTML = "<tr><td colspan='100%' class='text-center text-muted'>No records found.</td></tr>";
        return;
      }

      const firstRecord = records[0];
      const columns = Object.keys(firstRecord);

      columns.forEach((col) => {
        const th = document.createElement("th");
        th.textContent = col;
        headersRow.appendChild(th);
      });

      records.forEach((record) => {
        const tr = document.createElement("tr");
        tr.style.cursor = "pointer";

        columns.forEach((col) => {
          const td = document.createElement("td");
          td.textContent = record[col] || "";
          tr.appendChild(td);
        });

        tr.addEventListener("click", () => {
          this.handleSearchSelection(fieldName, record);
          modal.hide();
          document.getElementById("search-modal-lcol")?.remove();
        });

        resultsBody.appendChild(tr);
      });
    }

    handleSearchSelection(fieldName, record) {
      const root = document.querySelector('[data-lcol-root]');
      if (!root) return;

      const field = root.querySelector(`#${fieldName}`);
      if (field) {
        field.value = record.CollateralID || record.ID || record.id || "";
        this.setDynamicValue(fieldName, field.value);
      }
    }

    initializeLookupButtons() {
      const root = document.querySelector('[data-lcol-root]');
      if (!root) return;

      const lookupMap = [
        { selector: '[data-lookup="collateral"]', fieldName: "CollateralID", tableID: "COLLATERAL_MASTER", whereStmt: "IsActive=1" }
      ];

      lookupMap.forEach(({ selector, fieldName, tableID, whereStmt }) => {
        const btn = root.querySelector(selector);
        if (btn) {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            this.displaySearchModal(fieldName, tableID, whereStmt);
          });
        }
      });
    }
  }

  global.LoanCollateralsService = new LoanCollateralsService();
})(window);
