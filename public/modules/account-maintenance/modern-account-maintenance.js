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

    let currentMode = 'VIEW';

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

    function resolveLookupInput(btn) {
        if (!btn) return null;

        const targetId = btn.getAttribute('data-target-input');
        if (targetId) {
            const explicit = document.getElementById(targetId);
            if (explicit) return explicit;
        }

        const clientWrapper = btn.closest('[data-kairo-client-control]');
        if (clientWrapper) {
            const clientIdInput = clientWrapper.querySelector('#ClientID');
            if (clientIdInput) return clientIdInput;
        }

        const productWrapper = btn.closest('[data-kairo-product-control]');
        if (productWrapper) {
            const productIdInput = productWrapper.querySelector('#ProductID');
            if (productIdInput) return productIdInput;
        }

        const branchWrapper = btn.closest('[data-kairo-branch-control]');
        if (branchWrapper) {
            const branchIdInput = branchWrapper.querySelector('#BranchID');
            if (branchIdInput) return branchIdInput;
        }

        const accountWrapper = btn.closest('[data-kairo-account-control]');
        if (accountWrapper) {
            const accountIdInput = accountWrapper.querySelector('#AccountID');
            if (accountIdInput) return accountIdInput;
        }

        const prev = btn.previousElementSibling;
        if (prev && prev.tagName === 'INPUT') return prev;

        return null;
    }

    function wireLookupButtons() {
        document.querySelectorAll('.btn-lookup').forEach(btn => {
            btn.addEventListener('click', function () {
                const input = resolveLookupInput(this);
                if (input && input.id === 'ClientID') {
                    openClientSearchPanel();
                    return;
                }
                if (input && input.id === 'AccountID') {
                    openAccountSearchPanel();
                    return;
                }
                if (input && input.id === 'ProductID') {
                    openProductSearchPanel();
                    return;
                }
                if (input && input.id === 'BranchID') {
                    openBranchSearchPanel();
                    return;
                }
                alert('Lookup for: ' + (input ? input.value || 'Search' : 'Search'));
            });
        });
    }

    function wireClientControl() {
        const clientIdInput = document.getElementById('ClientID');
        const clientNameInput = document.getElementById('ClientName');
        if (!clientIdInput || !clientNameInput) return;

        clientIdInput.addEventListener('input', () => {
            if (!clientIdInput.value.trim()) clientNameInput.value = '';
        });
    }

    function wireProductControl() {
        const productIdInput = document.getElementById('ProductID');
        const productNameInput = document.getElementById('ProductName');
        if (!productIdInput || !productNameInput) return;

        productIdInput.addEventListener('input', () => {
            if (!productIdInput.value.trim()) productNameInput.value = '';
        });

        // Fetch opening details on blur when in ADD mode and both ClientID and ProductID have values
        productIdInput.addEventListener('blur', async () => {
            const clientIdVal = document.getElementById('ClientID')?.value?.trim() || '';
            const productIdVal = productIdInput.value.trim();
            console.log('[wireProductControl] Blur event - Mode:', currentMode, 'ClientID:', clientIdVal, 'ProductID:', productIdVal);
            if (currentMode !== 'ADD') {
                console.log('[wireProductControl] Not in ADD mode, skipping fetch');
                return;
            }
            if (!clientIdVal || !productIdVal) {
                console.log('[wireProductControl] Missing ClientID or ProductID, skipping fetch');
                return;
            }
            console.log('[wireProductControl] Calling fetchAccountOpeningDetails...');
            try {
                await fetchAccountOpeningDetails();
            } catch (error) {
                console.error('[AccountMaintenance] Opening details fetch failed', error);
            }
        });
    }

    function wireBranchControl() {
        const branchIdInput = document.getElementById('BranchID');
        const branchNameInput = document.getElementById('BranchName');
        if (!branchIdInput || !branchNameInput) return;

        branchIdInput.addEventListener('input', () => {
            if (!branchIdInput.value.trim()) branchNameInput.value = '';
        });

        // Auto-fill branch name when user tabs away from branch ID field
        branchIdInput.addEventListener('blur', async () => {
            const branchIdVal = branchIdInput.value.trim();
            if (!branchIdVal) {
                branchNameInput.value = '';
                return;
            }

            // Skip if branch name already populated
            if (branchNameInput.value.trim()) return;

            try {
                const payload = {
                    TableID: 'BranchID',
                    WhereStmt: `OurBranchID = '${branchIdVal.replace(/'/g, "''")}'`,
                    AdvFilterString: '',
                    PrevOrNext: '1',
                    RefID: '',
                    OperatorID: 'web_portal',
                    ModuleID: 1000,
                    OurBranchID: branchIdVal
                };

                const service = window.ClientService || window.SearchService;
                if (!service || (typeof service.searchClients !== 'function' && typeof service.search !== 'function')) {
                    console.warn('[AccountMaintenance] Branch search service not available');
                    return;
                }

                const response = service.searchClients ? await service.searchClients(payload) : await service.search(payload);
                let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
                if (!Array.isArray(rows)) rows = rows ? [rows] : [];

                if (rows.length > 0) {
                    const branch = rows[0];
                    const branchName = branch.BranchName || branch.Description || branch.Name || '';
                    branchNameInput.value = branchName;
                    console.log('[AccountMaintenance] Auto-filled branch name:', branchName);
                } else {
                    console.log('[AccountMaintenance] No branch found for ID:', branchIdVal);
                }
            } catch (err) {
                console.error('[AccountMaintenance] Failed to auto-fill branch name:', err);
            }
        });
    }

    function wireAccountControl() {
        const accountIdInput = document.getElementById('AccountID');
        const accountNameInput = document.getElementById('AccountName');
        if (!accountIdInput || !accountNameInput) return;

        accountIdInput.addEventListener('input', () => {
            if (!accountIdInput.value.trim()) accountNameInput.value = '';
        });
    }

    function formatMoney(value) {
        if (value === null || value === undefined || value === '') return '0.00';

        // Handle numeric values directly
        let num;
        if (typeof value === 'number') {
            num = value;
        } else if (typeof value === 'string') {
            // Remove commas and parse
            const cleaned = value.replace(/,/g, '').trim();
            num = parseFloat(cleaned);
        } else {
            num = parseFloat(value);
        }

        if (isNaN(num)) {
            console.warn('[formatMoney] Invalid number:', value);
            return '0.00';
        }

        return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function parseMoneyInput(value) {
        if (value === null || value === undefined || value === '') return '';
        return String(value).replace(/,/g, '').trim();
    }

    function wireMoneyFields() {
        const moneySelectors = [
            'input[id*="Balance"]',
            'input[id*="balance"]',
            'input[id*="Amount"]',
            'input[id*="amount"]',
            'input[id*="Credits"]',
            'input[id*="Debits"]',
            'input[id*="Interest"]',
            'input[id*="Power"]',
            'input[id*="Rate"]',
            'input[id*="Charges"]',
            'input.money-field',
            'input[data-format="money"]',
            'input[data-format="currency"]'
        ];

        const moneyFields = document.querySelectorAll(moneySelectors.join(','));

        moneyFields.forEach(field => {
            if (field.readOnly || field.disabled) return;

            field.addEventListener('blur', function () {
                const raw = parseMoneyInput(this.value);
                if (raw !== '') {
                    this.value = formatMoney(raw);
                }
            });

            field.addEventListener('focus', function () {
                const raw = parseMoneyInput(this.value);
                if (raw !== '') {
                    this.value = raw;
                }
            });

            // Format existing value if any
            if (field.value !== null && field.value !== undefined && field.value !== '') {
                const raw = parseMoneyInput(field.value);
                if (raw !== '') {
                    field.value = formatMoney(raw);
                }
            }
        });
    }

    function formatDate(value) {
        if (!value || value === '') return '';

        // Try to parse the date - handle various formats
        let date;

        // Handle ISO format (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss)
        if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
            date = new Date(value);
        }
        // Handle slash format (DD/MM/YYYY or MM/DD/YYYY)
        else if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(value)) {
            const parts = value.split('/');
            // Assume DD/MM/YYYY format (common in banking)
            date = new Date(parts[2], parts[1] - 1, parts[0]);
        }
        // Handle other formats
        else {
            date = new Date(value);
        }

        if (isNaN(date.getTime())) return value;

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const day = date.getDate();
        const month = months[date.getMonth()];
        const year = date.getFullYear();

        return `${day} ${month} ${year}`;
    }

    function parseDateInput(value) {
        if (!value || value === '') return '';
        // Return the original value for editing
        return value;
    }

    function wireDateFields() {
        const dateSelectors = [
            'input[id*="Date"]',
            'input[id*="date"]',
            'input[id*="On"]', // CreatedOn, ModifiedOn, SupervisedOn
            'input.date-field',
            'input[data-format="date"]'
        ];

        const dateFields = document.querySelectorAll(dateSelectors.join(','));

        dateFields.forEach(field => {
            // Skip if it's actually a balance field or other non-date field
            if (field.id && (field.id.includes('Balance') || field.id.includes('Rate') || field.id.includes('Amount'))) {
                return;
            }

            field.addEventListener('blur', function () {
                if (this.value && this.value !== '') {
                    this.value = formatDate(this.value);
                }
            });

            field.addEventListener('focus', function () {
                // Keep formatted on focus for readonly fields, otherwise allow editing
                if (!this.readOnly && !this.disabled) {
                    const current = this.value;
                    this.dataset.formattedValue = current;
                }
            });
        });
    }

    function reformatAllFields() {
        // Reformat all money fields
        const moneySelectors = [
            'input[id*="Balance"]',
            'input[id*="balance"]',
            'input[id*="Amount"]',
            'input[id*="amount"]',
            'input[id*="Credits"]',
            'input[id*="Debits"]',
            'input[id*="Interest"]',
            'input[id*="Power"]',
            'input.money-field',
            'input[data-format="money"]',
            'input[data-format="currency"]'
        ];

        document.querySelectorAll(moneySelectors.join(',')).forEach(field => {
            console.log(`[reformatAllFields] Formatting ${field.id}:`, field.value);
            const formatted = formatMoney(field.value);
            console.log(`[reformatAllFields] Formatted ${field.id}:`, formatted);
            field.value = formatted;
        });

        // Reformat all date fields
        const dateSelectors = [
            'input[id*="Date"]',
            'input[id*="date"]',
            'input[id*="On"]',
            'input.date-field',
            'input[data-format="date"]'
        ];

        document.querySelectorAll(dateSelectors.join(',')).forEach(field => {
            // Skip if it's actually a balance field or other non-date field
            if (field.id && (field.id.includes('Balance') || field.id.includes('Rate') || field.id.includes('Amount'))) {
                return;
            }

            if (field.value && field.value !== '') {
                field.value = formatDate(field.value);
            }
        });
    }

    // ============================================================================
    // BRANCH SEARCH PANEL
    // ============================================================================

    function openBranchSearchPanel() {
        const modalElement = document.getElementById('branchLookupModal');
        if (!modalElement) return;
        
        const ModalCtor = window.bootstrap?.Modal;
        if (!ModalCtor) {
            console.error('[AccountMaintenance] Bootstrap Modal not available');
            return;
        }
        
        const modalInstance = ModalCtor.getOrCreateInstance(modalElement);
        modalInstance.show();
        
        const idInput = document.getElementById('branchSearchId');
        if (idInput) {
            setTimeout(() => idInput.focus(), 300);
        }
        resetBranchSearchPanel();
    }

    function closeBranchSearchPanel() {
        const modalElement = document.getElementById('branchLookupModal');
        if (!modalElement) return;
        
        const ModalCtor = window.bootstrap?.Modal;
        if (ModalCtor) {
            const modalInstance = ModalCtor.getInstance(modalElement);
            if (modalInstance) modalInstance.hide();
        }
    }

    function resetBranchSearchPanel() {
        const form = document.getElementById('branchLookupForm');
        const results = document.getElementById('branchSearchResults');
        const empty = document.getElementById('branchSearchEmpty');
        const loading = document.getElementById('branchSearchLoading');
        if (form) form.reset();
        if (results) results.innerHTML = '';
        if (empty) {
            empty.style.display = 'block';
            empty.textContent = 'Enter at least one filter above and click Search to query branches.';
        }
        if (loading) loading.classList.add('d-none');
    }

    async function performBranchSearch(event) {
        if (event) event.preventDefault();
        const idValue = (document.getElementById('branchSearchId')?.value || '').trim();
        const nameValue = (document.getElementById('branchSearchName')?.value || '').trim();
        const idMode = document.getElementById('branchSearchModeId')?.value || 'Like';
        const nameMode = document.getElementById('branchSearchModeName')?.value || 'Like';
        const results = document.getElementById('branchSearchResults');
        const empty = document.getElementById('branchSearchEmpty');
        const loading = document.getElementById('branchSearchLoading');

        if (results) results.innerHTML = '';
        if (empty) empty.style.display = 'none';
        if (loading) loading.classList.remove('d-none');

        const clauses = [];
        const buildClause = (col, mode, val) => {
            if (!val) return null;
            const safe = val.replace(/'/g, "''");
            return mode === 'Exact' ? `${col} = '${safe}'` : `${col} like '%${safe}%'`;
        };
        const idClause = buildClause('OurBranchID', idMode, idValue);
        const nameClause = buildClause('BranchName', nameMode, nameValue);
        [idClause, nameClause].forEach(c => c && clauses.push(c));

        const whereStmt = clauses.join(' AND ');
        if (!whereStmt) {
            if (loading) loading.style.display = 'none';
            if (empty) {
                empty.textContent = 'Enter at least one filter above and click Search.';
                empty.style.display = 'block';
            }
            return;
        }

        const payload = {
            TableID: 'BranchID',
            WhereStmt: whereStmt,
            AdvFilterString: '',
            PrevOrNext: '1',
            RefID: '',
            OperatorID: 'web_portal',
            ModuleID: 1000,
            OurBranchID: document.getElementById('BranchID')?.value || ''
        };

        try {
            const service = window.ClientService || window.SearchService;
            if (!service || typeof service.searchClients !== 'function' && typeof service.search !== 'function') {
                throw new Error('Branch search service not available');
            }
            const response = service.searchClients ? await service.searchClients(payload) : await service.search(payload);
            let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
            if (!Array.isArray(rows)) rows = rows ? [rows] : [];
            if (!rows.length) {
                if (empty) {
                    empty.textContent = 'No branches matched the filters.';
                    empty.style.display = 'block';
                }
                return;
            }
            if (results) {
                results.innerHTML = rows.map((r, idx) => {
                    const bid = r.OurBranchID || r.BranchID || r.BranchId || r.branchId || '';
                    const name = r.BranchName || r.Description || r.Name || '';
                    return `<tr data-result-index="${idx}" style="cursor: pointer;">
                        <td>${bid}</td>
                        <td>${name}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-primary" data-result-index="${idx}">Select</button>
                        </td>
                    </tr>`;
                }).join('');
                results.querySelectorAll('button[data-result-index]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const idx = Number(btn.getAttribute('data-result-index'));
                        const row = rows[idx];
                        const bid = row?.OurBranchID || row?.BranchID || row?.BranchId || row?.branchId || '';
                        const bname = row?.BranchName || row?.Description || row?.Name || '';
                        const input = document.getElementById('BranchID');
                        if (input) input.value = bid;
                        const nameInput = document.getElementById('BranchName');
                        if (nameInput) nameInput.value = bname;
                        closeBranchSearchPanel();
                    });
                });
                results.querySelectorAll('tr[data-result-index]').forEach(tr => {
                    tr.addEventListener('dblclick', () => {
                        const idx = Number(tr.getAttribute('data-result-index'));
                        const row = rows[idx];
                        const bid = row?.OurBranchID || row?.BranchID || row?.BranchId || row?.branchId || '';
                        const bname = row?.BranchName || row?.Description || row?.Name || '';
                        const input = document.getElementById('BranchID');
                        if (input) input.value = bid;
                        const nameInput = document.getElementById('BranchName');
                        if (nameInput) nameInput.value = bname;
                        closeBranchSearchPanel();
                    });
                });
            }
        } catch (err) {
            console.error('[AccountMaintenance] Branch search failed:', err);
            if (empty) {
                empty.textContent = err?.message || 'Search failed';
                empty.style.display = 'block';
            }
        } finally {
            if (loading) loading.classList.add('d-none');
        }
    }

    function wireBranchSearchPanel() {
        const form = document.getElementById('branchLookupForm');
        const submitBtn = document.getElementById('branchSearchSubmit');
        const resetBtn = document.getElementById('branchSearchReset');
        const refreshBtn = document.getElementById('branchSearchRefresh');
        
        if (form) form.addEventListener('submit', performBranchSearch);
        if (submitBtn) submitBtn.addEventListener('click', performBranchSearch);
        if (resetBtn) resetBtn.addEventListener('click', (e) => { e.preventDefault(); resetBranchSearchPanel(); });
        if (refreshBtn) refreshBtn.addEventListener('click', (e) => { e.preventDefault(); resetBranchSearchPanel(); });
        
        document.addEventListener('keydown', (e) => {
            const modalElement = document.getElementById('branchLookupModal');
            if (!modalElement) return;
            const ModalCtor = window.bootstrap?.Modal;
            if (!ModalCtor) return;
            const instance = ModalCtor.getInstance(modalElement);
            if (!instance) return;
            if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) {
                const activeEl = document.activeElement;
                if (activeEl && (activeEl.id === 'branchSearchId' || activeEl.id === 'branchSearchName')) {
                    e.preventDefault();
                    performBranchSearch(e);
                }
            }
        });
    }

    // ============================================================================
    // CLIENT SEARCH PANEL
    // ============================================================================

    function openClientSearchPanel() {
        const modalElement = document.getElementById('clientLookupModal');
        if (!modalElement) return;

        const ModalCtor = window.bootstrap?.Modal;
        if (!ModalCtor) {
            console.error('[AccountMaintenance] Bootstrap Modal not available');
            return;
        }

        const modalInstance = ModalCtor.getOrCreateInstance(modalElement);
        modalInstance.show();

        const idInput = document.getElementById('clientSearchId');
        if (idInput) {
            setTimeout(() => idInput.focus(), 300);
        }
        resetClientSearchPanel();
    }

    function closeClientSearchPanel() {
        const modalElement = document.getElementById('clientLookupModal');
        if (!modalElement) return;

        const ModalCtor = window.bootstrap?.Modal;
        if (ModalCtor) {
            const modalInstance = ModalCtor.getInstance(modalElement);
            if (modalInstance) modalInstance.hide();
        }
    }

    function resetClientSearchPanel() {
        const form = document.getElementById('clientLookupForm');
        const results = document.getElementById('clientSearchResults');
        const empty = document.getElementById('clientSearchEmpty');
        const loading = document.getElementById('clientSearchLoading');
        if (form) form.reset();
        if (results) results.innerHTML = '';
        if (empty) {
            empty.style.display = 'block';
            empty.textContent = 'Enter at least one filter above and click Search to query Core Banking clients.';
        }
        if (loading) loading.classList.add('d-none');
    }

    async function performClientSearch(event) {
        if (event) event.preventDefault();
        const idValue = (document.getElementById('clientSearchId')?.value || '').trim();
        const nameValue = (document.getElementById('clientSearchName')?.value || '').trim();
        const idMode = document.getElementById('clientSearchModeId')?.value || 'Like';
        const nameMode = document.getElementById('clientSearchModeName')?.value || 'Like';
        const results = document.getElementById('clientSearchResults');
        const empty = document.getElementById('clientSearchEmpty');
        const loading = document.getElementById('clientSearchLoading');

        if (results) results.innerHTML = '';
        if (empty) empty.style.display = 'none';
        if (loading) loading.classList.remove('d-none');

        const clauses = [];
        const buildClause = (col, mode, val) => {
            if (!val) return null;
            const safe = val.replace(/'/g, "''");
            return mode === 'Exact' ? `${col} = '${safe}'` : `${col} like '%${safe}%'`;
        };
        const idClause = buildClause('clientId', idMode, idValue);
        const nameClause = buildClause('Name', nameMode, nameValue);
        [idClause, nameClause].forEach(c => c && clauses.push(c));

        const whereStmt = clauses.join(' AND ');
        if (!whereStmt) {
            if (loading) loading.style.display = 'none';
            if (empty) {
                empty.textContent = 'Enter at least one filter above and click Search.';
                empty.style.display = 'block';
            }
            return;
        }

        const payload = {
            TableID: 'clientId',
            WhereStmt: whereStmt,
            AdvFilterString: '',
            PrevOrNext: '1',
            RefID: '',
            OperatorID: 'web_portal',
            ModuleID: 1000,
            OurBranchID: document.getElementById('BranchID')?.value || ''
        };

        try {
            const service = window.ClientService || window.SearchService;
            if (!service || typeof service.searchClients !== 'function' && typeof service.search !== 'function') {
                throw new Error('Client search service not available');
            }
            const response = service.searchClients ? await service.searchClients(payload) : await service.search(payload);
            let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
            if (!Array.isArray(rows)) rows = rows ? [rows] : [];
            if (!rows.length) {
                if (empty) {
                    empty.textContent = 'No clients matched the filters.';
                    empty.style.display = 'block';
                }
                return;
            }
            if (results) {
                results.innerHTML = rows.map((r, idx) => {
                    const cid = r.ClientID || r.clientId || '';
                    const name = r.Name || r.fullName || r.Description || '';
                    return `<tr data-result-index="${idx}" style="cursor: pointer;">
                        <td>${cid}</td>
                        <td>${name}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-primary" data-result-index="${idx}">Select</button>
                        </td>
                    </tr>`;
                }).join('');
                results.querySelectorAll('button[data-result-index]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const idx = Number(btn.getAttribute('data-result-index'));
                        const row = rows[idx];
                        const cid = row?.ClientID || row?.clientId || '';
                        const cname = row?.Name || row?.fullName || row?.Description || '';
                        const input = document.getElementById('ClientID');
                        if (input) input.value = cid;
                        const nameInput = document.getElementById('ClientName');
                        if (nameInput) nameInput.value = cname;
                        closeClientSearchPanel();
                    });
                });
                results.querySelectorAll('tr[data-result-index]').forEach(tr => {
                    tr.addEventListener('dblclick', () => {
                        const idx = Number(tr.getAttribute('data-result-index'));
                        const row = rows[idx];
                        const cid = row?.ClientID || row?.clientId || '';
                        const cname = row?.Name || row?.fullName || row?.Description || '';
                        const input = document.getElementById('ClientID');
                        if (input) input.value = cid;
                        const nameInput = document.getElementById('ClientName');
                        if (nameInput) nameInput.value = cname;
                        closeClientSearchPanel();
                    });
                });
            }
        } catch (err) {
            console.error('[AccountMaintenance] Client search failed:', err);
            if (empty) {
                empty.textContent = err?.message || 'Search failed';
                empty.style.display = 'block';
            }
        } finally {
            if (loading) loading.classList.add('d-none');
        }
    }

    function wireClientSearchPanel() {
        const form = document.getElementById('clientLookupForm');
        const submitBtn = document.getElementById('clientSearchSubmit');
        const resetBtn = document.getElementById('clientSearchReset');
        const refreshBtn = document.getElementById('clientSearchRefresh');

        if (form) form.addEventListener('submit', performClientSearch);
        if (submitBtn) submitBtn.addEventListener('click', performClientSearch);
        if (resetBtn) resetBtn.addEventListener('click', (e) => { e.preventDefault(); resetClientSearchPanel(); });
        if (refreshBtn) refreshBtn.addEventListener('click', (e) => { e.preventDefault(); resetClientSearchPanel(); });

        document.addEventListener('keydown', (e) => {
            const modalElement = document.getElementById('clientLookupModal');
            if (!modalElement) return;
            const isVisible = modalElement.classList.contains('show');
            if (e.key === 'Escape' && isVisible) closeClientSearchPanel();
        });
    }

    // Account Search Functions
    function openAccountSearchPanel() {
        const modalElement = document.getElementById('accountLookupModal');
        if (!modalElement) return;

        const ModalCtor = window.bootstrap?.Modal;
        if (!ModalCtor) {
            console.error('[AccountMaintenance] Bootstrap Modal not available');
            return;
        }

        const modalInstance = ModalCtor.getOrCreateInstance(modalElement);
        modalInstance.show();

        const idInput = document.getElementById('accountSearchId');
        if (idInput) {
            setTimeout(() => idInput.focus(), 300);
        }
        resetAccountSearchPanel();
    }

    function closeAccountSearchPanel() {
        const modalElement = document.getElementById('accountLookupModal');
        if (!modalElement) return;

        const ModalCtor = window.bootstrap?.Modal;
        if (ModalCtor) {
            const modalInstance = ModalCtor.getInstance(modalElement);
            if (modalInstance) modalInstance.hide();
        }
    }

    function resetAccountSearchPanel() {
        const form = document.getElementById('accountLookupForm');
        const results = document.getElementById('accountSearchResults');
        const empty = document.getElementById('accountSearchEmpty');
        const loading = document.getElementById('accountSearchLoading');
        if (form) form.reset();
        if (results) results.innerHTML = '';
        if (empty) {
            empty.style.display = 'block';
            empty.textContent = 'Enter at least one filter above and click Search to query accounts.';
        }
        if (loading) loading.classList.add('d-none');
    }

    async function performAccountSearch(event) {
        if (event) event.preventDefault();
        const idValue = (document.getElementById('accountSearchId')?.value || '').trim();
        const nameValue = (document.getElementById('accountSearchName')?.value || '').trim();
        const idMode = document.getElementById('accountSearchModeId')?.value || 'Like';
        const nameMode = document.getElementById('accountSearchModeName')?.value || 'Like';
        const results = document.getElementById('accountSearchResults');
        const empty = document.getElementById('accountSearchEmpty');
        const loading = document.getElementById('accountSearchLoading');

        if (results) results.innerHTML = '';
        if (empty) empty.style.display = 'none';
        if (loading) loading.classList.remove('d-none');

        const clauses = [];
        const buildClause = (col, mode, val) => {
            if (!val) return null;
            const safe = val.replace(/'/g, "''");
            return mode === 'Exact' ? `${col} = '${safe}'` : `${col} like '%${safe}%'`;
        };
        const idClause = buildClause('AccountID', idMode, idValue);
        const nameClause = buildClause('Description', nameMode, nameValue);
        [idClause, nameClause].forEach(c => c && clauses.push(c));

        const whereStmt = clauses.join(' AND ');
        if (!whereStmt) {
            if (loading) loading.style.display = 'none';
            if (empty) {
                empty.textContent = 'Enter at least one filter above and click Search.';
                empty.style.display = 'block';
            }
            return;
        }

        const payload = {
            TableID: 'AccountID',
            WhereStmt: whereStmt,
            AdvFilterString: '',
            PrevOrNext: '1',
            RefID: '',
            OperatorID: 'web_portal',
            ModuleID: 1000,
            OurBranchID: document.getElementById('BranchID')?.value || ''
        };

        try {
            const service = window.ClientService || window.SearchService;
            if (!service || typeof service.searchClients !== 'function' && typeof service.search !== 'function') {
                throw new Error('Search service not available');
            }
            const response = service.searchClients ? await service.searchClients(payload) : await service.search(payload);
            let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
            if (!Array.isArray(rows)) rows = rows ? [rows] : [];
            if (!rows.length) {
                if (empty) {
                    empty.textContent = 'No accounts matched the filters.';
                    empty.style.display = 'block';
                }
                return;
            }
            if (results) {
                results.innerHTML = rows.map((r, idx) => {
                    const aid = r.AccountID || r.accountId || '';
                    const desc = r.Description || r.description || '';
                    const clientName = r.ClientName || r.Name || '';
                    return `<tr data-result-index="${idx}" style="cursor: pointer;">
                        <td>${aid}</td>
                        <td>${desc}</td>
                        <td>${clientName}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-primary" data-result-index="${idx}">Select</button>
                        </td>
                    </tr>`;
                }).join('');
                results.querySelectorAll('button[data-result-index]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const idx = Number(btn.getAttribute('data-result-index'));
                        const row = rows[idx];
                        const aid = row?.AccountID || row?.accountId || '';
                        const desc = row?.Description || row?.description || '';
                        const input = document.getElementById('AccountID');
                        if (input) input.value = aid;
                        const nameInput = document.getElementById('AccountName');
                        if (nameInput) nameInput.value = desc;
                        closeAccountSearchPanel();

                        // Trigger tryGetAccount after selection
                        tryGetAccount(0);
                    });
                });
                results.querySelectorAll('tr[data-result-index]').forEach(tr => {
                    tr.addEventListener('dblclick', () => {
                        const idx = Number(tr.getAttribute('data-result-index'));
                        const row = rows[idx];
                        const aid = row?.AccountID || row?.accountId || '';
                        const desc = row?.Description || row?.description || '';
                        const input = document.getElementById('AccountID');
                        if (input) input.value = aid;
                        const nameInput = document.getElementById('AccountName');
                        if (nameInput) nameInput.value = desc;
                        closeAccountSearchPanel();

                        // Trigger tryGetAccount after selection
                        tryGetAccount(0);
                    });
                });
            }
        } catch (err) {
            console.error('[AccountMaintenance] Account search failed:', err);
            if (empty) {
                empty.textContent = err?.message || 'Search failed';
                empty.style.display = 'block';
            }
        } finally {
            if (loading) loading.classList.add('d-none');
        }
    }

    function wireAccountSearchPanel() {
        const form = document.getElementById('accountLookupForm');
        const submitBtn = document.getElementById('accountSearchSubmit');
        const resetBtn = document.getElementById('accountSearchReset');
        const refreshBtn = document.getElementById('accountSearchRefresh');

        if (form) form.addEventListener('submit', performAccountSearch);
        if (submitBtn) submitBtn.addEventListener('click', performAccountSearch);
        if (resetBtn) resetBtn.addEventListener('click', (e) => { e.preventDefault(); resetAccountSearchPanel(); });
        if (refreshBtn) refreshBtn.addEventListener('click', (e) => { e.preventDefault(); resetAccountSearchPanel(); });

        document.addEventListener('keydown', (e) => {
            const modalElement = document.getElementById('accountLookupModal');
            if (!modalElement) return;
            const isVisible = modalElement.classList.contains('show');
            if (e.key === 'Escape' && isVisible) closeAccountSearchPanel();
        });
    }

    // Product Search Functions
    function openProductSearchPanel() {
        const modalElement = document.getElementById('productLookupModal');
        if (!modalElement) return;

        const ModalCtor = window.bootstrap?.Modal;
        if (!ModalCtor) {
            console.error('[AccountMaintenance] Bootstrap Modal not available');
            return;
        }

        const modalInstance = ModalCtor.getOrCreateInstance(modalElement);
        modalInstance.show();

        const idInput = document.getElementById('productSearchId');
        if (idInput) {
            setTimeout(() => idInput.focus(), 300);
        }
        resetProductSearchPanel();
    }

    function closeProductSearchPanel() {
        const modalElement = document.getElementById('productLookupModal');
        if (!modalElement) return;

        const ModalCtor = window.bootstrap?.Modal;
        if (ModalCtor) {
            const modalInstance = ModalCtor.getInstance(modalElement);
            if (modalInstance) modalInstance.hide();
        }
    }

    function resetProductSearchPanel() {
        const form = document.getElementById('productLookupForm');
        const results = document.getElementById('productSearchResults');
        const empty = document.getElementById('productSearchEmpty');
        const loading = document.getElementById('productSearchLoading');
        if (form) form.reset();
        if (results) results.innerHTML = '';
        if (empty) {
            empty.style.display = 'block';
            empty.textContent = 'Enter at least one filter above and click Search to query products.';
        }
        if (loading) loading.classList.add('d-none');
    }

    async function performProductSearch(event) {
        if (event) event.preventDefault();
        const idValue = (document.getElementById('productSearchId')?.value || '').trim();
        const nameValue = (document.getElementById('productSearchName')?.value || '').trim();
        const idMode = document.getElementById('productSearchModeId')?.value || 'Like';
        const nameMode = document.getElementById('productSearchModeName')?.value || 'Like';
        const results = document.getElementById('productSearchResults');
        const empty = document.getElementById('productSearchEmpty');
        const loading = document.getElementById('productSearchLoading');

        if (results) results.innerHTML = '';
        if (empty) empty.style.display = 'none';
        if (loading) loading.classList.remove('d-none');

        const clauses = [];
        const buildClause = (col, mode, val) => {
            if (!val) return null;
            const safe = val.replace(/'/g, "''");
            return mode === 'Exact' ? `${col} = '${safe}'` : `${col} like '%${safe}%'`;
        };
        const idClause = buildClause('ProductID', idMode, idValue);
        const nameClause = buildClause('Description', nameMode, nameValue);
        [idClause, nameClause].forEach(c => c && clauses.push(c));

        const whereStmt = clauses.join(' AND ');

        const payload = {
            TableID: 'ProductID',
            WhereStmt: whereStmt || '1=1',
            AdvFilterString: '',
            PrevOrNext: '1',
            RefID: '',
            OperatorID: 'web_portal',
            ModuleID: 1000,
            OurBranchID: document.getElementById('BranchID')?.value || ''
        };

        try {
            const service = window.ClientService || window.SearchService;
            if (!service || typeof service.searchClients !== 'function' && typeof service.search !== 'function') {
                throw new Error('Search service not available');
            }
            const response = service.searchClients ? await service.searchClients(payload) : await service.search(payload);
            let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
            if (!Array.isArray(rows)) rows = rows ? [rows] : [];
            if (!rows.length) {
                if (empty) {
                    empty.textContent = 'No products matched the filters.';
                    empty.style.display = 'block';
                }
                return;
            }
            if (results) {
                results.innerHTML = rows.map((r, idx) => {
                    const pid = r.ProductID || r.productId || '';
                    const desc = r.Description || r.description || r.Name || '';
                    return `<tr data-result-index="${idx}" style="cursor: pointer;">
                        <td>${pid}</td>
                        <td>${desc}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-primary" data-result-index="${idx}">Select</button>
                        </td>
                    </tr>`;
                }).join('');
                results.querySelectorAll('button[data-result-index]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const idx = Number(btn.getAttribute('data-result-index'));
                        const row = rows[idx];
                        const pid = row?.ProductID || row?.productId || '';
                        const desc = row?.Description || row?.description || row?.Name || '';
                        const input = document.getElementById('ProductID');
                        if (input) input.value = pid;
                        const nameInput = document.getElementById('ProductName');
                        if (nameInput) nameInput.value = desc;
                        closeProductSearchPanel();
                        // Trigger opening details fetch after product selection
                        console.log('[Product Search Button] Product selected, Mode:', currentMode, 'ProductID:', pid);
                        setTimeout(() => {
                            if (currentMode === 'ADD') {
                                console.log('[Product Search Button] Calling fetchAccountOpeningDetails...');
                                fetchAccountOpeningDetails();
                            } else {
                                console.log('[Product Search Button] Not in ADD mode, skipping fetch');
                            }
                        }, 100);
                    });
                });
                results.querySelectorAll('tr[data-result-index]').forEach(tr => {
                    tr.addEventListener('dblclick', () => {
                        const idx = Number(tr.getAttribute('data-result-index'));
                        const row = rows[idx];
                        const pid = row?.ProductID || row?.productId || '';
                        const desc = row?.Description || row?.description || row?.Name || '';
                        const input = document.getElementById('ProductID');
                        if (input) input.value = pid;
                        const nameInput = document.getElementById('ProductName');
                        if (nameInput) nameInput.value = desc;
                        closeProductSearchPanel();
                        // Trigger opening details fetch after product selection
                        console.log('[Product Search DblClick] Product selected, Mode:', currentMode, 'ProductID:', pid);
                        setTimeout(() => {
                            if (currentMode === 'ADD') {
                                console.log('[Product Search DblClick] Calling fetchAccountOpeningDetails...');
                                fetchAccountOpeningDetails();
                            } else {
                                console.log('[Product Search DblClick] Not in ADD mode, skipping fetch');
                            }
                        }, 100);
                    });
                });
            }
        } catch (err) {
            console.error('[AccountMaintenance] Product search failed:', err);
            if (empty) {
                empty.textContent = err?.message || 'Search failed';
                empty.style.display = 'block';
            }
        } finally {
            if (loading) loading.classList.add('d-none');
        }
    }

    function wireProductSearchPanel() {
        const form = document.getElementById('productLookupForm');
        const submitBtn = document.getElementById('productSearchSubmit');
        const resetBtn = document.getElementById('productSearchReset');
        const refreshBtn = document.getElementById('productSearchRefresh');

        if (form) form.addEventListener('submit', performProductSearch);
        if (submitBtn) submitBtn.addEventListener('click', performProductSearch);
        if (resetBtn) resetBtn.addEventListener('click', (e) => { e.preventDefault(); resetProductSearchPanel(); });
        if (refreshBtn) refreshBtn.addEventListener('click', (e) => { e.preventDefault(); resetProductSearchPanel(); });

        document.addEventListener('keydown', (e) => {
            const modalElement = document.getElementById('productLookupModal');
            if (!modalElement) return;
            const isVisible = modalElement.classList.contains('show');
            if (e.key === 'Escape' && isVisible) closeProductSearchPanel();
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
            btn.addEventListener('click', async function () {
                const group = this.parentElement.querySelector('span')?.textContent || '';
                const isPrevious = this.textContent.includes('◀');
                const direction = isPrevious ? -1 : 1;
                const directionLabel = isPrevious ? 'Previous' : 'Next';

                console.log(`${directionLabel} ${group} navigation (Direction: ${direction})`);

                // Only navigate for Account group
                if (group.trim() === 'Account') {
                    try {
                        await tryGetAccount(direction);
                    } catch (error) {
                        console.error(`[AccountMaintenance] ${directionLabel} navigation failed`, error);
                        showToast(`Unable to load ${directionLabel.toLowerCase()} account.`, { title: 'Error', variant: 'danger' });
                    }
                }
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

    function validateSaveAction() {
        // AccountID is generated by DB; do not require it on save
        const requiredIds = ['BranchID', 'ClientID', 'ProductID', 'CityID', 'CountryID'];
        const invalidEls = [];
        const messages = [];

        requiredIds.forEach(id => {
            const el = document.getElementById(id);
            const val = el ? String(el.value || '').trim() : '';
            // Check if value is empty or is the placeholder text
            if (!val || val === '--Select--') {
                const fieldName = id.replace(/ID$/, '');
                messages.push(`${fieldName} is required`);
                if (el) invalidEls.push(el);
            }
        });

        if (messages.length) {
            return { ok: false, messages, focusEl: invalidEls[0] || null, invalidEls };
        }

        return { ok: true, messages: [], focusEl: null, invalidEls: [] };
    }

    function buildSavePayload() {
        const getVal = (id) => {
            const el = document.getElementById(id);
            if (!el) return '';
            if (el.type === 'checkbox') return el.checked ? 1 : 0;
            const value = typeof el.value === 'string' ? el.value.trim() : el.value;
            // Filter out placeholder text from selects
            if (value === '--Select--') return '';
            return value;
        };

        // Get current datetime for audit fields
        const now = new Date();
        const currentDateTime = now.toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }).replace(/(\d+)\/(\d+)\/(\d+),\s*(\d+):(\d+):(\d+)/, '$3/$1/$2 $4:$5:$6');

        return {
            OurBranchID: getVal('BranchID'),
            AccountID: getVal('AccountID'),
            ProductID: getVal('ProductID'),
            LiquidationAccountID: getVal('LiquidationAccountID') || getVal('AccountID'),
            ClientID: getVal('ClientID'),
            Name: getVal('AccountName') || getVal('ClientName'),
            ShortName: getVal('ShortName'),
            Address1: getVal('Address1'),
            Address2: getVal('Address2'),
            CityID: getVal('CityID'),
            CountryID: getVal('CountryID'),
            Phone1: getVal('PhoneHome') || getVal('Phone1'),
            Phone2: getVal('PhoneWork') || getVal('Phone2'),
            Mobile: getVal('Mobile'),
            Fax: getVal('FaxNo') || getVal('Fax'),
            EmailID: getVal('EmailID'),
            ContactPerson: getVal('ContactPerson'),
            ID1: getVal('ID1'),
            ID2: getVal('ID2'),
            OperatingModeID: getVal('OperatingModeID'),
            OperatingInstructions: getVal('OperatingInstructions'),
            AccountClassID: getVal('AccountClassID'),
            AccountOfficerID: getVal('AccountOfficerID'),
            Comments: getVal('Comments') || getVal('Remarks'),
            OpenedDate: getVal('OpenedDate'),
            OpenedBy: getVal('CreatedBy') || getVal('OpenedBy') || getVal('OperatorID'),
            ApprovedBy: getVal('ApprovedBy'),
            CreatedBy: getVal('CreatedBy') || getVal('OperatorID'),
            CreatedOn: currentDateTime,
            ModifiedBy: getVal('ModifiedBy') || getVal('OperatorID'),
            ModifiedOn: currentDateTime,
            SupervisedBy: getVal('SupervisedBy'),
            NewRecord: 1,
            BiometricsEnabled: getVal('BiometricsEnabled') || 0,
            SalesOfficerID: getVal('SalesOfficer') || getVal('SalesOfficerID'),
            LegacyAccountID: getVal('LegacyAccountID'),
            LegacyProductID: getVal('LegacyProductID'),
            Export: getVal('Export') || 0,
            OutputAccountID: getVal('AccountID'),
            DoNotOutputAccountID: getVal('DoNotOutputAccountID') || 0,
            AccountFacilities: getVal('AccountFacilities'),
            PBSerialID: getVal('PassbookSerialID') || getVal('PBSerialID')
        };
    }

    async function saveAccount() {
        const validation = validateSaveAction();
        if (!validation.ok) {
            validation.invalidEls.forEach(markInvalid);
            showToast(validation.messages.join('\n'), { title: 'Validation', variant: 'danger' });
            if (validation.focusEl && typeof validation.focusEl.focus === 'function') validation.focusEl.focus();
            return;
        }

        const payload = buildSavePayload();
        const AccountService = window.AccountService;
        if (!AccountService || typeof AccountService.saveAccount !== 'function') {
            showToast('AccountService not available for saving.', { title: 'Error', variant: 'danger' });
            return;
        }

        const saveBtn = Array.from(document.querySelectorAll('.btn-action')).find(b => b.textContent.trim() === 'Save');
        if (saveBtn) saveBtn.disabled = true;
        try {
            const response = await AccountService.saveAccount(payload);

            // Log the full database response
            console.log('[AccountMaintenance] Save response from database:', response);

            // Extract Account ID from response Details array
            let accountId = '';
            if (response?.Details && Array.isArray(response.Details) && response.Details.length > 0) {
                // Try to get the account ID from the first detail object
                const firstDetail = response.Details[0];
                // The account ID might be in an empty key "" or under AccountID property
                accountId = firstDetail[''] || firstDetail.AccountID || firstDetail.accountId || '';
            }

            // Build the success message with Account ID if available
            let message = 'Account saved successfully.';
            if (accountId) {
                message = `Account Added Successfully. Account ID is ${accountId}`;
                console.log('[AccountMaintenance] Account created with ID:', accountId);
            }

            showToast(message, { title: 'Save', variant: 'success' });

            // Populate the AccountID field with the newly created account ID
            if (accountId) {
                const accountIdInput = document.getElementById('AccountID');
                if (accountIdInput) {
                    accountIdInput.value = accountId;
                    accountIdInput.disabled = false; // Keep AccountID enabled
                    console.log('[AccountMaintenance] Populated AccountID field with:', accountId);
                }
            }

            // Set mode to VIEW and trigger the View button to load the newly created account
            currentMode = 'VIEW';
            console.log('[AccountMaintenance] Triggering automatic View to display newly created account');
            try {
                await tryGetAccount(0);
            } catch (error) {
                console.error('[AccountMaintenance] Auto-view failed after save', error);
                // Still clear the form even if view fails
                clearMainFormControls();
                disableFormControls();
            }

        } catch (error) {
            console.error('[AccountMaintenance] Save failed', error);
            showToast(error?.message || 'Unable to save account.', { title: 'Error', variant: 'danger' });
        } finally {
            if (saveBtn) saveBtn.disabled = false;
        }
    }

    function disableFormControls() {
        const formContent = document.querySelector('.form-content');
        if (!formContent) return;

        // Disable all input fields, selects, and buttons (except lookup buttons, action buttons, and AccountID)
        const controls = formContent.querySelectorAll('input:not([readonly]), select, button:not(.btn-lookup):not(.btn-nav):not(.btn-action)');
        controls.forEach(control => {
            // Keep AccountID always enabled
            if (control.id === 'AccountID') return;
            control.disabled = true;
        });

        console.log('[AccountMaintenance] Disabled', controls.length, 'form controls (AccountID kept enabled)');
    }

    function clearMainFormControls() {
        const formContent = document.querySelector('.form-content');
        if (!formContent) return;

        // Clear all input fields except BranchID and BranchName
        formContent.querySelectorAll('input[type="text"], input[type="number"], input[type="email"], input[type="tel"]').forEach(input => {
            if (input.id !== 'BranchID' && input.id !== 'BranchName') {
                input.value = '';
            }
        });

        // Clear all textareas
        formContent.querySelectorAll('textarea').forEach(textarea => {
            textarea.value = '';
        });

        // Reset all selects to first option
        formContent.querySelectorAll('select').forEach(select => {
            select.selectedIndex = 0;
        });

        // Uncheck all checkboxes
        formContent.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });

        console.log('[AccountMaintenance] Cleared main form controls');
    }

    function refreshForm() {
        console.log('[AccountMaintenance] Refreshing form...');

        // Clear all controls except branch
        clearMainFormControls();

        // Reset to VIEW mode
        currentMode = 'VIEW';

        // Disable all form controls
        disableFormControls();

        // Reset action buttons to original state
        const actionButtons = document.querySelectorAll('.btn-action');
        actionButtons.forEach(btn => {
            const action = btn.textContent.trim();
            // Enable View and Add buttons, disable Edit and Save
            if (action === 'View' || action === 'Add') {
                btn.disabled = false;
                btn.classList.add('underline');
            } else if (action === 'Edit' || action === 'Save') {
                btn.disabled = false;
                btn.classList.remove('underline');
            }
        });

        console.log('[AccountMaintenance] Form refreshed - all controls cleared except branch, buttons reset, mode reset to VIEW');
    }

    // Expose refreshForm to parent window for dashboard refresh button
    window.refreshForm = refreshForm;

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

    function showToast(message, { title = 'Validation', variant = 'danger', timeoutMs = 9000 } = {}) {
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

        // Start with a merged object to collect all detail arrays
        const merged = {};

        // First, include the main "Details" array if it exists
        const mainDetailsArr = data.Details || data.details;
        if (Array.isArray(mainDetailsArr) && mainDetailsArr.length && mainDetailsArr[0]) {
            console.log('[AccountMaintenance] Found main Details array:', mainDetailsArr[0]);
            Object.assign(merged, mainDetailsArr[0]);
        }

        // Then, look for Details01, Details02, Details03, etc. up to Details99
        for (let i = 1; i <= 99; i++) {
            const key = `Details${String(i).padStart(2, '0')}`;
            const arr = data[key];
            if (Array.isArray(arr) && arr.length && arr[0]) {
                console.log(`[AccountMaintenance] Found ${key} array:`, arr[0]);
                Object.assign(merged, arr[0]);
            }
        }

        // If we found any detail arrays, return the merged record
        if (Object.keys(merged).length > 0) {
            console.log('[AccountMaintenance] Merged record from all Details arrays:', merged);
            return merged;
        }

        // Fallback: if no Details or DetailsXX arrays, look for any other array property
        for (const k of Object.keys(data)) {
            const v = data[k];
            if (Array.isArray(v) && v.length && v[0]) {
                console.log(`[AccountMaintenance] Found fallback array ${k}:`, v[0]);
                return v[0];
            }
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

    async function tryGetAccount(direction = 0) {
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
            Direction: direction,
            DirectionType: direction === 0 ? 'A' : 'N'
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

        // Set default zeros for rate and charge fields if they are empty (before formatting)
        const fieldsWithZeroDefaults = ['CreditRate', 'DebitRate', 'PenaltyRate', 'PendingCharges'];
        fieldsWithZeroDefaults.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field && (!field.value || field.value.trim() === '')) {
                field.value = '0';
                console.log('[AccountMaintenance] Set empty', fieldId, 'to 0');
            }
        });

        // Format all money and date fields after data is loaded
        reformatAllFields();

        // Disable all form controls after data is bound
        disableFormControls();

        showToast('Account details loaded.', { title: 'View', variant: 'success', timeoutMs: 2500 });
    }

    async function fetchAccountOpeningDetails() {
        console.log('[fetchAccountOpeningDetails] Function called');
        const AccountService = await ensureAccountServiceLoaded();
        if (!AccountService?.getAccountOpeningDetails) {
            console.error('[AccountMaintenance] Account service is not available');
            showToast('Account service not available', 'error');
            return;
        }

        const { branchIdInput } = findBranchInputs();
        const clientId = document.getElementById('ClientID')?.value?.trim() || '';
        const productId = document.getElementById('ProductID')?.value?.trim() || '';
        const branchId = branchIdInput ? String(branchIdInput.value || '').trim() : '';

        console.log('[fetchAccountOpeningDetails] Values - ClientID:', clientId, 'ProductID:', productId, 'BranchID:', branchId);

        if (!clientId || !productId) {
            console.warn('[AccountMaintenance] Missing required fields for opening details fetch');
            showToast('ClientID and ProductID are required', 'warning');
            return;
        }

        try {
            // Pass only the data fields - CoreApi.makeRequestEnvelope will wrap them properly
            const payload = {
                OurBranchID: branchId,
                ClientID: clientId,
                ProductID: productId
            };

            console.log('[AccountMaintenance] Fetching opening details with payload:', payload);
            const result = await AccountService.getAccountOpeningDetails(payload);

            console.log('[AccountMaintenance] Opening details raw result:', result);

            if (!result?.success) {
                console.error('[AccountMaintenance] GetAccountOpeningDetails failed:', result);
                showToast(result?.message || 'Failed to fetch opening details', 'error');
                return;
            }

            console.log('[AccountMaintenance] Opening details response:', result.data);

            // Extract the first record from potentially nested response structure
            const record = extractFirstRecord(result.data);
            if (!record) {
                console.warn('[AccountMaintenance] No record found in opening details response');
                return;
            }

            console.log('[AccountMaintenance] Extracted record:', record);
            console.log('[AccountMaintenance] Available fields in record:', Object.keys(record));

            // Populate all address and account details fields (from both Details and Details01 arrays)
            // Map response field names to form element IDs
            const fieldMappings = {
                // From Details array (customer information)
                'Name': 'ShortName',
                'Address1': 'Address1',
                'Address2': 'Address2',
                'CityID': 'CityID',
                'CountryID': 'CountryID',
                'Phone1': 'PhoneHome',
                'Phone2': 'PhoneWork',
                'Fax': 'FaxNo',
                'Mobile': 'Mobile',
                'Email': 'EmailID',
                'ClientStatusID': 'ClientStatusID',
                // From Details01 array (product/account information)
                'AccountPrefix': 'AccountPrefix',
                'AccountID': 'AccountID',
                'ProductName': 'ProductName',
                'MinimumBalance': 'MinimumBalance',
                'CurrencyID': 'CurrencyID',
                'ProductTypeID': 'ProductTypeID',
                'ProductClassID': 'ProductClassID',
                'IsRetentionAccount': 'IsRetentionAccount',
                'OpenedDate': 'OpenedDate',
                'Status': 'Status',
                // Additional fields that might exist
                'ClearBalance': 'ClearBalance',
                'UnClearBalance': 'UnClearBalance',
                'DrawingPower': 'DrawingPower',
                'AvailableBalance': 'AvailableBalance',
                'TotalBalance': 'TotalBalance',
                'OperatingModeID': 'OperatingModeID',
                'AccountClassID': 'AccountClassID',
                'AccountOfficerID': 'AccountOfficerID'
            };

            let populatedCount = 0;
            Object.entries(fieldMappings).forEach(([sourceField, targetFieldId]) => {
                const element = document.getElementById(targetFieldId);
                if (!element) {
                    // Field not present in this form, skip silently
                    return;
                }

                // Try the source field name first, then the target name (they're often the same)
                let value = record[sourceField];
                if (value === undefined || value === null) {
                    value = record[targetFieldId];
                }

                if (value !== undefined && value !== null && value !== '') {
                    setControlValue(element, value);
                    populatedCount++;
                    console.log(`[AccountMaintenance] Populated ${targetFieldId} (from ${sourceField}) =`, value);
                }
            });

            console.log(`[AccountMaintenance] Successfully populated ${populatedCount} fields from opening details`);

            // Reformat all fields (dates, currency, etc.)
            reformatAllFields();
            console.log('[AccountMaintenance] Opening details loaded and formatted successfully');

        } catch (error) {
            console.error('[AccountMaintenance] Exception fetching opening details:', error);
        }
    }

    function enableAddMode() {
        currentMode = 'ADD';
        // Clear all form fields except Branch (which should remain)
        const formContent = document.querySelector('.form-content');
        if (formContent) {
            // Clear all input fields except BranchID and BranchName
            formContent.querySelectorAll('input[type="text"], input[type="number"], input[type="email"], input[type="tel"]').forEach(input => {
                if (input.id !== 'BranchID' && input.id !== 'BranchName') {
                    input.value = '';
                }
            });

            // Clear all textareas
            formContent.querySelectorAll('textarea').forEach(textarea => {
                textarea.value = '';
            });

            // Reset all selects to first option
            formContent.querySelectorAll('select').forEach(select => {
                select.selectedIndex = 0;
            });

            // Uncheck all checkboxes
            formContent.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
                checkbox.checked = false;
            });
        }

        // Enable specific fields for Add mode that user can initially enter
        const fieldsToEnable = [
            'ClientID', 'ProductID', 'LiquidationAccountID', 'SalesOfficer',
            'AccountClassID', 'OperatingModeID', 'AccountOfficerID',
            'CityID', 'CountryID', 'AccountID',
            // Add lookup buttons
            'btnClientLookup', 'btnProductLookup'
        ];

        fieldsToEnable.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.disabled = false;
                field.readOnly = false;
            }
        });

        // Set default zeros for rate and charge fields (must be done after clearing)
        const fieldsWithZeroDefaults = ['CreditRate', 'DebitRate', 'PenaltyRate', 'PendingCharges'];
        fieldsWithZeroDefaults.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.value = '0';
                field.value = formatMoney(field.value);
                console.log('[AccountMaintenance] Set', fieldId, 'to 0.00');
            }
        });

        // Set current date for OpenDate
        const openDateField = document.getElementById('OpenDate');
        if (openDateField) {
            const today = new Date();
            const formattedDate = (today.getMonth() + 1).toString().padStart(2, '0') + '/' +
                today.getDate().toString().padStart(2, '0') + '/' +
                today.getFullYear();
            openDateField.value = formattedDate;
            console.log('[AccountMaintenance] Set OpenDate to:', formattedDate);
        }

        // Disable View, Edit, and Add buttons (leave Save enabled for add mode)
        const actionButtons = document.querySelectorAll('.btn-action');
        console.log('[enableAddMode] Found', actionButtons.length, 'action buttons');

        actionButtons.forEach(btn => {
            const action = btn.textContent.trim();
            console.log('[enableAddMode] Button text:', action);
            if (action === 'View' || action === 'Edit' || action === 'Add') {
                btn.disabled = true;
                console.log('[enableAddMode] Disabled button:', action);
            }
            if (action === 'Save') {
                btn.disabled = false;
                console.log('[enableAddMode] Enabled button:', action);
            }
        });

        // Set focus to Client ID
        const clientIdInput = document.getElementById('ClientID');
        if (clientIdInput) {
            setTimeout(() => {
                clientIdInput.focus();
                clientIdInput.select();
            }, 100);
        }

        console.log('[AccountMaintenance] Add mode enabled - all fields cleared');
    }

    function wireActionButtons() {
        document.querySelectorAll('.btn-action').forEach(btn => {
            btn.addEventListener('click', async function () {
                const action = this.textContent;
                console.log('Action: ' + action);

                if (action === 'View') {
                    currentMode = 'VIEW';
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
                        await tryGetAccount(0);
                    } catch (error) {
                        console.error('[AccountMaintenance] View failed', error);
                        showToast('Unable to load account details.', { title: 'Error', variant: 'danger' });
                    }
                }

                if (action === 'Add') {
                    enableAddMode();
                }

                if (action === 'Edit') {
                    currentMode = 'EDIT';
                    // Enable Account Name, City, and Country for editing
                    const editableFields = ['AccountName', 'CityID', 'CountryID'];
                    editableFields.forEach(fieldId => {
                        const field = document.getElementById(fieldId);
                        if (field) {
                            field.disabled = false;
                            field.readOnly = false;
                            console.log('[AccountMaintenance] Enabled field for editing:', fieldId);
                        }
                    });
                    console.log('[AccountMaintenance] Edit mode enabled - Account Name, City, and Country can be changed');
                }

                if (action === 'Save') {
                    currentMode = 'VIEW';
                    try {
                        await saveAccount();
                    } catch (error) {
                        console.error('[AccountMaintenance] Save handler failed', error);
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

    function applyBsUtilityClasses() {
        const root = document.querySelector('.form-content');
        if (!root) return;

        const shouldSkip = (el) => {
            if (!el) return true;
            const className = el.className || '';
            if (className.includes('kairo-')) return true;
            if (el.closest('[data-kairo-branch-control]')) return true;
            if (el.closest('[data-kairo-client-control]')) return true;
            if (el.closest('[data-kairo-product-control]')) return true;
            if (el.closest('[data-kairo-account-control]')) return true;
            if (el.closest('.audit-section')) return true;
            if (el.dataset && el.dataset.skipBs === 'true') return true;
            return false;
        };

        const inputMappings = [
            { selector: 'input[type="text"]', cls: 'bs-input-text' },
            { selector: 'input[type="email"]', cls: 'bs-input-email' },
            { selector: 'input[type="password"]', cls: 'bs-input-password' },
            { selector: 'input[type="tel"]', cls: 'bs-input-tel' },
            { selector: 'input[type="url"]', cls: 'bs-input-url' },
            { selector: 'input[type="search"]', cls: 'bs-input-search' },
            { selector: 'input[type="number"]', cls: 'bs-input-number' },
            { selector: 'input[type="date"]', cls: 'bs-input-date' },
            { selector: 'input[type="file"]', cls: 'bs-file' }
        ];

        inputMappings.forEach(({ selector, cls }) => {
            root.querySelectorAll(selector).forEach((el) => {
                if (shouldSkip(el)) return;
                el.classList.add(cls);
            });
        });

        root.querySelectorAll('input[type="checkbox"]').forEach((el) => {
            if (shouldSkip(el)) return;
            el.classList.add('bs-checkbox');
        });

        root.querySelectorAll('input[type="radio"]').forEach((el) => {
            if (shouldSkip(el)) return;
            el.classList.add('bs-radio');
        });

        root.querySelectorAll('input[type="hidden"]').forEach((el) => {
            if (shouldSkip(el)) return;
            el.classList.add('bs-hidden');
        });

        root.querySelectorAll('select').forEach((el) => {
            if (shouldSkip(el)) return;
            el.classList.add('bs-select');
        });

        root.querySelectorAll('textarea').forEach((el) => {
            if (shouldSkip(el)) return;
            el.classList.add('bs-textarea');
        });

        root.querySelectorAll('label').forEach((el) => {
            if (shouldSkip(el)) return;
            el.classList.add('bs-label');
        });

        root.querySelectorAll('input[type="button"], button[type="button"], button:not([type])').forEach((el) => {
            if (shouldSkip(el)) return;
            if ((el.className || '').includes('btn-')) return;
            el.classList.add('bs-btn');
        });

        root.querySelectorAll('input[type="submit"]').forEach((el) => {
            if (shouldSkip(el)) return;
            el.classList.add('bs-btn', 'bs-btn--primary');
        });

        root.querySelectorAll('input[type="reset"]').forEach((el) => {
            if (shouldSkip(el)) return;
            el.classList.add('bs-btn', 'bs-btn--danger');
        });
    }
    document.addEventListener('DOMContentLoaded', function () {
        // applyBsUtilityClasses(); // Disabled - causing kairo control distortion
        wireNavSections();
        wireSidebar();
        wireOverlayClose();
        wireLookupButtons();
        wireBranchSearchPanel();
        wireClientSearchPanel();
        wireAccountSearchPanel();
        wireProductSearchPanel();
        wireBranchControl();
        wireClientControl();
        wireProductControl();
        wireAccountControl();
        wireMoneyFields();
        wireDateFields();
        wirePlusButtons();
        wireNavButtons();
        wireActionButtons();

        // Populate City and Country dropdowns
        populateDropdowns();

        // Clear validation styling once the user starts correcting input.
        [
            document.getElementById('ClientID'),
            document.getElementById('AccountID'),
            document.getElementById('CityID'),
            document.getElementById('CountryID')
        ].forEach((input) => {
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
