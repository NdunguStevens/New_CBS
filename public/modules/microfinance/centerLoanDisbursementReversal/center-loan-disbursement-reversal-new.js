/**
 * Center Loan Disbursement Reversal Module
 * Handles branch, center, group, and scheme search with disbursement reversal operations
 */

// Sample data for Disbursement Reversal
const disbursalData = [
    {
        branchId: '0101',
        centerId: 'C001',
        groupId: 'G001',
        schemeId: 'S001',
        loanAccounts: [
            { clientId: 'CLI001', clientName: 'Ahmed Mohamed', appId: 'APP001', loanAcctId: 'LOAN001', loanAmount: 50000, disbursedAmount: 50000, disbursedBy: 'OFF001' },
            { clientId: 'CLI002', clientName: 'Fatima Hassan', appId: 'APP002', loanAcctId: 'LOAN002', loanAmount: 40000, disbursedAmount: 40000, disbursedBy: 'OFF001' }
        ],
        reason: '',
        remarks: '',
        productId: 'PROD001',
        currencyId: 'KES'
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
    groupName: '',
    schemeId: ''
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
            console.log('[Disbursement Reversal] Services loaded successfully');
        } catch (error) {
            console.error('[Disbursement Reversal] Error loading services:', error);
            showStatus('Failed to load required services', 'error');
        }
    }
}

/**
 * Initialize default values
 */
function initializeDefaultValues() {
    const branchId = document.getElementById('branchId')?.value || '0101';
    parentContext.branchId = branchId;
    console.log('[Disbursement Reversal] Initialized with branch:', branchId);
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Search buttons
    document.querySelectorAll('[data-search]').forEach(btn => {
        btn.addEventListener('click', handleSearchClick);
    });

    // Enter key and blur handlers for ID fields
    setupFieldListeners('branchId', handleViewBranch);
    setupFieldListeners('centerId', handleViewCenter);
    setupFieldListeners('groupId', handleViewGroup);
    setupFieldListeners('schemeId', handleViewScheme);

    // Status close button
    document.querySelector('.status-close')?.addEventListener('click', () => {
        document.getElementById('statusMessage').classList.add('hidden');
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

    field.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handler();
        }
    });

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
        case 'branch':
            openBranchSearch();
            break;
        case 'center':
            openCenterSearch();
            break;
        case 'group':
            openGroupSearch();
            break;
        case 'scheme':
            openSchemeSearch();
            break;
    }
}

// ═══════════════════════════════════════════════════════════════
// SEARCH DIALOG FUNCTIONS
// ═══════════════════════════════════════════════════════════════

