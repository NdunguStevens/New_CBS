/**
 * Change Center/Group Module
 * Handles center and group search, client selection, and group transfer operations
 */

// State management
let currentCenter = null;
let currentGroup = null;
let selectedClients = [];
let clientsData = [];

// Context for passing to search dialogs
const parentContext = {
    branchId: '',
    centerId: '',
    centerName: ''
};

/**
 * Initialize the module
 */
document.addEventListener('DOMContentLoaded', async function() {
    await initializeServices();
    setupEventListeners();
});

/**
 * Load required services
 */
async function initializeServices() {
    if (window.ServiceLoader) {
        try {
            await window.ServiceLoader.loadCore();
            await window.ServiceLoader.loadScript('../../../assets/js/services/shared/lookupService.js');
            await window.ServiceLoader.loadScript('../../../assets/js/services/microfinance/groupService.js');
            console.log('[Change Center/Group] Services loaded successfully');
        } catch (error) {
            console.error('[Change Center/Group] Error loading services:', error);
            showStatus('Failed to load required services', 'error');
        }
    }
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Search buttons
    document.querySelectorAll('[data-search]').forEach(btn => {
        btn.addEventListener('click', handleSearchClick);
    });

    // Action buttons
    document.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', handleActionClick);
    });

    // Enter key on Center ID field
    document.getElementById('CenterId').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleView();
        }
    });

    // Enter key on Group ID field
    document.getElementById('GroupId').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            loadGroupMembers();
        }
    });

    // Select all checkbox
    const selectAll = document.getElementById('selectAll');
    if (selectAll) {
        selectAll.addEventListener('change', handleSelectAll);
    }

    // Status close button
    document.querySelector('.status-close')?.addEventListener('click', () => {
        document.getElementById('statusMessage').classList.add('hidden');
    });

    // Listen for messages from search dialogs
    window.addEventListener('message', handleSearchMessage);
}

/**
 * Handle search button clicks
 */
function handleSearchClick(event) {
    const searchType = event.currentTarget.dataset.search;
    
    switch (searchType) {
        case 'center':
            openCenterSearch();
            break;
        case 'group':
            openGroupSearch();
            break;
    }
}

/**
 * Handle action button clicks
 */
function handleActionClick(event) {
    const action = event.currentTarget.dataset.action;
    
    switch (action) {
        case 'view':
            handleView();
            break;
        case 'select':
            handleSelect();
            break;
        case 'next':
            handleNext();
            break;
        case 'change':
            handleChange();
            break;
        case 'cancel':
            handleCancel();
            break;
    }
}

/**
 * Open Center Search Dialog
 */
function openCenterSearch() {
    console.log('[Change Center/Group] Opening center search dialog');

    const modal = document.getElementById('centerSearchModal');
    const iframe = document.getElementById('centerSearchFrame');
    const modalTitle = document.getElementById('centerSearchModalLabel');

    if (!modal || !iframe || !modalTitle) {
        console.error('[Change Center/Group] Center search modal elements not found');
        return;
    }

    modalTitle.textContent = 'Center Search';
    iframe.src = '../../common/searchDialogs/group-search/group-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    console.log('[Change Center/Group] Center search dialog opened');
}

/**
 * Open Group/SubGroup Search Dialog
 */
function openGroupSearch() {
    const centerId = document.getElementById('CenterId').value.trim();
    
    if (!centerId) {
        showStatus('Please select a Center first', 'error');
        return;
    }

    console.log('[Change Center/Group] Opening subgroup search dialog');

    const modal = document.getElementById('groupSearchModal');
    const iframe = document.getElementById('groupSearchFrame');
    const modalTitle = document.getElementById('groupSearchModalLabel');

    if (!modal || !iframe || !modalTitle) {
        console.error('[Change Center/Group] Group search modal elements not found');
        return;
    }

    modalTitle.textContent = 'Sub Group Search';
    iframe.src = '../../common/searchDialogs/subgroup-search/subgroup-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    console.log('[Change Center/Group] SubGroup search dialog opened');
}

