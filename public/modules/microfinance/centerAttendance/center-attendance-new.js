const attendanceData = [{centerId: 'C001', centerName: 'Downtown Center', meetingDate: '12-Jan-2026', officerId: 'CO001', officerName: 'John Smith', meetingPlace: 'Community Hall', remarks: 'Meeting held successfully', attendance: [{clientId: 'CLI001', clientName: 'Ahmed Mohamed', status: 'Present', paymentType: 'Cash'}, {clientId: 'CLI002', clientName: 'Fatima Hassan', status: 'Absent', paymentType: 'Check'}]}];
let currentAttendance = null, isEditMode = false;
function initializeAttendance() {
  console.log('[CenterAttendance] Initializing...');
  const centerIdInput = document.getElementById('CenterId');
  if (centerIdInput) {
    centerIdInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleCenterSearch();
    });
  } else {
    console.warn('[CenterAttendance] CenterId input not found');
  }
}
function handleCenterSearch() {
  const centerId = document.getElementById('CenterId')?.value?.trim();
  if (!centerId) {
    showStatus('Please enter a Center ID', 'error');
    return;
  }
  const att = attendanceData.find(a => a.centerId === centerId);
  if (!att) {
    showStatus(`Center '${centerId}' not found`, 'error');
    return;
  }
  currentAttendance = JSON.parse(JSON.stringify(att));
  populateForm(att);
  loadAttendanceTable(att.attendance);
  setEditMode(false);
  showStatus('Center attendance loaded', 'success');
}
function handleMeetingDateSearch() { showStatus('Lookup (Meeting Date) is a UI stub', 'info'); }
function handleOfficerSearch() { showStatus('Lookup (Officer) is a UI stub', 'info'); }
function populateForm(att) {
  const fields = {
    CenterId: att.centerId,
    CenterName: att.centerName,
    MeetingDate: att.meetingDate,
    OfficerId: att.officerId,
    OfficerName: att.officerName,
    MeetingPlace: att.meetingPlace,
    Remarks: att.remarks
  };
  
  Object.keys(fields).forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.value = fields[id] || '';
    }
  });
}
function loadAttendanceTable(attendance) {
  const tbody = document.querySelector('.data-table tbody');
  if (!tbody) {
    console.error('[CenterAttendance] Table body not found!');
    return;
  }
  if (!attendance || !Array.isArray(attendance) || attendance.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-gray);">No records to display</td></tr>';
    return;
  }
  
  // Render attendance records with dropdown for status
  tbody.innerHTML = attendance.map(record => `
    <tr>
      <td>${record.ClientID || ''}</td>
      <td>${record.ClientName || ''}</td>
      <td>
        <select class="form-control" data-client-id="${record.ClientID}" data-attendance-status>
          <option value="P" ${record.AttendanceStatusID === 'P' ? 'selected' : ''}>Present</option>
          <option value="A" ${record.AttendanceStatusID === 'A' ? 'selected' : ''}>Absent</option>
          <option value="L" ${record.AttendanceStatusID === 'L' ? 'selected' : ''}>Late</option>
        </select>
      </td>
      <td>${record.PaymentTypeDesc || record.PaymentTypeDescription || ''}</td>
    </tr>
  `).join('');
}
function clearForm() {
  const fieldIds = ['CenterId', 'CenterName', 'MeetingDate', 'OfficerId', 'OfficerName', 'MeetingPlace', 'Remarks'];
  fieldIds.forEach(id => {
    const element = document.getElementById(id);
    if (element) element.value = '';
  });
  currentAttendance = null;
}
async function handleView() {
  console.log('[CenterAttendance] View button clicked');
  
  // Check if MicrofinanceService is available
  if (!window.MicrofinanceService) {
    console.error('[CenterAttendance] MicrofinanceService not loaded');
    showStatus('MicrofinanceService not available. Please check console.', 'error');
    return;
  }
  
  if (!window.MicrofinanceService.getGroupAttendance) {
    console.error('[CenterAttendance] getGroupAttendance method not available');
    showStatus('getGroupAttendance method not available in MicrofinanceService', 'error');
    return;
  }
  
  // Validate required fields
  const centerId = document.getElementById('CenterId')?.value?.trim();
  const meetingDate = document.getElementById('MeetingDate')?.value?.trim();
  
  if (!centerId || centerId === '') {
    showStatus('Please enter Center ID', 'error');
    return;
  }
  
  if (!meetingDate || meetingDate === '') {
    showStatus('Please select Meeting Date', 'error');
    return;
  }
  
  // Show loading indicator
  showStatus('Loading attendance data...', 'info');
  
  try {
    // Get operator and branch from auth
    // const operatorId = window.AuthService?.getOperatorId?.() || '001';
    const operatorId =  'CSADM';
    // const branchId = window.AuthService?.getBranchId?.() || '0603';
    const branchId =  '0603';
    
    console.log('[CenterAttendance] Fetching attendance data...', {
      centerId,
      meetingDate,
      operatorId,
      branchId
    });
    
    // Call the API
    const result = await window.MicrofinanceService.getGroupAttendance({
      OurBranchID: branchId,
      GroupID: centerId,
      MeetingDate: meetingDate,
      OperatorID: operatorId
    });
    
    console.log('[CenterAttendance] API Response:', result);
    console.log('[CenterAttendance] API Response Type:', typeof result);
    console.log('[CenterAttendance] API Response Data:', result?.data);
    console.log('[CenterAttendance] API Response Data Stringified:', JSON.stringify(result?.data, null, 2));
    
    if (result.success && result.data) {
      // Handle both single object and array responses
      let attendanceList = [];
      let recordData = result.data;
      
      console.log('[CenterAttendance] Checking data properties...');
      console.log('[CenterAttendance] All available keys:', Object.keys(result.data));
      console.log('[CenterAttendance] Full data structure:', JSON.stringify(result.data, null, 2));
      console.log('[CenterAttendance] Details:', result.data.Details);
      console.log('[CenterAttendance] Details01:', result.data.Details01);
      console.log('[CenterAttendance] Details02:', result.data.Details02);
      
      // p_GetTrxGroupMinDetail returns members in Details or Details01, no NewData parsing needed
      // First, get header data from Details01[0] if available (contains meeting info)
      if (result.data && result.data.Details01 && Array.isArray(result.data.Details01) && result.data.Details01.length > 0) {
        recordData = result.data.Details01[0];
        console.log('[CenterAttendance] ✓ Using Details01[0] for header data:', recordData);
      } else if (result.data && result.data.Details && Array.isArray(result.data.Details) && result.data.Details.length > 0) {
        recordData = result.data.Details[0];
        console.log('[CenterAttendance] ✓ Using Details[0] for header data:', recordData);
      }
      
      // Now get the member attendance list - prioritize Details02 (attendance records)
      if (result.data && result.data.Details02 && Array.isArray(result.data.Details02) && result.data.Details02.length > 0) {
        attendanceList = result.data.Details02;
        console.log('[CenterAttendance] ✓ Found attendance list in Details02 with', attendanceList.length, 'records');
        console.log('[CenterAttendance] First attendance record:', attendanceList[0]);
      }
      // Check for Details01 (could also be attendance list if Details02 doesn't exist)
      else if (result.data && result.data.Details01 && Array.isArray(result.data.Details01) && result.data.Details01.length > 0) {
        attendanceList = result.data.Details01;
        console.log('[CenterAttendance] ✓ Using Details01 as attendance list with', attendanceList.length, 'members');
        console.log('[CenterAttendance] First member sample:', attendanceList[0]);
      }
      // Check for Details property (could be attendance list)
      else if (result.data.Details && Array.isArray(result.data.Details) && result.data.Details.length > 0) {
        attendanceList = result.data.Details;
        console.log('[CenterAttendance] ✓ Using Details as attendance list with', attendanceList.length, 'records');
        console.log('[CenterAttendance] First record sample:', attendanceList[0]);
      }
      // Check if data is an array (multiple attendance records)
      else if (Array.isArray(result.data) && result.data.length > 0) {
        attendanceList = result.data;
        console.log('[CenterAttendance] ✓ Data is array with', attendanceList.length, 'records');
        console.log('[CenterAttendance] First record sample:', attendanceList[0]);
      }
      // Single record - use it for header only
      else {
        console.log('[CenterAttendance] ⚠ No attendance list found in response');
      }
      
      console.log('[CenterAttendance] Record Data:', recordData);
      
      // Populate form fields from Details01 (header data)
      if (recordData.GroupID) {
        document.getElementById('CenterId').value = recordData.GroupID;
      }
      if (recordData.GroupName) {
        document.getElementById('CenterName').value = recordData.GroupName;
      }
      if (recordData.MeetingDate) {
        // Convert ISO date to YYYY-MM-DD format for input[type="date"]
        const meetingDate = new Date(recordData.MeetingDate);
        const formattedDate = meetingDate.toISOString().split('T')[0];
        document.getElementById('MeetingDate').value = formattedDate;
      }
      if (recordData.OfficerID) {
        document.getElementById('OfficerId').value = recordData.OfficerID;
      }
      if (recordData.OfficerName) {
        document.getElementById('OfficerName').value = recordData.OfficerName;
      }
      if (recordData.MeetingPlace) {
        document.getElementById('MeetingPlace').value = recordData.MeetingPlace;
      }
      if (recordData.Remarks) {
        document.getElementById('Remarks').value = recordData.Remarks;
      }
      
      console.log('[CenterAttendance] Attendance List:', attendanceList);
      console.log('[CenterAttendance] Attendance List Length:', attendanceList.length);
      
      // Always use loadAttendanceTable to render
      loadAttendanceTable(attendanceList);
      if (attendanceList.length > 0) {
        console.log('[CenterAttendance] Table populated successfully');
        showStatus('Attendance data loaded successfully - ' + attendanceList.length + ' records', 'success');
      } else {
        console.warn('[CenterAttendance] No attendance records in response');
        console.warn('[CenterAttendance] Available keys in data:', Object.keys(result.data));
        showStatus('No attendance records found. Check console for data structure.', 'warning');
      }
      
      currentAttendance = recordData;
      showStatus('Attendance data loaded successfully', 'success');
      
      // Enable Edit button
      const editBtn = document.querySelector('[data-ca-action="edit"]');
      if (editBtn) editBtn.disabled = false;
      
      setEditMode(false);
    } else {
      showStatus(result.message || 'No data found', 'error');
    }
  } catch (error) {
    console.error('[CenterAttendance] Error fetching data:', error);
    showStatus('Error loading attendance data: ' + error.message, 'error');
  }
}
function handleAdd() { clearForm(); setEditMode(true); showStatus('Adding new attendance record', 'info'); }
function handleEdit() { if (!currentAttendance) { showStatus('Please select center first', 'error'); return; } setEditMode(true); showStatus('Editing attendance', 'warning'); }
function handleDelete() { if (!currentAttendance) { showStatus('Please select center first', 'error'); return; } if (confirm('Delete this attendance record?')) { const index = attendanceData.indexOf(currentAttendance); if (index > -1) attendanceData.splice(index, 1); clearForm(); showStatus('Record deleted', 'success'); } }
function handleSave() { if (!currentAttendance) { showStatus('Please select center first', 'error'); return; } currentAttendance.meetingPlace = document.getElementById('meetingPlace').value.trim(); currentAttendance.remarks = document.getElementById('remarks').value.trim(); setEditMode(false); showStatus('Attendance saved', 'success'); }
function handleCancel() { if (isEditMode) { populateForm(currentAttendance); setEditMode(false); showStatus('Changes cancelled', 'warning'); } else { clearForm(); showStatus('Cancelled', 'info'); } }
function setEditMode(enabled) { isEditMode = enabled; document.querySelectorAll('.field-control input, .field-control textarea').forEach(input => { input.disabled = !enabled || input.hasAttribute('readonly'); }); document.querySelector('[data-ca-action="edit"]').disabled = !currentAttendance || enabled; document.querySelector('[data-ca-action="delete"]').disabled = !currentAttendance || enabled; document.querySelector('[data-ca-action="save"]').disabled = !enabled; document.querySelector('[data-ca-action="view"]').disabled = enabled; }
function showStatus(msg, type = 'info') {
  console.log(`[CenterAttendance] Status (${type}):`, msg);
  
  const statusEl = document.getElementById('statusMessage');
  if (!statusEl) {
    console.error('[CenterAttendance] Status element not found');
    return;
  }
  
  const statusText = statusEl.querySelector('.status-text');
  if (statusText) {
    statusText.textContent = msg;
  }
  
  // Remove previous type classes
  statusEl.classList.remove('status--success', 'status--error', 'status--warning', 'status--info', 'hidden');
  
  // Add new type class
  if (type === 'success') {
    statusEl.classList.add('status--success');
  } else if (type === 'error') {
    statusEl.classList.add('status--error');
  } else if (type === 'warning') {
    statusEl.classList.add('status--warning');
  } else {
    statusEl.classList.add('status--info');
  }
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    statusEl.classList.add('hidden');
  }, 5000);
}
document.addEventListener('DOMContentLoaded', function() {
  console.log('[CenterAttendance] DOM loaded');
  console.log('[CenterAttendance] Environment available:', !!window.Environment);
  console.log('[CenterAttendance] CoreApi available:', !!window.CoreApi);
  console.log('[CenterAttendance] MicrofinanceService available:', !!window.MicrofinanceService);
  
  if (!window.Environment) {
    console.error('[CenterAttendance] ❌ Environment not loaded - check script order');
  }
  
  if (!window.CoreApi) {
    console.error('[CenterAttendance] ❌ CoreApi not loaded - check script order');
  }
  
  if (window.MicrofinanceService) {
    console.log('[CenterAttendance] MicrofinanceService methods:', Object.keys(window.MicrofinanceService));
  } else {
    console.error('[CenterAttendance] ❌ MicrofinanceService not loaded - check dependencies');
  }
  
  initializeAttendance();
});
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
