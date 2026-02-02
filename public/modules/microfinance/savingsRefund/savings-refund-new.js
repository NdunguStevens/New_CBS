const savingsRefundData = [{centerId: 'C001', centerName: 'Main Center', groupId: 'G001', groupName: 'Unity Group', clientId: 'CLI001', clientName: 'John Doe', exitDate: '2025-01-15', exitReason: 'Graduation', nextOfKin: 'Unknown', unclaimedAmount: 5000, osUnclaimed: 1000, transactionType: 'transfer', accountType: 'customer', accountId: 'ACC001', accountName: 'John Savings', narration: 'Savings refund on exit', transactionAmount: 4000}];
let currentData = null, editMode = false, currentSearchContext = null;

// Context for passing to search dialogs
const parentContext = {
    branchId: '0603',
    centerId: '',
    groupId: ''
};

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    initializeServices();
});

// Setup event listeners
function setupEventListeners() {
    // Search buttons
    document.querySelectorAll('[data-search]').forEach(btn => {
        btn.addEventListener('click', handleSearchClick);
    });

    // Listen for messages from search dialogs
    window.addEventListener('message', handleSearchMessage);

    // Enter key handlers for direct lookup
    document.getElementById('centerId')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleCenterLookup();
        }
    });

    document.getElementById('groupId')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleGroupLookup();
        }
    });

    document.getElementById('clientId')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleClientLookup();
        }
    });
}

// Initialize services
async function initializeServices() {
    if (window.ServiceLoader) {
        try {
            await window.ServiceLoader.loadCore();
            await window.ServiceLoader.loadScript('../../../assets/js/services/shared/lookupService.js');
            await window.ServiceLoader.loadScript('../../../assets/js/services/microfinance/groupService.js');
            console.log('[Savings Refund] Services loaded successfully');
        } catch (error) {
            console.error('[Savings Refund] Error loading services:', error);
            showStatus('Failed to load required services', 'error');
        }
    }
}

// Handle search button clicks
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
    }
}

// Open Center Search Dialog
function openCenterSearch() {
    console.log('[Savings Refund] Opening center search dialog');
    currentSearchContext = 'center';

    const modal = document.getElementById('centerSearchModal');
    const iframe = document.getElementById('centerSearchFrame');
    const modalTitle = document.getElementById('centerSearchModalLabel');

    if (!modal || !iframe || !modalTitle) {
        console.error('[Savings Refund] Center search modal elements not found');
        return;
    }

    modalTitle.textContent = 'Center Search';
    iframe.src = `../../common/searchDialogs/group-search/group-search.html?context=center&branch=0603`;

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    console.log('[Savings Refund] Center search dialog opened');
}

// Open Group Search Dialog (uses subgroup search)
function openGroupSearch() {
    const centerId = document.getElementById('centerId').value.trim();
    
    if (!centerId) {
        showStatus('Please select a Center first', 'error');
        return;
    }

    console.log('[Savings Refund] Opening subgroup search dialog');
    currentSearchContext = 'group';

    const modal = document.getElementById('groupSearchModal');
    const iframe = document.getElementById('groupSearchFrame');
    const modalTitle = document.getElementById('groupSearchModalLabel');

    if (!modal || !iframe || !modalTitle) {
        console.error('[Savings Refund] Group search modal elements not found');
        return;
    }

    modalTitle.textContent = 'Sub Group Search';
    iframe.src = `../../common/searchDialogs/subgroup-search/subgroup-search.html`;

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    console.log('[Savings Refund] Subgroup search dialog opened');
}

