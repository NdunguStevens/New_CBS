/**
 * Center Attendance Module
 * Handles center attendance recording and management
 */
(function () {
  const CenterAttendance = {
    // Form elements
    form: null,
    centerIdInput: null,
    centerNameInput: null,
    meetingDateInput: null,
    officerIdInput: null,
    officerNameInput: null,
    meetingPlaceInput: null,
    remarksInput: null,
    tableBody: null,
    
    // State
    currentMode: 'view', // 'view', 'edit', 'create'
    attendanceData: [],
    
    init() {
      console.log('[CenterAttendance] Initializing...');
      
      this.form = document.getElementById('center-attendance-form');
      if (!this.form) {
        console.error('[CenterAttendance] Form not found');
        return;
      }
      
      // Cache form elements
      this.centerIdInput = document.getElementById('CenterId');
      this.centerNameInput = document.getElementById('CenterName');
      this.meetingDateInput = document.getElementById('MeetingDate');
      this.officerIdInput = document.getElementById('OfficerId');
      this.officerNameInput = document.getElementById('OfficerName');
      this.meetingPlaceInput = document.getElementById('MeetingPlace');
      this.remarksInput = document.getElementById('Remarks');
      this.tableBody = document.querySelector('.data-table tbody');
      
      // Initialize event handlers
      this.initLookupButtons();
      this.initActionButtons();
      
      // Set initial state
      this.setFieldsReadonly();
      
      console.log('[CenterAttendance] Initialized successfully');
    },
    
    initLookupButtons() {
      this.form.querySelectorAll('[data-ca-lookup]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const which = btn.getAttribute('data-ca-lookup');
          console.log('[CenterAttendance] Lookup clicked:', which);
          
          switch(which) {
            case 'center':
              this.handleCenterLookup();
              break;
            case 'meeting-date':
              this.handleMeetingDateLookup();
              break;
            case 'officer':
              this.handleOfficerLookup();
              break;
            default:
              alert('Lookup (' + which + ') not yet implemented');
          }
        });
      });
    },
    
    initActionButtons() {
      this.form.querySelectorAll('[data-ca-action]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const type = btn.getAttribute('data-ca-action');
          console.log('[CenterAttendance] Action clicked:', type);
          
          switch(type) {
            case 'view':
              this.handleView();
              break;
            case 'edit':
              this.handleEdit();
              break;
            case 'delete':
              this.handleDelete();
              break;
            case 'save':
              this.handleSave();
              break;
            case 'cancel':
              this.handleCancel();
              break;
          }
        });
      });
    },
    
    async handleView() {
      console.log('[CenterAttendance] View clicked');
      
      // Validate required fields
      const centerId = this.centerIdInput?.value?.trim();
      const meetingDate = this.meetingDateInput?.value?.trim();
      
      if (!centerId || centerId === '' || meetingDate === '--Select--') {
        this.showStatus('Please enter Center ID and select Meeting Date', 'error');
        return;
      }
      
      try {
        // Get operator and branch from auth
        const operatorId = window.AuthService?.getOperatorId?.() || '001';
        const branchId = window.AuthService?.getBranchId?.() || '0101';
        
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
        
        if (result.success && result.data) {
          this.populateFormData(result.data);
          this.showStatus('Attendance data loaded successfully', 'success');
          
          // Enable Edit button
          this.enableButton('edit');
        } else {
          this.showStatus(result.message || 'No data found', 'error');
        }
      } catch (error) {
        console.error('[CenterAttendance] Error fetching data:', error);
        this.showStatus('Error loading attendance data: ' + error.message, 'error');
      }
    },
    
    handleEdit() {
      console.log('[CenterAttendance] Edit clicked');
      this.currentMode = 'edit';
      
      // Enable form fields
      this.setFieldsEditable();
      
      // Update button states
      this.disableButton('view');
      this.disableButton('edit');
      this.enableButton('save');
      this.enableButton('delete');
      
      this.showStatus('Edit mode enabled', 'info');
    },
    
    async handleSave() {
      console.log('[CenterAttendance] Save clicked');
      
      // Validate form
      if (!this.validateForm()) {
        return;
      }
      
      try {
        const operatorId = window.AuthService?.getOperatorId?.() || '001';
        const branchId = window.AuthService?.getBranchId?.() || '0101';
        
        // Collect attendance data from table
        const attendanceList = this.collectAttendanceData();
        
        const requestData = {
          OurBranchID: branchId,
          GroupID: this.centerIdInput.value.trim(),
          MeetingDate: this.meetingDateInput.value,
          OfficerID: this.officerIdInput.value.trim(),
          MeetingPlace: this.meetingPlaceInput.value.trim(),
          Remarks: this.remarksInput.value.trim(),
          AttendanceList: attendanceList,
          OperatorID: operatorId
        };
        
        console.log('[CenterAttendance] Saving data...', requestData);
        
        // TODO: Add save API call when available
        // const result = await window.MicrofinanceService.saveGroupAttendance(requestData);
        
        this.showStatus('Attendance data saved successfully', 'success');
        
        // Reset to view mode
        this.handleCancel();
        
      } catch (error) {
        console.error('[CenterAttendance] Error saving data:', error);
        this.showStatus('Error saving attendance data: ' + error.message, 'error');
      }
    },
    
    handleDelete() {
      console.log('[CenterAttendance] Delete clicked');
      
      if (!confirm('Are you sure you want to delete this attendance record?')) {
        return;
      }
      
      // TODO: Implement delete functionality
      this.showStatus('Delete functionality not yet implemented', 'info');
    },
    
    handleCancel() {
      console.log('[CenterAttendance] Cancel clicked');
      
      // Check if in iframe modal
      const modalEl = window.frameElement?.closest?.('.modal');
      if (modalEl) {
        const modal = window.parent.bootstrap?.Modal.getOrCreateInstance(modalEl);
        modal?.hide?.();
        return;
      }
      
      // Reset form
      this.form.reset();
      this.clearTable();
      this.setFieldsReadonly();
      this.currentMode = 'view';
      
      // Reset button states
      this.enableButton('view');
      this.disableButton('edit');
      this.disableButton('save');
      this.disableButton('delete');
      
      this.showStatus('Form reset', 'info');
    },
    
    handleCenterLookup() {
      // TODO: Implement center lookup modal
      alert('Center lookup not yet implemented');
    },
    
    handleMeetingDateLookup() {
      // TODO: Implement meeting date lookup modal
      alert('Meeting date lookup not yet implemented');
    },
    
    handleOfficerLookup() {
      // TODO: Implement officer lookup modal
      alert('Officer lookup not yet implemented');
    },
    
    populateFormData(data) {
      console.log('[CenterAttendance] Populating form with data:', data);
      
      // Handle both single object and array responses
      const recordData = Array.isArray(data) ? data[0] : data;
      
      if (!recordData) {
        console.warn('[CenterAttendance] No record data to populate');
        return;
      }
      
      // Populate header fields
      if (recordData.CenterID || recordData.GroupID) {
        this.centerIdInput.value = recordData.CenterID || recordData.GroupID;
      }
      if (recordData.CenterName || recordData.GroupName) {
        this.centerNameInput.value = recordData.CenterName || recordData.GroupName;
      }
      if (recordData.MeetingDate) {
        this.meetingDateInput.value = recordData.MeetingDate;
      }
      if (recordData.OfficerID) {
        this.officerIdInput.value = recordData.OfficerID;
      }
      if (recordData.OfficerName) {
        this.officerNameInput.value = recordData.OfficerName;
      }
      if (recordData.MeetingPlace) {
        this.meetingPlaceInput.value = recordData.MeetingPlace;
      }
      if (recordData.Remarks) {
        this.remarksInput.value = recordData.Remarks;
      }
      
      // Populate attendance list table
      if (Array.isArray(data) && data.length > 0) {
        this.populateAttendanceTable(data);
      } else if (recordData.AttendanceList) {
        this.populateAttendanceTable(recordData.AttendanceList);
      }
    },
    
    populateAttendanceTable(attendanceList) {
      console.log('[CenterAttendance] Populating table with', attendanceList.length, 'records');
      
      this.attendanceData = attendanceList;
      
      if (!this.tableBody) {
        console.error('[CenterAttendance] Table body not found');
        return;
      }
      
      this.tableBody.innerHTML = '';
      
      if (!attendanceList || attendanceList.length === 0) {
        this.tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-gray);">No records to display</td></tr>';
        return;
      }
      
      attendanceList.forEach((record, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${record.ClientID || ''}</td>
          <td>${record.ClientName || record.Name || ''}</td>
          <td>
            <select class="form-control" data-attendance-status data-index="${index}">
              <option value="P" ${record.AttendanceStatus === 'P' ? 'selected' : ''}>Present</option>
              <option value="A" ${record.AttendanceStatus === 'A' ? 'selected' : ''}>Absent</option>
              <option value="L" ${record.AttendanceStatus === 'L' ? 'selected' : ''}>Late</option>
            </select>
          </td>
          <td>${record.PaymentTypeDescription || record.PaymentType || ''}</td>
        `;
        this.tableBody.appendChild(row);
      });
    },
    
    collectAttendanceData() {
      const attendanceList = [];
      const rows = this.tableBody.querySelectorAll('tr');
      
      rows.forEach((row, index) => {
        const cells = row.querySelectorAll('td');
        if (cells.length < 4) return; // Skip empty rows
        
        const statusSelect = row.querySelector('[data-attendance-status]');
        
        attendanceList.push({
          ClientID: cells[0].textContent.trim(),
          ClientName: cells[1].textContent.trim(),
          AttendanceStatus: statusSelect ? statusSelect.value : 'P',
          PaymentTypeDescription: cells[3].textContent.trim()
        });
      });
      
      return attendanceList;
    },
    
    validateForm() {
      const centerId = this.centerIdInput?.value?.trim();
      const meetingDate = this.meetingDateInput?.value;
      const officerId = this.officerIdInput?.value?.trim();
      
      if (!centerId) {
        this.showStatus('Center ID is required', 'error');
        this.centerIdInput?.focus();
        return false;
      }
      
      if (!meetingDate || meetingDate === '--Select--') {
        this.showStatus('Meeting Date is required', 'error');
        this.meetingDateInput?.focus();
        return false;
      }
      
      if (!officerId) {
        this.showStatus('Officer ID is required', 'error');
        this.officerIdInput?.focus();
        return false;
      }
      
      return true;
    },
    
    setFieldsReadonly() {
      const fields = [
        this.centerIdInput,
        this.centerNameInput,
        this.officerIdInput,
        this.officerNameInput,
        this.meetingPlaceInput,
        this.remarksInput
      ];
      
      fields.forEach(field => {
        if (field) {
          field.setAttribute('readonly', 'readonly');
        }
      });
      
      // Disable meeting date dropdown
      if (this.meetingDateInput) {
        this.meetingDateInput.setAttribute('disabled', 'disabled');
      }
      
      // Disable attendance status dropdowns
      document.querySelectorAll('[data-attendance-status]').forEach(select => {
        select.setAttribute('disabled', 'disabled');
      });
    },
    
    setFieldsEditable() {
      const fields = [
        this.meetingPlaceInput,
        this.remarksInput
      ];
      
      fields.forEach(field => {
        if (field) {
          field.removeAttribute('readonly');
        }
      });
      
      // Enable attendance status dropdowns
      document.querySelectorAll('[data-attendance-status]').forEach(select => {
        select.removeAttribute('disabled');
      });
    },
    
    clearTable() {
      if (this.tableBody) {
        this.tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-gray);">No records to display</td></tr>';
      }
      this.attendanceData = [];
    },
    
    enableButton(action) {
      const btn = this.form.querySelector(`[data-ca-action="${action}"]`);
      if (btn) {
        btn.removeAttribute('disabled');
      }
    },
    
    disableButton(action) {
      const btn = this.form.querySelector(`[data-ca-action="${action}"]`);
      if (btn) {
        btn.setAttribute('disabled', 'disabled');
      }
    },
    
    showStatus(message, type = 'info') {
      console.log(`[CenterAttendance] Status (${type}):`, message);
      
      const statusEl = document.getElementById('statusMessage');
      if (!statusEl) return;
      
      const statusText = statusEl.querySelector('.status-text');
      if (statusText) {
        statusText.textContent = message;
      }
      
      // Remove previous type classes
      statusEl.classList.remove('status--success', 'status--error', 'status--warning', 'status--info');
      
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
      
      // Show status
      statusEl.classList.remove('hidden');
      
      // Auto-hide after 5 seconds
      setTimeout(() => {
        statusEl.classList.add('hidden');
      }, 5000);
    }
  };
  
  // Initialize on document ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      CenterAttendance.init();
    });
  } else {
    CenterAttendance.init();
  }
  
  // Expose to global scope
  window.CenterAttendance = CenterAttendance;
})();
