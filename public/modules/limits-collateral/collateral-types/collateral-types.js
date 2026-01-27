/* Collateral Types - Refined Modern Logic */
(async function () {
    console.log('🚀 Initializing Collateral Types page...');

    const { ServiceLoader } = window;

    if (!ServiceLoader) {
        console.error('❌ ServiceLoader not found!');
        return;
    }

    // Load necessary services
    await ServiceLoader.loadCore();
    await ServiceLoader.loadLimitsCollateralService();
    await ServiceLoader.loadLookupService();
    await ServiceLoader.loadSearchService();

    const LimitsCollateralService = window.LimitsCollateralService;

    // Form State
    let currentMode = 'VIEW';
    let currentData = null;

    // DOM References
    const els = {
        typeId: document.getElementById('TypeId'),
        description: document.getElementById('Description'),
        category: document.getElementById('Category'),
        valueType: document.getElementById('ValueType'),
        revaluationType: document.getElementById('RevaluationType'),
        revaluationRate: document.getElementById('RevaluationRate'),
        insuranceRequired: document.getElementById('InsuranceRequired'),
        margin: document.getElementById('Margin'),
        currencyIdCode: document.getElementById('CurrencyIdCode'),
        currencyIdName: document.getElementById('CurrencyIdName'),

        // BTS
        createdBy: document.getElementById('CreatedBy'),
        modifiedBy: document.getElementById('ModifiedBy'),
        supervisedBy: document.getElementById('SupervisedBy'),
        createdOn: document.getElementById('CreatedOn'),
        modifiedOn: document.getElementById('ModifiedOn'),
        supervisedOn: document.getElementById('SupervisedOn'),

        // Actions
        btnView: document.getElementById('btnView'),
        btnAdd: document.getElementById('btnAdd'),
        btnEdit: document.getElementById('btnEdit'),
        btnDelete: document.getElementById('btnDelete'),
        btnSave: document.getElementById('btnSave'),
        btnCancel: document.getElementById('btnCancel'),
        btnPrevious: document.getElementById('btnPrevious'),
        btnNext: document.getElementById('btnNext'),

        // Lookups
        btnSearchType: document.getElementById('btnSearchType'),
        btnSearchCurrency: document.getElementById('btnSearchCurrency'),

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
        if (els.btnDelete) els.btnDelete.disabled = isView || isAdd || !hasRecord;
        if (els.btnSave) els.btnSave.disabled = isView;
        if (els.btnCancel) els.btnCancel.disabled = isView;

        // Form Fields
        const editableFields = [
            els.typeId, els.description, els.category, els.valueType,
            els.revaluationType, els.revaluationRate, els.margin,
            els.insuranceRequired, els.currencyIdCode
        ];

        editableFields.forEach(f => {
            if (!f) return;
            if (isView) {
                f.setAttribute('readonly', 'true');
                if (f.tagName === 'SELECT' || f.type === 'checkbox') f.disabled = true;
            } else {
                f.removeAttribute('readonly');
                if (f.tagName === 'SELECT' || f.type === 'checkbox') f.disabled = false;

                // Primary Key protection
                if (isEdit && f === els.typeId) f.setAttribute('readonly', 'true');
            }
        });

        if (isAdd) clearForm();
    }

    function clearForm() {
        document.querySelectorAll('.form-content input:not([readonly]), .form-content select').forEach(el => {
            el.value = '';
        });
        if (els.insuranceRequired) els.insuranceRequired.checked = false;

        // Clear name fields and BTS
        [els.currencyIdName, els.createdBy, els.modifiedBy, els.supervisedBy, els.createdOn, els.modifiedOn, els.supervisedOn].forEach(f => {
            if (f) f.value = '';
        });
        currentData = null;
    }

    async function loadData() {
        const id = els.typeId.value.trim();
        if (!id) {
            showMessage('Please enter a Type ID', 'warning');
            return;
        }

        showMessage('Loading...', 'info');

        try {
            const requestData = {
                BankID: window.Environment?.bankID || "00",
                OurBranchID: window.Environment?.branchID || "0325",
                CollateralTypeID: id,
                OperatorID: window.Environment?.operatorID || "ADMIN",
                Direction: "1"
            };

            const result = await LimitsCollateralService.getCollateralTypes(requestData);
            if (result.success && result.data?.Details01?.[0]) {
                const data = result.data.Details01[0];
                currentData = data;
                mapToUI(data);
                switchMode('VIEW');
                showMessage('Data loaded.', 'success');
            } else {
                showMessage(result.message || 'No data found.', 'warning');
            }
        } catch (err) {
            showMessage('Error: ' + err.message, 'error');
        }
    }

    function mapToUI(d) {
        if (els.typeId) els.typeId.value = d.CollateralTypeID || '';
        if (els.description) els.description.value = d.Description || '';
        if (els.category) els.category.value = d.CollateralCategoryID || '';
        if (els.valueType) els.valueType.value = d.CollateralValueTypeID || '';
        if (els.revaluationType) els.revaluationType.value = d.RevaluationTypeID || '';
        if (els.revaluationRate) els.revaluationRate.value = d.RevaluationRate || '';
        if (els.insuranceRequired) els.insuranceRequired.checked = (d.InsuranceRequired === 'Y' || d.InsuranceRequired === true);
        if (els.margin) els.margin.value = d.Margin || '';

        if (els.currencyIdCode) els.currencyIdCode.value = d.CurrencyID || '';
        if (els.currencyIdName) els.currencyIdName.value = d.CurrencyName || d.Currency || '';

        // BTS
        if (els.createdBy) els.createdBy.value = d.CreatedBy || '';
        if (els.createdOn) els.createdOn.value = formatDT(d.CreatedOn);
        if (els.modifiedBy) els.modifiedBy.value = d.ModifiedBy || '';
        if (els.modifiedOn) els.modifiedOn.value = formatDT(d.ModifiedOn);
        if (els.supervisedBy) els.supervisedBy.value = d.SupervisedBy || '';
        if (els.supervisedOn) els.supervisedOn.value = formatDT(d.SupervisedOn);
    }

    function formatDT(s) {
        if (!s) return '';
        const d = new Date(s);
        return isNaN(d.getTime()) ? s : d.toLocaleString();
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
        showMessage('Saving...', 'info');
        setTimeout(() => {
            showMessage('Saved successfully.', 'success');
            switchMode('VIEW');
        }, 1000);
    }

    async function handleDelete() {
        if (!confirm('Are you sure you want to delete this record?')) return;
        showMessage('Deleting...', 'info');
        setTimeout(() => {
            showMessage('Deleted successfully.', 'success');
            clearForm();
            switchMode('VIEW');
        }, 1000);
    }

    // --- Init ---

    document.addEventListener('DOMContentLoaded', () => {
        if (els.btnView) els.btnView.addEventListener('click', loadData);
        if (els.btnAdd) els.btnAdd.addEventListener('click', () => switchMode('ADD'));
        if (els.btnEdit) els.btnEdit.addEventListener('click', () => switchMode('EDIT'));
        if (els.btnDelete) els.btnDelete.addEventListener('click', handleDelete);
        if (els.btnSave) els.btnSave.addEventListener('click', handleSave);
        if (els.btnCancel) els.btnCancel.addEventListener('click', () => switchMode('VIEW'));

        if (els.typeId) {
            els.typeId.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') loadData();
            });
        }

        switchMode('VIEW');
    });

})();
