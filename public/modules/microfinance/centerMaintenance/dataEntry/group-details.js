/**
 * Group Details - Data Entry
 * Handles CRUD operations for groups within center maintenance
 */

let currentMode = 'view'; // 'view', 'add', 'edit'
let currentGroupData = null;

/**
 * Parent context - Branch ID and Center ID from Center Maintenance
 */
let parentContext = {
  branchId: '',
  branchName: '',
  centerId: '',
  centerName: ''
};

document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    getParentContext();
    updateButtonStates();
});

function initializeEventListeners() {
    // Close buttons - only Back button closes
    document.querySelectorAll('[data-cu-back]').forEach(btn => {
        btn.addEventListener('click', () => {
            window.parent.postMessage({ type: 'kairo-dataentry-close' }, '*');
        });
    });
    
    // Cancel button - clears form and returns to view mode
    document.querySelectorAll('[data-cu-cancel]').forEach(btn => {
        btn.addEventListener('click', () => {
            clearForm();
            currentMode = 'view';
            updateButtonStates();
        });
    });

    // Main action buttons
    document.querySelectorAll('[data-mcn-de-action]').forEach(btn => {
        btn.addEventListener('click', handleAction);
    });

    // Lookup buttons
    document.querySelectorAll('[data-mcn-lookup]').forEach(btn => {
        btn.addEventListener('click', handleLookup);
    });

    // Listen for messages from search dialogs
    window.addEventListener('message', handleMessage);
}

function handleAction(event) {
    const action = event.target.closest('[data-mcn-de-action]')?.dataset?.mcnDeAction;
    if (!action) return;
    
    console.log('[Group Details] Action:', action);
    
    switch (action) {
        case 'view':
            viewGroup();
            break;
        case 'add':
            addNewGroup();
            break;
        case 'edit':
            editGroup();
            break;
        case 'delete':
            deleteGroup();
            break;
        case 'save':
            saveGroup();
            break;
    }
}

function handleLookup(event) {
    const type = event.target.closest('[data-mcn-lookup]')?.dataset?.mcnLookup;
    if (!type) return;
    
    console.log('[Group Details] Lookup clicked:', type);
    
    switch(type) {
        case 'subGroupId':
            console.log('[Group Details] Opening subgroup search...');
            openSubGroupSearch();
            break;
        default:
            console.log('[Group Details] Unknown lookup type:', type);
    }
}

/**
 * Open subgroup search dialog
 */
function openSubGroupSearch() {
    // Validate parent context first
    if (!validateParentContext()) {
        showMessage('Please select Branch and Center first', 'error');
        return;
    }
    
    console.log('[Group Details] Opening subgroup search dialog');
    console.log('[Group Details] Parent context:', parentContext);
    console.log('[Group Details] Current mode:', currentMode);
    
    // Open search dialog in local modal
    const modal = document.getElementById('groupDetailsSearchModal');
    const iframe = document.getElementById('groupDetailsSearchFrame');
    const modalTitle = document.getElementById('groupDetailsSearchModalLabel');
    
    if (!modal || !iframe || !modalTitle) {
        console.error('[Group Details] Modal elements not found');
        return;
    }
    
    modalTitle.textContent = 'Sub Group Search';
    iframe.src = '../../../common/searchDialogs/subgroup-search/subgroup-search.html';
    
    // Use Bootstrap modal
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
    
    console.log('[Group Details] Search dialog opened');
}

/**
 * Handle messages from search dialogs
 */
async function handleMessage(event) {
    if (event.data.type === 'SUBGROUP_SELECTED') {
        console.log('[Group Details] SubGroup selected:', event.data);
        document.getElementById('SubGroupId').value = event.data.subGroupId;
        document.getElementById('GroupDescription').value = event.data.subGroupName || '';
        
        // Close the search modal first
        const modal = document.getElementById('groupDetailsSearchModal');
        if (modal) {
            const bsModal = bootstrap.Modal.getInstance(modal);
            if (bsModal) {
                bsModal.hide();
            }
        }
        
        // Auto-fetch complete subgroup details from server
        await fetchSubGroupDetails(event.data.subGroupId);
    } else if (event.data.type === 'kairo-dataentry-close') {
        // Handle close from search dialog
        const modal = document.getElementById('groupDetailsSearchModal');
        if (modal) {
            const bsModal = bootstrap.Modal.getInstance(modal);
            if (bsModal) {
                bsModal.hide();
            }
        }
    }
}

