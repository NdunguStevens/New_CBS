const attendanceData = [{centerId: 'C001', centerName: 'Downtown Center', meetingDate: '12-Jan-2026', officerId: 'CO001', officerName: 'John Smith', meetingPlace: 'Community Hall', remarks: 'Meeting held successfully', attendance: [{clientId: 'CLI001', clientName: 'Ahmed Mohamed', status: 'Present', paymentType: 'Cash'}, {clientId: 'CLI002', clientName: 'Fatima Hassan', status: 'Absent', paymentType: 'Check'}]}];
let currentAttendance = null, isEditMode = false;
function initializeAttendance() { document.getElementById('centerId').addEventListener('keypress', (e) => { if (e.key === 'Enter') handleCenterSearch(); }); }
function handleCenterSearch() { const centerId = document.getElementById('centerId').value.trim(); if (!centerId) { showStatus('Please enter a Center ID', 'error'); return; } const att = attendanceData.find(a => a.centerId === centerId); if (!att) { showStatus(`Center '${centerId}' not found`, 'error'); return; } currentAttendance = JSON.parse(JSON.stringify(att)); populateForm(att); loadAttendanceTable(att.attendance); setEditMode(false); showStatus('Center attendance loaded', 'success'); }
function handleMeetingDateSearch() { showStatus('Lookup (Meeting Date) is a UI stub', 'info'); }
function handleOfficerSearch() { showStatus('Lookup (Officer) is a UI stub', 'info'); }
function populateForm(att) { document.getElementById('centerId').value = att.centerId; document.getElementById('centerName').value = att.centerName; document.getElementById('meetingDate').value = att.meetingDate; document.getElementById('officerId').value = att.officerId; document.getElementById('officerName').value = att.officerName; document.getElementById('meetingPlace').value = att.meetingPlace; document.getElementById('remarks').value = att.remarks; }
function loadAttendanceTable(attendance) { const tbody = document.querySelector('#attendanceTable tbody'); tbody.innerHTML = attendance.map(a => `<tr><td>${a.clientId}</td><td>${a.clientName}</td><td>${a.status}</td><td>${a.paymentType}</td></tr>`).join(''); }
function clearForm() { document.getElementById('centerId').value = ''; document.getElementById('centerName').value = ''; document.getElementById('meetingDate').value = ''; document.getElementById('officerId').value = ''; document.getElementById('officerName').value = ''; document.getElementById('meetingPlace').value = ''; document.getElementById('remarks').value = ''; currentAttendance = null; }
function handleView() { if (!currentAttendance) { showStatus('Please select center first', 'error'); return; } setEditMode(false); showStatus('Viewing attendance', 'info'); }
function handleAdd() { clearForm(); setEditMode(true); showStatus('Adding new attendance record', 'info'); }
function handleEdit() { if (!currentAttendance) { showStatus('Please select center first', 'error'); return; } setEditMode(true); showStatus('Editing attendance', 'warning'); }
function handleDelete() { if (!currentAttendance) { showStatus('Please select center first', 'error'); return; } if (confirm('Delete this attendance record?')) { const index = attendanceData.indexOf(currentAttendance); if (index > -1) attendanceData.splice(index, 1); clearForm(); showStatus('Record deleted', 'success'); } }
function handleSave() { if (!currentAttendance) { showStatus('Please select center first', 'error'); return; } currentAttendance.meetingPlace = document.getElementById('meetingPlace').value.trim(); currentAttendance.remarks = document.getElementById('remarks').value.trim(); setEditMode(false); showStatus('Attendance saved', 'success'); }
function handleCancel() { if (isEditMode) { populateForm(currentAttendance); setEditMode(false); showStatus('Changes cancelled', 'warning'); } else { clearForm(); showStatus('Cancelled', 'info'); } }
function setEditMode(enabled) { isEditMode = enabled; document.querySelectorAll('.field-control input, .field-control textarea').forEach(input => { input.disabled = !enabled || input.hasAttribute('readonly'); }); document.querySelector('[data-ca-action="edit"]').disabled = !currentAttendance || enabled; document.querySelector('[data-ca-action="delete"]').disabled = !currentAttendance || enabled; document.querySelector('[data-ca-action="save"]').disabled = !enabled; document.querySelector('[data-ca-action="view"]').disabled = enabled; }
function showStatus(msg, type = 'info') { const el = document.getElementById('statusMsg'); el.textContent = msg; el.className = `status-message show status-${type}`; setTimeout(() => el.classList.remove('show'), 4000); }
document.addEventListener('DOMContentLoaded', initializeAttendance);
const style = document.createElement('style');
style.textContent = `.input-group-icon { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; margin-left: -35px; color: var(--text-gray); cursor: pointer; }`;
document.head.appendChild(style);

// Menu toggle functionality
document.addEventListener('DOMContentLoaded', function() {
    // Menu arrow toggle
    document.querySelectorAll('.menu-arrow').forEach((arrow) => {
        arrow.addEventListener('click', (e) => {
            const menuSection = e.target.closest('.menu-section');
            const menuItems = menuSection.querySelector('.menu-items');
            const isExpanded = e.target.getAttribute('aria-expanded') === 'true';
            
            if (isExpanded) {
                menuItems.setAttribute('hidden', '');
                e.target.setAttribute('aria-expanded', 'false');
                e.target.querySelector('i').className = 'bi bi-chevron-down';
            } else {
                menuItems.removeAttribute('hidden');
                e.target.setAttribute('aria-expanded', 'true');
                e.target.querySelector('i').className = 'bi bi-chevron-up';
            }
        });
    });

    // Menu item click handlers
    document.querySelectorAll('.menu-item').forEach((item) => {
        item.addEventListener('click', (e) => {
            // Handle menu item clicks here
            console.log('Menu item clicked:', e.target.textContent.trim());
        });
    });

    // Action button handlers
    document.querySelectorAll('[data-ca-action]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            const action = e.target.closest('[data-ca-action]').getAttribute('data-ca-action');
            switch(action) {
                case 'view': handleView(); break;
                case 'add': handleAdd(); break;
                case 'edit': handleEdit(); break;
                case 'delete': handleDelete(); break;
                case 'save': handleSave(); break;
                case 'cancel': handleCancel(); break;
            }
        });
    });
});
