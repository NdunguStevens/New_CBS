/* Client Limit Verification - strictly mapping Image fields */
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
        branchId: document.getElementById('branchId'),
        branchName: document.getElementById('branchName'),
        workflowTypeId: document.getElementById('workflowTypeId'),
        workflowTypeName: document.getElementById('workflowTypeName'),
        applicationId: document.getElementById('applicationId'),
        applicationDate: document.getElementById('applicationDate'),
        clientId: document.getElementById('clientId'),

        // BTS
        loanType: document.getElementById('loanType'),
        createdBy: document.getElementById('createdBy'),
        verifiedBy: document.getElementById('verifiedBy'),
        createdOn: document.getElementById('createdOn'),
        verifiedOn: document.getElementById('verifiedOn'),

        // Actions
        btnView: document.getElementById('btnView'),
        btnVerify: document.getElementById('btnVerify'),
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
        const hasData = !!currentData;
        const isVerified = els.verifiedBy?.value && els.verifiedOn?.value;

        // Button States
        if (els.btnVerify) els.btnVerify.disabled = !hasData || isVerified;
        if (els.btnCancel) els.btnCancel.disabled = !hasData;

        // Field editability (based on legacy image, usually view mode is for loading)
        const fields = [els.workflowTypeId, els.applicationId, els.applicationDate, els.clientId];
        fields.forEach(f => {
            if (!f) return;
            if (isVerified) {
                f.setAttribute('readonly', 'true');
            } else {
                f.removeAttribute('readonly');
            }
        });
    }

    async function loadApplicationData() {
        const appId = els.applicationId.value.trim();
        if (!appId) {
            showMessage('Please enter an Application ID', 'warning');
            return;
        }

        showMessage('Loading application data...', 'info');

        const requestData = {
            ModuleID: els.workflowTypeId.value || "7240",
            OurBranchID: els.branchId.value || "0325",
            LogInBranchID: els.branchId.value || "0325",
            ApplicationID: appId,
            OperatorID: "WEB_PORTAL"
        };

        try {
            const result = await LimitsCollateralService.getWFAdvAppVerification(requestData);
            if (result.success && result.data) {
                const details = result.data.Details || [];
                const details01 = result.data.Details01 || [];

                if (details.length > 0 || details01.length > 0) {
                    const data = details[0] || details01[0];
                    currentData = data;
                    mapToUI(data);
                    switchMode('VIEW');
                    showMessage('Data loaded.', 'success');
                } else {
                    showMessage('No data found for this ID.', 'warning');
                    clearBTS();
                }
            } else {
                showMessage(result.message || 'Failed to load data.', 'error');
                clearBTS();
            }
        } catch (err) {
            showMessage('Error loading application: ' + err.message, 'error');
            clearBTS();
        }
    }

    function mapToUI(d) {
        if (els.applicationId) els.applicationId.value = d.ApplicationID || '';
        if (els.applicationDate) els.applicationDate.value = d.ApplicationDate || d.AppDate || '';
        if (els.clientId) els.clientId.value = d.ClientID || d.CustID || '';
        if (els.loanType) els.loanType.value = d.LoanType || d.ProductName || '';
        if (els.createdBy) els.createdBy.value = d.CreatedBy || d.MakerID || '';
        if (els.createdOn) els.createdOn.value = formatDT(d.CreatedOn || d.MakerDate);
        if (els.verifiedBy) els.verifiedBy.value = d.VerifiedBy || d.CheckerID || '';
        if (els.verifiedOn) els.verifiedOn.value = formatDT(d.VerifiedOn || d.CheckerDate);
    }

    function clearBTS() {
        currentData = null;
        [els.loanType, els.createdBy, els.verifiedBy, els.createdOn, els.verifiedOn].forEach(f => {
            if (f) f.value = '';
        });
        switchMode('VIEW');
    }

    function formatDT(str) {
        if (!str) return '';
        const d = new Date(str);
        if (isNaN(d.getTime())) return str;
        return d.toLocaleString('en-US', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
    }

    function showMessage(msg, type = 'info') {
        if (!els.toast) return;
        els.toast.innerText = msg;
        els.toast.className = `alert-message ${type}`;
        els.toast.style.display = 'block';
        setTimeout(() => els.toast.style.display = 'none', 3000);
    }

    async function handleVerify() {
        if (!currentData) return;
        if (!confirm('Verify this application?')) return;

        showMessage('Verifying...', 'info');
        // Logic for verification API call...
        setTimeout(() => {
            const now = new Date();
            els.verifiedBy.value = "SYSTEM";
            els.verifiedOn.value = formatDT(now);
            switchMode('VIEW');
            showMessage('Verified successfully.', 'success');
        }, 1000);
    }

    function handleCancel() {
        if (currentData && !confirm('Clear form?')) return;
        currentData = null;
        document.querySelectorAll('.form-content input:not([readonly])').forEach(i => i.value = '');
        [els.loanType, els.createdBy, els.verifiedBy, els.createdOn, els.verifiedOn].forEach(f => {
            if (f) f.value = '';
        });
        els.branchId.value = "0325";
        els.workflowTypeId.value = "7240";
        switchMode('VIEW');
    }

    // --- Init ---

    document.addEventListener('DOMContentLoaded', () => {
        if (els.btnView) els.btnView.addEventListener('click', loadApplicationData);
        if (els.btnVerify) els.btnVerify.addEventListener('click', handleVerify);
        if (els.btnCancel) els.btnCancel.addEventListener('click', handleCancel);

        els.applicationId?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') loadApplicationData();
        });

        switchMode('VIEW');
    });

})();
