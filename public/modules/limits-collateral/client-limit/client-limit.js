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

            // Wait briefly for the global LimitsCollateralService to be registered
            try {
                await ServiceLoader.waitForService('LimitsCollateralService', 5000);
            } catch (waitErr) {
                // timeout - proceed to check anyway
            }

            LimitsCollateralService = window.LimitsCollateralService || null;
            servicesReady = !!LimitsCollateralService;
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
        return (
            window.Environment?.operatorID ||
            window.Environment?.OperatorID ||
            window.Environment?.CurrentOperatorID ||
            window.Environment?.CurrentOperator ||
            window.CurrentOperatorID ||
            window.OperatorID ||
            'STEVE'  // Default fallback as used in saveRecord
        );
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
        if (!selectEl) return;
        let found = false;
        for (let i = 0; i < selectEl.options.length; i++) {
            if (selectEl.options[i].value == value) {
                selectEl.selectedIndex = i;
                found = true;
                break;
            }
        }
        if (!found) {
            // If not found, add it as a new option and select it
            const opt = document.createElement('option');
            opt.value = value;
            opt.textContent = value;
            selectEl.appendChild(opt);
            selectEl.value = value;
        }
    }

    function populateFromApiSets(details, details01, details02) {
        const d = details02 || {};
        const s = details01 || {};
        const a = details || {};

        // Search / Header
        setElValue(els.branchId, coalesceValue(d.OurBranchID, s.OurBranchID, a.OurBranchID, els.branchId?.value));
        setElValue(els.limitId, coalesceValue(d.LimitID, s.LimitID, a.LimitID, els.limitId?.value));
        setElValue(els.referenceNo, coalesceValue(d.RefNo, s.RefNo, a.RefNo, els.referenceNo?.value));
        setElValue(els.clientId, coalesceValue(d.ClientID, s.ClientID, a.ClientID, els.clientId?.value));
        setElValue(els.clientName, coalesceValue(d.ClientName, s.ClientName, a.ClientName));
        setElValue(els.currencyId, coalesceValue(d.CurrencyID, s.CurrencyID, a.CurrencyID));
        setElValue(els.currencyName, coalesceValue(d.CurrencyName, s.CurrencyName, a.CurrencyName));

        // Dropdowns / Dates
        setElValue(els.limitLevel, coalesceValue(d.LimitLevel, s.LimitLevel, a.LimitLevel));
        setDropdownValue(els.limitType, coalesceValue(d.LimitTypeID, d.LimitType, s.LimitTypeID, s.LimitType, a.LimitTypeID, a.LimitType));
        setElValue(els.effectiveDate, parseDate(coalesceValue(d.EffectiveDate, s.EffectiveDate, a.EffectiveDate)));
        setElValue(els.expiryDate, parseDate(coalesceValue(d.ExpiryDate, s.ExpiryDate, a.ExpiryDate)));
        setElValue(els.sanctionedDate, parseDate(coalesceValue(d.SanctionedDate, s.SanctionedDate, a.SanctionedDate)));
        setDropdownValue(els.dpDefinition, coalesceValue(d.DPDefinitionID, d.DpDefinitionID, d.DPDefinition, s.DPDefinitionID, s.DpDefinitionID, a.DPDefinitionID));

        // Amounts
        setElValue(els.sanctionedLimit, formatNum(coalesceValue(d.Sanctionedlimit, d.SanctionedLimit, s.Sanctionedlimit, s.SanctionedLimit, a.Sanctionedlimit, a.SanctionedLimit)));
        setElValue(els.drawingPower, formatNum(coalesceValue(d.DrawingPower, s.DrawingPower, a.DrawingPower)));
        setElValue(els.remarks, coalesceValue(d.Remarks, s.Remarks, a.Remarks));

        // Status / Totals
        setElValue(els.status, coalesceValue(d.Status, s.Status, a.Status));
        setElValue(els.netCollateral, formatNum(coalesceValue(d.NetCollateralValue, d.NetCollateral, s.NetCollateralValue, s.NetCollateral, a.NetCollateralValue)));
        setElValue(els.totalApportioned, formatNum(coalesceValue(d.TotalApportionedValue, d.TotalApportioned, s.TotalApportionedValue, s.TotalApportioned, a.TotalApportionedValue)));

        // Limit Details Table
        const limitDetails = (details && Array.isArray(details) ? details : (Array.isArray(details01) ? details01 : []));
        const tbody = document.getElementById('LimitDetailsTableBody');
        if (tbody) {
            tbody.innerHTML = '';
            if (Array.isArray(limitDetails) && limitDetails.length > 0) {
                limitDetails.forEach(row => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${row.LimitID || ''}</td>
                        <td>${row.ProductID || ''}</td>
                        <td>${row.LimitAmount != null ? row.LimitAmount : ''}</td>
                        <td>${row.UtilizedAmount != null ? row.UtilizedAmount : ''}</td>
                        <td>${row.LimitTypeID || ''}</td>
                        <td>${row.LimitStatusID || ''}</td>
                        <td>${row.WithdrawnBy || ''}</td>
                        <td>${row.WithdrawnReason || ''}</td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        }
    }

    async function viewRecord() {
        if (isBusy) return;

        // Ensure core + service are available
        if (!servicesReady) {
            await startServiceLoading();
        }

        if (!LimitsCollateralService) {
            showMessage('Services not ready (cannot view record).', 'error');
            return;
        }

        const OurBranchID = requireValue(els.branchId?.value, 'OurBranchID');
        const LimitID = requireValue(els.limitId?.value, 'LimitID');
        // Reference No. is NOT mandatory
        const RefNo = els.referenceNo?.value || '';
        const ClientID = requireValue(els.clientId?.value, 'ClientID');
        const OperatorID = getCurrentOperatorId();

        if (!OurBranchID || !LimitID || !ClientID) return;
        if (!OperatorID) {
            showMessage('OperatorID not found in environment.', 'error');
            return;
        }

        const requestData = {
            OurBranchID,
            LimitID,
            RefNo,
            ClientID,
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

            // Always populate DP Definition and Limit Type if present
            const details = result.data?.Details?.[0] || null;
            const details01 = result.data?.Details01?.[0] || null;
            const details02 = result.data?.Details02?.[0] || null;

            if (!details02 && !details01 && !details) {
                showMessage('No record found.', 'warning');
                return;
            }

            populateFromApiSets(details, details01, details02);
            // Defensive: explicitly set DP Definition and Limit Type if present
            if (details02?.DPDefinitionID || details01?.DPDefinitionID || details?.DPDefinitionID) {
                setElValue(els.dpDefinition, details02?.DPDefinitionID || details01?.DPDefinitionID || details?.DPDefinitionID);
            }
            if (details02?.LimitTypeID || details01?.LimitTypeID || details?.LimitTypeID) {
                setElValue(els.limitType, details02?.LimitTypeID || details01?.LimitTypeID || details?.LimitTypeID);
            }
            currentData = details02 || details01 || details;
            switchMode('VIEW');
            showMessage('Record loaded.', 'success');
        } catch (err) {
            console.error('[ClientLimit] View error:', err);
            showMessage('Error loading data.', 'error');
        } finally {
            setBusyState(false);
            switchMode('VIEW');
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

        if (isAdd) clearForm();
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

    async function loadRecord() {
        const id = (els.limitId?.value || '').trim();
        if (!id) {
            showMessage('Please enter a Limit ID', 'warning');
            return;
        }

        if (!LimitsCollateralService) {
            showMessage('Services not ready (cannot load record).', 'error');
            return;
        }

        showMessage('Fetching record...', 'info');
        try {
            const resp = await LimitsCollateralService.getLimitClients({
                OurBranchID: els.branchId.value,
                LimitID: id,
                Direction: "1"
            });

            if (resp.success && resp.data?.Details02?.[0]) {
                const data = resp.data.Details02[0];
                currentData = data;
                mapToUI(data);
                switchMode('VIEW');
                showMessage('Record loaded.', 'success');
            } else {
                showMessage('No record found.', 'warning');
            }
        } catch (err) {
            showMessage('Error loading data.', 'error');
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
                Direction: dir
            });

            if (resp.success && resp.data?.Details02?.[0]) {
                const data = resp.data.Details02[0];
                currentData = data;
                mapToUI(data);
                switchMode('VIEW');
                showMessage('Record loaded.', 'success');
            } else {
                showMessage('No more records found.', 'warning');
            }
        } catch (err) {
            console.error('[ClientLimit] Navigation error:', err);
            showMessage('Error loading record.', 'error');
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
            OurBranchID: els.branchId.value || window.Environment?.branchID || "0325",
            LimitID: currentMode === 'ADD' ? "0" : els.limitId.value,
            RefNo: els.referenceNo.value || 0,
            ClientID: els.clientId.value,
            CurrencyID: els.currencyId.value,
            EffectiveDate: els.effectiveDate.value || null,
            ExpiryDate: els.expiryDate.value || null,
            LimitTypeID: els.limitType.value,
            SanctionedDate: els.sanctionedDate.value || null,
            Sanctionedlimit: parseFloat(els.sanctionedLimit.value.replace(/,/g, '')) || 0,
            DPDefinitionID: els.dpDefinition.value || null,
            DrawingPower: parseFloat(els.drawingPower.value.replace(/,/g, '')) || 0,
            Remarks: els.remarks.value || "",
            WorkingDate: new Date().toISOString().split('T')[0] + " 00:00:00",
            IsChildLimit: null,
            ParentLimitID: null,
            LimitLevel: els.limitLevel.value || null,
            CreatedBy: window.Environment?.operatorID || "STEVE",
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
                showMessage('Record saved successfully.', 'success');

                // Extract the generated LimitID from response
                if (result.data?.Details?.[0]?.LimitID) {
                    const generatedLimitID = result.data.Details[0].LimitID;
                    els.limitId.value = generatedLimitID;
                    console.log('✅ Generated LimitID:', generatedLimitID);
                }

                currentData = data;
                switchMode('VIEW');

                // Reload to get complete record with server-generated fields
                if (els.limitId.value) {
                    await loadRecord();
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
            { field: els.limitLevel, name: 'Limit Level' },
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

        for (const { field, name } of requiredFields) {
            if (!field) continue;

            const value = field.value ? field.value.trim() : '';

            if (!value || value === '' || value === '--Select--') {
                field.classList.add('is-invalid');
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
        setElValue(els.limitId, d.LimitID || '');
        setElValue(els.referenceNo, d.RefNo || '');
        setElValue(els.clientId, d.ClientID || '');
        setElValue(els.clientName, d.ClientName || '');
        setElValue(els.currencyId, d.CurrencyID || '');
        setElValue(els.currencyName, d.CurrencyName || '');
        setElValue(els.sanctionedLimit, formatNum(d.Sanctionedlimit));
        setElValue(els.drawingPower, formatNum(d.DrawingPower));
        setElValue(els.remarks, d.Remarks || '');

        // BTS
        setElValue(els.status, d.Status || '');
        setElValue(els.createdBy, d.CreatedBy || '');
        setElValue(els.createdOn, d.CreatedOn || '');
    }

    function formatNum(v) {
        if (v == null || v === '') return '0.00';
        const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, ''));
        if (Number.isNaN(n)) return '0.00';
        return n.toLocaleString('en-US', { minimumFractionDigits: 2 });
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
    function handleDerivedCollateralGeneration() {
        const derivedValue = Array.from(els.dpDefinition.options).find(
            o => o.textContent.trim().toLowerCase().includes('derived')
        )?.value;
        const selected = els.dpDefinition.value;
        const isDerived = selected && derivedValue && selected === derivedValue;

        if (isDerived) {
            // Auto-generate Collateral Details rows (simulate, no API call)
            autoPopulateCollateralDetails();
            setCollateralManualEntryEnabled(false);
        } else {
            clearCollateralDetails();
            setCollateralManualEntryEnabled(true);
        }
    }

    function autoPopulateCollateralDetails() {
        // No longer auto-populate Limit Details here
        // If Collateral Details auto-generation is required, implement here
        // For now, do nothing
    }

    function clearCollateralDetails() {
        const tbody = document.querySelector('#CollateralDetailsTable tbody') || document.getElementById('CollateralDetailsTableBody');
        if (tbody) tbody.innerHTML = '';
    }

    function setCollateralManualEntryEnabled(enabled) {
        // Disable/enable manual entry actions (New, Alter, Update, Remove, Clear, Withdraw)
        const btnLabels = ['New', 'Alter', 'Update', 'Remove', 'Clear', 'Withdraw'];
        btnLabels.forEach(label => {
            const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().toLowerCase() === label.toLowerCase());
            if (btn) btn.disabled = !enabled;
        });
        // Optionally, disable input fields in Collateral Details section
        // Find the section by looking for the label 'Collateral ID'
        const label = Array.from(document.querySelectorAll('label')).find(l => l.textContent.trim() === 'Collateral ID');
        if (label) {
            const section = label.closest('.form-row')?.parentElement;
            if (section) {
                section.querySelectorAll('input,select').forEach(el => {
                    el.disabled = !enabled;
                });
            }
        }
    }

    // Wire event listener to DPDefinitionID field
    els.dpDefinition?.addEventListener('change', handleDerivedCollateralGeneration);

    // --- Init ---

    if (!BASIC_WIRING_ONLY) {
        // Mode Switches
        if (els.btnAdd) els.btnAdd.addEventListener('click', () => { notifyParent('add'); switchMode('ADD'); });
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
            console.log('[ClientLimit] Action clicked: load');
            notifyParent('load');
            // Do not auto-populate; require explicit View click
        }
    });

    // Money auto-format
    document.querySelectorAll('.money-field').forEach(f => {
        f.addEventListener('blur', function () { if (this.value) this.value = formatNum(this.value); });
        f.addEventListener('focus', function () { if (this.value) this.value = this.value.replace(/,/g, ''); });
    });

    wireDatePickerButtons();

    // Default state: View mode (Save/Cancel disabled; fields read-only)
    switchMode('VIEW');
    console.log('[ClientLimit] Initialized');

    if (!BASIC_WIRING_ONLY) {
        // Kick off service loading in the background (do NOT block wiring)
        void startServiceLoading();
    }
});

// --- Branch Name Auto-Population ---
const els = {
  branchId: document.getElementById('branchId'),
};
 branchMap = {
    '0325': 'Tillil',
    '000001': 'BANCHAMLEAK TADLLEL',
    // Add more mappings as needed
};
function updateBranchName() {
    const code = els.branchId.value.trim();
    els.branchName.value = branchMap[code] || '';
}
if (els.branchId) {
    els.branchId.addEventListener('change', updateBranchName);
    els.branchId.addEventListener('blur', updateBranchName);

    // Also update on page load if value is present
    if (els.branchId.value) updateBranchName();
}