/**
 * Auto-fetch subgroup details using p_GetSubGroup API
 */
async function fetchSubGroupDetails(subGroupId) {
    try {
        showMessage('Loading subgroup details...', 'info');
        
        const response = await GroupService.getSubGroup({
            OurBranchID: parentContext.branchId,
            GroupID: parentContext.centerId,
            SubGroupID: subGroupId,
            OperatorID: 'CSADM', // TODO: Get from session
            Direction: 0 // 0 for current record
        });
        
        console.log('[Group Details] Auto-fetched subgroup details:', response);
        
        if (response.success && response.data && response.data.Details02 && response.data.Details02.length > 0) {
            // Get data from Details02 array (main subgroup data)
            const data = response.data.Details02[0];
            currentGroupData = data;
            
            // Get additional data from Details01 (NoOfMembers, IsStaggered)
            const details01 = response.data.Details01 && response.data.Details01.length > 0 ? response.data.Details01[0] : {};
            
            // Populate form fields
            document.getElementById('SubGroupId').value = data.SubGroupID || subGroupId;
            document.getElementById('GroupDescription').value = data.SubGroupName || '';
            
            // Populate behind the scene fields
            document.getElementById('NoOfMembers').value = details01.NoOfMembers || '0';
            document.getElementById('LoanCycleRequired').value = details01.IsStaggered ? 'Yes' : 'No';
            document.getElementById('CreatedBy').value = data.CreatedBy || '';
            document.getElementById('ModifiedBy').value = data.ModifiedBy || '';
            document.getElementById('SupervisedBy').value = data.SupervisedBy || '';
            document.getElementById('CreatedOn').value = data.CreatedOn ? formatDateTime(data.CreatedOn) : '';
            document.getElementById('ModifiedOn').value = data.ModifiedOn ? formatDateTime(data.ModifiedOn) : '';
            document.getElementById('SupervisedOn').value = data.SupervisedOn ? formatDateTime(data.SupervisedOn) : '';
            
            showMessage('Sub Group loaded successfully', 'success');
            
            // Stay in view mode with data loaded (View button will be disabled)
            currentMode = 'view';
            updateButtonStates();
        } else {
            // If fetch fails, use minimal data
            currentGroupData = {
                SubGroupID: subGroupId,
                SubGroupName: document.getElementById('GroupDescription').value,
                UpdateCount: 1
            };
            showMessage('Sub Group selected (details not found)', 'warning');
            currentMode = 'view';
            updateButtonStates();
        }
    } catch (error) {
        console.error('[Group Details] Error auto-fetching subgroup details:', error);
        // Use minimal data from search as fallback
        currentGroupData = {
            SubGroupID: subGroupId,
            SubGroupName: document.getElementById('GroupDescription').value,
            UpdateCount: 1
        };
        showMessage('Sub Group selected (could not load details)', 'warning');
        currentMode = 'view';
        updateButtonStates();
    }
}

/**
 * Format datetime string for display
 */
function formatDateTime(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    } catch (error) {
        return dateString;
    }
}

/**
 * Populate form with group data
 */
function populateGroupData(data) {
    currentGroupData = data;
    
    // Populate Behind The Scene fields
    document.getElementById('NoOfMembers').value = data.NoOfMembers || '';
    document.getElementById('LoanCycleRequired').value = data.LoanCycleRequired || '';
    document.getElementById('CreatedBy').value = data.CreatedBy || '';
    document.getElementById('ModifiedBy').value = data.ModifiedBy || '';
    document.getElementById('SupervisedBy').value = data.SupervisedBy || '';
    document.getElementById('CreatedOn').value = data.CreatedOn || '';
    document.getElementById('ModifiedOn').value = data.ModifiedOn || '';
    document.getElementById('SupervisedOn').value = data.SupervisedOn || '';
}

/**
 * Get parent context (Branch ID and Center ID) from Center Maintenance
 */