// Open Client Search Dialog
function openClientSearch() {
    const centerId = document.getElementById('centerId').value.trim();
    const groupId = document.getElementById('groupId').value.trim();
    
    if (!centerId) {
        showStatus('Please select a Center first', 'error');
        return;
    }

    if (!groupId) {
        showStatus('Please select a Group first', 'error');
        return;
    }

    console.log('[Savings Refund] Opening exited client search dialog');

    const modal = document.getElementById('clientSearchModal');
    const iframe = document.getElementById('clientSearchFrame');
    const modalTitle = document.getElementById('clientSearchModalLabel');

    if (!modal || !iframe || !modalTitle) {
        console.error('[Savings Refund] Client search modal elements not found');
        return;
    }

    modalTitle.textContent = 'Exited Client Search';
    iframe.src = `../../common/searchDialogs/group-exited-client-search/group-exited-client-search.html?branch=0603&centerId=${centerId}&groupId=${groupId}`;

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    console.log('[Savings Refund] Exited client search dialog opened');
}

// Handle messages from search dialogs
function handleSearchMessage(event) {
    const { type, context } = event.data;

    switch (type) {
        case 'GROUP_SELECTED':
            // Handle based on context from message
            if (context === 'center') {
                console.log('[Savings Refund] Center selected:', event.data);
                document.getElementById('centerId').value = event.data.groupId || '';
                document.getElementById('centerName').value = event.data.groupName || '';
                
                // Update parent context for subgroup search
                parentContext.centerId = event.data.groupId || '';
                
                // Clear dependent fields
                clearGroupFields();
                clearClientFields();
                
                closeCenterSearchModal();
            }
            // Reset context
            currentSearchContext = null;
            break;

        case 'SUBGROUP_SELECTED':
            // Handle subgroup selection (for group field)
            console.log('[Savings Refund] Subgroup selected:', event.data);
            document.getElementById('groupId').value = event.data.subGroupId || '';
            document.getElementById('groupName').value = event.data.subGroupName || '';
            
            // Update parent context for exited client search
            parentContext.groupId = event.data.subGroupId || '';
            
            // Clear dependent fields
            clearClientFields();
            
            closeGroupSearchModal();
            break;

        case 'EXITED_CLIENT_SELECTED':
            // Handle exited client selection
            console.log('[Savings Refund] Exited client selected:', event.data);
            document.getElementById('clientId').value = event.data.clientId || '';
            document.getElementById('clientName').value = event.data.clientName || '';
            
            // Populate exit details if available
            if (event.data.exitDate) document.getElementById('exitDate').value = event.data.exitDate;
            if (event.data.exitReason) document.getElementById('exitReason').value = event.data.exitReason;
            if (event.data.nextOfKin) document.getElementById('nextOfKin').value = event.data.nextOfKin;
            if (event.data.unclaimedAmount) document.getElementById('unclaimedAmount').value = event.data.unclaimedAmount;
            if (event.data.osUnclaimed) document.getElementById('osUnclaimed').value = event.data.osUnclaimed;
            
            closeClientSearchModal();
            break;

        case 'CLIENT_SELECTED':
            // Handle regular client selection (for backwards compatibility)
            console.log('[Savings Refund] Client selected:', event.data);
            document.getElementById('clientId').value = event.data.clientId || '';
            document.getElementById('clientName').value = event.data.clientName || '';
            
            closeClientSearchModal();
            
            // Load client exit data
            handleClientLookup();
            break;

        case 'kairo-dataentry-close':
        case 'kairo-search-close':
            // Close any open modals
            closeCenterSearchModal();
            closeGroupSearchModal();
            closeClientSearchModal();
            // Reset context
            currentSearchContext = null;
            break;
    }
}

// Close modal functions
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

// Clear field functions
function clearGroupFields() {
    document.getElementById('groupId').value = '';
    document.getElementById('groupName').value = '';
}

function clearClientFields() {
    document.getElementById('clientId').value = '';
    document.getElementById('clientName').value = '';
}

