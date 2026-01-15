// Unlock System Record Locks - Main JavaScript

// Status Bar (Overdraft-like)
const statusBar = document.getElementById('statusMessage');
const statusIcon = statusBar?.querySelector('.bi');
const statusText = statusBar?.querySelector('.status-text');
const statusClose = statusBar?.querySelector('.status-close');
let statusTimer;

const statusIcons = {
    success: 'bi-check-circle',
    error: 'bi-x-circle',
    warning: 'bi-exclamation-triangle',
    info: 'bi-info-circle'
};

function showStatus(message, type = 'info') {
    if (!statusBar || !statusIcon || !statusText) return;

    clearTimeout(statusTimer);
    statusBar.classList.remove('hidden', 'success', 'error', 'warning', 'info');
    statusBar.classList.add(type);
    statusIcon.className = `bi ${statusIcons[type] || statusIcons.info}`;
    statusText.textContent = message;
    statusTimer = setTimeout(hideStatus, 4500);
}

function hideStatus() {
    statusBar?.classList.add('hidden');
}

statusClose?.addEventListener('click', hideStatus);

// Left navigation (Overdraft-like)
const navToggle = document.querySelector('.nav-toggle');
const navItemsWrap = document.querySelector('.nav-items');

function setActiveSection(section) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.section === section);
    });

    const activeItem = document.querySelector(`.nav-item[data-section="${section}"]`);
    if (activeItem && navToggle) {
        const iconClass = activeItem.querySelector('i')?.className;
        const text = activeItem.querySelector('span')?.textContent;
        if (iconClass) navToggle.querySelector('i').className = iconClass;
        if (text) navToggle.querySelector('.nav-toggle-label').textContent = text;
        navToggle.dataset.currentSection = section;
    }

    document.querySelectorAll('.form-section').forEach(sec => {
        sec.classList.toggle('hidden', sec.dataset.section !== section);
    });
}

// DOM Elements
const viewBtn = document.getElementById('viewBtn');
const deleteBtn = document.getElementById('deleteBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Form Elements
const branchId = document.getElementById('branchId');
const branchName = document.getElementById('branchName');
const searchBranchBtn = document.getElementById('searchBranchBtn');

// Table Elements
const locksTableBody = document.getElementById('locksTableBody');
const recordCount = document.getElementById('recordCount');

// Stats Elements
const statTotal = document.getElementById('statTotal');
const statOldest = document.getElementById('statOldest');
const statUnlocked = document.getElementById('statUnlocked');

// Data Storage
let lockedRecords = [];
let stats = {
    total: 0,
    oldest: '--',
    unlockedToday: 0
};

// Event Listeners
viewBtn.addEventListener('click', viewLockedRecords);
deleteBtn.addEventListener('click', deleteSelectedRecords);
cancelBtn.addEventListener('click', resetForm);
searchBranchBtn.addEventListener('click', searchBranch);

// Branch ID change listener
branchId.addEventListener('change', () => {
    if (branchId.value.trim()) {
        viewLockedRecords();
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    navToggle?.addEventListener('click', () => {
        const collapsed = navToggle.classList.toggle('collapsed');
        navItemsWrap?.classList.toggle('collapsed', collapsed);
    });

    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => setActiveSection(btn.dataset.section));
    });

    setActiveSection('branch');
    updateStats();
});

function viewLockedRecords() {
    if (!branchId.value.trim()) {
        showMessage('Please enter or select a Branch ID', 'warning');
        return;
    }

    // In a real application, this would fetch data from the backend
    showMessage('Loading locked records...', 'info');
    
    // Clear current records
    lockedRecords = [];
    renderTable();
    updateStats();

    setActiveSection('records');
}

