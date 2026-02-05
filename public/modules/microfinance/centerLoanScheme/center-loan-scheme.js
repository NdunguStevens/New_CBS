/**
 * Center Loan Scheme - Main Controller
 * Handles all form interactions, lookups, and CRUD operations
 */

(function() {
    'use strict';

    // =========================================================================
    // State Management
    // =========================================================================
    let currentScheme = null;
    let isEditMode = false;
    let isAddMode = false;
    let activeSearchContext = null;
    let schemesList = [];       // List of all schemes for navigation
    let currentSchemeIndex = -1; // Current position in schemes list

    // =========================================================================
    // Environment Helper
    // =========================================================================
    function getEnv() {
        const e = window.Environment || {};
        const bankID = e.defaultBankId || e.defaultBankID || e.bankID || e.bankId || 
                       sessionStorage.getItem('BankID') || localStorage.getItem('BankID') || '00';
        const ourBranchID = e.branchID || e.branchId || 
                            sessionStorage.getItem('BranchID') || localStorage.getItem('BranchID') || '0325';
        const operatorID = e.operatorID || e.operatorId || 
                           sessionStorage.getItem('OperatorID') || localStorage.getItem('OperatorID') || 'ADMIN';
        return { bankID, ourBranchID, operatorID };
    }

    // =========================================================================
    // Toast Notifications
    // =========================================================================
    function ensureToastContainer() {
        let el = document.querySelector('[data-kairo-toast-container]');
        if (!el) {
            el = document.getElementById('toastContainer');
        }
        if (el) return el;

        el = document.createElement('div');
        el.className = 'kairo-toast-container';
        el.setAttribute('data-kairo-toast-container', '');
        el.setAttribute('aria-live', 'polite');
        el.setAttribute('aria-relevant', 'additions');
        document.body.appendChild(el);
        return el;
    }

    function showToast(message, { title = 'Notice', variant = 'info', timeoutMs = 5000 } = {}) {
        const container = ensureToastContainer();

        // Remove existing toasts
        container.querySelectorAll('.kairo-toast').forEach(t => t.remove());

        const toast = document.createElement('div');
        toast.className = `kairo-toast kairo-toast--${variant}`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-atomic', 'true');

        const body = document.createElement('div');
        body.className = 'kairo-toast__body';
        body.textContent = String(message || '');

        toast.appendChild(body);
        container.appendChild(toast);

        const remove = () => {
            try {
                toast.classList.remove('is-show');
                setTimeout(() => toast.remove(), 160);
            } catch { /* ignore */ }
        };

        setTimeout(() => toast.classList.add('is-show'), 0);
        if (timeoutMs && timeoutMs > 0) setTimeout(remove, timeoutMs);
    }

    function showSuccess(message) {
        showToast(message, { variant: 'success' });
    }

    function showError(message) {
        showToast(message, { variant: 'danger' });
    }

    function showWarning(message) {
        showToast(message, { variant: 'warning' });
    }

    function showInfo(message) {
        showToast(message, { variant: 'info' });
    }

    // =========================================================================
    // Search Dialog Management
    // =========================================================================
    const searchDialogConfig = {
        'scheme': {
            url: '../../common/searchDialogs/group-loan-scheme-search/group-loan-scheme-search.html',
            title: 'Loan Scheme Search',
            targetId: 'SchemeId',
            targetName: 'Description'
        },
        'loan-product': {
            url: '../../common/searchDialogs/group-product-search/group-product-search.html',
            title: 'Loan Product Search',
            targetId: 'LoanProductId',
            targetName: 'LoanProductName'
        },
        'advance-type': {
            url: '../../common/searchDialogs/group-product-search/group-product-search.html',
            title: 'Advance Type Search',
            targetId: 'AdvanceTypeId',
            targetName: 'AdvanceTypeName'
        },
        'collection-product': {
            url: '../../common/searchDialogs/group-product-search/group-product-search.html',
            title: 'Collection Product Search',
            targetId: 'CenterCollectionProductId',
            targetName: 'CenterCollectionProductName'
        },
        'deposit-product-primary': {
            url: '../../common/searchDialogs/group-product-search/group-product-search.html',
            title: 'Deposit Product Search',
            targetId: 'DepositProductIdPrimary',
            targetName: 'DepositProductNamePrimary'
        },
        'deposit-product-secondary': {
            url: '../../common/searchDialogs/group-product-search/group-product-search.html',
            title: 'Deposit Product Search',
            targetId: 'DepositProductIdSecondary',
            targetName: 'DepositProductNameSecondary'
        },
        'deposit-product-additional': {
            url: '../../common/searchDialogs/group-product-search/group-product-search.html',
            title: 'Deposit Product Search',
            targetId: 'DepositProductIdAdditional',
            targetName: 'DepositProductNameAdditional'
        }
    };

    function canUseSearchDialogs() {
        return isAddMode || isEditMode;
    }

    function openSearchDialog(lookupType) {
        const config = searchDialogConfig[lookupType];
        if (!config) {
            showWarning(`Unknown lookup type: ${lookupType}`);
            return;
        }

        // Store the active search context
        activeSearchContext = config;

        // Get the search modal elements
        const searchModal = document.getElementById('searchModal');
        const searchModalTitle = document.getElementById('searchModalTitle');
        const searchModalFrame = document.getElementById('searchModalFrame');

        if (!searchModal || !searchModalFrame) {
            showError('Search dialog not available');
            return;
        }

        // Set modal title and iframe source
        if (searchModalTitle) {
            searchModalTitle.textContent = config.title;
        }
        searchModalFrame.src = config.url;

        // Show the modal using Bootstrap
        const modal = new bootstrap.Modal(searchModal);
        modal.show();
    }

    async function handleSearchSelection(data) {
        if (!activeSearchContext || !data) return;

        const { targetId, targetName } = activeSearchContext;
        const lookupType = Object.keys(searchDialogConfig).find(
            key => searchDialogConfig[key].targetId === targetId
        );

        // For scheme search, set the SchemeId and call handleView to fetch fresh data
        if (lookupType === 'scheme') {
            const schemeId = data.LoanSchemeID || data.SchemeId || data.ID || '';
            
            // Set the SchemeId field first
            const schemeIdField = document.getElementById('SchemeId');
            if (schemeIdField) {
                schemeIdField.value = schemeId;
            }

            // Clear the context and close the modal BEFORE fetching
            activeSearchContext = null;
            const searchModal = document.getElementById('searchModal');
            if (searchModal) {
                const modal = bootstrap.Modal.getInstance(searchModal);
                if (modal) modal.hide();
            }

            // Fetch and populate the form with fresh data from API
            await handleView();
            return;
        } else {
            // For other lookups, just populate the ID and Name fields
            const idField = document.getElementById(targetId);
            const nameField = document.getElementById(targetName);

            if (idField) {
                idField.value = data.LoanSchemeID || data.GroupProductID || data.ProductID || data.ID || '';
            }

            if (nameField) {
                nameField.value = data.Description || data.GroupProductName || data.ProductName || data.Name || '';
            }
        }

        // Clear the context
        activeSearchContext = null;

        // Close the modal
        const searchModal = document.getElementById('searchModal');
        if (searchModal) {
            const modal = bootstrap.Modal.getInstance(searchModal);
            if (modal) modal.hide();
        }
    }

    // =========================================================================
    // Form Actions
    // =========================================================================
    async function handleView() {
        const schemeId = document.getElementById('SchemeId')?.value?.trim();
        
        if (!schemeId) {
            showWarning('Please enter a Scheme ID to view');
            return;
        }

        // Reset modes
        isEditMode = false;
        isAddMode = false;

        showInfo(`Loading scheme: ${schemeId}...`);
        
        // Fetch scheme data from API FIRST (before disabling form)
        const scheme = await loadSchemeData(schemeId);
        
        // Set form mode to view AFTER data is loaded
        setFormMode('view');
        
        if (scheme) {
            // Update the scheme index in the list if found
            const foundIndex = schemesList.findIndex(s => 
                (s.LoanSchemeID || s.SchemeId) === schemeId
            );
            if (foundIndex >= 0) {
                currentSchemeIndex = foundIndex;
            }
            showSuccess(`Scheme "${schemeId}" loaded successfully`);
        }
    }

    function handleAdd() {
        // Clear the form for new entry
        clearForm();
        
        isAddMode = true;
        isEditMode = false;
        setFormMode('add');

        showInfo('Add mode enabled. Fill in the scheme details.');
    }

    function handleEdit() {
        if (!currentScheme) {
            showWarning('Please view a scheme first before editing');
            return;
        }

        isEditMode = true;
        isAddMode = false;
        setFormMode('edit');

        showInfo('Edit mode enabled. Make your changes and save.');
    }

    function handleDelete() {
        if (!currentScheme) {
            showWarning('Please view a scheme first before deleting');
            return;
        }

        // Show confirmation dialog
        if (window.ConfirmationDialog) {
            window.ConfirmationDialog.show({
                title: 'Confirm Delete',
                message: `Are you sure you want to delete scheme "${currentScheme.SchemeId}"?`,
                confirmText: 'Delete',
                cancelText: 'Cancel',
                variant: 'danger',
                onConfirm: () => performDelete()
            });
        } else {
            if (confirm(`Are you sure you want to delete scheme "${currentScheme.SchemeId}"?`)) {
                performDelete();
            }
        }
    }

    function performDelete() {
        // TODO: Implement actual API call to delete
        showSuccess('Scheme deleted successfully');
        clearForm();
        setFormMode('view');
    }

    function handleSave() {
        if (!isAddMode && !isEditMode) {
            showWarning('Please enter Add or Edit mode first');
            return;
        }

        // Validate required fields
        if (!validateForm()) {
            return;
        }

        // Collect form data
        const formData = collectFormData();

        if (isAddMode) {
            // TODO: Implement actual API call to create
            showSuccess('Scheme created successfully');
        } else {
            // TODO: Implement actual API call to update
            showSuccess('Scheme updated successfully');
        }

        // Reset modes
        isAddMode = false;
        isEditMode = false;
        setFormMode('view');
    }

    function handleCancel() {
        // Reset modes
        isAddMode = false;
        isEditMode = false;
        
        // Clear the form
        clearForm();
        
        // Reset to view mode
        setFormMode('view');
        
        // Update collateral sections visibility (all hidden since checkboxes are cleared)
        updateCollateralSectionsVisibility();
        
        showInfo('Form cleared');
    }

    // =========================================================================
    // Navigation
    // =========================================================================
    async function handlePrevious() {
        if (schemesList.length === 0) {
            showWarning('No schemes loaded for navigation');
            return;
        }

        if (currentSchemeIndex > 0) {
            currentSchemeIndex--;
            const prevScheme = schemesList[currentSchemeIndex];
            await loadSchemeData(prevScheme.LoanSchemeID || prevScheme.SchemeId, -1);
            showInfo(`Scheme ${currentSchemeIndex + 1} of ${schemesList.length}`);
        } else {
            showInfo('Already at the first scheme');
        }
    }

    async function handleNext() {
        if (schemesList.length === 0) {
            showWarning('No schemes loaded for navigation');
            return;
        }

        if (currentSchemeIndex < schemesList.length - 1) {
            currentSchemeIndex++;
            const nextScheme = schemesList[currentSchemeIndex];
            await loadSchemeData(nextScheme.LoanSchemeID || nextScheme.SchemeId, 1);
            showInfo(`Scheme ${currentSchemeIndex + 1} of ${schemesList.length}`);
        } else {
            showInfo('Already at the last scheme');
        }
    }

    // =========================================================================
    // Form Helpers
    // =========================================================================
    function setFormMode(mode) {
        const isReadOnly = mode === 'view';
        
        // Fields that should remain disabled during edit mode (key identifiers)
        const editProtectedFields = ['SchemeId', 'LoanProductId', 'InstallmentFrequency'];
        // Lookup types that should be disabled during edit mode
        const editProtectedLookups = ['scheme', 'loan-product'];
        
        // Get all form inputs
        const inputs = document.querySelectorAll('.form-card input:not([readonly]), .form-card select');
        const readonlyInputs = document.querySelectorAll('.form-card input[readonly]');
        const lookupButtons = document.querySelectorAll('.form-card [data-mcs-lookup]');
        
        inputs.forEach(input => {
            // Keep SchemeId always enabled for search functionality (in view mode)
            if (input.id === 'SchemeId') {
                // In edit mode, disable SchemeId; in view/add mode, keep enabled for search
                input.disabled = (mode === 'edit');
                return;
            }
            
            // Keep LoanProductId and InstallmentFrequency disabled during edit
            if (mode === 'edit' && editProtectedFields.includes(input.id)) {
                input.disabled = true;
                return;
            }
            
            if (mode === 'view') {
                input.disabled = true;
            } else {
                input.disabled = false;
            }
        });

        // Keep readonly inputs always readonly
        readonlyInputs.forEach(input => {
            input.disabled = true;
        });

        // Handle lookup button states
        lookupButtons.forEach(btn => {
            const lookupType = btn.getAttribute('data-mcs-lookup');
            
            if (mode === 'edit' && editProtectedLookups.includes(lookupType)) {
                // Disable protected lookups during edit
                btn.disabled = true;
            } else if (mode === 'view') {
                // In view mode, only scheme lookup is enabled (for search)
                btn.disabled = (lookupType !== 'scheme');
            } else {
                // In add mode, all lookups are enabled
                btn.disabled = false;
            }
        });

        // Update action buttons state
        updateActionButtons(mode);
    }

    function updateActionButtons(mode) {
        const btnView = document.querySelector('[data-mcs-action="view"]');
        const btnAdd = document.querySelector('[data-mcs-action="add"]');
        const btnEdit = document.querySelector('[data-mcs-action="edit"]');
        const btnDelete = document.querySelector('[data-mcs-action="delete"]');
        const btnSave = document.querySelector('[data-mcs-action="save"]');
        const btnCancel = document.querySelector('[data-mcs-action="cancel"]');

        switch (mode) {
            case 'view':
                // When data is loaded, disable View/Add, enable Edit/Delete
                // When no data loaded, enable View/Add, disable Edit/Delete
                if (btnView) btnView.disabled = !!currentScheme;
                if (btnAdd) btnAdd.disabled = !!currentScheme;
                if (btnEdit) btnEdit.disabled = !currentScheme;
                if (btnDelete) btnDelete.disabled = !currentScheme;
                if (btnSave) btnSave.disabled = true;
                if (btnCancel) btnCancel.disabled = false;
                break;
            case 'add':
            case 'edit':
                if (btnView) btnView.disabled = true;
                if (btnAdd) btnAdd.disabled = true;
                if (btnEdit) btnEdit.disabled = true;
                if (btnDelete) btnDelete.disabled = true;
                if (btnSave) btnSave.disabled = false;
                if (btnCancel) btnCancel.disabled = false;
                break;
        }
    }

    function validateForm() {
        const schemeId = document.getElementById('SchemeId')?.value?.trim();
        const loanProductId = document.getElementById('LoanProductId')?.value?.trim();

        if (!schemeId) {
            showError('Scheme ID is required');
            document.getElementById('SchemeId')?.focus();
            return false;
        }

        if (!loanProductId) {
            showError('Loan Product ID is required');
            document.getElementById('LoanProductId')?.focus();
            return false;
        }

        return true;
    }

    function collectFormData() {
        return {
            SchemeId: document.getElementById('SchemeId')?.value?.trim() || '',
            Description: document.getElementById('Description')?.value?.trim() || '',
            LoanProductId: document.getElementById('LoanProductId')?.value?.trim() || '',
            LoanProductName: document.getElementById('LoanProductName')?.value?.trim() || '',
            GroupCycleTypeId: document.getElementById('GroupCycleTypeId')?.value || '',
            CycleWiseGroupLoanMenu: document.getElementById('CycleWiseGroupLoanMenu')?.checked || false,
            InstallmentFrequency: document.getElementById('InstallmentFrequency')?.value?.trim() || '',
            LoanAmountRestricted: document.getElementById('LoanAmountRestricted')?.checked || false,
            AdvanceTypeId: document.getElementById('AdvanceTypeId')?.value?.trim() || '',
            CenterCollectionProductId: document.getElementById('CenterCollectionProductId')?.value?.trim() || '',
            PrimaryCollateralRequired: document.getElementById('PrimaryCollateralRequired')?.checked || false,
            SecondaryCollateralRequired: document.getElementById('SecondaryCollateralRequired')?.checked || false,
            AdditionalCollateralRequired: document.getElementById('AdditionalCollateralRequired')?.checked || false,
            PrimaryCollateral: document.getElementById('PrimaryCollateral')?.value || '',
            DepositProductIdPrimary: document.getElementById('DepositProductIdPrimary')?.value?.trim() || '',
            SavingToLoanRatio: document.getElementById('SavingToLoanRatio')?.value?.trim() || '',
            SLRecoveryType: document.getElementById('SLRecoveryType')?.value || '',
            CollectSavingWithInstallment: document.getElementById('CollectSavingWithInstallment')?.checked || false,
            SavingsCollectionType: document.getElementById('SavingsCollectionType')?.value || '',
            SavingsValue: document.getElementById('SavingsValue')?.value?.trim() || '',
            SecondaryCollateral: document.getElementById('SecondaryCollateral')?.value || '',
            DepositProductIdSecondary: document.getElementById('DepositProductIdSecondary')?.value?.trim() || '',
            AdditionalCollateral: document.getElementById('AdditionalCollateral')?.value || '',
            DepositProductIdAdditional: document.getElementById('DepositProductIdAdditional')?.value?.trim() || ''
        };
    }

    function populateForm(data) {
        if (!data) return;

        // Scheme Identification
        setFieldValue('SchemeId', data.SchemeId || data.LoanSchemeID);
        setFieldValue('Description', data.Description);
        setFieldValue('LoanProductId', data.LoanProductId || data.GroupProductID);
        setFieldValue('LoanProductName', data.LoanProductName || data.GroupProductName);
        setFieldValue('GroupCycleTypeId', data.GroupCycleTypeId);
        setCheckboxValue('CycleWiseGroupLoanMenu', data.CycleWiseGroupLoanMenu);
        setFieldValue('InstallmentFrequency', data.InstallmentFrequency);
        setCheckboxValue('LoanAmountRestricted', data.LoanAmountRestricted);
        setFieldValue('AdvanceTypeId', data.AdvanceTypeId);
        setFieldValue('AdvanceTypeName', data.AdvanceTypeName);
        setFieldValue('CenterCollectionProductId', data.CenterCollectionProductId);
        setFieldValue('CenterCollectionProductName', data.CenterCollectionProductName);

        // Required Collateral - log values for debugging
        console.log('Collateral checkbox values:', {
            PrimaryCollateralRequired: data.PrimaryCollateralRequired,
            SecondaryCollateralRequired: data.SecondaryCollateralRequired,
            AdditionalCollateralRequired: data.AdditionalCollateralRequired
        });
        setCheckboxValue('PrimaryCollateralRequired', data.PrimaryCollateralRequired);
        setCheckboxValue('SecondaryCollateralRequired', data.SecondaryCollateralRequired);
        setCheckboxValue('AdditionalCollateralRequired', data.AdditionalCollateralRequired);

        // Primary Collateral Details
        setFieldValue('PrimaryCollateral', data.PrimaryCollateral);
        setFieldValue('PrimaryCollateralName', data.PrimaryCollateralName);
        setFieldValue('DepositProductIdPrimary', data.DepositProductIdPrimary);
        setFieldValue('DepositProductNamePrimary', data.DepositProductNamePrimary);
        setFieldValue('SavingToLoanRatio', data.SavingToLoanRatio);
        setFieldValue('SLRecoveryType', data.SLRecoveryType);
        setCheckboxValue('CollectSavingWithInstallment', data.CollectSavingWithInstallment);
        setFieldValue('SavingsCollectionType', data.SavingsCollectionType);
        setFieldValue('SavingsValue', data.SavingsValue);

        // Secondary Collateral Details
        setFieldValue('SecondaryCollateral', data.SecondaryCollateral);
        setFieldValue('SecondaryCollateralName', data.SecondaryCollateralName);
        setFieldValue('DepositProductIdSecondary', data.DepositProductIdSecondary);
        setFieldValue('DepositProductNameSecondary', data.DepositProductNameSecondary);

        // Additional Collateral Details
        setFieldValue('AdditionalCollateral', data.AdditionalCollateral);
        setFieldValue('AdditionalCollateralName', data.AdditionalCollateralName);
        setFieldValue('DepositProductIdAdditional', data.DepositProductIdAdditional);
        setFieldValue('DepositProductNameAdditional', data.DepositProductNameAdditional);

        // Audit fields
        setFieldValue('CreatedBy', data.CreatedBy);
        setFieldValue('CreatedOn', data.CreatedOn);
        setFieldValue('ModifiedBy', data.ModifiedBy);
        setFieldValue('ModifiedOn', data.ModifiedOn);
        setFieldValue('SupervisedBy', data.SupervisedBy);
        setFieldValue('SupervisedOn', data.SupervisedOn);

        // Update collateral sections visibility based on checkbox states
        updateCollateralSectionsVisibility();
    }

    /**
     * Show/hide collateral detail sections based on checkbox states
     */
    function updateCollateralSectionsVisibility() {
        const primaryRequired = document.getElementById('PrimaryCollateralRequired')?.checked;
        const secondaryRequired = document.getElementById('SecondaryCollateralRequired')?.checked;
        const additionalRequired = document.getElementById('AdditionalCollateralRequired')?.checked;

        // Get the collateral detail sections
        const primarySection = document.querySelector('[data-section="primary-collateral"]');
        const secondarySection = document.querySelector('[data-section="secondary-collateral"]');
        const additionalSection = document.querySelector('[data-section="additional-collateral"]');

        // Show/hide based on checkbox state
        if (primarySection) {
            primarySection.style.display = primaryRequired ? '' : 'none';
        }
        if (secondarySection) {
            secondarySection.style.display = secondaryRequired ? '' : 'none';
        }
        if (additionalSection) {
            additionalSection.style.display = additionalRequired ? '' : 'none';
        }

        console.log('Collateral sections visibility updated:', {
            primary: primaryRequired,
            secondary: secondaryRequired,
            additional: additionalRequired
        });
    }

    function setFieldValue(fieldId, value) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.value = value || '';
        }
    }

    /**
     * Convert any value to a boolean for checkbox
     */
    function toBoolean(value) {
        if (value === true || value === 1 || value === '1' || value === 'true' || value === 'True' || value === 'TRUE') {
            return true;
        }
        return false;
    }

    function setCheckboxValue(fieldId, value) {
        const field = document.getElementById(fieldId);
        if (!field) {
            console.warn(`Checkbox field not found: ${fieldId}`);
            return;
        }
        
        const isChecked = toBoolean(value);
        console.log(`Setting checkbox ${fieldId}:`, value, '-> isChecked:', isChecked);
        
        // Direct property assignment is the most reliable way
        field.checked = isChecked;
        
        // Force the visual state by directly manipulating the element
        if (isChecked) {
            field.setAttribute('checked', 'checked');
        } else {
            field.removeAttribute('checked');
        }
        
        // Add/remove visual indicator class for checked state in view mode
        const formCheck = field.closest('.form-check');
        if (formCheck) {
            if (isChecked) {
                formCheck.classList.add('is-checked-view');
            } else {
                formCheck.classList.remove('is-checked-view');
            }
        }
        
        console.log(`Checkbox ${fieldId} final state:`, field.checked);
    }

    function clearForm() {
        const form = document.querySelector('.form-card');
        if (!form) return;

        // Clear all inputs
        form.querySelectorAll('input[type="text"], input[type="number"]').forEach(input => {
            input.value = '';
        });

        // Uncheck all checkboxes
        form.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });

        // Reset selects to first option
        form.querySelectorAll('select').forEach(select => {
            select.selectedIndex = 0;
        });

        currentScheme = null;
    }

    async function loadSchemeData(schemeId, direction = 0) {
        const { bankID, ourBranchID, operatorID } = getEnv();
        
        const requestData = {
            BankID: bankID,
            OurBranchID: ourBranchID,
            LoanSchemeID: schemeId || '',
            OperatorID: operatorID,
            Direction: direction
        };

        try {
            // Check if GroupService is available
            if (!window.GroupService) {
                showError('GroupService not available. Please ensure services are loaded.');
                console.error('GroupService not found');
                return null;
            }

            const response = await window.GroupService.getGroupLoanSchemes(requestData);
            console.log('Group Loan Schemes Response:', response);

            // Handle response - data is in response.data.Details01
            const details = response?.data?.Details01 || response?.ResponseData || [];
            const data = Array.isArray(details) ? details[0] : details;

            if (data && data.LoanSchemeID) {
                // Log raw API checkbox values for debugging
                console.log('Raw API checkbox values:', {
                    IsStaggered: data.IsStaggered,
                    RestrictLoanAmount: data.RestrictLoanAmount,
                    PrimaryCollateralReq: data.PrimaryCollateralReq,
                    SecondaryCollateralReq: data.SecondaryCollateralReq,
                    AdditionalCollateralReq: data.AdditionalCollateralReq,
                    CollectSavingWithInst: data.CollectSavingWithInst
                });

                // Map API response to form fields based on actual response structure
                currentScheme = {
                    SchemeId: data.LoanSchemeID || '',
                    Description: data.Description || '',
                    LoanProductId: data.LoanProductID || '',
                    LoanProductName: data.LoanProductName || '',
                    LoanProductCurrencyId: data.LoanProductCurrencyID || '',
                    GroupCycleTypeId: data.LoanCycleTypeID || '',
                    CycleWiseGroupLoanMenu: toBoolean(data.IsStaggered),
                    InstallmentFrequency: data.InstallmentFrequency || data.InstallmentFrequencyID || '',
                    LoanAmountRestricted: toBoolean(data.RestrictLoanAmount),
                    AdvanceTypeId: data.WFAdvTypeID || '',
                    AdvanceTypeName: data.WFAdvTypeName || '',
                    CenterCollectionProductId: data.GroupCollectionProductID || '',
                    CenterCollectionProductName: data.GroupCollectionProductName || '',
                    // Required Collateral checkboxes - use toBoolean for proper conversion
                    PrimaryCollateralRequired: toBoolean(data.PrimaryCollateralReq),
                    SecondaryCollateralRequired: toBoolean(data.SecondaryCollateralReq),
                    AdditionalCollateralRequired: toBoolean(data.AdditionalCollateralReq),
                    // Primary Collateral Details
                    PrimaryCollateral: data.PrimaryCollateralID || '',
                    PrimaryCollateralName: data.PrimaryCollateralID || '', // Use ID as name if no separate name field
                    DepositProductIdPrimary: data.PrimaryProductID || '',
                    DepositProductNamePrimary: data.PrimaryProductName || '',
                    SavingToLoanRatio: data.SavingToLoanRatio || '',
                    SLRecoveryType: data.SLRecoveryType || '',
                    CollectSavingWithInstallment: toBoolean(data.CollectSavingWithInst),
                    SavingsCollectionType: data.SavingsTypeID || '',
                    SavingsValue: data.SavingsAmount || '',
                    // Secondary Collateral Details
                    SecondaryCollateral: data.SecondaryCollateralID || '',
                    SecondaryCollateralName: data.SecondaryCollateralID || '',
                    DepositProductIdSecondary: data.SecondaryProductID || '',
                    DepositProductNameSecondary: data.SecondaryProductName || '',
                    // Additional Collateral Details
                    AdditionalCollateral: data.AdditionalCollateralID || '',
                    AdditionalCollateralName: data.AdditionalCollateralID || '',
                    DepositProductIdAdditional: data.AdditionalProductID || '',
                    DepositProductNameAdditional: data.AdditionalProductName || '',
                    // Additional fields
                    MinLoanAmount: data.MinLoanAmount || '',
                    MaxLoanAmount: data.MaxLoanAmount || '',
                    MinLoanTerm: data.MinLoanTerm || '',
                    MaxLoanTerm: data.MaxLoanTerm || '',
                    IsUsed: data.IsUsed || 0,
                    UpdateCount: data.UpdateCount || 0,
                    CanChangeLoanProductID: data.CanChangeLoanProductID || 0,
                    // Audit fields
                    CreatedBy: data.CreatedBy || '',
                    CreatedOn: formatDateTime(data.CreatedOn),
                    ModifiedBy: data.ModifiedBy || '',
                    ModifiedOn: formatDateTime(data.ModifiedOn),
                    SupervisedBy: data.SupervisedBy || '',
                    SupervisedOn: formatDateTime(data.SupervisedOn)
                };

                populateForm(currentScheme);
                
                // Verify checkboxes are set after populate
                setTimeout(() => {
                    const primaryCb = document.getElementById('PrimaryCollateralRequired');
                    const secondaryCb = document.getElementById('SecondaryCollateralRequired');
                    const additionalCb = document.getElementById('AdditionalCollateralRequired');
                    console.log('After populate - checkbox states:', {
                        primary: primaryCb?.checked,
                        secondary: secondaryCb?.checked,
                        additional: additionalCb?.checked
                    });
                }, 100);
                
                updateActionButtons('view');
                return currentScheme;
            } else if (response?.success === false || response?.code !== '00') {
                showError(response?.message || 'Failed to load scheme');
                return null;
            } else {
                showWarning('No scheme found with the provided ID');
                return null;
            }
        } catch (error) {
            console.error('Error loading scheme data:', error);
            showError('Failed to load scheme data: ' + (error.message || 'Unknown error'));
            return null;
        }
    }

    /**
     * Format date/time for display
     */
    function formatDateTime(dateStr) {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dateStr;
            return date.toLocaleString();
        } catch {
            return dateStr;
        }
    }

    /**
     * Fetch all loan schemes for navigation (on page load)
     */
    async function fetchAllSchemes() {
        const { bankID, ourBranchID, operatorID } = getEnv();
        
        const requestData = {
            BankID: bankID,
            OurBranchID: ourBranchID,
            LoanSchemeID: '',  // Empty to get all schemes
            OperatorID: operatorID,
            Direction: 0       // 0 for all/first
        };

        try {
            if (!window.GroupService) {
                console.warn('GroupService not available for fetching schemes list');
                return;
            }

            const response = await window.GroupService.getGroupLoanSchemes(requestData);
            console.log('Fetch All Schemes Response:', response);
            
            // Handle response - data is in response.data.Details01
            const details = response?.data?.Details01 || response?.ResponseData || [];
            schemesList = Array.isArray(details) ? details : [details];
            
            // Filter out empty entries
            schemesList = schemesList.filter(s => s && s.LoanSchemeID);
            
            console.log(`Loaded ${schemesList.length} loan schemes`);

            // Load the first scheme if available
            if (schemesList.length > 0) {
                currentSchemeIndex = 0;
                await loadSchemeData(schemesList[0].LoanSchemeID);
            }
        } catch (error) {
            console.error('Error fetching all schemes:', error);
        }
    }

    // =========================================================================
    // Child Form Management
    // =========================================================================
    function openChildForm(formName) {
        const childInline = document.querySelector('[data-child-inline]');
        const childIframe = document.querySelector('[data-child-iframe]');
        const mainForm = document.querySelector('[data-main-form]');
        const mainContainer = document.querySelector('.main-container');

        if (!childInline || !childIframe || !mainForm || !mainContainer) {
            console.error('Required elements for child form not found.');
            return;
        }

        const formConfig = {
            'center-loan-menu': { url: 'dataEntry/center-loan-menu.html' },
            'products': { url: 'dataEntry/products.html' }
        };

        const config = formConfig[formName];
        if (config) {
            console.log('Opening child form:', formName, 'URL:', config.url);
            
            // Animate: Hide main form, show child form
            mainContainer.classList.add('child-opening');
            childInline.hidden = false;
            
            // Load iframe
            childIframe.onload = function() {
                console.log('Iframe loaded successfully:', config.url);
            };
            childIframe.onerror = function() {
                console.error('Iframe failed to load:', config.url);
            };
            childIframe.src = config.url;
            
            // Small delay to ensure CSS transitions work
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    mainContainer.classList.add('child-open');
                    childInline.classList.add('is-visible');
                    childInline.classList.remove('is-closing');
                    
                    // Clean up opening state after animation
                    setTimeout(() => {
                        mainContainer.classList.remove('child-opening');
                        mainForm.hidden = true;
                    }, 350);
                });
            });
        } else {
            console.error('No config found for form:', formName);
        }
    }

    function closeChildForm() {
        const childInline = document.querySelector('[data-child-inline]');
        const childIframe = document.querySelector('[data-child-iframe]');
        const mainForm = document.querySelector('[data-main-form]');
        const mainContainer = document.querySelector('.main-container');

        if (!childInline || !mainContainer) return;
        
        // Animate: Hide child form, show main form
        mainContainer.classList.add('child-closing');
        childInline.classList.add('is-closing');
        childInline.classList.remove('is-visible');
        
        // Show main form immediately for the animation
        if (mainForm) mainForm.hidden = false;
        
        // Wait for animation to complete
        setTimeout(() => {
            childInline.hidden = true;
            mainContainer.classList.remove('child-open', 'child-closing');
            if (childIframe) childIframe.src = 'about:blank';
        }, 350);
    }

    // =========================================================================
    // Sidebar Management
    // =========================================================================
    function initSidebar() {
        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('main-sidebar');
        
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', function() {
                sidebar.classList.toggle('collapsed');
                const isExpanded = !sidebar.classList.contains('collapsed');
                sidebarToggle.setAttribute('aria-expanded', isExpanded);
            });
        }

        // Nav section toggles
        document.querySelectorAll('.nav-arrow--card').forEach(arrow => {
            arrow.addEventListener('click', function(e) {
                e.stopPropagation();
                const section = this.closest('.nav-section');
                const items = section.querySelector('.nav-items--card');
                const isOpen = section.classList.toggle('is-open');
                
                this.setAttribute('aria-expanded', isOpen);
                items.hidden = !isOpen;
                
                const icon = this.querySelector('i');
                icon.className = isOpen ? 'bi bi-chevron-up' : 'bi bi-chevron-down';
            });
        });

        // Sidebar item click handlers
        document.querySelectorAll('.sidebar-item[data-child-form]').forEach(item => {
            item.addEventListener('click', function() {
                const formName = this.dataset.childForm;
                openChildForm(formName);
            });
        });

        // Sidebar search functionality
        const submoduleSearch = document.getElementById('submoduleSearch');
        const navSections = document.querySelectorAll('.nav-section[data-nav-section]');

        if (submoduleSearch && navSections.length > 0) {
            submoduleSearch.addEventListener('input', function() {
                const searchTerm = this.value.toLowerCase().trim();

                navSections.forEach(section => {
                    const items = section.querySelectorAll('.sidebar-item');
                    let sectionHasVisibleItems = false;

                    items.forEach(item => {
                        const title = item.querySelector('.sidebar-item__title')?.textContent.toLowerCase() || '';
                        const description = item.querySelector('.sidebar-item__description')?.textContent.toLowerCase() || '';
                        const isMatch = title.includes(searchTerm) || description.includes(searchTerm);
                        
                        item.hidden = !isMatch;
                        if (isMatch) {
                            sectionHasVisibleItems = true;
                        }
                    });

                    // Toggle section visibility based on search results
                    const navItems = section.querySelector('.nav-items--card');
                    const navArrow = section.querySelector('.nav-arrow--card');
                    const arrowIcon = navArrow?.querySelector('i');

                    if (searchTerm.length > 0) {
                        if (sectionHasVisibleItems) {
                            if (!section.classList.contains('is-open')) {
                                section.classList.add('is-open');
                                navItems.hidden = false;
                                if (navArrow) navArrow.setAttribute('aria-expanded', 'true');
                                if (arrowIcon) arrowIcon.className = 'bi bi-chevron-up';
                            }
                        } else {
                            if (section.classList.contains('is-open')) {
                                section.classList.remove('is-open');
                                navItems.hidden = true;
                                if (navArrow) navArrow.setAttribute('aria-expanded', 'false');
                                if (arrowIcon) arrowIcon.className = 'bi bi-chevron-down';
                            }
                        }
                    } else {
                        items.forEach(item => item.hidden = false);
                    }
                });
            });
        }
    }

    // =========================================================================
    // Section Toggles
    // =========================================================================
    function initSectionToggles() {
        document.querySelectorAll('[data-section-toggle]').forEach(header => {
            header.addEventListener('click', function() {
                const section = this.closest('.form-section');
                const content = section.querySelector('[data-section-content]');
                const btn = this.querySelector('.section-toggle-btn');
                const icon = btn.querySelector('i');
                const isExpanded = btn.getAttribute('aria-expanded') === 'true';
                
                btn.setAttribute('aria-expanded', !isExpanded);
                content.hidden = isExpanded;
                icon.className = isExpanded ? 'bi bi-chevron-down' : 'bi bi-chevron-up';
            });
        });
    }

    // =========================================================================
    // Event Listeners
    // =========================================================================
    function initEventListeners() {
        // Lookup button handlers
        document.querySelectorAll('[data-mcs-lookup]').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const lookupType = this.getAttribute('data-mcs-lookup');
                
                // Scheme search is always available (needed to view/load a scheme)
                // Other lookups require Add or Edit mode
                if (lookupType !== 'scheme' && !canUseSearchDialogs()) {
                    showWarning('Search is only available in Add or Edit mode.');
                    return;
                }
                
                openSearchDialog(lookupType);
            });
        });

        // Action button handlers
        document.querySelectorAll('[data-mcs-action]').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const actionType = this.getAttribute('data-mcs-action');
                
                switch (actionType) {
                    case 'view':
                        handleView();
                        break;
                    case 'add':
                        handleAdd();
                        break;
                    case 'edit':
                        handleEdit();
                        break;
                    case 'delete':
                        handleDelete();
                        break;
                    case 'save':
                        handleSave();
                        break;
                    case 'cancel':
                        handleCancel();
                        break;
                }
            });
        });

        // Navigation buttons
        document.querySelectorAll('.btn-nav').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const label = this.getAttribute('aria-label') || '';
                
                if (label.toLowerCase().includes('previous')) {
                    handlePrevious();
                } else if (label.toLowerCase().includes('next')) {
                    handleNext();
                }
            });
        });

        // Collateral checkbox change handlers - toggle section visibility
        const collateralCheckboxes = ['PrimaryCollateralRequired', 'SecondaryCollateralRequired', 'AdditionalCollateralRequired'];
        collateralCheckboxes.forEach(checkboxId => {
            const checkbox = document.getElementById(checkboxId);
            if (checkbox) {
                checkbox.addEventListener('change', updateCollateralSectionsVisibility);
            }
        });

        // Listen for messages from child iframes
        window.addEventListener('message', function(event) {
            if (event.data === 'closeChildForm' || event.data?.action === 'submoduleClosed') {
                closeChildForm();
            }
            
            // Handle search selection from modal iframe
            // Support multiple message formats from different search dialogs
            if (event.data?.type === 'GROUP_LOAN_SCHEME_SELECTED') {
                // Group Loan Scheme search dialog format
                handleSearchSelection(event.data.data || {
                    LoanSchemeID: event.data.schemeId,
                    Description: event.data.schemeName,
                    GroupProductID: event.data.groupProductId
                });
            } else if (event.data?.type === 'GROUP_PRODUCT_SELECTED') {
                // Group Product search dialog format
                handleSearchSelection(event.data.data || {
                    GroupProductID: event.data.productId,
                    GroupProductName: event.data.productName
                });
            } else if (event.data?.action === 'searchSelected' && event.data?.data) {
                // Generic search selected format
                handleSearchSelection(event.data.data);
            }
        });

        // Search modal close cleanup
        const searchModal = document.getElementById('searchModal');
        if (searchModal) {
            searchModal.addEventListener('hidden.bs.modal', function() {
                const searchModalFrame = document.getElementById('searchModalFrame');
                if (searchModalFrame) {
                    searchModalFrame.src = 'about:blank';
                }
                activeSearchContext = null;
            });
        }

        // Field blur handlers for auto-lookup
        setupFieldBlurHandlers();
    }

    function setupFieldBlurHandlers() {
        // Scheme ID - fetch details on blur or Enter key
        const schemeIdField = document.getElementById('SchemeId');
        if (schemeIdField) {
            // Track the last fetched value to avoid duplicate fetches
            let lastFetchedSchemeId = '';

            // Handle Enter key press
            schemeIdField.addEventListener('keydown', async function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const schemeId = this.value.trim();
                    if (schemeId && schemeId !== lastFetchedSchemeId) {
                        lastFetchedSchemeId = schemeId;
                        await handleView();
                    }
                }
            });

            // Handle blur (navigate out of field)
            schemeIdField.addEventListener('blur', async function() {
                const schemeId = this.value.trim();
                if (schemeId && schemeId !== lastFetchedSchemeId) {
                    lastFetchedSchemeId = schemeId;
                    await handleView();
                }
            });
        }

        // Loan Product ID - fetch details on blur
        const loanProductField = document.getElementById('LoanProductId');
        if (loanProductField) {
            loanProductField.addEventListener('blur', async function() {
                const productId = this.value.trim();
                if (productId && (isAddMode || isEditMode)) {
                    // TODO: Implement actual lookup
                    console.log('Fetching product details for:', productId);
                }
            });
        }
    }

    // =========================================================================
    // Initialization
    // =========================================================================
    async function initialize() {
        console.log('Initializing Center Loan Scheme...');
        
        // Load services if available
        if (window.ServiceLoader) {
            try {
                await window.ServiceLoader.loadCore();
                await window.ServiceLoader.loadScript('../../../assets/js/services/shared/lookupService.js');
                await window.ServiceLoader.loadScript('../../../assets/js/services/microfinance/groupService.js');
            } catch (error) {
                console.warn('Could not load services:', error);
            }
        }

        // Initialize components
        initSidebar();
        initSectionToggles();
        initEventListeners();

        // Fetch loan schemes on page load FIRST (before setting form mode to view)
        await fetchAllSchemes();

        // Set form mode to view AFTER data is loaded (so checkboxes are set correctly before being disabled)
        setFormMode('view');

        // Update collateral sections visibility based on loaded data
        updateCollateralSectionsVisibility();

        console.log('Center Loan Scheme initialized successfully');
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }

    // Expose functions for external use
    window.CenterLoanScheme = {
        openChildForm,
        closeChildForm,
        handleView,
        handleAdd,
        handleEdit,
        handleDelete,
        handleSave,
        handleCancel,
        showToast,
        showSuccess,
        showError,
        showWarning,
        showInfo
    };

})();
