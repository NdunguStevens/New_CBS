// Sample data for Center Member Maintenance
const memberData = [
    {
        id: 'CMM001',
        referenceNo: 'REF001',
        series: 'S001',
        clientId: 'CLI001',
        clientName: 'Ahmed Mohamed',
        centerId: 'C001',
        centerName: 'Downtown Center',
        groupId: 'G001',
        groupName: 'Group 1',
        joinOn: '10-Jan-2026',
        maxGroupLoans: 3,
        maxGroupLoanLimit: 50000,
        maxOtherLoans: 1,
        maxOtherLoanLimit: 20000,
        centerLeader: 'Yes'
    },
    {
        id: 'CMM002',
        referenceNo: 'REF002',
        series: 'S002',
        clientId: 'CLI002',
        clientName: 'Fatima Hassan',
        centerId: 'C001',
        centerName: 'Downtown Center',
        groupId: 'G001',
        groupName: 'Group 1',
        joinOn: '11-Jan-2026',
        maxGroupLoans: 2,
        maxGroupLoanLimit: 40000,
        maxOtherLoans: 0,
        maxOtherLoanLimit: 0,
        centerLeader: 'No'
    }
];

let currentMember = null;
let isEditMode = false;

function initializeCenterMemberMaintenance() {
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('clientId').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleClientSearch();
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.altKey) {
            switch(e.key.toUpperCase()) {
                case 'V': handleView(); break;
                case 'A': handleAdd(); break;
                case 'E': handleEdit(); break;
                case 'D': handleDelete(); break;
                case 'S': handleSave(); break;
                case 'C': handleCancel(); break;
            }
        }
    });
}

function handleClientSearch() {
    const clientId = document.getElementById('clientId').value.trim();
    
    if (!clientId) {
        showStatus('Please enter a Client ID to search', 'error');
        return;
    }
    
    const member = memberData.find(m => m.clientId === clientId);
    
    if (!member) {
        showStatus(`Client ID '${clientId}' not found`, 'error');
        clearForm();
        return;
    }
    
    currentMember = JSON.parse(JSON.stringify(member));
    populateForm(member);
    setEditMode(false);
    showStatus(`Member '${member.clientName}' loaded successfully`, 'success');
}

function handleCenterSearch() {
    showStatus('Lookup (Center) is a UI stub in this prototype', 'info');
}

function handleGroupSearch() {
    showStatus('Lookup (Group) is a UI stub in this prototype', 'info');
}

function populateForm(member) {
    document.getElementById('referenceNo').value = member.referenceNo;
    document.getElementById('series').value = member.series;
    document.getElementById('clientId').value = member.clientId;
    document.getElementById('clientName').value = member.clientName;
    document.getElementById('centerId').value = member.centerId;
    document.getElementById('centerName').value = member.centerName;
    document.getElementById('groupId').value = member.groupId;
    document.getElementById('groupName').value = member.groupName;
    document.getElementById('joinOn').value = member.joinOn;
    document.getElementById('maxGroupLoans').value = member.maxGroupLoans;
    document.getElementById('maxGroupLoanLimit').value = member.maxGroupLoanLimit;
    document.getElementById('maxOtherLoans').value = member.maxOtherLoans;
    document.getElementById('maxOtherLoanLimit').value = member.maxOtherLoanLimit;
    document.getElementById('centerLeader').value = member.centerLeader;
}

function clearForm() {
    document.getElementById('referenceNo').value = '';
    document.getElementById('series').value = '';
    document.getElementById('clientId').value = '';
    document.getElementById('clientName').value = '';
    document.getElementById('centerId').value = '';
    document.getElementById('centerName').value = '';
    document.getElementById('groupId').value = '';
    document.getElementById('groupName').value = '';
    document.getElementById('joinOn').value = '';
    document.getElementById('maxGroupLoans').value = '';
    document.getElementById('maxGroupLoanLimit').value = '';
    document.getElementById('maxOtherLoans').value = '';
    document.getElementById('maxOtherLoanLimit').value = '';
    document.getElementById('centerLeader').value = '';
    currentMember = null;
    setEditMode(false);
}

function handleView() {
    if (!currentMember) {
        showStatus('Please select a member first', 'error');
        return;
    }
    
    setEditMode(false);
    populateForm(currentMember);
    showStatus(`Viewing member '${currentMember.clientName}'`, 'info');
}

function handleAdd() {
    clearForm();
    setEditMode(true);
    showStatus('Creating new member', 'warning');
}

function handleEdit() {
    if (!currentMember) {
        showStatus('Please select a member first', 'error');
        return;
    }
    
    setEditMode(true);
    showStatus(`Editing member '${currentMember.clientName}'`, 'warning');
}

function handleDelete() {
    if (!currentMember) {
        showStatus('Please select a member first', 'error');
        return;
    }
    
    if (confirm(`Delete member '${currentMember.clientId}'?`)) {
        const index = memberData.indexOf(currentMember);
        if (index > -1) {
            memberData.splice(index, 1);
        }
        clearForm();
        showStatus(`Member '${currentMember.clientId}' deleted successfully`, 'success');
    }
}

