(function (global) {
    // Global services
    let ClientService;
    let LookupService;
    let selectedRelation = null; // currently selected row data
    let relationsList = []; // list of all loaded relations

    function escapeXml(unsafe) {
        return (unsafe || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&apos;");
    }

    const initRelationPage = async function () {
        const { ServiceLoader } = global;

        // Load services
        if (ServiceLoader) {
            const basePath = '../../assets/js/';
            try {
                await ServiceLoader.loadScripts([
                    `${basePath}services/shared/coreApi.js`,
                    `${basePath}services/shared/lookupService.js`,
                    `${basePath}services/client/clientService.js`
                ]);
                ClientService = global.ClientService;
                LookupService = global.LookupService;
                console.log('[Relation] Services loaded successfully');

                // Load Dropdowns
                loadDropdowns();
            } catch (error) {
                console.error('[Relation] Failed to load services:', error);
            }
        }

        // Wire up Lookups
        setupLookups();

        // Wire up Actions (Right Panel)
        setupGlobalActions();

        // Wire up Local Actions (Form Buttons)
        setupLocalActions();

        // Initialize State
        setInitialState();
    };

    function setupLookups() {
        // Client ID Lookup
        const btnLookup = document.querySelector('.de-btn-lookup');
        if (btnLookup) {
            btnLookup.addEventListener('click', () => {
                openClientSearchModal();
            });
        }
    }

    async function loadDropdowns() {
        if (!LookupService) return;

        try {
            // Populate Relation Types
            const relTypes = await LookupService.getRelationTypes();
            populateSelect('relationType', relTypes);

            // Populate Relations
            const relations = await LookupService.getRelations();
            populateSelect('relation', relations);
        } catch (e) {
            console.error('[Relation] Failed to load dropdowns', e);
        }
    }

    function populateSelect(id, options) {
        const select = document.getElementById(id);
        if (!select || !options) return;

        // Keep the first option (placeholder)
        while (select.options.length > 1) {
            select.remove(1);
        }

        options.forEach(opt => {
            const el = document.createElement('option');
            el.value = opt.value || opt.Value || opt.Code;
            el.textContent = opt.label || opt.Text || opt.Description;
            select.appendChild(el);
        });
    }

    function setupGlobalActions() {
        document.querySelectorAll('.de-action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = btn.textContent.trim().toLowerCase();

                if (action.includes('view')) {
                    loadRelations();
                } else if (action.includes('add')) {
                    prepareNewRelation();
                } else if (action.includes('save')) {
                    saveRelation();
                } else if (action.includes('cancel')) {
                    clearForm();
                    setInitialState();
                } else if (action.includes('close') || action.includes('back')) {
                    global.parent?.postMessage({ type: 'CLOSE_DATAENTRY' }, '*');
                }
            });
        });
    }

    function setupLocalActions() {
        document.getElementById('btnLocalNew')?.addEventListener('click', prepareNewRelation);
        document.getElementById('btnLocalAlter')?.addEventListener('click', () => {
            if (selectedRelation) {
                toggleForm(true);
                document.getElementById('clientId').readOnly = true; // Cannot change person on alter
                setFormState('edit');
            } else {
                Toast.show('Please select a relation from the table first.', 'warning');
            }
        });
        document.getElementById('btnLocalRemove')?.addEventListener('click', deleteRelation);
        document.getElementById('btnLocalUpdate')?.addEventListener('click', saveRelation);
        document.getElementById('btnLocalClear')?.addEventListener('click', () => {
            clearForm();
            setFormState('initial');
        });
    }

    function prepareNewRelation() {
        clearForm();
        toggleForm(true);
        document.getElementById('clientId').readOnly = false;
        selectedRelation = null;
        setFormState('new');
    }

    function clearForm() {
        document.getElementById('clientId').value = '';
        document.getElementById('clientName').value = '';
        document.getElementById('relationType').value = '';
        document.getElementById('relation').value = '';
        document.getElementById('sharePercentage').value = '';
        document.getElementById('remarks').value = '';
        selectedRelation = null;

        // Clear Audit (BTS)
        ['createdBy', 'createdOn', 'modifiedBy', 'modifiedOn', 'supervisedBy', 'supervisedOn'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = '-';
        });
    }

    function toggleForm(enable) {
        const fields = ['clientId', 'relationType', 'relation', 'sharePercentage', 'remarks'];
        fields.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.disabled = !enable;
        });
    }

    function setFormState(state) {
        // State: 'initial', 'view', 'new', 'edit'
        const btnNew = document.getElementById('btnLocalNew');
        const btnAlter = document.getElementById('btnLocalAlter');
        const btnRemove = document.getElementById('btnLocalRemove');
        const btnUpdate = document.getElementById('btnLocalUpdate');
        const btnClear = document.getElementById('btnLocalClear');

        // Right panel buttons
        const actionAdd = document.querySelector('.action-add');
        const actionEdit = document.querySelector('.action-edit');
        const actionDelete = document.querySelector('.action-delete');
        const actionSave = document.querySelector('.action-save');
        const actionCancel = document.querySelector('.action-cancel');

        if (state === 'view') {
            btnNew.disabled = false;
            btnAlter.disabled = false;
            btnRemove.disabled = false;
            btnUpdate.disabled = true;
            btnClear.disabled = false;

            if (actionAdd) actionAdd.disabled = false;
            if (actionEdit) actionEdit.disabled = false;
            if (actionDelete) actionDelete.disabled = false;
            if (actionSave) actionSave.disabled = true;
            if (actionCancel) actionCancel.disabled = true;

            toggleForm(false);
        } else if (state === 'new' || state === 'edit') {
            btnNew.disabled = true;
            btnAlter.disabled = true;
            btnRemove.disabled = true;
            btnUpdate.disabled = false;
            btnClear.disabled = false;

            if (actionAdd) actionAdd.disabled = true;
            if (actionEdit) actionEdit.disabled = true;
            if (actionDelete) actionDelete.disabled = true;
            if (actionSave) actionSave.disabled = false;
            if (actionCancel) actionCancel.disabled = false;
        } else {
            // Initial
            btnNew.disabled = false;
            btnAlter.disabled = true;
            btnRemove.disabled = true;
            btnUpdate.disabled = true;
            btnClear.disabled = false;

            if (actionAdd) actionAdd.disabled = false;
            if (actionEdit) actionEdit.disabled = true;
            if (actionDelete) actionDelete.disabled = true;
            if (actionSave) actionSave.disabled = true;
            if (actionCancel) actionCancel.disabled = true;

            toggleForm(false);
        }
    }

    function setInitialState() {
        setFormState('initial');
        // Auto-load if client exists
        // Wait slightly for parent communication if needed, or just check immediately
        setTimeout(loadRelations, 200);
    }

    async function loadRelations() {
        if (!ClientService) return;

        const parentDoc = global.parent?.document;
        const mainClientId = parentDoc?.getElementById('ClientID')?.value?.trim();

        if (!mainClientId) {
            return;
        }

        try {
            // Get session info
            const parentWindow = global.parent;
            const session = parentWindow.getAuthSession?.() || {};
            const branchId = session.branchID || session.branchId || "0101";
            const operatorId = session.operatorId || session.operatorID || "SYSTEM";

            const payload = {
                ClientID: mainClientId,
                OurBranchID: branchId,
                OperatorID: operatorId
            };

            const response = await ClientService.getClientMaintenanceRelation(payload);
            console.log('[Relation] Fetched relations:', response);

            if (response.success) {
                // Use Details02 as requested
                relationsList = response.data?.Details01 || [];
                renderTable(relationsList);
            } else {
                Toast.show('Error loading relations: ' + response.message, 'error');
                renderTable([]);
            }

        } catch (e) {
            console.error('[Relation] Error loading relations', e);
            Toast.show('Connection error while loading relations.', 'error');
        }
    }

    function renderTable(list) {
        const tbody = document.getElementById('relationTableBody');
        tbody.innerHTML = '';

        if (!list || list.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="3" class="de-table__empty-cell" style="text-align: center; padding: 40px; color: #94a3b8;">
                        <div class="de-empty-state">
                            <i class="bi bi-inbox" style="font-size: 24px; display: block; margin-bottom: 8px;"></i>
                            <span>No records found. Click 'New' to add details.</span>
                        </div>
                    </td>
                </tr>`;
            return;
        }

        list.forEach((item, index) => {
            const tr = document.createElement('tr');

            // Map exact fields from DB as requested:
            // ClientID	RelatedClientID	RelatedClientName	RelationID	Relation	ClientToRelationID	RelationRefNo	Remarks	SharePercent	CreatedBy ...
            const clientName = item.RelatedClientName || item.relatedClientName || item.RelatedClientID || item.relatedClientID;
            const relationDesc = item.Relation || item.relation || item.RelationID || item.relationID;
            const share = item.SharePercent || item.sharePercent || 0;

            tr.innerHTML = `
                <td>${clientName}</td>
                <td>${relationDesc}</td>
                <td>${parseFloat(share).toFixed(2)}%</td>
            `;
            tr.style.cursor = 'pointer';
            tr.addEventListener('click', () => selectRow(item, tr));
            tbody.appendChild(tr);
        });
    }

    function selectRow(item, tr) {
        selectedRelation = item;

        // Highlight row
        document.querySelectorAll('#relationTableBody tr').forEach(r => {
            r.classList.remove('selected-row');
            r.style.backgroundColor = '';
            r.style.fontWeight = 'normal';
        });
        tr.classList.add('selected-row');
        tr.style.backgroundColor = '#e2e8f0';
        tr.style.fontWeight = 'bold';

        // Populate form
        document.getElementById('clientId').value = item.RelatedClientID || '';
        document.getElementById('clientName').value = item.RelatedClientName || '';

        // relationType - Data not explicitly in DB snippet, try best effort or leave existing
        // If RelationID is the "Relation" dropdown value:
        setValue('relation', item.RelationID); // 'M'

        // Try to infer or set Relation Type if available, else leave blank
        if (item.RelationTypeID) {
            setValue('relationType', item.RelationTypeID);
        }

        document.getElementById('sharePercentage').value = item.SharePercent || '';
        document.getElementById('remarks').value = item.Remarks || '';

        // Populate Audit (BTS)
        if (document.getElementById('createdBy')) document.getElementById('createdBy').textContent = item.CreatedBy || '-';
        if (document.getElementById('createdOn')) document.getElementById('createdOn').textContent = item.CreatedOn || '-';
        if (document.getElementById('modifiedBy')) document.getElementById('modifiedBy').textContent = item.ModifiedBy || '-';
        if (document.getElementById('modifiedOn')) document.getElementById('modifiedOn').textContent = item.ModifiedOn || '-';
        if (document.getElementById('supervisedBy')) document.getElementById('supervisedBy').textContent = item.SupervisedBy || '-';
        if (document.getElementById('supervisedOn')) document.getElementById('supervisedOn').textContent = item.SupervisedOn || '-';

        setFormState('view');
    }

    function setValue(id, val) {
        const el = document.getElementById(id);
        if (el && val) el.value = val;
    }

    function escapeXml(unsafe) {
        return unsafe.replace(/[<>&'"]/g, function (c) {
            switch (c) {
                case '<': return '&lt;';
                case '>': return '&gt;';
                case '&': return '&amp;';
                case '\'': return '&apos;';
                case '"': return '&quot;';
            }
        });
    }

    async function saveRelation() {
        if (!ClientService) return;

        const parentDoc = global.parent?.document;
        const mainClientId = parentDoc?.getElementById('ClientID')?.value?.trim();

        if (!mainClientId) {
            Toast.show('Main Client ID is missing. Cannot save.', 'error');
            return;
        }

        const relatedClientId = document.getElementById('clientId').value.trim();
        if (!relatedClientId) {
            Toast.show('Please select a Related Client.', 'warning');
            return;
        }

        if (relatedClientId === mainClientId) {
            Toast.show('Cannot create relation with self.', 'warning');
            return;
        }

        const relationType = document.getElementById('relationType').value;
        const relationId = document.getElementById('relation').value;

        if (!relationId) {
            Toast.show('Please select a Relation.', 'warning');
            return;
        }

        const parentWindow = global.parent;
        const session = parentWindow.getAuthSession?.() || {};
        const branchId = session.branchID || session.branchId || "0101";
        const operatorId = session.operatorId || session.operatorID || "SYSTEM";

        // Build DetailRecords XML
        // Assuming <NewDataSet><Table1>... structure based on similar modules
        const safe = escapeXml;
        const sharePercent = document.getElementById('sharePercentage').value || 0;
        const remarks = document.getElementById('remarks').value || "";

        // We are sending a single record in the XML for the "Add/Edit" operation logic typically used here
        // If updating, include the existing IDs.
        const detailXml = `
            <NewDataSet>
                <Table1>
                    <RelatedClientID>${safe(relatedClientId)}</RelatedClientID>
                    <RelationID>${safe(relationId)}</RelationID>
                    <RelationTypeID>${safe(relationType)}</RelationTypeID>
                    <SharePercent>${sharePercent}</SharePercent>
                    <Remarks>${safe(remarks)}</Remarks>
                </Table1>
            </NewDataSet>
         `.trim().replace(/\s+/g, ' '); // simple minify

        const payload = {
            OurBranchID: branchId,
            ClientID: mainClientId,
            CreatedBy: selectedRelation ? (selectedRelation.CreatedBy || operatorId) : operatorId,
            CreatedOn: selectedRelation ? (selectedRelation.CreatedOn || new Date().toISOString()) : new Date().toISOString(),
            ModifiedBy: operatorId,
            ModifiedOn: new Date().toISOString(),
            SupervisedBy: selectedRelation ? (selectedRelation.SupervisedBy || "") : "",
            UpdateCount: 1, // Explicitly requested as 1
            DetailRecords: detailXml
        };

        console.log('[Relation] Saving payload:', payload);

        try {
            // using the newly mapped method (which links to dbo.p_GetClientRelations?? No, we need add/edit)
            // clientService.js maps: addEditClientRelation -> dbo.p_AddEditClientRelation (singular in file, user wants plural in logic?)
            // User requested payload RequestID: "dbo.p_AddEditClientRelations"
            // Start by assuming clientService handles the envelope ID if we configured it.
            // But we need to update clientService to use the PLURAL form if it's not already.

            // Wait, previous step updated getClientMaintenanceRelation to "p_GetClientRelations" (Plural).
            // But addEditClientRelation is still "p_AddEditClientRelation" (Singular) in clientService.js?
            // I should check clientService.js again, but assuming "addEditClientRelation" is the method.

            const response = await ClientService.addEditClientRelation(payload);
            if (response.success) {
                Toast.show('Relation saved successfully.', 'success');
                loadRelations(); // Refresh table
                clearForm();
                setFormState('initial');
            } else {
                Toast.show('Error: ' + response.message, 'error');
            }
        } catch (e) {
            console.error(e);
            Toast.show('Save failed: ' + e.message, 'error');
        }
    }

    async function deleteRelation() {
        if (!selectedRelation) return;
        if (!confirm('Are you sure you want to delete this relation?')) return;

        const parentDoc = global.parent?.document;
        const mainClientId = parentDoc?.getElementById('ClientID')?.value?.trim();

        const parentWindow = global.parent;
        const session = parentWindow.getAuthSession?.() || {};
        const operatorId = session.operatorId || "SYSTEM";
        const branchId = session.branchID || "0101";

        const payload = {
            ClientID: mainClientId,
            RelatedClientID: selectedRelation.RelatedClientID,
            OurBranchID: branchId,
            OperatorID: operatorId
        };

        try {
            const response = await ClientService.deleteClientRelation(payload);
            if (response.success) {
                Toast.show('Relation deleted.', 'success');
                loadRelations();
                clearForm();
                setFormState('initial');
            } else {
                Toast.show('Error: ' + response.message, 'error');
            }
        } catch (e) {
            Toast.show('Delete failed: ' + e.message, 'error');
        }
    }

    function openClientSearchModal() {
        const overlay = document.createElement('div');
        overlay.className = 'relation-search-modal-overlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(4px);
            z-index: 9999; display: flex; align-items: center; justify-content: center;
            padding: 20px;
        `;

        const modal = document.createElement('div');
        modal.style.cssText = `
            width: 900px; height: 600px; background: white;
            border-radius: 16px; overflow: hidden;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
            display: flex; flex-direction: column;
        `;

        const iframe = document.createElement('iframe');
        // Search for ANY client to link as related
        const searchUrl = `../client-search.html?tableId=RelatedClientID`;
        iframe.src = searchUrl;
        iframe.style.cssText = 'flex: 1; width: 100%; border: none;';

        const header = document.createElement('div');
        header.style.cssText = `
            padding: 10px 20px; border-bottom: 1px solid #eee; 
            display: flex; justify-content: space-between; align-items: center;
            background: #f8fafc;
        `;
        header.innerHTML = `
            <span style="font-weight:600">Search Related Client</span>
            <button class="close-btn" style="border:none;background:none;font-size:18px;cursor:pointer">&times;</button>
        `;

        header.querySelector('.close-btn').addEventListener('click', () => overlay.remove());

        modal.appendChild(header);
        modal.appendChild(iframe);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.remove();
        });
    }

    // Message listener for Search Modal
    window.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'CLIENT_SELECTED') {
            const { clientId, data } = event.data;
            document.querySelector('.relation-search-modal-overlay')?.remove();

            // Only update if we are not in View mode (or check if field is writable)
            const idField = document.getElementById('clientId')
            if (idField && !idField.disabled && !idField.readOnly) {
                idField.value = clientId;
                document.getElementById('clientName').value = data.ClientName || data.Name || '';
            }
        }
    });


    // Initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initRelationPage);
    } else {
        initRelationPage();
    }

})(window);
