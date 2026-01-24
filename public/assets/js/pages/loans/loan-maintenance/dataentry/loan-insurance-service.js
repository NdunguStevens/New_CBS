(function (global) {
  class LoanInsuranceService {
    constructor() {
      this.moduleID = "4320"; // Loan Insurance
      this.dynamicValues = {};
      this.searchModal = null;
      this.searchModalReady = this.ensureSearchModal();
    }

    ensureSearchModal() {
      if (global.SearchModal) {
        this.searchModal = new global.SearchModal({
          prefix: 'lins',
          moduleID: this.moduleID,
          getOperatorId: () => this.getOperatorId(),
          getOurBranchId: () => '',
          onError: (msg) => console.error('[LoanInsurance]', msg)
        });
        return Promise.resolve();
      }

      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = '/assets/js/shared/search-modal.js';
        script.onload = () => {
          if (global.SearchModal) {
            this.searchModal = new global.SearchModal({
              prefix: 'lins',
              moduleID: this.moduleID,
              getOperatorId: () => this.getOperatorId(),
              getOurBranchId: () => '',
              onError: (msg) => console.error('[LoanInsurance]', msg)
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
        'INSURANCE_POLICY': [
          { name: 'PolicyNo', label: 'Policy No', column: 'PolicyNo' },
          { name: 'PolicyName', label: 'Policy Name', column: 'PolicyName' }
        ],
        'INSURANCE_COMPANY': [
          { name: 'CompanyID', label: 'Company ID', column: 'CompanyID' },
          { name: 'CompanyName', label: 'Company Name', column: 'CompanyName' }
        ]
      };
      return fields[tableID] || [{ name: 'ID', label: 'ID', column: 'ID' }];
    }

    async openSearch(fieldName, tableID, whereStmt, onSelect) {
      await this.searchModalReady;
      this.searchModal.open({
        tableID,
        whereStmt: whereStmt || '',
        searchFields: this.getSearchFields(tableID),
        onSelect
      });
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

    async searchPolicies() {
      await this.openSearch('PolicyNo', 'INSURANCE_POLICY', 'IsActive=1', (record) => {
        const policyField = document.querySelector('.lins-shell #PolicyNo');
        if (policyField) {
          policyField.value = record.PolicyNo || '';
          this.setDynamicValue('PolicyNo', policyField.value);
        }
        
        const nameField = document.querySelector('.lins-shell #PolicyName');
        if (nameField && record.PolicyName) {
          nameField.value = record.PolicyName;
        }
      });
    }

    async searchCompanies() {
      await this.openSearch('CompanyID', 'INSURANCE_COMPANY', 'IsActive=1', (record) => {
        const companyField = document.querySelector('.lins-shell #CompanyID');
        if (companyField) {
          companyField.value = record.CompanyID || '';
          this.setDynamicValue('CompanyID', companyField.value);
        }
        
        const nameField = document.querySelector('.lins-shell #CompanyName');
        if (nameField && record.CompanyName) {
          nameField.value = record.CompanyName;
        }
      });
    }

    initializeLookupButtons() {
      const lookupMap = [
        { selector: '[data-lookup="policy"]', handler: () => this.searchPolicies() },
        { selector: '[data-lookup="company"]', handler: () => this.searchCompanies() }
      ];

      lookupMap.forEach(({ selector, handler }) => {
        const btn = document.querySelector(`.lins-shell ${selector}`);
        if (btn) {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            handler();
          });
        }
      });
    }
  }

  global.LoanInsuranceService = new LoanInsuranceService();
})(window);