/**
 * Handle messages from search dialogs
 */
function handleSearchMessage(event) {
    const { type, data } = event.data;

    switch (type) {
        case 'GROUP_SELECTED':
            // Center/Group selected from group-search dialog
            console.log('[Change Center/Group] Center selected:', event.data);
            document.getElementById('CenterId').value = event.data.groupId || '';
            document.getElementById('CenterName').value = event.data.groupName || '';
            
            // Update parent context for subgroup search
            parentContext.branchId = event.data.branchId || '0603';
            parentContext.centerId = event.data.groupId || '';
            parentContext.centerName = event.data.groupName || '';
            
            currentCenter = event.data.data || event.data;
            
            // Close the center search modal
            closeCenterSearchModal();
            
            // Clear group fields when center changes
            document.getElementById('GroupId').value = '';
            document.getElementById('GroupName').value = '';
            clearClientTable();
            
            showStatus(`Center '${event.data.groupName}' selected`, 'success');
            break;

        case 'SUBGROUP_SELECTED':
            // SubGroup selected from subgroup-search dialog
            console.log('[Change Center/Group] SubGroup selected:', event.data);
            document.getElementById('GroupId').value = event.data.subGroupId || '';
            document.getElementById('GroupName').value = event.data.subGroupName || '';
            
            currentGroup = event.data.data || event.data;
            
            // Close the group search modal
            closeGroupSearchModal();
            
            showStatus(`Group '${event.data.subGroupName}' selected`, 'success');
            
            // Automatically load group members
            loadGroupMembers();
            break;

        case 'kairo-dataentry-close':
            // Close any open modals
            closeCenterSearchModal();
            closeGroupSearchModal();
            break;
    }
}

/**
 * Close center search modal
 */
function closeCenterSearchModal() {
    const modal = document.getElementById('centerSearchModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
    }
}

/**
 * Close group search modal
 */
function closeGroupSearchModal() {
    const modal = document.getElementById('groupSearchModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
    }
}

/**
 * Handle View action - load center details and group members if group is selected
 */
async function handleView() {
    const centerId = document.getElementById('CenterId').value.trim();
    const groupId = document.getElementById('GroupId').value.trim();
    
    if (!centerId) {
        showStatus('Please enter a Center ID', 'error');
        return;
    }

    try {
        showStatus('Loading center details...', 'info');

        // Try to fetch center details using the group search API
        if (!window.LookupService) {
            showStatus('LookupService not available', 'error');
            return;
        }

        const payload = {
            TableID: 'GroupID',
            OurBranchID: parentContext.branchId || '0603',
            WhereStmt: `GroupID='${centerId}'`,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: '',
            OperatorID: 'CSADM',
            ModuleID: 5060,
            SearchKey: null,
            LanguageID: 'en'
        };

        const result = await window.LookupService.getSearchResult(payload);
        console.log('[Change Center/Group] View Result:', result);

        if (result.success && result.data) {
            const groups = Array.isArray(result.data) ? result.data : (result.Details || []);
            const center = groups.find(g => g.GroupID === centerId);

            if (center) {
                document.getElementById('CenterName').value = center.GroupName || '';
                parentContext.branchId = center.OurBranchID || parentContext.branchId || '0603';
                parentContext.centerId = center.GroupID;
                parentContext.centerName = center.GroupName;
                currentCenter = center;
                
                showStatus(`Center '${center.GroupName}' loaded`, 'success');
                
                // If group ID is also provided, load members
                if (groupId) {
                    await loadGroupMembers();
                }
            } else {
                showStatus('Center not found', 'error');
            }
        } else {
            showStatus('Center not found', 'error');
        }
    } catch (error) {
        console.error('[Change Center/Group] Error loading center:', error);
        showStatus('Error loading center details', 'error');
    }
}

/**
 * Load group members when a subgroup is selected
 */
