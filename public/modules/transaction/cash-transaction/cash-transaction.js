// Cash Transaction JavaScript - Modern Blue Edition
(function () {
    let currentMode = 'VIEW';

    let toastContainerEl = null;

    function ensureToastContainer() {
        if (toastContainerEl && document.body.contains(toastContainerEl)) return toastContainerEl;
        toastContainerEl = document.createElement('div');
        toastContainerEl.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainerEl.style.zIndex = '1080';
        document.body.appendChild(toastContainerEl);
        return toastContainerEl;
    }

    function showToast(message, variant) {
        if (!message) return;
        const container = ensureToastContainer();
        const toastEl = document.createElement('div');
        const tone = (variant || 'info').toLowerCase();
        toastEl.className = `toast align-items-center text-bg-${tone} border-0`;
        toastEl.setAttribute('role', 'alert');
        toastEl.setAttribute('aria-live', 'assertive');
        toastEl.setAttribute('aria-atomic', 'true');
        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body"></div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Close"></button>
            </div>
        `;
        toastEl.querySelector('.toast-body').textContent = message;
        toastEl.querySelector('button')?.addEventListener('click', () => toastEl.remove());
        container.appendChild(toastEl);

        try {
            if (window.bootstrap?.Toast) {
                const toast = new window.bootstrap.Toast(toastEl, { delay: 2500 });
                toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove(), { once: true });
                toast.show();
            } else {
                setTimeout(() => toastEl.remove(), 2500);
            }
        } catch {
            setTimeout(() => toastEl.remove(), 2500);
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

    function notifyParent(action) {
        if (!action) return;
        if (window.parent === window) return;
        try {
            window.parent.postMessage({
                type: 'kairo-action',
                module: 'cash-transaction',
                action
            }, '*');
        } catch {
            // Ignore cross-window messaging issues.
        }
    }

    // BASIC WIRING ONLY: Action button handlers
    function onViewClick() {
        console.log('View button clicked');
        currentMode = 'VIEW';
        disableFormControls();
        updateActionButtonsState('View');
        notifyParent('view');
    }

    function onAddClick() {
        console.log('Add button clicked');
        enableAddMode();
        notifyParent('add');
    }

    function onSaveClick() {
        console.log('Save button clicked');
        if (currentMode === 'VIEW') {
            showToast('Warning: Click Add/Edit before Save.', 'warning');
            notifyParent('save');
            return;
        }

        // Keep existing form flow (validate + status) while still treating this as wiring.
        performSave();
        notifyParent('save');
    }

    function onCancelClick() {
        console.log('Cancel button clicked');
        if (currentMode === 'VIEW') {
            showToast('Warning: Nothing to cancel in View mode.', 'warning');
            notifyParent('cancel');
            return;
        }

        currentMode = 'VIEW';
        disableFormControls();
        updateActionButtonsState('View');
        setStatus('Operation cancelled', 'text-secondary');
        notifyParent('cancel');
    }

    function onDeleteClick() {
        console.log('Delete button clicked');
        notifyParent('delete');
    }

    function onEditClick() {
        console.log('Edit button clicked');
        currentMode = 'EDIT';
        enableFormControls();
        updateActionButtonsState('Edit');
        setStatus('Edit mode enabled.', 'text-info');
        notifyParent('edit');
    }

    function onViewAllClick() {
        console.log('View All button clicked');
        notifyParent('view-all');
    }

    function onDenominationClick() {
        console.log('Denomination button clicked');
        notifyParent('denomination');
    }

    function onPrintClick() {
        console.log('Print button clicked');
        notifyParent('print');
    }

    function onTellerBalanceClick() {
        console.log('Teller Balance button clicked');
        notifyParent('teller-balance');
    }

    function onAccountInfoClick() {
        console.log('Account Info button clicked');
        notifyParent('account-info');
    }

    function wireActionButtons() {
        const viewAllBtn = document.querySelector('.btn-action[data-action="view-all"]');
        const denominationBtn = document.querySelector('.btn-action[data-action="denomination"]');
        const printBtn = document.querySelector('.btn-action[data-action="print"]');
        const tellerBalanceBtn = document.querySelector('.btn-action[data-action="teller-balance"]');
        const accountInfoBtn = document.querySelector('.btn-action[data-action="account-info"]');

        const viewBtn = document.querySelector('.btn-action[data-action="view"]');
        const addBtn = document.querySelector('.btn-action[data-action="add"]');
        const editBtn = document.querySelector('.btn-action[data-action="edit"]');
        const saveBtn = document.querySelector('.btn-action[data-action="save"]');
        const cancelBtn = document.querySelector('.btn-action[data-action="cancel"]');
        const deleteBtn = document.querySelector('.btn-action[data-action="delete"]');

        if (viewAllBtn) viewAllBtn.addEventListener('click', onViewAllClick);
        if (denominationBtn) denominationBtn.addEventListener('click', onDenominationClick);
        if (printBtn) printBtn.addEventListener('click', onPrintClick);
        if (tellerBalanceBtn) tellerBalanceBtn.addEventListener('click', onTellerBalanceClick);
        if (accountInfoBtn) accountInfoBtn.addEventListener('click', onAccountInfoClick);

        if (viewBtn) viewBtn.addEventListener('click', onViewClick);
        if (addBtn) addBtn.addEventListener('click', onAddClick);
        if (editBtn) editBtn.addEventListener('click', onEditClick);
        if (saveBtn) saveBtn.addEventListener('click', onSaveClick);
        if (cancelBtn) cancelBtn.addEventListener('click', onCancelClick);
        if (deleteBtn) deleteBtn.addEventListener('click', onDeleteClick);
    }

    // Field Formatter Helpers
    function formatMoney(value) {
        if (value === null || value === undefined || value === '') return '0.00';
        let num;
        if (typeof value === 'number') num = value;
        else {
            const cleaned = String(value).replace(/,/g, '').trim();
            num = parseFloat(cleaned);
        }
        if (isNaN(num)) return '0.00';
        return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function parseMoneyInput(value) {
        if (value === null || value === undefined || value === '') return '';
        return String(value).replace(/,/g, '').trim();
    }

    function wireMoneyFields() {
        document.querySelectorAll('.money-field').forEach(field => {
            if (field.readOnly || field.disabled) return;
            field.addEventListener('blur', function () {
                const raw = parseMoneyInput(this.value);
                if (raw !== '') this.value = formatMoney(raw);
            });
            field.addEventListener('focus', function () {
                const raw = parseMoneyInput(this.value);
                if (raw !== '') this.value = raw;
            });
            if (field.value && !isNaN(parseFloat(parseMoneyInput(field.value)))) {
                field.value = formatMoney(parseMoneyInput(field.value));
            }
        });
    }

    // Action Panel Functions
    function enableAddMode() {
        currentMode = 'ADD';
        clearForm();
        enableFormControls();
        updateActionButtonsState('Add');
        setStatus('Ready to add new Cash Transaction', 'text-info');
    }

    function performSave() {
        if (!validateForm()) return;

        setStatus('Saving...', 'text-primary');
        setTimeout(() => {
            setStatus('Transaction saved successfully', 'text-success');
            currentMode = 'VIEW';
            disableFormControls();
            updateActionButtonsState('View');
        }, 800);
    }

    function validateForm() {
        let isValid = true;
        const requiredIds = ['transactionType', 'serialId', 'accountType', 'branchNo', 'accountId', 'instrumentType', 'transactionId', 'narration', 'transactionAmount'];

        requiredIds.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            if (!el.value || el.value === '--Select--') {
                el.style.borderColor = 'var(--danger)';
                isValid = false;
            } else {
                el.style.borderColor = '';
            }
        });

        if (!isValid) {
            setStatus('Please fill in all required fields (indicated in blue).', 'text-danger');
        }
        return isValid;
    }

    function clearForm() {
        document.querySelectorAll('#cashTransactionForm input:not([readonly]), #cashTransactionForm select, #cashTransactionForm textarea').forEach(el => {
            if (el.type === 'checkbox') el.checked = false;
            else el.value = '';
        });
        // Reset defaults
        document.getElementById('branchNo').value = '0325';
        document.getElementById('branchName').value = 'Tillil';
        document.getElementById('accountType').value = 'Customer';
        document.getElementById('systemDate').value = '29/Aug/2025';
        document.getElementById('dayStatus').value = 'Open';
    }

    function disableFormControls() {
        document.querySelectorAll('#cashTransactionForm input, #cashTransactionForm select, #cashTransactionForm textarea, .btn-lookup').forEach(el => {
            el.disabled = true;
        });
    }

    function enableFormControls() {
        document.querySelectorAll('#cashTransactionForm input, #cashTransactionForm select, #cashTransactionForm textarea, .btn-lookup').forEach(el => {
            if (el.readOnly) return;
            el.disabled = false;
        });
    }

    function updateActionButtonsState(activeAction) {
        document.querySelectorAll('.btn-action[data-action]').forEach(btn => {
            const action = btn.dataset.action;

            if (['view-all', 'denomination', 'print', 'teller-balance', 'account-info'].includes(action)) {
                btn.disabled = false;
                return;
            }

            if (activeAction === 'Add' || activeAction === 'Edit') {
                btn.disabled = !['save', 'cancel'].includes(action);
                if (action === 'save') btn.classList.add('underline');
                else btn.classList.remove('underline');
            } else {
                btn.disabled = !['add', 'edit', 'delete', 'view'].includes(action);
                btn.classList.remove('underline');
            }
        });
    }

    function setStatus(msg, className) {
        const el = document.getElementById('statusMessage');
        // Validation / flow issues should surface as warning toasts.
        if ((className || '').includes('text-danger') || (className || '').includes('text-warning')) {
            showToast(msg, 'warning');
        }
        if (!el) return;
        el.textContent = msg;
        el.className = className || '';
    }

    // Initialization
    document.addEventListener('DOMContentLoaded', function () {
        wireActionButtons();
        wireMoneyFields();
        wireDatePickerButtons();

        // Default state: View mode (Save/Cancel disabled).
        disableFormControls();
        updateActionButtonsState('View');
        console.log('Cash Transaction - Basic Wiring Initialized');
    });
})();
