// Branch Settings - JavaScript for form interaction
(function() {
    'use strict';

    // Initialize on DOMContentLoaded
    document.addEventListener('DOMContentLoaded', function() {
        initializeNavigation();
        initializeForm();
        setupEventListeners();
        loadBranchSettings();
    });

    /**
     * Initialize navigation toggle and section switching
     */
    function initializeNavigation() {
        const navToggle = document.querySelector('.nav-toggle');
        const navItems = document.querySelectorAll('.nav-item');
        const navItemsContainer = document.querySelector('.nav-items');

        // Handle navigation toggle click (expand/collapse)
        if (navToggle) {
            navToggle.addEventListener('click', function(e) {
                // Don't toggle if clicking a nav-item
                if (e.target.closest('.nav-item')) {
                    return;
                }
                
                const isCollapsed = navToggle.classList.toggle('collapsed');
                if (navItemsContainer) {
                    if (isCollapsed) {
                        navItemsContainer.style.display = 'none';
                    } else {
                        navItemsContainer.style.display = 'flex';
                    }
                }
            });
        }

        // Handle navigation item clicks
        navItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.stopPropagation();
                
                // Remove active class from all nav items
                navItems.forEach(nav => nav.classList.remove('active'));
                
                // Add active class to clicked item
                this.classList.add('active');
                
                // Get the section to show
                const section = this.getAttribute('data-section');
                switchSection(section);
            });
        });

        console.log('Navigation initialized');
    }

    /**
     * Switch between content sections
     */
    function switchSection(sectionName) {
        // Hide all sections
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none';
        });

        // Show the selected section
        let targetSection;
        if (sectionName === 'branch-settings') {
            targetSection = document.getElementById('branchSettingsSection');
        } else if (sectionName === 'branch-parameters') {
            targetSection = document.getElementById('branchParametersSection');
        }

        if (targetSection) {
            targetSection.classList.add('active');
            targetSection.style.display = 'block';
        }

        console.log('Switched to section:', sectionName);
    }

    /**
     * Initialize form controls
     */
    function initializeForm() {
        // Set initial form state to view mode
        setFormState('view');
        
        // Initialize dropdowns
        initializeDropdowns();
        
        // Initialize search buttons
        initializeSearchButtons();
        
        // Initialize time zone selector
        initializeTimeZoneSelector();
        
        console.log('Branch Settings form initialized');
    }

    /**
     * Setup event listeners
     */
    function setupEventListeners() {
        // Action buttons
        const editBtn = document.getElementById('btnEdit');
        const saveBtn = document.getElementById('btnSave');
        const cancelBtn = document.getElementById('btnCancel');

        if (editBtn) {
            editBtn.addEventListener('click', handleEdit);
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', handleSave);
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', handleCancel);
        }

        // Search buttons
        document.querySelectorAll('.search-btn').forEach(btn => {
            btn.addEventListener('click', handleSearch);
        });

        // Dropdown buttons
        document.querySelectorAll('.dropdown-btn').forEach(btn => {
            btn.addEventListener('click', handleDropdown);
        });

        // Checkbox handlers
        const headOfficeCheckbox = document.getElementById('isHeadOffice');
        const clearingCentreCheckbox = document.getElementById('isClearingCentre');

        if (headOfficeCheckbox) {
            headOfficeCheckbox.addEventListener('change', handleHeadOfficeChange);
        }

        if (clearingCentreCheckbox) {
            clearingCentreCheckbox.addEventListener('change', handleClearingCentreChange);
        }
    }

    /**
     * Initialize dropdown functionality
     */
    function initializeDropdowns() {
        const cityDropdown = document.querySelector('[data-dropdown="city"]');
        const lastAuditedDropdown = document.querySelector('[data-dropdown="lastAudited"]');

        // City dropdown options
        if (cityDropdown) {
            const cities = ['Addis Ababa', 'Dire Dawa', 'Mekelle', 'Gondar', 'Bahir Dar', 'Hawassa', 'Jimma', 'Adama'];
            populateDropdown(cityDropdown, cities);
        }

        // Last Audited dropdown options
        if (lastAuditedDropdown) {
            const auditOptions = ['2024', '2023', '2022', '2021', '2020', '2019'];
            populateDropdown(lastAuditedDropdown, auditOptions);
        }
    }

    /**
     * Populate dropdown with options
     */
    function populateDropdown(dropdown, options) {
        dropdown.innerHTML = '<option value="">Select...</option>';
        options.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option;
            optionElement.textContent = option;
            dropdown.appendChild(optionElement);
        });
    }

    /**
     * Initialize search button functionality
     */
    function initializeSearchButtons() {
        // Search buttons for different fields
        const searchButtons = {
            'intApportionSearch': 'searchIntApportionAccount',
            'taxApportionSearch': 'searchTaxApportionAccount',
            'reportingBranchSearch': 'searchReportingBranch'
        };

        Object.entries(searchButtons).forEach(([btnId, action]) => {
            const btn = document.getElementById(btnId);
            if (btn) {
                btn.dataset.action = action;
            }
        });
    }

    /**
     * Initialize time zone selector
     */
    function initializeTimeZoneSelector() {
        const hourSelect = document.getElementById('timeZoneHour');
        const minuteSelect = document.getElementById('timeZoneMinute');

        if (hourSelect) {
            // Populate hours (-12 to +14)
            for (let i = -12; i <= 14; i++) {
                const option = document.createElement('option');
                option.value = i;
                option.textContent = (i >= 0 ? '+' : '') + i.toString().padStart(2, '0');
                hourSelect.appendChild(option);
            }
        }

        if (minuteSelect) {
            // Populate minutes (00, 15, 30, 45)
            [0, 15, 30, 45].forEach(min => {
                const option = document.createElement('option');
                option.value = min;
                option.textContent = min.toString().padStart(2, '0');
                minuteSelect.appendChild(option);
            });
        }
    }

    /**
     * Load branch settings data
     */
    function loadBranchSettings() {
        // In a real application, this would fetch data from the server
        console.log('Loading branch settings...');
        
        // For now, leave all fields blank as per user request
        // Future implementation would populate fields here
    }

    /**
     * Handle Edit button click
     */
    function handleEdit() {
        console.log('Edit button clicked');
        setFormState('edit');
    }

    /**
     * Handle Save button click
     */
    function handleSave() {
        console.log('Save button clicked');
        
        if (validateForm()) {
            const formData = collectFormData();
            saveBranchSettings(formData);
        }
    }

    /**
     * Handle Cancel button click
     */
    function handleCancel() {
        console.log('Cancel button clicked');
        
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
            setFormState('view');
            loadBranchSettings(); // Reload original data
        }
    }

    /**
     * Handle Search button click
     */
    function handleSearch(event) {
        const button = event.currentTarget;
        const action = button.dataset.action;
        
        console.log('Search button clicked:', action);
        
        // In a real application, this would open a search dialog
        // For now, just log the action
        switch (action) {
            case 'searchIntApportionAccount':
                console.log('Searching for Interest Apportion Account...');
                break;
            case 'searchTaxApportionAccount':
                console.log('Searching for Tax Apportion Account...');
                break;
            case 'searchReportingBranch':
                console.log('Searching for Reporting Branch...');
                break;
        }
    }

    /**
     * Handle Dropdown button click
     */
    function handleDropdown(event) {
        const button = event.currentTarget;
        const dropdown = button.previousElementSibling;
        
        if (dropdown && dropdown.tagName === 'SELECT') {
            dropdown.focus();
            dropdown.click();
        }
    }

    /**
     * Handle Head Office checkbox change
     */
    function handleHeadOfficeChange(event) {
        const isChecked = event.target.checked;
        console.log('Head Office checkbox changed:', isChecked);
        
        // Additional logic can be added here
        // e.g., enable/disable certain fields based on this selection
    }

    /**
     * Handle Clearing Centre checkbox change
     */
    function handleClearingCentreChange(event) {
        const isChecked = event.target.checked;
        console.log('Clearing Centre checkbox changed:', isChecked);
        
        // Additional logic can be added here
    }

    /**
     * Set form state (view/edit)
     */
    function setFormState(state) {
        const isEditMode = state === 'edit';
        
        // Enable/disable all input fields
        document.querySelectorAll('.field-input, .field-input-small, .field-select, .field-select-inline').forEach(input => {
            input.disabled = !isEditMode;
        });

        // Enable/disable checkboxes
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.disabled = !isEditMode;
        });

        // Enable/disable search buttons
        document.querySelectorAll('.search-btn, .dropdown-btn').forEach(btn => {
            btn.disabled = !isEditMode;
        });

        // Toggle action buttons
        const editBtn = document.getElementById('editBtn');
        const saveBtn = document.getElementById('saveBtn');
        const cancelBtn = document.getElementById('cancelBtn');

        if (editBtn) editBtn.style.display = isEditMode ? 'none' : 'flex';
        if (saveBtn) saveBtn.style.display = isEditMode ? 'flex' : 'none';
        if (cancelBtn) cancelBtn.style.display = isEditMode ? 'flex' : 'none';
    }

    /**
     * Validate form inputs
     */
    function validateForm() {
        const requiredFields = [
            { id: 'bankId', name: 'Bank ID' },
            { id: 'branchId', name: 'Branch ID' },
            { id: 'shortName', name: 'Short Name' },
            { id: 'currencyId', name: 'Currency ID' }
        ];

        for (const field of requiredFields) {
            const input = document.getElementById(field.id);
            if (input && !input.value.trim()) {
                alert(`${field.name} is required.`);
                input.focus();
                return false;
            }
        }

        return true;
    }

    /**
     * Collect form data
     */
    function collectFormData() {
        return {
            // Branch Details
            bankId: document.getElementById('bankId')?.value || '',
            branchId: document.getElementById('branchId')?.value || '',
            shortName: document.getElementById('shortName')?.value || '',
            currencyId: document.getElementById('currencyId')?.value || '',
            branchPrefix: document.getElementById('branchPrefix')?.value || '',
            address: document.getElementById('address')?.value || '',
            city: document.querySelector('[data-dropdown="city"]')?.value || '',
            zipCode: document.getElementById('zipCode')?.value || '',
            emailId: document.getElementById('emailId')?.value || '',
            phone1: document.getElementById('phone1')?.value || '',
            mobile: document.getElementById('mobile')?.value || '',
            phone2: document.getElementById('phone2')?.value || '',
            timeZoneDiffHour: document.getElementById('timeZoneHour')?.value || '',
            timeZoneDiffMinute: document.getElementById('timeZoneMinute')?.value || '',
            faxNo: document.getElementById('faxNo')?.value || '',
            clearingDays: document.getElementById('clearingDays')?.value || '',
            apportionIntTax: document.getElementById('apportionIntTax')?.value || '',
            intApportionAc: document.getElementById('intApportionAc')?.value || '',
            taxApportionAc: document.getElementById('taxApportionAc')?.value || '',
            reportingBranchId: document.getElementById('reportingBranchId')?.value || '',
            isHeadOffice: document.getElementById('isHeadOffice')?.checked || false,
            isClearingCentre: document.getElementById('isClearingCentre')?.checked || false,
            
            // Branch Financial Details
            branchCashLimit: document.getElementById('branchCashLimit')?.value || '',
            lastAuditedOn: document.querySelector('[data-dropdown="lastAudited"]')?.value || '',
            largestAllowableTrxAmount: document.getElementById('largestAllowableTrxAmount')?.value || '',
            holidayProcessingType1: document.getElementById('holidayProcessing1')?.value || '',
            holidayProcessingType2: document.getElementById('holidayProcessing2')?.value || ''
        };
    }

    /**
     * Save branch settings
     */
    function saveBranchSettings(formData) {
        console.log('Saving branch settings:', formData);
        
        // In a real application, this would send data to the server
        // For now, just simulate a save operation
        
        setTimeout(() => {
            alert('Branch settings saved successfully!');
            setFormState('view');
        }, 500);
    }

})();
