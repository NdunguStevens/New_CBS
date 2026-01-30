/**
 * GL Parameters Page Logic
 * Handles UI interactions and data flow for GL Parameters module
 */
(async function() {
    'use strict';

    // Load required services
    await ServiceLoader.loadCore();
    await ServiceLoader.loadGeneralLedgerService();
    await ServiceLoader.loadLookupService();
    // Ensure GeneralLedgerService is available before proceeding
    await ServiceLoader.waitForService('GeneralLedgerService');

    // State management
    let currentMode = 'view'; // 'view', 'add', 'edit'
    let currentParameters = null;
    let isAlterModeActive = false;
    let selectedParameterForEdit = null;

    /**
     * Initialize GL Parameters module
     */
    async function init() {
        console.log('🚀 Initializing GL Parameters module');
        
        // Initialize Branch ID from localStorage or use default
        const branchIdInput = document.getElementById('branchId');
        const branchNameInput = document.getElementById('branchName');
        
        if (branchIdInput && !branchIdInput.value) {
            const storedBranchId = localStorage.getItem('BranchID') || '0101';
            branchIdInput.value = storedBranchId;
            console.log('📍 Set Branch ID to:', storedBranchId);
        }
        
        if (branchNameInput && !branchNameInput.value) {
            const storedBranchName = localStorage.getItem('BranchName') || 'Head Office';
            branchNameInput.value = storedBranchName;
            console.log('📍 Set Branch Name to:', storedBranchName);
        }
        
        initializeEventListeners();
        // Don't load data automatically - wait for View button click
        
        console.log('✅ GL Parameters module initialized');
        console.log('✅ Branch ID:', document.getElementById('branchId')?.value);
    }

    /**
     * Initialize event listeners
     */
    function initializeEventListeners() {
        console.log('🔧 Setting up event listeners...');
        
        // Sidebar action panel buttons
        const btnView = document.getElementById('btnView');
        const btnEdit = document.getElementById('btnEdit');
        const btnSave = document.getElementById('btnSave');
        const btnCancel = document.getElementById('btnCancel');
        
        console.log('🔍 btnView found:', !!btnView);
        console.log('🔍 btnEdit found:', !!btnEdit);
        console.log('🔍 btnSave found:', !!btnSave);
        console.log('🔍 btnCancel found:', !!btnCancel);
        
        if (btnView) btnView.addEventListener('click', handleView);
        if (btnEdit) btnEdit.addEventListener('click', handleEdit);
        if (btnSave) btnSave.addEventListener('click', handleSave);
        if (btnCancel) btnCancel.addEventListener('click', handleCancel);

        // Table row selection
        setupTableInteractions();

        // Alter/Update/Clear buttons
        const alterBtn = document.querySelector('.btn-action:nth-child(1)');
        const updateBtn = document.querySelector('.btn-action:nth-child(2)');
        const clearBtn = document.querySelector('.btn-action:nth-child(3)');
        if (alterBtn) alterBtn.addEventListener('click', handleAlter);
        if (updateBtn) updateBtn.addEventListener('click', handleUpdate);
        if (clearBtn) clearBtn.addEventListener('click', clearForm);

        // GL ID search button (lookup)
        const glIdLookupBtn = document.querySelector('.form-row input#glAccountId + .btn-lookup');
        if (glIdLookupBtn) glIdLookupBtn.addEventListener('click', handleGLIdSearch);
        /**
         * Handle GL ID search button click
         */
        async function handleGLIdSearch() {
            // Modal search UI for GL ID
            const branchId = document.getElementById('branchId')?.value || localStorage.getItem('BranchID') || '';
            const operatorId = localStorage.getItem('OperatorID') || 'SYS';
            // Remove any existing modal
            const oldModal = document.getElementById('glIdModal');
            if (oldModal) oldModal.remove();
            // Create modal
            const modal = document.createElement('div');
            modal.id = 'glIdModal';
            modal.style.position = 'fixed';
            modal.style.top = '0';
            modal.style.left = '0';
            modal.style.width = '100vw';
            modal.style.height = '100vh';
            modal.style.background = 'rgba(0,0,0,0.4)';
            modal.style.zIndex = '9999';
            modal.style.display = 'flex';
            modal.style.alignItems = 'center';
            modal.style.justifyContent = 'center';
            // Modal content
            const content = document.createElement('div');
            content.style.background = '#fff';
            content.style.padding = '24px';
            content.style.borderRadius = '8px';
            content.style.minWidth = '500px';
            content.style.maxWidth = '90vw';
            content.style.maxHeight = '80vh';
            content.style.overflowY = 'auto';
            // Title
            const title = document.createElement('h3');
            title.textContent = 'GL Branch Active AccountID';
            content.appendChild(title);
            // Filter row
            const filterRow = document.createElement('div');
            filterRow.style.display = 'flex';
            filterRow.style.gap = '8px';
            filterRow.style.marginBottom = '8px';
            // Account ID filter
            const accountIdLabel = document.createElement('label');
            accountIdLabel.textContent = 'Account ID';
            const accountIdType = document.createElement('select');
            accountIdType.innerHTML = '<option value="Like">Like</option><option value="Equals">Equals</option>';
            const accountIdInput = document.createElement('input');
            accountIdInput.type = 'text';
            accountIdInput.style.width = '120px';
            // Description filter
            const descLabel = document.createElement('label');
            descLabel.textContent = 'Description';
            const descType = document.createElement('select');
            descType.innerHTML = '<option value="Like">Like</option><option value="Equals">Equals</option>';
            const descInput = document.createElement('input');
            descInput.type = 'text';
            descInput.style.width = '120px';
            // Search button
            const searchBtn = document.createElement('button');
            searchBtn.textContent = 'Search';
            searchBtn.style.marginLeft = '8px';
            filterRow.appendChild(accountIdLabel);
            filterRow.appendChild(accountIdType);
            filterRow.appendChild(accountIdInput);
            filterRow.appendChild(descLabel);
            filterRow.appendChild(descType);
            filterRow.appendChild(descInput);
            filterRow.appendChild(searchBtn);
            content.appendChild(filterRow);
            // Results header
            const resultsHeader = document.createElement('div');
            resultsHeader.textContent = 'Search Results';
            resultsHeader.style.margin = '8px 0';
            resultsHeader.style.borderBottom = '2px solid #f9b233';
            content.appendChild(resultsHeader);
            // Results table
            const table = document.createElement('table');
            table.style.width = '100%';
            table.style.borderCollapse = 'collapse';
            table.innerHTML = `<thead><tr style="background:#1e90ff;color:#fff;"><th>AccountID</th><th>Description</th><th>GLAccountTypeID</th><th>CurrencyID</th></tr></thead><tbody></tbody>`;
            content.appendChild(table);
            // Navigation and OK
            const navRow = document.createElement('div');
            navRow.style.display = 'flex';
            navRow.style.justifyContent = 'center';
            navRow.style.gap = '32px';
            navRow.style.marginTop = '12px';
            const leftBtn = document.createElement('button');
            leftBtn.textContent = '<';
            const okBtn = document.createElement('button');
            okBtn.textContent = 'OK';
            const rightBtn = document.createElement('button');
            rightBtn.textContent = '>';
            navRow.appendChild(leftBtn);
            navRow.appendChild(okBtn);
            navRow.appendChild(rightBtn);
            content.appendChild(navRow);
            // Close button
            const closeBtn = document.createElement('button');
            closeBtn.textContent = 'Close';
            closeBtn.style.marginTop = '12px';
            closeBtn.onclick = function() { modal.remove(); };
            content.appendChild(closeBtn);
            modal.appendChild(content);
            document.body.appendChild(modal);

            // Search logic
            async function doSearch() {
                // Build AdvFilterString from filters
                let advFilter = `CurrencyID = 'ETB' AND OurBranchID ='${branchId}' AND GLAccountTypeID IN ('A') AND GLCategoryID<>'Main'`;
                if (accountIdInput.value) {
                    if (accountIdType.value === 'Like') {
                        advFilter += ` AND AccountID LIKE '%${accountIdInput.value}%'`;
                    } else {
                        advFilter += ` AND AccountID = '${accountIdInput.value}'`;
                    }
                }
                if (descInput.value) {
                    if (descType.value === 'Like') {
                        advFilter += ` AND Description LIKE '%${descInput.value}%'`;
                    } else {
                        advFilter += ` AND Description = '${descInput.value}'`;
                    }
                }
                const requestData = {
                    TableID: 'GLBranchActiveID',
                    AdvFilterString: advFilter,
                    WhereStmt: '',
                    PrevOrNext: 0,
                    RefID: '',
                    OperatorID: operatorId,
                    ModuleID: 8060,
                    OurBranchID: branchId,
                    SearchKey: '',
                    LanguageID: 'en'
                };
                table.querySelector('tbody').innerHTML = '<tr><td colspan="4" style="text-align:center;">Searching...</td></tr>';
                try {
                    const result = await GeneralLedgerService.getSearchResult(requestData);
                    if (result.success && result.data && Array.isArray(result.data.Details) && result.data.Details.length > 0) {
                        table.querySelector('tbody').innerHTML = '';
                        result.data.Details.forEach(item => {
                            const tr = document.createElement('tr');
                            tr.style.cursor = 'pointer';
                            tr.innerHTML = `<td>${item.AccountID || ''}</td><td>${item.Description || ''}</td><td>${item.GLAccountTypeID || ''}</td><td>${item.CurrencyID || ''}</td>`;
                            tr.onclick = function() {
                                document.getElementById('glAccountId').value = item.AccountID || '';
                                modal.remove();
                            };
                            table.querySelector('tbody').appendChild(tr);
                        });
                    } else {
                        table.querySelector('tbody').innerHTML = '<tr><td colspan="4" style="text-align:center;">No results found</td></tr>';
                    }
                } catch (error) {
                    table.querySelector('tbody').innerHTML = `<tr><td colspan="4" style="text-align:center;color:red;">Error: ${error.message}</td></tr>`;
                }
            }
            searchBtn.onclick = doSearch;
            // Initial search
            doSearch();
            // OK button populates selected AccountID (first row)
            okBtn.onclick = function() {
                const firstRow = table.querySelector('tbody tr');
                if (firstRow) {
                    const accountId = firstRow.children[0].textContent;
                    document.getElementById('glAccountId').value = accountId;
                }
                modal.remove();
            };
            // Navigation buttons (dummy, can be wired for paging if needed)
            leftBtn.onclick = function() { /* paging left */ };
            rightBtn.onclick = function() { /* paging right */ };
        }
    }

    /**
     * Load specific GL Parameter by ID
     */
    async function loadGLParameterById(glParameterId) {
        try {
            // Get branch ID from the form field, fallback to localStorage, then default
            const branchIdInput = document.getElementById('branchId');
            const branchId = branchIdInput?.value || localStorage.getItem('BranchID') || '0101';
            
            // NOTE: The stored procedure p_GetGLParameters does NOT accept GLParameterID
            // So we fetch all parameters and filter client-side
            const sessionData = {
                OurBranchID: branchId,
                OperatorID: localStorage.getItem('OperatorID') || 'SYS'
                // NOT sending GLParameterID - the stored procedure doesn't accept it
            };

            console.log('🔧 Fetching all GL Parameters to find ID:', glParameterId);
            console.log('📤 Using Branch ID:', branchId);
            console.log('📤 Sending request to getGLParameters:', sessionData);

            const result = await GeneralLedgerService.getGLParameters(sessionData);

            console.log('🔍 Full API Response for ID:', result);
            console.log('🔍 Response type:', typeof result);
            console.log('🔍 Response success:', result?.success);
            console.log('🔍 Response data:', result?.data);
            console.log('🔍 Response message:', result?.message);
            console.log('🔍 Available keys in result:', result ? Object.keys(result) : 'No result');
            console.log('🔍 Available data keys:', result?.data ? Object.keys(result.data) : 'No data');

            // Handle various response formats
            if (!result) {
                console.error('❌ No response received');
                showNotification('No response from server', 'error');
                return null;
            }

            // Check if result.success is explicitly false
            if (result.success === false) {
                console.error('❌ API Error:', result.message);
                showNotification(result.message || 'Failed to load GL Parameter', 'error');
                return null;
            }

            // Try to extract data from the response
            let parametersData = null;
            const dataSource = result.data || result;

            if (dataSource.Details01 && Array.isArray(dataSource.Details01) && dataSource.Details01.length > 0) {
                parametersData = dataSource.Details01;
                console.log('📦 Found in Details01:', parametersData.length, 'records');
            } else if (dataSource.Details02 && Array.isArray(dataSource.Details02) && dataSource.Details02.length > 0) {
                parametersData = dataSource.Details02;
                console.log('📦 Found in Details02:', parametersData.length, 'records');
            } else if (dataSource.Details && Array.isArray(dataSource.Details) && dataSource.Details.length > 0) {
                parametersData = dataSource.Details;
                console.log('📦 Found in Details:', parametersData.length, 'records');
            } else if (dataSource.Details01 && Array.isArray(dataSource.Details01)) {
                console.warn('⚠️ Details01 exists but is empty array');
            } else {
                console.warn('⚠️ No data arrays found in response');
                console.warn('⚠️ DataSource keys:', dataSource ? Object.keys(dataSource) : 'None');
            }

            if (parametersData && parametersData.length > 0) {
                // Accept either GLParameterID (name) or AccountID (number)
                let param = parametersData.find(p => {
                    return String(p.GLParameterID).toLowerCase() === String(glParameterId).toLowerCase()
                        || String(p.AccountID) === String(glParameterId);
                });

                if (param) {
                    if (String(param.GLParameterID).toLowerCase() === String(glParameterId).toLowerCase()) {
                        console.log('✅ GL Parameter found by GLParameterID:', param);
                    } else {
                        console.log('✅ GL Parameter found by AccountID:', param);
                    }
                    return param;
                } else {
                    console.warn('⚠️ GL Parameter not found for ID:', glParameterId);
                    console.warn('⚠️ Available GL Parameter IDs:', parametersData.map(p => p.GLParameterID));
                    console.warn('⚠️ Available Account IDs:', parametersData.map(p => p.AccountID));
                    showNotification(`GL Parameter '${glParameterId}' not found. Enter Parameter Name (e.g., AGENT_COMMIN) or Account ID (e.g., 10110004)`, 'error');
                    return null;
                }
            } else {
                console.warn('⚠️ No GL Parameters found for branch:', branchId);
                showNotification(`No GL Parameters found for branch '${branchId}'`, 'error');
                return null;
            }
        } catch (error) {
            console.error('❌ Error loading GL Parameter by ID:', error);
            showNotification('Error: ' + error.message, 'error');
            return null;
        }
    }

    /**
     * Load GL Parameters from API
     */
    async function loadGLParameters() {
        try {
            // Get branch ID from the form field, fallback to localStorage, then default
            const branchIdInput = document.getElementById('branchId');
            const branchId = branchIdInput?.value || localStorage.getItem('BranchID') || '0101';
            
            const sessionData = {
                OurBranchID: branchId,
                OperatorID: localStorage.getItem('OperatorID') || 'SYS'
            };

            console.log('� RELOADING GL Parameters...');
            console.log('🔧 Session Data:', sessionData);
            console.log('📤 Sending request to getGLParameters');

            const result = await GeneralLedgerService.getGLParameters(sessionData);

            console.log('🔍 Full API Response:', result);
            console.log('🔍 Response data structure:', result.data);
            console.log('🔍 Response Details01:', result.data?.Details01);

            if (result.success) {
                // Details01 contains the GL Parameters data grid
                let parametersData = null;
                
                if (result.data.Details01 && Array.isArray(result.data.Details01) && result.data.Details01.length > 0) {
                    parametersData = result.data.Details01;
                    console.log('📦 Found data in Details01 (GL Parameters):', parametersData.length, 'records');
                } else if (result.data.Details02 && Array.isArray(result.data.Details02) && result.data.Details02.length > 0) {
                    parametersData = result.data.Details02;
                    console.log('📦 Found data in Details02:', parametersData.length, 'records');
                } else if (result.data.Details && Array.isArray(result.data.Details) && result.data.Details.length > 0) {
                    parametersData = result.data.Details;
                    console.log('📦 Found data in Details:', parametersData.length, 'records');
                } else {
                    console.log('⚠️ Checking all result.data properties:', Object.keys(result.data || {}));
                }

                if (parametersData && parametersData.length > 0) {
                    currentParameters = parametersData;
                    populateParametersTable(parametersData);
                    console.log('✅ GL Parameters loaded successfully:', parametersData.length, 'records');
                } else {
                    console.warn('⚠️ No GL Parameters found for branch:', branchId);
                    showNotification('No GL Parameters found for branch ' + branchId, 'warning');
                }
            } else {
                console.error('❌ API Error:', result.message);
                showNotification(result.message || 'Failed to load GL Parameters', 'error');
            }
        } catch (error) {
            console.error('❌ Error loading GL Parameters:', error);
            showNotification('Error loading GL Parameters: ' + error.message, 'error');
        }
    }

    /**
     * Populate GL Parameters table with Details01 data
     */
    function populateParametersTable(parametersData) {
        const tbody = document.querySelector('#glParametersTable tbody');
        if (!tbody) {
            console.error('❌ Table tbody not found');
            return;
        }

        tbody.innerHTML = '';
        
        console.log(`📋 Populating table with ${parametersData.length} records`);

        parametersData.forEach((param, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${param.GLParameterID || ''}</td>
                <td>${param.GLName || ''}</td>
                <td>${param.AccountID || ''}</td>
            `;
            // Store full parameter data in row dataset
            row.dataset.paramData = JSON.stringify(param);
            row.dataset.index = index;
            // Add click event to select row and populate form
            row.addEventListener('click', function() {
                document.querySelectorAll('#glParametersTable tbody tr').forEach(r => {
                    r.classList.remove('selected');
                    r.style.backgroundColor = '';
                });
                this.classList.add('selected');
                this.style.backgroundColor = '#b0d4e3';
                // Auto-populate form when row is selected
                populateFormFields(param);
            });
            // Add double-click event to view
            row.addEventListener('dblclick', function() {
                handleView();
            });
            tbody.appendChild(row);
        });
        
        console.log(`✅ Table populated with ${parametersData.length} rows`);
    }

    /**
     * Populate form fields with parameter data
     */
    function populateFormFields(param) {
        console.log('📝 Populating form fields with:', param);
        
        // Populate header fields
        const branchIdInput = document.getElementById('branchId');
        const branchNameInput = document.getElementById('branchName');
        const descriptionInput = document.getElementById('glDescription');
        const glIdInput = document.getElementById('glAccountId');
        
        // Only update branch fields if param has valid branch data, otherwise keep existing
        if (branchIdInput && param.OurBranchID) branchIdInput.value = param.OurBranchID;
        if (branchNameInput && param.BranchName) branchNameInput.value = param.BranchName;
        if (descriptionInput) {
            descriptionInput.value = param.GLParameter || param.Remarks || '';
            descriptionInput.removeAttribute('readonly');
        }
        if (glIdInput) {
            glIdInput.value = param.AccountID || param.GLParameterID || '';
            glIdInput.removeAttribute('readonly');
        }

        // Populate audit fields (Behind The Scene)
        const createdBy = document.getElementById('createdBy');
        const modifiedBy = document.getElementById('modifiedBy');
        const supervisedBy = document.getElementById('supervisedBy');
        const createdOn = document.getElementById('createdOn');
        const modifiedOn = document.getElementById('modifiedOn');
        const supervisedOn = document.getElementById('supervisedOn');
        
        if (createdBy) createdBy.value = param.CreatedBy || '';
        if (modifiedBy) modifiedBy.value = param.ModifiedBy || '';
        if (supervisedBy) supervisedBy.value = param.SupervisedBy || '';
        if (createdOn) createdOn.value = formatDate(param.CreatedOn) || '';
        if (modifiedOn) modifiedOn.value = formatDate(param.Modifiedon) || '';
        if (supervisedOn) supervisedOn.value = formatDate(param.SupervisedOn) || '';

        console.log('✅ Form populated with parameter:', param.GLParameter);
    }

    /**
     * Format date for display
     */
    function formatDate(dateString) {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('en-GB', { 
                year: 'numeric', 
                month: '2-digit', 
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return dateString;
        }
    }

    /**
     * Handle View button click - Load GL Parameters data
     */
    async function handleView() {
        try {
            console.log('� VIEW BUTTON CLICKED!');
            console.log('📤 View button clicked - Loading GL Parameters...');
            await loadGLParameters();
        } catch (error) {
            console.error('❌ Error in handleView:', error);
            showNotification('Error loading GL Parameters', 'error');
        }
    }

    /**
     * Handle Edit button click - Prepares for alter mode (editing existing)
     */
    function handleEdit() {
        // Check if a row is selected in the table
        const selectedRow = document.querySelector('#glParametersTable tbody tr.selected');
        
        if (selectedRow) {
            // Edit selected parameter from grid
            const paramData = JSON.parse(selectedRow.dataset.paramData);
            selectedParameterForEdit = paramData;
            populateFormFields(paramData);
            currentMode = 'edit';
            showNotification('Edit mode ready. Modify fields and click Save, or click Alter to change GL ID', 'info');
            setMode('edit');
        } else {
            // No row selected - prepare for new entry
            clearForm();
            selectedParameterForEdit = null;
            currentMode = 'add';
            isAlterModeActive = false;
            showNotification('Add mode ready. Enter GL Parameter details and click Save', 'info');
            setMode('edit');
            
            // Enable fields for data entry
            const glIdInput = document.getElementById('glAccountId');
            const descriptionInput = document.getElementById('glDescription');
            if (glIdInput) {
                glIdInput.removeAttribute('readonly');
                glIdInput.disabled = false;
                glIdInput.focus();
            }
            if (descriptionInput) {
                descriptionInput.removeAttribute('readonly');
                descriptionInput.disabled = false;
            }
        }
    }

    /**
     * Handle Save button click - Saves new or edited GL Parameter
     */
    async function handleSave() {
        try {
            const accountId = document.getElementById('glAccountId')?.value?.trim();
            const remarks = document.getElementById('glDescription')?.value?.trim();
            const branchId = document.getElementById('branchId')?.value || localStorage.getItem('BranchID') || '0101';
            const operatorId = localStorage.getItem('OperatorID') || 'SYS';
            
            // Determine if this is a new record or editing existing
            const isNewRecord = !selectedParameterForEdit || currentMode === 'add';
            
            // For editing: GLParameterID stays the same (the key), AccountID is what we're changing
            // For new: Both GLParameterID and AccountID come from the form
            const glParameterId = isNewRecord ? accountId : (selectedParameterForEdit?.GLParameterID || accountId);
            
            // Validation
            if (!glParameterId) {
                showNotification('GL Parameter ID is required', 'warning');
                document.getElementById('glAccountId')?.focus();
                return;
            }
            
            if (!accountId) {
                showNotification('Account ID is required', 'warning');
                return;
            }
            
            // Get current date in MM/DD/YYYY format
            const now = new Date();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const year = now.getFullYear();
            const formattedDate = `${month}/${day}/${year}`;
            
            // Prepare request data according to API structure
            // For NewRecord parameter: Use 1 for new records, UpdateCount for edits (matches Account Maintenance pattern)
            const requestData = {
                OurBranchID: branchId,
                GLParameterID: glParameterId,
                AccountID: accountId,
                Remarks: remarks || '',
                CreatedBy: isNewRecord ? operatorId : (selectedParameterForEdit?.CreatedBy || operatorId),
                CreatedOn: isNewRecord ? formattedDate : (selectedParameterForEdit?.CreatedOn || formattedDate),
                ModifiedBy: operatorId,
                ModifiedOn: formattedDate,
                SupervisedBy: operatorId,
                NewRecord: isNewRecord ? 1 : (selectedParameterForEdit?.UpdateCount || 0)  // Use UpdateCount from loaded record for edits
            };

            console.log('💾 Saving GL Parameter:', requestData);
            console.log('💾 Is New Record:', isNewRecord);
            console.log('💾 Current Mode:', currentMode);
            console.log('💾 Selected Parameter for Edit:', selectedParameterForEdit);
            console.log('💾 UpdateCount from record:', selectedParameterForEdit?.UpdateCount);
            console.log('💾 Description/Remarks being sent:', remarks);
            console.log('💾 GLParameterID being sent:', glParameterId);
            console.log('💾 AccountID being sent:', accountId);

            const result = await GeneralLedgerService.editGLParameters(requestData);
            
            console.log('📥 Save response:', result);
            console.log('📥 Response type:', typeof result);
            console.log('📥 Response success:', result?.success);
            console.log('📥 Response message:', result?.message);
            console.log('📥 Response data:', result?.data);
            console.log('📥 Response data.Status:', result?.data?.Status);
            console.log('📥 Response data.Message:', result?.data?.Message);
            console.log('📥 Response keys:', result ? Object.keys(result) : 'No result');
            
            // Log what we're about to send to the database
            console.log('🔍 Data being saved to DB:');
            console.log('  - GLParameterID:', glParameterId);
            console.log('  - AccountID:', accountId);
            console.log('  - Remarks:', remarks);
            console.log('  - NewRecord (UpdateCount):', isNewRecord ? 1 : (selectedParameterForEdit?.UpdateCount || 0));

            // Handle various response formats
            if (!result) {
                showNotification('No response from server', 'error');
                return;
            }

            // Check for success (true) or explicit failure (false)
            if (result.success === true) {
                showNotification(`GL Parameter ${isNewRecord ? 'created' : 'updated'} successfully! Refreshing grid...`, 'success');
                
                // Reset state
                isAlterModeActive = false;
                selectedParameterForEdit = null;
                currentMode = 'view';
                
                // Clear form first
                clearForm();
                setMode('view');
                
                // Add small delay to ensure database commit, then reload
                setTimeout(async () => {
                    await loadGLParameters();
                }, 500);
            } else if (result.success === false) {
                // Explicit failure - extract actual error message
                const dbError = result.data?.Message || result.data?.message;
                const errorMsg = dbError || result.message || 'Failed to save GL Parameter';
                console.error('❌ API returned error:', errorMsg);
                console.error('❌ Full error data:', result.data);
                
                // Check for concurrency errors - offer to reload and retry
                if (dbError && (dbError.toLowerCase().includes('another user') || 
                                dbError.toLowerCase().includes('already done') ||
                                dbError.toLowerCase().includes('already updated'))) {
                    console.log('⚠️ Concurrency conflict detected');
                    const retry = confirm('This record was modified by another user. Click OK to reload the latest data and try again, or Cancel to abort.');
                    
                    if (retry) {
                        // Reload the latest data
                        await loadGLParameters();
                        showNotification('Data reloaded. Please review and try saving again.', 'info');
                        
                        // If we were editing a specific parameter, reload it
                        if (selectedParameterForEdit && selectedParameterForEdit.GLParameterID) {
                            const fresh = await loadGLParameterById(selectedParameterForEdit.GLParameterID);
                            if (fresh) {
                                selectedParameterForEdit = fresh;
                                populateFormFields(fresh);
                                showNotification('Latest data loaded. Please review and click Save again.', 'info');
                            }
                        }
                    } else {
                        // User cancelled - reset to view mode
                        clearForm();
                        setMode('view');
                    }
                } else {
                    // Show other errors
                    if (dbError) {
                        showNotification(`Database Error: ${dbError}`, 'error');
                    } else {
                        showNotification(errorMsg, 'error');
                    }
                }
            } else {
                // Unexpected response format
                console.error('❌ Unexpected response format:', result);
                showNotification('Unexpected response from server. Check console for details.', 'error');
            }
        } catch (error) {
            console.error('❌ Error saving GL Parameter:', error);
            showNotification('Error saving GL Parameter: ' + error.message, 'error');
        }
    }

    /**
     * Handle Alter button click - Activates alter mode and enables GL ID input
     */
    async function handleAlter() {
        // Activate alter mode
        isAlterModeActive = true;
        
        // Enable GL ID field for input
        const glIdInput = document.getElementById('glAccountId');
        const descriptionInput = document.getElementById('glDescription');
        
        if (glIdInput) {
            glIdInput.value = '';
            glIdInput.removeAttribute('readonly');
            glIdInput.disabled = false;
            glIdInput.focus();
        }
        
        if (descriptionInput) {
            descriptionInput.removeAttribute('readonly');
            descriptionInput.disabled = false;
        }
        
        showNotification('Alter mode activated. Enter GL Parameter ID and click Update', 'info');
    }

    /**
     * Handle Update button click - Captures form values when in alter mode, ready for save
     */
    async function handleUpdate() {
        if (!isAlterModeActive) {
            showNotification('Please click Edit and Alter buttons first', 'warning');
            return;
        }
        
        try {
            const glIdInput = document.getElementById('glAccountId');
            const descriptionInput = document.getElementById('glDescription');
            const glParameterId = glIdInput?.value?.trim();
            const description = descriptionInput?.value?.trim();
            
            if (!glParameterId) {
                showNotification('Please enter GL Account ID', 'warning');
                glIdInput?.focus();
                return;
            }
            
            // In alter mode, we're CHANGING the AccountID, not looking it up
            // Just capture the new values and prepare for save
            console.log('📝 Update: Capturing new Account ID:', glParameterId);
            console.log('📝 Update: Description:', description);
            
            // Update the selectedParameterForEdit with new AccountID but keep other fields
            if (selectedParameterForEdit) {
                // We're updating an existing parameter's AccountID
                selectedParameterForEdit.AccountID = glParameterId;
                selectedParameterForEdit.GLParameter = description;
                console.log('✅ Updated parameter ready for save:', selectedParameterForEdit);
            } else {
                console.warn('⚠️ No parameter selected for edit');
            }
            
            // Enable form fields for any additional edits
            setMode('edit');
            
            showNotification('Account ID updated to ' + glParameterId + '. Click Save to commit changes', 'success');
        } catch (error) {
            console.error('❌ Error updating GL Parameter:', error);
            showNotification('Error updating GL Parameter: ' + error.message, 'error');
        }
    }

    /**
     * Handle Cancel button click
     */
    function handleCancel() {
        // Reset alter mode state
        isAlterModeActive = false;
        selectedParameterForEdit = null;

        // Clear form fields but preserve Branch ID
        clearForm();
        setMode('view');
        showNotification('Operation cancelled.', 'info');
    }

    /**
     * Get form data
     */
    function getFormData() {
        return {
            OurBranchID: document.getElementById('branchId')?.value || '',
            GLParameter: document.getElementById('glDescription')?.value || '',
            AccountID: document.getElementById('glAccountId')?.value || '',
            OperatorID: localStorage.getItem('OperatorID') || 'SYS'
        };
    }

    /**
     * Clear form
     */
    function clearForm() {
        // If editing, prompt for confirmation before discarding
        if (currentMode === 'edit') {
            const confirmClear = window.confirm('Do you want to Abort/ Discard the changes? [No:1100]');
            if (!confirmClear) {
                // User chose No, continue editing
                return;
            }
            // User chose Yes, abort/discard changes, but do NOT clear fields
            isAlterModeActive = false;
            selectedParameterForEdit = null;
            setMode('view');
            console.log('✅ Edit operation aborted, fields retained');
            return;
        }
        // If not editing, clear all fields as before
        document.getElementById('glDescription').value = '';
        document.getElementById('glAccountId').value = '';
        // Clear audit fields
        document.getElementById('createdBy').value = '';
        document.getElementById('modifiedBy').value = '';
        document.getElementById('supervisedBy').value = '';
        document.getElementById('createdOn').value = '';
        document.getElementById('modifiedOn').value = '';
        document.getElementById('supervisedOn').value = '';
        // DON'T clear branch fields - they're needed for View operations
        // const branchIdInput = document.getElementById('branchId');
        // if (branchIdInput) branchIdInput.value = '';
        // const branchNameInput = document.getElementById('branchName');
        // if (branchNameInput) branchNameInput.value = '';
        // Clear table selection
        document.querySelectorAll('#glParametersTable tbody tr').forEach(r => {
            r.classList.remove('selected');
            r.style.backgroundColor = '';
        });
        setMode('view');
        console.log('✅ Form cleared');
    }

    /**
     * Set form mode
     */
    function setMode(mode) {
        currentMode = mode;
        
        const editableInputs = document.querySelectorAll('.form-content input[type="text"]:not(.input-small):not([readonly])');
        
        if (mode === 'view') {
            editableInputs.forEach(input => input.setAttribute('readonly', 'readonly'));
        } else {
            editableInputs.forEach(input => input.removeAttribute('readonly'));
        }

        console.log('🔧 Mode changed to:', mode);
    }

    /**
     * Setup table interactions
     */
    function setupTableInteractions() {
        // Double-click functionality will be added after data is loaded
        // Event listeners are added during table population
        console.log('✅ Table interactions configured');
    }

    /**
     * Show notification
     */
    function showNotification(message, type = 'info') {
        console.log(`[${type.toUpperCase()}] ${message}`);
        // TODO: Implement actual notification UI
        alert(message);
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