async function loadGroupMembers() {
    const centerId = document.getElementById('CenterId').value.trim();
    const groupId = document.getElementById('GroupId').value.trim();

    if (!centerId) {
        showStatus('Please select a Center first', 'warning');
        return;
    }

    const tbody = document.querySelector('#clientTable tbody');
    
    try {
        showStatus('Loading group members...', 'info');
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Loading members...</td></tr>';

        // Check if GroupService is available
        if (!window.GroupService) {
            showStatus('GroupService not available', 'error');
            tbody.innerHTML = '<tr class="empty-row"><td colspan="6">Service not available</td></tr>';
            return;
        }

        // Prepare request data for getGroupMemberList
        const requestData = {
            OurBranchID: parentContext.branchId || '0603',
            GroupID: centerId,
            SubGroupID: groupId || '',  // Optional - can be empty to get all members
            OperatorID: 'CSADM',
            ModuleID: 5067
        };

        console.log('[Change Center/Group] Loading members with:', requestData);

        const result = await window.GroupService.getGroupMemberList(requestData);
        console.log('[Change Center/Group] Members Result:', result);

        if (result.success && result.data) {
            // Extract members from response - Details01 contains the member list
            let members = [];
            if (result.data.Details01 && Array.isArray(result.data.Details01) && result.data.Details01.length > 0) {
                members = result.data.Details01;
            }

            clientsData = members;
            renderClientTable(members);

            if (members.length > 0) {
                document.getElementById('selectAll').disabled = false;
                showStatus(`Loaded ${members.length} member(s)`, 'success');
            } else {
                document.getElementById('selectAll').disabled = true;
                tbody.innerHTML = '<tr class="empty-row"><td colspan="6">No members found for this group</td></tr>';
                showStatus('No members found', 'info');
            }
        } else {
            tbody.innerHTML = '<tr class="empty-row"><td colspan="6">No members found</td></tr>';
            document.getElementById('selectAll').disabled = true;
            showStatus('No members found', 'info');
        }

        updateActionButtons();

    } catch (error) {
        console.error('[Change Center/Group] Error loading group members:', error);
        tbody.innerHTML = '<tr class="empty-row"><td colspan="6">Error loading members</td></tr>';
        showStatus('Error loading group members: ' + (error.message || 'Unknown error'), 'error');
    }
}

/**
 * Render client table with member data
 */
function renderClientTable(members) {
    const tbody = document.querySelector('#clientTable tbody');
    
    if (!members || members.length === 0) {
        tbody.innerHTML = '<tr class="empty-row"><td colspan="6">No records to display.</td></tr>';
        return;
    }

    tbody.innerHTML = members.map((member, index) => {
        // Map API response fields to table columns
        const clientId = member.ClientID || member.MemberID || '';
        const clientName = member.ClientName || member.MemberName || member.Name || '';
        const clientType = member.ClientType || member.MemberType || 'Individual';
        const regDate = formatDate(member.RegistrationDate || member.RegDate || '');
        const joinDate = formatDate(member.JoinDate || member.JoiningDate || '');
        
        return `
            <tr data-member-index="${index}">
                <td class="checkbox-col">
                    <input type="checkbox" value="${clientId}" onchange="handleRowCheckbox(this)">
                </td>
                <td>${clientId}</td>
                <td>${clientName}</td>
                <td>${clientType}</td>
                <td>${regDate}</td>
                <td>${joinDate}</td>
            </tr>
        `;
    }).join('');
}

/**
 * Format date for display
 */
function formatDate(dateStr) {
    if (!dateStr) return '';
    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr;
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
        return dateStr;
    }
}

/**
 * Handle individual row checkbox change
 */
