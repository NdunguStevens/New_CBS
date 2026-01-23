/**
 * Legal Expense Service
 * Module ID: 3119
 * Stored Procedures:
 *   GET: p_GetLoanLegalExpence
 *   ADD: p_AddLoanExpense
 */

(function (global) {
  if (global.LegalExpenseService) {
    console.warn("LegalExpenseService already defined.");
    return;
  }

  class LegalExpenseService {
    constructor() {
      this.moduleID = "3119";
      this.dynamicValues = {};
      this.scopeSelector = ".llex-shell";
      this.modalID = "search-modal-llex";
    }

    setDynamicValue(key, value) {
      this.dynamicValues[key] = value;
    }

    getDynamicValue(key) {
      return this.dynamicValues[key] || "";
    }

    getOperatorId() {
      if (typeof AuthService !== "undefined" && AuthService.getSession) {
        const session = AuthService.getSession();
        return session?.OperatorID || "";
      }
      return "";
    }

    displaySearchModal(buttonType, targetFieldId, nameFieldId = null) {
      let tableID = "";
      let whereStmt = "";

      switch (buttonType) {
        case "branch":
          tableID = "DIM_BRANCH";
          whereStmt = "IsActive=1";
          break;

        case "client":
          tableID = "DIM_CLIENT";
          const branchID = this.getDynamicValue("BranchID");
          whereStmt = `IsActive=1 AND BranchID='${branchID}'`;
          break;

        case "account":
          tableID = "DIM_ACCOUNT";
          const accBranchID = this.getDynamicValue("BranchID");
          const clientID = this.getDynamicValue("ClientID");
          whereStmt = `IsActive=1 AND BranchID='${accBranchID}' AND ClientID='${clientID}'`;
          break;

        case "contra-branch":
          tableID = "DIM_BRANCH";
          whereStmt = "IsActive=1";
          break;

        case "contra-account":
          tableID = "DIM_ACCOUNT";
          const contraBranchID = this.getDynamicValue("ContraBranchID");
          whereStmt = `IsActive=1 AND BranchID='${contraBranchID}'`;
          break;

        default:
          console.warn(`Unknown lookup type: ${buttonType}`);
          return;
      }

      this.executeSearch(tableID, whereStmt, targetFieldId, nameFieldId);
    }

    async executeSearch(tableID, whereStmt, targetFieldId, nameFieldId) {
      const operatorID = this.getOperatorId();
      const ourBranchID = this.getDynamicValue("BranchID") || "";

      const payload = {
        TableID: tableID,
        WhereStmt: whereStmt,
        OperatorID: operatorID,
        ModuleID: this.moduleID,
        OurBranchID: ourBranchID
      };

      try {
        const envelope = CoreApi.makeRequestEnvelope("p_GetSearchResult", payload);
        const response = await fetch(`${window.appConfig.BASE_URL}${window.appConfig.API_ENDPOINTS.EXECUTE_SP}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(envelope)
        });

        if (!response.ok) {
          throw new Error(`Search request failed: ${response.statusText}`);
        }

        const data = await response.json();
        if (data.error) {
          throw new Error(data.error);
        }

        const results = data.result?.ResultSets?.[0] || [];
        this.populateSearchResults(results, targetFieldId, nameFieldId);
      } catch (error) {
        console.error("Search error:", error);
        alert(`Search failed: ${error.message}`);
      }
    }

    populateSearchResults(results, targetFieldId, nameFieldId) {
      let modalEl = document.getElementById(this.modalID);

      if (!modalEl) {
        modalEl = this.createSearchModal();
      }

      const tbody = modalEl.querySelector("tbody");
      const thead = modalEl.querySelector("thead tr");

      tbody.innerHTML = "";
      thead.innerHTML = "";

      if (results.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center py-3">No records found</td></tr>';
        this.showModal(modalEl);
        return;
      }

      const columns = Object.keys(results[0]);

      columns.forEach((col) => {
        const th = document.createElement("th");
        th.textContent = col;
        thead.appendChild(th);
      });

      results.forEach((row) => {
        const tr = document.createElement("tr");
        tr.style.cursor = "pointer";

        columns.forEach((col) => {
          const td = document.createElement("td");
          td.textContent = row[col] || "";
          tr.appendChild(td);
        });

        tr.addEventListener("click", () => {
          this.handleSearchSelection(row, targetFieldId, nameFieldId);
          this.hideModal(modalEl);
        });

        tbody.appendChild(tr);
      });

      this.showModal(modalEl);
    }

    handleSearchSelection(row, targetFieldId, nameFieldId) {
      const targetField = document.getElementById(targetFieldId);
      if (targetField) {
        const firstValue = Object.values(row)[0];
        targetField.value = firstValue || "";
        targetField.dispatchEvent(new Event("change", { bubbles: true }));
      }

      if (nameFieldId) {
        const nameField = document.getElementById(nameFieldId);
        if (nameField) {
          const secondValue = Object.values(row)[1];
          nameField.value = secondValue || "";
        }
      }
    }

    createSearchModal() {
      const modal = document.createElement("div");
      modal.id = this.modalID;
      modal.className = "modal fade";
      modal.tabIndex = -1;
      modal.innerHTML = `
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Search Results</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
              <div class="table-responsive" style="max-height: 400px;">
                <table class="table table-sm table-hover">
                  <thead class="table-light"><tr></tr></thead>
                  <tbody></tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      `;

      const scope = document.querySelector(this.scopeSelector) || document.body;
      scope.appendChild(modal);
      return modal;
    }

    showModal(modalEl) {
      const bsModal = new bootstrap.Modal(modalEl);
      bsModal.show();
    }

    hideModal(modalEl) {
      const bsModal = bootstrap.Modal.getInstance(modalEl);
      if (bsModal) {
        bsModal.hide();
      }
    }

    initializeLookupButtons() {
      const scope = document.querySelector(this.scopeSelector);
      if (!scope) return;

      const lookupButtons = scope.querySelectorAll("button[aria-label*='Lookup']");
      
      lookupButtons.forEach((btn) => {
        const ariaLabel = btn.getAttribute("aria-label");

        btn.addEventListener("click", (e) => {
          e.preventDefault();

          if (ariaLabel.includes("branch") && !ariaLabel.includes("contra")) {
            this.displaySearchModal("branch", "BranchID", "BranchName");
          } else if (ariaLabel.includes("client")) {
            this.displaySearchModal("client", "ClientID", "ClientName");
          } else if (ariaLabel.includes("account") && !ariaLabel.includes("contra")) {
            this.displaySearchModal("account", "AccountID", "AccountName");
          } else if (ariaLabel.includes("contra branch")) {
            this.displaySearchModal("contra-branch", "ContraBranchID", "ContraBranchName");
          } else if (ariaLabel.includes("contra account")) {
            this.displaySearchModal("contra-account", "ContraAccountID", "ContraAccountName");
          }
        });
      });
    }
  }

  global.LegalExpenseService = LegalExpenseService;
})(window);
