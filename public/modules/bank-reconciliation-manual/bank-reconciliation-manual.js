(function() {
  'use strict';

  const bankReconciliationManual = {
    init: async function() {
      await this.loadServices();
      this.cacheElements();
      this.bindEvents();
      console.log('[BankReconciliationManual] Module initialized successfully');
    },

    loadServices: async function() {
      try {
        console.log('[BankReconciliationManual] Loading services...');
        
        if (!window.CoreApi) {
          throw new Error('CoreApi not loaded. Please ensure coreApi.js is included.');
        }
        console.log('[BankReconciliationManual] CoreApi available');

        if (!window.OtherModuleService) {
          throw new Error('OtherModuleService not loaded. Please ensure otherModuleService.js is included.');
        }
        console.log('[BankReconciliationManual] OtherModuleService available');

        console.log('[BankReconciliationManual] Services loaded successfully');
      } catch (error) {
        console.error('[BankReconciliationManual] Error loading services:', error);
        alert('Failed to load required services: ' + error.message);
        throw error;
      }
    },

    cacheElements: function() {
      // Query Form Fields
      this.branchIdInput = document.querySelector('input[data-field="branchId"]');
      this.glAccountIdInput = document.querySelector('input[data-field="glAccountId"]');
      this.batchNoInput = document.querySelector('input[data-field="batchNo"]');

      // Summary Fields
      this.glTrxAmountInput = document.querySelector('input[data-field="glTrxAmount"]');
      this.bankTrxAmountInput = document.querySelector('input[data-field="bankTrxAmount"]');
      this.differenceInput = document.querySelector('input[data-field="difference"]');

      // Tables
      const allTables = document.querySelectorAll('.table tbody');
      this.glTransactionTable = allTables[0]; // First table (GL Transaction)
      this.bankTransactionTable = allTables[1]; // Second table (Bank Account Transaction)

      // Action Buttons
      this.viewBtn = document.querySelector('[data-action="view"]');
      this.editBtn = document.querySelector('[data-action="edit"]');
      this.saveBtn = document.querySelector('[data-action="save"]');
      this.reconcileBtn = document.querySelectorAll('[data-action="reconcile"]');
      this.cancelBtn = document.querySelector('[data-action="cancel"]');

      // Search Buttons
      this.searchBranchBtn = document.querySelector('[data-action="searchBranch"]');
      this.searchGLAccountBtn = document.querySelector('[data-action="searchGLAccount"]');
      this.searchBatchBtn = document.querySelector('[data-action="searchBatch"]');
    },

    bindEvents: function() {
      if (this.viewBtn) this.viewBtn.addEventListener('click', () => this.handleView());
      if (this.editBtn) this.editBtn.addEventListener('click', () => this.handleEdit());
      if (this.saveBtn) this.saveBtn.addEventListener('click', () => this.handleSave());
      if (this.reconcileBtn) {
        this.reconcileBtn.forEach(btn => {
          btn.addEventListener('click', () => this.handleReconcile());
        });
      }
      if (this.cancelBtn) this.cancelBtn.addEventListener('click', () => this.handleCancel());

      // Search button events
      if (this.searchBranchBtn) this.searchBranchBtn.addEventListener('click', () => this.handleSearchBranch());
      if (this.searchGLAccountBtn) this.searchGLAccountBtn.addEventListener('click', () => this.handleSearchGLAccount());
      if (this.searchBatchBtn) this.searchBatchBtn.addEventListener('click', () => this.handleSearchBatch());
    },

    handleView: async function() {
      console.log('[BankReconciliationManual] View button clicked');

      const branchId = this.branchIdInput?.value?.trim();
      const glAccountId = this.glAccountIdInput?.value?.trim();
      const batchNo = this.batchNoInput?.value?.trim();

      if (!branchId) {
        alert('Please enter Branch ID');
        this.branchIdInput?.focus();
        return;
      }

      try {
        const requestData = {
          BankID: '00',
          OurBranchID: branchId,
          AccountID: glAccountId || '',
          BatchNo: batchNo || '',
          OperatorID: 'CSADM'
        };

        console.log('[BankReconciliationManual] Request data:', requestData);

        const result = await OtherModuleService.getBankReconManual(requestData);

        console.log('[BankReconciliationManual] API Response:', result);

        if (result && result.success) {
          const data = result.data;
          
          console.log('[BankReconciliationManual] Response data structure:', data);
          console.log('[BankReconciliationManual] Details array:', data.Details);
          console.log('[BankReconciliationManual] Details01 array:', data.Details01);
          
          // Check if both Details and Details01 are empty
          const hasGLData = data.Details && Array.isArray(data.Details) && data.Details.length > 0;
          const hasBankData = data.Details01 && Array.isArray(data.Details01) && data.Details01.length > 0;
          
          if (!hasGLData && !hasBankData) {
            alert('No data found for the specified criteria');
            console.warn('[BankReconciliationManual] No transaction data found');
            return;
          }
          
          this.populateData(data);
          alert('Bank reconciliation manual data loaded successfully');
        } else {
          const errorMessage = result?.message || 'No data found';
          console.warn('[BankReconciliationManual] API returned non-success:', errorMessage);
          alert(errorMessage);
        }
      } catch (error) {
        console.error('[BankReconciliationManual] Error loading data:', error);
        alert('Failed to load bank reconciliation manual data: ' + error.message);
      }
    },

    populateData: function(data) {
      console.log('[BankReconciliationManual] Populating data:', data);
      
      // Populate GL Transaction table (Details)
      if (data.Details && Array.isArray(data.Details)) {
        this.populateGLTable(data.Details);
      }

      // Populate Bank Transaction table (Details01)
      if (data.Details01 && Array.isArray(data.Details01)) {
        this.populateBankTable(data.Details01);
      }

      // Calculate and populate summary fields
      const glTotal = this.calculateTotal(data.Details, 'LocalAmount');
      const bankTotal = this.calculateTotal(data.Details01, 'TransactionAmount');
      const difference = glTotal - bankTotal;

      if (this.glTrxAmountInput) {
        this.glTrxAmountInput.value = glTotal.toFixed(2);
      }
      if (this.bankTrxAmountInput) {
        this.bankTrxAmountInput.value = bankTotal.toFixed(2);
      }
      if (this.differenceInput) {
        this.differenceInput.value = difference.toFixed(2);
      }
    },

    calculateTotal: function(array, field) {
      if (!array || !Array.isArray(array)) return 0;
      return array.reduce((sum, item) => sum + (parseFloat(item[field]) || 0), 0);
    },

    populateGLTable: function(transactions) {
      if (!this.glTransactionTable) {
        console.error('[BankReconciliationManual] GL Transaction table not found');
        return;
      }

      if (!transactions || transactions.length === 0) {
        this.glTransactionTable.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 8px; border: none; color: #64748b; font-size: 0.8rem;">No records to display.</td></tr>';
        return;
      }

      console.log('[BankReconciliationManual] Populating GL table with', transactions.length, 'records');
      console.log('[BankReconciliationManual] First GL transaction:', transactions[0]);

      this.glTransactionTable.innerHTML = transactions.map((trx, index) => {
        // Use actual GL field names from API response
        const chequeID = trx.ChequeID !== undefined && trx.ChequeID !== null ? trx.ChequeID : '';
        const date = ''; // GL response doesn't include transaction date, only ClearDate
        const clearDate = trx.ClearDate || '';
        const transactionType = trx.TrxType || '';
        const localAmount = trx.LocalAmount !== undefined && trx.LocalAmount !== null ? trx.LocalAmount : 0;
        const referenceNo = trx.ReferenceNo || '';
        const description = trx.TrxDescription || '';
        
        if (index === 0) {
          console.log('[BankReconciliationManual] GL Sample - ChequeID:', chequeID, 'ClearDate:', clearDate, 'Description:', description, 'LocalAmount:', localAmount);
        }
        
        return `
          <tr>
            <td style="padding: 8px; border: none;"><input type="checkbox" /></td>
            <td style="padding: 8px; border: none;">${chequeID}</td>
            <td style="padding: 8px; border: none;">${date}</td>
            <td style="padding: 8px; border: none;">${clearDate ? String(clearDate).split('T')[0] : ''}</td>
            <td style="padding: 8px; border: none;">${transactionType}</td>
            <td style="padding: 8px; border: none; text-align: right;">${localAmount}</td>
            <td style="padding: 8px; border: none;">${referenceNo}</td>
            <td style="padding: 8px; border: none;">${description}</td>
          </tr>
        `;
      }).join('');
      
      console.log('[BankReconciliationManual] GL table populated successfully');
    },

    populateBankTable: function(transactions) {
      if (!this.bankTransactionTable) {
        console.error('[BankReconciliationManual] Bank Transaction table not found');
        return;
      }

      if (!transactions || transactions.length === 0) {
        this.bankTransactionTable.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 8px; border: none; color: #64748b; font-size: 0.8rem;">No records to display.</td></tr>';
        return;
      }

      console.log('[BankReconciliationManual] Populating Bank table with', transactions.length, 'records');
      console.log('[BankReconciliationManual] First Bank record:', transactions[0]);
      console.log('[BankReconciliationManual] Bank record keys:', Object.keys(transactions[0]));

      this.bankTransactionTable.innerHTML = transactions.map((trx, index) => {
        if (index === 0) console.log('[BankReconciliationManual] Bank available fields:', Object.keys(trx));
        
        const chequeID = trx.ChequeID !== undefined && trx.ChequeID !== null ? trx.ChequeID : '';
        const transaction = trx.TrxDate || trx.TransactionDate || trx.Date || '';
        const transactionType = trx.TrxType || trx.TransactionType || trx.Type || '';
        const transactionAmount = trx.TrxAmount !== undefined && trx.TrxAmount !== null ? trx.TrxAmount : (trx.TransactionAmount !== undefined && trx.TransactionAmount !== null ? trx.TransactionAmount : 0);
        const referenceNo = trx.ReferenceNo || trx.RefNo || trx.Reference || trx.ReferenceNumber || '';
        const narration = trx.Narration || trx.Description || trx.Remarks || trx.Details || '';
        
        return `
          <tr>
            <td style="padding: 8px; border: none;"><input type="checkbox" /></td>
            <td style="padding: 8px; border: none;">${chequeID}</td>
            <td style="padding: 8px; border: none;">${transaction ? (String(transaction).includes('T') ? String(transaction).split('T')[0] : transaction) : ''}</td>
            <td style="padding: 8px; border: none;">${transactionType}</td>
            <td style="padding: 8px; border: none; text-align: right;">${transactionAmount}</td>
            <td style="padding: 8px; border: none;">${referenceNo}</td>
            <td style="padding: 8px; border: none;">${narration}</td>
          </tr>
        `;
      }).join('');
      
      console.log('[BankReconciliationManual] Bank table populated successfully');
    },

    handleEdit: function() {
      console.log('Edit button clicked');
      // Implement edit functionality
    },

    handleSave: function() {
      console.log('Save button clicked');
      // Implement save functionality
    },

    handleReconcile: function() {
      console.log('Reconcile button clicked');
      // Implement reconcile functionality
    },

    handleCancel: function() {
      console.log('Cancel button clicked');
      // Implement cancel functionality
    },

    handleSearchBranch: function() {
      console.log('Search Branch button clicked');
      // Implement search branch functionality
    },

    handleSearchGLAccount: function() {
      console.log('Search GL Account button clicked');
      // Implement search GL account functionality
    },

    handleSearchBatch: function() {
      console.log('Search Batch button clicked');
      // Implement search batch functionality
    }
  };

  // Initialize on document ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      bankReconciliationManual.init();
    });
  } else {
    bankReconciliationManual.init();
  }

  // Expose to global scope if needed
  window.BankReconciliationManual = bankReconciliationManual;
})();
