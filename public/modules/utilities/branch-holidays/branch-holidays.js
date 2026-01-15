// Sample holiday data
const holidayData = [
    {
        id: 1,
        branchId: '0101',
        date: '2024-01-26',
        holidayFor: 'Republic Day',
        type: 'Branch',
        reason: 'National Holiday',
        createdBy: 'System',
        modifiedBy: 'System',
        supervisedBy: 'Admin',
        createdOn: '2024-01-01',
        modifiedOn: '2024-01-15',
        supervisedOn: '2024-01-16'
    },
    {
        id: 2,
        branchId: '0101',
        date: '2024-03-08',
        holidayFor: 'International Womens Day',
        type: 'Clearing',
        reason: 'Special Holiday',
        createdBy: 'User1',
        modifiedBy: 'User1',
        supervisedBy: 'Admin',
        createdOn: '2024-02-01',
        modifiedOn: '2024-02-20',
        supervisedOn: '2024-02-21'
    }
];

const weeklyOffData = [
    {
        id: 1,
        branchId: '0101',
        weekday: 'Sunday',
        applicableFrom: '2024-01-01',
        applicableUpto: '2024-12-31',
        type: 'Branch',
        reason: 'Weekly Off',
        createdBy: 'System',
        modifiedBy: 'System',
        supervisedBy: 'Admin',
        createdOn: '2024-01-01',
        modifiedOn: '2024-01-01',
        supervisedOn: '2024-01-02'
    }
];

let currentHolidayIndex = 0;
let isEditMode = false;
let activeTab = 'edit-holiday';

function initializeBranchHolidays() {
    if (holidayData.length > 0) {
        selectHoliday(0);
    }
    attachEventListeners();
}

function attachEventListeners() {
    document.addEventListener('keydown', function(e) {
        if (e.key === 'v' || e.key === 'V') handleView();
        if (e.key === 'a' || e.key === 'A') handleAdd();
        if (e.key === 'e' || e.key === 'E') handleEdit();
        if (e.key === 'd' || e.key === 'D') handleDelete();
        if (e.key === 's' || e.key === 'S') handleSave();
        if (e.key === 'c' || e.key === 'C') handleCancel();
    });
}

function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-section').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName).classList.add('active');

    // Set active button
    event.target.classList.add('active');
    activeTab = tabName;

    // Load data for the tab
    if (tabName === 'edit-holiday') {
        selectHoliday(0);
    } else {
        selectWeeklyOff(0);
    }
}

function selectHoliday(index) {
    if (index >= 0 && index < holidayData.length) {
        currentHolidayIndex = index;
        const holiday = holidayData[index];

        document.getElementById('editDate').value = holiday.date || '';
        document.getElementById('editHolidayFor').value = holiday.holidayFor || '';
        document.getElementById('editBranch').checked = holiday.type === 'Branch';
        document.getElementById('editClearing').checked = holiday.type === 'Clearing';
        document.getElementById('editReason').value = holiday.reason || '';

        // Populate audit fields
        document.getElementById('editCreatedBy').value = holiday.createdBy || '';
        document.getElementById('editModifiedBy').value = holiday.modifiedBy || '';
        document.getElementById('editSupervisedBy').value = holiday.supervisedBy || '';
        document.getElementById('editCreatedOn').value = holiday.createdOn || '';
        document.getElementById('editModifiedOn').value = holiday.modifiedOn || '';
        document.getElementById('editSupervisedOn').value = holiday.supervisedOn || '';

        setEditMode(false);
        showStatus('Holiday ' + (index + 1) + ' of ' + holidayData.length + ' loaded', 'info');
    }
}

