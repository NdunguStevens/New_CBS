// User Maintenance Module with Service Integration
(async function() {
    const { ServiceLoader } = window;
    
    // Load required services
    await ServiceLoader.loadCore();
    await ServiceLoader.loadUserService();
    await ServiceLoader.loadLookupService();
    await ServiceLoader.loadClientService();
    
    // Get services
    const UserService = window.UserService;
    const LookupService = window.LookupService;
    const ClientService = window.ClientService;
    
    // ═══════════════════════════════════════════════════════════════
    // EXPOSE STATE GLOBALLY FOR CHILD WINDOWS (iframes)
    // ═══════════════════════════════════════════════════════════════
    window.currentUser = null;  // ⚠️ CRITICAL: Expose to child windows
    
    // Module state
    let currentUser = null;
    let isEditMode = false;
    let selectedUserIndex = -1;
    let userNotFound = false; // Track if search returned no user
    let isUserClosed = false; // Track if user is closed/expired
    let statusTimeout = null; // Track status message timeout

    // Initialize the module
    async function initializeUserMaintenance() {
        await populateDropdowns();
        setupEventListeners();
        setupModalEventListeners();
        initializeFormState();
        setupMessageListeners();
        console.log('✅ User Maintenance initialized with UserService');
    }

    /**
     * Populate dropdowns from lookup service
     */
    async function populateDropdowns() {
        try {
            // Populate Title dropdown
            const titles = await LookupService.getTitles();
            const titleSelect = document.getElementById('title');
            titleSelect.innerHTML = '<option value="">--Select--</option>';
            titles.forEach(option => {
                titleSelect.innerHTML += `<option value="${option.value}">${option.label}</option>`;
            });

            // Populate Gender dropdown
            const genders = await LookupService.getGenders();
            const genderSelect = document.getElementById('gender');
            genderSelect.innerHTML = '<option value="">--Select--</option>';
            genders.forEach(option => {
                genderSelect.innerHTML += `<option value="${option.value}">${option.label}</option>`;
            });

            // Populate Country dropdown
            const countries = await LookupService.getCountries();
            const countrySelect = document.getElementById('country');
            countrySelect.innerHTML = '<option value="">--Select--</option>';
            countries.forEach(option => {
                countrySelect.innerHTML += `<option value="${option.value}">${option.label}</option>`;
            });

            // Populate City dropdown
            const cities = await LookupService.getCities();
            const citySelect = document.getElementById('city');
            citySelect.innerHTML = '<option value="">--Select--</option>';
            cities.forEach(option => {
                citySelect.innerHTML += `<option value="${option.value}">${option.label}</option>`;
            });

            // Populate Language dropdown
            const languages = await LookupService.getLanguages();
            const languageSelect = document.getElementById('languageId');
            languageSelect.innerHTML = '<option value="">--Select--</option>';
            languages.forEach(option => {
                languageSelect.innerHTML += `<option value="${option.value}">${option.label}</option>`;
            });
        } catch (error) {
            console.error('Error populating dropdowns:', error);
            showStatus('Failed to load dropdown options', 'warning');
        }
    }

    /**
     * Set initial form state - only View button active
     */
    function initializeFormState() {
        setEditMode(false);
        updateButtonStates();
    }

    /**
     * Setup message listeners for iframe communication
     */
    function setupMessageListeners() {
        window.addEventListener('message', (event) => {
            if (event.data?.type === 'CLIENT_SELECTED') {
                const clientId = event.data.clientId;
                const clientData = event.data.data;
                if (clientId) {
                    document.getElementById('userId').value = clientId;
                    // Close the modal
                    hideClientSearchModal();
                    // Fetch client details
                    fetchClientDetails(clientId);
                }
            }
            if (event.data?.type === 'USER_SELECTED') {
                const loginId = event.data.loginId;
                const userData = event.data.data;
                if (loginId) {
                    document.getElementById('loginId').value = loginId;
                    // Close the modal
                    hideUserSearchModal();
                    // Fetch user details
                    handleLoginSearch();
                }
            }
            // Also listen for kairo-dataentry-close to close the modal
            if (event.data?.type === 'kairo-dataentry-close') {
                hideClientSearchModal();
                hideUserSearchModal();
            }
        });
    }

    function setupEventListeners() {
        const loginIdInput = document.getElementById('loginId');
        
        // Capitalize login ID and allow only alphanumeric characters
        loginIdInput.addEventListener('input', (e) => {
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            // Remove non-alphanumeric characters and convert to uppercase
            const cleaned = e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
            e.target.value = cleaned;
            // Adjust cursor position after cleaning
            const newPos = start - (e.target.value.length - cleaned.length);
            e.target.setSelectionRange(newPos, newPos);
        });
        
        loginIdInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleLoginSearch();
        });
        
        // Add blur event for Client ID field
        const userIdInput = document.getElementById('userId');
        userIdInput.addEventListener('blur', () => {
            const clientId = userIdInput.value.trim();
            if (clientId) {
                fetchClientDetails(clientId);
            }
        });
        
        // Add click event for search button next to Client ID
        const clientIdSearchButton = document.querySelector('#userId').parentElement.querySelector('.btn-inline-search');
        clientIdSearchButton?.addEventListener('click', (event) => {
            event.preventDefault();
            showClientSearchModal();
        });
        
        // Add click event for search button next to Login ID
        const loginIdSearchButton = document.querySelector('#loginId').parentElement.querySelector('.btn-inline-search');
        loginIdSearchButton?.addEventListener('click', (event) => {
            event.preventDefault();
            showUserSearchModal();
        });
        
        // Action bar buttons
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                switch(action) {
                    case 'view': handleView(); break;
                    case 'add': handleAdd(); break;
                    case 'edit': handleEdit(); break;
                    case 'delete': handleDelete(); break;
                    case 'save': handleSave(); break;
                    case 'cancel': handleCancel(); break;
                }
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.altKey) {
                switch(e.key.toUpperCase()) {
                    case 'V': handleView(); break;
                    case 'A': handleAdd(); break;
                    case 'E': handleEdit(); break;
                    case 'D': handleDelete(); break;
                    case 'S': handleSave(); break;
                    case 'C': handleCancel(); break;
                }
            }
        });
    }

    /**
     * Show the client search modal
     */
    function showClientSearchModal() {
        const modal = document.getElementById('userMaintenanceClientSearchModal');
        const frame = document.getElementById('userMaintenanceClientSearchFrame');
        if (modal) {
            modal.style.display = 'flex';
        }
        if (frame) {
            frame.src = '../common/client-search.html';
        }
    }

    /**
     * Hide the client search modal
     */
    function hideClientSearchModal() {
        const modal = document.getElementById('userMaintenanceClientSearchModal');
        const frame = document.getElementById('userMaintenanceClientSearchFrame');
        if (modal) {
            modal.style.display = 'none';
        }
        if (frame) {
            frame.src = 'about:blank';
        }
    }

    /**
     * Show the user search modal
     */
    function showUserSearchModal() {
        const modal = document.getElementById('userMaintenanceUserSearchModal');
        const frame = document.getElementById('userMaintenanceUserSearchFrame');
        if (modal) {
            modal.style.display = 'flex';
        }
        if (frame) {
            frame.src = '../common/user-search.html';
        }
    }

    /**
     * Hide the user search modal
     */
    function hideUserSearchModal() {
        const modal = document.getElementById('userMaintenanceUserSearchModal');
        const frame = document.getElementById('userMaintenanceUserSearchFrame');
        if (modal) {
            modal.style.display = 'none';
        }
        if (frame) {
            frame.src = 'about:blank';
        }
    }

    /**
     * Fetch client details using ClientService.getClient
     * @param {string} clientId - The client ID to fetch
     */
    async function fetchClientDetails(clientId) {
        try {
            const operatorId = window.Environment?.operatorId || 'CSADM';
            const branchId = window.Environment?.branchId || '0101';
            
            const requestData = {
                ClientID: clientId,
                OurBranchID: '0101',
                OperatorID: 'CSADM',
                Direction: 0
            };
            
            const response = await ClientService.getClient(requestData);
            console.log('Client details response:', response);
            
            if (response.success && response.data) {
                // Check if client data exists
                const hasClientData = response.data.Details01?.length > 0 || response.data.Details02?.length > 0;
                
                if (hasClientData) {
                    // Extract client data from Details01 and Details02
                    const clientData = response.data.Details01?.[0];
                    const personalData = response.data.Details02?.[0];
                    
                    if (clientData) {
                        // Populate fields from Details01
                        document.getElementById('fullName').value = clientData.Name || '';
                        document.getElementById('address').value = clientData.Address1 || '';
                        document.getElementById('city').value = clientData.CityID || '';
                        document.getElementById('country').value = clientData.CountryID || '';
                        document.getElementById('phone').value = clientData.Phone1 || '';
                        document.getElementById('mobile').value = clientData.Mobile || '';
                        document.getElementById('email').value = clientData.Email || '';
                    }
                    
                    if (personalData) {
                        // Populate fields from Details02
                        document.getElementById('title').value = personalData.TitleID || '';
                        document.getElementById('gender').value = personalData.GenderID || '';
                        
                        // Format date for date input
                        if (personalData.DateOfBirth) {
                            const date = new Date(personalData.DateOfBirth);
                            const formattedDate = date.toISOString().split('T')[0];
                            document.getElementById('dateOfBirth').value = formattedDate;
                        }
                    }
                    
                    showStatus(`Client details loaded for ${clientId}`, 'success');
                } else {
                    showStatus(`Client ${clientId} not found`, 'error');
                }
            } else {
                showStatus(`Client ${clientId} not found`, 'error');
            }
        } catch (error) {
            console.error('Error fetching client details:', error);
            showStatus(`Error fetching client ${clientId}: ${error.message}`, 'error');
        }
    }

    /**
     * Fetch user from API using loginId (OperatorID)
     */
    async function handleLoginSearch() {
        const loginId = document.getElementById('loginId').value.trim();
        
        if (!loginId) {
            showStatus('Please enter a Login ID to search', 'error');
            return;
        }

        try {
            showStatus('Fetching user data...', 'info');

            // Call UserService with appropriate parameters
            const result = await UserService.getUsers({
                LoginOperatorID: loginId,
                OurBranchID: "0603", // TODO: Get from session/context
                RequireOperatorID: loginId,
                Direction: 0 // 0 for exact match, could be 1 for next, -1 for previous
            });

            if (result.success && result.data) {
                console.log(result.data)

                // Check if Details01 and Details02 are empty (no user found)
                const hasUserData = result.data.Details01?.length > 0 || result.data.Details02?.length > 0;
                
                if (!hasUserData) {
                    // Empty response - no user found
                    showStatus(`User '${loginId}' not found, Click 'Add' to create a new user`, 'error');
                    clearFormFields(true); // Preserve login ID for Add action
                    currentUser = null;
                    window.currentUser = null;  // ⚠️ SYNC
                    userNotFound = true;
                    updateButtonStates();
                    return;
                }

                currentUser = result.data;
                window.currentUser = result.data;  // ⚠️ SYNC
                userNotFound = false;
                populateForm(result.data);
                setEditMode(false);
                
                // Check if user is closed and show appropriate message
                const operatorData = result.data.Details02?.[0] || {};
                const personalData = result.data.Details01?.[0] || {};
                if (operatorData.ClosedDate || personalData.ClosedDate) {
                    showStatus(`User '${loginId}' has already been closed`, 'warning');
                } else {
                    showStatus(`User loaded successfully`, 'success');
                }
            } else {
                showStatus(result.message || `User '${loginId}' not found`, 'error');
                clearFormFields(true); // Preserve login ID for Add action
                currentUser = null;
                window.currentUser = null;  // ⚠️ SYNC
                userNotFound = true; // Set flag to activate Add button
                // No user found, activate Add button
                updateButtonStates();
            }
        } catch (error) {
            console.error('Error fetching user:', error);
            showStatus('Failed to fetch user data. Please try again.', 'error');
            clearFormFields();
            currentUser = null;
            window.currentUser = null;  // ⚠️ SYNC
        }
    }

    function handleUserIdSearch() {
        const userId = document.getElementById('userId').value.trim();
        
        if (!userId) {
            showStatus('Please enter a User ID to search', 'error');
            return;
        }
        
        // For now, use loginId field to search
        document.getElementById('loginId').value = userId;
        handleLoginSearch();
    }

    /**
     * Fetch client details using ClientService.getClient
     * @param {string} clientId - The client ID to fetch
     */
    async function fetchClientDetails(clientId) {
        try {
            const operatorId = window.Environment?.operatorId || 'CSADM';
            const branchId = window.Environment?.branchId || '0101';
            
            const requestData = {
                ClientID: clientId,
                OurBranchID: '0101',
                OperatorID: 'CSADM',
                Direction: 0
            };
            
            const response = await ClientService.getClient(requestData);
            console.log('Client details response:', response);
            
            if (response.success && response.data) {
                // Check if client data exists
                const hasClientData = response.data.Details01?.length > 0 || response.data.Details02?.length > 0;
                
                if (hasClientData) {
                    // Extract client data from Details01 and Details02
                    const clientData = response.data.Details01?.[0];
                    const personalData = response.data.Details02?.[0];
                    
                    if (clientData) {
                        // Populate fields from Details01
                        document.getElementById('fullName').value = clientData.Name || '';
                        document.getElementById('address').value = clientData.Address1 || '';
                        document.getElementById('city').value = clientData.CityID || '';
                        document.getElementById('country').value = clientData.CountryID || '';
                        document.getElementById('phone').value = clientData.Phone1 || '';
                        document.getElementById('mobile').value = clientData.Mobile || '';
                        document.getElementById('email').value = clientData.Email || '';
                    }
                    
                    if (personalData) {
                        // Populate fields from Details02
                        document.getElementById('title').value = personalData.TitleID || '';
                        document.getElementById('gender').value = personalData.GenderID || '';
                        
                        // Format date for date input
                        if (personalData.DateOfBirth) {
                            const date = new Date(personalData.DateOfBirth);
                            const formattedDate = date.toISOString().split('T')[0];
                            document.getElementById('dateOfBirth').value = formattedDate;
                        }
                    }
                    
                    showStatus(`Client details loaded for ${clientId}`, 'success');
                } else {
                    showStatus(`Client ${clientId} not found`, 'error');
                }
            } else {
                showStatus(`Client ${clientId} not found`, 'error');
            }
        } catch (error) {
            console.error('Error fetching client details:', error);
            showStatus(`Error fetching client ${clientId}: ${error.message}`, 'error');
        }
    }

    /**
     * Map API response to form fields
     * Response structure: { Details, Details01 (personal), Details02 (operator) }
     */
    function populateForm(userData) {
        // Extract data from nested arrays
        const personalData = userData.Details01?.[0] || {};
        const operatorData = userData.Details02?.[0] || {};
        
        // Helper function to format date for input[type="date"]
        const formatDate = (dateStr) => {
            if (!dateStr) return '';
            try {
                const date = new Date(dateStr);
                return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD
            } catch {
                return '';
            }
        };
        
        // Helper function to format datetime for display
        const formatDateTime = (dateStr) => {
            if (!dateStr) return '';
            try {
                const date = new Date(dateStr);
                return date.toLocaleString('en-US', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            } catch {
                return dateStr;
            }
        };
        
        // Login Details
        document.getElementById('loginId').value = operatorData.OperatorID || '';
        
        // Personal Details
        document.getElementById('userId').value = operatorData.ClientID || '';
        document.getElementById('title').value = personalData.TitleID || '';
        document.getElementById('employeeId').value = operatorData.EmployeeID || '';
        document.getElementById('fullName').value = personalData.Name || '';
        document.getElementById('address').value = personalData.Address1 || '';
        document.getElementById('city').value = personalData.CityID || '';
        document.getElementById('country').value = personalData.CountryID || '';
        document.getElementById('phone').value = personalData.Phone1 || '';
        document.getElementById('mobile').value = personalData.Mobile || '';
        document.getElementById('email').value = personalData.Email || '';
        document.getElementById('gender').value = personalData.GenderID || '';
        document.getElementById('dateOfBirth').value = formatDate(personalData.DateOfBirth);
        document.getElementById('languageId').value = operatorData.LanguageID || '';
        
        // Advanced Settings
        document.getElementById('cannotChangePassword').checked = operatorData.CanNotChangePassword || false;
        document.getElementById('mustChangeNextLogin').checked = operatorData.ChangePasswordAtNextLogon || false;
        document.getElementById('allowPopupAlerts').checked = operatorData.ShowTips || false;
        
        // Account Status based on lock/disabled status
        let status = '';
        if (personalData.IsLocked) {
            status = 'locked';
        } else if (personalData.IsLoginDisabled) {
            status = 'inactive';
        } else if (operatorData.ClosedDate || personalData.ClosedDate) {
            status = 'expired';
        } else {
            status = 'active';
        }
        document.getElementById('accountStatus').value = status;
        
        // Check if user is closed and apply closed state styling
        isUserClosed = !!(operatorData.ClosedDate || personalData.ClosedDate);
        applyClosedUserStyling(isUserClosed);
        
        document.getElementById('lockReason').value = personalData.BlockedReason || '';
        document.getElementById('remarks').value = operatorData.Remarks || '';
        
        // Behind The Scene
        document.getElementById('createdBy').value = operatorData.CreatedBy || '';
        document.getElementById('createdOn').value = formatDateTime(operatorData.CreatedOn);
        document.getElementById('modifiedBy').value = operatorData.ModifiedBy || '-';
        document.getElementById('modifiedOn').value = formatDateTime(operatorData.ModifiedOn);
        document.getElementById('supervisedBy').value = operatorData.SupervisedBy || '-';
        document.getElementById('supervisedOn').value = formatDateTime(operatorData.SupervisedOn);
    }

    /**
     * Apply visual styling for closed/expired users
     * @param {boolean} isClosed - Whether the user is closed
     */
    function applyClosedUserStyling(isClosed) {
        const form = document.getElementById('userMaintenanceForm');
        const content = document.querySelector('.content');
        
        if (isClosed) {
            // Add closed user class to form and content
            form?.classList.add('user-closed');
            content?.classList.add('user-closed-state');
            
            // Add closed badge/banner if not exists
            let closedBanner = document.getElementById('closedUserBanner');
            if (!closedBanner) {
                closedBanner = document.createElement('div');
                closedBanner.id = 'closedUserBanner';
                closedBanner.className = 'closed-user-banner';
                closedBanner.innerHTML = `
                    <i class="bi bi-x-circle-fill"></i>
                    <span>This user account has been closed</span>
                `;
                content?.insertBefore(closedBanner, content.firstChild);
            }
            closedBanner.style.display = 'flex';
            
            // Make ALL form fields readonly/disabled for closed accounts
            const allInputs = form.querySelectorAll('input, select, textarea');
            allInputs.forEach(el => {
                if (el.type === 'checkbox' || el.type === 'radio') {
                    el.disabled = true;
                } else {
                    el.readOnly = true;
                }
                // Apply disabled styling
                el.style.backgroundColor = '#f5f5f5';
                el.style.cursor = 'not-allowed';
                if (el.type === 'checkbox') {
                    el.style.opacity = '0.5';
                }
            });
        } else {
            // Remove closed user styling
            form?.classList.remove('user-closed');
            content?.classList.remove('user-closed-state');
            
            // Hide closed banner
            const closedBanner = document.getElementById('closedUserBanner');
            if (closedBanner) {
                closedBanner.style.display = 'none';
            }
            
            // Re-enable fields based on current edit mode
            setEditMode(isEditMode);
        }
        
        // Update button states
        updateButtonStates();
    }

    function clearFormFields(preserveLoginId = false) {
        const loginIdValue = preserveLoginId ? document.getElementById('loginId').value : '';
        
        document.getElementById('loginId').value = loginIdValue;
        document.getElementById('password').value = '';
        document.getElementById('confirmPassword').value = '';
        document.getElementById('employeeId').value = '';
        document.getElementById('languageId').value = '';
        document.getElementById('userId').value = '';
        document.getElementById('employeeId').value = '';
        document.getElementById('fullName').value = '';
        document.getElementById('title').value = '';
        document.getElementById('address').value = '';
        document.getElementById('city').value = '';
        document.getElementById('country').value = '';
        document.getElementById('phone').value = '';
        document.getElementById('mobile').value = '';
        document.getElementById('email').value = '';
        document.getElementById('gender').value = '';
        document.getElementById('dateOfBirth').value = '';
        document.getElementById('cannotChangePassword').checked = false;
        document.getElementById('mustChangeNextLogin').checked = false;
        document.getElementById('allowPopupAlerts').checked = false;
        document.getElementById('accountStatus').value = '';
        document.getElementById('lockReason').value = '';
        document.getElementById('remarks').value = '';
        document.getElementById('createdBy').value = '';
        document.getElementById('createdOn').value = '';
        document.getElementById('modifiedBy').value = '';
        document.getElementById('modifiedOn').value = '';
        document.getElementById('supervisedBy').value = '';
        document.getElementById('supervisedOn').value = '';
        currentUser = null;
        window.currentUser = null;  // ⚠️ SYNC
        selectedUserIndex = -1;
        
        // Reset closed user state and styling
        isUserClosed = false;
        applyClosedUserStyling(false);
    }

    async function handleView() {
        if (!currentUser) {
            const loginId = document.getElementById('loginId').value.trim();
            if (!loginId) {
                showStatus('Please enter a Login ID to view', 'error');
                return;
            }
            // Try to fetch the user
            await handleLoginSearch();
            return;
        }
        
        setEditMode(false);
        populateForm(currentUser);
        showStatus(`Viewing user data`, 'info');
    }

    function handleAdd() {
        const loginIdValue = document.getElementById('loginId').value.trim();
        clearFormFields(!!loginIdValue); // Preserve login ID if it exists
        setEditMode(true);
        
        // Focus on login ID if empty, otherwise focus on full name
        if (loginIdValue) {
            document.getElementById('fullName').focus();
        } else {
            document.getElementById('loginId').focus();
        }
        showStatus('Ready to add new user', 'info');
    }

    function handleEdit() {
        if (!currentUser) {
            showStatus('Please select a user first', 'error');
            return;
        }
        
        if (isEditMode) {
            showStatus('Already in edit mode', 'warning');
            return;
        }
        
        setEditMode(true);
        document.getElementById('fullName').focus();
        showStatus(`Editing user data`, 'warning');
    }

    function handleDelete() {
        if (!currentUser) {
            showStatus('Please select a user first', 'error');
            return;
        }
        // Show confirmation dialog first
        showCloseUserConfirmModal();
    }

    // Show the close user confirmation modal
    function showCloseUserConfirmModal() {
        const modal = document.getElementById('closeUserConfirmModal');
        if (!modal) return;
        modal.style.display = 'flex';
    }

    // Hide the close user confirmation modal
    function hideCloseUserConfirmModal() {
        const modal = document.getElementById('closeUserConfirmModal');
        if (!modal) return;
        modal.style.display = 'none';
    }

    // Show the close user modal
    function showCloseUserModal() {
        const modal = document.getElementById('closeUserModal');
        if (!modal) return;
        document.getElementById('closeReasonDropdown').value = '';
        document.getElementById('closeReasonText').value = '';
        modal.style.display = 'flex';
    }

    // Hide the close user modal
    function hideCloseUserModal() {
        const modal = document.getElementById('closeUserModal');
        if (!modal) return;
        modal.style.display = 'none';
    }

    // Setup modal event listeners
    function setupModalEventListeners() {
        // Close Reason Modal
        const closeBtn = document.getElementById('closeUserModalCloseBtn');
        const cancelBtn = document.getElementById('closeUserModalCancelBtn');
        const okBtn = document.getElementById('closeUserModalOkBtn');
        if (closeBtn) closeBtn.addEventListener('click', () => {
            console.log('Close user modal close button clicked');
            hideCloseUserModal();
        });
        if (cancelBtn) cancelBtn.addEventListener('click', () => {
            console.log('Close user modal cancel button clicked');
            hideCloseUserModal();
        });
        if (okBtn) okBtn.addEventListener('click', () => {
            console.log('Close user modal OK button clicked');
            handleCloseUserOk();
        });

        // Close User Confirmation Modal
        const confirmCloseBtn = document.getElementById('closeUserConfirmModalCloseBtn');
        const confirmCancelBtn = document.getElementById('closeUserConfirmModalCancelBtn');
        const confirmYesBtn = document.getElementById('closeUserConfirmModalYesBtn');
        if (confirmCloseBtn) confirmCloseBtn.addEventListener('click', () => {
            console.log('Confirm close button clicked');
            hideCloseUserConfirmModal();
        });
        if (confirmCancelBtn) confirmCancelBtn.addEventListener('click', () => {
            console.log('Confirm cancel button clicked');
            hideCloseUserConfirmModal();
        });
        if (confirmYesBtn) confirmYesBtn.addEventListener('click', () => {
            console.log('Confirm yes button clicked');
            hideCloseUserConfirmModal();
            showCloseUserModal();
        });

        // Client Search Modal
        const clientSearchCloseBtn = document.getElementById('userMaintenanceClientSearchModalCloseBtn');
        if (clientSearchCloseBtn) clientSearchCloseBtn.addEventListener('click', () => {
            console.log('Client search modal close button clicked');
            hideClientSearchModal();
        });

        // User Search Modal
        const userSearchCloseBtn = document.getElementById('userMaintenanceUserSearchModalCloseBtn');
        if (userSearchCloseBtn) userSearchCloseBtn.addEventListener('click', () => {
            console.log('User search modal close button clicked');
            hideUserSearchModal();
        });
    }

    document.addEventListener('DOMContentLoaded', function() {
        setupModalEventListeners();
    });

    // Handle OK in close user modal
    async function handleCloseUserOk() {
        const closeReasonId = document.getElementById('closeReasonDropdown').value;
        const closeReasonText = document.getElementById('closeReasonText').value.trim();
        if (!closeReasonId) {
            showStatus('Please select a close reason', 'error');
            return;
        }
        if (!closeReasonText) {
            showStatus('Please enter a reason', 'error');
            return;
        }
        const operatorId = document.getElementById('loginId').value.trim();
        const currentOperator = window.Environment?.operatorId || 'CSADM';
        
        // Map dropdown value to ClosedReasonID code (single character)
        let closeReasonCode = '';
        if (closeReasonId === 'superannuation') closeReasonCode = 'S';
        else if (closeReasonId === 'resigned') closeReasonCode = 'R';
        else if (closeReasonId === 'terminated') closeReasonCode = 'T';
        
        // Format date as 'YYYY-MM-DD 00:00:00'
        const today = new Date();
        const closedDate = today.toISOString().split('T')[0] + ' 00:00:00';
    
        // Prepare request body matching p_CloseUser procedure
        const requestData = {
            OperatorID: operatorId,           // User being closed
            ClosedBy: currentOperator,        // Operator performing the close
            ClosedDate: closedDate,           // Date with time as 00:00:00
            ClosedReasonID: closeReasonCode,  // Single character code (S, R, T)
            ClosedReason: closeReasonText,    // Free text reason
            SupervisedBy: null,               // NULL as per proc
            NewRecord: currentUser?.Details02?.[0]?.UpdateCount || 0  // Use UpdateCount for optimistic locking
        };
        try {
            showStatus('Closing user...', 'info');
            console.log('Close user request data:', requestData);
            const result = await UserService.closeUser(requestData);
            console.log('Close user result:', result);
            if (result.success) {
                hideCloseUserModal();
                // Clear form and reset state after close
                clearFormFields();
                setEditMode(false);
                userNotFound = false;
                updateButtonStates();
                showStatus('User closed successfully', 'success');
            } else {
                showStatus(result.message || 'Failed to close user', 'error', result.Details || result.data || null);
            }
        } catch (error) {
            showStatus('Failed to close user. Please try again.', 'error');
        }
    }

    async function handleSave() {
        const loginId = document.getElementById('loginId').value.trim();
        const employeeId = document.getElementById('employeeId').value.trim();
        const userId = document.getElementById('userId').value.trim();
        const password = document.getElementById('password').value.trim();
        const confirmPassword = document.getElementById('confirmPassword').value.trim();
        const languageId = document.getElementById('languageId').value;
        const remarks = document.getElementById('remarks').value.trim();
        const email = document.getElementById('email').value.trim();
        
        // Validation - Mandatory fields only (Login ID, Employee ID, Password, Language, Remarks)
        if (!loginId) {
            showStatus('Login ID is required', 'error');
            document.getElementById('loginId').focus();
            return;
        }
        if (!employeeId) {
            showStatus('Employee ID is required', 'error');
            document.getElementById('employeeId').focus();
            return;
        }
        if (!password && !currentUser) {
            showStatus('Password is required for new users', 'error');
            document.getElementById('password').focus();
            return;
        }
        if (password && password !== confirmPassword) {
            showStatus('Password and Confirm Password do not match', 'error');
            document.getElementById('confirmPassword').focus();
            return;
        }
        if (!languageId) {
            showStatus('Language is required', 'error');
            document.getElementById('languageId').focus();
            return;
        }
        if (!remarks) {
            showStatus('Remarks is required', 'error');
            document.getElementById('remarks').focus();
            return;
        }
        if (email && !isValidEmail(email)) {
            showStatus('Invalid email format', 'error');
            document.getElementById('email').focus();
            return;
        }
        
        try {
            showStatus('Saving user data...', 'info');
            
            // Prepare request data - only essential login and client fields
            const requestData = {
                OperatorID: loginId,
                EmployeeID: employeeId,
                Password: password || null,
                ClientID: userId || null,
                LanguageID: languageId,
                CanNotChangePassword: document.getElementById('cannotChangePassword').checked ? 1 : 0,
                IsSuperUser: 0, // Default to non-super user
                ChangePasswordAtNextLogon: document.getElementById('mustChangeNextLogin').checked ? 1 : 0,
                IsLocked: document.getElementById('accountStatus').value === 'locked' ? 1 : 0,
                IsBiometric: 0, // Default to non-biometric
                Remarks: document.getElementById('remarks').value.trim() || null,
                ShowTips: document.getElementById('allowPopupAlerts').checked ? 1 : 0,
                CreatedBy: currentUser ? (currentUser.Details02?.[0]?.CreatedBy || 'CSADM') : 'CSADM',
                CreatedOn: currentUser ? (currentUser.Details02?.[0]?.CreatedOn || new Date().toISOString()) : new Date().toISOString(),
                ModifiedBy: 'CSADM  ', // Current operator
                ModifiedOn: new Date().toISOString(),
                SupervisedBy: null,
                NewRecord: currentUser ? (currentUser.Details02?.[0]?.UpdateCount || 0) : 1, // 2 for add, UpdateCount for edit
            };
            console.log('Save user request data:', requestData);
            
            const result = await UserService.addEditUser(requestData);
            
            if (result.success) {
                showStatus(`User ${currentUser ? 'updated' : 'created'} successfully`, 'success');
                setEditMode(false);
                userNotFound = false;
                
                // Refresh user data
                await handleLoginSearch();
            } else {
                console.log(result);
                // Show error with details if present
                showStatus(result.message || 'Failed to save user', 'error', result.Details || result.data || null);
            }
        } catch (error) {
            console.error('Error saving user:', error);
            showStatus('Failed to save user data. Please try again.', 'error');
        }
    }

    function handleCancel() {
        clearFormFields();
        setEditMode(false);
        userNotFound = false; // Reset flag
        showStatus('Cancelled', 'info');
    }

    function setEditMode(enabled) {
        isEditMode = enabled;
        
        // If user is closed, keep all fields readonly regardless of edit mode
        if (isUserClosed) {
            const allInputs = document.querySelectorAll('#userMaintenanceForm input, #userMaintenanceForm select, #userMaintenanceForm textarea');
            allInputs.forEach(el => {
                if (el.type === 'checkbox' || el.type === 'radio') {
                    el.disabled = true;
                } else {
                    el.readOnly = true;
                }
                el.style.backgroundColor = '#f5f5f5';
                el.style.cursor = 'not-allowed';
                if (el.type === 'checkbox') {
                    el.style.opacity = '0.5';
                }
            });
            updateButtonStates();
            return;
        }
        
        // Personal details fields should not be editable in add/edit modes
        let editableFields;
        if (enabled && currentUser) {
            // Edit mode: only allow password, employeeId, languageId, remarks
            editableFields = ['password', 'confirmPassword', 'employeeId', 'languageId', 'remarks'];
        } else {
            // Add mode: allow login and advanced settings, but not personal details
            editableFields = [
                'password', 'confirmPassword', 'employeeId', 'languageId',
                'cannotChangePassword', 'mustChangeNextLogin', 'allowPopupAlerts',
                'accountStatus', 'lockReason', 'remarks'
            ];
        }

        // Set editable fields
        const allFields = [
            'userId', 'password', 'confirmPassword', 'employeeId', 'languageId',
            'fullName', 'title', 'address', 'city', 'country', 'phone', 'mobile',
            'email', 'gender', 'dateOfBirth', 'cannotChangePassword',
            'mustChangeNextLogin', 'allowPopupAlerts', 'accountStatus',
            'lockReason', 'remarks'
        ];
        allFields.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                if (editableFields.includes(id)) {
                    element.disabled = false;
                    if (element.type !== 'checkbox') {
                        element.style.backgroundColor = '#fff';
                        element.style.cursor = 'auto';
                    } else {
                        element.style.opacity = '1';
                        element.style.cursor = 'pointer';
                    }
                } else {
                    element.disabled = true;
                    if (element.type !== 'checkbox') {
                        element.style.backgroundColor = '#f5f5f5';
                        element.style.cursor = 'not-allowed';
                    } else {
                        element.style.opacity = '0.5';
                        element.style.cursor = 'not-allowed';
                    }
                }
            }
        });

        // Login ID should always be enabled for search/view purposes
        const loginIdElement = document.getElementById('loginId');
        if (loginIdElement) {
            loginIdElement.disabled = false;
            loginIdElement.style.backgroundColor = '#fff';
            loginIdElement.style.cursor = 'auto';
        }

        // Ensure Behind The Scene fields always remain readonly
        const readonlyFields = ['createdBy', 'createdOn', 'modifiedBy', 'modifiedOn', 'supervisedBy', 'supervisedOn'];
        readonlyFields.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.disabled = false;
                element.readOnly = true;
                element.style.backgroundColor = '#f5f5f5';
                element.style.cursor = 'not-allowed';
            }
        });

        // Disable search button in edit mode only
        const clientIdSearchButton = document.querySelector('#userId').parentElement.querySelector('.btn-inline-search');
        if (clientIdSearchButton) {
            clientIdSearchButton.disabled = enabled && currentUser;
            clientIdSearchButton.style.opacity = (enabled && currentUser) ? '0.5' : '1';
        }

        updateButtonStates();
    }

    function updateButtonStates() {
        const buttons = document.querySelectorAll('.action-btn');
        buttons.forEach(btn => {
            const action = btn.dataset.action;
            if (isUserClosed) {
                // User is closed: only Cancel is active
                btn.style.opacity = (action === 'cancel') ? '1' : '0.5';
                btn.disabled = !(action === 'cancel');
            } else if (isEditMode) {
                // In edit mode: only Save and Cancel are active
                btn.style.opacity = (action === 'save' || action === 'cancel') ? '1' : '0.5';
                btn.disabled = !(action === 'save' || action === 'cancel');
            } else if (currentUser) {
                // User is loaded (viewing): View and Add are disabled, Edit and Delete are active, Cancel is active
                btn.style.opacity = (action === 'edit' || action === 'delete' || action === 'cancel') ? '1' : '0.5';
                btn.disabled = !(action === 'edit' || action === 'delete' || action === 'cancel');
            } else if (userNotFound) {
                // User not found after search: View, Add, and Cancel are active
                btn.style.opacity = (action === 'view' || action === 'add' || action === 'cancel') ? '1' : '0.5';
                btn.disabled = !(action === 'view' || action === 'add' || action === 'cancel');
            } else {
                // Initial state: only View and Cancel are active
                btn.style.opacity = (action === 'view' || action === 'cancel') ? '1' : '0.5';
                btn.disabled = !(action === 'view' || action === 'cancel');
            }
        });
    }

    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function showStatus(message, type = 'info', details = null) {
        const statusDiv = document.getElementById('statusMessage');
        if (!statusDiv) {
            console.warn('Status message element not found:', message);
            return;
        }
        
        let fullMessage = message;
        // If error and details provided, append Status and Message from details
        if (type === 'error' && details && (details.Status || details.Message)) {
            fullMessage += `\n[${details.Status || ''}] ${details.Message || ''}`;
        }
        
        // Map type to appropriate icon and color
        const typeConfig = {
            'info': { icon: 'bi-info-circle-fill', class: 'alert-info' },
            'success': { icon: 'bi-check-circle-fill', class: 'alert-success' },
            'warning': { icon: 'bi-exclamation-triangle-fill', class: 'alert-warning' },
            'error': { icon: 'bi-x-circle-fill', class: 'alert-danger' },
            'loading': { icon: 'bi-hourglass-split', class: 'alert-info' }
        };
        
        const config = typeConfig[type] || typeConfig['info'];
        
        // Create snackbar content with icon
        statusDiv.innerHTML = `
            <i class="bi ${config.icon}" style="margin-right: 8px;"></i>
            <span>${fullMessage}</span>
            <button type="button" class="btn-close btn-close-white ms-auto" aria-label="Close"></button>
        `;
        
        statusDiv.className = `alert ${config.class} d-flex align-items-center`;
        statusDiv.style.display = 'flex';
        
        // Close button functionality
        const closeBtn = statusDiv.querySelector('.btn-close');
        if (closeBtn) {
            closeBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (statusTimeout) {
                    clearTimeout(statusTimeout);
                    statusTimeout = null;
                }
                statusDiv.classList.add('hiding');
                setTimeout(() => {
                    statusDiv.style.display = 'none';
                    statusDiv.classList.remove('hiding');
                    statusDiv.className = 'alert';
                    statusDiv.innerHTML = '';
                }, 300);
            };
        }
        
        // Clear any existing timeout to prevent repeated animations
        if (statusTimeout) {
            clearTimeout(statusTimeout);
            statusTimeout = null;
        }
        
        // Auto-hide after 3 seconds
        statusTimeout = setTimeout(() => {
            statusDiv.classList.add('hiding');
            setTimeout(() => {
                statusDiv.style.display = 'none';
                statusDiv.classList.remove('hiding');
                statusDiv.className = 'alert';
                statusDiv.innerHTML = '';
                statusTimeout = null;
            }, 300);
        }, 3000);
    }

    // Initialize when DOM is loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeUserMaintenance);
    } else {
        initializeUserMaintenance();
    }

    // Add snackbar styling
    const style = document.createElement('style');
    style.textContent = `
        /* Snackbar/Toast Notification Styles */
        #statusMessage {
            position: fixed;
            top: 20px;
            left: 20px;
            z-index: 9999;
            min-width: 300px;
            max-width: 500px;
            padding: 16px 20px;
            border-radius: 8px;
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
            display: none !important;
            align-items: center;
            gap: 12px;
            font-size: 14px;
            font-weight: 500;
            animation: slideInLeft 0.3s ease-out;
            border: none;
        }
        
        #statusMessage.d-flex {
            display: flex !important;
        }
        
        #statusMessage i {
            font-size: 20px;
            flex-shrink: 0;
        }
        
        #statusMessage span {
            flex: 1;
            line-height: 1.5;
        }
        
        #statusMessage .btn-close {
            flex-shrink: 0;
            opacity: 1;
            width: 20px;
            height: 20px;
            padding: 0;
            background: transparent;
            background-size: 12px;
            filter: brightness(0) invert(1);
            border: none;
        }
        
        #statusMessage .btn-close:hover {
            opacity: 0.8;
            transform: scale(1.1);
        }
        
        /* Alert color overrides for better snackbar appearance */
        #statusMessage.alert-success {
            background-color: #28a745;
            color: white;
            border-left: 4px solid #1e7e34;
        }
        
        #statusMessage.alert-danger {
            background-color: #dc3545;
            color: white;
            border-left: 4px solid #bd2130;
        }
        
        #statusMessage.alert-warning {
            background-color: #ffc107;
            color: #212529;
            border-left: 4px solid #d39e00;
        }
        
        #statusMessage.alert-warning .btn-close {
            filter: brightness(0) invert(0);
        }
        
        #statusMessage.alert-info {
            background-color: #17a2b8;
            color: white;
            border-left: 4px solid #117a8b;
        }
        
        @keyframes slideInLeft {
            from {
                transform: translateX(-100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutLeft {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(-100%);
                opacity: 0;
            }
        }
        
        #statusMessage.hiding {
            animation: slideOutLeft 0.3s ease-in;
        }
        
        /* Responsive design for mobile */
        @media (max-width: 768px) {
            #statusMessage {
                top: 10px;
                left: 10px;
                right: 10px;
                min-width: auto;
                max-width: none;
            }
        }
    `;
    document.head.appendChild(style);

})();