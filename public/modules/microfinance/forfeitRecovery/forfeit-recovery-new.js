/**
 * Forfeit Recovery Module
 * Handles center, group, client, and officer search with forfeit recovery operations
 */

// Sample data for Forfeit Recovery
const forfeitRecoveryData = [
    {
        centerId: 'C001', 
        groupId: 'G001', 
        clientId: 'CLI001', 
        amountRecovered: 5000, 
        exchangeRate: 1.0, 
        creditOfficer: 'OFF001', 
        remarks: 'Recovery on forfeit', 
        recoveredChargeOff: true, 
        recoveredForfeit: false, 
        transactions: [
            { accountType: 'GL', accountId: 'GL001', description: 'Forfeit Account', transactionType: 'Credit', amount: 3000 }
        ], 
        recoveryDetails: [
            { accountType: 'Customer', accountId: 'ACC001', description: 'Customer Savings', transactionType: 'Debit', amount: 3000 }
        ]
    }
];

let currentData = null;
let editMode = false;

// Context for passing to search dialogs
const parentContext = {
    branchId: '',
    centerId: '',
    centerName: '',
    groupId: '',
    groupName: ''
};

/**
 * Initialize the module
 */
document.addEventListener('DOMContentLoaded', async function() {
    await initializeServices();
    setupEventListeners();
    initializeDefaultValues();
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
            console.log('[Forfeit Recovery] Services loaded successfully');
        } catch (error) {
            console.error('[Forfeit Recovery] Error loading services:', error);
            showStatus('Failed to load required services', 'error');
        }
    }
}

/**
 * Initialize default values
 */
function initializeDefaultValues() {
    // Set default branch (used by group/center search)
    parentContext.branchId = '0101';
    console.log('[Forfeit Recovery] Initialized with default branch:', parentContext.branchId);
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

    // Enter key and blur handlers for ID fields
    setupFieldListeners('centerId', handleViewCenter);
    setupFieldListeners('groupId', handleViewGroup);
    setupFieldListeners('clientId', handleViewClient);
    setupFieldListeners('creditOfficer', handleViewOfficer);

    // Status close button
    document.querySelector('.status-close')?.addEventListener('click', () => {
        document.getElementById('statusMsg').classList.add('hidden');
    });

    // Listen for messages from search dialogs
    window.addEventListener('message', handleSearchMessage);
}

/**
 * Setup enter key and blur listeners for a field
 */
function setupFieldListeners(fieldId, handler) {
    const field = document.getElementById(fieldId);
    if (!field) return;

    // Enter key handler
    field.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handler();
        }
    });

    // Blur handler - fetch details when clicking outside or tabbing away
    field.addEventListener('blur', () => {
        const value = field.value.trim();
        if (value) {
            handler();
        }
    });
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
        case 'client':
            openClientSearch();
            break;
        case 'officer':
            openOfficerSearch();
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
        case 'edit':
            handleEdit();
            break;
        case 'delete':
            handleDelete();
            break;
        case 'save':
            handleSave();
            break;
        case 'cancel':
            handleCancel();
            break;
    }
}

// ═══════════════════════════════════════════════════════════════
// SEARCH DIALOG FUNCTIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Open Center Search Dialog
 */
function openCenterSearch() {
    console.log('[Forfeit Recovery] Opening center search dialog');

    const modal = document.getElementById('centerSearchModal');
    const iframe = document.getElementById('centerSearchFrame');
    const modalTitle = document.getElementById('centerSearchModalLabel');

    if (!modal || !iframe || !modalTitle) {
        console.error('[Forfeit Recovery] Center search modal elements not found');
        return;
    }

    modalTitle.textContent = 'Center Search';
    iframe.src = '../../common/searchDialogs/group-search/group-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    console.log('[Forfeit Recovery] Center search dialog opened');
}

/**
 * Open Group Search Dialog (Subgroup within Center)
 */
function openGroupSearch() {
    const centerId = document.getElementById('centerId').value.trim();
    
    if (!centerId) {
        showStatus('Please select a Center first', 'error');
        return;
    }

    console.log('[Forfeit Recovery] Opening group search dialog');

    const modal = document.getElementById('groupSearchModal');
    const iframe = document.getElementById('groupSearchFrame');
    const modalTitle = document.getElementById('groupSearchModalLabel');

    if (!modal || !iframe || !modalTitle) {
        console.error('[Forfeit Recovery] Group search modal elements not found');
        return;
    }

    modalTitle.textContent = 'Group Search';
    iframe.src = '../../common/searchDialogs/subgroup-search/subgroup-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    console.log('[Forfeit Recovery] Group search dialog opened');
}