function renderTable() {
    locksTableBody.innerHTML = '';

    if (lockedRecords.length === 0) {
        locksTableBody.innerHTML = `
            <tr class="empty-row">
                <td colspan="7">No records to display.</td>
            </tr>
        `;
        recordCount.textContent = '0';
        return;
    }

    lockedRecords.forEach((record, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <input type="checkbox" class="table-checkbox" 
                    ${record.selected ? 'checked' : ''} 
                    onchange="toggleSelection(${record.id})">
            </td>
            <td>${record.branchId}</td>
            <td>${record.moduleName}</td>
            <td>${record.pkKey}</td>
            <td>${record.operatorId}</td>
            <td>${record.lockedOn}</td>
            <td>
                <button class="table-action-btn btn-unlock-row" onclick="unlockRow(${record.id})">
                    <i class="bi bi-unlock"></i> Unlock
                </button>
                <button class="table-action-btn btn-delete-row" onclick="deleteRow(${record.id})">
                    <i class="bi bi-trash"></i> Delete
                </button>
            </td>
        `;
        locksTableBody.appendChild(row);
    });

    recordCount.textContent = lockedRecords.length;
}

function toggleSelection(id) {
    const record = lockedRecords.find(r => r.id === id);
    if (record) {
        record.selected = !record.selected;
    }
}

function unlockRow(id) {
    const record = lockedRecords.find(r => r.id === id);
    if (!record) return;

    if (confirm(`Are you sure you want to unlock record:\nModule: ${record.moduleName}\nPK Key: ${record.pkKey}?`)) {
        // Remove from locked records
        lockedRecords = lockedRecords.filter(r => r.id !== id);
        stats.total = lockedRecords.length;
        stats.unlockedToday++;
        
        renderTable();
        updateStats();
        showMessage('Record unlocked successfully', 'success');
    }
}

function deleteRow(id) {
    const record = lockedRecords.find(r => r.id === id);
    if (!record) return;

    if (confirm(`Are you sure you want to delete lock record:\nModule: ${record.moduleName}\nPK Key: ${record.pkKey}?`)) {
        // Remove from locked records
        lockedRecords = lockedRecords.filter(r => r.id !== id);
        stats.total = lockedRecords.length;
        
        renderTable();
        updateStats();
        showMessage('Lock record deleted successfully', 'success');
    }
}

function deleteSelectedRecords() {
    const selectedRecords = lockedRecords.filter(r => r.selected);
    
    if (selectedRecords.length === 0) {
        showMessage('Please select at least one record to delete', 'warning');
        return;
    }

    if (confirm(`Are you sure you want to delete ${selectedRecords.length} selected lock record(s)?`)) {
        lockedRecords = lockedRecords.filter(r => !r.selected);
        stats.total = lockedRecords.length;
        
        renderTable();
        updateStats();
        showMessage(`${selectedRecords.length} lock record(s) deleted successfully`, 'success');
    }
}

function searchBranch() {
    // Branch search functionality - to be implemented with real data
    showMessage('Branch search feature - connect to backend', 'info');
}

function resetForm() {
    // Reset to default branch
    branchId.value = '0101';
    branchName.value = 'Head Office';
    
    // Clear locked records
    lockedRecords = [];
    renderTable();
    
    // Reset stats
    stats.total = 0;
    stats.oldest = '--';
    updateStats();

    setActiveSection('branch');
    showMessage('Form reset successfully', 'info');
}

function updateStats() {
    calculateOldestLock();
    statTotal.textContent = stats.total;
    statOldest.textContent = stats.oldest;
    statUnlocked.textContent = stats.unlockedToday;
}

function calculateOldestLock() {
    if (lockedRecords.length === 0) {
        stats.oldest = '--';
        return;
    }

    // Find the oldest lock date
    const dates = lockedRecords.map(r => new Date(r.lockedOn));
    const oldestDate = new Date(Math.min(...dates));
    const now = new Date();
    const diffMs = now - oldestDate;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        stats.oldest = 'Today';
    } else if (diffDays === 1) {
        stats.oldest = '1 day';
    } else {
        stats.oldest = `${diffDays} days`;
    }
}

function showMessage(message, type) {
    showStatus(message, type);
}
