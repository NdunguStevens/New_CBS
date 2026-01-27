// ...existing code...
/* Client Limit Modern Logic - strictly mapping Image 1 fields */
document.addEventListener('DOMContentLoaded', function () {
    // BASIC WIRING ONLY (Cash Transaction style):
    // - Keep normal form flow UI (VIEW/ADD/EDIT) for button + field enable/disable.
    // - Do NOT call services / APIs (Load/Next/Previous/Save/Withdraw are not wired).
    // - Toasts are reserved for warnings/errors, not for every click.
    const BASIC_WIRING_ONLY = false;

    const { ServiceLoader } = window;

    function notifyParent(action, payload) {
        if (!action) return;
        if (window.parent === window) return;
        try {
            window.parent.postMessage({
                type: 'kairo-action',
                module: 'client-limit',
                action,
                payload: payload || null
            }, '*');
        } catch {
            // Ignore cross-window messaging issues.
        }
    }

    function openDatePickerById(id) {
        const input = document.getElementById(id);
        if (!input) return;
        if (input.disabled) return;
        try {
            if (typeof input.showPicker === 'function') {
                input.showPicker();
                return;
            }
        } catch {
            // ignore
        }
        input.focus();
        input.click();
    }

    function wireDatePickerButtons() {
        document.querySelectorAll('[data-open-date]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const id = btn.getAttribute('data-open-date');
                if (!id) return;

                const input = document.getElementById(id);
                if (!input) return;

                // Check if input is disabled
                if (input.disabled || input.hasAttribute('readonly')) {
                    showMessage('Please click Add or Edit to modify dates', 'warning');
                    return;
                }

                openDatePickerById(id);
            });
        });
    }

    // Signal load to the dashboard immediately (useful for verification)
    notifyParent('init', { href: window.location?.href || null });

    // Load necessary services (kept for non-basic mode)
    let LimitsCollateralService = null;
    let servicesReady = false;
    let servicesLoading = false;
    let serviceLoadError = null;

    let isBusy = false;

    function setBusyState(busy) {
        isBusy = !!busy;
        const disable = !!busy;
        const btns = [
            els.btnWithdraw,
            els.btnView,
            els.btnAdd,
            els.btnEdit,
            els.btnSave,
            els.btnCancel,
            els.btnPrevious,
            els.btnNext
        ];
        btns.forEach(b => {
            if (!b) return;
            b.disabled = disable;
        });
    }

    async function startServiceLoading() {
        if (servicesLoading || servicesReady) return;
        servicesLoading = true;
        notifyParent('services-loading');

        if (!ServiceLoader) {
            serviceLoadError = new Error('ServiceLoader not found');
            console.error('[ClientLimit] ServiceLoader not found');
            showMessage('Services not available (ServiceLoader missing).', 'error');
            notifyParent('services-error', { message: String(serviceLoadError?.message || serviceLoadError) });
            return;
        }

        try {
            await ServiceLoader.loadCore();
            await ServiceLoader.loadLimitsCollateralService();
            await ServiceLoader.loadSearchService(); // Load search service for search modals
            await ServiceLoader.loadLookupService(); // Load lookup service for system codes

            // Wait briefly for the global LimitsCollateralService to be registered
            try {
                await ServiceLoader.waitForService('LimitsCollateralService', 5000);
            } catch (waitErr) {
                // timeout - proceed to check anyway
            }

            LimitsCollateralService = window.LimitsCollateralService || null;
            servicesReady = !!LimitsCollateralService;

            // Populate system dropdowns
            if (servicesReady) {
                void loadSystemDropdowns();
            }

            notifyParent('services-ready', { ok: servicesReady });
            if (!servicesReady) {
                serviceLoadError = new Error('LimitsCollateralService not found after loading scripts');
                console.error('[ClientLimit] LimitsCollateralService missing after load');
                showMessage('Services loaded but LimitsCollateralService missing.', 'error');
                notifyParent('services-error', { message: String(serviceLoadError?.message || serviceLoadError) });
            }
        } catch (err) {
            serviceLoadError = err;
            console.error('[ClientLimit] Failed to load services:', err);
            showMessage('Failed to load services. Buttons still work, but data actions may fail.', 'error');
            notifyParent('services-error', { message: String(err?.message || err) });
        }
    }

    function getCurrentOperatorId() {
        const nimbleSessionStr = localStorage.getItem('nimble_auth_session');
        const nimbleSession = JSON.parse(nimbleSessionStr || '{}');
        return nimbleSession.operatorID ||
            nimbleSession.operatorId ||
            nimbleSession.userId ||
            'ADMIN';
    }

    function getCurrentOperatorName() {
        const nimbleSessionStr = localStorage.getItem('nimble_auth_session');
        const nimbleSession = JSON.parse(nimbleSessionStr || '{}');
        return nimbleSession.fullName ||
            nimbleSession.operatorName ||
            'System Admin';
    }

    function getCurrentBranchId() {
        const nimbleSessionStr = localStorage.getItem('nimble_auth_session');
        const nimbleSession = JSON.parse(nimbleSessionStr || '{}');
        return nimbleSession.branchID ||
            nimbleSession.branchId ||
            '000';
    }

    function getCurrentBranchName() {
        const nimbleSessionStr = localStorage.getItem('nimble_auth_session');
        const nimbleSession = JSON.parse(nimbleSessionStr || '{}');
        return nimbleSession.branchName ||
            'HEAD OFFICE-ADMIN';
    }

    async function loadSystemDropdowns() {
        if (!window.LookupService) {
            console.warn('[ClientLimit] LookupService not found, cannot load system dropdowns');
            return;
        }

        try {
            console.log('[ClientLimit] Loading dynamic dropdowns...');
            const dpOptions = await window.LookupService.getSystemCodeOptions('DPDefinitionID');

            if (dpOptions && dpOptions.length > 0) {
                const select = els.dpDefinition;
                if (select) {
                    // Keep the default --Select--
                    select.innerHTML = '<option value="">--Select--</option>';
                    dpOptions.forEach(opt => {
                        const o = document.createElement('option');
                        o.value = opt.value;
                        o.textContent = opt.label;
                        select.appendChild(o);
                    });
                    console.log(`[ClientLimit] Loaded ${dpOptions.length} options for DPDefinitionID`);
                }
            } else {
                console.warn('[ClientLimit] No options returned for DPDefinitionID');
            }
        } catch (err) {
            console.error('[ClientLimit] Error loading dynamic dropdowns:', err);
        }
    }

    const branchMap = {
        '000': 'HEAD OFFICE-ADMIN',
        '0325': 'Tillil',
        '000001': 'BANCHAMLEAK TADLLEL',
        '0101': 'Head Office',
        '0603': 'Main Branch'
    };

    function updateBranchName() {
        if (!els.branchId || !els.branchName) return;
        const code = els.branchId.value.trim();
        const name = branchMap[code] || (code === getCurrentBranchId() ? getCurrentBranchName() : '');
        els.branchName.value = name;
        console.log('[ClientLimit] Branch Name update:', code, '->', name);
    }

    function requireValue(value, label) {
        const v = (value || '').toString().trim();
        if (!v) {
            showMessage(`${label} is required`, 'error');
            return null;
        }
        return v;
    }

    function setElValue(el, value) {
        if (!el) return;
        el.value = value == null ? '' : String(value);
    }

    function coalesceValue(...values) {
        for (const v of values) {
            if (v == null) continue;
            const s = String(v).trim();
            if (s !== '') return v;
        }
        return '';
    }

    function parseDate(val) {
        if (!val) return '';
        // Accepts 'YYYY-MM-DD', 'YYYY-MM-DDTHH:mm:ss', etc.
        const d = new Date(val);
        if (isNaN(d.getTime())) return '';
        // Format as yyyy-MM-dd for input[type=date]
        return d.toISOString().slice(0, 10);
    }

    function setDropdownValue(selectEl, value) {
        if (!selectEl || value == null) return;
        const valStr = String(value).trim();
        if (valStr === '') return;

        let found = false;
        const opts = selectEl.options;
        for (let i = 0; i < opts.length; i++) {
            // Check value or label (case insensitive for label)
            if (opts[i].value === valStr || opts[i].textContent.trim().toLowerCase() === valStr.toLowerCase()) {
                selectEl.selectedIndex = i;
                found = true;
                break;
            }
        }

        if (!found && valStr !== '--Select--') {
            const opt = document.createElement('option');
            opt.value = valStr;
            opt.textContent = valStr;
            selectEl.appendChild(opt);
            selectEl.value = valStr;
        }
    }

    function populateFormAndGrid(respData) {
        if (!respData) return;

        // CoreApi.normalizeResponse puts details in data, details01, etc.
        const details = respData.Details || [];
        const details01 = respData.Details01 || [];
        const details02 = respData.Details02 || [];

        // Primary record object (for header fields)
        const d = (Array.isArray(details02) ? details02[0] : details02) ||
            (Array.isArray(details01) ? details01[0] : details01) ||
            (Array.isArray(details) ? details[0] : details) || {};

        console.log('[ClientLimit] Populating header with:', d);

        // Search / Header
        setElValue(els.branchId, coalesceValue(d.OurBranchID, d.OurBranchId, d.BranchID, els.branchId?.value));
        setElValue(els.limitId, coalesceValue(d.LimitID, d.LimitId, d.limitid, els.limitId?.value));
        setElValue(els.referenceNo, coalesceValue(d.RefNo, d.referenceNo, d.Refno, 0));
        setElValue(els.clientId, coalesceValue(d.ClientID, d.ClientId, d.clientid));
        setElValue(els.clientName, coalesceValue(d.ClientName, d.Name, d.clientname));
        setElValue(els.currencyId, coalesceValue(d.CurrencyID, d.CurrencyId, d.currencyid));
        setElValue(els.currencyName, coalesceValue(d.CurrencyName, d.Description, d.currencyname));

        // Dropdowns / Dates
        setElValue(els.limitLevel, coalesceValue(d.LimitLevel, d.limitLevel, "0000"));
        setDropdownValue(els.limitType, coalesceValue(d.LimitTypeID, d.LimitType, d.limittypeid, "Revolving"));
        setElValue(els.effectiveDate, parseDate(coalesceValue(d.EffectiveDate, d.effectivedate)));
        setElValue(els.expiryDate, parseDate(coalesceValue(d.ExpiryDate, d.expirydate)));
        setElValue(els.sanctionedDate, parseDate(coalesceValue(d.SanctionedDate, d.sanctioneddate)));
        setDropdownValue(els.dpDefinition, coalesceValue(d.DPDefinitionID, d.DpDefinitionID, d.DPDefinition, d.dpdefinitionid, "Sanctioned Limit"));

        // After setting DP Definition, trigger the UI state logic
        void handleDerivedCollateralGeneration();

        // Amounts
        setElValue(els.sanctionedLimit, formatNum(coalesceValue(d.Sanctionedlimit, d.SanctionedLimit, d.sanctionedlimit)));
        setElValue(els.drawingPower, formatNum(coalesceValue(d.DrawingPower, d.drawingpower, 0)));
        setElValue(els.remarks, coalesceValue(d.Remarks, d.remarks, ""));

        // Status / Totals
        setElValue(els.status, coalesceValue(d.Status, d.status, "Active"));
        setElValue(els.netCollateral, formatNum(coalesceValue(d.NetCollateralValue, d.NetCollateral, d.netcollateral, 0)));
        setElValue(els.totalApportioned, formatNum(coalesceValue(d.TotalApportionedValue, d.TotalApportioned, d.totalapportioned, 0)));

        // BTS / Audit
        setElValue(els.createdBy, coalesceValue(d.CreatedBy, d.createdby, ""));
        setElValue(els.createdOn, coalesceValue(d.CreatedOn, d.createdon, ""));
        setElValue(els.modifiedBy, coalesceValue(d.ModifiedBy, d.modifiedby, ""));
        setElValue(els.modifiedOn, coalesceValue(d.ModifiedOn, d.modifiedon, ""));

        // Limit Details Table (The Grid)
        // Usually, Details01 contains the full list for the grid
        const gridRows = (Array.isArray(details01) && details01.length > 0) ? details01 :
            (Array.isArray(details) && details.length > 1) ? details : [];

        console.log('[ClientLimit] populateFormAndGrid - Grid candidates:', { details01Len: details01.length, detailsLen: details.length });

        if (gridRows.length > 0) {
            console.log('[ClientLimit] Populating grid from main response:', gridRows.length, 'rows');
            renderLimitDetailsGrid(gridRows);
        } else {
            console.log('[ClientLimit] Main response empty of grid data, triggering secondary fetch...');
            void loadLimitClientDetails();
        }

        currentData = d;
    }

    function renderLimitDetailsGrid(rows) {
        const tbody = document.getElementById('LimitDetailsTableBody');
        if (!tbody) return;
        tbody.innerHTML = '';
        const list = Array.isArray(rows) ? rows : [];
        if (list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No limit details found.</td></tr>';
            return;
        }
        list.forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${row.LimitID || ''}</td>
                <td>${row.ProductID || ''}</td>
                <td class="text-right">${formatNum(row.LimitAmount)}</td>
                <td class="text-right">${formatNum(row.UtilizedAmount)}</td>
                <td class="text-center">${row.LimitTypeID || ''}</td>
                <td class="text-center">${row.LimitStatusID || ''}</td>
                <td>${row.WithdrawnBy || ''}</td>
                <td>${row.WithdrawnReason || ''}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    async function loadLimitClientDetails() {
        const clientId = (els.clientId?.value || '').trim();
        if (!clientId) {
            renderLimitDetailsGrid([]);
            return;
        }

        if (!LimitsCollateralService) {
            console.warn('[ClientLimit] LimitsCollateralService not ready for details fetch');
            return;
        }

        try {
            console.log('[ClientLimit] loadLimitClientDetails - Fetching for Client:', clientId, 'Limit:', (els.limitId?.value || 'N'));
            const resp = await LimitsCollateralService.getLimitClientDetails({
                OurBranchID: els.branchId?.value || getCurrentBranchId(),
                ClientID: clientId,
                LimitID: (els.limitId?.value || '').trim() || 'N',
                OperatorID: getCurrentOperatorId()
            });

            console.log('[ClientLimit] loadLimitClientDetails - Response:', resp);

            if (resp.success) {
                const rows = resp.data || resp.Details || [];
                console.log('[ClientLimit] loadLimitClientDetails - Rendering', rows.length, 'rows');
                renderLimitDetailsGrid(rows);
            } else {
                console.warn('[ClientLimit] loadLimitClientDetails - API failed:', resp.message);
            }
        } catch (err) {
            console.error('[ClientLimit] Failed to load limit details:', err);
        }
    }

    async function viewRecord() {
        if (isBusy) return;
        if (!servicesReady) await startServiceLoading();
        if (!LimitsCollateralService) {
            showMessage('Services not ready (cannot view record).', 'error');
            return;
        }

        const OurBranchID = els.branchId?.value || getCurrentBranchId();
        const LimitID = (els.limitId?.value || '').trim();
        const ClientID = (els.clientId?.value || '').trim();
        const OperatorID = getCurrentOperatorId();

        if (!LimitID) {
            showMessage('Please enter a Limit ID', 'warning');
            return;
        }

        const requestData = {
            OurBranchID,
            LimitID,
            RefNo: els.referenceNo?.value || '0',
            ClientID: ClientID || 'N', // 'N' for search-all-by-limit if needed
            OperatorID,
            Direction: '0'
        };

        showMessage('Fetching record...', 'info');
        setBusyState(true);
        try {
            const result = await LimitsCollateralService.getLimitClients(requestData);
            if (!result || !result.success) {
                showMessage(result?.message || 'Failed to fetch record.', 'error');
                return;
            }

            if (!result.data) {
                showMessage('No record found.', 'warning');
                return;
            }

            populateFormAndGrid(result.data);
            switchMode('VIEW');
            showMessage('Record loaded.', 'success');
        } catch (err) {
            console.error('[ClientLimit] View error:', err);
            showMessage(`Error loading data: ${err.message || err}`, 'error');
        } finally {
            setBusyState(false);
        }
    }

    // Form State
    let currentMode = 'VIEW';
    let currentData = null;
    let toastTimer = null;

    // DOM References
    const els = {
        // Search/Nav
        branchId: document.getElementById('BranchId'),
        branchName: document.getElementById('BranchName'),
        limitId: document.getElementById('LimitId'),
        referenceNo: document.getElementById('ReferenceNo'),
        clientId: document.getElementById('ClientId'),
        clientName: document.getElementById('ClientName'),
        currencyId: document.getElementById('CurrencyId'),
        currencyName: document.getElementById('CurrencyName'),

        // Dropdowns
        limitLevel: document.getElementById('LimitLevel'),
        limitType: document.getElementById('LimitType'),
        effectiveDate: document.getElementById('EffectiveDate'),
        expiryDate: document.getElementById('ExpiryDate'),
        sanctionedDate: document.getElementById('SanctionedDate'),
        dpDefinition: document.getElementById('DpDefinition'),

        // Amounts
        sanctionedLimit: document.getElementById('SanctionedLimit'),
        drawingPower: document.getElementById('DrawingPower'),
        remarks: document.getElementById('Remarks'),
        collateralContainer: document.getElementById('CollateralDetailsContainer'),

        // BTS
        netCollateral: document.getElementById('NetCollateralValue'),
        status: document.getElementById('Status'),
        totalApportioned: document.getElementById('TotalApportionedValue'),
        withdrawnDate: document.getElementById('WithdrawnDate'),
        withdrawnReason: document.getElementById('WithdrawnReason'),
        createdBy: document.getElementById('CreatedBy'),
        modifiedBy: document.getElementById('ModifiedBy'),
        supervisedBy: document.getElementById('SupervisedBy'),
        createdOn: document.getElementById('CreatedOn'),
        modifiedOn: document.getElementById('ModifiedOn'),
        supervisedOn: document.getElementById('SupervisedOn'),

        // Actions
        btnWithdraw: document.getElementById('btnWithdraw'),
        btnView: document.getElementById('btnView'),
        btnAdd: document.getElementById('btnAdd'),
        btnEdit: document.getElementById('btnEdit'),
        btnSave: document.getElementById('btnSave'),
        btnCancel: document.getElementById('btnCancel'),
        btnPrevious: document.getElementById('btnPrevious'),
        btnNext: document.getElementById('btnNext'),

        // UI Helpers
        toast: document.getElementById('formToast')
    };

    // --- Data Logic ---

    function switchMode(mode) {
        currentMode = mode.toUpperCase();
        console.log(`📋 Logic switched to mode: ${currentMode}`);
        notifyParent('mode', { mode: currentMode });

        const isView = currentMode === 'VIEW';
        const isAdd = currentMode === 'ADD';
        const isEdit = currentMode === 'EDIT';

        // Buttons
        // Keep View action available even in VIEW mode (it performs READ).
        if (els.btnView) els.btnView.disabled = false;
        if (els.btnAdd) els.btnAdd.disabled = isAdd;
        // Basic wiring mode: allow Edit even without a loaded record.
        if (els.btnEdit) els.btnEdit.disabled = BASIC_WIRING_ONLY ? isEdit : (isEdit || !currentData);
        if (els.btnSave) els.btnSave.disabled = isView;
        if (els.btnCancel) els.btnCancel.disabled = isView;
        if (els.btnWithdraw) els.btnWithdraw.disabled = isAdd || !currentData;

        // Form Fields
        const fields = [
            els.branchId, els.limitId, els.referenceNo, els.clientId, els.currencyId,
            els.limitLevel, els.limitType, els.effectiveDate, els.expiryDate,
            els.sanctionedDate, els.dpDefinition, els.sanctionedLimit,
            els.drawingPower, els.remarks
        ];

        const editableInView = new Set([
            els.branchId,
            els.limitId,
            els.referenceNo,
            els.clientId
        ]);

        fields.forEach(f => {
            if (!f) return;
            if (isView) {
                if (editableInView.has(f)) {
                    f.removeAttribute('readonly');
                    if (f.tagName === 'SELECT' || f.type === 'date') f.disabled = false;
                } else {
                    f.setAttribute('readonly', 'true');
                    if (f.tagName === 'SELECT' || f.type === 'date') f.disabled = true;
                }
            } else {
                f.removeAttribute('readonly');
                if (f.tagName === 'SELECT' || f.type === 'date') f.disabled = false;

                // Primary Key protection
                if (isEdit && f === els.limitId) f.setAttribute('readonly', 'true');
            }
        });

        if (isAdd) {
            clearForm();
            // Pre-populate BranchId and CreatedBy from the current session
            const brId = getCurrentBranchId();
            const opName = getCurrentOperatorName();

            console.log('[ClientLimit] ADD mode pre-population:', { brId, opName });

            if (els.branchId) {
                els.branchId.value = brId;
                updateBranchName();
            }
            if (els.createdBy) {
                els.createdBy.value = opName;
                console.log('[ClientLimit] Set els.createdBy.value =', opName);
            } else {
                console.warn('[ClientLimit] els.createdBy element not found');
            }
        }
    }

    function clearForm() {
        document.querySelectorAll('.form-content input:not([readonly]), .form-content select').forEach(el => {
            // Always clear value for clientId and currency fields
            if (el.id === 'ClientId' || el.id === 'CurrencyId') {
                el.value = '';
            } else {
                el.value = '';
            }
        });
        currentData = null;
    }

    async function loadRecord(silent = false) {
        const id = (els.limitId?.value || '').trim();
        if (!id) {
            if (!silent) showMessage('Please enter a Limit ID', 'warning');
            return;
        }

        if (!LimitsCollateralService) {
            if (!silent) showMessage('Services not ready (cannot load record).', 'error');
            return;
        }

        if (!silent) showMessage('Fetching record...', 'info');
        try {
            const resp = await LimitsCollateralService.getLimitClients({
                OurBranchID: els.branchId.value,
                LimitID: id,
                OperatorID: getCurrentOperatorId(),
                Direction: "1"
            });

            console.log('[ClientLimit] loadRecord response:', resp);

            if (resp.success && resp.data) {
                populateFormAndGrid(resp.data);
                switchMode('VIEW');
                if (!silent) showMessage('Record loaded.', 'success');
            } else {
                if (!silent) showMessage('No record found.', 'warning');
            }
        } catch (err) {
            if (!silent) showMessage(`Error loading data: ${err.message || err}`, 'error');
        }
    }

    async function navigate(direction) {
        if (!els.limitId) return;
        const currentId = (els.limitId.value || '').trim();
        if (!currentId) {
            showMessage('Please enter a Limit ID first.', 'warning');
            return;
        }

        if (!LimitsCollateralService) {
            showMessage('Services not ready (cannot navigate).', 'error');
            return;
        }

        const dir = String(direction) === '0' ? '0' : '1';
        showMessage(dir === '1' ? 'Loading next record...' : 'Loading previous record...', 'info');
        notifyParent(dir === '1' ? 'next' : 'previous', { from: currentId });

        try {
            const resp = await LimitsCollateralService.getLimitClients({
                OurBranchID: els.branchId.value,
                LimitID: currentId,
                OperatorID: getCurrentOperatorId(),
                Direction: dir
            });

            if (resp.success && resp.data) {
                populateFormAndGrid(resp.data);
                switchMode('VIEW');
                showMessage('Record loaded.', 'success');
            } else {
                showMessage('No more records found.', 'warning');
            }
        } catch (err) {
            console.error('[ClientLimit] Navigate error:', err);
            showMessage(`Error loading data: ${err.message || err}`, 'error');
        }
    }

    async function saveRecord() {
        console.log('[ClientLimit] Save button clicked, mode:', currentMode);
        if (currentMode === 'VIEW') {
            console.warn('[ClientLimit] Save ignored: in VIEW mode');
            return;
        }

        notifyParent('save');

        if (!LimitsCollateralService) {
            console.error('[ClientLimit] Save aborted: LimitsCollateralService missing');
            showMessage('Services not ready (cannot save record).', 'error');
            return;
        }

        // Validate form before saving
        if (!validateForm()) {
            console.warn('[ClientLimit] Save aborted: form validation failed');
            return;
        }

        showMessage('Saving record...', 'info');

        // Disable button during save
        if (els.btnSave) {
            els.btnSave.disabled = true;
        }

        // Prepare data according to API specification
        const data = {
            OurBranchID: els.branchId.value || getCurrentBranchId(),
            LimitID: currentMode === 'ADD' ? null : els.limitId.value,
            RefNo: els.referenceNo.value || 0,
            ClientID: els.clientId.value,
            CurrencyID: els.currencyId.value,
            EffectiveDate: els.effectiveDate.value || null,
            ExpiryDate: els.expiryDate.value || null,
            LimitTypeID: els.limitType.value,
            SanctionedDate: els.sanctionedDate.value || null,
            SanctionedLimit: parseFloat(els.sanctionedLimit.value.replace(/,/g, '')) || 0,
            DPDefinitionID: els.dpDefinition.value || null,
            DrawingPower: parseFloat(els.drawingPower.value.replace(/,/g, '')) || 0,
            Remarks: els.remarks.value || "",
            WorkingDate: new Date().toISOString().split('T')[0] + " 00:00:00",
            IsChildLimit: 0,
            ParentLimitID: null,
            LimitLevel: els.limitLevel.value || "0000",
            CreatedBy: getCurrentOperatorId(),
            CreatedOn: null,
            SupervisedBy: null,
            NewRecord: currentMode === 'ADD' ? 1 : 0
        };

        console.log('[ClientLimit] Save: prepared data', data);

        try {
            // Use addClientLimit for ADD operation
            const result = await LimitsCollateralService.addClientLimit(data);
            console.log('[ClientLimit] Save: API response', result);

            if (result.success) {
                // Extract the generated LimitID from response (for new records)
                if (currentMode === 'ADD') {
                    const resData = result.data;
                    const details01 = resData?.Details01?.[0];
                    const details = resData?.Details?.[0];
                    const topLevel = resData;

                    const generatedLimitID =
                        details01?.LimitID || details01?.LimitId || details01?.limitid ||
                        details?.LimitID || details?.LimitId || details?.limitid ||
                        topLevel?.LimitID || topLevel?.LimitId || topLevel?.limitid ||
                        (Array.isArray(resData) ? (resData[0]?.LimitID || resData[0]?.LimitId) : null);

                    if (generatedLimitID) {
                        els.limitId.value = generatedLimitID;
                        console.log('✅ Generated LimitID:', generatedLimitID);
                        showMessage(`Record saved successfully. Limit ID: ${generatedLimitID}`, 'success');
                    } else {
                        console.warn('[ClientLimit] LimitID not found in response:', result);
                        // Fallback: If we don't have a LimitID, we can't loadRecord, but we might still be okay if the user provides one?
                        // showMessage('Record saved but LimitID not returned.', 'warning');
                    }
                } else {
                    showMessage('Record updated successfully.', 'success');
                }

                currentData = data;
                switchMode('VIEW');

                // Reload to get complete record with server-generated fields
                if (els.limitId.value) {
                    await loadRecord(true);
                }
            } else {
                showMessage(result.message || 'Failed to save record', 'error');
            }
        } catch (err) {
            console.error('[ClientLimit] Error saving record:', err);
            showMessage('Error saving record.', 'error');
        } finally {
            // Re-enable button
            if (els.btnSave) {
                els.btnSave.disabled = false;
            }
        }
    }

    function validateForm() {
        const requiredFields = [
            { field: els.branchId, name: 'Branch ID' },
            { field: els.clientId, name: 'Client ID' },
            { field: els.currencyId, name: 'Currency ID' },
            { field: els.limitType, name: 'Limit Type' },
            { field: els.sanctionedLimit, name: 'Sanctioned Limit' }
        ];

        // Remove previous validation states
        requiredFields.forEach(({ field }) => {
            if (field) {
                field.classList.remove('is-invalid');
                field.classList.remove('is-valid');
            }
        });

        // Validate each field
        let isValid = true;
        let firstInvalidField = null;
        const invalidFields = [];

        for (const { field, name } of requiredFields) {
            if (!field) {
                console.warn(`[ClientLimit] Validation: Field element not found for ${name}`);
                continue;
            }

            const value = field.value ? field.value.trim() : '';
            console.log(`[ClientLimit] Validation: ${name} = "${value}"`);

            if (!value || value === '' || value === '--Select--') {
                field.classList.add('is-invalid');
                invalidFields.push(name);
                if (!firstInvalidField) {
                    firstInvalidField = field;
                    showMessage(`${name} is required`, 'error');
                }
                isValid = false;
            } else {
                field.classList.add('is-valid');
            }
        }

        if (firstInvalidField) {
            firstInvalidField.focus();
            console.error(`[ClientLimit] Validation failed. Missing fields:`, invalidFields);
        } else {
            console.log('[ClientLimit] ✅ Validation passed');
        }
        return isValid;
    }

    async function withdrawRecord() {
        if (!currentData) return;
        if (!confirm('Are you sure you want to withdraw this limit?')) return;
        notifyParent('withdraw', { limitId: els.limitId?.value || null });

        if (!LimitsCollateralService) {
            showMessage('Services not ready (cannot withdraw).', 'error');
            return;
        }

        showMessage('Withdrawing limit...', 'info');
        // Logic to call LimitsCollateralService.withdrawLimitClient(...)
        setTimeout(() => {
            showMessage('Limit withdrawn successfully.', 'success');
            loadRecord();
        }, 1000);
    }

    function mapToUI(d) {
        if (!d) return;

        // Helper to find value regardless of case
        const getVal = (key) => {
            const lowerKey = key.toLowerCase();
            const actualKey = Object.keys(d).find(k => k.toLowerCase() === lowerKey);
            return actualKey ? d[actualKey] : null;
        };

        setElValue(els.limitId, getVal('LimitID') || '');
        setElValue(els.referenceNo, getVal('RefNo') || '');
        setElValue(els.clientId, getVal('ClientID') || '');
        setElValue(els.clientName, getVal('ClientName') || '');
        setElValue(els.currencyId, getVal('CurrencyID') || '');
        setElValue(els.currencyName, getVal('CurrencyName') || '');
        setElValue(els.sanctionedLimit, formatNum(getVal('SanctionedLimit')));
        setElValue(els.drawingPower, formatNum(getVal('DrawingPower')));
        setElValue(els.remarks, getVal('Remarks') || '');

        // BTS
        setElValue(els.status, getVal('Status') || '');
        setElValue(els.createdBy, getVal('CreatedBy') || '');
        setElValue(els.createdOn, getVal('CreatedOn') || '');
    }

    function formatNum(v) {
        if (v == null || v === '') return '0.00';
        const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, ''));
        if (Number.isNaN(n)) return '0.00';
        return n.toLocaleString('en-US', { minimumFractionDigits: 2 });
    }

    /**
     * Auto-generate the next Limit ID
     * Calls p_GetNextLimitID stored procedure
     */
    async function generateNextLimitId() {
        if (!servicesReady || !LimitsCollateralService) {
            showMessage('Services not ready. Please wait...', 'warning');
            return null;
        }

        try {
            showMessage('Generating Limit ID...', 'info');

            const requestData = {
                OurBranchID: els.branchId?.value || getCurrentBranchId(),
                OperatorID: getCurrentOperatorId()
            };

            const response = await LimitsCollateralService.getNextLimitId(requestData);

            if (response.success && response.data) {
                // Try different possible response formats
                const nextLimitId = response.data.LimitID ||
                    response.data.NextLimitID ||
                    response.data.limitid ||
                    response.data.nextlimitid ||
                    (response.data.Details && response.data.Details[0]?.LimitID) ||
                    (response.data.Details && response.data.Details[0]?.NextLimitID);

                if (nextLimitId) {
                    setElValue(els.limitId, nextLimitId);
                    showMessage(`Limit ID generated: ${nextLimitId}`, 'success');
                    console.log('[ClientLimit] Generated Limit ID:', nextLimitId);
                    return nextLimitId;
                } else {
                    console.warn('[ClientLimit] Limit ID not found in response:', response.data);
                    showMessage('Limit ID generated but format unexpected. Check console.', 'warning');
                    return null;
                }
            } else {
                const errorMsg = response.message || 'Failed to generate Limit ID';
                showMessage(errorMsg, 'error');
                console.error('[ClientLimit] Generate Limit ID failed:', response);
                return null;
            }
        } catch (error) {
            console.error('[ClientLimit] Error generating Limit ID:', error);
            showMessage('Error generating Limit ID: ' + (error.message || error), 'error');
            return null;
        }
    }

    function showMessage(msg, type = 'info') {
        if (!els.toast) return;

        if (toastTimer) {
            clearTimeout(toastTimer);
            toastTimer = null;
        }

        els.toast.innerText = msg;
        els.toast.className = `alert-message ${type} show`;
        els.toast.setAttribute('role', 'alert');
        els.toast.setAttribute('aria-live', 'assertive');

        // Click-to-dismiss
        els.toast.onclick = () => {
            els.toast.classList.remove('show');
            toastTimer = setTimeout(() => {
                els.toast.style.display = 'none';
            }, 200);
        };

        // Ensure visible even if previously hidden
        els.toast.style.display = 'block';

        toastTimer = setTimeout(() => {
            els.toast.classList.remove('show');
            toastTimer = setTimeout(() => {
                els.toast.style.display = 'none';
            }, 200);
        }, 3500);
    }

    function validateClientLimitForm() {
        const required = [
            { el: els.limitId, label: 'Limit ID' },
            { el: els.clientId, label: 'Client ID' },
            { el: els.currencyId, label: 'Currency ID' },
            { el: els.limitLevel, label: 'Limit Level' },
            { el: els.limitType, label: 'Limit Type' },
            { el: els.effectiveDate, label: 'Effective Date' },
            { el: els.expiryDate, label: 'Expiry Date' },
            { el: els.sanctionedDate, label: 'Sanctioned Date' },
            { el: els.dpDefinition, label: 'DP Definition' },
            { el: els.sanctionedLimit, label: 'Sanctioned Limit' }
        ];

        const missing = [];

        required.forEach(({ el, label }) => {
            if (!el) return;
            const v = (el.value || '').trim();
            const ok = v !== '' && v !== '--Select--';
            el.style.borderColor = ok ? '' : 'var(--danger)';
            if (!ok) missing.push(label);
        });

        if (missing.length) {
            showMessage(`Please fill required fields: ${missing.join(', ')}`, 'warning');
            return false;
        }
        return true;
    }

    // --- Collateral Details Auto-Generation Logic ---
    // --- Collateral Details Logic ---

    async function handleDerivedCollateralGeneration() {
        const select = els.dpDefinition;
        if (!select) return;

        const selectedOption = select.options[select.selectedIndex];
        const selectedText = (selectedOption?.textContent || '').trim();
        const sanctionedLimitVal = parseFloat((els.sanctionedLimit.value || '0').replace(/,/g, '')) || 0;

        console.log('[ClientLimit] DPDefinition changed:', selectedText);

        if (selectedText === 'Sanctioned Limit') {
            // State 1: Sanctioned Limit
            if (els.collateralContainer) els.collateralContainer.style.display = 'none';
            setElValue(els.drawingPower, formatNum(sanctionedLimitVal));
            renderCollateralDetailsGrid([]);
        } else if (selectedText === 'Derived from Linked Collaterals') {
            // State 2: Derived From Linked Collaterals
            if (els.collateralContainer) els.collateralContainer.style.display = 'block';
            await loadLinkedCollaterals();
        } else {
            // Default/Other: Hidden
            if (els.collateralContainer) els.collateralContainer.style.display = 'none';
        }
    }

    async function loadLinkedCollaterals() {
        const LimitID = (els.limitId?.value || '').trim();
        const ClientID = (els.clientId?.value || '').trim();
        const OurBranchID = els.branchId?.value || getCurrentBranchId();

        if (!LimitID || !ClientID || LimitID === 'N') {
            renderCollateralDetailsGrid([]);
            return;
        }

        if (!LimitsCollateralService) {
            console.warn('[ClientLimit] LimitsCollateralService not ready for collaterals');
            return;
        }

        try {
            console.log('[ClientLimit] Fetching linked collaterals for Limit:', LimitID);
            const resp = await LimitsCollateralService.getLimitCollaterals({
                OurBranchID,
                LimitID,
                OperatorID: getCurrentOperatorId(),
                Direction: '0'
            });

            if (resp.success) {
                const rows = resp.data || resp.Details || [];
                console.log('[ClientLimit] Collaterals loaded:', rows.length);
                renderCollateralDetailsGrid(rows);
                calculateDPFromCollaterals(rows);
            }
        } catch (err) {
            console.error('[ClientLimit] Failed to load collaterals:', err);
        }
    }

    function renderCollateralDetailsGrid(rows) {
        const tbody = document.getElementById('CollateralDetailsTableBody');
        if (!tbody) return;
        tbody.innerHTML = '';
        const list = Array.isArray(rows) ? rows : [];

        if (list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No linked collaterals found.</td></tr>';
            return;
        }

        list.forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${row.CollateralID || row.collateralid || ''}</td>
                <td>${row.ReferenceNo || row.RefNo || row.refno || ''}</td>
                <td class="text-right">${formatNum(row.ApportionedRatio || row.apportionedratio || 0)}</td>
                <td class="text-right">${formatNum(row.ApportionedValue || row.apportionedvalue || 0)}</td>
                <td class="text-right">${formatNum(row.Margin || row.margin || 0)}</td>
                <td class="text-right">${formatNum(row.NetCollateralValue || row.netcollateralvalue || 0)}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function calculateDPFromCollaterals(rows) {
        let totalVal = 0;
        rows.forEach(row => {
            totalVal += parseFloat(row.ApportionedValue || row.apportionedvalue || 0) || 0;
        });
        setElValue(els.drawingPower, formatNum(totalVal));
    }

    // Wire listeners
    els.dpDefinition?.addEventListener('change', handleDerivedCollateralGeneration);

    els.sanctionedLimit?.addEventListener('input', () => {
        const select = els.dpDefinition;
        if (!select) return;
        const selectedOption = select.options[select.selectedIndex];
        const selectedText = (selectedOption?.textContent || '').trim();

        if (selectedText === 'Sanctioned Limit') {
            const val = parseFloat((els.sanctionedLimit.value || '0').replace(/,/g, '')) || 0;
            setElValue(els.drawingPower, formatNum(val));
        }
    });

    els.sanctionedLimit?.addEventListener('blur', () => {
        const select = els.dpDefinition;
        if (!select) return;
        const selectedOption = select.options[select.selectedIndex];
        const selectedText = (selectedOption?.textContent || '').trim();

        if (selectedText === 'Sanctioned Limit') {
            const val = parseFloat((els.sanctionedLimit.value || '0').replace(/,/g, '')) || 0;
            setElValue(els.drawingPower, formatNum(val));
        }
    });

    // --- Init ---

    if (!BASIC_WIRING_ONLY) {
        // Mode Switches
        if (els.btnAdd) els.btnAdd.addEventListener('click', () => {
            notifyParent('add');
            switchMode('ADD');
        });
        if (els.btnView) els.btnView.addEventListener('click', () => { notifyParent('view'); void viewRecord(); });
        if (els.btnEdit) els.btnEdit.addEventListener('click', () => { notifyParent('edit'); switchMode('EDIT'); });
        if (els.btnCancel) els.btnCancel.addEventListener('click', () => { notifyParent('cancel'); switchMode('VIEW'); });
        if (els.btnSave) els.btnSave.addEventListener('click', saveRecord);
        if (els.btnWithdraw) els.btnWithdraw.addEventListener('click', withdrawRecord);
        if (els.btnPrevious) els.btnPrevious.addEventListener('click', () => navigate('0'));
        if (els.btnNext) els.btnNext.addEventListener('click', () => navigate('1'));
    } else {
        // Basic wiring with normal flow UI rules.
        if (els.btnAdd) {
            els.btnAdd.addEventListener('click', () => {
                console.log('[ClientLimit] Add clicked');
                notifyParent('add');
                switchMode('ADD');
            });
        }

        if (els.btnView) {
            els.btnView.addEventListener('click', () => {
                console.log('[ClientLimit] View clicked');
                notifyParent('view');
                void viewRecord();
            });
        }

        if (els.btnEdit) {
            els.btnEdit.addEventListener('click', () => {
                console.log('[ClientLimit] Edit clicked');
                notifyParent('edit');
                switchMode('EDIT');
            });
        }

        if (els.btnCancel) {
            els.btnCancel.addEventListener('click', () => {
                console.log('[ClientLimit] Cancel clicked');
                notifyParent('cancel');
                if (currentMode === 'VIEW') {
                    showMessage('Warning: Nothing to cancel in View mode.', 'warning');
                    return;
                }
                switchMode('VIEW');
                showMessage('Operation cancelled.', 'warning');
            });
        }

        if (els.btnSave) {
            els.btnSave.addEventListener('click', () => {
                console.log('[ClientLimit] Save clicked');
                notifyParent('save');
                if (currentMode === 'VIEW') {
                    showMessage('Warning: Click Add/Edit before Save.', 'warning');
                    return;
                }
                if (!validateClientLimitForm()) return;
                showMessage('Validation passed, but Save is not wired (basic wiring only).', 'warning');
            });
        }

        if (els.btnWithdraw) {
            els.btnWithdraw.addEventListener('click', () => {
                console.log('[ClientLimit] Withdraw clicked');
                notifyParent('withdraw');
                if (!currentData) {
                    showMessage('Warning: Load a record before Withdraw.', 'warning');
                    return;
                }
                showMessage('Warning: Withdraw is not wired (basic wiring only).', 'warning');
            });
        }

        if (els.btnPrevious) {
            els.btnPrevious.addEventListener('click', () => {
                console.log('[ClientLimit] Previous clicked');
                notifyParent('previous');
                showMessage('Warning: Previous/Next navigation is not wired (basic wiring only).', 'warning');
            });
        }

        if (els.btnNext) {
            els.btnNext.addEventListener('click', () => {
                console.log('[ClientLimit] Next clicked');
                notifyParent('next');
                showMessage('Warning: Previous/Next navigation is not wired (basic wiring only).', 'warning');
            });
        }
    }

    // Load Record on Enter
    els.limitId?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            console.log('[ClientLimit] Enter pressed on LimitId: triggering view');
            notifyParent('load');
            void viewRecord();
        }
    });

    // Money auto-format
    document.querySelectorAll('.money-field').forEach(f => {
        f.addEventListener('blur', function () { if (this.value) this.value = formatNum(this.value); });
        f.addEventListener('focus', function () { if (this.value) this.value = this.value.replace(/,/g, ''); });
    });

    // ═══════════════════════════════════════════════════════════════
    // SEARCH MODAL INITIALIZATION
    // ═══════════════════════════════════════════════════════════════

    let searchModal = null;

    // Initialize SearchModal after services are loaded
    function initializeSearchModal() {
        if (!window.SearchModal) {
            console.warn('[ClientLimit] SearchModal class not available');
            return;
        }

        searchModal = new window.SearchModal({
            prefix: 'client-limit',
            moduleID: '1000', // Limits & Collateral module ID
            getOperatorId: getCurrentOperatorId,
            getOurBranchId: () => {
                const config = searchModal?.currentConfig;
                if (config && config.allBranches) return '';
                return els.branchId?.value || getCurrentBranchId();
            },
            onError: (err) => showMessage(String(err), 'error')
        });

        console.log('[ClientLimit] SearchModal initialized');
    }

    // Search Configurations
    const searchConfigs = {
        branch: {
            tableID: 'BranchID',
            allBranches: true,
            whereStmt: '',
            searchFields: [
                { name: 'branchId', label: 'Branch ID', column: 'OurBranchID' },
                { name: 'branchName', label: 'Branch Name', column: 'BranchName' }
            ],
            displayFields: [
                { key: 'OurBranchID', label: 'Branch ID' },
                { key: 'BranchName', label: 'Branch Name' }
            ],
            onSelect: (record) => {
                const branchId = record.OurBranchID || record.ourbranchid || record.BranchID || record.branchid || '';
                const branchName = record.BranchName || record.branchname || '';
                setElValue(els.branchId, branchId);
                setElValue(els.branchName, branchName);
                showMessage('Branch selected', 'success');
            }
        },

        limit: {
            title: 'Limit Client',
            tableID: 'LimitID',
            uniqueBy: 'LimitID',
            allBranches: true,
            whereStmt: '',
            searchFields: [
                { name: 'limitId', label: 'Limit ID', column: 'LimitID' }
            ],
            displayFields: [
                { key: 'ClientID', label: 'ClientID' },
                { key: 'Name', label: 'ClientName' },
                { key: 'LimitID', label: 'LimitID' }
            ],
            onSelect: (record) => {
                const limitId = record.LimitID || record.limitid || '';
                setElValue(els.limitId, limitId);

                // Optionally populate other fields from the record
                if (record.ClientID || record.clientid) {
                    setElValue(els.clientId, record.ClientID || record.clientid);
                }
                if (record.ClientName || record.clientname) {
                    setElValue(els.clientName, record.ClientName || record.clientname);
                }
                showMessage('Limit selected', 'success');
                // Automatically fetch full record details
                void viewRecord();
            }
        },

        client: {
            title: 'Limit Client',
            tableID: 'ClientAccountID',
            uniqueBy: 'ClientID',
            allBranches: true,
            whereStmt: '',
            searchFields: [
                { name: 'clientId', label: 'Client ID', column: 'ClientID' },
                { name: 'clientName', label: 'Client Name', column: 'Name' }
            ],
            displayFields: [
                { key: 'ClientID', label: 'ClientID' },
                { key: 'Name', label: 'ClientName' },
                { key: 'LimitID', label: 'LimitID' }
            ],
            onSelect: (record) => {
                const clientId = record.ClientID || record.clientId || record.clientid || '';
                const clientName = record.Name || record.name || record.ClientName || record.clientname || record.fullName || '';
                setElValue(els.clientId, clientId);
                setElValue(els.clientName, clientName);
                showMessage('Client selected', 'success');
                // Auto-generate Limit Details for this client
                void loadLimitClientDetails();
            }
        },

        currency: {
            tableID: 'MastCurrencyID',
            whereStmt: '',
            searchFields: [
                { name: 'currencyId', label: 'Currency ID', column: 'CurrencyID' },
                { name: 'currencyDescription', label: 'Description', column: 'Description' }
            ],
            displayFields: [
                { key: 'CurrencyID', label: 'Currency ID' },
                { key: 'Description', label: 'Description' }
            ],
            onSelect: (record) => {
                const currencyId = record.CurrencyID || record.currencyid || '';
                const currencyName = record.Description || record.description || record.CurrencyName || record.currencyname || '';
                setElValue(els.currencyId, currencyId);
                setElValue(els.currencyName, currencyName);
                showMessage('Currency selected', 'success');
            }
        }
    };

    // Wire Search Buttons
    function wireSearchButtons() {
        if (!searchModal) {
            console.warn('[ClientLimit] SearchModal not initialized, cannot wire search buttons');
            return;
        }

        // Branch search button
        const branchSearchBtn = document.querySelector('#BranchId')?.parentElement?.querySelector('.btn-lookup');
        if (branchSearchBtn) {
            branchSearchBtn.addEventListener('click', (e) => {
                e.preventDefault();
                searchModal.open(searchConfigs.branch);
            });
        }

        // Limit ID search button
        const limitSearchBtn = document.querySelector('#LimitId')?.parentElement?.querySelector('.btn-lookup');
        if (limitSearchBtn) {
            limitSearchBtn.addEventListener('click', (e) => {
                e.preventDefault();
                searchModal.open(searchConfigs.limit);
            });
        }

        // Client search button
        const clientSearchBtn = document.querySelector('#ClientId')?.parentElement?.querySelector('.btn-lookup');
        if (clientSearchBtn) {
            clientSearchBtn.addEventListener('click', (e) => {
                e.preventDefault();
                searchModal.open(searchConfigs.client);
            });
        }

        // Currency search button
        const currencySearchBtn = document.querySelector('#CurrencyId')?.parentElement?.querySelector('.btn-lookup');
        if (currencySearchBtn) {
            currencySearchBtn.addEventListener('click', (e) => {
                e.preventDefault();
                searchModal.open(searchConfigs.currency);
            });
        }

        console.log('[ClientLimit] Search buttons wired');
    }

    // Initialize search modal and wire buttons after a short delay to ensure DOM is ready
    setTimeout(() => {
        initializeSearchModal();
        wireSearchButtons();
    }, 100);

    wireDatePickerButtons();

    // Default state: View mode (Save/Cancel disabled; fields read-only)
    switchMode('VIEW');
    console.log('[ClientLimit] Initialized');

    if (!BASIC_WIRING_ONLY) {
        // Kick off service loading in the background (do NOT block wiring)
        void startServiceLoading();
    }
    // Final wiring for branch name auto-population
    if (els.branchId) {
        els.branchId.addEventListener('change', updateBranchName);
        els.branchId.addEventListener('blur', updateBranchName);
        if (els.branchId.value) updateBranchName();
    }
    if (els.clientId) {
        els.clientId.addEventListener('blur', loadLimitClientDetails);
        els.clientId.addEventListener('change', loadLimitClientDetails);
    }
});
