// Branch Settings - JavaScript for form interaction
(function() {
    'use strict';

    const APP_NAME = 'PROJECT_KAIRO';
    const FORM_IDS = {
        GET: 'dbo.p_GetSystemBranchSettings',
        EDIT: 'dbo.p_EditSystemBranchSettings'
    };

    let lastLoadedRecord = null;

    // Initialize on DOMContentLoaded
    document.addEventListener('DOMContentLoaded', function() {
        initializeNavigation();
        initializeForm();
        setupEventListeners();
        setupIframeMessaging();
        loadBranchSettings();
        setupCollapsibles();
    });

    function setupCollapsibles() {
        const headers = Array.from(document.querySelectorAll('.collapsible-header[data-collapse-target]'));
        if (!headers.length) return;

        headers.forEach((header) => {
            const targetSelector = header.getAttribute('data-collapse-target');
            const content = targetSelector ? document.querySelector(targetSelector) : null;
            if (!content) return;

            const applyExpandedState = (expanded) => {
                header.setAttribute('aria-expanded', expanded ? 'true' : 'false');
                content.classList.toggle('collapsed', !expanded);
            };

            const toggle = () => {
                const expanded = header.getAttribute('aria-expanded') !== 'false';
                applyExpandedState(!expanded);
            };

            header.addEventListener('click', (e) => {
                const interactive = e.target?.closest?.('a,button,input,select,textarea,label');
                if (interactive) return;
                toggle();
            });

            header.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggle();
                }
            });

            const expanded = header.getAttribute('aria-expanded') !== 'false';
            applyExpandedState(expanded);
        });
    }

    function setupIframeMessaging() {
        window.addEventListener('message', (event) => {
            const data = event?.data;
            if (!data || typeof data !== 'object') return;

            // Branch Parameters iframe uses this to request navigation back to main screen.
            if (data.action === 'navigate' && data.section === 'branch-settings') {
                switchSection('branch-settings');

                // Update sidebar active state to reflect Branch Settings.
                const navItems = document.querySelectorAll('.nav-item');
                navItems.forEach(nav => nav.classList.remove('active'));
                const branchSettingsToggle = document.querySelector('.nav-toggle');
                if (branchSettingsToggle) {
                    branchSettingsToggle.classList.remove('collapsed');
                }
            }
        });
    }

    function resolveOldApiEndpoint() {
        try {
            if (window.Environment?.useLocalOldApiProxy === true) return '/api/OldAPI';
            const base = (window.Environment?.baseUrlCommon || window.Environment?.baseUrlSystemCodes || '').toString().replace(/\/+$/, '');
            return base ? `${base}/api/OldAPI` : '/api/OldAPI';
        } catch {
            return '/api/OldAPI';
        }
    }

    function formatLegacyRequestTime(d = new Date()) {
        const pad2 = (n) => String(n).padStart(2, '0');
        const mm = pad2(d.getMonth() + 1);
        const dd = pad2(d.getDate());
        const yyyy = d.getFullYear();
        const hh = pad2(d.getHours());
        const mi = pad2(d.getMinutes());
        const ss = pad2(d.getSeconds());
        return `${mm}/${dd}/${yyyy} ${hh}:${mi}:${ss}`;
    }

    function getSession() {
        try {
            const raw = localStorage.getItem('nimble_auth_session');
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    function getContext() {
        const session = getSession() || {};
        const operatorId =
            session.operatorID ||
            session.OperatorID ||
            session.operatorId ||
            session.operator ||
            'CSADM';

        const branchId =
            session.branchID ||
            session.BranchID ||
            session.ourBranchID ||
            session.OurBranchID ||
            window.Environment?.OurBranchID ||
            window.Environment?.defaultOurBranchId ||
            '0101';

        return { operatorId: String(operatorId || '').trim(), branchId: String(branchId || '').trim() };
    }

    function makeLegacyEnvelope(formId, requestData) {
        if (!window.CoreApi?.makeRequestEnvelope) {
            throw new Error('CoreApi is not available in this module iframe.');
        }
        const envelope = window.CoreApi.makeRequestEnvelope(formId, requestData, APP_NAME);
        envelope.RequestID = formId;
        envelope.FormID = formId;
        envelope.FormId = formId;
        envelope.RequestTime = formatLegacyRequestTime();
        envelope.Checksum = envelope.Checksum ?? '';
        return envelope;
    }

    function firstTruthy(...values) {
        for (const v of values) {
            if (v !== undefined && v !== null && String(v).trim() !== '') return v;
        }
        return '';
    }

    function findFirstRowWithLikelyKeys(payload) {
        const targetKeys = new Set([
            'BankID',
            'BranchID',
            'OurBranchID',
            'ShortName',
            'BranchPrefix',
            'Phone1',
            'EMailID',
            'EmailID',
            'EmailId',
            'CashLimit'
        ]);

        const seen = new Set();
        const queue = [payload];
        let iterations = 0;

        while (queue.length > 0 && iterations < 5000) {
            iterations++;
            const current = queue.shift();
            if (!current) continue;

            if (typeof current === 'object') {
                if (seen.has(current)) continue;
                seen.add(current);
            }

            if (Array.isArray(current)) {
                for (const item of current) queue.push(item);
                continue;
            }

            if (typeof current !== 'object') continue;

            const keys = Object.keys(current);
            const hits = keys.filter(k => targetKeys.has(k));
            if (hits.length >= 2) return current;

            // common wrappers
            if (current.data !== undefined) queue.push(current.data);
            if (current.Data !== undefined) queue.push(current.Data);
            if (current.Details !== undefined) queue.push(current.Details);
            if (current.details !== undefined) queue.push(current.details);

            // sometimes Details01/02 contain recordsets
            for (const k of keys) {
                if (/^Details\d+$/i.test(k)) queue.push(current[k]);
            }

            for (const k of keys) {
                if (k === 'data' || k === 'Data' || k === 'Details' || /^Details\d+$/i.test(k)) continue;
                const v = current[k];
                if (v && typeof v === 'object') queue.push(v);
            }
        }

        return null;
    }

    function setValue(id, value) {
        const el = document.getElementById(id);
        if (!el) return;
        el.value = value ?? '';
    }

    function setChecked(id, value) {
        const el = document.getElementById(id);
        if (!el) return;
        el.checked = value === true || value === 1 || value === '1' || String(value).toLowerCase() === 'true';
    }

    function parseTimeZoneDiff(value) {
        const raw = String(value ?? '').trim();
        if (!raw) return null;

        // numeric string (e.g. 3, -3.5)
        const asNum = Number(raw);
        if (!Number.isNaN(asNum) && Number.isFinite(asNum)) return asNum;

        // hh:mm or +/-hh:mm
        const match = raw.match(/^([+-])?(\d{1,2})\s*:\s*(\d{2})$/);
        if (!match) return null;

        const sign = match[1] === '-' ? -1 : 1;
        const hh = Number(match[2]);
        const mm = Number(match[3]);
        if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
        return sign * (hh + (mm / 60));
    }

    function formatTimeZoneDiff(value) {
        if (value === undefined || value === null || value === '') return '';
        const n = Number(value);
        if (Number.isNaN(n) || !Number.isFinite(n)) return String(value);

        const sign = n < 0 ? '-' : '+';
        const abs = Math.abs(n);
        const hh = Math.floor(abs);
        const mm = Math.round((abs - hh) * 60);
        const pad2 = (x) => String(x).padStart(2, '0');
        return `${sign}${pad2(hh)}:${pad2(mm)}`;
    }

    function toNumberOrNull(v) {
        const s = String(v ?? '').trim();
        if (!s) return null;
        const n = Number(s.replace(/,/g, ''));
        return Number.isFinite(n) ? n : null;
    }

    /**
     * Initialize navigation toggle and section switching
     */
    function initializeNavigation() {
        const navToggle = document.querySelector('.nav-toggle');
        const navItems = document.querySelectorAll('.nav-item');
        const navItemsContainer = document.querySelector('.nav-items') || document.getElementById('nav-dataentry');
        const searchInput = document.getElementById('submoduleSearch');
        const sidebarIconBtn = document.getElementById('sidebarToggle') || document.querySelector('.sidebar-toggle') || document.querySelector('.sidebar-icon-btn');
        const sidebar = document.querySelector('.branch-sidebar') || document.querySelector('.sidebar');
        const navArrow = navToggle?.querySelector?.('.nav-arrow');

        // Handle hamburger menu toggle (collapse/expand sidebar)
        if (sidebarIconBtn && sidebar) {
            sidebarIconBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                sidebar.classList.toggle('collapsed');
                try {
                    const expanded = !sidebar.classList.contains('collapsed');
                    sidebarIconBtn.setAttribute('aria-expanded', String(expanded));
                } catch {
                    // ignore
                }
            });
        }

        // Handle navigation toggle click (expand/collapse)
        if (navToggle) {
            navToggle.addEventListener('click', function(e) {
                // Don't toggle if clicking a nav-item
                if (e.target.closest('.nav-item')) {
                    return;
                }
                
                const isCollapsed = navToggle.classList.toggle('collapsed');
                if (navItemsContainer) {
                    navItemsContainer.classList.toggle('collapsed');
                    // Prefer semantic hiding to avoid relying on module CSS.
                    navItemsContainer.hidden = isCollapsed;
                }

                if (navArrow) {
                    navArrow.setAttribute('aria-expanded', String(!isCollapsed));
                }
            });
        }

        // Ensure initial state is consistent.
        if (navItemsContainer && navToggle) {
            const isCollapsed = navToggle.classList.contains('collapsed');
            navItemsContainer.hidden = isCollapsed;
            if (navArrow) {
                navArrow.setAttribute('aria-expanded', String(!isCollapsed));
            }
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

        // Filter sidebar items by search
        if (searchInput) {
            searchInput.addEventListener('input', function() {
                const query = (searchInput.value || '').trim().toLowerCase();

                const sidebar = document.querySelector('.branch-sidebar');
                if (!sidebar) {
                    return;
                }

                const sections = sidebar.querySelectorAll('.nav-section');
                sections.forEach(section => {
                    const toggle = section.querySelector('.nav-toggle');
                    const items = Array.from(section.querySelectorAll('.nav-item'));

                    // Main nav section (no toggle)
                    if (!toggle) {
                        const hasMatch = items.some(btn => (btn.textContent || '').toLowerCase().includes(query));
                        section.style.display = hasMatch || query.length === 0 ? '' : 'none';
                        return;
                    }

                    const toggleMatch = (toggle.textContent || '').toLowerCase().includes(query);
                    const itemMatch = items.some(btn => (btn.textContent || '').toLowerCase().includes(query));

                    // If searching: show section only if it matches
                    if (query.length > 0) {
                        section.style.display = (toggleMatch || itemMatch) ? '' : 'none';

                        // If an item matches, ensure dropdown is visible so the match is discoverable
                        if (itemMatch && navItemsContainer) {
                            navItemsContainer.hidden = false;
                            toggle.classList.remove('collapsed');
                            if (navArrow) {
                                navArrow.setAttribute('aria-expanded', 'true');
                            }
                        }
                    } else {
                        section.style.display = '';
                    }
                });
            });
        }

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
        
        // The HTML currently uses a single Time Zone Diff input.
        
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
    /**
     * Load branch settings data
     */
    async function loadBranchSettings() {
        console.log('Loading branch settings...');

        const ctx = getContext();
        const requestData = {
            OurBranchID: ctx.branchId,
            OperatorID: ctx.operatorId
        };

        try {
            const envelope = makeLegacyEnvelope(FORM_IDS.GET, requestData);
            const resp = await window.CoreApi.post(resolveOldApiEndpoint(), envelope);

            if (!resp?.success) {
                alert(resp?.message || 'Failed to load branch settings');
                return;
            }

            const row = findFirstRowWithLikelyKeys(resp?.data ?? resp?.Details ?? resp);
            if (!row) {
                console.warn('Branch settings loaded but no row could be extracted', resp);
                return;
            }

            lastLoadedRecord = row;
            bindBranchSettings(row);
        } catch (e) {
            console.error('Failed to load branch settings:', e);
            alert(e?.message || 'Failed to load branch settings');
        }
    }

    function bindBranchSettings(row) {
        setValue('bankId', firstTruthy(row.BankID, row.bankId));
        setValue('branchId', firstTruthy(row.BranchID, row.OurBranchID, row.branchId));
        setValue('shortName', firstTruthy(row.ShortName, row.shortName));
        setValue('currencyId', firstTruthy(row.CurrencyID, row.CurrencyId, row.currencyId));
        setValue('branchPrefix', firstTruthy(row.BranchPrefix, row.branchPrefix));

        // UI has one Address field; bind Address1/Address
        setValue('address', firstTruthy(row.Address1, row.Address, row.AddressLine1));

        // UI has City free-text input.
        setValue('city', firstTruthy(row.CityID, row.City, row.CityName));

        setValue('zipCode', firstTruthy(row.ZipCode, row.ZipCode1, row.PostalCode));
        setValue('emailId', firstTruthy(row.EMailID, row.EmailID, row.EmailId, row.emailId));
        setValue('phone1', firstTruthy(row.Phone1, row.phone1));
        setValue('phone2', firstTruthy(row.Phone2, row.phone2));
        setValue('mobile', firstTruthy(row.Mobile, row.mobile));
        setValue('faxNo', firstTruthy(row.Fax, row.FaxNo, row.fax));

        setValue('clearingDays', firstTruthy(row.ClearingDays, row.clearingDays));
        setValue('apportionIntTax', firstTruthy(row.ApportioningPercent, row.ApportioningPerc, row.apportionIntTax));
        setValue('intApportionAC', firstTruthy(row.InterestApportionAccountID, row.IntApportionAC, row.intApportionAC));
        setValue('taxApportionAC', firstTruthy(row.TaxApportionAccountID, row.TaxApportionAC, row.taxApportionAC));
        setValue('reportingBranchID', firstTruthy(row.ReportingBranchID, row.reportingBranchID));

        setChecked('isHeadOffice', firstTruthy(row.IsHeadOffice, row.isHeadOffice));
        setChecked('isClearingCentre', firstTruthy(row.IsClearingCenter, row.IsClearingCentre, row.isClearingCentre));

        setValue('branchCashLimit', firstTruthy(row.CashLimit, row.BranchCashLimit, row.branchCashLimit));
        setValue('lastAuditedOn', firstTruthy(row.AuditedDate, row.LastAuditedOn, row.lastAuditedOn));
        setValue('largestAllowableTrxAmount', firstTruthy(row.AllowableLargestAmount, row.LargestAllowableTrxAmount, row.largestAllowableTrxAmount));

        setValue('timeZoneDiff', formatTimeZoneDiff(firstTruthy(row.TimeZoneDiff, row.timeZoneDiff)));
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
            if (lastLoadedRecord) {
                bindBranchSettings(lastLoadedRecord);
            } else {
                loadBranchSettings();
            }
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
        const editBtn = document.getElementById('btnEdit');
        const saveBtn = document.getElementById('btnSave');
        const cancelBtn = document.getElementById('btnCancel');

        // Keep all buttons visible; just enable/disable based on mode.
        if (editBtn) {
            editBtn.style.display = 'flex';
            editBtn.disabled = isEditMode;
        }
        if (saveBtn) {
            saveBtn.style.display = 'flex';
            saveBtn.disabled = !isEditMode;
        }
        if (cancelBtn) {
            cancelBtn.style.display = 'flex';
            cancelBtn.disabled = !isEditMode;
        }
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
            city: document.getElementById('city')?.value || '',
            zipCode: document.getElementById('zipCode')?.value || '',
            emailId: document.getElementById('emailId')?.value || '',
            phone1: document.getElementById('phone1')?.value || '',
            mobile: document.getElementById('mobile')?.value || '',
            phone2: document.getElementById('phone2')?.value || '',
            timeZoneDiff: document.getElementById('timeZoneDiff')?.value || '',
            faxNo: document.getElementById('faxNo')?.value || '',
            clearingDays: document.getElementById('clearingDays')?.value || '',
            apportionIntTax: document.getElementById('apportionIntTax')?.value || '',
            intApportionAC: document.getElementById('intApportionAC')?.value || '',
            taxApportionAC: document.getElementById('taxApportionAC')?.value || '',
            reportingBranchID: document.getElementById('reportingBranchID')?.value || '',
            isHeadOffice: document.getElementById('isHeadOffice')?.checked || false,
            isClearingCentre: document.getElementById('isClearingCentre')?.checked || false,
            
            // Branch Financial Details
            branchCashLimit: document.getElementById('branchCashLimit')?.value || '',
            lastAuditedOn: document.getElementById('lastAuditedOn')?.value || '',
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

        const ctx = getContext();
        const row = lastLoadedRecord || {};

        const requestData = {
            OurBranchID: ctx.branchId,
            BankID: String(formData.bankId || '').trim(),
            BranchName: String(firstTruthy(row.BranchName, row.Branch, row.BranchTitle, formData.shortName) || '').trim(),
            ShortName: String(formData.shortName || '').trim(),
            ReportingBranchID: String(formData.reportingBranchID || '').trim(),
            BranchPrefix: String(formData.branchPrefix || '').trim(),
            Address1: String(formData.address || '').trim(),
            Address2: String(firstTruthy(row.Address2, '') || '').trim(),
            CityID: String(formData.city || '').trim(),
            CountryID: String(firstTruthy(row.CountryID, '') || '').trim(),
            ZipCode: String(formData.zipCode || '').trim(),
            Phone1: String(formData.phone1 || '').trim(),
            Phone2: String(formData.phone2 || '').trim(),
            Mobile: String(formData.mobile || '').trim(),
            Fax: String(formData.faxNo || '').trim(),
            EMailID: String(formData.emailId || '').trim(),
            CashLimit: toNumberOrNull(formData.branchCashLimit),
            AllowableLargestAmount: toNumberOrNull(formData.largestAllowableTrxAmount),
            IsHeadOffice: formData.isHeadOffice ? 1 : 0,
            IsClearingCenter: formData.isClearingCentre ? 1 : 0,
            ClearingDays: toNumberOrNull(formData.clearingDays),
            TimeZoneDiff: parseTimeZoneDiff(formData.timeZoneDiff),
            AuditedDate: String(formData.lastAuditedOn || '').trim(),
            HolidayHandlingTypeID: toNumberOrNull(firstTruthy(row.HolidayHandlingTypeID, '')),
            ApportioningPercent: toNumberOrNull(formData.apportionIntTax),
            ApportionInterest: toNumberOrNull(firstTruthy(row.ApportionInterest, 0)) ?? 0,
            TaxApportionAccountID: String(formData.taxApportionAC || '').trim(),
            InterestApportionAccountID: String(formData.intApportionAC || '').trim(),
            ModifiedBy: ctx.operatorId,
            ModifiedOn: formatLegacyRequestTime(),
            SupervisedBy: String(firstTruthy(row.SupervisedBy, '') || '').trim(),
            NewRecord: 0
        };

        (async () => {
            try {
                const envelope = makeLegacyEnvelope(FORM_IDS.EDIT, requestData);
                const resp = await window.CoreApi.post(resolveOldApiEndpoint(), envelope);

                if (!resp?.success) {
                    alert(resp?.message || 'Failed to save branch settings');
                    return;
                }

                alert('Branch settings saved successfully!');
                setFormState('view');
                await loadBranchSettings();
            } catch (e) {
                console.error('Save failed:', e);
                alert(e?.message || 'Failed to save branch settings');
            }
        })();
    }

})();