function handleRowCheckbox(checkbox) {
    updateSelectedClients();
    updateActionButtons();
    
    // Update select all checkbox state
    const allCheckboxes = document.querySelectorAll('#clientTable tbody input[type="checkbox"]');
    const checkedCount = document.querySelectorAll('#clientTable tbody input[type="checkbox"]:checked').length;
    const selectAll = document.getElementById('selectAll');
    
    if (checkedCount === 0) {
        selectAll.checked = false;
        selectAll.indeterminate = false;
    } else if (checkedCount === allCheckboxes.length) {
        selectAll.checked = true;
        selectAll.indeterminate = false;
    } else {
        selectAll.checked = false;
        selectAll.indeterminate = true;
    }
}

/**
 * Clear client table
 */
function clearClientTable() {
    const tbody = document.querySelector('#clientTable tbody');
    tbody.innerHTML = '<tr class="empty-row"><td colspan="6">No records to display.</td></tr>';
    document.getElementById('selectAll').disabled = true;
    document.getElementById('selectAll').checked = false;
    selectedClients = [];
    clientsData = [];
    updateActionButtons();
}

/**
 * Handle Select All checkbox
 */
function handleSelectAll() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('#clientTable tbody input[type="checkbox"]');
    
    checkboxes.forEach(cb => {
        cb.checked = selectAll.checked;
    });

    updateSelectedClients();
    updateActionButtons();
}

/**
 * Update selected clients array based on checked checkboxes
 */
function updateSelectedClients() {
    const checkboxes = document.querySelectorAll('#clientTable tbody input[type="checkbox"]:checked');
    selectedClients = Array.from(checkboxes).map(cb => cb.value);
}

/**
 * Update action button states based on selection
 */
function updateActionButtons() {
    const hasSelection = selectedClients.length > 0;
    const hasCenter = document.getElementById('CenterId').value.trim() !== '';
    const hasGroup = document.getElementById('GroupId').value.trim() !== '';

    document.querySelector('[data-action="select"]').disabled = !hasSelection;
    document.querySelector('[data-action="next"]').disabled = !hasSelection;
    document.querySelector('[data-action="change"]').disabled = !hasSelection;
}

/**
 * Handle Select action
 */
function handleSelect() {
    updateSelectedClients();
    
    if (selectedClients.length === 0) {
        showStatus('Please select at least one client', 'error');
        return;
    }

    showStatus(`${selectedClients.length} client(s) selected`, 'success');
}

/**
 * Handle Next action
 */
function handleNext() {
    if (selectedClients.length === 0) {
        showStatus('Please select clients first', 'error');
        return;
    }

    showStatus('Moving to next step...', 'info');
    // TODO: Implement next step navigation
}

/**
 * Handle Change action
 */
function handleChange() {
    if (selectedClients.length === 0) {
        showStatus('Please select clients first', 'error');
        return;
    }

    showStatus('Processing center/group change...', 'info');
    // TODO: Implement center/group change logic
}

/**
 * Handle Cancel action
 */
function handleCancel() {
    document.getElementById('CenterId').value = '';
    document.getElementById('CenterName').value = '';
    document.getElementById('GroupId').value = '';
    document.getElementById('GroupName').value = '';
    
    currentCenter = null;
    currentGroup = null;
    parentContext.centerId = '';
    parentContext.centerName = '';
    
    clearClientTable();
    
    showStatus('Cancelled', 'info');
}

/**
 * Show status message
 */
function showStatus(message, type = 'info') {
    const statusEl = document.getElementById('statusMessage');
    const textEl = statusEl.querySelector('.status-text');
    const iconEl = statusEl.querySelector('i');

    textEl.textContent = message;
    
    // Reset classes
    statusEl.classList.remove('hidden', 'success', 'error', 'warning', 'info');
    statusEl.classList.add(type);

    // Update icon
    switch (type) {
        case 'success':
            iconEl.className = 'bi bi-check-circle';
            break;
        case 'error':
            iconEl.className = 'bi bi-exclamation-circle';
            break;
        case 'warning':
            iconEl.className = 'bi bi-exclamation-triangle';
            break;
        default:
            iconEl.className = 'bi bi-info-circle';
    }

    // Auto-hide after 4 seconds
    setTimeout(() => {
        statusEl.classList.add('hidden');
    }, 4000);
}