/**
 * Open Client Search Dialog
 */
function openClientSearch() {
    console.log('[Forfeit Recovery] Opening client search dialog');

    const modal = document.getElementById('clientSearchModal');
    const iframe = document.getElementById('clientSearchFrame');
    const modalTitle = document.getElementById('clientSearchModalLabel');

    if (!modal || !iframe || !modalTitle) {
        console.error('[Forfeit Recovery] Client search modal elements not found');
        return;
    }

    modalTitle.textContent = 'Client Search';
    iframe.src = '../../common/searchDialogs/client-search/client-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    console.log('[Forfeit Recovery] Client search dialog opened');
}

/**
 * Open Credit Officer Search Dialog
 */
function openOfficerSearch() {
    console.log('[Forfeit Recovery] Opening officer search dialog');

    const modal = document.getElementById('officerSearchModal');
    const iframe = document.getElementById('officerSearchFrame');
    const modalTitle = document.getElementById('officerSearchModalLabel');

    if (!modal || !iframe || !modalTitle) {
        console.error('[Forfeit Recovery] Officer search modal elements not found');
        return;
    }

    modalTitle.textContent = 'Credit Officer Search';
    iframe.src = '../../common/searchDialogs/active-officer-search/active-officer-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    console.log('[Forfeit Recovery] Officer search dialog opened');
}

/**
 * Handle messages from search dialogs
 */
function handleSearchMessage(event) {
    const { type } = event.data;

    switch (type) {
        case 'GROUP_SELECTED':
            // Center selected from group-search dialog
            console.log('[Forfeit Recovery] Center selected:', event.data);
            document.getElementById('centerId').value = event.data.groupId || '';
            document.getElementById('centerName').value = event.data.groupName || '';
            
            parentContext.centerId = event.data.groupId || '';
            parentContext.centerName = event.data.groupName || '';
            
            // Clear dependent fields
            clearGroupFields();
            clearClientFields();
            
            closeCenterSearchModal();
            showStatus(`Center '${event.data.groupName}' selected`, 'success');
            break;

        case 'SUBGROUP_SELECTED':
            // Group selected from subgroup-search dialog
            console.log('[Forfeit Recovery] Group selected:', event.data);
            document.getElementById('groupId').value = event.data.subgroupId || '';
            document.getElementById('groupName').value = event.data.subgroupName || '';
            
            parentContext.groupId = event.data.subgroupId || '';
            parentContext.groupName = event.data.subgroupName || '';
            
            // Clear dependent fields
            clearClientFields();
            
            closeGroupSearchModal();
            showStatus(`Group '${event.data.subgroupName}' selected`, 'success');
            break;

        case 'CLIENT_SELECTED':
            // Client selected
            console.log('[Forfeit Recovery] Client selected:', event.data);
            document.getElementById('clientId').value = event.data.clientId || '';
            document.getElementById('clientName').value = event.data.data?.Name || event.data.data?.ClientName || '';
            
            closeClientSearchModal();
            showStatus(`Client '${event.data.clientId}' selected`, 'success');
            
            // Auto-load forfeit data for this client
            loadForfeitData(event.data.clientId);
            break;

        case 'ACTIVE_OFFICER_SELECTED':
            // Officer selected
            console.log('[Forfeit Recovery] Officer selected:', event.data);
            document.getElementById('creditOfficer').value = event.data.officerId || '';
            document.getElementById('officerName').value = event.data.officerName || '';
            
            closeOfficerSearchModal();
            showStatus(`Officer '${event.data.officerName}' selected`, 'success');
            break;

        case 'kairo-dataentry-close':
        case 'kairo-search-close':
            // Close any open modals
            closeCenterSearchModal();
            closeGroupSearchModal();
            closeClientSearchModal();
            closeOfficerSearchModal();
            break;
    }
}

// ═══════════════════════════════════════════════════════════════
// MODAL CLOSE FUNCTIONS
// ═══════════════════════════════════════════════════════════════

