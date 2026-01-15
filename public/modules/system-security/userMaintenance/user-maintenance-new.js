// Sample data for User Maintenance
const userSampleData = [
    {
        id: 'UM001',
        loginId: 'jsmith',
        userId: 'EMP001',
        employeeId: 'E001',
        fullName: 'John Smith',
        title: 'Mr',
        address: '123 Main St',
        city: 'New York',
        country: 'USA',
        phone: '+1-212-555-0100',
        mobile: '+1-917-555-0100',
        email: 'john.smith@bank.com',
        gender: 'Male',
        dateOfBirth: '1980-05-15',
        password: 'password123',
        cannotChangePassword: false,
        mustChangeNextLogin: false,
        allowPopupAlerts: true,
        accountStatus: 'Active',
        lockReason: '',
        remarks: 'Senior Teller',
        createdBy: 'ADMIN001',
        createdOn: '2024-01-10 09:30',
        modifiedBy: 'ADMIN001',
        modifiedOn: '2024-01-15 14:20',
        supervisedBy: 'SUPER001',
        supervisedOn: '2024-01-15 15:00'
    },
    {
        id: 'UM002',
        loginId: 'mdavis',
        userId: 'EMP002',
        employeeId: 'E002',
        fullName: 'Mary Davis',
        title: 'Ms',
        address: '456 Oak Ave',
        city: 'Los Angeles',
        country: 'USA',
        phone: '+1-213-555-0200',
        mobile: '+1-424-555-0200',
        email: 'mary.davis@bank.com',
        gender: 'Female',
        dateOfBirth: '1985-08-22',
        password: 'password456',
        cannotChangePassword: false,
        mustChangeNextLogin: false,
        allowPopupAlerts: true,
        accountStatus: 'Active',
        lockReason: '',
        remarks: 'Account Officer',
        createdBy: 'ADMIN001',
        createdOn: '2024-01-08 10:15',
        modifiedBy: null,
        modifiedOn: null,
        supervisedBy: null,
        supervisedOn: null
    },
    {
        id: 'UM003',
        loginId: 'rwilson',
        userId: 'EMP003',
        employeeId: 'E003',
        fullName: 'Robert Wilson',
        title: 'Mr',
        address: '789 Pine Rd',
        city: 'Chicago',
        country: 'USA',
        phone: '+1-312-555-0300',
        mobile: '+1-773-555-0300',
        email: 'robert.wilson@bank.com',
        gender: 'Male',
        dateOfBirth: '1975-03-10',
        password: 'password789',
        cannotChangePassword: true,
        mustChangeNextLogin: false,
        allowPopupAlerts: false,
        accountStatus: 'Locked',
        lockReason: 'Too many failed login attempts',
        remarks: 'Branch Manager',
        createdBy: 'ADMIN001',
        createdOn: '2024-01-05 11:00',
        modifiedBy: 'ADMIN002',
        modifiedOn: '2024-01-18 13:45',
        supervisedBy: 'SUPER002',
        supervisedOn: '2024-01-18 14:30'
    }
];

let currentUser = null;
let isEditMode = false;
let selectedUserIndex = -1;

// Initialize the module
function initializeUserMaintenance() {
    loadUserData();
    setupEventListeners();
}

function loadUserData() {
    console.log('User data loaded:', userSampleData);
}

