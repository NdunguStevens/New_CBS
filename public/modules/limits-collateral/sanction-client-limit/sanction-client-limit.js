/* Sanction Client Limit - Refined Modern Logic */
(async function () {
    console.log('🚀 Initializing Sanction Client Limit page...');

    const { ServiceLoader } = window;

    if (!ServiceLoader) {
        console.error('❌ ServiceLoader not found!');
        return;
    }

    // Load dependencies
    await ServiceLoader.loadCore();
    await ServiceLoader.loadLimitsCollateralService();

    const LimitsCollateralService = window.LimitsCollateralService;

    // Form State
    let currentMode = 'VIEW';
    let currentData = null;

    // DOM References
    const els = {
        branchId: document.getElementById('BranchId'),
        branchName: document.getElementById('BranchName'),
        limitId: document.getElementById('LimitId'),
        referenceNo: document.getElementById('ReferenceNo'),
        sanctionedDate: document.getElementById('SanctionedDate'),
        sanctionedLimit: document.getElementById('SanctionedLimit'),

        // Collateral Details
        chargeAccountId: document.getElementById('ChargeAccountId'),
        chargeAccountName: document.getElementById('ChargeAccountName'),
        chargeId: document.getElementById('ChargeId'),
        chargeName: document.getElementById('ChargeName'),
        totalCharge: document.getElementById('TotalCharge'),
        chargeAmount: document.getElementById('ChargeAmount'),
        taxAmount: document.getElementById('TaxAmount'),
        collateralBody: document.getElementById('collateralTableBody'),

        // BTS
        clientId: document.getElementById('ClientId'),
        clientName: document.getElementById('ClientName'),
        drawingPower: document.getElementById('DrawingPower'),
        dpDefinition: document.getElementById('DpDefinition'),
        netCollateral: document.getElementById('NetCollateralValue'),
        effectiveDate: document.getElementById('EffectiveDate'),
        expiryDate: document.getElementById('ExpiryDate'),
        limitType: document.getElementById('LimitType'),
        status: document.getElementById('Status'),
        remarks: document.getElementById('Remarks'),
        createdBy: document.getElementById('CreatedBy'),
        modifiedBy: document.getElementById('ModifiedBy'),
        supervisedBy: document.getElementById('SupervisedBy'),
        createdOn: document.getElementById('CreatedOn'),
        modifiedOn: document.getElementById('ModifiedOn'),
        supervisedOn: document.getElementById('SupervisedOn'),
        withdrawnDate: document.getElementById('WithdrawnDate'),
        withdrawnReason: document.getElementById('WithdrawnReason'),

        // Actions
        btnView: document.getElementById('btnView'),
        btnAdd: document.getElementById('btnAdd'),
        btnEdit: document.getElementById('btnEdit'),
        btnSave: document.getElementById('btnSave'),
        btnReject: document.getElementById('btnReject'),
        btnCancel: document.getElementById('btnCancel'),
        btnPrevious: document.getElementById('btnPrevious'),
        btnNext: document.getElementById('btnNext'),

        // UI Helpers
        toast: document.getElementById('formToast')
    };

    // --- Logic ---

    function switchMode(mode) {
        currentMode = mode.toUpperCase();
        console.log(`📋 Mode switched to: ${currentMode}`);

        const isView = currentMode === 'VIEW';
        const isAdd = currentMode === 'ADD';
        const isEdit = currentMode === 'EDIT';

        const hasRecord = !!currentData;

        // Buttons
        if (els.btnView) els.btnView.disabled = isView;
        if (els.btnAdd) els.btnAdd.disabled = isAdd;
        if (els.btnEdit) els.btnEdit.disabled = isEdit || isAdd || !hasRecord;
        if (els.btnSave) els.btnSave.disabled = isView;
        if (els.btnReject) els.btnReject.disabled = isView || isAdd || !hasRecord;
        if (els.btnCancel) els.btnCancel.disabled = isView;

        // Form Fields
        const viewOnlyFields = [
            els.branchName, els.chargeAccountName, els.chargeName,
            els.clientName, els.drawingPower, els.netCollateral,
            els.status, els.createdBy, els.modifiedBy, els.supervisedBy,
            els.createdOn, els.modifiedOn, els.supervisedOn,
            els.withdrawnDate, els.withdrawnReason
        ];

        const editableFields = [
            els.branchId, els.limitId, els.referenceNo, els.sanctionedDate,
            els.sanctionedLimit, els.chargeAccountId, els.chargeId,
            els.totalCharge, els.chargeAmount, els.taxAmount,
            els.clientId, els.dpDefinition, els.effectiveDate,
            els.expiryDate, els.limitType, els.remarks
        ];

        viewOnlyFields.forEach(f => { if (f) f.setAttribute('readonly', 'true'); });

        editableFields.forEach(f => {
            if (!f) return;
            if (isView) {
                f.setAttribute('readonly', 'true');
                if (f.tagName === 'SELECT') f.disabled = true;
            } else {
                f.removeAttribute('readonly');
                if (f.tagName === 'SELECT') f.disabled = false;

                // Primary Key protection for Edit
                if (isEdit && (f === els.branchId || f === els.limitId)) f.setAttribute('readonly', 'true');
            }
        });

        if (isAdd) clearForm();
    }

    function clearForm() {
        document.querySelectorAll('.form-content input:not([readonly]), .form-content select').forEach(el => {
            el.value = '';
        });
        // Clear name fields and BTS even if they are readonly
        [els.chargeAccountName, els.chargeName, els.clientName].forEach(f => { if (f) f.value = ''; });

        if (els.collateralBody) {
            els.collateralBody.innerHTML = '<tr><td colspan="7" class="text-center">No records to display.</td></tr>';
        }
        currentData = null;
    }

    async function loadData() {
        const limitId = els.limitId.value.trim();
        if (!limitId) {
            showMessage('Please enter a Limit ID', 'warning');
            return;
        }

        showMessage('Fetching data...', 'info');

        try {
            const requestData = {
                OurBranchID: els.branchId.value || '0325',
                LimitID: limitId,
                CollateralID: 'N',
                RefNo: els.referenceNo.value || '0',
                OperatorID: 'WEB_PORTAL',
                Direction: '0'
            };

            const result = await LimitsCollateralService.getLimitCollaterals(requestData);
            if (result.success && result.data) {
                currentData = result.data;
                populateForm(result.data);
                switchMode('VIEW');
                showMessage('Data loaded.', 'success');
            } else {
                showMessage(result.message || 'Failed to fetch data.', 'error');
            }
        } catch (err) {
            showMessage('Error: ' + err.message, 'error');
        }
    }

    function populateForm(data) {
        if (!data.Details || data.Details.length === 0) return;
        const d = data.Details[0];

        if (els.branchId) els.branchId.value = d.OurBranchID || '';
        if (els.branchName) els.branchName.value = d.BranchName || '';
        if (els.limitId) els.limitId.value = d.LimitID || '';
        if (els.referenceNo) els.referenceNo.value = d.RefNo || '';
        if (els.sanctionedDate) els.sanctionedDate.value = formatD(d.SanctionedDate);
        if (els.sanctionedLimit) els.sanctionedLimit.value = formatM(d.SanctionedLimit);

        if (els.chargeAccountId) els.chargeAccountId.value = d.ChargeAccountID || '';
        if (els.chargeAccountName) els.chargeAccountName.value = d.ChargeAccountName || '';
        if (els.chargeId) els.chargeId.value = d.ChargeID || '';
        if (els.chargeName) els.chargeName.value = d.ChargeName || '';
        if (els.totalCharge) els.totalCharge.value = formatM(d.TotalCharge);
        if (els.chargeAmount) els.chargeAmount.value = formatM(d.ChargeAmount);
        if (els.taxAmount) els.taxAmount.value = formatM(d.TaxAmount);

        if (els.clientId) els.clientId.value = d.ClientID || '';
        if (els.clientName) els.clientName.value = d.ClientName || '';
        if (els.drawingPower) els.drawingPower.value = formatM(d.DrawingPower);
        if (els.dpDefinition) els.dpDefinition.value = d.DPDefinition || '';
        if (els.netCollateral) els.netCollateral.value = formatM(d.NetCollateralValue);
        if (els.effectiveDate) els.effectiveDate.value = formatD(d.EffectiveDate);
        if (els.expiryDate) els.expiryDate.value = formatD(d.ExpiryDate);
        if (els.limitType) els.limitType.value = d.LimitType || '';
        if (els.status) els.status.value = d.Status || '';
        if (els.remarks) els.remarks.value = d.Remarks || '';

        // BTS Audit
        if (els.createdBy) els.createdBy.value = d.CreatedBy || '';
        if (els.createdOn) els.createdOn.value = formatDT(d.CreatedOn);
        if (els.modifiedBy) els.modifiedBy.value = d.ModifiedBy || '';
        if (els.modifiedOn) els.modifiedOn.value = formatDT(d.ModifiedOn);
        if (els.supervisedBy) els.supervisedBy.value = d.SupervisedBy || '';
        if (els.supervisedOn) els.supervisedOn.value = formatDT(d.SupervisedOn);
        if (els.withdrawnDate) els.withdrawnDate.value = formatD(d.WithdrawnDate);
        if (els.withdrawnReason) els.withdrawnReason.value = d.WithdrawnReason || '';

        if (data.Details01 && els.collateralBody) {
            populateTable(data.Details01);
        }
    }

    function populateTable(list) {
        els.collateralBody.innerHTML = '';
        if (list.length === 0) {
            els.collateralBody.innerHTML = '<tr><td colspan="7" class="text-center">No records to display.</td></tr>';
            return;
        }

        list.forEach(c => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${c.CollateralID || ''}</td>
                <td>${c.RefNo || ''}</td>
                <td>${c.ApportionedRatio || ''}</td>
                <td class="text-end">${formatM(c.ApportionedValue)}</td>
                <td>${c.Margin || ''}</td>
                <td class="text-end">${formatM(c.NetCollateralValue)}</td>
                <td>${c.Status || ''}</td>
            `;
            els.collateralBody.appendChild(row);
        });
    }

    function formatD(s) {
        if (!s) return '';
        const d = new Date(s);
        return isNaN(d.getTime()) ? s : d.toISOString().split('T')[0];
    }

    function formatDT(s) {
        if (!s) return '';
        const d = new Date(s);
        return isNaN(d.getTime()) ? s : d.toLocaleString();
    }

    function formatM(v) {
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

    // --- Actions ---


    async function handleSave() {
        console.log('Save button clicked');
        if (currentMode === 'VIEW') {
            showMessage('Warning: Click Add/Edit before Save.', 'warning');
            return;
        }
        // Simulate normal flow: Save returns to VIEW
        switchMode('VIEW');
        showMessage('Saved (wiring only, no API).', 'info');
    }


    async function handleReject() {
        console.log('Reject button clicked');
        if (currentMode === 'VIEW' || !currentData) {
            showMessage('Nothing to reject in View mode.', 'warning');
            return;
        }
        if (!confirm('Are you sure you want to reject this record?')) return;
        clearForm();
        switchMode('VIEW');
        showMessage('Rejected (wiring only, no API).', 'info');
    }

    // --- Init ---

    document.addEventListener('DOMContentLoaded', () => {
        if (els.btnView) els.btnView.addEventListener('click', loadData);
        if (els.btnAdd) els.btnAdd.addEventListener('click', () => switchMode('ADD'));
        if (els.btnEdit) els.btnEdit.addEventListener('click', () => switchMode('EDIT'));
        if (els.btnSave) els.btnSave.addEventListener('click', handleSave);
        if (els.btnReject) els.btnReject.addEventListener('click', handleReject);
        if (els.btnCancel) els.btnCancel.addEventListener('click', () => switchMode('VIEW'));

        // Money auto-format
        document.querySelectorAll('.money-field').forEach(f => {
            f.addEventListener('blur', function () { if (this.value) this.value = formatM(this.value); });
            f.addEventListener('focus', function () { if (this.value) this.value = this.value.replace(/,/g, ''); });
        });

        els.branchId.value = "0325";
        switchMode('VIEW');
    });

})();