// Direct lookup functions
async function handleCenterLookup() {
    const centerId = document.getElementById('centerId').value.trim();
    
    if (!centerId) {
        showStatus('Please enter a Center ID', 'error');
        return;
    }

    try {
        showStatus('Loading center details...', 'info');

        // Mock lookup for now - replace with actual API call
        const mockCenter = savingsRefundData.find(s => s.centerId === centerId);
        
        if (mockCenter) {
            document.getElementById('centerName').value = mockCenter.centerName || '';
            showStatus(`Center '${mockCenter.centerName}' loaded`, 'success');
        } else {
            showStatus('Center not found', 'error');
        }
    } catch (error) {
        console.error('[Savings Refund] Error loading center:', error);
        showStatus('Error loading center details', 'error');
    }
}

async function handleGroupLookup() {
    const groupId = document.getElementById('groupId').value.trim();
    
    if (!groupId) {
        showStatus('Please enter a Group ID', 'error');
        return;
    }

    try {
        showStatus('Loading group details...', 'info');

        // Mock lookup for now - replace with actual API call
        const mockGroup = savingsRefundData.find(s => s.groupId === groupId);
        
        if (mockGroup) {
            document.getElementById('groupName').value = mockGroup.groupName || '';
            showStatus(`Group '${mockGroup.groupName}' loaded`, 'success');
        } else {
            showStatus('Group not found', 'error');
        }
    } catch (error) {
        console.error('[Savings Refund] Error loading group:', error);
        showStatus('Error loading group details', 'error');
    }
}

async function handleClientLookup() {
    const clientId = document.getElementById('clientId').value.trim();
    
    if (!clientId) {
        showStatus('Please enter a Client ID', 'error');
        return;
    }

    try {
        showStatus('Loading client details...', 'info');

        const data = savingsRefundData.find(s => s.clientId === clientId);
        
        if (data) {
            loadForm(data);
            currentData = JSON.parse(JSON.stringify(data));
            showStatus(`Client '${data.clientName}' loaded with refund data`, 'success');
        } else {
            showStatus('Client not found', 'error');
        }
    } catch (error) {
        console.error('[Savings Refund] Error loading client:', error);
        showStatus('Error loading client details', 'error');
    }
}

// Legacy functions for backwards compatibility
function handleCenterSearch() { openCenterSearch(); }
function handleGroupSearch() { openGroupSearch(); }
function handleClientSearch() { openClientSearch(); }
function handleTransactionTypeChange() { const type = document.getElementById('transactionType').value; if (type === 'transfer') { document.getElementById('accountType').disabled = false; document.getElementById('accountId').disabled = false; } else { document.getElementById('accountType').disabled = true; document.getElementById('accountId').disabled = true; } }
function handleAccountSearch() { showStatus('Lookup (Account) is a UI stub', 'info'); }
function loadForm(data) { 
    document.getElementById('centerId').value = data.centerId; 
    document.getElementById('centerName').value = data.centerName || '';
    document.getElementById('groupId').value = data.groupId; 
    document.getElementById('groupName').value = data.groupName || '';
    document.getElementById('clientId').value = data.clientId; 
    document.getElementById('clientName').value = data.clientName || '';
    document.getElementById('exitDate').value = data.exitDate; 
    document.getElementById('exitReason').value = data.exitReason; 
    document.getElementById('nextOfKin').value = data.nextOfKin; 
    document.getElementById('unclaimedAmount').value = data.unclaimedAmount; 
    document.getElementById('osUnclaimed').value = data.osUnclaimed; 
    document.getElementById('transactionType').value = data.transactionType; 
    document.getElementById('accountType').value = data.accountType; 
    document.getElementById('accountId').value = data.accountId; 
    document.getElementById('accountName').value = data.accountName; 
    document.getElementById('narration').value = data.narration; 
    document.getElementById('transactionAmount').value = data.transactionAmount; 
}
function handleView() {
    const centerId = document.getElementById('centerId').value.trim();
    const groupId = document.getElementById('groupId').value.trim();
    const clientId = document.getElementById('clientId').value.trim();
    
    if (!centerId || !groupId || !clientId) {
        showStatus('Please fill all client details (Center, Group, and Client)', 'error');
        return;
    }
    
    if (!currentData) {
        showStatus('No data found for this client', 'error');
        return;
    }
    
    showStatus(`Viewing refund data for client '${currentData.clientName}'`, 'success');
}
function handleIdentification() { showStatus('Identification functionality - to be implemented', 'info'); }
function handleAdd() { clearForm(); editMode = true; showStatus('Add mode enabled', 'info'); }
function handleSave() { if (!document.getElementById('clientId').value) { showStatus('Client ID required', 'error'); return; } showStatus('Refund saved', 'success'); editMode = false; }
function handleCancel() { clearForm(); }
function clearForm() { 
    document.getElementById('centerId').value = ''; 
    document.getElementById('centerName').value = '';
    document.getElementById('groupId').value = ''; 
    document.getElementById('groupName').value = '';
    document.getElementById('clientId').value = ''; 
    document.getElementById('clientName').value = '';
    document.getElementById('exitDate').value = ''; 
    document.getElementById('exitReason').value = ''; 
    document.getElementById('nextOfKin').value = ''; 
    document.getElementById('unclaimedAmount').value = ''; 
    document.getElementById('osUnclaimed').value = ''; 
    document.getElementById('transactionType').value = ''; 
    document.getElementById('accountType').value = ''; 
    document.getElementById('accountId').value = ''; 
    document.getElementById('accountName').value = ''; 
    document.getElementById('narration').value = ''; 
    document.getElementById('transactionAmount').value = ''; 
    showStatus('Cancelled', 'info'); 
}