function getParentContext() {
    try {
        if (window.parent && window.parent !== window) {
            const parentDoc = window.parent.document;
            
            // Get Branch ID and Name
            parentContext.branchId = parentDoc.getElementById('branchId')?.value?.trim() || '';
            parentContext.branchName = parentDoc.getElementById('branchName')?.value?.trim() || '';
            
            // Get Center ID and Name
            parentContext.centerId = parentDoc.getElementById('centerId')?.value?.trim() || '';
            parentContext.centerName = parentDoc.getElementById('centerName')?.value?.trim() || '';
            
            console.log('[Group Details] Parent context loaded:', parentContext);
            return true;
        }
    } catch (error) {
        console.warn('[Group Details] Could not get parent context:', error);
        return false;
    }
    return false;
}

/**
 * Validate parent context - ensure Branch ID and Center ID are available
 */
function validateParentContext() {
    if (!parentContext.branchId) {
        showMessage('Branch ID is required. Please select a branch in Center Maintenance first.', 'error');
        return false;
    }
    if (!parentContext.centerId) {
        showMessage('Center ID is required. Please select a center in Center Maintenance first.', 'error');
        return false;
    }
    return true;
}

function viewGroup() {
    currentMode = 'view';
    updateButtonStates();
}

function addNewGroup() {
    currentMode = 'add';
    clearForm();
    updateButtonStates();
}

function editGroup() {
    if (!currentGroupData) {
        showMessage('Please select a group first', 'warning');
        return;
    }
    currentMode = 'edit';
    updateButtonStates();
}

