// Sample data for Role Maintenance
const roleSampleData = [
    {
        id: 'R001',
        name: 'System Administrator',
        accessLevel: 'High',
        cashierRole: true,
        createdBy: 'ADMIN001',
        createdOn: '2024-01-15 10:30',
        modifiedBy: 'ADMIN001',
        modifiedOn: '2024-01-20 14:45',
        supervisedBy: 'SUPER001',
        supervisedOn: '2024-01-20 15:00'
    },
    {
        id: 'R002',
        name: 'Teller',
        accessLevel: 'Medium',
        cashierRole: true,
        createdBy: 'ADMIN001',
        createdOn: '2024-01-10 09:15',
        modifiedBy: 'ADMIN002',
        modifiedOn: '2024-01-18 11:20',
        supervisedBy: 'SUPER001',
        supervisedOn: '2024-01-18 12:00'
    },
    {
        id: 'R003',
        name: 'Report Viewer',
        accessLevel: 'Low',
        cashierRole: false,
        createdBy: 'ADMIN001',
        createdOn: '2024-01-05 08:00',
        modifiedBy: null,
        modifiedOn: null,
        supervisedBy: null,
        supervisedOn: null
    }
];

let currentRole = null;
let isEditMode = false;
let selectedRoleIndex = -1;

// Initialize the module
function initializeRoleMaintenance() {
    loadRoleData();
    setupEventListeners();
}

function loadRoleData() {
    // Load sample data into table (if table view is added)
    console.log('Role data loaded:', roleSampleData);
}

function setupEventListeners() {
    const roleIdInput = document.getElementById('roleId');
    const roleNameInput = document.getElementById('roleName');
    
    // Search on Enter key
    roleIdInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleRoleSearch();
    });
    
    // Navigate with keyboard shortcuts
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

function handleRoleSearch() {
    const roleId = document.getElementById('roleId').value.trim();
    
    if (!roleId) {
        showStatus('Please enter a Role ID to search', 'error');
        return;
    }
    
    const role = roleSampleData.find(r => r.id === roleId);
    
    if (!role) {
        showStatus(`Role ID '${roleId}' not found`, 'error');
        clearFormFields();
        return;
    }
    
    selectedRoleIndex = roleSampleData.indexOf(role);
    currentRole = { ...role };
    populateForm(role);
    setEditMode(false);
    showStatus(`Role '${role.name}' loaded successfully`, 'success');
}

function populateForm(role) {
    document.getElementById('roleId').value = role.id;
    document.getElementById('roleName').value = role.name;
    document.getElementById('accessLevel').value = role.accessLevel;
    document.getElementById('cashierRole').checked = role.cashierRole;
    document.getElementById('createdBy').value = role.createdBy;
    document.getElementById('createdOn').value = role.createdOn;
    document.getElementById('modifiedBy').value = role.modifiedBy || '-';
    document.getElementById('modifiedOn').value = role.modifiedOn || '-';
    document.getElementById('supervisedBy').value = role.supervisedBy || '-';
    document.getElementById('supervisedOn').value = role.supervisedOn || '-';
}

function clearFormFields() {
    document.getElementById('roleId').value = '';
    document.getElementById('roleName').value = '';
    document.getElementById('accessLevel').value = '--Select--';
    document.getElementById('cashierRole').checked = false;
    document.getElementById('createdBy').value = '';
    document.getElementById('createdOn').value = '';
    document.getElementById('modifiedBy').value = '';
    document.getElementById('modifiedOn').value = '';
    document.getElementById('supervisedBy').value = '';
    document.getElementById('supervisedOn').value = '';
    currentRole = null;
    selectedRoleIndex = -1;
}

function handleView() {
    if (!currentRole) {
        showStatus('Please select a role first', 'error');
        return;
    }
    
    setEditMode(false);
    populateForm(currentRole);
    showStatus(`Viewing role '${currentRole.name}'`, 'info');
}

function handleAdd() {
    clearFormFields();
    setEditMode(true);
    document.getElementById('roleId').focus();
    showStatus('Ready to add new role', 'info');
}

function handleEdit() {
    if (!currentRole) {
        showStatus('Please select a role first', 'error');
        return;
    }
    
    if (isEditMode) {
        showStatus('Already in edit mode', 'warning');
        return;
    }
    
    setEditMode(true);
    document.getElementById('roleName').focus();
    showStatus(`Editing role '${currentRole.name}'`, 'warning');
}