function showStatus(msg, type = 'info') {
    // Create or get snackbar container
    let container = document.getElementById('snackbarContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'snackbarContainer';
        container.className = 'snackbar-container';
        document.body.appendChild(container);
    }

    // Create snackbar element
    const snackbar = document.createElement('div');
    snackbar.className = `snackbar snackbar-${type}`;
    
    // Add icon based on type
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    
    snackbar.innerHTML = `
        <span class="snackbar-icon">${icons[type] || icons.info}</span>
        <span class="snackbar-message">${msg}</span>
    `;
    
    container.appendChild(snackbar);
    
    // Trigger animation
    setTimeout(() => snackbar.classList.add('show'), 10);
    
    // Remove after delay
    setTimeout(() => {
        snackbar.classList.remove('show');
        setTimeout(() => snackbar.remove(), 300);
    }, 4000);
}

document.addEventListener('DOMContentLoaded', () => { 
    const style = document.createElement('style'); 
    style.textContent = `
        .input-group-icon { 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            width: 32px; 
            height: 32px; 
            margin-left: -35px; 
            color: var(--text-gray); 
            cursor: pointer; 
        }
        
        .snackbar-container {
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 12px;
            pointer-events: none;
        }
        
        .snackbar {
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 300px;
            max-width: 500px;
            padding: 14px 20px;
            background: #323232;
            color: #fff;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            font-size: 14px;
            font-weight: 500;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            pointer-events: auto;
        }
        
        .snackbar.show {
            opacity: 1;
            transform: translateY(0);
        }
        
        .snackbar-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            font-size: 16px;
            font-weight: bold;
            flex-shrink: 0;
        }
        
        .snackbar-success {
            background: #2e7d32;
        }
        
        .snackbar-success .snackbar-icon {
            background: rgba(255, 255, 255, 0.2);
        }
        
        .snackbar-error {
            background: #c62828;
        }
        
        .snackbar-error .snackbar-icon {
            background: rgba(255, 255, 255, 0.2);
        }
        
        .snackbar-warning {
            background: #f57c00;
        }
        
        .snackbar-warning .snackbar-icon {
            background: rgba(255, 255, 255, 0.2);
        }
        
        .snackbar-info {
            background: #0288d1;
        }
        
        .snackbar-info .snackbar-icon {
            background: rgba(255, 255, 255, 0.2);
        }
        
        .snackbar-message {
            flex: 1;
            line-height: 1.4;
        }
    `; 
    document.head.appendChild(style); 
});
