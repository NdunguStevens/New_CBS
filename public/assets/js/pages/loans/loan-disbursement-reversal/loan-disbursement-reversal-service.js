(function (global) {
  class LoanDisbursementReversalService {
    constructor() {
      this.eventType = "None";
      this.moduleID = "4555"; // Loan / Disbursement - Reversal
      this.dynamicValues = {};
      this.searchModal = null;
      this.searchModalReady = this.ensureSearchModal();
    }

    ensureSearchModal() {
      if (global.SearchModal) {
        this.searchModal = new global.SearchModal({
          prefix: 'ldr',
          moduleID: this.moduleID,
          getOperatorId: () => this.getOperatorId(),
          getOurBranchId: () => this.getOurBranchId(),
          onError: (msg) => console.error('[LoanDisbursementReversal]', msg)
        });
        return Promise.resolve();
      }

      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = '/assets/js/shared/search-modal.js';
        script.onload = () => {
          if (global.SearchModal) {
            this.searchModal = new global.SearchModal({
              prefix: 'ldr',
              moduleID: this.moduleID,
              getOperatorId: () => this.getOperatorId(),
              getOurBranchId: () => this.getOurBranchId(),
              onError: (msg) => console.error('[LoanDisbursementReversal]', msg)
            });
            resolve();
          } else {
            reject(new Error('SearchModal not found after load'));
          }
        };
        script.onerror = () => reject(new Error('Failed to load search-modal.js'));
        document.head.appendChild(script);
      });
    }

    getSearchFields(tableID) {
      const fields = {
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
      return fields[tableID] || [{ name: 'ID', label: 'ID', column: 'ID' }];
    }

    async openSearch(fieldName, tableID, whereStmt, onSelect) {
      await this.searchModalReady;
      const resolvedWhere = this.resolvePlaceholders(whereStmt);
      this.searchModal.open({
        tableID,
        whereStmt: resolvedWhere,
        searchFields: this.getSearchFields(tableID),
        onSelect
      });
    }

    setEventType(value) {
      this.eventType = value || "None";
    }

    getEventType() {
      return this.eventType || "None";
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
      const field = document.getElementById("BranchID");
      return field?.value?.trim?.() || this.getDynamicValue("BranchID") || "";
    }

    resolvePlaceholders(stmt) {
      let resolved = stmt;
      resolved = resolved.replace(/\$BranchID\$/g, this.getOurBranchId());
      resolved = resolved.replace(/\$ClientID\$/g, this.getDynamicValue("ClientID") || "");
      resolved = resolved.replace(/\$AccountID\$/g, this.getDynamicValue("AccountID") || "");
      return resolved;
    }

    async searchBranches() {
      await this.openSearch('BranchID', 'BranchID', '', (record) => {
        const branchField = document.getElementById('BranchID');
        if (branchField) {
          branchField.value = record.OurBranchID || record.BranchID || '';
          this.setDynamicValue('BranchID', branchField.value);
        }
        
        const nameField = document.getElementById('BranchName');
        if (nameField && record.BranchName) {
          nameField.value = record.BranchName;
        }
      });
    }

    async searchClients(branchID) {
      this.setDynamicValue('BranchID', branchID || this.getOurBranchId());
      await this.openSearch('ClientID', 'ClientAccountID', "ProductTypeID='LN' AND OurBranchID = $BranchID$", (record) => {
        const clientField = document.getElementById('ClientID');
        if (clientField) {
          clientField.value = record.ClientID || '';
          this.setDynamicValue('ClientID', clientField.value);
        }
        
        const nameField = document.getElementById('ClientName');
        if (nameField && record.ClientName) {
          nameField.value = record.ClientName;
        }
      });
    }

    async searchAccounts(branchID, clientID) {
      this.setDynamicValue('BranchID', branchID || this.getOurBranchId());
      this.setDynamicValue('ClientID', clientID || '');
      await this.openSearch('AccountID', 'LoanID', "ProductTypeID='LN' AND ClientID = $ClientID$ AND OurBranchID = $BranchID$", (record) => {
        const accountField = document.getElementById('AccountID');
        if (accountField) {
          accountField.value = record.AccountID || '';
          this.setDynamicValue('AccountID', accountField.value);
        }
        
        const nameField = document.getElementById('AccountName');
        if (nameField && record.AccountName) {
          nameField.value = record.AccountName;
        }
      });
    }

    initializeLookupButtons() {
      const form = document.getElementById("loanDisbursementReversalForm");
      if (!form) return;

      const lookupMap = [
        { selector: '[data-lookup="branch"]', handler: () => this.searchBranches() },
        { selector: '[data-lookup="client"]', handler: () => {
          const branchID = document.getElementById("BranchID")?.value?.trim?.() || "";
          this.searchClients(branchID);
        }},
        { selector: '[data-lookup="account"]', handler: () => {
          const branchID = document.getElementById("BranchID")?.value?.trim?.() || "";
          const clientID = document.getElementById("ClientID")?.value?.trim?.() || "";
          this.searchAccounts(branchID, clientID);
        }}
      ];

      lookupMap.forEach(({ selector, handler }) => {
        const btn = form.querySelector(selector);
        if (btn) {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            handler();
          });
        }
      });
    }
  }

  global.LoanDisbursementReversalService = new LoanDisbursementReversalService();
})(window);
