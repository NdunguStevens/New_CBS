// Branch Parameters JavaScript
(function () {
    'use strict';

    const APP_NAME = 'PROJECT_KAIRO';
    const FORM_IDS = {
        GET: 'dbo.p_GetSystemParameters',
        EDIT: 'dbo.p_EditSystemParameters'
    };

    // Branch Parameters is a SysParamType-specific view.
    // If your backend expects a different code, update this.
    const DEFAULT_SYS_PARAM_TYPE = 'B';

    let isEditMode = false;
    let lastLoadedRows = [];
    let selectedSysParamId = '';

    document.addEventListener('DOMContentLoaded', () => {
        wireUi();
        wireRowSelection();
        loadSystemParameters();
    });

    function setNarrationPanelText(text) {
        const el = document.getElementById('paramNarrationText');
        if (!el) return;
        el.textContent = String(text ?? '').trim();
    }

    function selectRow(row, { scrollIntoView = false } = {}) {
        if (!row) {
            selectedSysParamId = '';
            setNarrationPanelText('');
            return;
        }

        selectedSysParamId = String(row.SysParamID ?? '').trim();
        setNarrationPanelText(row.Narration || '');

        const tbody = document.querySelector('.parameters-table tbody');
        if (tbody) {
            tbody.querySelectorAll('tr').forEach(tr => tr.classList.remove('is-selected'));
            const selectedTr = tbody.querySelector(`tr[data-sys-param-id="${cssEscape(selectedSysParamId)}"]`);
            if (selectedTr) {
                selectedTr.classList.add('is-selected');
                if (scrollIntoView) selectedTr.scrollIntoView({ block: 'nearest' });
            }
        }
    }

    function findInitialRow(rows) {
        if (!Array.isArray(rows) || rows.length === 0) return null;

        // Match legacy screenshot behavior: default to the "Inward Clearing" parameter narration.
        const looksLikeInwardClearing = (r) => {
            const desc = String(r?.Description ?? '').toLowerCase();
            const nar = String(r?.Narration ?? '').toLowerCase();
            return (
                desc.includes('inward credit clearing') ||
                desc.includes('inward clearing') ||
                nar.includes('inward clearing transactions') ||
                nar.includes('back dated')
            );
        };

        const inward = rows.find(looksLikeInwardClearing);
        if (inward) return inward;

        // Otherwise, pick the first row that has narration/help text.
        const withNarration = rows.find(r => String(r?.Narration ?? '').trim().length > 0);
        return withNarration || rows[0];
    }

    function wireRowSelection() {
        const tbody = document.querySelector('.parameters-table tbody');
        if (!tbody) return;

        tbody.addEventListener('click', (e) => {
            const tr = e.target?.closest?.('tr');
            if (!tr) return;

            // Ignore clicks on checkboxes (selection is for narration preview, not bulk select).
            const isCheckbox = e.target?.closest?.('input[type="checkbox"]');
            if (isCheckbox) return;

            const sysParamId = String(tr.dataset.sysParamId ?? '').trim();
            const row = lastLoadedRows.find(r => String(r.SysParamID ?? '').trim() === sysParamId);
            if (row) selectRow(row);
        });
    }

    function cssEscape(value) {
        try {
            return CSS.escape(value);
        } catch {
            return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
        }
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

    function firstTruthy(...values) {
        for (const v of values) {
            if (v !== undefined && v !== null && String(v).trim() !== '') return v;
        }
        return '';
    }

    function getParentFieldValue(id) {
        try {
            const el = window.parent?.document?.getElementById?.(id);
            return el?.value ?? '';
        } catch {
            return '';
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

        const bankId = firstTruthy(
            getParentFieldValue('bankId'),
            session.bankID,
            session.BankID,
            window.Environment?.defaultBankId,
            '00'
        );

        const productId = firstTruthy(
            session.ProductID,
            session.productID,
            session.productId,
            localStorage.getItem('ProductID')
        );

        return {
            operatorId: String(operatorId || '').trim(),
            branchId: String(branchId || '').trim(),
            bankId: String(bankId || '').trim(),
            productId: String(productId || '').trim()
        };
    }

    function getSysParamType() {
        // No UI selector yet; keep as a constant for Branch Parameters.
        return DEFAULT_SYS_PARAM_TYPE;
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

    function setLoading(loading) {
        const editBtn = document.querySelector('.btn-edit');
        const saveBtn = document.querySelector('.btn-save');
        const cancelBtn = document.querySelector('.btn-cancel');

        if (editBtn) editBtn.disabled = loading || isEditMode;
        if (saveBtn) saveBtn.disabled = loading || !isEditMode;
        if (cancelBtn) cancelBtn.disabled = loading || !isEditMode;
    }

    function wireUi() {
        const editBtn = document.querySelector('.btn-edit');
        const saveBtn = document.querySelector('.btn-save');
        const cancelBtn = document.querySelector('.btn-cancel');
        const backBtn = document.querySelector('.btn-back');
        const selectAllCheckbox = document.getElementById('selectAll');

        setEditMode(false);

        if (editBtn) {
            editBtn.addEventListener('click', () => {
                setEditMode(true);
            });
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', async () => {
                if (!validateForm()) return;
                await saveSystemParameters();
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                if (!confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) return;
                // Restore from the last loaded snapshot.
                renderTable(lastLoadedRows);
                setEditMode(false);
            });
        }

        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (isEditMode) {
                    if (!confirm('You have unsaved changes. Are you sure you want to go back?')) return;
                }

                window.parent.postMessage(
                    { source: 'branch-parameters', action: 'navigate', section: 'branch-settings' },
                    '*'
                );
            });
        }

        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', () => {
                const rowCheckboxes = document.querySelectorAll('.parameters-table tbody input[type="checkbox"].row-select');
                rowCheckboxes.forEach(checkbox => {
                    checkbox.checked = selectAllCheckbox.checked;
                });
            });
        }

        document.addEventListener('keydown', (e) => {
            // Ctrl+S to save
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                if (isEditMode && saveBtn && !saveBtn.disabled) saveBtn.click();
            }

            // Escape to cancel
            if (e.key === 'Escape') {
                if (isEditMode && cancelBtn && !cancelBtn.disabled) cancelBtn.click();
            }
        });
    }

    function setEditMode(editMode) {
        isEditMode = editMode;

        // Only Description and Value are editable; Narration stays read-only.
        document.querySelectorAll('.parameters-table tbody tr').forEach((tr) => {
            const desc = tr.querySelector('input.param-description');
            const val = tr.querySelector('input.param-value');
            const nar = tr.querySelector('input.param-narration');

            if (desc) desc.readOnly = !editMode;
            if (val) val.readOnly = !editMode;
            if (nar) nar.readOnly = true;
        });

        setLoading(false);
    }

    function validateForm() {
        // Add validations as needed.
        return true;
    }

    function extractFirstArrayOfObjects(payload) {
        const seen = new Set();
        const queue = [payload];
        let iterations = 0;

        while (queue.length > 0 && iterations < 5000) {
            iterations++;
            const cur = queue.shift();
            if (!cur) continue;

            if (typeof cur === 'object') {
                if (seen.has(cur)) continue;
                seen.add(cur);
            }

            if (Array.isArray(cur)) {
                const hasObjects = cur.some(x => x && typeof x === 'object' && !Array.isArray(x));
                if (hasObjects) return cur;
                for (const item of cur) queue.push(item);
                continue;
            }

            if (typeof cur !== 'object') continue;

            // OldAPI commonly returns recordsets as Details01/Details02...
            // Prefer those over Details (which is often status/audit metadata).
            for (const k of Object.keys(cur)) {
                if (/^Details\d+$/i.test(k) && Array.isArray(cur[k]) && cur[k].some(x => x && typeof x === 'object' && !Array.isArray(x))) {
                    return cur[k];
                }
            }

            // common wrappers
            if (cur.data !== undefined) queue.push(cur.data);
            if (cur.Data !== undefined) queue.push(cur.Data);
            if (cur.Details !== undefined) queue.push(cur.Details);
            if (cur.details !== undefined) queue.push(cur.details);

            for (const k of Object.keys(cur)) {
                if (/^Details\d+$/i.test(k)) queue.push(cur[k]);
            }

            for (const k of Object.keys(cur)) {
                const v = cur[k];
                if (v && typeof v === 'object') queue.push(v);
            }
        }

        return [];
    }

    function normalizeRows(rawRows) {
        const rows = Array.isArray(rawRows) ? rawRows : [];

        // For safety, only keep objects.
        return rows
            .filter(r => r && typeof r === 'object' && !Array.isArray(r))
            .map((r) => ({
                SysParamID: firstTruthy(r.SysParamID, r.ParamID, r.SystemParamID),
                Grouping: firstTruthy(r.SysParamGrp, r.SysParamGrpID, r.Grouping, r.GroupName, r.Group, r.Category),
                Description: firstTruthy(r.Description, r.DetailValues, r.DetailValue, r.Detail, r.ParamDescription),
                Narration: firstTruthy(r.Narration, r.Narr, r.ParamNarration),
                ParamValue: firstTruthy(r.ParamValue, r.Applicable, r.Value, r.Param, r.Enabled)
            }));
    }

    function renderTable(rows) {
        const tbody = document.querySelector('.parameters-table tbody');
        if (!tbody) return;
        tbody.innerHTML = '';

        rows.forEach((row) => {
            const tr = document.createElement('tr');
            tr.dataset.sysParamId = String(row.SysParamID ?? '').trim();

            const tdSelect = document.createElement('td');
            tdSelect.className = 'col-checkbox';
            tdSelect.innerHTML = '<input type="checkbox" class="row-select">';

            const tdGrouping = document.createElement('td');
            tdGrouping.className = 'col-grouping';
            tdGrouping.textContent = String(row.Grouping ?? '');

            const tdDesc = document.createElement('td');
            tdDesc.className = 'col-description';
            tdDesc.innerHTML = `<input type="text" class="form-control param-description" value="${escapeHtmlAttr(String(row.Description ?? ''))}" readonly>`;

            const tdNarr = document.createElement('td');
            tdNarr.className = 'col-narration';
            tdNarr.innerHTML = `<input type="text" class="form-control param-narration" value="${escapeHtmlAttr(String(row.Narration ?? ''))}" readonly>`;

            const tdValue = document.createElement('td');
            tdValue.className = 'col-value';
            tdValue.innerHTML = `<input type="text" class="form-control param-value" value="${escapeHtmlAttr(String(row.ParamValue ?? ''))}" readonly>`;

            tr.appendChild(tdSelect);
            tr.appendChild(tdGrouping);
            tr.appendChild(tdDesc);
            tr.appendChild(tdNarr);
            tr.appendChild(tdValue);
            tbody.appendChild(tr);
        });

        // re-apply edit state after rerender
        setEditMode(isEditMode);

        // Keep narration panel in sync (select an initial row on first load)
        const current = selectedSysParamId
            ? rows.find(r => String(r.SysParamID ?? '').trim() === selectedSysParamId)
            : null;
        const initial = current || findInitialRow(rows);
        if (initial) selectRow(initial, { scrollIntoView: true });
    }

    function escapeHtmlAttr(s) {
        return s
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function setBehindScene(meta) {
        const set = (id, val) => {
            const el = document.getElementById(id);
            if (!el) return;
            if ('value' in el) {
                el.value = val ?? '';
            } else {
                el.textContent = val ?? '';
            }
        };

        set('modifiedBy', firstTruthy(meta.ModifiedBy, meta.modifiedBy));
        set('modifiedOn', firstTruthy(meta.ModifiedOn, meta.modifiedOn));
        set('supervisedBy', firstTruthy(meta.SupervisedBy, meta.supervisedBy));
        set('supervisedOn', firstTruthy(meta.SupervisedOn, meta.supervisedOn));
    }

    async function loadSystemParameters() {
        setLoading(true);
        setEditMode(false);

        try {
            const ctx = getContext();
            const requestData = {
                SysParamType: getSysParamType(),
                ProductID: ctx.productId,
                BankID: ctx.bankId,
                OurBranchID: ctx.branchId,
                OperatorID: ctx.operatorId
            };

            const envelope = makeLegacyEnvelope(FORM_IDS.GET, requestData);
            const resp = await window.CoreApi.post(resolveOldApiEndpoint(), envelope);

            if (!resp?.success) {
                alert(resp?.message || 'Failed to load Branch Parameters');
                return;
            }

            const rawRows = extractFirstArrayOfObjects(resp?.data ?? resp?.Details ?? resp);
            const rows = normalizeRows(rawRows);

            lastLoadedRows = rows;
            renderTable(rows);

            // If meta exists on the response object, bind it.
            setBehindScene(resp?.data ?? resp);
        } catch (e) {
            console.error('Failed to load Branch Parameters:', e);
            alert(e?.message || 'Failed to load Branch Parameters');
        } finally {
            setLoading(false);
        }
    }

    function readTableRows() {
        const rows = [];
        document.querySelectorAll('.parameters-table tbody tr').forEach((tr) => {
            const sysParamId = String(tr.dataset.sysParamId ?? '').trim();
            const grouping = tr.querySelector('td.col-grouping')?.textContent ?? '';
            const description = tr.querySelector('input.param-description')?.value ?? '';
            const narration = tr.querySelector('input.param-narration')?.value ?? '';
            const value = tr.querySelector('input.param-value')?.value ?? '';
            rows.push({ SysParamID: sysParamId, Grouping: grouping, Description: description, Narration: narration, ParamValue: value });
        });
        return rows;
    }

    function normalizeBit(value) {
        const raw = String(value ?? '').trim().toLowerCase();
        if (raw === '1' || raw === 'true' || raw === 'yes' || raw === 'y' || raw === 'on') return 1;
        if (raw === '0' || raw === 'false' || raw === 'no' || raw === 'n' || raw === 'off' || raw === '') return 0;
        // If user types something else, treat as truthy.
        return 1;
    }

    async function saveSystemParameters() {
        const ctx = getContext();
        if (!ctx.productId) {
            // Avoid silent server errors; product is commonly required.
            if (!confirm('ProductID is blank. Save anyway?')) return;
        }

        const currentRows = readTableRows();
        const originalById = new Map(lastLoadedRows.map(r => [String(r.SysParamID ?? '').trim(), r]));

        const changed = currentRows.filter(r => {
            const orig = originalById.get(String(r.SysParamID ?? '').trim());
            if (!orig) return false;
            return String(orig.Description ?? '') !== String(r.Description ?? '') || String(orig.ParamValue ?? '') !== String(r.ParamValue ?? '');
        });

        if (changed.length === 0) {
            alert('No changes to save.');
            setEditMode(false);
            return;
        }

        setLoading(true);

        try {
            for (const row of changed) {
                const requestData = {
                    SysParamType: getSysParamType(),
                    BankID: ctx.bankId,
                    ProductID: ctx.productId,
                    OurBranchID: ctx.branchId,
                    SysParamID: Number(row.SysParamID),
                    ParamValue: normalizeBit(row.ParamValue),
                    DetailValues: String(row.Description ?? '').trim(),
                    ModifiedBy: ctx.operatorId,
                    ModifiedOn: formatLegacyRequestTime(),
                    SupervisedBy: ctx.operatorId,
                    NewRecord: 0
                };

                const envelope = makeLegacyEnvelope(FORM_IDS.EDIT, requestData);
                const resp = await window.CoreApi.post(resolveOldApiEndpoint(), envelope);

                if (!resp?.success) {
                    throw new Error(resp?.message || `Failed to save parameter SysParamID=${row.SysParamID}`);
                }
            }

            alert('Branch Parameters saved successfully!');
            setEditMode(false);
            await loadSystemParameters();
        } catch (e) {
            console.error('Failed to save Branch Parameters:', e);
            alert(e?.message || 'Failed to save Branch Parameters');
        } finally {
            setLoading(false);
        }
    }
})();
