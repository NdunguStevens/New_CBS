// Account Maintenance JavaScript
(function () {
    const CHILD_FORMS = {
        'documents': 'DataEntry/account-documents.html',
        'signatories': 'DataEntry/account-signatories.html',
        'account-sweeping': 'DataEntry/account-sweeping.html',
        'nomination': 'DataEntry/account-nomination.html',
        'closing': 'DataEntry/account-closing.html',
        'charge-rates': 'DataEntry/account-charge-rates.html',
        'blocking-unblocking': 'DataEntry/account-blocking-unblocking.html',
        'user-defined-fields': 'DataEntry/user-defined-fields.html',
        'account-classification': 'DataEntry/account-classification.html',
        'account-notification': 'DataEntry/account-notification.html',
        'special-conditions': 'DataEntry/account-special-conditions.html',
        'interest-rates': 'DataEntry/account-interest-rates.html',
        'account-notes': 'DataEntry/account-notes.html',
        'freeze-release': 'DataEntry/account-freeze-release.html',
        'card-maintenance': 'DataEntry/card-maintenance.html',
        'cheque-book': 'DataEntry/account-cheque-book.html',
        'stop-payment-void': 'DataEntry/account-stop-payment-void.html',
        'cancel-stop-payment': 'DataEntry/account-cancel-stop-payment.html',
        'activate-dormant': 'DataEntry/account-activate-dormant.html',
        'reminders': 'DataEntry/account-reminders.html',
        'account-activation': 'DataEntry/account-activation.html',
        'account-transfer': 'DataEntry/account-transfer.html',
        'statement-view': 'View/statement-view.html',
        'signature-photo': 'View/signature-photo.html',
        'client-portfolio': 'View/client-portfolio.html',
        'loan-repayment-details': 'View/loan-repayment-details.html',
        'debit-interest-worksheet': 'View/debit-interest-worksheet.html',
        'credit-interest-worksheet': 'View/credit-interest-worksheet.html'
    };

    function getOverlayEls() {
        return {
            overlay: document.querySelector('[data-child-overlay]'),
            iframe: document.querySelector('[data-child-iframe]')
        };
    }

    const THEME_VAR_KEYS = [
        // Core theme vars used by modern-account-maintenance.css and DataEntry overlay
        '--copilot-bg-gradient',
        '--copilot-primary',
        '--copilot-primary-hover',
        '--copilot-text-main',
        '--copilot-text-muted',
        '--copilot-card-bg',
        '--kairo-border-color',
        '--kairo-font-family',
        '--kairo-font-size',

        // New form background overrides
        '--kairo-form-canvas-bg',
        '--kairo-form-surface-bg',
        '--kairo-form-actions-bg'
    ];

    function copyThemeVarsToDocument(targetDoc) {
        if (!targetDoc || !targetDoc.documentElement) return;
        const computed = getComputedStyle(document.documentElement);
        THEME_VAR_KEYS.forEach((key) => {
            const value = computed.getPropertyValue(key);
            const trimmed = value === undefined || value === null ? '' : String(value).trim();
            if (trimmed) targetDoc.documentElement.style.setProperty(key, trimmed);
        });
    }

    function applyThemeVarsToChildIframe() {
        const { iframe } = getOverlayEls();
        if (!iframe) return;
        try {
            const doc = iframe.contentDocument;
            if (!doc) return;
            copyThemeVarsToDocument(doc);
        } catch {
            // ignore
        }
    }

    function setOverlayOpen(isOpen) {
        const { overlay } = getOverlayEls();
        if (!overlay) return;
        overlay.classList.toggle('is-open', Boolean(isOpen));
        overlay.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }

    function openChildForm(childKey) {
        const path = CHILD_FORMS[childKey];
        const { iframe } = getOverlayEls();
        if (!path || !iframe) return;
        iframe.onload = function () {
            applyThemeVarsToChildIframe();
        };
        iframe.src = path;
        setOverlayOpen(true);
    }

    function closeChildForm() {
        const { iframe } = getOverlayEls();
        if (iframe) iframe.src = 'about:blank';
        setOverlayOpen(false);
    }

    function setSectionOpen(sectionEl, isOpen) {
        if (!sectionEl) return;
        sectionEl.classList.toggle('is-open', Boolean(isOpen));

        const toggle = sectionEl.querySelector('.nav-arrow');
        const items = sectionEl.querySelector('.nav-items');

        if (toggle) toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (items) items.hidden = !isOpen;
    }

    function wireNavSections() {
        const sections = Array.from(document.querySelectorAll('[data-nav-section]'));
        if (!sections.length) return;

        sections.forEach(section => {
            const toggle = section.querySelector('.nav-arrow');
            if (!toggle) return;

            toggle.addEventListener('click', function () {
                const willOpen = !section.classList.contains('is-open');

                // behave like a dropdown: opening one closes the other
                sections.forEach(s => setSectionOpen(s, false));
                setSectionOpen(section, willOpen);
            });
        });

        // ensure initial state is consistent with markup
        sections.forEach(section => {
            const initiallyOpen = section.classList.contains('is-open');
            setSectionOpen(section, initiallyOpen);
        });
    }

    function wireSidebar() {
        document.querySelectorAll('.sidebar-item[data-child-form]').forEach(item => {
            item.addEventListener('click', function () {
                document.querySelectorAll('.sidebar-item[data-child-form]').forEach(i => i.classList.remove('active'));
                this.classList.add('active');

                const childKey = this.getAttribute('data-child-form');
                if (childKey) openChildForm(childKey);
            });
        });
    }

    function wireOverlayClose() {
        const { overlay } = getOverlayEls();
        if (!overlay) return;

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) closeChildForm();
        });

        window.addEventListener('message', function (event) {
            const data = event && event.data;
            if (!data || typeof data !== 'object') return;
            if (data.type === 'accountMaintenanceChildClose') closeChildForm();
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeChildForm();
        });
    }

    function wireLookupButtons() {
        document.querySelectorAll('.btn-lookup').forEach(btn => {
            btn.addEventListener('click', function () {
                const input = this.previousElementSibling;
                alert('Lookup for: ' + (input ? input.value || 'Search' : 'Search'));
            });
        });
    }

    function wirePlusButtons() {
        document.querySelectorAll('.btn-plus').forEach(btn => {
            btn.addEventListener('click', function () {
                const input = this.previousElementSibling;
                alert('Details for: ' + (input ? input.value || 'Field' : 'Field'));
            });
        });
    }

    function wireNavButtons() {
        document.querySelectorAll('.btn-nav').forEach(btn => {
            btn.addEventListener('click', function () {
                const group = this.parentElement.querySelector('span').textContent;
                const direction = this.textContent.includes('◀') ? 'Previous' : 'Next';
                console.log(direction + ' ' + group);
            });
        });
    }

    function findHeaderTextInput(inputId) {
        // Use ID directly instead of label text.
        return document.getElementById(inputId) || null;
    }

    function validateViewAction() {
        const clientIdInput = document.getElementById('ClientID');
        const accountIdInput = document.getElementById('AccountID');

        const clientId = clientIdInput ? String(clientIdInput.value || '').trim() : '';
        const accountId = accountIdInput ? String(accountIdInput.value || '').trim() : '';

        // Rules:
        // - If View clicked and both are empty: show both messages.
        // - If AccountID has a value and ClientID empty: valid.
        // - If ClientID has a value and AccountID empty: show Account message.
        if (!clientId && !accountId) {
            return {
                ok: false,
                messages: ['Enter a valid Client ID to proceed', 'Enter a valid Account ID to proceed'],
                focusEl: clientIdInput || accountIdInput || null,
                invalidEls: [clientIdInput, accountIdInput].filter(Boolean)
            };
        }

        if (clientId && !accountId) {
            return {
                ok: false,
                messages: ['Enter a valid Account ID to proceed'],
                focusEl: accountIdInput || null,
                invalidEls: [accountIdInput].filter(Boolean)
            };
        }

        return { ok: true, messages: [], focusEl: null, invalidEls: [] };
    }

    function disableFormControls() {
        const formContent = document.querySelector('.form-content');
        if (!formContent) return;

        // Disable all input fields, selects, and buttons (except lookup buttons and action buttons)
        const controls = formContent.querySelectorAll('input:not([readonly]), select, button:not(.btn-lookup):not(.btn-nav):not(.btn-action)');
        controls.forEach(control => {
            control.disabled = true;
        });

        console.log('[AccountMaintenance] Disabled', controls.length, 'form controls');
    }

    function ensureToastContainer() {
        let el = document.querySelector('[data-kairo-toast-container]');
        if (el) return el;
        el = document.createElement('div');
        el.className = 'kairo-toast-container';
        el.setAttribute('data-kairo-toast-container', '');
        el.setAttribute('aria-live', 'polite');
        el.setAttribute('aria-relevant', 'additions');
        document.body.appendChild(el);
        return el;
    }

    function showToast(message, { title = 'Validation', variant = 'danger', timeoutMs = 4500 } = {}) {
        const container = ensureToastContainer();

        const toast = document.createElement('div');
        toast.className = `kairo-toast kairo-toast--${variant}`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-atomic', 'true');

        const header = document.createElement('div');
        header.className = 'kairo-toast__title';

        const titleEl = document.createElement('div');
        titleEl.textContent = title;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'kairo-toast__close';
        closeBtn.setAttribute('aria-label', 'Close');
        closeBtn.textContent = '×';

        const body = document.createElement('div');
        body.className = 'kairo-toast__body';
        body.textContent = String(message || '');

        header.appendChild(titleEl);
        header.appendChild(closeBtn);
        toast.appendChild(header);
        toast.appendChild(body);
        container.appendChild(toast);

        const remove = () => {
            try {
                toast.classList.remove('is-show');
                setTimeout(() => toast.remove(), 160);
            } catch {
                // ignore
            }
        };

        closeBtn.addEventListener('click', remove);
        setTimeout(() => toast.classList.add('is-show'), 0);
        if (timeoutMs && timeoutMs > 0) setTimeout(remove, timeoutMs);
    }

    function clearInvalid(el) {
        if (!el || !el.classList) return;
        el.classList.remove('kairo-invalid');
    }

    function markInvalid(el) {
        if (!el || !el.classList) return;
        el.classList.add('kairo-invalid');
    }

    // --- Service / Data binding (Loan Maintenance pattern) ---

    const __loadedScripts = new Map();
    function loadScriptOnce(src) {
        const url = String(src || '').trim();
        if (!url) return Promise.reject(new Error('Missing script src'));
        if (__loadedScripts.has(url)) return __loadedScripts.get(url);

        const promise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = url;
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error(`Failed to load script: ${url}`));
            document.head.appendChild(script);
        });

        __loadedScripts.set(url, promise);
        return promise;
    }

    async function ensureAccountServiceLoaded() {
        if (window.AccountService?.getAccount) return window.AccountService;

        // Prefer the shared loader if available; otherwise load it.
        if (!window.ServiceLoader) {
            await loadScriptOnce('/assets/js/services/shared/serviceLoader.js');
        }

        // Load core dependencies needed by AccountService (Environment, CoreBankingConfig, CoreApi)
        await window.ServiceLoader.loadCore();

        // Load AccountService itself
        await loadScriptOnce('/assets/js/services/Account/AccountService.js');
        return window.AccountService;
    }

    function getOperatorId() {
        try {
            const session = window.AuthService?.getSession?.();
            return session?.operatorId || session?.operatorID || session?.name || 'web_portal';
        } catch {
            return 'web_portal';
        }
    }

    function findBranchInputs() {
        const byIdBranch = document.getElementById('BranchID');
        const byIdName = document.getElementById('BranchName');
        if (byIdBranch || byIdName) {
            return { branchIdInput: byIdBranch || null, branchNameInput: byIdName || null };
        }

        return { branchIdInput: null, branchNameInput: null };
    }

    function setCheckboxValue(el, value) {
        if (!el || el.tagName !== 'INPUT' || el.type !== 'checkbox') return;
        el.checked = value === true || value === 1 || value === '1' || String(value).toLowerCase() === 'true';
    }

    function ensureSelectValue(el, value, label) {
        if (!el || el.tagName !== 'SELECT') return;
        const strValue = value == null ? '' : String(value);
        if (!strValue) return;
        const exists = Array.from(el.options).some((o) => o.value === strValue);
        if (!exists) {
            const opt = document.createElement('option');
            opt.value = strValue;
            opt.textContent = label == null ? strValue : String(label);
            el.appendChild(opt);
        }
        el.value = strValue;
    }

    function setControlValue(el, value) {
        if (!el) return;
        if (el.tagName === 'SELECT') {
            ensureSelectValue(el, value);
            return;
        }
        if (el.tagName === 'INPUT' && el.type === 'checkbox') {
            setCheckboxValue(el, value);
            return;
        }
        if ('value' in el) {
            el.value = value == null ? '' : String(value);
        }
    }

    function getPropInsensitive(record, names) {
        if (!record || typeof record !== 'object') return undefined;
        const keys = Object.keys(record);
        const lowerMap = new Map(keys.map((k) => [k.toLowerCase(), k]));
        for (const name of names) {
            if (!name) continue;
            if (Object.prototype.hasOwnProperty.call(record, name)) return record[name];
            const hit = lowerMap.get(String(name).toLowerCase());
            if (hit) return record[hit];
        }
        return undefined;
    }

    function extractFirstRecord(data) {
        if (!data) return null;
        if (Array.isArray(data)) return data[0] || null;
        if (typeof data !== 'object') return null;

        // If CoreApi returned a payload containing DetailsXX arrays, merge all of them.
        // Look for Details01, Details02, Details03, etc. up to Details99
        const detailArrays = [];
        for (let i = 1; i <= 99; i++) {
            const key = `Details${String(i).padStart(2, '0')}`;
            const arr = data[key];
            if (Array.isArray(arr) && arr.length) {
                detailArrays.push(arr[0]);
            }
        }

        // If we found detail arrays, merge them all into one record
        if (detailArrays.length > 0) {
            const merged = {};
            detailArrays.forEach(detail => {
                if (detail && typeof detail === 'object') {
                    Object.assign(merged, detail);
                }
            });
            return Object.keys(merged).length > 0 ? merged : null;
        }

        // Fallback: look for any array property
        const preferredKeys = ['Details', 'details'];
        for (const key of preferredKeys) {
            const arr = data[key];
            if (Array.isArray(arr) && arr.length) return arr[0];
        }

        // Otherwise, if any property is an array, take its first element.
        for (const k of Object.keys(data)) {
            const v = data[k];
            if (Array.isArray(v) && v.length) return v[0];
        }

        return data;
    }

    function normalizeKey(text) {
        return String(text || '')
            .toLowerCase()
            .replace(/\(home\)/g, 'home')
            .replace(/\(work\)/g, 'work')
            .replace(/[^a-z0-9]+/g, '');
    }

    function buildNormalizedRecordMap(record) {
        const map = new Map();
        if (!record || typeof record !== 'object') return map;
        Object.keys(record).forEach((k) => {
            const nk = normalizeKey(k);
            if (!nk) return;
            if (!map.has(nk)) map.set(nk, k);
        });
        return map;
    }


    function findElementByFieldName(fieldName) {
        // Try direct ID match first
        const directEl = document.getElementById(fieldName);
        if (directEl) return directEl;

        // Try normalized ID match
        const normalizedField = normalizeKey(fieldName);
        const allEls = Array.from(document.querySelectorAll('[id]'));
        const byNormId = allEls.find(el => normalizeKey(el.id) === normalizedField);
        if (byNormId) return byNormId;

        // Try finding by label text match
        const labels = Array.from(document.querySelectorAll('label'));
        const matchingLabel = labels.find(label => 
            normalizeKey(label.textContent) === normalizedField
        );
        if (matchingLabel) {
            // Return the next sibling input/select after the label
            let next = matchingLabel.nextElementSibling;
            while (next) {
                if (['INPUT', 'SELECT', 'TEXTAREA'].includes(next.tagName)) return next;
                next = next.nextElementSibling;
            }
            // Or return the input within the same parent row
            const row = matchingLabel.closest('.form-row');
            if (row) {
                const input = row.querySelector('input, select, textarea');
                if (input) return input;
            }
        }

        return null;
    }

    function bindAccountToForm(resultData) {
        const record = extractFirstRecord(resultData);
        if (!record) {
            console.warn('[AccountMaintenance] No record to bind', resultData);
            return { ok: false, boundCount: 0, record: null };
        }

        console.log('[AccountMaintenance] Starting bind with merged record:', record);
        console.log('[AccountMaintenance] All available fields:', Object.keys(record));

        let boundCount = 0;
        const boundFields = new Set();

        // Helper to set a field value
        const setField = (fieldName, value) => {
            const el = document.getElementById(fieldName);
            if (!el) {
                console.warn(`[AccountMaintenance] Element not found: ${fieldName}`);
                return false;
            }
            if (value === undefined || value === null) {
                console.log(`[AccountMaintenance] Value is empty for ${fieldName}, skipping`);
                return false;
            }
            console.log(`[AccountMaintenance] Setting ${fieldName} to:`, value);
            setControlValue(el, value);
            boundCount += 1;
            boundFields.add(fieldName);
            return true;
        };

        // Extract and bind header fields
        const branchID = record.OurBranchID || record.BranchID || record.BranchId;
        const branchName = record.BranchName || record.Branch_Name;
        const clientID = record.ClientID || record.ClientId;
        const accountID = record.AccountID || record.AccountId;

        setField('BranchID', branchID);
        setField('BranchName', branchName);
        setField('ClientID', clientID);
        setField('AccountID', accountID);

        // Explicitly bind known fields from Details01, Details02, Details03
        const knownFields = [
            'ClearBalance', 'UnClearBalance', 'DrawingPower', 'UnSupervisedCredits',
            'UnSupervisedDebits', 'FreezedAmount', 'CreditInterest', 'DebitInterest',
            'InterestSuspended', 'AvailableBalance', 'TotalBalance', 'MinimumBalance',
            'DepositBalance', 'CurrencyID', 'CurrencyName', 'ProductTypeID', 'OpenedDate',
            'AccountStatusID', 'Status', 'ClientStatusID', 'NewACCBranch', 'DebitIntRate',
            'PenaltyIntRate', 'SystemLien', 'IsCardAllowed', 'ShortName', 'Address1',
            'Address2', 'CityID', 'CountryID', 'PhoneHome', 'PhoneWork', 'FaxNo',
            'Mobile', 'EmailID', 'ContactPerson', 'OperatingModeID', 'OperatingInstructions',
            'AccountClassID', 'AccountOfficerID', 'LiquidationAccountID', 'SalesOfficer',
            'PassbookSerialID', 'ProductID', 'ExemptPassBook'
        ];

        knownFields.forEach(fieldName => {
            if (record.hasOwnProperty(fieldName)) {
                setField(fieldName, record[fieldName]);
            }
        });

        // Bind ALL remaining fields from the merged record that have matching form inputs
        Object.keys(record).forEach(fieldName => {
            if (boundFields.has(fieldName)) return; // Skip already bound
            if (!fieldName || record[fieldName] === undefined || record[fieldName] === null) return;

            const el = document.getElementById(fieldName);
            if (el) {
                console.log(`[AccountMaintenance] Binding extra field: ${fieldName} =`, record[fieldName]);
                setControlValue(el, record[fieldName]);
                boundCount += 1;
                boundFields.add(fieldName);
            }
        });

        console.log('[AccountMaintenance] Bound fields:', boundCount);
        console.log('[AccountMaintenance] Bound field names:', Array.from(boundFields));
        console.log('[AccountMaintenance] Total record keys:', Object.keys(record).length);

        return { ok: true, boundCount, record };
    }

    async function tryGetAccount() {
        const AccountService = await ensureAccountServiceLoaded();
        if (!AccountService?.getAccount) {
            showToast('Account service is not available.', { title: 'Error', variant: 'danger' });
            return;
        }

        const { branchIdInput } = findBranchInputs();
        const clientIdInput = findHeaderTextInput('ClientID');
        const accountIdInput = findHeaderTextInput('AccountID');

        const payload = {
            OurBranchID: branchIdInput ? String(branchIdInput.value || '').trim() : '',
            ClientID: clientIdInput ? String(clientIdInput.value || '').trim() : '',
            AccountID: accountIdInput ? String(accountIdInput.value || '').trim() : '',
            OperatorID: getOperatorId(),
            Direction: 1,
            DirectionType: 'N'
        };

        if (!payload.OurBranchID || !payload.AccountID) {
            showToast('Branch ID and Account ID are required to view an account.', { title: 'Validation', variant: 'danger' });
            return;
        }

        console.log('[AccountMaintenance] Calling dbo.p_GetAccountCustomers', payload);
        const result = await AccountService.getAccount(payload);
        if (!result?.success) {
            console.error('[AccountMaintenance] GetAccount failed', result);
            showToast(result?.message || 'Unable to load account details.', { title: 'Error', variant: 'danger' });
            return;
        }

        console.log('[AccountMaintenance] GetAccount success', result.data);
        const bindResult = bindAccountToForm(result.data);
        if (!bindResult?.ok) {
            showToast('Account loaded but no record was returned.', { title: 'View', variant: 'danger' });
            return;
        }

        if (!bindResult.boundCount) {
            showToast('Account loaded, but no fields matched to bind. Check console for record keys.', { title: 'View', variant: 'danger' });
            return;
        }

        // Disable all form controls after data is bound
        disableFormControls();

        showToast('Account details loaded.', { title: 'View', variant: 'success', timeoutMs: 2500 });
    }

    function wireActionButtons() {
        document.querySelectorAll('.btn-action').forEach(btn => {
            btn.addEventListener('click', async function () {
                const action = this.textContent;
                console.log('Action: ' + action);

                if (action === 'View') {
                    const result = validateViewAction();
                    if (!result.ok) {
                        // Clear previous invalid markers
                        [findHeaderTextInput('ClientID'), findHeaderTextInput('AccountID')].forEach(clearInvalid);
                        (result.invalidEls || []).forEach(markInvalid);
                        showToast(result.messages.join('\n'), { title: 'Validation', variant: 'danger' });
                        if (result.focusEl && typeof result.focusEl.focus === 'function') result.focusEl.focus();
                        return;
                    }

                    try {
                        await tryGetAccount();
                    } catch (error) {
                        console.error('[AccountMaintenance] View failed', error);
                        showToast('Unable to load account details.', { title: 'Error', variant: 'danger' });
                    }
                }

                // Remove underline from all
                document.querySelectorAll('.btn-action').forEach(b => b.classList.remove('underline'));

                // Add underline to clicked
                if (action === 'View' || action === 'Add' || action === 'Edit') {
                    this.classList.add('underline');
                }
            });
        });
    }

    async function populateDropdowns() {
        const LookupService = window.LookupService;
        if (!LookupService) {
            console.warn('[AccountMaintenance] LookupService not available');
            return;
        }

        try {
            // Populate City dropdown
            const citySelect = document.getElementById('CityID');
            if (citySelect) {
                const cities = await LookupService.getCities();
                cities.forEach(city => {
                    const option = document.createElement('option');
                    option.value = city.value;
                    option.textContent = city.label;
                    citySelect.appendChild(option);
                });
                console.log('[AccountMaintenance] Populated', cities.length, 'cities');
            }

            // Populate Country dropdown
            const countrySelect = document.getElementById('CountryID');
            if (countrySelect) {
                const countries = await LookupService.getCountries();
                countries.forEach(country => {
                    const option = document.createElement('option');
                    option.value = country.value;
                    option.textContent = country.label;
                    countrySelect.appendChild(option);
                });
                console.log('[AccountMaintenance] Populated', countries.length, 'countries');
            }

            // Populate Operating Mode dropdown
            const operatingModeSelect = document.getElementById('OperatingModeID');
            if (operatingModeSelect) {
                const operatingModes = await LookupService.getOperatingModes();
                operatingModes.forEach(mode => {
                    const option = document.createElement('option');
                    option.value = mode.value;
                    option.textContent = mode.label;
                    operatingModeSelect.appendChild(option);
                });
                console.log('[AccountMaintenance] Populated', operatingModes.length, 'operating modes');
            }
        } catch (error) {
            console.error('[AccountMaintenance] Failed to populate dropdowns:', error);
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        wireNavSections();
        wireSidebar();
        wireOverlayClose();
        wireLookupButtons();
        wirePlusButtons();
        wireNavButtons();
        wireActionButtons();
        
        // Populate City and Country dropdowns
        populateDropdowns();

        // Clear validation styling once the user starts correcting input.
        [document.getElementById('ClientID'), document.getElementById('AccountID')].forEach((input) => {
            if (!input) return;
            input.addEventListener('input', () => clearInvalid(input));
            input.addEventListener('change', () => clearInvalid(input));
            input.addEventListener('focus', () => clearInvalid(input));
        });

        // If the host app uses KairoTheme, it will dispatch these on the parent window.
        try {
            const host = window.parent && window.parent !== window ? window.parent : window;
            host.addEventListener('kairo-theme-model-changed', applyThemeVarsToChildIframe);
            host.addEventListener('kairo-theme-changed', applyThemeVarsToChildIframe);
        } catch {
            // ignore
        }
    });
})();