function handleDelete() {
    if (!currentRole) {
        showStatus('Please select a role first', 'error');
        return;
    }
    
    if (confirm(`Are you sure you want to delete role '${currentRole.id}'?`)) {
        const index = roleSampleData.indexOf(currentRole);
        if (index > -1) {
            roleSampleData.splice(index, 1);
        }
        clearFormFields();
        setEditMode(false);
        showStatus(`Role '${currentRole.id}' deleted successfully`, 'success');
        currentRole = null;
    }
}

function handleSave() {
    const roleId = document.getElementById('roleId').value.trim();
    const roleName = document.getElementById('roleName').value.trim();
    const accessLevel = document.getElementById('accessLevel').value;
    
    // Validation
    if (!roleId) {
        showStatus('Role ID is required', 'error');
        document.getElementById('roleId').focus();
        return;
    }
    
    if (!roleName) {
        showStatus('Role Name is required', 'error');
        document.getElementById('roleName').focus();
        return;
    }
    
    if (accessLevel === '--Select--') {
        showStatus('Access Level is required', 'error');
        document.getElementById('accessLevel').focus();
        return;
    }
    
    const roleData = {
        id: roleId,
        name: roleName,
        accessLevel: accessLevel,
        cashierRole: document.getElementById('cashierRole').checked,
        createdBy: currentRole?.createdBy || 'ADMIN001',
        createdOn: currentRole?.createdOn || new Date().toLocaleString(),
        modifiedBy: 'ADMIN001',
        modifiedOn: new Date().toLocaleString(),
        supervisedBy: 'SUPER001',
        supervisedOn: new Date().toLocaleString()
    };
    
    if (currentRole && currentRole.id === roleId) {
        // Update existing role
        const index = roleSampleData.findIndex(r => r.id === roleId);
        if (index > -1) {
            roleSampleData[index] = roleData;
            currentRole = { ...roleData };
            showStatus(`Role '${roleName}' updated successfully`, 'success');
        }
    } else if (!currentRole) {
        // Add new role
        if (roleSampleData.some(r => r.id === roleId)) {
            showStatus(`Role ID '${roleId}' already exists`, 'error');
            return;
        }
        roleSampleData.push(roleData);
        currentRole = { ...roleData };
        showStatus(`Role '${roleName}' created successfully`, 'success');
    }
    
    populateForm(roleData);
    setEditMode(false);
}

function handleCancel() {
    if (isEditMode) {
        if (currentRole) {
            populateForm(currentRole);
            setEditMode(false);
            showStatus('Changes cancelled', 'warning');
        } else {
            clearFormFields();
            setEditMode(false);
            showStatus('Entry cancelled', 'info');
        }
    } else {
        clearFormFields();
        showStatus('Cancelled', 'info');
    }
}

function setEditMode(enabled) {
    isEditMode = enabled;
    const inputs = [
        'roleId', 'roleName', 'accessLevel', 'cashierRole'
    ];
    
    inputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.disabled = !enabled;
            element.style.backgroundColor = enabled ? '#fff' : 'var(--secondary)';
            element.style.color = enabled ? 'var(--text-dark)' : 'var(--text-light)';
            element.style.cursor = enabled ? 'auto' : 'not-allowed';
        }
    });
    
    // Update button states
    updateButtonStates();
}

function updateButtonStates() {
    const viewBtn = document.querySelector('.action-button.view');
    const addBtn = document.querySelector('.action-button.add');
    const editBtn = document.querySelector('.action-button.edit');
    const deleteBtn = document.querySelector('.action-button.delete');
    const saveBtn = document.querySelector('.action-button.save');
    const cancelBtn = document.querySelector('.action-button.cancel');
    
    if (isEditMode) {
        viewBtn.style.opacity = '0.5';
        editBtn.style.opacity = '0.5';
        deleteBtn.style.opacity = '0.5';
        addBtn.style.opacity = '0.5';
        saveBtn.style.opacity = '1';
        cancelBtn.style.opacity = '1';
    } else {
        viewBtn.style.opacity = currentRole ? '1' : '0.5';
        editBtn.style.opacity = currentRole ? '1' : '0.5';
        deleteBtn.style.opacity = currentRole ? '1' : '0.5';
        addBtn.style.opacity = '1';
        saveBtn.style.opacity = '0.5';
        cancelBtn.style.opacity = '1';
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

function toggleNav(button) {
    const navItems = document.querySelector('.nav-items');
    navItems.style.display = navItems.style.display === 'none' ? 'block' : 'none';
}

function navigateTo(module) {
    console.log('Navigating to:', module);
    // Implementation would navigate to different module
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeRoleMaintenance);

// Add the input-group-icon styling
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
