// GL Sub Type Group Module - Event Handlers and Functionality
console.log('🚀 GL Sub Type Group module script loaded!');

(function() {
  'use strict';

  console.log('🚀 GL Sub Type Group IIFE executing...');

  // Service references
  let GeneralLedgerService = null;
  let LookupService = null;

  // State management
  let currentMode = 'view'; // 'view', 'edit', 'new'
  let currentData = [];
  let selectedRecord = null;

  // Utility functions
  const id = (elementId) => document.getElementById(elementId);
  const qs = (selector) => document.querySelector(selector);

  // Toast notification
  function toast(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // TODO: Integrate with actual toast system
  }

  // Logger
  function log(message, data = null) {
    console.log(`[GL Sub Type Group] ${message}`, data || '');
  }

  // Format date helper
  function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
  }

  /**
   * Initialize module
   */
  async function initializeGLSubTypeGroup() {
    try {
      console.log('🔧 Initializing GL Sub Type Group module...');
      
      // Access services from global scope
      if (typeof window.GeneralLedgerService !== 'undefined') {
        GeneralLedgerService = window.GeneralLedgerService;
        console.log('✅ GeneralLedgerService loaded successfully:', GeneralLedgerService);
      } else {
        console.error('❌ GeneralLedgerService not found on window object!');
        toast('GeneralLedgerService not available', 'error');
        return;
      }
      
      if (typeof window.LookupService !== 'undefined') {
        LookupService = window.LookupService;
        console.log('✅ LookupService loaded successfully:', LookupService);
      } else {
        console.error('❌ LookupService not found on window object!');
      }
      
      // Load Account Types
      await loadAccountTypes();
      
      // Set up Account Type change listener
      const accountTypeSelect = id('accountTypeSelect');
      if (accountTypeSelect) {
        console.log('✅ Account Type select found, attaching listener');
        accountTypeSelect.addEventListener('change', handleAccountTypeChange);
      } else {
        console.error('❌ Account Type select not found!');
      }
      
      console.log('✅ Module initialized');
    } catch (error) {
      console.error('❌ Error initializing GL Sub Type Group:', error);
      toast('Failed to initialize module', 'error');
    }
  }

  /**
   * Load Account Types from system codes
   */
  async function loadAccountTypes() {
    try {
      console.log('🔍 Loading Account Types from system codes...');
      
      if (!LookupService) {
        console.warn('⚠️ LookupService not available, using hardcoded options');
        return;
      }
      
      // Get Account Types from system codes
      const accountTypes = await LookupService.getSystemCodeOptions('GLAccountTypeID');
      console.log('✅ Account Types loaded:', accountTypes);
      
      const accountTypeSelect = id('accountTypeSelect');
      if (!accountTypeSelect) {
        console.error('❌ Account Type select not found!');
        return;
      }
      
      // Clear existing options except the first "--Select--" option
      accountTypeSelect.innerHTML = '<option value="">--Select--</option>';
      
      // Populate dropdown with account types
      accountTypes.forEach(type => {
        const option = document.createElement('option');
        option.value = type.value;
        option.textContent = type.label;
        accountTypeSelect.appendChild(option);
      });
      
      console.log('✅ Account Type dropdown populated with', accountTypes.length, 'options');
    } catch (error) {
      console.error('❌ Error loading account types:', error);
    }
  }

  /**
   * Handle Account Type change
   */
  async function handleAccountTypeChange(event) {
    const accountTypeId = event.target.value;
    
    if (!accountTypeId || accountTypeId === '--Select--') {
      clearForm();
      return;
    }

    log(`Account type changed to: ${accountTypeId}`);
    // Clear grid - data will only load when View button is clicked
    clearForm();
    currentData = [];
    populateTable([]);
  }

  /**
   * Get session data from localStorage
   */
  function getSessionData() {
    const sessionData = {
      BankID: localStorage.getItem('BankID') || '',
      BranchID: localStorage.getItem('BranchID') || '',
      OperatorID: localStorage.getItem('OperatorID') || ''
    };
    
    // Warn if session data is missing
    if (!sessionData.BankID || !sessionData.BranchID || !sessionData.OperatorID) {
      console.warn('⚠️ Missing session data in localStorage. Please ensure you are logged in.');
      console.warn('Current localStorage values:', {
        BankID: sessionData.BankID || '(empty)',
        BranchID: sessionData.BranchID || '(empty)',
        OperatorID: sessionData.OperatorID || '(empty)'
      });
    }
    
    return sessionData;
  }

  /**
   * Load GL Type Group data from API (called by View button and Account Type change)
   */
  async function loadSubAccountTypes() {
    try {
      // Ensure service is loaded
      if (!GeneralLedgerService) {
        console.warn('⚠️ GeneralLedgerService not loaded yet, attempting to load...');
        await initializeGLSubTypeGroup();
        
        if (!GeneralLedgerService) {
          console.error('❌ Failed to load GeneralLedgerService');
          toast('Service not available. Please refresh the page.', 'error');
          return;
        }
      }

      const sessionData = getSessionData();
      const accountTypeId = id('accountTypeSelect')?.value;

      console.log('🔍 Session Data:', sessionData);
      console.log('🔍 Account Type ID:', accountTypeId);

      if (!accountTypeId || accountTypeId === '--Select--') {
        toast('Please select an Account Type', 'warning');
        return;
      }

      log('Loading GL Type Group data...', { accountTypeId });

      const requestData = {
        BankID: sessionData.BankID,
        OurBranchID: sessionData.BranchID,
        GLAccountTypeID: accountTypeId,
        OperatorID: sessionData.OperatorID
      };

      console.log('📤 Request Data:', requestData);

      const result = await GeneralLedgerService.getGLTypeGroup(requestData);

      console.log('📥 Full API Response:', result);
      console.log('📥 Response data:', result.data);
      console.log('📥 Details:', result.data?.Details);
      console.log('📥 Details01:', result.data?.Details01);

      if (result.success && result.data) {
        // Extract data from Details01 array (GL Type Group data is in Details01)
        let data = result.data.Details01 || result.data.Details || [];
        
        console.log('✅ Extracted data:', data);
        console.log('✅ Data length:', data.length);
        console.log('✅ First item:', data[0]);
        
        currentData = data;
        populateTable(data);
        
        if (data.length === 0) {
          toast('No GL Type Group records found for this account type.', 'warning');
          log('No GL Type Group records found');
        } else {
          toast(`Loaded ${data.length} record(s)`, 'success');
          log('GL Type Group data loaded successfully');
        }
      } else {
        console.error('❌ API call failed:', result.message);
        toast(result.message || 'Failed to load data', 'error');
        currentData = [];
        populateTable([]);
      }
    } catch (error) {
      console.error('❌ Error loading GL Type Group data:', error);
      toast('Error loading data', 'error');
      currentData = [];
      populateTable([]);
    }
  }

  /**
   * Populate table with data
   */
  function populateTable(data) {
    const tbody = id('glTypeGroupTableBody');
    console.log('📊 populateTable called with:', data);
    console.log('📊 tbody element:', tbody);
    
    if (!tbody) {
      console.error('❌ Table body element not found!');
      return;
    }

    if (!data || data.length === 0) {
      console.log('⚠️ No data to display');
      tbody.innerHTML = '<tr style="text-align: center; color: #c85c2d; font-size: 0.8rem;"><td colspan="2" style="padding: 20px;">No records to display.</td></tr>';
      return;
    }

    console.log('✅ Populating table with', data.length, 'records');
    
    tbody.innerHTML = data.map((item, index) => {
      console.log(`Row ${index}:`, item);
      // GL Type Group uses GLTypeGroupID, not GLSubAccountTypeID
      const typeGroupId = item.GLTypeGroupID || item.GLSubAccountTypeID || '';
      const description = item.Description || '';
      return `
        <tr data-index="${index}">
          <td>${escapeHtml(typeGroupId)}</td>
          <td>${escapeHtml(description)}</td>
        </tr>
      `;
    }).join('');

    log(`Table populated with ${data.length} records`);

    // Add click handlers to rows
    tbody.querySelectorAll('tr').forEach(row => {
      row.addEventListener('click', function(e) {
        const index = this.getAttribute('data-index');
        if (index !== null) {
          handleRowClick(index);
        }
      });
    });
  }

  /**
   * Handle row click
   */
  function handleRowClick(index) {
    const tbody = id('glTypeGroupTableBody');
    if (!tbody) return;

    // Remove selection from all rows
    tbody.querySelectorAll('tr').forEach(r => r.classList.remove('selected'));
    
    // Select clicked row
    const row = tbody.querySelector(`tr[data-index="${index}"]`);
    if (row) {
      row.classList.add('selected');
      selectedRecord = currentData[index];
      log('Selected record:', selectedRecord);
    }
  }

  /**
   * Clear form fields
   */
  function clearForm() {
    id('glTypeGroupIdField').value = '';
    id('descriptionField').value = '';
    
    // Clear Behind The Scene fields
    id('createdByField').value = '';
    id('modifiedByField').value = '';
    id('supervisedByField').value = '';
    id('createdOnField').value = '';
    id('modifiedOnField').value = '';
    id('supervisedOnField').value = '';

    selectedRecord = null;
    currentMode = 'view';
    
    // Clear table selection
    const tbody = id('glTypeGroupTableBody');
    if (tbody) {
      tbody.querySelectorAll('tr').forEach(r => r.classList.remove('selected'));
    }
  }

  /**
   * Populate form with record data
   */
  function populateForm(record) {
    if (!record) return;

    id('glTypeGroupIdField').value = record.GLSubAccountTypeID || '';
    id('descriptionField').value = record.Description || '';
    
    // Behind The Scene fields - format dates if they exist
    id('createdByField').value = record.CreatedBy || '';
    id('modifiedByField').value = record.ModifiedBy || '';
    id('supervisedByField').value = record.SupervisedBy || '';
    id('createdOnField').value = record.CreatedOn ? new Date(record.CreatedOn).toLocaleString() : '';
    id('modifiedOnField').value = record.ModifiedOn ? new Date(record.ModifiedOn).toLocaleString() : '';
    id('supervisedOnField').value = record.SupervisedOn ? new Date(record.SupervisedOn).toLocaleString() : '';

    log('Form populated with record:', record);
  }

  // Event Handlers
  function attachEventListeners() {
    console.log('🔧 Attaching event listeners...');
    
    // DataEntry submenu toggle
    const dataEntryBtn = id('dataEntryBtn');
    if (dataEntryBtn) {
      console.log('✅ DataEntry button found');
      dataEntryBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleDataEntrySubmenu();
      });
    } else {
      console.warn('⚠️ DataEntry button not found');
    }

    const glAccountSubTypeBtn = id('glAccountSubTypeBtn');
    if (glAccountSubTypeBtn) {
      glAccountSubTypeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openGLAccountSubTypeModal();
      });
    }

    // Content Area Buttons
    id('newBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleNewAction();
    });

    id('alterBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleAlterAction();
    });

    id('removeBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleRemoveAction();
    });

    id('updateBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleUpdateAction();
    });

    id('clearBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleClearAction();
    })
      ;

    // Right Panel Buttons
    id('viewBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleViewAction();
    });

    id('addBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleAddAction();
    });

    id('editBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleEditAction();
    });

    id('deleteBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleDeleteAction();
    });

    id('saveBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleSaveAction();
    
    console.log('✅ All event listeners attached');
    });

    id('cancelBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      handleCancelAction();
    });
  }

  function toggleDataEntrySubmenu() {
    const submenu = id('dataEntrySubmenu');
    if (submenu) {
      submenu.style.display = submenu.style.display === 'none' ? 'block' : 'none';
    }
  }

  function openGLAccountSubTypeModal() {
    log('Opening GL Account Sub Type modal');
    const submenu = id('dataEntrySubmenu');
    if (submenu) {
      submenu.style.display = 'none';
    }
    
    try {
      const parentModal = window.parent.document.getElementById('glAccountSubTypeModal');
      if (parentModal) {
        const bootstrapModal = window.parent.bootstrap.Modal.getOrCreateInstance(parentModal);
        bootstrapModal.show();
      }
    } catch (e) {
      log('GL Account Sub Type modal will be opened');
    }
  }

  function handleNewAction() {
    log('New action triggered');
    clearForm();
    currentMode = 'new';
  }

  function handleAlterAction() {
    log('Alter action triggered');
    if (!selectedRecord) {
      toast('Please select a record to alter', 'warning');
      return;
    }
    
    populateForm(selectedRecord);
    currentMode = 'edit';
    toast('Ready to alter record. Modify the fields and click Edit to update.', 'info');
  }

  function handleRemoveAction() {
    log('Remove action triggered');
    if (!selectedRecord) {
      toast('Please select a record to remove', 'warning');
      return;
    }
    
    clearForm();
    selectedRecord = null;
  }

  async function handleUpdateAction() {
    log('Update action triggered');
    if (currentMode !== 'edit' || !selectedRecord) {
      toast('Please alter a record first', 'warning');
      return;
    }

    try {
      const sessionData = getSessionData();
      const accountTypeId = id('accountTypeSelect')?.value;
      const glTypeGroupId = id('glTypeGroupIdField')?.value;
      const description = id('descriptionField')?.value;

      if (!accountTypeId || !glTypeGroupId) {
        toast('Please fill in required fields', 'warning');
        return;
      }

      const requestData = {
        BankID: sessionData.BankID,
        GLAccountTypeID: accountTypeId,
        GLTypeGroupID: selectedRecord.GLTypeGroupID || '',
        GLSubAccountTypeID: glTypeGroupId,
        Description: description,
        CreatedBy: selectedRecord.CreatedBy || sessionData.OperatorID,
        ModifiedBy: sessionData.OperatorID,
        SupervisedBy: selectedRecord.SupervisedBy || '',
        OperatorID: sessionData.OperatorID
      };

      log('Updating record...', requestData);

      const result = await GeneralLedgerService.editGLSubAccountType(requestData);

      if (result.success) {
        toast('Record updated successfully', 'success');
        await loadSubAccountTypes();
        clearForm();
        currentMode = 'view';
      } else {
        toast(result.message || 'Failed to update record', 'error');
      }
    } catch (error) {
      console.error('Error updating record:', error);
      toast('Error updating record', 'error');
    }
  }

  function handleClearAction() {
    log('Clear action triggered');
    clearForm();
  }

  async function handleViewAction() {
    console.log('🔵 View button clicked');
    log('View action triggered');
    try {
      await loadSubAccountTypes();
      console.log('✅ loadSubAccountTypes completed');
    } catch (error) {
      console.error('❌ Error in handleViewAction:', error);
      toast('Error loading data', 'error');
    }
  }

  function handleAddAction() {
    log('Add action triggered');
    // Add current form data to table (local only, saved on Save button)
    const glTypeGroupId = id('glTypeGroupIdField')?.value?.trim();
    const description = id('descriptionField')?.value?.trim();

    if (!glTypeGroupId) {
      toast('Please enter GLTypeGroupID', 'warning');
      return;
    }

    // Check if ID already exists in current data
    const exists = currentData.some(item => 
      (item.GLTypeGroupID || item.GLSubAccountTypeID) === glTypeGroupId
    );

    if (exists) {
      toast('GLTypeGroupID already exists in the list', 'warning');
      return;
    }

    const newRecord = {
      GLTypeGroupID: glTypeGroupId,
      GLSubAccountTypeID: glTypeGroupId,
      Description: description || '',
      IsNew: true // Flag to identify new records
    };

    currentData.push(newRecord);
    populateTable(currentData);
    clearForm();
    toast('Record added to list. Click Save to commit changes.', 'info');
  }

  async function handleEditAction() {
    log('Edit action triggered');
    if (!selectedRecord) {
      toast('Please select a record to edit', 'warning');
      return;
    }
    
    // Update the selected record with current form values
    const glTypeGroupId = id('glTypeGroupIdField')?.value?.trim();
    const description = id('descriptionField')?.value?.trim();

    if (!glTypeGroupId) {
      toast('Please enter GLTypeGroupID', 'warning');
      return;
    }

    // Find and update the record in currentData
    const index = currentData.findIndex(item => 
      item === selectedRecord
    );

    if (index !== -1) {
      currentData[index] = {
        ...currentData[index],
        GLTypeGroupID: glTypeGroupId,
        GLSubAccountTypeID: glTypeGroupId,
        Description: description || '',
        IsModified: true // Flag to identify modified records
      };
      
      populateTable(currentData);
      clearForm();
      toast('Record updated in list. Click Save to commit changes.', 'info');
    }
  }

  async function handleDeleteAction() {
    log('Delete action triggered');
    if (!selectedRecord) {
      toast('Please select a record to delete', 'warning');
      return;
    }

    if (!confirm('Are you sure you want to delete this record?')) {
      return;
    }

    try {
      const sessionData = getSessionData();
      const accountTypeId = id('accountTypeSelect')?.value;

      const requestData = {
        BankID: sessionData.BankID,
        GLAccountTypeID: accountTypeId,
        GLTypeGroupID: selectedRecord.GLTypeGroupID || '',
        GLSubAccountTypeID: selectedRecord.GLSubAccountTypeID,
        OperatorID: sessionData.OperatorID
      };

      log('Deleting record...', requestData);

      const result = await GeneralLedgerService.deleteGLSubAccountType(requestData);

      if (result.success) {
        toast('Record deleted successfully', 'success');
        await loadSubAccountTypes();
        clearForm();
      } else {
        toast(result.message || 'Failed to delete record', 'error');
      }
    } catch (error) {
      console.error('Error deleting record:', error);
      toast('Error deleting record', 'error');
    }
  }

  async function handleSaveAction() {
    log('Save action triggered');
    
    try {
      const sessionData = getSessionData();
      const accountTypeId = id('accountTypeSelect')?.value;

      if (!accountTypeId || accountTypeId === '--Select--') {
        toast('Please select an Account Type', 'warning');
        return;
      }

      if (!currentData || currentData.length === 0) {
        toast('No records to save. Please add records first.', 'warning');
        return;
      }

      // Build XML for DetailRecords
      let detailXml = '<DetailRecords>';
      currentData.forEach((record, index) => {
        const glTypeGroupId = record.GLTypeGroupID || record.GLSubAccountTypeID || '';
        const description = record.Description || '';
        
        detailXml += `<DetailRecord>`;
        detailXml += `<GLTypeGroupID>${escapeXml(glTypeGroupId)}</GLTypeGroupID>`;
        detailXml += `<Description>${escapeXml(description)}</Description>`;
        detailXml += `</DetailRecord>`;
      });
      detailXml += '</DetailRecords>';

      const now = new Date();
      const dateStr = formatDate(now);

      const requestData = {
        BankID: sessionData.BankID,
        GLAccountTypeID: accountTypeId,
        OperatedBy: sessionData.OperatorID,
        OperatedOn: dateStr,
        SupervisedBy: sessionData.OperatorID,
        UpdateCount: 0,
        DetailRecords: detailXml
      };

      log('Saving GL Type Group records...', requestData);

      const result = await GeneralLedgerService.addEditGLTypeGroup(requestData);

      if (result.success) {
        toast('Records saved successfully', 'success');
        await loadSubAccountTypes();
        clearForm();
      } else {
        toast(result.message || 'Failed to save records', 'error');
      }
    } catch (error) {
      console.error('Error saving records:', error);
      toast('Error saving records', 'error');
    }
  }

  // Helper function to escape XML special characters
  function escapeXml(unsafe) {
    if (!unsafe) return '';
    return String(unsafe)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function handleCancelAction() {
    log('Cancel action triggered');
    clearForm();
    currentData = [];
    populateTable([]);
  }

  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Initialize on DOM ready
  document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM Content Loaded - Initializing GL Sub Type Group...');
    initializeGLSubTypeGroup();
    attachEventListeners();
  });

  console.log('🚀 GL Sub Type Group IIFE completed, DOM listener added');

})();
