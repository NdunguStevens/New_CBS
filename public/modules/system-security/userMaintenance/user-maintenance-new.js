// User Maintenance Module with Service Integration
(async function() {
    const { ServiceLoader } = window;
    
    // Load required services
    await ServiceLoader.loadCore();
    await ServiceLoader.loadUserService();
    await ServiceLoader.loadLookupService();
    
    // Get services
    const UserService = window.UserService;
    const LookupService = window.LookupService;
    
    // Module state
    let currentUser = null;
    let isEditMode = false;
    let selectedUserIndex = -1;
    let userNotFound = false; // Track if search returned no user

    // Initialize the module
    async function initializeUserMaintenance() {
        await populateDropdowns();
        setupEventListeners();
        setupModalEventListeners();
        initializeFormState();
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
                OurBranchID: "002", // TODO: Get from session/context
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
                    userNotFound = true;
                    updateButtonStates();
                    return;
                }

                currentUser = result.data;
                userNotFound = false;
                populateForm(result.data);
                setEditMode(false);
                showStatus(`User loaded successfully`, 'success');
            } else {
                showStatus(result.message || `User '${loginId}' not found`, 'error');
                clearFormFields(true); // Preserve login ID for Add action
                currentUser = null;
                userNotFound = true; // Set flag to activate Add button
                // No user found, activate Add button
                updateButtonStates();
            }
        } catch (error) {
            console.error('Error fetching user:', error);
            showStatus('Failed to fetch user data. Please try again.', 'error');
            clearFormFields();
            currentUser = null;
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
        } else if (personalData.ClosedDate) {
            status = 'expired';
        } else {
            status = 'active';
        }
        document.getElementById('accountStatus').value = status;
        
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
        selectedUserIndex = -1;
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
        const userId = document.getElementById('userId').value.trim();
        // Map dropdown value to display
        let closeReasonDisplay = '';
        if (closeReasonId === 'superannuation') closeReasonDisplay = 'Superannuation';
        else if (closeReasonId === 'resigned') closeReasonDisplay = 'Resigned';
        else if (closeReasonId === 'terminated') closeReasonDisplay = 'Terminated';

        // Prepare request body
        const requestData = {
            OperatorID: operatorId,
            ClosedBy: operatorId,
            ClosedDate: new Date().toISOString(),
            ClosedReasonID: closeReasonId,
            ClosedReason: closeReasonText,
            SupervisedBy: operatorId,
            NewRecord: 0
        };
        try {
            showStatus('Closing user...', 'info');
            const result = await UserService.closeUser(requestData);
            if (result.success) {
                showStatus('User closed successfully', 'success');
                hideCloseUserModal();
                // Optionally refresh user data
                await handleLoginSearch();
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
                CreatedBy: currentUser ? (currentUser.Details02?.[0]?.CreatedBy || loginId) : loginId,
                CreatedOn: currentUser ? (currentUser.Details02?.[0]?.CreatedOn || new Date().toISOString()) : new Date().toISOString(),
                ModifiedBy: loginId, // Current operator
                ModifiedOn: new Date().toISOString(),
                SupervisedBy: null,
                NewRecord: currentUser ? 0 : 1 // 1 for new, 0 for edit
            };
            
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
        // Only allow editing of password, employeeId, languageId in edit mode. All fields in add mode.
        let editableFields;
        if (enabled && currentUser) {
            // Edit mode: only allow password, employeeId, languageId
            editableFields = ['password', 'confirmPassword', 'employeeId', 'languageId'];
        } else {
            // Add mode: allow all fields
            editableFields = [
                'userId', 'password', 'confirmPassword', 'employeeId', 'languageId',
                'fullName', 'title', 'address', 'city', 'country', 'phone', 'mobile',
                'email', 'gender', 'dateOfBirth', 'cannotChangePassword',
                'mustChangeNextLogin', 'allowPopupAlerts', 'accountStatus',
                'lockReason', 'remarks'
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

        updateButtonStates();
    }

    function updateButtonStates() {
        const buttons = document.querySelectorAll('.action-btn');
        buttons.forEach(btn => {
            const action = btn.dataset.action;
            if (isEditMode) {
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
        const statusText = statusDiv.querySelector('.status-text');
        const statusIcon = statusDiv.querySelector('.bi');

        let fullMessage = message;
        // If error and details provided, append Status and Message from details
        if (type === 'error' && details && (details.Status || details.Message)) {
            fullMessage += `\n[${details.Status || ''}] ${details.Message || ''}`;
        }
        statusText.textContent = fullMessage;
        statusDiv.className = `status ${type}`;

        // Update icon based on type
        statusIcon.className = 'bi ' + (
            type === 'success' ? 'bi-check-circle-fill' :
            type === 'error' ? 'bi-x-circle-fill' :
            type === 'warning' ? 'bi-exclamation-triangle-fill' :
            'bi-info-circle-fill'
        );
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            statusDiv.classList.add('hidden');
        }, 5000);
        
        // Close button functionality
        const closeBtn = statusDiv.querySelector('.status-close');
        closeBtn.onclick = () => statusDiv.classList.add('hidden');
    }

    // Initialize when DOM is loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeUserMaintenance);
    } else {
        initializeUserMaintenance();
    }

})();