function setupEventListeners() {
    const loginIdInput = document.getElementById('loginId');
    
    loginIdInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLoginSearch();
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

function handleLoginSearch() {
    const loginId = document.getElementById('loginId').value.trim();
    
    if (!loginId) {
        showStatus('Please enter a Login ID to search', 'error');
        return;
    }
    
    const user = userSampleData.find(u => u.loginId === loginId);
    
    if (!user) {
        showStatus(`User '${loginId}' not found`, 'error');
        clearFormFields();
        return;
    }
    
    selectedUserIndex = userSampleData.indexOf(user);
    currentUser = JSON.parse(JSON.stringify(user));
    populateForm(user);
    setEditMode(false);
    showStatus(`User '${user.fullName}' loaded successfully`, 'success');
}

function handleUserIdSearch() {
    const userId = document.getElementById('userId').value.trim();
    
    if (!userId) {
        showStatus('Please enter a User ID to search', 'error');
        return;
    }
    
    const user = userSampleData.find(u => u.userId === userId);
    
    if (user) {
        document.getElementById('loginId').value = user.loginId;
        handleLoginSearch();
    } else {
        showStatus(`User ID '${userId}' not found`, 'error');
    }
}

function handleAddUserId() {
    showStatus('User ID add functionality would open dialog', 'info');
}

function populateForm(user) {
    document.getElementById('loginId').value = user.loginId;
    document.getElementById('password').value = user.password;
    document.getElementById('confirmPassword').value = user.password;
    document.getElementById('userId').value = user.userId;
    document.getElementById('employeeId').value = user.employeeId;
    document.getElementById('fullName').value = user.fullName;
    document.getElementById('title').value = user.title;
    document.getElementById('address').value = user.address;
    document.getElementById('city').value = user.city;
    document.getElementById('country').value = user.country;
    document.getElementById('phone').value = user.phone;
    document.getElementById('mobile').value = user.mobile;
    document.getElementById('email').value = user.email;
    document.getElementById('gender').value = user.gender;
    document.getElementById('dateOfBirth').value = user.dateOfBirth;
    document.getElementById('cannotChangePassword').checked = user.cannotChangePassword;
    document.getElementById('mustChangeNextLogin').checked = user.mustChangeNextLogin;
    document.getElementById('allowPopupAlerts').checked = user.allowPopupAlerts;
    document.getElementById('accountStatus').value = user.accountStatus;
    document.getElementById('lockReason').value = user.lockReason;
    document.getElementById('remarks').value = user.remarks;
    document.getElementById('createdBy').value = user.createdBy;
    document.getElementById('createdOn').value = user.createdOn;
    document.getElementById('modifiedBy').value = user.modifiedBy || '-';
    document.getElementById('modifiedOn').value = user.modifiedOn || '-';
    document.getElementById('supervisedBy').value = user.supervisedBy || '-';
    document.getElementById('supervisedOn').value = user.supervisedOn || '-';
}

function clearFormFields() {
    document.getElementById('loginId').value = '';
    document.getElementById('password').value = '';
    document.getElementById('confirmPassword').value = '';
    document.getElementById('userId').value = '';
    document.getElementById('employeeId').value = '';
    document.getElementById('fullName').value = '';
    document.getElementById('title').value = '--Select--';
    document.getElementById('address').value = '';
    document.getElementById('city').value = '';
    document.getElementById('country').value = '';
    document.getElementById('phone').value = '';
    document.getElementById('mobile').value = '';
    document.getElementById('email').value = '';
    document.getElementById('gender').value = '--Select--';
    document.getElementById('dateOfBirth').value = '';
    document.getElementById('cannotChangePassword').checked = false;
    document.getElementById('mustChangeNextLogin').checked = false;
    document.getElementById('allowPopupAlerts').checked = false;
    document.getElementById('accountStatus').value = '--Select--';
    document.getElementById('lockReason').value = '';
    document.getElementById('remarks').value = '';
    document.getElementById('createdBy').value = '';
    document.getElementById('createdOn').value = '';
    document.getElementById('modifiedBy').value = '';
    document.getElementById('modifiedOn').value = '';
    document.getElementById('supervisedBy').value = '';
    document.getElementById('supervisedOn').value = '';
    currentUser = null;
    selectedUserIndex = -1;
}

function handleView() {
    if (!currentUser) {
        showStatus('Please select a user first', 'error');
        return;
    }
    
    setEditMode(false);
    populateForm(currentUser);
    showStatus(`Viewing user '${currentUser.fullName}'`, 'info');
}

function handleAdd() {
    clearFormFields();
    setEditMode(true);
    document.getElementById('loginId').focus();
    showStatus('Ready to add new user', 'info');
}

function handleEdit() {
    if (!currentUser) {
        showStatus('Please select a user first', 'error');
        return;
    }
    
    if (isEditMode) {
        showStatus('Already in edit mode', 'warning');
        return;
    }
    
    setEditMode(true);
    document.getElementById('fullName').focus();
    showStatus(`Editing user '${currentUser.fullName}'`, 'warning');
}

function handleDelete() {
    if (!currentUser) {
        showStatus('Please select a user first', 'error');
        return;
    }
    
    if (confirm(`Are you sure you want to delete user '${currentUser.loginId}'?`)) {
        const index = userSampleData.indexOf(currentUser);
        if (index > -1) {
            userSampleData.splice(index, 1);
        }
        clearFormFields();
        setEditMode(false);
        showStatus(`User '${currentUser.loginId}' deleted successfully`, 'success');
        currentUser = null;
    }
}

function handleSave() {
    const loginId = document.getElementById('loginId').value.trim();
    const fullName = document.getElementById('fullName').value.trim();
    const password = document.getElementById('password').value.trim();
    const confirmPassword = document.getElementById('confirmPassword').value.trim();
    const email = document.getElementById('email').value.trim();
    
    // Validation
    if (!loginId) {
        showStatus('Login ID is required', 'error');
        document.getElementById('loginId').focus();
        return;
    }
    
    if (!password) {
        showStatus('Password is required', 'error');
        document.getElementById('password').focus();
        return;
    }
    
    if (password !== confirmPassword) {
        showStatus('Password and Confirm Password do not match', 'error');
        document.getElementById('confirmPassword').focus();
        return;
    }
    
    if (!fullName) {
        showStatus('Full Name is required', 'error');
        document.getElementById('fullName').focus();
        return;
    }
    
    if (email && !isValidEmail(email)) {
        showStatus('Invalid email format', 'error');
        document.getElementById('email').focus();
        return;
    }
    
    const userData = {
        id: currentUser?.id || 'UM' + (userSampleData.length + 1).toString().padStart(3, '0'),
        loginId: loginId,
        userId: document.getElementById('userId').value || 'USR-' + loginId.toUpperCase(),
        employeeId: document.getElementById('employeeId').value,
        fullName: fullName,
        title: document.getElementById('title').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        country: document.getElementById('country').value,
        phone: document.getElementById('phone').value,
        mobile: document.getElementById('mobile').value,
        email: email,
        gender: document.getElementById('gender').value,
        dateOfBirth: document.getElementById('dateOfBirth').value,
        password: password,
        cannotChangePassword: document.getElementById('cannotChangePassword').checked,
        mustChangeNextLogin: document.getElementById('mustChangeNextLogin').checked,
        allowPopupAlerts: document.getElementById('allowPopupAlerts').checked,
        accountStatus: document.getElementById('accountStatus').value,
        lockReason: document.getElementById('lockReason').value,
        remarks: document.getElementById('remarks').value,
        createdBy: currentUser?.createdBy || 'ADMIN001',
        createdOn: currentUser?.createdOn || new Date().toLocaleString(),
        modifiedBy: 'ADMIN001',
        modifiedOn: new Date().toLocaleString(),
        supervisedBy: 'SUPER001',
        supervisedOn: new Date().toLocaleString()
    };
    
    if (currentUser && currentUser.loginId === loginId) {
        // Update existing user
        const index = userSampleData.findIndex(u => u.loginId === loginId);
        if (index > -1) {
            userSampleData[index] = userData;
            currentUser = JSON.parse(JSON.stringify(userData));
            showStatus(`User '${fullName}' updated successfully`, 'success');
        }
    } else if (!currentUser) {
        // Add new user
        if (userSampleData.some(u => u.loginId === loginId)) {
            showStatus(`Login ID '${loginId}' already exists`, 'error');
            return;
        }
        userSampleData.push(userData);
        currentUser = JSON.parse(JSON.stringify(userData));
        showStatus(`User '${fullName}' created successfully`, 'success');
    }
    
    populateForm(userData);
    setEditMode(false);
}

function handleCancel() {
    if (isEditMode) {
        if (currentUser) {
            populateForm(currentUser);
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
    const editableFields = [
        'loginId', 'password', 'confirmPassword', 'userId', 'employeeId',
        'fullName', 'title', 'address', 'city', 'country', 'phone', 'mobile',
        'email', 'gender', 'dateOfBirth', 'cannotChangePassword',
        'mustChangeNextLogin', 'allowPopupAlerts', 'accountStatus',
        'lockReason', 'remarks'
    ];
    
    editableFields.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.disabled = !enabled;
            if (element.type !== 'checkbox') {
                element.style.backgroundColor = enabled ? '#fff' : 'var(--secondary)';
                element.style.color = enabled ? 'var(--text-dark)' : 'var(--text-light)';
                element.style.cursor = enabled ? 'auto' : 'not-allowed';
            } else {
                element.style.opacity = enabled ? '1' : '0.5';
                element.style.cursor = enabled ? 'pointer' : 'not-allowed';
            }
        }
    });
    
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
        viewBtn.style.opacity = currentUser ? '1' : '0.5';
        editBtn.style.opacity = currentUser ? '1' : '0.5';
        deleteBtn.style.opacity = currentUser ? '1' : '0.5';
        addBtn.style.opacity = '1';
        saveBtn.style.opacity = '0.5';
        cancelBtn.style.opacity = '1';
    }
}

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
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
    const sidebar = button.parentElement;
    const navItems = sidebar.querySelector('.nav-items');
    navItems.style.display = navItems.style.display === 'none' ? 'block' : 'none';
}

function navigateTo(module) {
    console.log('Navigating to:', module);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeUserMaintenance);

// Add the input-group-icon styling
const style = document.createElement('style');
style.textContent = `
    .input-group-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        margin-left: -30px;
        color: var(--text-gray);
        cursor: pointer;
        transition: color 0.3s;
        font-size: 14px;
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