function handleSave() {
    if (!validateForm()) {
        return;
    }
    
    if (!currentMember) {
        const newMember = {
            id: 'CMM' + (memberData.length + 1).toString().padStart(3, '0'),
            referenceNo: document.getElementById('referenceNo').value.trim(),
            series: document.getElementById('series').value.trim(),
            clientId: document.getElementById('clientId').value.trim(),
            clientName: document.getElementById('clientName').value.trim(),
            centerId: document.getElementById('centerId').value.trim(),
            centerName: document.getElementById('centerName').value.trim(),
            groupId: document.getElementById('groupId').value.trim(),
            groupName: document.getElementById('groupName').value.trim(),
            joinOn: document.getElementById('joinOn').value,
            maxGroupLoans: parseInt(document.getElementById('maxGroupLoans').value) || 0,
            maxGroupLoanLimit: parseInt(document.getElementById('maxGroupLoanLimit').value) || 0,
            maxOtherLoans: parseInt(document.getElementById('maxOtherLoans').value) || 0,
            maxOtherLoanLimit: parseInt(document.getElementById('maxOtherLoanLimit').value) || 0,
            centerLeader: document.getElementById('centerLeader').value
        };
        memberData.push(newMember);
        currentMember = newMember;
    } else {
        currentMember.referenceNo = document.getElementById('referenceNo').value.trim();
        currentMember.series = document.getElementById('series').value.trim();
        currentMember.centerId = document.getElementById('centerId').value.trim();
        currentMember.centerName = document.getElementById('centerName').value.trim();
        currentMember.groupId = document.getElementById('groupId').value.trim();
        currentMember.groupName = document.getElementById('groupName').value.trim();
        currentMember.joinOn = document.getElementById('joinOn').value;
        currentMember.maxGroupLoans = parseInt(document.getElementById('maxGroupLoans').value) || 0;
        currentMember.maxGroupLoanLimit = parseInt(document.getElementById('maxGroupLoanLimit').value) || 0;
        currentMember.maxOtherLoans = parseInt(document.getElementById('maxOtherLoans').value) || 0;
        currentMember.maxOtherLoanLimit = parseInt(document.getElementById('maxOtherLoanLimit').value) || 0;
        currentMember.centerLeader = document.getElementById('centerLeader').value;
    }
    
    setEditMode(false);
    showStatus(`Member '${currentMember.clientId}' saved successfully`, 'success');
}

function handleCancel() {
    if (isEditMode) {
        if (currentMember) {
            populateForm(currentMember);
        } else {
            clearForm();
        }
        setEditMode(false);
        showStatus('Changes cancelled', 'warning');
    } else {
        clearForm();
        showStatus('Cancelled', 'info');
    }
}

function validateForm() {
    const clientId = document.getElementById('clientId').value.trim();
    const centerId = document.getElementById('centerId').value.trim();
    const groupId = document.getElementById('groupId').value.trim();
    
    if (!clientId) {
        showStatus('Client ID is required', 'error');
        return false;
    }
    
    if (!centerId) {
        showStatus('Center ID is required', 'error');
        return false;
    }
    
    if (!groupId) {
        showStatus('Group ID is required', 'error');
        return false;
    }
    
    return true;
}

function setEditMode(enabled) {
    isEditMode = enabled;
    const editBtn = document.querySelector('.action-button.edit');
    const deleteBtn = document.querySelector('.action-button.delete');
    const saveBtn = document.querySelector('.action-button.save');
    const addBtn = document.querySelector('.action-button.add');
    
    const inputs = document.querySelectorAll('.field-control input, .field-control select');
    inputs.forEach(input => {
        if (input.hasAttribute('readonly')) {
            input.disabled = true;
        } else {
            input.disabled = !enabled;
        }
    });
    
    if (enabled) {
        editBtn.disabled = true;
        deleteBtn.disabled = true;
        addBtn.disabled = true;
        saveBtn.disabled = false;
    } else {
        editBtn.disabled = !currentMember;
        deleteBtn.disabled = !currentMember;
        addBtn.disabled = false;
        saveBtn.disabled = true;
    }
}

function showStatus(message, type = 'info') {
    const statusMsg = document.getElementById('statusMsg');
    statusMsg.textContent = message;
    statusMsg.className = `status-message show status-${type}`;
    
    setTimeout(() => {
        statusMsg.classList.remove('show');
    }, 4000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeCenterMemberMaintenance);

// Add input-group-icon styling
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
        transition: color 0.3s;
    }
    
    .input-group-icon:hover {
        color: var(--primary);
    }
    
    .field-control {
        display: flex;
        align-items: center;
        position: relative;
    }
    
    .field-control input {
        width: 100%;
    }
`;
document.head.appendChild(style);