function openBranchSearch() {
    console.log('[Disbursement Reversal] Opening branch search dialog');

    const modal = document.getElementById('branchSearchModal');
    const iframe = document.getElementById('branchSearchFrame');

    if (!modal || !iframe) {
        console.error('[Disbursement Reversal] Branch search modal elements not found');
        return;
    }

    iframe.src = '../../common/searchDialogs/branch-search/branch-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

function openCenterSearch() {
    const branchId = document.getElementById('branchId').value.trim();
    
    if (!branchId) {
        showStatus('Please select a Branch first', 'error');
        return;
    }

    console.log('[Disbursement Reversal] Opening center search dialog');

    const modal = document.getElementById('centerSearchModal');
    const iframe = document.getElementById('centerSearchFrame');

    if (!modal || !iframe) {
        console.error('[Disbursement Reversal] Center search modal elements not found');
        return;
    }

    iframe.src = '../../common/searchDialogs/group-search/group-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

function openGroupSearch() {
    const centerId = document.getElementById('centerId').value.trim();
    
    if (!centerId) {
        showStatus('Please select a Center first', 'error');
        return;
    }

    console.log('[Disbursement Reversal] Opening group search dialog');

    const modal = document.getElementById('groupSearchModal');
    const iframe = document.getElementById('groupSearchFrame');

    if (!modal || !iframe) {
        console.error('[Disbursement Reversal] Group search modal elements not found');
        return;
    }

    iframe.src = '../../common/searchDialogs/subgroup-search/subgroup-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

function openSchemeSearch() {
    const centerId = document.getElementById('centerId').value.trim();
    
    if (!centerId) {
        showStatus('Please select a Center first', 'error');
        return;
    }

    console.log('[Disbursement Reversal] Opening scheme search dialog');

    const modal = document.getElementById('schemeSearchModal');
    const iframe = document.getElementById('schemeSearchFrame');

    if (!modal || !iframe) {
        console.error('[Disbursement Reversal] Scheme search modal elements not found');
        return;
    }

    iframe.src = '../../common/searchDialogs/group-loan-scheme-search/group-loan-scheme-search.html';

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

/**
 * Handle messages from search dialogs
 */
function handleSearchMessage(event) {
    const { type } = event.data;

    switch (type) {
        case 'BRANCH_SELECTED':
            console.log('[Disbursement Reversal] Branch selected:', event.data);
            document.getElementById('branchId').value = event.data.branchId || '';
            document.getElementById('branchName').value = event.data.branchName || '';
            
            parentContext.branchId = event.data.branchId || '';
            
            // Clear dependent fields
            clearCenterFields();
            clearGroupFields();
            clearSchemeFields();
            
            closeBranchSearchModal();
            showStatus(`Branch '${event.data.branchName}' selected`, 'success');
            break;

        case 'GROUP_SELECTED':
            // Center selected from group-search dialog
            console.log('[Disbursement Reversal] Center selected:', event.data);
            document.getElementById('centerId').value = event.data.groupId || '';
            document.getElementById('centerName').value = event.data.groupName || '';
            
            parentContext.centerId = event.data.groupId || '';
            parentContext.centerName = event.data.groupName || '';
            
            // Clear dependent fields
            clearGroupFields();
            clearSchemeFields();
            
            closeCenterSearchModal();
            showStatus(`Center '${event.data.groupName}' selected`, 'success');
            break;

        case 'SUBGROUP_SELECTED':
            // Group selected from subgroup-search dialog
            console.log('[Disbursement Reversal] Group selected:', event.data);
            document.getElementById('groupId').value = event.data.subgroupId || '';
            document.getElementById('groupName').value = event.data.subgroupName || '';
            
            parentContext.groupId = event.data.subgroupId || '';
            parentContext.groupName = event.data.subgroupName || '';
            
            closeGroupSearchModal();
            showStatus(`Group '${event.data.subgroupName}' selected`, 'success');
            break;

        case 'GROUP_LOAN_SCHEME_SELECTED':
            // Scheme selected
            console.log('[Disbursement Reversal] Scheme selected:', event.data);
            document.getElementById('schemeId').value = event.data.schemeId || '';
            document.getElementById('schemeName').value = event.data.schemeName || '';
            
            parentContext.schemeId = event.data.schemeId || '';
            
            closeSchemeSearchModal();
            showStatus(`Scheme '${event.data.schemeName}' selected`, 'success');
            
            // Load loan accounts for this scheme
            loadLoanAccountsForScheme(event.data.schemeId);
            break;

        case 'kairo-dataentry-close':
        case 'kairo-search-close':
            closeBranchSearchModal();
            closeCenterSearchModal();
            closeGroupSearchModal();
            closeSchemeSearchModal();
            break;
    }
}

// ═══════════════════════════════════════════════════════════════
// MODAL CLOSE FUNCTIONS
// ═══════════════════════════════════════════════════════════════

function closeBranchSearchModal() {
    const modal = document.getElementById('branchSearchModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
    }
}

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

function closeSchemeSearchModal() {
    const modal = document.getElementById('schemeSearchModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
    }
}

// ═══════════════════════════════════════════════════════════════
// CLEAR FIELD FUNCTIONS
// ═══════════════════════════════════════════════════════════════

function clearCenterFields() {
    document.getElementById('centerId').value = '';
    document.getElementById('centerName').value = '';
    parentContext.centerId = '';
    parentContext.centerName = '';
}

function clearGroupFields() {
    document.getElementById('groupId').value = '';
    document.getElementById('groupName').value = '';
    parentContext.groupId = '';
    parentContext.groupName = '';
}

function clearSchemeFields() {
    document.getElementById('schemeId').value = '';
    document.getElementById('schemeName').value = '';
    parentContext.schemeId = '';
}

// ═══════════════════════════════════════════════════════════════
// VIEW FIELD FUNCTIONS (on blur/enter)
// ═══════════════════════════════════════════════════════════════

async function handleViewBranch() {
    const branchId = document.getElementById('branchId').value.trim();
    
    if (!branchId || branchId === parentContext.branchId) return;

    try {
        if (!window.LookupService) {
            console.warn('[Disbursement Reversal] LookupService not available');
            return;
        }

        const result = await window.LookupService.getBranches({ BankID: "00" });

        if (result.success) {
            const branches = Array.isArray(result.data) ? result.data : (result.Details || []);
            const branch = branches.find(b => b.OurBranchID === branchId);

            if (branch) {
                document.getElementById('branchName').value = branch.BranchName || '';
                parentContext.branchId = branch.OurBranchID;
                showStatus(`Branch '${branch.BranchName}' loaded`, 'success');
            } else {
                showStatus('Branch not found', 'error');
            }
        } else {
            showStatus('Branch not found', 'error');
        }
    } catch (error) {
        console.error('[Disbursement Reversal] Error loading branch:', error);
        showStatus('Error loading branch details', 'error');
    }
}

async function handleViewCenter() {
    const centerId = document.getElementById('centerId').value.trim();
    
    if (!centerId || centerId === parentContext.centerId) return;

    try {
        if (!window.LookupService) {
            console.warn('[Disbursement Reversal] LookupService not available');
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
        console.error('[Disbursement Reversal] Error loading center:', error);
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
            console.warn('[Disbursement Reversal] LookupService not available');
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
        console.error('[Disbursement Reversal] Error loading group:', error);
        showStatus('Error loading group details', 'error');
    }
}

async function handleViewScheme() {
    const schemeId = document.getElementById('schemeId').value.trim();
    
    if (!schemeId || schemeId === parentContext.schemeId) return;

    // Check sample data first
    const data = disbursalData.find(d => d.schemeId === schemeId);
    if (data) {
        loadForm(data);
        currentData = JSON.parse(JSON.stringify(data));
        loadLoanAccountsTable(data.loanAccounts);
        showStatus(`Loan accounts loaded for scheme '${schemeId}'`, 'success');
        return;
    }

    // Try API lookup if no sample data
    try {
        if (!window.LookupService) {
            showStatus('Scheme not found in sample data', 'warning');
            return;
        }

        const payload = {
            TableID: 'GroupDefaultSchemeID',
            WhereStmt: `LoanSchemeID='${schemeId}'`,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: "SchemeTypeID = 'P'",
            OperatorID: 'CSADM',
            ModuleID: 5060,
            OurBranchID: parentContext.branchId || '0101',
            SearchKey: null,
            LanguageID: 'en'
        };

        const result = await window.LookupService.getSearchResult(payload);

        if (result.success && result.data) {
            const schemes = result.data.Details || result.Details || [];
            const scheme = schemes.find(s => s.LoanSchemeID === schemeId);

            if (scheme) {
                document.getElementById('schemeName').value = scheme.Description || '';
                parentContext.schemeId = scheme.LoanSchemeID;
                showStatus(`Scheme '${scheme.Description}' loaded`, 'success');
            } else {
                showStatus('Scheme not found', 'error');
            }
        } else {
            showStatus('Scheme not found', 'error');
        }
    } catch (error) {
        console.error('[Disbursement Reversal] Error loading scheme:', error);
        showStatus('Error loading scheme details', 'error');
    }
}

// ═══════════════════════════════════════════════════════════════
// FORM OPERATIONS
// ═══════════════════════════════════════════════════════════════

function loadLoanAccountsForScheme(schemeId) {
    const data = disbursalData.find(d => d.schemeId === schemeId);
    if (!data) {
        showStatus(`No loan accounts found for scheme '${schemeId}'`, 'info');
        return;
    }
    
    loadForm(data);
    currentData = JSON.parse(JSON.stringify(data));
    loadLoanAccountsTable(data.loanAccounts);
}

function loadForm(data) {
    document.getElementById('branchId').value = data.branchId || '';
    document.getElementById('centerId').value = data.centerId || '';
    document.getElementById('groupId').value = data.groupId || '';
    document.getElementById('schemeId').value = data.schemeId || '';
    document.getElementById('cancellationReason').value = data.reason || '';
    document.getElementById('remarks').value = data.remarks || '';
    document.getElementById('productId').value = data.productId || '';
    document.getElementById('currencyId').value = data.currencyId || '';
}

function loadLoanAccountsTable(accounts) {
    const tbody = document.querySelector('#loanAccountsTable tbody');
    if (!accounts || accounts.length === 0) {
        tbody.innerHTML = '<tr class="empty-row"><td colspan="8">No records to display</td></tr>';
        return;
    }
    tbody.innerHTML = accounts.map((a, i) => `
        <tr>
            <td><input type="checkbox" value="${i}" onchange="handleRowSelect()"></td>
            <td>${a.clientId || ''}</td>
            <td>${a.clientName || ''}</td>
            <td>${a.appId || ''}</td>
            <td>${a.loanAcctId || ''}</td>
            <td>${a.loanAmount || ''}</td>
            <td>${a.disbursedAmount || ''}</td>
            <td>${a.disbursedBy || ''}</td>
        </tr>
    `).join('');
}

function handleSelectAll() {
    const all = document.getElementById('selectAll').checked;
    document.querySelectorAll('#loanAccountsTable input[type="checkbox"]:not(#selectAll)').forEach(cb => {
        cb.checked = all;
    });
    updateActionButtons();
}

function handleRowSelect() {
    updateActionButtons();
}

function updateActionButtons() {
    const checked = document.querySelectorAll('#loanAccountsTable input[type="checkbox"]:not(#selectAll):checked').length;
    // Enable save button when at least one row is selected
    console.log(`[Disbursement Reversal] ${checked} row(s) selected`);
}

function handleView() {
    if (!currentData) {
        showStatus('Load scheme first', 'error');
        return;
    }
    showStatus(`Viewing disbursements for scheme '${currentData.schemeId}'`, 'info');
}

function handleEdit() {
    editMode = !editMode;
    setEditMode(editMode);
    showStatus(editMode ? 'Edit mode enabled' : 'Edit mode disabled', 'info');
}

function handleDelete() {
    if (!currentData) {
        showStatus('Load scheme first', 'error');
        return;
    }
    showStatus('Disbursement deleted', 'error');
    clearForm();
}

function handleSave() {
    const checked = document.querySelectorAll('#loanAccountsTable input[type="checkbox"]:not(#selectAll):checked');
    if (checked.length === 0) {
        showStatus('Select loan account(s) to reverse', 'error');
        return;
    }
    if (!document.getElementById('cancellationReason').value) {
        showStatus('Select cancellation reason', 'error');
        return;
    }
    showStatus(`${checked.length} loan account(s) reversed`, 'success');
    editMode = false;
    setEditMode(false);
}

function handleCancel() {
    clearForm();
}

function clearForm() {
    document.getElementById('branchId').value = '0101';
    document.getElementById('branchName').value = '';
    document.getElementById('centerId').value = '';
    document.getElementById('centerName').value = '';
    document.getElementById('groupId').value = '';
    document.getElementById('groupName').value = '';
    document.getElementById('schemeId').value = '';
    document.getElementById('schemeName').value = '';
    document.getElementById('cancellationReason').value = '';
    document.getElementById('remarks').value = '';
    document.getElementById('productId').value = '';
    document.getElementById('currencyId').value = '';
    
    document.querySelector('#loanAccountsTable tbody').innerHTML = '<tr class="empty-row"><td colspan="8">No records to display</td></tr>';
    document.getElementById('selectAll').checked = false;
    
    // Reset context
    parentContext.branchId = '0101';
    parentContext.centerId = '';
    parentContext.centerName = '';
    parentContext.groupId = '';
    parentContext.groupName = '';
    parentContext.schemeId = '';
    currentData = null;
    
    showStatus('Cancelled', 'info');
}

function setEditMode(enabled) {
    document.getElementById('cancellationReason').disabled = !enabled;
    document.getElementById('remarks').disabled = !enabled;
}

/**
 * Show status message
 */
function showStatus(message, type = 'info') {
    const statusEl = document.getElementById('statusMessage');
    const textEl = statusEl?.querySelector('.status-text');
    const iconEl = statusEl?.querySelector('i');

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
