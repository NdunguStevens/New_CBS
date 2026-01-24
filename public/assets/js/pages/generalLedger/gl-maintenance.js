/**
 * GL Maintenance Page
 * Manages GL Maintenance form and interactions using service layer
 */
(async function() {
  const { ServiceLoader } = window;
  
  // Load dependencies
  await ServiceLoader.loadCore();
  await ServiceLoader.loadGeneralLedgerService();
  await ServiceLoader.loadLookupService();
  await ServiceLoader.loadSearchService();
  
  // Get services
  const GeneralLedgerService = window.GeneralLedgerService;
  const LookupService = window.LookupService;
  const SearchService = window.SearchService;
  
  // DOM references
  const byId = (id) => document.getElementById(id);
  
  // Form fields
  const fields = {
    glAccountId: byId('glAccountIdField'),
    description: byId('descriptionField'),
    shortName: byId('shortNameField'),
    currencyId: byId('currencyIdField'),
    mainAccountId: byId('mainAccountIdField'),
    glType: byId('glTypeSelect'),
    glSubTypeGroup: byId('glSubTypeGroupSelect'),
    glSubType: byId('glSubTypeSelect'),
    glCategory: byId('glCategorySelect'),
    postingType: byId('postingTypeSelect'),
    glClass: byId('glClassSelect'),
    contraAccountId: byId('contraAccountIdField'),
    doRevaluation: byId('doRevaluationCheckbox'),
    remarks: byId('remarksField')
  };
  
  // Audit fields
  const auditFields = {
    closedBy: byId('closedByField'),
    closedOn: byId('closedOnField'),
    closedReason: byId('closedReasonField'),
    createdBy: byId('createdByField'),
    modifiedBy: byId('modifiedByField'),
    supervisedBy: byId('supervisedByField'),
    createdOn: byId('createdOnField'),
    modifiedOn: byId('modifiedOnField'),
    supervisedOn: byId('supervisedOnField')
  };
  
  // Action buttons
  const buttons = {
    close: byId('closeBtn'),
    view: byId('viewBtn'),
    add: byId('addBtn'),
    edit: byId('editBtn'),
    delete: byId('deleteBtn'),
    save: byId('saveBtn'),
    cancel: byId('cancelBtn')
  };
  
  // Search buttons
  const searchButtons = {
    glAccountId: byId('glAccountIdSearchBtn'),
    currencyId: byId('currencyIdSearchBtn'),
    mainAccountId: byId('mainAccountIdSearchBtn'),
    contraAccountId: byId('contraAccountIdSearchBtn')
  };
  
  // State
  let currentMode = 'view'; // view, add, edit
  let currentRecord = null;
  
  // Session data (replace with actual session values)
  const sessionData = {
    BankID: window.Config?.BankID || localStorage.getItem('BankID') || "00",
    OurBranchID: window.Config?.BranchID || localStorage.getItem('BranchID') || "1201",
    OperatorID: window.Config?.OperatorID || localStorage.getItem('OperatorID') || "SYS"
  };
  
  console.log('🔧 Session Data:', sessionData);
  
  /**
   * Initialize page
   */
  async function initPage() {
    try {
      // Populate dropdowns from system codes/lookups
      await populateDropdowns();
      
      // Set up event listeners
      setupEventListeners();
      
      // Set initial mode
      setMode('view');
      
      console.log('✅ GL Maintenance page initialized');
    } catch (error) {
      console.error('Failed to initialize page:', error);
      alert('Failed to load page. Please refresh.');
    }
  }
  
  /**
   * Populate all dropdowns
   */
  async function populateDropdowns() {
    try {
      // GL Type (Account Type)
      const glTypes = await LookupService.getSystemCodeOptions("GLAccountTypeID");
      populateSelect(fields.glType, glTypes);
      
      // GL Category
      const categories = await LookupService.getSystemCodeOptions("GLCategoryID");
      populateSelect(fields.glCategory, categories);
      
      // Posting Type
      const postingTypes = await LookupService.getSystemCodeOptions("PostingTypeID");
      populateSelect(fields.postingType, postingTypes);
      
      // GL Class
      const glClasses = await LookupService.getSystemCodeOptions("GLClassID");
      populateSelect(fields.glClass, glClasses);
      
      console.log('✅ Dropdowns populated');
    } catch (error) {
      console.error('Failed to populate dropdowns:', error);
    }
  }
  
  /**
   * Populate a select element with options
   */
  function populateSelect(selectElement, options, includeEmpty = true) {
    if (!selectElement) return;
    
    let html = includeEmpty ? '<option value="">--Select--</option>' : '';
    options.forEach(opt => {
      html += `<option value="${opt.value}">${opt.label}</option>`;
    });
    selectElement.innerHTML = html;
  }
  
  /**
   * Set up event listeners
   */
  function setupEventListeners() {
    // Action buttons
    buttons.close?.addEventListener('click', handleClose);
    buttons.view?.addEventListener('click', handleView);
    buttons.add?.addEventListener('click', () => {
      clearForm();
      setMode('add');
      fields.glAccountId?.focus();
    });
    buttons.edit?.addEventListener('click', () => {
      if (!currentRecord) {
        alert('Please load a record to edit');
        return;
      }
      setMode('edit');
      fields.description?.focus();
    });
    buttons.delete?.addEventListener('click', handleDelete);
    buttons.save?.addEventListener('click', handleSave);
    buttons.cancel?.addEventListener('click', handleCancel);
    
    // Search buttons
    searchButtons.glAccountId?.addEventListener('click', () => handleSearch('glAccountId'));
    searchButtons.currencyId?.addEventListener('click', () => handleSearch('currencyId'));
    searchButtons.mainAccountId?.addEventListener('click', () => handleSearch('mainAccountId'));
    searchButtons.contraAccountId?.addEventListener('click', () => handleSearch('contraAccountId'));
    
    // Dropdown change handlers
    fields.glType?.addEventListener('change', handleGLTypeChange);
    fields.glSubTypeGroup?.addEventListener('change', handleGLSubTypeGroupChange);
    fields.doRevaluation?.addEventListener('change', handleDoRevaluationChange);
  }
  
  /**
   * Set form mode (view, add, edit)
   */
  function setMode(mode) {
    currentMode = mode;
    const isReadOnly = mode === 'view';
    
    // Set field states
    Object.entries(fields).forEach(([key, field]) => {
      if (!field) return;
      
      // GL Account ID should always be editable for searching/viewing
      if (key === 'glAccountId') {
        field.disabled = false;
        field.readOnly = false;
        return;
      }
      
      // Other fields follow the mode
      if (field.type === 'checkbox') {
        field.disabled = isReadOnly;
      } else if (field.tagName === 'SELECT') {
        field.disabled = isReadOnly;
      } else {
        field.disabled = isReadOnly;
      }
    });
    
    // Audit fields always readonly
    Object.values(auditFields).forEach(field => {
      if (field) field.readOnly = true;
    });
    
    // Update button styles (add 'active' class or similar if needed)
    console.log(`Mode set to: ${mode}`);
  }
  
  /**
   * Load GL Account by ID
   */
  async function loadGL(accountID, direction = 0) {
    try {
      const requestParams = {
        BankID: sessionData.BankID,
        OurBranchID: sessionData.OurBranchID,
        AccountID: accountID,
        OperatorID: sessionData.OperatorID,
        Direction: direction
      };
      
      console.log('📤 Sending request:', requestParams);
      
      const result = await GeneralLedgerService.getGL(requestParams);
      
      console.log('🔍 Full API Response:', JSON.stringify(result, null, 2));
      
      if (result.success && result.data) {
        let recordData = null;
        
        // GL data is in Details02 array
        if (result.data.Details02 && Array.isArray(result.data.Details02) && result.data.Details02.length > 0) {
          recordData = result.data.Details02[0];
          console.log('📦 Details02[0] (GL Account Data):', recordData);
        } else if (result.data.Details && Array.isArray(result.data.Details) && result.data.Details.length > 0) {
          recordData = result.data.Details[0];
          console.log('📦 Details[0]:', recordData);
          
          // Check if NewData contains JSON string with actual GL data
          if (recordData.NewData && typeof recordData.NewData === 'string' && recordData.NewData.trim() !== '') {
            try {
              const parsedData = JSON.parse(recordData.NewData);
              console.log('📝 Parsed NewData:', parsedData);
              recordData = parsedData;
            } catch (e) {
              console.log('⚠️ NewData is not valid JSON:', e);
            }
          }
        } else if (Array.isArray(result.data)) {
          recordData = result.data[0];
        } else {
          recordData = result.data;
        }
        
        console.log('✅ Final Record Data:', recordData);
        
        // Check if we have actual GL account fields
        const hasGLData = recordData && (
          recordData.AccountID || 
          recordData.Description || 
          recordData.GLAccountTypeID ||
          recordData.accountID ||
          recordData.description
        );
        
        if (hasGLData) {
          currentRecord = recordData;
          populateForm(currentRecord);
          setMode('view');
        } else {
          console.error('❌ No GL account data in response');
          alert('GL Account not found or response contains no data');
        }
      } else {
        console.error('❌ API Error:', result.message);
        alert(result.message || 'GL Account not found');
      }
    } catch (error) {
      console.error('❌ Error loading GL account:', error);
      alert('Failed to load GL account. Please try again.');
    }
  }
  
  /**
   * Populate form with record data
   */
  function populateForm(record) {
    if (!record) return;
    
    console.log('Populating form with:', record);
    
    // Map API response fields to form fields
    fields.glAccountId.value = record.AccountID || '';
    fields.description.value = record.Description || '';
    fields.shortName.value = record.ShortName || '';
    fields.currencyId.value = record.CurrencyID || '';
    fields.mainAccountId.value = record.MainGLAccountID || '';
    fields.glType.value = record.GLAccountTypeID || '';
    fields.glSubTypeGroup.value = record.GLTypeGroupID || '';
    fields.glSubType.value = record.GLSubAccountTypeID || '';
    fields.glCategory.value = record.GLCateGoryID || '';
    fields.postingType.value = record.PostingTypeID || '';
    fields.glClass.value = record.GLClassID || '';
    fields.contraAccountId.value = record.ContraAccountID || '';
    fields.doRevaluation.checked = record.IsRevaluate || false;
    fields.remarks.value = record.Remarks || '';
    
    // Audit fields
    auditFields.closedBy.value = record.ClosedBy || '';
    auditFields.closedOn.value = record.ClosedDate || '';
    auditFields.closedReason.value = record.ClosedReason || '';
    auditFields.createdBy.value = record.CreatedBy || '';
    auditFields.createdOn.value = record.CreatedOn || '';
    auditFields.modifiedBy.value = record.ModifiedBy || '';
    auditFields.modifiedOn.value = record.ModifiedOn || '';
    auditFields.supervisedBy.value = record.SupervisedBy || '';
    auditFields.supervisedOn.value = record.SupervisedOn || '';
    
    console.log('✅ Form populated successfully');
  }
  
  /**
   * Get form data
   */
  function getFormData() {
    const now = new Date().toISOString();
    const isAddMode = currentMode === 'add';
    
    return {
      BankID: sessionData.BankID,
      AccountID: fields.glAccountId.value,
      Description: fields.description.value,
      ShortName: fields.shortName.value || null,
      CurrencyID: fields.currencyId.value,
      GLAccountTypeID: fields.glType.value,
      GLTypeGroupID: fields.glSubTypeGroup.value || null,
      GLSubAccountTypeID: fields.glSubType.value || null,
      GLCateGoryID: fields.glCategory.value,
      PostingTypeID: fields.postingType.value,
      GLClassID: fields.glClass.value || null,
      ContraAccountID: fields.contraAccountId.value || null,
      MainGLAccountID: fields.mainAccountId.value || null,
      IsRevaluate: fields.doRevaluation.checked,
      AccessLevel: 0,
      Remarks: fields.remarks.value || null,
      CreatedBy: isAddMode ? sessionData.OperatorID : (currentRecord?.CreatedBy || sessionData.OperatorID),
      CreatedOn: isAddMode ? now : (currentRecord?.CreatedOn || now),
      ModifiedBy: sessionData.OperatorID,
      ModifiedOn: now,
      SupervisedBy: currentRecord?.SupervisedBy || null,
      UpdateCount: currentRecord?.UpdateCount || 0,
      CopyAllBranches: false,
      ModuleID: null,
      ReportingTo: currentRecord?.ReportingTo || null
    };
  }
  
  /**
   * Clear form
   */
  function clearForm() {
    Object.values(fields).forEach(field => {
      if (!field) return;
      if (field.type === 'checkbox') {
        field.checked = false;
      } else if (field.tagName === 'SELECT') {
        field.selectedIndex = 0;
      } else {
        field.value = '';
      }
    });
    
    Object.values(auditFields).forEach(field => {
      if (field) field.value = '';
    });
    
    currentRecord = null;
  }
  
  /**
   * Handle close
   */
  function handleClose() {
    if (confirm('Are you sure you want to close?')) {
      window.close();
    }
  }
  
  /**
   * Handle view - Load GL account data
   */
  async function handleView() {
    const accountID = fields.glAccountId.value.trim();
    
    if (!accountID) {
      alert('Please enter a GL Account ID first');
      fields.glAccountId.focus();
      return;
    }
    
    await loadGL(accountID);
  }
  
  /**
   * Handle save
   */
  async function handleSave() {
    try {
      // Validate required fields
      if (!fields.glAccountId.value.trim()) {
        alert('GL Account ID is required');
        fields.glAccountId.focus();
        return;
      }
      
      if (!fields.description.value.trim()) {
        alert('Description is required');
        fields.description.focus();
        return;
      }
      
      const formData = getFormData();
      const result = await GeneralLedgerService.saveGL(formData);
      
      if (result.success) {
        alert('GL Account saved successfully!');
        currentRecord = result.data;
        if (result.data) {
          populateForm(result.data);
        }
        setMode('view');
      } else {
        alert(result.message || 'Failed to save GL account');
      }
    } catch (error) {
      console.error('Error saving GL account:', error);
      alert('Failed to save GL account. Please try again.');
    }
  }
  
  /**
   * Handle delete
   */
  async function handleDelete() {
    if (!currentRecord) {
      alert('Please select a record to delete');
      return;
    }
    
    if (!confirm('Are you sure you want to delete this GL account?')) {
      return;
    }
    
    try {
      const result = await GeneralLedgerService.deleteGL({
        BankID: sessionData.BankID,
        OurBranchID: sessionData.OurBranchID,
        AccountID: fields.glAccountId.value,
        OperatorID: sessionData.OperatorID
      });
      
      if (result.success) {
        alert('GL Account deleted successfully!');
        clearForm();
        setMode('view');
      } else {
        alert(result.message || 'Failed to delete GL account');
      }
    } catch (error) {
      console.error('Error deleting GL account:', error);
      alert('Failed to delete GL account. Please try again.');
    }
  }
  
  /**
   * Handle cancel
   */
  function handleCancel() {
    if (currentRecord) {
      populateForm(currentRecord);
    } else {
      clearForm();
    }
    setMode('view');
  }
  
  /**
   * Handle search/lookup
   */
  async function handleSearch(fieldType) {
    // Implement search modal/dialog functionality
    // For now, use prompt as placeholder
    let searchValue = '';
    
    switch (fieldType) {
      case 'glAccountId':
        searchValue = prompt('Enter GL Account ID to search:');
        if (searchValue) {
          await loadGL(searchValue);
        }
        break;
      case 'currencyId':
        searchValue = prompt('Enter Currency ID to search:');
        if (searchValue) fields.currencyId.value = searchValue;
        break;
      case 'mainAccountId':
        searchValue = prompt('Enter Main Account ID to search:');
        if (searchValue) fields.mainAccountId.value = searchValue;
        break;
      case 'contraAccountId':
        searchValue = prompt('Enter Contra Account ID to search:');
        if (searchValue) fields.contraAccountId.value = searchValue;
        break;
    }
  }
  
  /**
   * Handle GL Type change
   */
  async function handleGLTypeChange() {
    const glType = fields.glType.value;
    if (!glType || glType === '--Select--') {
      // Clear sub type group dropdown
      fields.glSubTypeGroup.innerHTML = '<option value="">--Select--</option>';
      fields.glSubType.innerHTML = '<option value="">--Select--</option>';
      return;
    }
    
    try {
      const result = await GeneralLedgerService.getGLTypeGroup({
        BankID: sessionData.BankID,
        OurBranchID: sessionData.OurBranchID,
        GLAccountTypeID: glType,
        OperatorID: sessionData.OperatorID
      });
      
      if (result.success && result.data) {
        const options = result.data.map(item => ({
          value: item.GLTypeGroupID,
          label: item.GLTypeGroupName || item.GLTypeGroupID
        }));
        populateSelect(fields.glSubTypeGroup, options);
      }
    } catch (error) {
      console.error('Error loading GL type groups:', error);
    }
  }
  
  /**
   * Handle GL Sub Type Group change
   */
  async function handleGLSubTypeGroupChange() {
    const glType = fields.glType.value;
    const glSubTypeGroup = fields.glSubTypeGroup.value;
    
    if (!glType || !glSubTypeGroup || glSubTypeGroup === '--Select--') {
      fields.glSubType.innerHTML = '<option value="">--Select--</option>';
      return;
    }
    
    try {
      const result = await GeneralLedgerService.getGLSubAccountType({
        BankID: sessionData.BankID,
        OurBranchID: sessionData.OurBranchID,
        GLAccountTypeID: glType,
        GLTypeGroupID: glSubTypeGroup,
        OperatorID: sessionData.OperatorID
      });
      
      if (result.success && result.data) {
        const options = result.data.map(item => ({
          value: item.GLSubAccountTypeID,
          label: item.GLSubAccountTypeName || item.GLSubAccountTypeID
        }));
        populateSelect(fields.glSubType, options);
      }
    } catch (error) {
      console.error('Error loading GL sub account types:', error);
    }
  }
  
  /**
   * Handle Do Revaluation checkbox change
   */
  function handleDoRevaluationChange() {
    const isChecked = fields.doRevaluation.checked;
    console.log('Do Revaluation:', isChecked);
    // Implement any additional logic needed
  }
  
  // Initialize the page
  initPage();
})();
