/**
 * Cost Center Module - JavaScript
 * Wires UI actions to CostCenterService (OldAPI stored procedures)
 */

(async function () {
    'use strict';

    console.log('cost-center.js loaded (v=20260122)');

    // Load dependencies
    const { ServiceLoader } = window;
    if (!ServiceLoader) {
        console.error('ServiceLoader not found. Ensure serviceLoader.js is included before cost-center.js');
        return;
    }

    await ServiceLoader.loadCore();
    await ServiceLoader.loadCostCenterService();
    await ServiceLoader.loadSearchService();

    const CostCenterService = window.CostCenterService;
    const SearchService = window.SearchService;
    console.log('CostCenterService loaded:', !!CostCenterService);
    console.log('SearchService loaded:', !!SearchService);

    /**
     * Initialize button event listeners
     */
    function initializeButtons() {
        const buttons = document.querySelectorAll('.btn-action');
        
        buttons.forEach(button => {
            button.addEventListener('click', function() {
                const action = this.getAttribute('data-action');
                handleActionButtonClick(action);
            });
        });
    }

    /**
     * Handle action button clicks
     */
    async function handleActionButtonClick(action) {
        console.log('Action clicked:', action);

        const branchId = document.getElementById('BranchID')?.value || '';
        const costCenterId = document.getElementById('CostCenterID')?.value || '';
        const name = document.getElementById('Name')?.value || '';
        const status = document.getElementById('Status')?.value || '';
        
        switch(action) {
            case 'view':
                await handleView(branchId, costCenterId);
                break;
            case 'add':
                handleAdd();
                break;
            case 'edit':
                handleEdit(costCenterId);
                break;
            case 'delete':
                handleDelete(costCenterId);
                break;
            case 'save':
                handleSave(branchId, costCenterId, name, status);
                break;
            case 'cancel':
                handleCancel();
                break;
            case 'activate':
                handleActivate(costCenterId);
                break;
            default:
                console.log('Unknown action:', action);
        }
    }

    /**
     * Handle View action
     */
    async function handleView(branchId, costCenterId) {
        if (!CostCenterService) {
            showNotification('CostCenterService not loaded', 'error');
            return;
        }

        if (!branchId) {
            showNotification('Branch ID is required', 'warning');
            return;
        }

        if (!costCenterId) {
            showNotification('Please enter CostCenter ID to view', 'warning');
            return;
        }

        // Auto-populate Branch Name if Branch ID is provided
        await populateBranchName(branchId);

        // Auto-populate Cost Center Name if Cost Center ID is provided
        await populateCostCenterName(costCenterId);

        const viewBtn = document.querySelector('.btn-action[data-action="view"]');

        try {
            if (viewBtn) viewBtn.disabled = true;

            showNotification(`Loading Cost Center ${costCenterId}...`, 'info');

            const requestData = {
                OurBranchID: branchId,
                CostCenterID: costCenterId,
                OperatorID: 'CSADM'
            };

            const result = await CostCenterService.getCostCenter(requestData);
            console.log('CostCenterService.getCostCenter result:', result);
            console.log('CostCenterService.getCostCenter data:', result?.data);

            if (!result?.success) {
                showNotification(result?.message || 'Failed to retrieve cost center', 'error');
                return;
            }

            const record = extractFirstRecord(result.data);
            console.log('Extracted record:', record);
            if (!record) {
                clearFormFields();
                showNotification('No data found for the specified CostCenter ID', 'warning');
                return;
            }

            populateForm(record);
            showNotification('Cost center retrieved successfully', 'success');
        } catch (error) {
            console.error('Error viewing cost center:', error);
            showNotification('An error occurred while retrieving cost center data', 'error');
        } finally {
            if (viewBtn) viewBtn.disabled = false;
        }
    }

    function extractFirstRecord(data) {
        if (!data) return null;

        const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

        const isLikelyDataRow = (row) => {
            if (!isObject(row)) return false;
            // Heuristic: cost center procedures usually contain one of these.
            const keys = ['CostCenterID', 'CostCenterName', 'CostCenterDesc', 'Name', 'Status', 'CreatedBy', 'CreatedOn'];
            if (keys.some((k) => row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '')) return true;
            // If it's clearly a status row, skip.
            if (row.ResponseCode !== undefined || row.ResponseMessage !== undefined) return false;
            return false;
        };

        const extractFrom = (value) => {
            if (!value) return null;

            if (Array.isArray(value)) {
                for (const item of value) {
                    if (isLikelyDataRow(item)) return item;
                }
                // If array contains wrappers, search inside them.
                for (const item of value) {
                    const found = extractFrom(item);
                    if (found) return found;
                }
                return null;
            }

            if (!isObject(value)) return null;

            // Direct row object
            if (isLikelyDataRow(value)) return value;

            // Prefer Details01/Details02/... if present
            const detailKeys = Object.keys(value).filter((k) => /^Details\d+$/i.test(k)).sort();
            for (const k of detailKeys) {
                const found = extractFrom(value[k]);
                if (found) return found;
            }

            // Then Details
            if (value.Details !== undefined) {
                const found = extractFrom(value.Details);
                if (found) return found;
            }

            // Shallow scan other properties (common OldAPI wrappers)
            for (const k of Object.keys(value)) {
                if (k === 'Details' || /^Details\d+$/i.test(k)) continue;
                const found = extractFrom(value[k]);
                if (found) return found;
            }

            return null;
        };

        return extractFrom(data);
    }

    function populateForm(record) {
        const setValue = (id, value) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.value = value ?? '-';
        };

        // Keep the ID user typed (don’t overwrite with null)
        if (record.CostCenterID) setValue('CostCenterID', record.CostCenterID);

        // Name field: prefer CostCenter, then others
        const name = record.CostCenter ?? record.CostCenterName ?? record.Name ?? record.CostCenterDesc ?? record.Description ?? '-';
        setValue('Name', name);

        // Status: prefer IsActive, then Status, then StatusName
        let status = record.IsActive;
        if (typeof status === 'boolean') {
            status = status ? 'Active' : 'Inactive';
        } else if (status === undefined || status === null || status === '') {
            status = record.Status ?? record.StatusName;
            if (typeof status === 'boolean') {
                status = status ? 'Active' : 'Inactive';
            }
        }
        setValue('Status', status ?? '-');

        // CreatedBy, ModifiedBy, SupervisedBy: try multiple variations
        const createdBy = record.CreatedBy ?? record.Created_User ?? record.CreatedByUser ?? record.Created ?? '-';
        const modifiedBy = record.ModifiedBy ?? record.Modified_User ?? record.ModifiedByUser ?? record.Modified ?? record.CreatedBy ?? record.Created_User ?? record.CreatedByUser ?? record.Created ?? '-';
        const supervisedBy = record.SupervisedBy ?? record.Supervised_User ?? record.SupervisedByUser ?? record.Supervised ?? '-';
        
        setValue('CreatedBy', createdBy);
        setValue('ModifiedBy', modifiedBy);
        setValue('SupervisedBy', supervisedBy);

        // CreatedOn, ModifiedOn, SupervisedOn: try multiple variations
        const createdOn = record.CreatedOn ?? record.Created_Date ?? record.CreatedAt ?? record.Created ?? '-';
        const modifiedOn = record.ModifiedOn ?? record.Modified_Date ?? record.ModifiedAt ?? record.Modified ?? record.CreatedOn ?? record.Created_Date ?? record.CreatedAt ?? record.Created ?? '-';
        const supervisedOn = record.SupervisedOn ?? record.Supervised_Date ?? record.SupervisedAt ?? record.Supervised ?? '-';
        
        setValue('CreatedOn', createdOn);
        setValue('ModifiedOn', modifiedOn);
        setValue('SupervisedOn', supervisedOn);
        
        // Update activate button text based on status
        updateActivateButtonText();
    }

    /**
     * Handle Add action
     */
    function handleAdd() {
        clearFormFields();
        showNotification('New Cost Center ready for entry', 'success');
        updateActivateButtonText();
    }

    /**
     * Handle Edit action
     */
    function handleEdit(costCenterId) {
        if (!costCenterId) {
            showNotification('Please select a Cost Center to edit', 'warning');
            return;
        }
        showNotification(`Editing Cost Center: ${costCenterId}`, 'info');
        enableFormFields();
    }

    /**
     * Handle Delete action
     */
    async function handleDelete(costCenterId) {
        if (!costCenterId) {
            showNotification('Please select a Cost Center to delete', 'warning');
            return;
        }

        if (!confirm(`Are you sure you want to delete Cost Center: ${costCenterId}?`)) {
            return;
        }

        const branchId = document.getElementById('BranchID')?.value || '';
        const operatorId = 'CSADM';
        const requestData = {
            OurBranchID: branchId,
            CostCenterID: costCenterId,
            OperatorID: operatorId
        };

        try {
            showNotification('Deleting Cost Center...', 'info');
            const result = await CostCenterService.deleteCostCenter(requestData);
            console.log('CostCenterService.deleteCostCenter result:', result);
            if (result?.success) {
                showNotification(`Cost Center ${costCenterId} deleted successfully`, 'success');
                clearFormFields();
            } else {
                showNotification(result?.message || 'Failed to delete Cost Center', 'error');
            }
        } catch (error) {
            console.error('Error deleting cost center:', error);
            showNotification('An error occurred while deleting cost center', 'error');
        }
    }

    /**
     * Handle Save action
     */
    async function handleSave(branchId, costCenterId, name, status) {
        if (!costCenterId || !name) {
            showNotification('Please fill in all required fields (CostCenter ID, Name)', 'warning');
            return;
        }

        // Prepare requestData as per backend contract
        const operatorId = 'CSADM';
        const requestData = {
            OurBranchID: branchId,
            CostCenterID: costCenterId,
            CostCenter: name,
            CreatedBy: operatorId,
            ModifiedBy: operatorId,
            SupervisedBy: operatorId,
            UpdateCount: 0,
            IsActive: (status === 'Active' || status === '1' || status === 'true') ? true : false
        };

        try {
            showNotification('Saving Cost Center...', 'info');
            const result = await CostCenterService.addOrEditCostCenter(requestData);
            console.log('CostCenterService.addOrEditCostCenter result:', result);
            if (result?.success) {
                showNotification(`Cost Center ${costCenterId} saved successfully`, 'success');
            } else {
                showNotification(result?.message || 'Failed to save Cost Center', 'error');
            }
        } catch (error) {
            console.error('Error saving cost center:', error);
            showNotification('An error occurred while saving cost center', 'error');
        }
    }

    /**
     * Handle Cancel action
     */
    function handleCancel() {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
            // Reset form or close window
            try {
                window.parent.closeCostCenter();
            } catch (e) {
                // If not in iframe, just reset form
                clearFormFields();
                showNotification('Operation cancelled', 'info');
            }
        }
    }

    /**
     * Handle Activate action
     */
    function handleActivate(costCenterId) {
        if (!costCenterId) {
            showNotification('Please select a Cost Center to activate/deactivate', 'warning');
            return;
        }
        
        const statusField = document.getElementById('Status');
        const currentStatus = statusField ? statusField.value : '';
        const isActive = currentStatus === 'Active';
        
        const newStatus = isActive ? 'Inactive' : 'Active';
        const action = isActive ? 'deactivated' : 'activated';
        
        showNotification(`Cost Center ${costCenterId} ${action} successfully`, 'success');
        if (statusField) statusField.value = newStatus;
        
        // Update button text
        updateActivateButtonText();
    }

    async function populateBranchName(branchId) {
        
        if (!branchId || !branchId.trim()) {
            document.getElementById('BranchName').value = '';
            return;
        }

        try {
            
            // Use the existing branch search functionality to get branch info
            const payload = {
                TableID: 'BranchID',
                WhereStmt: `OurBranchID = '${branchId}'`,
                AdvFilterString: '',
                PrevOrNext: '1',
                RefID: '',
                OperatorID: 'web_portal',
                ModuleID: 1000,
                OurBranchID: branchId
            };

            const result = await SearchService.search(payload);
            
            if (result && result.success && result.data && result.data.Details && result.data.Details.length > 0) {
                const branch = result.data.Details[0];
                const branchName = branch.BranchName || branch.Name || '';
                document.getElementById('BranchName').value = branchName;
            } else {
                // Branch not found, clear the name field
                document.getElementById('BranchName').value = '';
            }
        } catch (error) {
            console.error('Error fetching branch name:', error);
            // Don't show error notification for auto-population, just clear the field
            document.getElementById('BranchName').value = '';
        }
    }

    /**
     * Auto-populate Cost Center Name based on Cost Center ID
     */
    async function populateCostCenterName(costCenterId) {
        
        if (!costCenterId || !costCenterId.trim()) {
            document.getElementById('Name').value = '';
            return;
        }

        try {
            
            // Use the existing cost center search functionality to get cost center info
            const payload = {
                TableID: 'CostCenterID',
                WhereStmt: `CostCenterID = '${costCenterId}'`,
                AdvFilterString: '',
                PrevOrNext: '1',
                RefID: '',
                OperatorID: 'web_portal',
                ModuleID: 1000,
                OurBranchID: document.getElementById('BranchID')?.value || ''
            };

            const result = await SearchService.search(payload);
            
            if (result && result.success && result.data && result.data.Details && result.data.Details.length > 0) {
                const costCenter = result.data.Details[0];
                const costCenterName = costCenter.Name || costCenter.CostCenterName || '';
                document.getElementById('Name').value = costCenterName;
            } else {
                // Cost Center not found, clear the name field
                document.getElementById('Name').value = '';
            }
        } catch (error) {
            console.error('Error fetching cost center name:', error);
            // Don't show error notification for auto-population, just clear the field
            document.getElementById('Name').value = '';
        }
    }

    /**
     * Setup form interactions
     */
    function setupFormInteractions() {
        const inputs = document.querySelectorAll('.cc-input, .cc-input-full');
        
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                this.style.borderColor = '#5b9fd9';
            });
            
            input.addEventListener('blur', function() {
                this.style.borderColor = '#d1d5db';
            });
        });

        // Auto-populate Branch Name when Branch ID changes
        const branchIdField = document.getElementById('BranchID');
        if (branchIdField) {
            branchIdField.addEventListener('blur', async function() {
                const branchId = this.value.trim();
                if (branchId) {
                    await populateBranchName(branchId);
                } else {
                    // Clear Branch Name if Branch ID is empty
                    document.getElementById('BranchName').value = '';
                }
            });
        }

        // Auto-populate Cost Center Name when Cost Center ID changes
        const costCenterIdField = document.getElementById('CostCenterID');
        if (costCenterIdField) {
            costCenterIdField.addEventListener('blur', async function() {
                const costCenterId = this.value.trim();
                if (costCenterId) {
                    await populateCostCenterName(costCenterId);
                } else {
                    // Clear Cost Center Name if Cost Center ID is empty
                    document.getElementById('Name').value = '';
                }
            });
        }
    }

    /**
     * Update Activate button text based on current status
     */
    function updateActivateButtonText() {
        const statusField = document.getElementById('Status');
        const activateBtn = document.querySelector('.btn-action[data-action="activate"]');
        
        if (!statusField || !activateBtn) return;
        
        const currentStatus = statusField.value;
        const isActive = currentStatus === 'Active';
        
        const buttonText = isActive ? 'Deactivate' : 'Activate';
        const iconClass = isActive ? 'bi-pause-circle' : 'bi-play-circle';
        
        // Update text content, keeping the icon
        activateBtn.innerHTML = `<i class="bi ${iconClass}"></i>\n                        ${buttonText}`;
    }

    /**
     * Enable form fields for editing
     */
    function enableFormFields() {
        const inputs = document.querySelectorAll('.cc-input, .cc-input-full');
        inputs.forEach(input => {
            input.disabled = false;
            input.style.backgroundColor = '#ffffff';
            input.style.color = '#1f2937';
        });
    }

    /**
     * Clear form fields
     */
    function clearFormFields() {
        const ids = [
            'CostCenterID',
            'Name',
            'Status',
            'CreatedBy',
            'ModifiedBy',
            'SupervisedBy',
            'CreatedOn',
            'ModifiedOn',
            'SupervisedOn'
        ];
        ids.forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    }

  /**
   * Show notification message
   */
  function showNotification(message, type = 'info') {
    try {
        const toastEl = document.getElementById('statusToast');
        if (toastEl && window.bootstrap?.Toast) {
            const toastText = toastEl.querySelector('.status-text');
            if (toastText) toastText.textContent = message;

            toastEl.classList.remove('text-bg-info', 'text-bg-success', 'text-bg-danger', 'text-bg-warning');
            if (type === 'success') toastEl.classList.add('text-bg-success');
            else if (type === 'error') toastEl.classList.add('text-bg-danger');
            else if (type === 'warning') toastEl.classList.add('text-bg-warning');
            else toastEl.classList.add('text-bg-info');

            const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 4000 });
            toast.show();
            return;
        }
    } catch (e) {
        // Fall through to snackbar fallback
    }

    // Fallback (if toast markup/bootstrap isn't available yet)
    const notification = document.createElement('div');
    notification.className = `cc-snackbar cc-snackbar-${type}`;
    notification.textContent = message;

    const styles = `
        position: fixed;
        left: 50%;
        bottom: 32px;
        transform: translateX(-50%);
        min-width: 220px;
        max-width: 400px;
        padding: 14px 28px;
        border-radius: 8px;
        font-size: 15px;
        font-weight: 500;
        box-shadow: 0 4px 16px rgba(0,0,0,0.18);
        z-index: 10001;
        animation: snackbarIn 0.25s cubic-bezier(.4,0,.2,1);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0.98;
    `;

    const typeStyles = {
        'success': 'background-color: #10b981; color: #fff;',
        'warning': 'background-color: #f59e0b; color: #fff;',
        'error': 'background-color: #ef4444; color: #fff;',
        'info': 'background-color: #3b82f6; color: #fff;'
    };

    notification.style.cssText = styles + (typeStyles[type] || typeStyles['info']);
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'snackbarOut 0.2s cubic-bezier(.4,0,.2,1)';
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 200);
    }, 3000);
  }

    // Add snackbar keyframes
    (function injectSnackbarKeyframes() {
        if (document.getElementById('cc-snackbar-keyframes')) return;
        const style = document.createElement('style');
        style.id = 'cc-snackbar-keyframes';
        style.textContent = `
        @keyframes snackbarIn {
            from { opacity: 0; transform: translateX(-50%) translateY(40px); }
            to { opacity: 0.98; transform: translateX(-50%) translateY(0); }
        }
        @keyframes snackbarOut {
            from { opacity: 0.98; transform: translateX(-50%) translateY(0); }
            to { opacity: 0; transform: translateX(-50%) translateY(40px); }
        }
        `;
        document.head.appendChild(style);
    })();

    // Branch Search Functions
    function openBranchSearchPanel() {
        const modal = new bootstrap.Modal(document.getElementById('branchLookupModal'));
        modal.show();
        // Auto-load all branches on modal open
        setTimeout(() => performBranchSearch(null, true), 100);
    }

    function closeBranchSearchPanel() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('branchLookupModal'));
        if (modal) modal.hide();
    }

    function resetBranchSearchPanel() {
        document.getElementById('branchSearchId').value = '';
        document.getElementById('branchSearchName').value = '';
        document.getElementById('branchSearchModeId').value = 'Like';
        document.getElementById('branchSearchModeName').value = 'Like';
        document.getElementById('branchSearchResults').innerHTML = '';
        document.getElementById('branchSearchEmpty').style.display = 'block';
        document.getElementById('branchSearchEmpty').textContent = 'Enter at least one filter above and click Search to query branches.';
        document.getElementById('branchSearchLoading').classList.add('d-none');
    }

    async function performBranchSearch(event, forceLoadAll = false) {
        if (event) event.preventDefault();
        const idValue = (document.getElementById('branchSearchId')?.value || '').trim();
        const nameValue = (document.getElementById('branchSearchName')?.value || '').trim();
        const idMode = document.getElementById('branchSearchModeId')?.value || 'Like';
        const nameMode = document.getElementById('branchSearchModeName')?.value || 'Like';
        const results = document.getElementById('branchSearchResults');
        const empty = document.getElementById('branchSearchEmpty');
        const loading = document.getElementById('branchSearchLoading');

        if (results) results.innerHTML = '';
        if (empty) empty.style.display = 'none';
        if (loading) loading.classList.remove('d-none');

        const clauses = [];
        const buildClause = (col, mode, val) => {
            if (!val) return null;
            const safe = val.replace(/'/g, "''");
            return mode === 'Exact' ? `${col} = '${safe}'` : `${col} like '%${safe}%'`;
        };
        const idClause = buildClause('OurBranchID', idMode, idValue);
        const nameClause = buildClause('BranchName', nameMode, nameValue);
        [idClause, nameClause].forEach(c => c && clauses.push(c));

        const whereStmt = clauses.join(' AND ');

        // If no filters and not forcing load all, show empty message
        if (!whereStmt && !forceLoadAll) {
            if (loading) loading.classList.add('d-none');
            if (empty) {
                empty.textContent = 'Enter at least one filter above and click Search to query branches.';
                empty.style.display = 'block';
            }
            return;
        }

        // For loading all branches, use a condition that matches everything
        const finalWhereStmt = forceLoadAll && !whereStmt ? '1=1' : whereStmt;

        const payload = {
            TableID: 'BranchID',
            WhereStmt: finalWhereStmt,
            AdvFilterString: '',
            PrevOrNext: '1',
            RefID: '',
            OperatorID: 'web_portal',
            ModuleID: 1000,
            OurBranchID: document.getElementById('BranchID')?.value || ''
        };

        try {
            if (!SearchService || typeof SearchService.search !== 'function') {
                throw new Error('Search service not available');
            }
            const response = await SearchService.search(payload);
            let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
            if (!Array.isArray(rows)) rows = rows ? [rows] : [];
            if (!rows.length) {
                if (empty) {
                    empty.textContent = 'No branches matched the filters.';
                    empty.style.display = 'block';
                }
                return;
            }
            // Sort rows by BranchID descending (numerically, highest to lowest)
            rows.sort((a, b) => {
                const aId = (a.OurBranchID || a.BranchID || '').toString().trim();
                const bId = (b.OurBranchID || b.BranchID || '').toString().trim();

                // Extract numeric part for sorting (handle leading zeros and mixed content)
                const aMatch = aId.match(/^(\d+)/);
                const bMatch = bId.match(/^(\d+)/);

                if (aMatch && bMatch) {
                    const aNum = parseInt(aMatch[1], 10);
                    const bNum = parseInt(bMatch[1], 10);
                    if (!isNaN(aNum) && !isNaN(bNum)) {
                        return bNum - aNum; // Descending order: highest numbers first
                    }
                }

                // Fallback to string comparison with numeric awareness (reversed)
                return bId.localeCompare(aId, undefined, { numeric: true, sensitivity: 'base' });
            });
            if (results) {
                results.innerHTML = rows.map((r, idx) => {
                    const branchId = r.OurBranchID || r.BranchID || '';
                    const branchName = r.BranchName || r.Name || '';
                    return `<tr data-result-index="${idx}" style="cursor: pointer;">
                        <td>${branchId}</td>
                        <td>${branchName}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-primary" data-result-index="${idx}">Select</button>
                        </td>
                    </tr>`;
                }).join('');
                // Add click handlers for rows and buttons
                results.querySelectorAll('tr[data-result-index]').forEach(row => {
                    row.addEventListener('click', () => {
                        const idx = parseInt(row.dataset.resultIndex);
                        selectBranch(rows[idx]);
                    });
                });
                results.querySelectorAll('button[data-result-index]').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const idx = parseInt(btn.dataset.resultIndex);
                        selectBranch(rows[idx]);
                    });
                });
            }
        } catch (error) {
            console.error('Branch search error:', error);
            if (empty) {
                empty.textContent = `Search failed: ${error.message}`;
                empty.style.display = 'block';
            }
        } finally {
            if (loading) loading.classList.add('d-none');
        }
    }

    function selectBranch(branch) {
        const branchId = branch.OurBranchID || branch.BranchID || '';
        const branchName = branch.BranchName || branch.Name || '';
        document.getElementById('BranchID').value = branchId;
        document.getElementById('BranchName').value = branchName;

        closeBranchSearchPanel();
        showNotification(`Branch ID - ${branchId} Description - ${branchName}`, 'success');
    }

    function handleBranchLookup() {
        openBranchSearchPanel();
    }

    // Cost Center Search Functions
    function openCostCenterSearchPanel() {
        const modal = new bootstrap.Modal(document.getElementById('costCenterLookupModal'));
        modal.show();
        resetCostCenterSearchPanel();
        // Auto-load all cost centers on modal open
        setTimeout(() => performCostCenterSearch(null, true), 100);
    }

    function closeCostCenterSearchPanel() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('costCenterLookupModal'));
        if (modal) modal.hide();
    }

    function resetCostCenterSearchPanel() {
        document.getElementById('costCenterSearchId').value = '';
        document.getElementById('costCenterSearchName').value = '';
        document.getElementById('costCenterSearchModeId').value = 'Like';
        document.getElementById('costCenterSearchModeName').value = 'Like';
        document.getElementById('costCenterSearchResults').innerHTML = '';
        document.getElementById('costCenterSearchEmpty').style.display = 'block';
        document.getElementById('costCenterSearchEmpty').textContent = 'Enter at least one filter above and click Search to query cost centers.';
        document.getElementById('costCenterSearchLoading').classList.add('d-none');
    }

    async function performCostCenterSearch(event, forceLoadAll = false) {
        if (event) event.preventDefault();
        const idValue = (document.getElementById('costCenterSearchId')?.value || '').trim();
        const nameValue = (document.getElementById('costCenterSearchName')?.value || '').trim();
        const idMode = document.getElementById('costCenterSearchModeId')?.value || 'Like';
        const nameMode = document.getElementById('costCenterSearchModeName')?.value || 'Like';
        const results = document.getElementById('costCenterSearchResults');
        const empty = document.getElementById('costCenterSearchEmpty');
        const loading = document.getElementById('costCenterSearchLoading');

        if (results) results.innerHTML = '';
        if (empty) empty.style.display = 'none';
        if (loading) loading.classList.remove('d-none');

        const clauses = [];
        const buildClause = (col, mode, val) => {
            if (!val) return null;
            const safe = val.replace(/'/g, "''");
            return mode === 'Exact' ? `${col} = '${safe}'` : `${col} like '%${safe}%'`;
        };
        const idClause = buildClause('CostCenterID', idMode, idValue);
        const nameClause = buildClause('CostCenter', nameMode, nameValue);
        [idClause, nameClause].forEach(c => c && clauses.push(c));

        const whereStmt = clauses.join(' AND ');

        // If no filters and not forcing load all, show empty message
        const finalWhereStmt = forceLoadAll && !whereStmt ? '1=1' : whereStmt;
        if (!finalWhereStmt) {
            if (loading) loading.classList.add('d-none');
            if (empty) {
                empty.textContent = 'Enter at least one filter above and click Search to query cost centers.';
                empty.style.display = 'block';
            }
            return;
        }

        const payload = {
            TableID: 'CostCenterID',
            WhereStmt: finalWhereStmt,
            AdvFilterString: '',
            PrevOrNext: '1',
            RefID: '',
            OperatorID: 'web_portal',
            ModuleID: 1000,
            OurBranchID: document.getElementById('BranchID')?.value || ''
        };

        try {
            if (!SearchService || typeof SearchService.search !== 'function') {
                throw new Error('Search service not available');
            }
            const response = await SearchService.search(payload);
            let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
            if (!Array.isArray(rows)) rows = rows ? [rows] : [];
            if (!rows.length) {
                if (empty) {
                    empty.textContent = 'No cost centers matched the filters.';
                    empty.style.display = 'block';
                }
                return;
            }
            if (results) {
                results.innerHTML = rows.map((r, idx) => {
                    const ccid = r.CostCenterID || '';
                    const costCenter = r.CostCenter || r.Name || r.CostCenterName || '';
                    const branchId = r.OurBranchID || r.BranchID || '';
                    return `<tr data-result-index="${idx}" style="cursor: pointer;">
                        <td>${ccid}</td>
                        <td>${costCenter}</td>
                        <td>${branchId}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-primary" data-result-index="${idx}">Select</button>
                        </td>
                    </tr>`;
                }).join('');
                results.querySelectorAll('button[data-result-index]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const idx = parseInt(btn.getAttribute('data-result-index'));
                        const selectedRow = rows[idx];
                        if (selectedRow) {
                            selectCostCenter(selectedRow);
                        }
                    });
                });
                results.querySelectorAll('tr[data-result-index]').forEach(tr => {
                    tr.addEventListener('click', (e) => {
                        if (e.target.tagName !== 'BUTTON') {
                            const idx = parseInt(tr.getAttribute('data-result-index'));
                            const selectedRow = rows[idx];
                            if (selectedRow) {
                                selectCostCenter(selectedRow);
                            }
                        }
                    });
                });
            }
        } catch (error) {
            console.error('Cost center search error:', error);
            if (empty) {
                empty.textContent = `Search failed: ${error.message}`;
                empty.style.display = 'block';
            }
        } finally {
            if (loading) loading.classList.add('d-none');
        }
    }

    function selectCostCenter(costCenter) {
        const costCenterId = costCenter.CostCenterID || '';
        const costCenterName = costCenter.CostCenter || costCenter.Name || '';
        const branchId = costCenter.OurBranchID || costCenter.BranchID || '';
        document.getElementById('CostCenterID').value = costCenterId;
        document.getElementById('Name').value = costCenterName;
        document.getElementById('BranchID').value = branchId;
        
        closeCostCenterSearchPanel();
        showNotification(`CostCenterID - ${costCenterId} CostCenter - ${costCenterName} OurBranchID - ${branchId}`, 'success');
    }

    /**
     * Lookup modal handler
     */
    function handleLookup() {
        openCostCenterSearchPanel();
    }

    // Initialize
    console.log('Initializing Cost Center module...');
    initializeButtons();
    setupFormInteractions();
    
    // Handle lookup buttons
    document.addEventListener('click', function(e) {
        const button = e.target.closest('button[aria-label]');
        if (button) {
            const ariaLabel = button.getAttribute('aria-label');
            
            if (ariaLabel === 'Lookup Branch') {
                handleBranchLookup();
            } else if (ariaLabel === 'Lookup CostCenter') {
                handleLookup(); // Cost center lookup
            }
        }
    });

    // Wire cost center search panel
    document.getElementById('costCenterLookupForm')?.addEventListener('submit', performCostCenterSearch);
    document.getElementById('costCenterSearchReset')?.addEventListener('click', resetCostCenterSearchPanel);
    document.getElementById('costCenterSearchRefresh')?.addEventListener('click', () => {
        resetCostCenterSearchPanel();
        performCostCenterSearch();
    });
    document.getElementById('costCenterSearchCancel')?.addEventListener('click', closeCostCenterSearchPanel);

    // Wire branch search panel
    document.getElementById('branchLookupForm')?.addEventListener('submit', performBranchSearch);
    document.getElementById('branchSearchReset')?.addEventListener('click', resetBranchSearchPanel);
    document.getElementById('branchSearchRefresh')?.addEventListener('click', () => {
        resetBranchSearchPanel();
        performBranchSearch();
    });
    document.getElementById('branchSearchCancel')?.addEventListener('click', closeBranchSearchPanel);

})();