function closeCenterSearchModal() {
    const modal = document.getElementById('centerSearchModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
    }
}

function closeGroupSearchModal() {
    const modal = document.getElementById('groupSearchModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
    }
}

function closeClientSearchModal() {
    const modal = document.getElementById('clientSearchModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
    }
}

function closeOfficerSearchModal() {
    const modal = document.getElementById('officerSearchModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
    }
}

// ═══════════════════════════════════════════════════════════════
// CLEAR FIELD FUNCTIONS
// ═══════════════════════════════════════════════════════════════

function clearGroupFields() {
    document.getElementById('groupId').value = '';
    document.getElementById('groupName').value = '';
    parentContext.groupId = '';
    parentContext.groupName = '';
}

function clearClientFields() {
    document.getElementById('clientId').value = '';
    document.getElementById('clientName').value = '';
}

// ═══════════════════════════════════════════════════════════════
// VIEW FIELD FUNCTIONS (on blur/enter)
// ═══════════════════════════════════════════════════════════════

async function handleViewCenter() {
    const centerId = document.getElementById('centerId').value.trim();
    
    if (!centerId || centerId === parentContext.centerId) return;

    try {
        if (!window.LookupService) {
            console.warn('[Forfeit Recovery] LookupService not available');
            return;
        }

        const payload = {
            TableID: 'GroupID',
            OurBranchID: parentContext.branchId || '0101',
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

        if (result.success && result.data) {
            const groups = Array.isArray(result.data) ? result.data : (result.data.Details || result.Details || []);
            const center = groups.find(g => g.GroupID === centerId);

            if (center) {
                document.getElementById('centerName').value = center.GroupName || '';
                parentContext.centerId = center.GroupID;
                parentContext.centerName = center.GroupName;
                showStatus(`Center '${center.GroupName}' loaded`, 'success');
            } else {
                showStatus('Center not found', 'error');
            }
        } else {
            showStatus('Center not found', 'error');
        }
    } catch (error) {
        console.error('[Forfeit Recovery] Error loading center:', error);
        showStatus('Error loading center details', 'error');
    }
}

async function handleViewGroup() {
    const groupId = document.getElementById('groupId').value.trim();
    
    if (!groupId || groupId === parentContext.groupId) return;

    const centerId = document.getElementById('centerId').value.trim();
    if (!centerId) {
        showStatus('Please select a Center first', 'error');
        return;
    }

    try {
        if (!window.LookupService) {
            console.warn('[Forfeit Recovery] LookupService not available');
            return;
        }

        const payload = {
            TableID: 'SubGroupID',
            OurBranchID: parentContext.branchId || '0101',
            WhereStmt: `SubGroupID='${groupId}'`,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: `GroupID='${centerId}'`,
            OperatorID: 'CSADM',
            ModuleID: 5060,
            SearchKey: null,
            LanguageID: 'en'
        };

        const result = await window.LookupService.getSearchResult(payload);

        if (result.success && result.data) {
            const groups = Array.isArray(result.data) ? result.data : (result.data.Details || result.Details || []);
            const group = groups.find(g => g.SubGroupID === groupId);

            if (group) {
                document.getElementById('groupName').value = group.SubGroupName || '';
                parentContext.groupId = group.SubGroupID;
                parentContext.groupName = group.SubGroupName;
                showStatus(`Group '${group.SubGroupName}' loaded`, 'success');
            } else {
                showStatus('Group not found', 'error');
            }
        } else {
            showStatus('Group not found', 'error');
        }
    } catch (error) {
        console.error('[Forfeit Recovery] Error loading group:', error);
        showStatus('Error loading group details', 'error');
    }
}

async function handleViewClient() {
    const clientId = document.getElementById('clientId').value.trim();
    
    if (!clientId) return;

    // Check sample data first
    const data = forfeitRecoveryData.find(f => f.clientId === clientId);
    if (data) {
        loadForm(data);
        currentData = JSON.parse(JSON.stringify(data));
        loadTransactionTable(data.transactions);
        loadRecoveryTable(data.recoveryDetails);
        showStatus(`Forfeit recovery data loaded for client '${clientId}'`, 'success');
        return;
    }

    // Try API lookup if no sample data
    try {
        if (!window.LookupService) {
            showStatus('Client not found in sample data', 'warning');
            return;
        }

        const payload = {
            TableID: 'ClientID',
            OurBranchID: parentContext.branchId || '0101',
            WhereStmt: `ClientID='${clientId}'`,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: '',
            OperatorID: 'CSADM',
            ModuleID: 5060,
            SearchKey: null,
            LanguageID: 'en'
        };

        const result = await window.LookupService.getSearchResult(payload);

        if (result.success && result.data) {
            const clients = Array.isArray(result.data) ? result.data : (result.data.Details || result.Details || []);
            const client = clients.find(c => c.ClientID === clientId);

            if (client) {
                document.getElementById('clientName').value = client.ClientName || client.Name || '';
                showStatus(`Client '${client.ClientName || client.Name}' found`, 'success');
            } else {
                showStatus('Client not found', 'error');
            }
        } else {
            showStatus('Client not found', 'error');
        }
    } catch (error) {
        console.error('[Forfeit Recovery] Error loading client:', error);
        showStatus('Error loading client details', 'error');
    }
}

async function handleViewOfficer() {
    const officerId = document.getElementById('creditOfficer').value.trim();
    
    if (!officerId) return;

    try {
        if (!window.LookupService) {
            console.warn('[Forfeit Recovery] LookupService not available');
            return;
        }

        const payload = {
            TableID: 'ActiveOfficerID',
            WhereStmt: `OfficerID='${officerId}'`,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: "BankID='00' AND OfficerTypeID in ('CO','AO')",
            OperatorID: 'CSADM',
            ModuleID: 5060,
            OurBranchID: parentContext.branchId || '0101',
            SearchKey: null,
            LanguageID: 'en'
        };

        const result = await window.LookupService.getSearchResult(payload);

        if (result.success && result.data) {
            const officers = Array.isArray(result.data) ? result.data : (result.data.Details || result.Details || []);
            const officer = officers.find(o => o.OfficerID === officerId);

            if (officer) {
                document.getElementById('officerName').value = officer.OfficerName || '';
                showStatus(`Officer '${officer.OfficerName}' loaded`, 'success');
            } else {
                showStatus('Officer not found', 'error');
            }
        } else {
            showStatus('Officer not found', 'error');
        }
    } catch (error) {
        console.error('[Forfeit Recovery] Error loading officer:', error);
        showStatus('Error loading officer details', 'error');
    }
}

// ═══════════════════════════════════════════════════════════════
// FORM OPERATIONS
// ═══════════════════════════════════════════════════════════════

function loadForfeitData(clientId) {
    const data = forfeitRecoveryData.find(f => f.clientId === clientId);
    if (!data) {
        showStatus(`No forfeit data found for client '${clientId}'`, 'info');
        return;
    }
    
    loadForm(data);
    currentData = JSON.parse(JSON.stringify(data));
    loadTransactionTable(data.transactions);
    loadRecoveryTable(data.recoveryDetails);
}

function loadForm(data) {
    document.getElementById('centerId').value = data.centerId || '';
    document.getElementById('groupId').value = data.groupId || '';
    document.getElementById('clientId').value = data.clientId || '';
    document.getElementById('amountRecovered').value = data.amountRecovered || '';
    document.getElementById('exchangeRate').value = data.exchangeRate || '';
    document.getElementById('creditOfficer').value = data.creditOfficer || '';
    document.getElementById('remarks').value = data.remarks || '';
    document.getElementById('recoveredChargeOff').checked = data.recoveredChargeOff || false;
    document.getElementById('recoveredForfeit').checked = data.recoveredForfeit || false;
}

function loadTransactionTable(transactions) {
    const tbody = document.querySelector('#transactionTable tbody');
    if (!transactions || transactions.length === 0) {
        tbody.innerHTML = '<tr class="empty-row"><td colspan="5">No records</td></tr>';
        return;
    }
    tbody.innerHTML = transactions.map(t => `
        <tr>
            <td>${t.accountType || ''}</td>
            <td>${t.accountId || ''}</td>
            <td>${t.description || ''}</td>
            <td>${t.transactionType || ''}</td>
            <td>${t.amount || ''}</td>
        </tr>
    `).join('');
}

function loadRecoveryTable(details) {
    const tbody = document.querySelector('#recoveryTable tbody');
    if (!details || details.length === 0) {
        tbody.innerHTML = '<tr class="empty-row"><td colspan="5">No records</td></tr>';
        return;
    }
    tbody.innerHTML = details.map(d => `
        <tr>
            <td>${d.accountType || ''}</td>
            <td>${d.accountId || ''}</td>
            <td>${d.description || ''}</td>
            <td>${d.transactionType || ''}</td>
            <td>${d.amount || ''}</td>
        </tr>
    `).join('');
}

function switchTab(index) {
    document.querySelectorAll('.tab-button').forEach((btn, i) => {
        btn.classList.toggle('active', i === index);
    });
    document.querySelectorAll('.tab-content').forEach((content, i) => {
        content.classList.toggle('active', i === index);
    });
}

function handleContinue() {
    if (!currentData) {
        showStatus('Load client first', 'error');
        return;
    }
    showStatus('Proceeding to next step', 'info');
}

function handleView() {
    if (!currentData) {
        showStatus('Select client first', 'error');
        return;
    }
    showStatus(`Viewing forfeit recovery for client '${currentData.clientId}'`, 'info');
}

function handleEdit() {
    editMode = !editMode;
    setEditMode(editMode);
    showStatus(editMode ? 'Edit mode enabled' : 'Edit mode disabled', 'info');
}

function handleDelete() {
    if (!currentData) {
        showStatus('Select client first', 'error');
        return;
    }
    showStatus('Recovery deleted', 'error');
    clearForm();
}

function handleSave() {
    if (!document.getElementById('clientId').value) {
        showStatus('Client ID required', 'error');
        return;
    }
    showStatus('Forfeit recovery saved', 'success');
    editMode = false;
    setEditMode(false);
}

function handleCancel() {
    clearForm();
}

function clearForm() {
    document.getElementById('centerId').value = '';
    document.getElementById('centerName').value = '';
    document.getElementById('groupId').value = '';
    document.getElementById('groupName').value = '';
    document.getElementById('clientId').value = '';
    document.getElementById('clientName').value = '';
    document.getElementById('amountRecovered').value = '';
    document.getElementById('exchangeRate').value = '';
    document.getElementById('creditOfficer').value = '';
    document.getElementById('officerName').value = '';
    document.getElementById('remarks').value = '';
    document.getElementById('recoveredChargeOff').checked = false;
    document.getElementById('recoveredForfeit').checked = false;
    
    document.querySelector('#transactionTable tbody').innerHTML = '<tr class="empty-row"><td colspan="5">No records</td></tr>';
    document.querySelector('#recoveryTable tbody').innerHTML = '<tr class="empty-row"><td colspan="5">No records</td></tr>';
    
    // Reset context
    parentContext.centerId = '';
    parentContext.centerName = '';
    parentContext.groupId = '';
    parentContext.groupName = '';
    currentData = null;
    
    showStatus('Cancelled', 'info');
}

function setEditMode(enabled) {
    document.getElementById('amountRecovered').disabled = !enabled;
    document.getElementById('exchangeRate').disabled = !enabled;
    document.getElementById('creditOfficer').disabled = !enabled;
    document.getElementById('remarks').disabled = !enabled;
    document.getElementById('recoveredChargeOff').disabled = !enabled;
    document.getElementById('recoveredForfeit').disabled = !enabled;
}

/**
 * Show status message
 */
function showStatus(message, type = 'info') {
    const statusEl = document.getElementById('statusMsg');
    const textEl = statusEl.querySelector('.status-text');
    const iconEl = statusEl.querySelector('i');

    if (!statusEl || !textEl) {
        console.log(`[Status] ${type}: ${message}`);
        return;
    }

    textEl.textContent = message;
    
    // Reset classes
    statusEl.classList.remove('hidden', 'success', 'error', 'warning', 'info', 'danger');
    statusEl.classList.add(type === 'danger' ? 'error' : type);

    // Update icon
    if (iconEl) {
        switch (type) {
            case 'success':
                iconEl.className = 'bi bi-check-circle';
                break;
            case 'error':
            case 'danger':
                iconEl.className = 'bi bi-exclamation-circle';
                break;
            case 'warning':
                iconEl.className = 'bi bi-exclamation-triangle';
                break;
            default:
                iconEl.className = 'bi bi-info-circle';
        }
    }

    // Auto-hide after 4 seconds
    setTimeout(() => {
        statusEl.classList.add('hidden');
    }, 4000);
}
