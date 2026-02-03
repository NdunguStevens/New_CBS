
(function () {
    async function ensureFixedAssetsService() {
        if (window.FixedAssetsService) return window.FixedAssetsService;
        if (window.ServiceLoader?.loadFixedAssetsService) {
            await window.ServiceLoader.loadFixedAssetsService();
            return window.FixedAssetsService;
        }
        return null;
    }

    const CoreApi = window.CoreApi;

    // Wait for FixedAssetsService before continuing
    (async function initMain() {
        const FixedAssetsService = await ensureFixedAssetsService();
        if (!FixedAssetsService) {
            console.error('FixedAssetsService is not loaded.');
            return;
        }

        // ...existing code below, wrapped in this async IIFE...
        // (Move all code below this point into this function, adjusting references as needed)

        const byId = (id) => document.getElementById(id);
        // ...existing code...
        // (Move all code from after the original FixedAssetsService check to here)
        // ...
        // At the end, call init();
        init();
    })();

    const byId = (id) => document.getElementById(id);

    const fields = {
        assetType: byId('assetType'),
        assetSubType: byId('assetSubType'),
        description: byId('description'),
        createdBy: byId('createdBy'),
        createdOn: byId('createdOn'),
        modifiedBy: byId('modifiedBy'),
        modifiedOn: byId('modifiedOn'),
        supervisedBy: byId('supervisedBy'),
        supervisedOn: byId('supervisedOn')
    };

    // State management
    const MODES = { VIEW: 'view', ADD: 'add', EDIT: 'edit' };
    let mode = MODES.VIEW;
    let currentRecord = null;
    let currentUpdateCount = 0; // Track UpdateCount from fetched record

    const isActionButton = (target) => {
        const btn = target?.closest('.cm-shell__action');
        if (!btn) return null;
        if (btn.classList.contains('btn-view')) return { btn, text: 'view' };
        if (btn.classList.contains('btn-add')) return { btn, text: 'add' };
        if (btn.classList.contains('btn-edit')) return { btn, text: 'edit' };
        if (btn.classList.contains('btn-delete')) return { btn, text: 'delete' };
        if (btn.classList.contains('btn-save')) return { btn, text: 'save' };
        if (btn.classList.contains('btn-cancel')) return { btn, text: 'cancel' };
        const text = (btn.textContent || '').trim().toLowerCase();
        return { btn, text };
    };

    const setValue = (el, value) => {
        if (!el) return;
        el.value = value == null ? '' : String(value);
    };

    const getFirstDefined = (obj, keys) => {
        if (!obj) return undefined;
        for (const key of keys) {
            if (obj[key] !== undefined && obj[key] !== null) return obj[key];
        }
        return undefined;
    };

    function setToast(message, variant = "info") {
        const toast = document.getElementById("faToast");
        if (!toast) {
            console.log(`[FixedAssetSubType] Toast (${variant}): ${message}`);
            return;
        }
        toast.textContent = message;
        toast.className = `fa-alert show ${variant}`;
        window.setTimeout(() => toast.classList.remove("show"), 5000);
    }

    const setButtonDisabled = (btn, disabled) => {
        if (!btn) return;
        btn.disabled = Boolean(disabled);
    };

    const setFormDisabled = (disabled, { keepAssetTypeEnabled = true } = {}) => {
        const editableEls = [
            fields.assetType,
            fields.assetSubType,
            fields.description
        ].filter(Boolean);

        for (const el of editableEls) {
            if (!el) continue;
            if (keepAssetTypeEnabled && (el === fields.assetType || el === fields.assetSubType)) {
                el.disabled = false;
            } else {
                el.disabled = Boolean(disabled);
            }
        }
    };

    const updateActionState = () => {
        const hasRecord = Boolean(currentRecord);

        const viewBtn = document.querySelector('.btn-view');
        const addBtn = document.querySelector('.btn-add');
        const editBtn = document.querySelector('.btn-edit');
        const deleteBtn = document.querySelector('.btn-delete');
        const saveBtn = document.querySelector('.btn-save');
        const cancelBtn = document.querySelector('.btn-cancel');

        if (mode === MODES.ADD) {
            setFormDisabled(false);
            setButtonDisabled(viewBtn, false);
            setButtonDisabled(addBtn, false);
            setButtonDisabled(editBtn, true);
            setButtonDisabled(deleteBtn, true);
            setButtonDisabled(saveBtn, false);
            setButtonDisabled(cancelBtn, false);
            return;
        }

        if (mode === MODES.EDIT) {
            setFormDisabled(false, { keepAssetTypeEnabled: false });
            if (fields.assetType) fields.assetType.disabled = true;
            if (fields.assetSubType) fields.assetSubType.disabled = true;
            setButtonDisabled(viewBtn, false);
            setButtonDisabled(addBtn, false);
            setButtonDisabled(editBtn, false);
            setButtonDisabled(deleteBtn, false);
            setButtonDisabled(saveBtn, false);
            setButtonDisabled(cancelBtn, false);
            return;
        }

        // View Mode
        setFormDisabled(true, { keepAssetTypeEnabled: true });
        setButtonDisabled(cancelBtn, false);
        setButtonDisabled(saveBtn, true);

        if (hasRecord) {
            setButtonDisabled(viewBtn, false);
            setButtonDisabled(addBtn, false);
            setButtonDisabled(editBtn, false);
            setButtonDisabled(deleteBtn, false);
        } else {
            setButtonDisabled(viewBtn, false);
            setButtonDisabled(addBtn, false);
            setButtonDisabled(editBtn, true);
            setButtonDisabled(deleteBtn, true);
        }
    };

    const clearForm = () => {
        Object.values(fields).forEach(field => {
            if (field) field.value = '';
        });
        if (fields.assetType) fields.assetType.selectedIndex = 0;
    };

    // Helper to populate select
    const populateSelect = (selectEl, items, valueKey, textKey) => {
        if (!selectEl) return;
        const currentVal = selectEl.value;
        selectEl.innerHTML = '<option value="">--Select--</option>';
        if (!items || !Array.isArray(items)) return;

        items.forEach(item => {
            const opt = document.createElement('option');
            opt.value = item[valueKey] || '';
            opt.textContent = item[textKey] || item[valueKey] || '';
            selectEl.appendChild(opt);
        });

        // Restore if possible
        if (currentVal) selectEl.value = currentVal;
    };

    // Load Asset Types for dropdown
    const loadAssetTypes = async () => {
        if (!window.CustomCodesLookupService) {
            console.error('CustomCodesLookupService is not loaded.');
            return;
        }

        try {
            // Using CustomCodesLookupService to fetch 'FixedAssetTypeID'
            // Response format: {Details: [{SubCodeID, CodeDescription, DisplayOrder}...]}
            const response = await window.CustomCodesLookupService.getCustomCodeOptions('FixedAssetTypeID');

            const selectEl = fields.assetType;
            selectEl.innerHTML = '<option value="">--Select--</option>';

            // Handle response - could be direct array or wrapped in Details
            const items = Array.isArray(response) ? response : (response && response.Details) || [];

            if (items && items.length > 0) {
                items.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.SubCodeID || item.value;
                    option.textContent = item.CodeDescription || item.label;
                    selectEl.appendChild(option);
                });
            } else {
                console.warn('[FixedAssetSubType] No options returned for FixedAssetTypeID');
            }

        } catch (e) {
            console.error('Failed to load Asset Types via CustomCodesLookupService', e);
        }
    };

    const populateForm = (record) => {
        if (!record) return;

        currentRecord = record;
        currentUpdateCount = record.UpdateCount ?? 0;
        console.log('[FixedAssetSubType] UpdateCount from fetched record:', currentUpdateCount);

        const assetTypeEl = document.getElementById('assetType');
        const assetSubTypeEl = document.getElementById('assetSubType');
        const descriptionEl = document.getElementById('description');
        const createdByEl = document.getElementById('createdBy');
        const createdOnEl = document.getElementById('createdOn');
        const modifiedByEl = document.getElementById('modifiedBy');
        const modifiedOnEl = document.getElementById('modifiedOn');
        const supervisedByEl = document.getElementById('supervisedBy');
        const supervisedOnEl = document.getElementById('supervisedOn');

        if (assetTypeEl) assetTypeEl.value = record.FixedAssetTypeID || '';
        if (assetSubTypeEl) assetSubTypeEl.value = record.FixedAssetSubTypeID || '';
        if (descriptionEl) descriptionEl.value = record.Description || '';
        if (createdByEl) createdByEl.value = record.CreatedBy || '';
        if (createdOnEl) createdOnEl.value = record.CreatedOn || '';
        if (modifiedByEl) modifiedByEl.value = record.ModifiedBy || '';
        if (modifiedOnEl) modifiedOnEl.value = record.ModifiedOn || '';
        if (supervisedByEl) supervisedByEl.value = record.SupervisedBy || '';
        if (supervisedOnEl) supervisedOnEl.value = record.SupervisedOn || '';
    };

    const getOperatorId = () => {
        try {
            const session = window.AuthService?.getSession?.();
            return session?.operatorId || session?.operatorID || 'CSADM';
        } catch {
            return 'CSADM';
        }
    };

    const formatDateTime = (date) => {
        const d = date || new Date();
        const pad = n => n.toString().padStart(2, '0');
        return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    };

    // View Action
    const handleView = async (e) => {
        e.preventDefault();
        console.log('[FixedAssetSubType] View clicked');

        // Get field values dynamically to ensure DOM is ready
        const assetTypeID = document.getElementById('assetType')?.value || '';
        const assetSubTypeID = document.getElementById('assetSubType')?.value || '';

        console.log('[FixedAssetSubType] Selected values:', { assetTypeID, assetSubTypeID });

        // Validate that at least one field is provided
        if (!assetTypeID && !assetSubTypeID) {
            alert('Please select at least one field to search.');
            return;
        }

        // If only sub-type is provided, we need type too for meaningful search
        if (!assetTypeID && assetSubTypeID) {
            alert('Please select a Fixed Asset Type when searching by Sub Type.');
            return;
        }

        const requestData = {
            BankID: window.Environment?.bankId || '00',
            OurBranchID: window.Environment?.branchId || '0101',
            FixedAssetTypeID: assetTypeID,
            FixedAssetSubTypeID: assetSubTypeID,
            OperatorID: getOperatorId()
        };

        console.log('[FixedAssetSubType] Request data:', requestData);

        try {
            let response = await FixedAssetsService.getFASubTypes(requestData);
            console.log('[FixedAssetSubType] Full response:', response);

            // If no records found with both parameters, try with just one parameter
            if (response && response.success && (!response.data.Details01 || response.data.Details01.length === 0)) {
                if (assetTypeID && assetSubTypeID) {
                    console.log('[FixedAssetSubType] No records found with both IDs, trying with just FixedAssetTypeID');
                    const typeOnlyRequest = {
                        BankID: window.Environment?.bankId || '01',
                        OurBranchID: window.Environment?.branchId || '0101',
                        FixedAssetTypeID: assetTypeID,
                        FixedAssetSubTypeID: '',
                        OperatorID: getOperatorId()
                    };
                    response = await FixedAssetsService.getFASubTypes(typeOnlyRequest);
                    console.log('[FixedAssetSubType] Response with type only:', response);
                }
            }

            if (response && response.success) {
                const details01 = response.data.Details01 || [];
                console.log('[FixedAssetSubType] Details01:', details01);

                if (details01.length > 0) {
                    const record = details01[0];
                    console.log('[FixedAssetSubType] Record to populate:', record);
                    populateForm(record);
                    mode = MODES.VIEW;
                    updateActionState();
                    setToast('Record loaded successfully.', 'success');
                } else {
                    console.warn('[FixedAssetSubType] No records found in Details01');
                    currentRecord = null;
                    currentUpdateCount = 0;
                    setToast("Record doesn't exist.", 'warning');
                    updateActionState();
                }
            } else {
                console.error('[FixedAssetSubType] Response not successful:', response);
                setToast(response?.message || 'Error fetching data', 'danger');
            }
        } catch (err) {
            console.error('[FixedAssetSubType] Error:', err);
            setToast('An unexpected error occurred.', 'danger');
        }
    };

    // Add Action
    const handleAdd = (e) => {
        e.preventDefault();
        console.log('[FixedAssetSubType] Add clicked');

        const preservedAssetType = fields.assetType?.value || '';
        const preservedAssetSubType = fields.assetSubType?.value || '';

        mode = MODES.ADD;
        currentRecord = null;
        currentUpdateCount = 0; // Reset for new record
        clearForm();

        // Restore preserved values
        if (fields.assetType && preservedAssetType) fields.assetType.value = preservedAssetType;
        if (fields.assetSubType && preservedAssetSubType) fields.assetSubType.value = preservedAssetSubType;

        updateActionState();
        setToast('Add mode active', 'info');
    };

    // Edit Action
    const handleEdit = (e) => {
        e.preventDefault();
        console.log('[FixedAssetSubType] Edit clicked');

        if (!currentRecord) {
            setToast('Load a record first (click View), then Edit.', 'warning');
            return;
        }

        mode = MODES.EDIT;
        updateActionState();
        setToast('Edit mode active', 'info');
    };

    // Save Action
    const handleSave = async (e) => {
        e.preventDefault();
        console.log('[FixedAssetSubType] Save clicked');

        if (mode === MODES.VIEW) {
            setToast('Switch to Add/Edit before saving.', 'warning');
            return;
        }

        const assetTypeID = fields.assetType?.value?.trim() || '';
        const assetSubTypeID = fields.assetSubType?.value?.trim() || '';

        if (!assetTypeID) {
            setToast('Fixed Asset Type is required.', 'warning');
            return;
        }
        if (!assetSubTypeID) {
            setToast('Fixed Asset Sub Type is required.', 'warning');
            return;
        }

        const now = new Date();
        const requestData = {
            BankID: window.Environment?.bankId || '00',
            FixedAssetTypeID: assetTypeID,
            FixedAssetSubTypeID: assetSubTypeID,
            Description: fields.description?.value?.trim() || '',
            CreatedBy: mode === MODES.ADD ? getOperatorId() : (fields.createdBy?.value || ''),
            CreatedOn: mode === MODES.ADD ? formatDateTime(now) : (fields.createdOn?.value || ''),
            ModifiedBy: mode === MODES.EDIT ? getOperatorId() : '',
            ModifiedOn: mode === MODES.EDIT ? formatDateTime(now) : '',
            SupervisedBy: fields.supervisedBy?.value || '',
            NewRecord: mode === MODES.ADD ? 1 : currentUpdateCount // Use 1 for new records, UpdateCount for edits
        };

        console.log('[FixedAssetSubType] Save request data:', requestData);

        try {
            const response = await FixedAssetsService.addEditFASubTypes(requestData);
            console.log('[FixedAssetSubType] Save response:', response);

            if (response && response.success) {
                setToast('Record saved successfully.', 'success');
                clearForm();
                currentRecord = null;
                currentUpdateCount = 0;
                mode = MODES.VIEW;
                updateActionState();
            } else {
                setToast(response?.message || 'Failed to save record.', 'danger');
            }
        } catch (err) {
            console.error('[FixedAssetSubType] Save error:', err);
            setToast('Error saving record.', 'danger');
        }
    };

    // Delete Action
    const handleDelete = async (e) => {
        e.preventDefault();
        console.log('[FixedAssetSubType] Delete clicked');

        if (!currentRecord) {
            setToast('No record loaded to delete.', 'warning');
            return;
        }

        const assetTypeID = fields.assetType?.value?.trim() || '';
        const assetSubTypeID = fields.assetSubType?.value?.trim() || '';

        if (!assetTypeID || !assetSubTypeID) {
            setToast('No record selected to delete.', 'warning');
            return;
        }

        if (!confirm(`Are you sure you want to delete Sub Type: ${assetSubTypeID}?`)) {
            return;
        }

        const requestData = {
            BankID: window.Environment?.bankId || '00',
            FixedAssetTypeID: assetTypeID,
            FixedAssetSubTypeID: assetSubTypeID,
            NewRecord: currentUpdateCount // Use UpdateCount from fetched record
        };

        console.log('[FixedAssetSubType] Delete request data:', requestData);

        try {
            const response = await FixedAssetsService.deleteFASubTypes(requestData);
            console.log('[FixedAssetSubType] Delete response:', response);

            if (response && response.success) {
                setToast('Record deleted successfully.', 'success');
                clearForm();
                currentRecord = null;
                currentUpdateCount = 0;
                mode = MODES.VIEW;
                updateActionState();
            } else {
                setToast(response?.message || 'Failed to delete record.', 'danger');
            }
        } catch (err) {
            console.error('[FixedAssetSubType] Delete error:', err);
            setToast('Error deleting record.', 'danger');
        }
    };

    // Cancel Action
    const handleCancel = (e) => {
        e.preventDefault();
        console.log('[FixedAssetSubType] Cancel clicked');

        // If editing, revert to last loaded data
        if (mode === MODES.EDIT && currentRecord) {
            populateForm(currentRecord);
            mode = MODES.VIEW;
            setToast('Edit cancelled. Record restored.', 'info');
            updateActionState();
            return;
        }

        // Otherwise, clear form
        clearForm();
        currentRecord = null;
        currentUpdateCount = 0;
        mode = MODES.VIEW;
        setToast('Screen cleared.', 'success');
        updateActionState();
    };

    const init = async () => {
        await loadAssetTypes();

        // Centralized Click Handler
        document.addEventListener('click', async (e) => {
            const action = isActionButton(e.target);
            if (!action) return;
            if (action.btn.disabled) return;
            e.preventDefault();

            if (action.text === 'view') {
                handleView(e);
                return;
            }
            if (action.text === 'add') {
                handleAdd(e);
                return;
            }
            if (action.text === 'edit' || action.text === 'update') {
                handleEdit(e);
                return;
            }
            if (action.text === 'save') {
                handleSave(e);
                return;
            }
            if (action.text === 'cancel') {
                handleCancel(e);
                return;
            }
            if (action.text === 'delete') {
                handleDelete(e);
                return;
            }
        });

        // Set initial state
        updateActionState();
    };

    init();

})();