async function deleteGroup() {
    if (!currentGroupData) {
        showMessage('Please select a group first', 'warning');
        return;
    }
    
    // Use custom confirmation dialog
    const confirmed = await showConfirmationDialog(
        'Delete Group',
        `Are you sure you want to delete the group "${currentGroupData.SubGroupName || currentGroupData.SubGroupID}"? This action cannot be undone.`,
        'danger'
    );
    
    if (!confirmed) {
        return;
    }
    
    if (!validateParentContext()) {
        return;
    }
    
    try {
        showMessage('Deleting group...', 'info');
        
        // Prepare request data for deleteSubGroup
        const requestData = {
            OurBranchID: parentContext.branchId,
            GroupID: parentContext.centerId,
            SubGroupID: currentGroupData.SubGroupID,
            UpdateCount: currentGroupData.UpdateCount || 1
        };
        
        console.log('[Group Details] Deleting subgroup:', requestData);
        
        const response = await GroupService.deleteSubGroup(requestData);
        
        console.log('[Group Details] Delete response:', response);
        
        if (response.success) {
            showMessage('Group deleted successfully', 'success');
            clearForm();
            currentMode = 'view';
            updateButtonStates();
        } else {
            showMessage('Failed to delete group: ' + (response.message || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('[Group Details] Error deleting group:', error);
        showMessage('Failed to delete group: ' + (error.message || 'Unknown error'), 'error');
    }
}

async function saveGroup() {
    if (currentMode !== 'add' && currentMode !== 'edit') {
        showMessage('No changes to save', 'warning');
        return;
    }
    
    if (!validateParentContext()) {
        return;
    }
    
    const formData = getFormData();
    if (!validateFormData(formData)) {
        return;
    }
    
    try {
        // Prepare request data for addEditSubGroup
        const requestData = {
            OurBranchID: parentContext.branchId,
            GroupID: parentContext.centerId, // Center ID is used as Group ID
            SubGroupID: formData.subGroupId || '', // Empty for add mode (autogenerated)
            SubGroupName: formData.groupDescription,
            CreatedBy: 'CSADM', // TODO: Get from session
            CreatedOn: currentMode === 'add' ? new Date().toISOString() : (currentGroupData?.CreatedOn || new Date().toISOString()),
            ModifiedBy: currentMode === 'edit' ? 'CSADM' : '', // TODO: Get from session
            ModifiedOn: currentMode === 'edit' ? new Date().toISOString() : '',
            SupervisedBy: currentGroupData?.SupervisedBy || '',
            UpdateCount: currentMode === 'add' ? 1 : (currentGroupData?.UpdateCount || 1)
        };
        
        console.log('[Group Details] Saving group:', requestData);
        
        const response = await GroupService.addEditSubGroup(requestData);
        
        console.log('[Group Details] Save response:', response);
        
        showMessage('Group saved successfully', 'success');
        currentMode = 'view';
        updateButtonStates();
    } catch (error) {
        console.error('[Group Details] Error saving:', error);
        showMessage('Failed to save group: ' + (error.message || 'Unknown error'), 'error');
    }
}

function clearForm() {
    document.getElementById('SubGroupId').value = '';
    document.getElementById('GroupDescription').value = '';
    document.getElementById('NoOfMembers').value = '';
    document.getElementById('LoanCycleRequired').value = '';
    document.getElementById('CreatedBy').value = '';
    document.getElementById('ModifiedBy').value = '';
    document.getElementById('SupervisedBy').value = '';
    document.getElementById('CreatedOn').value = '';
    document.getElementById('ModifiedOn').value = '';
    document.getElementById('SupervisedOn').value = '';
    currentGroupData = null;
}

function getFormData() {
    return {
        subGroupId: document.getElementById('SubGroupId').value.trim(),
        groupDescription: document.getElementById('GroupDescription').value.trim(),
        branchId: parentContext.branchId,
        centerId: parentContext.centerId
    };
}

function validateFormData(data) {
    if (currentMode === 'add') {
        // In add mode, only description is required (SubGroupId is autogenerated)
        if (!data.groupDescription) {
            showMessage('Description is required', 'error');
            return false;
        }
    } else {
        // In edit mode, both are required
        if (!data.subGroupId) {
            showMessage('Sub Group ID is required', 'error');
            return false;
        }
        if (!data.groupDescription) {
            showMessage('Description is required', 'error');
            return false;
        }
    }
    return true;
}

function updateButtonStates() {
    const hasData = !!currentGroupData;
    const isEditing = currentMode === 'add' || currentMode === 'edit';
    
    // Main buttons
    const viewBtn = document.querySelector('[data-mcn-de-action="view"]');
    const addBtn = document.querySelector('[data-mcn-de-action="add"]');
    const editBtn = document.querySelector('[data-mcn-de-action="edit"]');
    const deleteBtn = document.querySelector('[data-mcn-de-action="delete"]');
    const saveBtn = document.querySelector('[data-mcn-de-action="save"]');
    
    // In view mode with data: only Edit, Delete, Cancel, Back are active
    // In view mode without data: only View, Add, Cancel, Back are active
    // In editing mode: only Save, Cancel are active
    if (viewBtn) viewBtn.disabled = hasData || isEditing;
    if (addBtn) addBtn.disabled = hasData || isEditing;
    if (editBtn) editBtn.disabled = !hasData || isEditing;
    if (deleteBtn) deleteBtn.disabled = !hasData || isEditing;
    if (saveBtn) saveBtn.disabled = !isEditing;
    
    // Form inputs
    const subGroupIdInput = document.getElementById('SubGroupId');
    const descriptionInput = document.getElementById('GroupDescription');
    
    if (subGroupIdInput) {
        // SubGroupId is readonly in add mode (autogenerated) and enabled for search in view mode
        // In edit mode, it can be changed
        subGroupIdInput.disabled = currentMode === 'view' || currentMode === 'add';
        if (currentMode === 'add') {
            subGroupIdInput.placeholder = 'Autogenerated';
        } else {
            subGroupIdInput.placeholder = '';
        }
    }
    
    if (descriptionInput) {
        // Description is enabled in add and edit modes
        descriptionInput.disabled = currentMode === 'view';
    }
    
    // Lookup buttons - enabled in view mode for searching, disabled in add/edit modes
    document.querySelectorAll('[data-mcn-lookup]').forEach(btn => {
        btn.disabled = currentMode !== 'view';
    });
}

function showMessage(message, type = 'info') {
    // Try to use parent snackbar if available
    if (window.parent && window.parent.showSnackbar) {
        window.parent.showSnackbar(message, type);
    } else {
        console.log(`[Group Details] ${type.toUpperCase()}: ${message}`);
    }
    
    // Also update local status bar
    const statusBar = document.querySelector('.cu-status-bar');
    if (statusBar) {
        statusBar.textContent = message;
        statusBar.className = 'cu-status-bar';
        if (type === 'error') {
            statusBar.classList.add('error');
        } else if (type === 'success') {
            statusBar.classList.add('success');
        }
        
        // Clear after 3 seconds
        setTimeout(() => {
            statusBar.textContent = '';
            statusBar.className = 'cu-status-bar';
        }, 3000);
    }
}
