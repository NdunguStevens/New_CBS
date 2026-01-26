(function() {
  'use strict';

  const bankReconciliationAuto = {
    init: async function() {
      await this.loadServices();
      this.cacheElements();
      this.bindEvents();
      console.log('[BankReconciliationAuto] Module initialized successfully');
    },

    loadServices: async function() {
      try {
        console.log('[BankReconciliationAuto] Loading services...');
        
        if (!window.CoreApi) {
          throw new Error('CoreApi not loaded. Please ensure coreApi.js is included.');
        }
        console.log('[BankReconciliationAuto] CoreApi available');

        if (!window.OtherModuleService) {
          throw new Error('OtherModuleService not loaded. Please ensure otherModuleService.js is included.');
        }
        console.log('[BankReconciliationAuto] OtherModuleService available');

        console.log('[BankReconciliationAuto] Services loaded successfully');
      } catch (error) {
        console.error('[BankReconciliationAuto] Error loading services:', error);
        alert('Failed to load required services: ' + error.message);
        throw error;
      }
    },

    cacheElements: function() {
      // Table Action Buttons
      this.alterBtn = document.querySelector('.bra-table-actions .btn:nth-child(1)');
      this.updateBtn = document.querySelector('.bra-table-actions .btn:nth-child(2)');
      this.clearBtn = document.querySelector('.bra-table-actions .btn:nth-child(3)');

      // Right Panel Buttons
      this.viewBtn = document.getElementById('viewBtn');
      this.editBtn = document.getElementById('editBtn');
      this.saveBtn = document.getElementById('saveBtn');
      this.reconcileBtn = document.getElementById('reconcileBtn');
      this.cancelBtn = document.getElementById('cancelBtn');

      // Form Fields
      this.branchIdInput = document.getElementById('branchId');
      this.branchNameInput = document.getElementById('branchName');
      this.glAccountIdInput = document.getElementById('glAccountId');
      this.batchNoInput = document.getElementById('batchNo');
      
      // Behind The Scene Fields
      this.stmtFromDateInput = document.getElementById('stmtFromDate');
      this.stmtToDateInput = document.getElementById('stmtToDate');
      this.bankClosingBalanceInput = document.getElementById('bankClosingBalance');
      this.glClosingBalanceInput = document.getElementById('glClosingBalance');
      
      // Table
      this.resultsTable = document.querySelector('.bra-results-table tbody');
      
      // Select All Checkbox
      this.selectAllCheckbox = document.getElementById('selectAllCheckbox');
    },

    bindEvents: function() {
      if (this.alterBtn) this.alterBtn.addEventListener('click', () => this.handleAlter());
      if (this.updateBtn) this.updateBtn.addEventListener('click', () => this.handleUpdate());
      if (this.clearBtn) this.clearBtn.addEventListener('click', () => this.handleClear());

      if (this.viewBtn) this.viewBtn.addEventListener('click', () => this.handleView());
      if (this.editBtn) this.editBtn.addEventListener('click', () => this.handleEdit());
      if (this.saveBtn) this.saveBtn.addEventListener('click', () => this.handleSave());
      if (this.reconcileBtn) this.reconcileBtn.addEventListener('click', () => this.handleReconcile());
      if (this.cancelBtn) this.cancelBtn.addEventListener('click', () => this.handleCancel());
      
      // Select all checkbox
      if (this.selectAllCheckbox) {
        this.selectAllCheckbox.addEventListener('change', (e) => this.handleSelectAll(e));
      }
    },

    handleSelectAll: function(e) {
      const checkboxes = this.resultsTable.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(checkbox => {
        checkbox.checked = e.target.checked;
      });
      console.log('[BankReconciliationAuto] Select all:', e.target.checked);
    },

    handleSelectAll: function(e) {
      const checkboxes = this.resultsTable.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(checkbox => {
        checkbox.checked = e.target.checked;
      });
      console.log('[BankReconciliationAuto] Select all:', e.target.checked);
    },

    handleAlter: function() {
      console.log('[BankReconciliationAuto] Alter button clicked');
      
      // Ensure select-all checkbox remains visible and enabled
      if (this.selectAllCheckbox) {
        this.selectAllCheckbox.disabled = false;
        this.selectAllCheckbox.style.cursor = 'pointer';
      }
      
      // Enable row checkboxes in Alter mode
      const allCheckboxes = this.resultsTable.querySelectorAll('input[type="checkbox"]');
      allCheckboxes.forEach(checkbox => {
        checkbox.disabled = false;
        checkbox.style.cursor = 'pointer';
      });
      
      // Activate Update, Clear, Cancel buttons
      if (this.updateBtn) {
        this.updateBtn.disabled = false;
        this.updateBtn.style.opacity = '1';
        this.updateBtn.style.cursor = 'pointer';
      }
      if (this.clearBtn) {
        this.clearBtn.disabled = false;
        this.clearBtn.style.opacity = '1';
        this.clearBtn.style.cursor = 'pointer';
      }
      if (this.cancelBtn) {
        this.cancelBtn.disabled = false;
        this.cancelBtn.style.opacity = '1';
        this.cancelBtn.style.cursor = 'pointer';
      }
      
      // Deactivate all other buttons
      if (this.alterBtn) {
        this.alterBtn.disabled = true;
        this.alterBtn.style.opacity = '0.5';
        this.alterBtn.style.cursor = 'not-allowed';
      }
      if (this.viewBtn) {
        this.viewBtn.disabled = true;
        this.viewBtn.style.opacity = '0.5';
        this.viewBtn.style.cursor = 'not-allowed';
      }
      if (this.editBtn) {
        this.editBtn.disabled = true;
        this.editBtn.style.opacity = '0.5';
        this.editBtn.style.cursor = 'not-allowed';
      }
      if (this.saveBtn) {
        this.saveBtn.disabled = true;
        this.saveBtn.style.opacity = '0.5';
        this.saveBtn.style.cursor = 'not-allowed';
      }
      if (this.reconcileBtn) {
        this.reconcileBtn.disabled = true;
        this.reconcileBtn.style.opacity = '0.5';
        this.reconcileBtn.style.cursor = 'not-allowed';
      }
      
      // Enable only main form fields for editing (Behind The Scene fields remain readonly)
      const fieldsToEnable = [
        this.branchIdInput,
        this.glAccountIdInput,
        this.batchNoInput
      ];
      
      fieldsToEnable.forEach(field => {
        if (field) {
          field.removeAttribute('readonly');
          field.removeAttribute('disabled');
          field.style.border = '2px solid #3b82f6'; // Blue border
          field.style.cursor = 'text';
          console.log('[BankReconciliationAuto] Enabled field:', field.id, '- Current value:', field.value);
        }
      });
      
      console.log('[BankReconciliationAuto] Alter mode enabled - Update button enabled');
    },

    handleUpdate: async function() {
      console.log('[BankReconciliationAuto] Update button clicked');
      
      // Check if either select-all checkbox or any row checkbox is selected
      const selectAllChecked = this.selectAllCheckbox?.checked || false;
      const rowCheckboxes = this.resultsTable.querySelectorAll('input[type="checkbox"]:checked');
      
      if (!selectAllChecked && rowCheckboxes.length === 0) {
        alert('Please select a checkbox to update');
        return;
      }
      
      const branchId = this.branchIdInput?.value?.trim();
      const glAccountId = this.glAccountIdInput?.value?.trim();
      const batchNo = this.batchNoInput?.value?.trim();
      const stmtFromDate = this.stmtFromDateInput?.value?.trim();
      const stmtToDate = this.stmtToDateInput?.value?.trim();
      const bankClosingBalance = this.bankClosingBalanceInput?.value?.trim();
      const glClosingBalance = this.glClosingBalanceInput?.value?.trim();

      if (!branchId || !glAccountId) {
        alert('Please enter Branch ID and GL Account ID');
        return;
      }

      console.log('[BankReconciliationAuto] Collected form values:', {
        branchId, glAccountId, batchNo, stmtFromDate, stmtToDate, bankClosingBalance, glClosingBalance,
        selectedRows: checkboxes.length
      });

      try {
        // Build batch detail XML from form data
        const batchDetail = `<BatchDetail>
          <Batch>
            <BatchNo>${batchNo || ''}</BatchNo>
            <StatementFromDate>${stmtFromDate || ''}</StatementFromDate>
            <StatementToDate>${stmtToDate || ''}</StatementToDate>
            <ClosingBalance>${bankClosingBalance || ''}</ClosingBalance>
            <GLClosingBalance>${glClosingBalance || ''}</GLClosingBalance>
          </Batch>
        </BatchDetail>`;

        const requestData = {
          OurBranchID: branchId,
          AccountID: glAccountId,
          BatchDetail: batchDetail
        };

        console.log('[BankReconciliationAuto] Update request data:', requestData);

        const result = await OtherModuleService.editAutoReconciliation(requestData);

        console.log('[BankReconciliationAuto] Update response:', result);

        if (result && result.success) {
          // Enable Save button (in addition to Update, Clear, Cancel)
          if (this.saveBtn) {
            this.saveBtn.disabled = false;
            this.saveBtn.style.opacity = '1';
            this.saveBtn.style.cursor = 'pointer';
          }
          
          // Refresh data from server to show updated values
          await this.handleView();
          console.log('[BankReconciliationAuto] Data refreshed - changes should now be visible');
          alert('Update successful. You can now click Save.');
        } else {
          console.error('[BankReconciliationAuto] Update failed:', result?.message);
        }
      } catch (error) {
        console.error('[BankReconciliationAuto] Error updating:', error);
        alert('Failed to update: ' + error.message);
      }
    },

    handleClear: function() {
      console.log('Clear button clicked');
      
      // Clear only Batch No field
      if (this.batchNoInput) this.batchNoInput.value = '';
      
      // Keep select-all checkbox state as is (don't modify it)
      
      // Set row checkboxes to checked and disabled (cannot be unchecked)
      const checkboxes = this.resultsTable.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(checkbox => {
        checkbox.checked = true;
        checkbox.disabled = true;
        checkbox.style.cursor = 'not-allowed';
      });
      
      // Activate Save, Reconcile, Cancel, and Alter buttons
      if (this.saveBtn) {
        this.saveBtn.disabled = false;
        this.saveBtn.style.opacity = '1';
        this.saveBtn.style.cursor = 'pointer';
      }
      if (this.reconcileBtn) {
        this.reconcileBtn.disabled = false;
        this.reconcileBtn.style.opacity = '1';
        this.reconcileBtn.style.cursor = 'pointer';
      }
      if (this.cancelBtn) {
        this.cancelBtn.disabled = false;
        this.cancelBtn.style.opacity = '1';
        this.cancelBtn.style.cursor = 'pointer';
      }
      if (this.alterBtn) {
        this.alterBtn.disabled = false;
        this.alterBtn.style.opacity = '1';
        this.alterBtn.style.cursor = 'pointer';
      }
      
      // Deactivate View, Edit, Update, Clear buttons
      if (this.viewBtn) {
        this.viewBtn.disabled = true;
        this.viewBtn.style.opacity = '0.5';
        this.viewBtn.style.cursor = 'not-allowed';
      }
      if (this.editBtn) {
        this.editBtn.disabled = true;
        this.editBtn.style.opacity = '0.5';
        this.editBtn.style.cursor = 'not-allowed';
      }
      if (this.updateBtn) {
        this.updateBtn.disabled = true;
        this.updateBtn.style.opacity = '0.5';
        this.updateBtn.style.cursor = 'not-allowed';
      }
      if (this.clearBtn) {
        this.clearBtn.disabled = true;
        this.clearBtn.style.opacity = '0.5';
        this.clearBtn.style.cursor = 'not-allowed';
      }
      
      console.log('Form cleared');
    },

    handleView: async function() {
      console.log('[BankReconciliationAuto] View button clicked');

      const branchId = this.branchIdInput?.value?.trim();
      const glAccountId = this.glAccountIdInput?.value?.trim();
      const batchNo = this.batchNoInput?.value?.trim();

      if (!branchId) {
        console.warn('[BankReconciliationAuto] Branch ID required');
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

        console.log('[BankReconciliationAuto] Request data:', requestData);

        const result = await OtherModuleService.getAutoReconciliation(requestData);

        console.log('[BankReconciliationAuto] API Response:', result);

        if (result && result.success) {
          const data = result.data;
          
          console.log('[BankReconciliationAuto] Response data:', data);
          
          // Check if we have data
          if (!data || (Array.isArray(data.Details) && data.Details.length === 0)) {
            console.warn('[BankReconciliationAuto] No data found');
            return;
          }
          
          this.populateData(data);
        } else {
          const errorMessage = result?.message || 'No data found';
          console.warn('[BankReconciliationAuto] API returned non-success:', errorMessage);
        }
      } catch (error) {
        console.error('[BankReconciliationAuto] Error loading data:', error);
      }
    },

    populateData: function(data) {
      console.log('[BankReconciliationAuto] Populating data:', data);
      
      // If data is an array, use first item, otherwise use data directly
      const record = Array.isArray(data) ? data[0] : (data.Details && data.Details[0]) || data;
      
      console.log('[BankReconciliationAuto] Record to populate:', record);
      console.log('[BankReconciliationAuto] Record keys:', Object.keys(record));
      
      // Populate Behind The Scene fields
      if (this.stmtFromDateInput && record.StatementFromDate) {
        this.stmtFromDateInput.value = String(record.StatementFromDate).split('T')[0];
      }
      if (this.stmtToDateInput && record.StatementToDate) {
        this.stmtToDateInput.value = String(record.StatementToDate).split('T')[0];
      }
      if (this.bankClosingBalanceInput && record.ClosingBalance !== undefined) {
        this.bankClosingBalanceInput.value = record.ClosingBalance;
      }
      if (this.glClosingBalanceInput && record.GLClosingBalance !== undefined) {
        this.glClosingBalanceInput.value = record.GLClosingBalance;
      }
      
      // Populate table with batch records
      this.populateTable(data.Details || [data]);
    },

    populateTable: function(batches) {
      if (!this.resultsTable) {
        console.error('[BankReconciliationAuto] Results table not found');
        return;
      }

      if (!batches || batches.length === 0) {
        this.resultsTable.innerHTML = '<tr><td colspan="7" class="text-muted text-center py-4">No records to display.</td></tr>';
        return;
      }

      console.log('[BankReconciliationAuto] Populating table with', batches.length, 'records');
      console.log('[BankReconciliationAuto] First batch record:', batches[0]);
      console.log('[BankReconciliationAuto] Batch record keys:', Object.keys(batches[0]));

      this.resultsTable.innerHTML = batches.map((batch, index) => {
        const batchNo = batch.BatchNo || '';
        const accountID = batch.AccountID || '';
        const glName = batch.GLName || '';
        const stmtFromDate = batch.StatementFromDate ? String(batch.StatementFromDate).split('T')[0] : '';
        const stmtToDate = batch.StatementToDate ? String(batch.StatementToDate).split('T')[0] : '';
        const closingBalance = batch.ClosingBalance || 0;
        
        if (index === 0) {
          console.log('[BankReconciliationAuto] Sample batch - BatchNo:', batchNo, 'AccountID:', accountID, 'GLName:', glName, 'ClosingBalance:', closingBalance);
        }
        
        return `
          <tr>
            <td><input type="checkbox" class="row-checkbox" data-batch-no="${batchNo}" data-account-id="${accountID}" /></td>
            <td>${batchNo}</td>
            <td>${accountID}</td>
            <td>${glName}</td>
            <td>${stmtFromDate}</td>
            <td>${stmtToDate}</td>
            <td>${closingBalance}</td>
          </tr>
        `;
      }).join('');
      
      console.log('[BankReconciliationAuto] Table populated successfully');
    },

    handleEdit: function() {
      console.log('[BankReconciliationAuto] Edit button clicked');
      
      // Enable select-all checkbox
      if (this.selectAllCheckbox) {
        this.selectAllCheckbox.style.cursor = 'pointer';
        this.selectAllCheckbox.disabled = false;
      }
      
      // Show row checkboxes but disable them (only enabled after Alter)
      const checkboxes = this.resultsTable.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(checkbox => {
        checkbox.style.cursor = 'not-allowed';
        checkbox.disabled = true;
        checkbox.checked = true; // Check all by default
      });
      
      // Activate Alter, Save, and Cancel buttons
      if (this.alterBtn) {
        this.alterBtn.disabled = false;
        this.alterBtn.style.opacity = '1';
        this.alterBtn.style.cursor = 'pointer';
      }
      if (this.saveBtn) {
        this.saveBtn.disabled = false;
        this.saveBtn.style.opacity = '1';
        this.saveBtn.style.cursor = 'pointer';
      }
      if (this.cancelBtn) {
        this.cancelBtn.disabled = false;
        this.cancelBtn.style.opacity = '1';
        this.cancelBtn.style.cursor = 'pointer';
      }
      
      // Deactivate Update, Clear, View, Edit, Reconcile buttons
      if (this.updateBtn) {
        this.updateBtn.disabled = true;
        this.updateBtn.style.opacity = '0.5';
        this.updateBtn.style.cursor = 'not-allowed';
      }
      if (this.clearBtn) {
        this.clearBtn.disabled = true;
        this.clearBtn.style.opacity = '0.5';
        this.clearBtn.style.cursor = 'not-allowed';
      }
      if (this.viewBtn) {
        this.viewBtn.disabled = true;
        this.viewBtn.style.opacity = '0.5';
        this.viewBtn.style.cursor = 'not-allowed';
      }
      if (this.editBtn) {
        this.editBtn.disabled = true;
        this.editBtn.style.opacity = '0.5';
        this.editBtn.style.cursor = 'not-allowed';
      }
      if (this.reconcileBtn) {
        this.reconcileBtn.disabled = true;
        this.reconcileBtn.style.opacity = '0.5';
        this.reconcileBtn.style.cursor = 'not-allowed';
      }
      
      // Enable only main form fields for editing (Behind The Scene fields remain readonly)
      const fieldsToEnable = [
        this.branchIdInput,
        this.glAccountIdInput,
        this.batchNoInput
      ];
      
      fieldsToEnable.forEach(field => {
        if (field) {
          field.removeAttribute('readonly');
          field.removeAttribute('disabled');
          field.style.border = '2px solid #3b82f6'; // Blue border
          field.style.cursor = 'text';
          console.log('[BankReconciliationAuto] Enabled field:', field.id, '- Current value:', field.value);
        }
      });
      
      console.log('[BankReconciliationAuto] Edit mode enabled - Checkboxes visible, Alter button enabled, Update/Save disabled');
    },

    handleSave: async function() {
      console.log('[BankReconciliationAuto] Save button clicked');

      const branchId = this.branchIdInput?.value?.trim();
      const glAccountId = this.glAccountIdInput?.value?.trim();
      const batchNo = this.batchNoInput?.value?.trim();
      const stmtFromDate = this.stmtFromDateInput?.value?.trim();
      const stmtToDate = this.stmtToDateInput?.value?.trim();
      const bankClosingBalance = this.bankClosingBalanceInput?.value?.trim();
      const glClosingBalance = this.glClosingBalanceInput?.value?.trim();

      if (!branchId || !glAccountId) {
        alert('Please enter Branch ID and GL Account ID');
        return;
      }

      console.log('[BankReconciliationAuto] Collected form values:', {
        branchId, glAccountId, batchNo, stmtFromDate, stmtToDate, bankClosingBalance, glClosingBalance
      });

      try {
        // Build batch detail XML from form data
        const batchDetail = `<BatchDetail>
          <Batch>
            <BatchNo>${batchNo || ''}</BatchNo>
            <StatementFromDate>${stmtFromDate || ''}</StatementFromDate>
            <StatementToDate>${stmtToDate || ''}</StatementToDate>
            <ClosingBalance>${bankClosingBalance || ''}</ClosingBalance>
            <GLClosingBalance>${glClosingBalance || ''}</GLClosingBalance>
          </Batch>
        </BatchDetail>`;

        const requestData = {
          OurBranchID: branchId,
          AccountID: glAccountId,
          BatchDetail: batchDetail
        };

        console.log('[BankReconciliationAuto] Save request data:', requestData);

        const result = await OtherModuleService.editAutoReconciliation(requestData);

        console.log('[BankReconciliationAuto] Save response:', result);

        if (result && result.success) {
          this.setFieldsReadonly();
          // Refresh data from server to show saved values
          await this.handleView();
          console.log('[BankReconciliationAuto] Data refreshed - changes should now be visible');
          alert('Saved successfully');
        } else {
          console.error('[BankReconciliationAuto] Save failed:', result?.message);
        }
      } catch (error) {
        console.error('[BankReconciliationAuto] Error saving:', error);
        alert('Failed to save: ' + error.message);
      }
    },

    handleReconcile: async function() {
      console.log('[BankReconciliationAuto] Reconcile button clicked');

      const branchId = this.branchIdInput?.value?.trim();
      const glAccountId = this.glAccountIdInput?.value?.trim();
      const batchNo = this.batchNoInput?.value?.trim();

      if (!branchId || !glAccountId || !batchNo) {
        alert('Please enter Branch ID, GL Account ID, and Batch No.');
        return;
      }

      try {
        // TODO: Implement reconciliation logic
        // This might involve calling a different API endpoint
        console.log('[BankReconciliationAuto] Reconciliation process started');
        
        // Clear the table after reconciliation
        if (this.resultsTable) {
          this.resultsTable.innerHTML = '<tr><td colspan="7" class="text-muted text-center py-4">No records to display.</td></tr>';
        }
        
        console.log('[BankReconciliationAuto] Table cleared after reconciliation');
        alert('Reconciliation completed');
      } catch (error) {
        console.error('[BankReconciliationAuto] Error during reconciliation:', error);
        alert('Reconciliation failed: ' + error.message);
      }
    },

    handleCancel: function() {
      console.log('[BankReconciliationAuto] Cancel button clicked');
      
      // Clear all form fields
      if (this.branchIdInput) this.branchIdInput.value = '';
      if (this.branchNameInput) this.branchNameInput.value = '';
      if (this.glAccountIdInput) this.glAccountIdInput.value = '';
      if (this.batchNoInput) this.batchNoInput.value = '';
      if (this.stmtFromDateInput) this.stmtFromDateInput.value = '';
      if (this.stmtToDateInput) this.stmtToDateInput.value = '';
      if (this.bankClosingBalanceInput) this.bankClosingBalanceInput.value = '';
      if (this.glClosingBalanceInput) this.glClosingBalanceInput.value = '';
      
      // Clear table
      if (this.resultsTable) {
        this.resultsTable.innerHTML = '<tr><td colspan="6" class="text-muted text-center py-4">No records to display.</td></tr>';
      }
      
      // Set fields back to readonly
      this.setFieldsReadonly();
      
      console.log('[BankReconciliationAuto] Form cleared and reset to readonly mode');
    },

    setFieldsReadonly: function() {
      const fieldsToDisable = [
        this.stmtFromDateInput,
        this.stmtToDateInput,
        this.bankClosingBalanceInput,
        this.glClosingBalanceInput
      ];
      
      fieldsToDisable.forEach(field => {
        if (field) {
          field.setAttribute('readonly', 'readonly');
          field.style.backgroundColor = '';
          field.style.border = '';
          field.style.cursor = '';
          console.log('[BankReconciliationAuto] Set field to readonly:', field.id);
        }
      });
    }
  };

  // Initialize on document ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      bankReconciliationAuto.init();
    });
  } else {
    bankReconciliationAuto.init();
  }

  // Expose to global scope if needed
  window.BankReconciliationAuto = bankReconciliationAuto;
})();
