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

    const CostCenterService = window.CostCenterService;
    console.log('CostCenterService loaded:', !!CostCenterService);

    /**
     * Initialize button event listeners
     */
    function initializeButtons() {
        const buttons = document.querySelectorAll('.cc-btn-action');
        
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

        const branchId = document.getElementById('ccBranchId')?.value || '';
        const costCenterId = document.getElementById('ccCostCenterId')?.value || '';
        const name = document.getElementById('ccName')?.value || '';
        const status = document.getElementById('ccStatus')?.value || '';
        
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

        const viewBtn = document.querySelector('.cc-btn-action[data-action="view"]');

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
        if (record.CostCenterID) setValue('ccCostCenterId', record.CostCenterID);

        // Name field: prefer CostCenter, then others
        const name = record.CostCenter ?? record.CostCenterName ?? record.Name ?? record.CostCenterDesc ?? record.Description ?? '-';
        setValue('ccName', name);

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
        setValue('ccStatus', status ?? '-');

        // CreatedBy, ModifiedBy, SupervisedBy: fallback to '-' if missing
        setValue('ccCreatedBy', record.CreatedBy ?? '-');
        setValue('ccModifiedBy', record.ModifiedBy ?? record.CreatedBy ?? '-');
        setValue('ccSupervisedBy', record.SupervisedBy ?? '-');

        // CreatedOn, ModifiedOn, SupervisedOn: fallback to '-' if missing
        setValue('ccCreatedOn', record.CreatedOn ?? '-');
        setValue('ccModifiedOn', record.ModifiedOn ?? record.CreatedOn ?? '-');
        setValue('ccSupervisedOn', record.SupervisedOn ?? '-');
    }

    /**
     * Handle Add action
     */
    function handleAdd() {
        clearFormFields();
        showNotification('New Cost Center ready for entry', 'success');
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

        const branchId = document.getElementById('ccBranchId')?.value || '';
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
            IsActive: (status && (status.toLowerCase() === 'active' || status === '1' || status === 'true')) ? true : false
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
     * Handle Activate action
     */
    function handleActivate(costCenterId) {
        if (!costCenterId) {
            showNotification('Please select a Cost Center to activate', 'warning');
            return;
        }
        
        showNotification(`Cost Center ${costCenterId} activated successfully`, 'success');
        const statusField = document.getElementById('ccStatus');
        if (statusField) statusField.value = 'Active';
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
            'ccCostCenterId',
            'ccName',
            'ccStatus',
            'ccCreatedBy',
            'ccModifiedBy',
            'ccSupervisedBy',
            'ccCreatedOn',
            'ccModifiedOn',
            'ccSupervisedOn'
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

        // Remove after 3s with fade out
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

    /**
     * Lookup modal handler - placeholder
     */
    function handleLookup() {
        console.log('Opening lookup modal...');
        showNotification('Lookup functionality will open a modal', 'info');
    }

    // Initialize
    console.log('Initializing Cost Center module...');
    initializeButtons();
    setupFormInteractions();
    
    // Handle lookup buttons
    document.addEventListener('click', function(e) {
        if (e.target.closest('.cc-btn-lookup')) {
            handleLookup();
        }
    });

})();