function selectWeeklyOff(index) {
    if (index >= 0 && index < weeklyOffData.length) {
        const weeklyOff = weeklyOffData[index];

        document.getElementById('markingFor').value = 'Weekly Off';
        document.getElementById('weekday').value = weeklyOff.weekday || '';
        document.getElementById('applicableFrom').value = weeklyOff.applicableFrom || '';
        document.getElementById('applicableUpto').value = weeklyOff.applicableUpto || '';
        document.getElementById('markBranch').checked = weeklyOff.type === 'Branch';
        document.getElementById('markClearing').checked = weeklyOff.type === 'Clearing';
        document.getElementById('markReason').value = weeklyOff.reason || '';

        // Populate audit fields
        document.getElementById('markCreatedBy').value = weeklyOff.createdBy || '';
        document.getElementById('markModifiedBy').value = weeklyOff.modifiedBy || '';
        document.getElementById('markSupervisedBy').value = weeklyOff.supervisedBy || '';
        document.getElementById('markCreatedOn').value = weeklyOff.createdOn || '';
        document.getElementById('markModifiedOn').value = weeklyOff.modifiedOn || '';
        document.getElementById('markSupervisedOn').value = weeklyOff.supervisedOn || '';

        setEditMode(false);
        showStatus('Weekly Off ' + (index + 1) + ' loaded', 'info');
    }
}

function handleView() {
    if (!isEditMode) {
        if (activeTab === 'edit-holiday') {
            showStatus('Viewing holiday ' + (currentHolidayIndex + 1), 'info');
        } else {
            showStatus('Viewing weekly off', 'info');
        }
    }
}

function handleAdd() {
    clearFormFields();
    isEditMode = true;
    setEditMode(true);
    showStatus('Add new holiday', 'info');
}

function handleEdit() {
    if (!isEditMode) {
        isEditMode = true;
        setEditMode(true);
        showStatus('Edit mode activated', 'warning');
    }
}

function handleDelete() {
    if (activeTab === 'edit-holiday') {
        if (confirm('Are you sure you want to delete this holiday?')) {
            holidayData.splice(currentHolidayIndex, 1);
            if (holidayData.length > 0) {
                if (currentHolidayIndex >= holidayData.length) {
                    currentHolidayIndex = holidayData.length - 1;
                }
                selectHoliday(currentHolidayIndex);
            } else {
                clearFormFields();
            }
            showStatus('Holiday deleted successfully', 'success');
        }
    }
}

function handleSave() {
    if (activeTab === 'edit-holiday') {
        saveEditHoliday();
    } else {
        saveWeeklyOff();
    }
}

function saveEditHoliday() {
    if (!validateEditForm()) {
        showStatus('Please fill in all required fields', 'error');
        return;
    }

    if (isEditMode) {
        const newHoliday = {
            id: holidayData.length > 0 ? Math.max(...holidayData.map(h => h.id), 0) + 1 : 1,
            branchId: document.getElementById('branchId').value,
            date: document.getElementById('editDate').value,
            holidayFor: document.getElementById('editHolidayFor').value,
            type: document.getElementById('editBranch').checked ? 'Branch' : (document.getElementById('editClearing').checked ? 'Clearing' : ''),
            reason: document.getElementById('editReason').value,
            createdBy: 'System',
            modifiedBy: 'System',
            supervisedBy: 'Admin',
            createdOn: new Date().toISOString().split('T')[0],
            modifiedOn: new Date().toISOString().split('T')[0],
            supervisedOn: new Date().toISOString().split('T')[0]
        };

        if (currentHolidayIndex < holidayData.length) {
            holidayData[currentHolidayIndex] = newHoliday;
        } else {
            holidayData.push(newHoliday);
            currentHolidayIndex = holidayData.length - 1;
        }

        isEditMode = false;
        setEditMode(false);
        selectHoliday(currentHolidayIndex);
        showStatus('Holiday saved successfully', 'success');
    }
}

function saveWeeklyOff() {
    if (!validateMarkForm()) {
        showStatus('Please fill in all required fields', 'error');
        return;
    }

    if (isEditMode) {
        const newWeeklyOff = {
            id: weeklyOffData.length > 0 ? Math.max(...weeklyOffData.map(w => w.id), 0) + 1 : 1,
            branchId: document.getElementById('branchId').value,
            weekday: document.getElementById('weekday').value,
            applicableFrom: document.getElementById('applicableFrom').value,
            applicableUpto: document.getElementById('applicableUpto').value,
            type: document.getElementById('markBranch').checked ? 'Branch' : (document.getElementById('markClearing').checked ? 'Clearing' : ''),
            reason: document.getElementById('markReason').value,
            createdBy: 'System',
            modifiedBy: 'System',
            supervisedBy: 'Admin',
            createdOn: new Date().toISOString().split('T')[0],
            modifiedOn: new Date().toISOString().split('T')[0],
            supervisedOn: new Date().toISOString().split('T')[0]
        };

        if (weeklyOffData.length > 0) {
            weeklyOffData[0] = newWeeklyOff;
        } else {
            weeklyOffData.push(newWeeklyOff);
        }

        isEditMode = false;
        setEditMode(false);
        selectWeeklyOff(0);
        showStatus('Weekly off saved successfully', 'success');
    }
}

