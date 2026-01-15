// Sample Holiday Data
const holidayData = [
    {
        id: 1,
        date: '2024-01-01',
        holidayFor: 'New Year',
        reason: 'New Year Celebration',
        createdBy: 'Admin',
        modifiedBy: 'Admin',
        supervisedBy: 'Supervisor',
        createdOn: '2023-12-01',
        modifiedOn: '2023-12-01',
        supervisedOn: '2023-12-01'
    },
    {
        id: 2,
        date: '2024-12-25',
        holidayFor: 'Christmas',
        reason: 'Christmas Celebration',
        createdBy: 'Admin',
        modifiedBy: 'Admin',
        supervisedBy: 'Supervisor',
        createdOn: '2023-12-01',
        modifiedOn: '2023-12-01',
        supervisedOn: '2023-12-01'
    }
];\n\nconst weeklyOffData = [
    {
        id: 1,
        weekday: 'Sunday',
        applicableFrom: '2024-01-01',
        applicableUpto: '2024-12-31',
        reason: 'Weekly Rest Day',
        createdBy: 'Admin',
        modifiedBy: 'Admin',
        supervisedBy: 'Supervisor',
        createdOn: '2023-12-01',
        modifiedOn: '2023-12-01',
        supervisedOn: '2023-12-01'
    }
];\n\n// Global Variables
let currentHolidayIndex = 0;
let isEditMode = false;
let activeTab = 'edit-holiday';\n\n// Initialize Module
function initializeCountryHolidays() {
    if (holidayData.length > 0) {
        selectHoliday(0);
    }
    attachEventListeners();
}\n\n// Attach Event Listeners
function attachEventListeners() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'v' || e.key === 'V') handleView();
        if (e.key === 'a' || e.key === 'A') handleAdd();
        if (e.key === 'e' || e.key === 'E') handleEdit();
        if (e.key === 'd' || e.key === 'D') handleDelete();
        if (e.key === 's' || e.key === 'S') handleSave();
        if (e.key === 'c' || e.key === 'C') handleCancel();
    });
}\n\n// Switch Tab
function switchTab(tabName) {
    // Hide all sections
    document.querySelectorAll('.tab-section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });

    // Show selected
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
    activeTab = tabName;

    if (tabName === 'edit-holiday' && holidayData.length > 0) {
        selectHoliday(0);
    } else if (tabName === 'mark-holidays' && weeklyOffData.length > 0) {
        selectWeeklyOff(0);
    }
}\n\n// Select Holiday
function selectHoliday(index) {
    if (holidayData.length === 0) return;
    currentHolidayIndex = index;
    const holiday = holidayData[index];

    document.getElementById('editDate').value = holiday.date || '';
    document.getElementById('editHolidayFor').value = holiday.holidayFor || '';
    document.getElementById('editReason').value = holiday.reason || '';
    document.getElementById('editCreatedBy').value = holiday.createdBy || '';
    document.getElementById('editModifiedBy').value = holiday.modifiedBy || '';
    document.getElementById('editSupervisedBy').value = holiday.supervisedBy || '';
    document.getElementById('editCreatedOn').value = holiday.createdOn || '';
    document.getElementById('editModifiedOn').value = holiday.modifiedOn || '';
    document.getElementById('editSupervisedOn').value = holiday.supervisedOn || '';

    setEditMode(false);
    showStatus(`Holiday loaded: ${holiday.holidayFor}`, 'info');
}\n\n// Select Weekly Off
function selectWeeklyOff(index) {
    if (weeklyOffData.length === 0) return;
    const weeklyOff = weeklyOffData[index];

    document.getElementById('markingFor').value = 'Specific Date';
    document.getElementById('weekday').value = weeklyOff.weekday || '';
    document.getElementById('applicableFrom').value = weeklyOff.applicableFrom || '';
    document.getElementById('applicableUpto').value = weeklyOff.applicableUpto || '';
    document.getElementById('markReason').value = weeklyOff.reason || '';
    document.getElementById('markCreatedBy').value = weeklyOff.createdBy || '';
    document.getElementById('markModifiedBy').value = weeklyOff.modifiedBy || '';
    document.getElementById('markSupervisedBy').value = weeklyOff.supervisedBy || '';
    document.getElementById('markCreatedOn').value = weeklyOff.createdOn || '';
    document.getElementById('markModifiedOn').value = weeklyOff.modifiedOn || '';
    document.getElementById('markSupervisedOn').value = weeklyOff.supervisedOn || '';

    setEditMode(false);
    showStatus(`Weekly off loaded: ${weeklyOff.weekday}`, 'info');
}\n\n// Action Button Handlers
function handleView() {
    if (activeTab === 'edit-holiday') {
        if (holidayData.length === 0) {
            showStatus('No holiday records available', 'warning');
        } else {
            showStatus(`Viewing: ${holidayData[currentHolidayIndex].holidayFor}`, 'info');
        }
    } else {
        if (weeklyOffData.length === 0) {
            showStatus('No weekly off records available', 'warning');
        } else {
            showStatus(`Viewing weekly off: ${weeklyOffData[0].weekday}`, 'info');
        }
    }
}\n\nfunction handleAdd() {
    setEditMode(true);
    clearFormFields();
    showStatus('New record ready for entry', 'info');
}\n\nfunction handleEdit() {
    if (activeTab === 'edit-holiday' && holidayData.length === 0) {
        showStatus('No holiday records to edit', 'warning');
        return;
    }
    if (activeTab === 'mark-holidays' && weeklyOffData.length === 0) {
        showStatus('No weekly off records to edit', 'warning');
        return;
    }
    setEditMode(true);
    showStatus('Edit mode enabled', 'info');
}\n\nfunction handleDelete() {
    if (activeTab === 'edit-holiday' && holidayData.length === 0) {
        showStatus('No records to delete', 'warning');
        return;
    }
    if (activeTab === 'mark-holidays' && weeklyOffData.length === 0) {
        showStatus('No records to delete', 'warning');
        return;
    }
    if (confirm('Are you sure you want to delete this record?')) {
        if (activeTab === 'edit-holiday') {
            holidayData.splice(currentHolidayIndex, 1);
            currentHolidayIndex = Math.max(0, currentHolidayIndex - 1);
            if (holidayData.length > 0) {
                selectHoliday(currentHolidayIndex);
            } else {
                clearFormFields();
            }
        } else {
            weeklyOffData.splice(0, 1);
            if (weeklyOffData.length > 0) {
                selectWeeklyOff(0);
            } else {
                clearFormFields();
            }
        }
        showStatus('Record deleted successfully', 'success');
    }
}\n\nfunction handleSave() {
    if (activeTab === 'edit-holiday') {
        saveEditHoliday();
    } else {
        saveWeeklyOff();
    }
}\n\nfunction handleCancel() {
    setEditMode(false);
    if (activeTab === 'edit-holiday' && holidayData.length > 0) {
        selectHoliday(currentHolidayIndex);
    } else if (activeTab === 'mark-holidays' && weeklyOffData.length > 0) {
        selectWeeklyOff(0);
    } else {
        clearFormFields();
    }
    showStatus('Changes cancelled', 'warning');
}\n\n// Save Functions
function saveEditHoliday() {
    if (!validateEditForm()) return;

    const holiday = {
        id: isEditMode && currentHolidayIndex < holidayData.length ? holidayData[currentHolidayIndex].id : Math.max(...holidayData.map(h => h.id || 0)) + 1,
        date: document.getElementById('editDate').value,
        holidayFor: document.getElementById('editHolidayFor').value,
        reason: document.getElementById('editReason').value,
        createdBy: document.getElementById('editCreatedBy').value || 'Current User',
        modifiedBy: 'Current User',
        supervisedBy: document.getElementById('editSupervisedBy').value || 'Supervisor',
        createdOn: document.getElementById('editCreatedOn').value || new Date().toLocaleDateString(),
        modifiedOn: new Date().toLocaleDateString(),
        supervisedOn: document.getElementById('editSupervisedOn').value || new Date().toLocaleDateString()
    };

    if (isEditMode && currentHolidayIndex < holidayData.length) {
        holidayData[currentHolidayIndex] = holiday;
    } else {
        holidayData.push(holiday);
    }

    setEditMode(false);
    selectHoliday(holidayData.indexOf(holiday));
    showStatus(`Holiday saved successfully: ${holiday.holidayFor}`, 'success');
}\n\nfunction saveWeeklyOff() {
    if (!validateMarkForm()) return;

    const weeklyOff = {
        id: weeklyOffData.length > 0 ? weeklyOffData[0].id : 1,
        weekday: document.getElementById('weekday').value,
        applicableFrom: document.getElementById('applicableFrom').value,
        applicableUpto: document.getElementById('applicableUpto').value,
        reason: document.getElementById('markReason').value,
        createdBy: document.getElementById('markCreatedBy').value || 'Current User',
        modifiedBy: 'Current User',
        supervisedBy: document.getElementById('markSupervisedBy').value || 'Supervisor',
        createdOn: document.getElementById('markCreatedOn').value || new Date().toLocaleDateString(),
        modifiedOn: new Date().toLocaleDateString(),
        supervisedOn: document.getElementById('markSupervisedOn').value || new Date().toLocaleDateString()
    };

    if (weeklyOffData.length > 0) {
        weeklyOffData[0] = weeklyOff;
    } else {
        weeklyOffData.push(weeklyOff);
    }

    setEditMode(false);
    selectWeeklyOff(0);
    showStatus(`Weekly off saved successfully: ${weeklyOff.weekday}`, 'success');
}\n\n// Validation Functions
function validateEditForm() {
    const date = document.getElementById('editDate').value;
    const holidayFor = document.getElementById('editHolidayFor').value;

    if (!date) {
        showStatus('Date is required', 'error');
        return false;
    }
    if (!holidayFor) {
        showStatus('Holiday For is required', 'error');
        return false;
    }
    return true;
}\n\nfunction validateMarkForm() {
    const weekday = document.getElementById('weekday').value;
    const applicableFrom = document.getElementById('applicableFrom').value;

    if (!weekday || weekday === '--Select--') {
        showStatus('Weekday is required', 'error');
        return false;
    }
    if (!applicableFrom || applicableFrom === '--Select--') {
        showStatus('Applicable From date is required', 'error');
        return false;
    }
    return true;
}\n\n// Clear Form Fields
function clearFormFields() {
    if (activeTab === 'edit-holiday') {
        document.getElementById('editDate').value = '';
        document.getElementById('editHolidayFor').value = '';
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
        document.getElementById('markReason').value = '';
        document.getElementById('markCreatedBy').value = '';
        document.getElementById('markModifiedBy').value = '';
        document.getElementById('markSupervisedBy').value = '';
        document.getElementById('markCreatedOn').value = '';
        document.getElementById('markModifiedOn').value = '';
        document.getElementById('markSupervisedOn').value = '';
    }
}\n\n// Set Edit Mode
function setEditMode(mode) {
    isEditMode = mode;
    const editFields = ['editDate', 'editHolidayFor', 'editReason', 'markingFor', 'markDate', 'weekday', 'applicableFrom', 'applicableUpto', 'markReason'];
    editFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.disabled = !mode;
        }
    });
}\n\n// Search Functions (Stubs)
function handleCountrySearch() {
    showStatus('Country search feature would open a lookup dialog', 'info');
}\n\nfunction handleDateSearch() {
    showStatus('Date search feature would open a calendar', 'info');
}\n\n// Status Message
function showStatus(message, type = 'info') {
    const statusMsg = document.getElementById('statusMsg');
    statusMsg.textContent = message;
    statusMsg.className = `status-message show ${type}`;
    setTimeout(() => {
        statusMsg.classList.remove('show');
    }, 4000);
}\n\n// Navigation
function toggleNav(button) {
    button.textContent = button.textContent === '☰ Menu' ? '✕ Close' : '☰ Menu';
}\n\nfunction navigateTo(page) {
    showStatus(`Navigating to ${page}`, 'info');
}\n\n// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', initializeCountryHolidays);

