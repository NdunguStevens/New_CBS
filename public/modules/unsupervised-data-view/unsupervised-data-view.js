// Unsupervised Data View - Main JavaScript

// DOM Elements
const rejectBtn = document.getElementById('rejectBtn');
const dataTableBody = document.getElementById('dataTableBody');
const statusMessage = document.getElementById('statusMessage');
const messageText = document.getElementById('messageText');
const messageCode = document.getElementById('messageCode');

// Data Storage
let unsupervisedData = [];
let selectedRow = null;

// Event Listeners
rejectBtn.addEventListener('click', rejectSelectedData);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadUnsupervisedData();
    updateRejectButton();
});

function loadUnsupervisedData() {
    // In a real application, this would fetch data from the backend
    // For now, we start with empty data as per requirements
    unsupervisedData = [];
    
    renderTable();
    updateStatusMessage();
    updateRejectButton();
}

function renderTable() {
    dataTableBody.innerHTML = '';

    if (unsupervisedData.length === 0) {
        dataTableBody.innerHTML = `
            <tr class="empty-row">
                <td colspan="4">No records to display.</td>
            </tr>
        `;
        return;
    }

    unsupervisedData.forEach((data, index) => {
        const row = document.createElement('tr');
        row.className = 'clickable';
        row.dataset.index = index;
        
        if (selectedRow === index) {
            row.style.backgroundColor = 'rgba(74, 144, 226, 0.1)';
        }
        
        row.innerHTML = `
            <td>${data.moduleName}</td>
            <td>${data.operatorId}</td>
            <td>${data.eventId}</td>
            <td>${data.remarks}</td>
        `;
        
        row.addEventListener('click', () => selectRow(index));
        dataTableBody.appendChild(row);
    });
}

function selectRow(index) {
    selectedRow = index;
    renderTable();
    updateRejectButton();
}

function rejectSelectedData() {
    if (selectedRow === null) {
        showMessage('Please select a record to reject', 'warning');
        return;
    }

    const data = unsupervisedData[selectedRow];
    
    if (confirm(`Are you sure you want to reject this record?\n\nModule: ${data.moduleName}\nOperator: ${data.operatorId}\nEvent: ${data.eventId}`)) {
        // In a real application, this would send rejection to backend
        unsupervisedData.splice(selectedRow, 1);
        selectedRow = null;
        
        renderTable();
        updateStatusMessage();
        updateRejectButton();
        showMessage('Record rejected successfully', 'success');
    }
}

function updateStatusMessage() {
    if (unsupervisedData.length === 0) {
        statusMessage.className = 'status-message error';
        messageText.textContent = 'There is no data to supervise';
        messageCode.textContent = '[No:235608]';
    } else {
        statusMessage.className = 'status-message info';
        messageText.textContent = `${unsupervisedData.length} record(s) pending supervision`;
        messageCode.textContent = '';
    }
}

function updateRejectButton() {
    rejectBtn.disabled = selectedRow === null;
}

function showMessage(message, type) {
    // Simple alert for now - can be replaced with toast notifications
    const icon = {
        success: '✓',
        error: '✗',
        warning: '⚠',
        info: 'ℹ'
    };

    alert(`${icon[type] || ''} ${message}`);
}

// Auto-refresh data periodically (every 30 seconds)
// Uncomment when backend is ready
// setInterval(() => {
//     loadUnsupervisedData();
// }, 30000);