function handleCancel() {
    if (isEditMode) {
        isEditMode = false;
        setEditMode(false);
        if (activeTab === 'edit-holiday') {
            if (currentHolidayIndex < holidayData.length) {
                selectHoliday(currentHolidayIndex);
            } else {
                clearFormFields();
            }
        } else {
            selectWeeklyOff(0);
        }
        showStatus('Operation cancelled', 'warning');
    }
}

function validateEditForm() {
    const date = document.getElementById('editDate').value;
    const holidayFor = document.getElementById('editHolidayFor').value.trim();
    const type = document.getElementById('editBranch').checked || document.getElementById('editClearing').checked;

    return date && holidayFor && type;
}

function validateMarkForm() {
    const weekday = document.getElementById('weekday').value;
    const applicableFrom = document.getElementById('applicableFrom').value;
    const type = document.getElementById('markBranch').checked || document.getElementById('markClearing').checked;

    return weekday && applicableFrom && type;
}

function clearFormFields() {
    if (activeTab === 'edit-holiday') {
        document.getElementById('editDate').value = '';
        document.getElementById('editHolidayFor').value = '';
        document.getElementById('editBranch').checked = false;
        document.getElementById('editClearing').checked = false;
        document.getElementById('editReason').value = '';
        document.getElementById('editCreatedBy').value = '';
        document.getElementById('editModifiedBy').value = '';
        document.getElementById('editSupervisedBy').value = '';
        document.getElementById('editCreatedOn').value = '';
        document.getElementById('editModifiedOn').value = '';
        document.getElementById('editSupervisedOn').value = '';
    } else {
        document.getElementById('markingFor').value = 'Specific Date';
        document.getElementById('markDate').value = '';
        document.getElementById('weekday').value = '';
        document.getElementById('applicableFrom').value = '';
        document.getElementById('applicableUpto').value = '';
        document.getElementById('markBranch').checked = false;
        document.getElementById('markClearing').checked = false;
        document.getElementById('markReason').value = '';
        document.getElementById('markCreatedBy').value = '';
        document.getElementById('markModifiedBy').value = '';
        document.getElementById('markSupervisedBy').value = '';
        document.getElementById('markCreatedOn').value = '';
        document.getElementById('markModifiedOn').value = '';
        document.getElementById('markSupervisedOn').value = '';
    }
}

function setEditMode(mode) {
    const editFields = ['editDate', 'editHolidayFor', 'editBranch', 'editClearing', 'editReason'];
    const markFields = ['markingFor', 'markDate', 'weekday', 'applicableFrom', 'applicableUpto', 'markBranch', 'markClearing', 'markReason'];

    const fieldsToUpdate = activeTab === 'edit-holiday' ? editFields : markFields;

    fieldsToUpdate.forEach(id => {
        const control = document.getElementById(id);
        if (control) {
            if (control.type === 'checkbox') {
                control.disabled = !mode;
            } else {
                if (mode) {
                    control.removeAttribute('disabled');
                    control.style.backgroundColor = 'var(--white)';
                } else {
                    control.setAttribute('disabled', 'disabled');
                    control.style.backgroundColor = 'var(--secondary)';
                }
            }
        }
    });
}

function handleBranchSearch() {
    showStatus('Branch search functionality', 'info');
}

function handleDateSearch(type) {
    showStatus('Date search functionality', 'info');
}

function showStatus(message, type = 'info') {
    const statusEl = document.getElementById('statusMsg');
    statusEl.textContent = message;
    statusEl.className = 'status ' + type;
    statusEl.classList.remove('hidden');

    setTimeout(() => {
        statusEl.classList.add('hidden');
    }, 4000);
}

function toggleNav(button) {
    const navItems = button.nextElementSibling;
    button.classList.toggle('collapsed');
    navItems.classList.toggle('collapsed');
}

function navigateTo(page) {
    if (page === 'branch-holidays') {
        window.location.href = '../branch-holidays/branch-holidays.html';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initializeBranchHolidays);

