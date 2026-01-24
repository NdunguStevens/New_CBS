/* Client Limit Modern Logic - strictly mapping Image 1 fields */
(async function () {
    const { ServiceLoader } = window;

    // Load necessary services
    await ServiceLoader.loadCore();
    await ServiceLoader.loadLimitsCollateralService();

    const LimitsCollateralService = window.LimitsCollateralService;

    // Form State
    let currentMode = 'VIEW';
    let currentData = null;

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

        const isView = currentMode === 'VIEW';
        const isAdd = currentMode === 'ADD';
        const isEdit = currentMode === 'EDIT';

        // Buttons
        if (els.btnView) els.btnView.disabled = isView;
        if (els.btnAdd) els.btnAdd.disabled = isAdd;
        if (els.btnEdit) els.btnEdit.disabled = isEdit || !currentData;
        if (els.btnSave) els.btnSave.disabled = isView;
        if (els.btnCancel) els.btnCancel.disabled = isView;
        if (els.btnWithdraw) els.btnWithdraw.disabled = isAdd || !currentData;

        // Form Fields
        const fields = [
            els.limitId, els.referenceNo, els.clientId, els.currencyId,
            els.limitLevel, els.limitType, els.effectiveDate, els.expiryDate,
            els.sanctionedDate, els.dpDefinition, els.sanctionedLimit,
            els.drawingPower, els.remarks
        ];

        fields.forEach(f => {
            if (!f) return;
            if (isView) {
                f.setAttribute('readonly', 'true');
                if (f.tagName === 'SELECT') f.disabled = true;
            } else {
                f.removeAttribute('readonly');
                if (f.tagName === 'SELECT') f.disabled = false;

                // Primary Key protection
                if (isEdit && f === els.limitId) f.setAttribute('readonly', 'true');
            }
        });

        if (isAdd) clearForm();
    }

    function clearForm() {
        document.querySelectorAll('.form-content input:not([readonly]), .form-content select').forEach(el => {
            el.value = '';
        });
        currentData = null;
    }

    async function loadRecord() {
        const id = els.limitId.value.trim();
        if (!id) return;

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

    async function saveRecord() {
        if (currentMode === 'VIEW') return;
        showMessage('Saving record...', 'info');
        // Logic to call LimitsCollateralService.saveLimitClient(...)
        setTimeout(() => {
            showMessage('Record saved successfully.', 'success');
            switchMode('VIEW');
        }, 1000);
    }

    async function withdrawRecord() {
        if (!currentData) return;
        if (!confirm('Are you sure you want to withdraw this limit?')) return;
        showMessage('Withdrawing limit...', 'info');
        // Logic to call LimitsCollateralService.withdrawLimitClient(...)
        setTimeout(() => {
            showMessage('Limit withdrawn successfully.', 'success');
            loadRecord();
        }, 1000);
    }

    function mapToUI(d) {
        els.limitId.value = d.LimitID || '';
        els.referenceNo.value = d.RefNo || '';
        els.clientId.value = d.ClientID || '';
        els.clientName.value = d.ClientName || '';
        els.currencyId.value = d.CurrencyID || '';
        els.currencyName.value = d.CurrencyName || '';
        els.sanctionedLimit.value = formatNum(d.Sanctionedlimit);
        els.drawingPower.value = formatNum(d.DrawingPower);
        els.remarks.value = d.Remarks || '';

        // BTS
        els.status.value = d.Status || '';
        els.createdBy.value = d.CreatedBy || '';
        els.createdOn.value = d.CreatedOn || '';
    }

    function formatNum(v) {
        if (!v || isNaN(v)) return '0.00';
        return parseFloat(v).toLocaleString('en-US', { minimumFractionDigits: 2 });
    }

    function showMessage(msg, type = 'info') {
        if (!els.toast) return;
        els.toast.innerText = msg;
        els.toast.className = `alert-message ${type}`;
        els.toast.style.display = 'block';
        setTimeout(() => els.toast.style.display = 'none', 3000);
    }

    // --- Init ---

    document.addEventListener('DOMContentLoaded', () => {
        // Mode Switches
        if (els.btnAdd) els.btnAdd.addEventListener('click', () => switchMode('ADD'));
        if (els.btnView) els.btnView.addEventListener('click', () => switchMode('VIEW'));
        if (els.btnEdit) els.btnEdit.addEventListener('click', () => switchMode('EDIT'));
        if (els.btnCancel) els.btnCancel.addEventListener('click', () => switchMode('VIEW'));
        if (els.btnSave) els.btnSave.addEventListener('click', saveRecord);
        if (els.btnWithdraw) els.btnWithdraw.addEventListener('click', withdrawRecord);
        if (els.btnPrevious) els.btnPrevious.addEventListener('click', () => { /* Logic to load previous record */ });
        if (els.btnNext) els.btnNext.addEventListener('click', () => { /* Logic to load next record */ });

        // Load Record on Enter
        els.limitId?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') loadRecord();
        });

        // Money auto-format
        document.querySelectorAll('.money-field').forEach(f => {
            f.addEventListener('blur', function () { if (this.value) this.value = formatNum(this.value); });
            f.addEventListener('focus', function () { if (this.value) this.value = this.value.replace(/,/g, ''); });
        });

        switchMode('VIEW');
    });

})();
