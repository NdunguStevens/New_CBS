(function () {
  let isAddMode = false;

  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    if (!toast || !toastMessage) return;

    // set Icon based on type
    const icon = toast.querySelector('i');
    if (icon) {
      icon.className = type === 'success' ? 'bi bi-check-circle' : 'bi bi-exclamation-triangle-fill';
    }

    toastMessage.textContent = message;
    toast.className = `toast-notification toast-notification--visible toast--${type}`;

    setTimeout(() => {
      toast.classList.remove('toast-notification--visible');
    }, 3000);
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-cb-window]');
    if (!root) return;
    root.classList.toggle('cb-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    try {
      window.location.reload();
    } catch (_) {
      // ignore
    }
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-cb-close]');
    var btnMin = document.querySelector('[data-cb-minimize]');
    var btnRefresh = document.querySelector('[data-cb-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnMin) {
      btnMin.addEventListener('click', function () {
        var root = document.querySelector('[data-cb-window]');
        var minimized = root && root.classList.contains('cb-window--minimized');
        setMinimized(!minimized);
      });
    }

    if (btnRefresh) btnRefresh.addEventListener('click', doRefresh);
  }

  function wireTabs() {
    var tabButtons = document.querySelectorAll('[data-cb-tab]');
    if (!tabButtons.length) return;

    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        tabButtons.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
      });
    });
  }

  function toggleFields(enabled) {
    const inputs = document.querySelectorAll('.cb-input, .cb-select');
    inputs.forEach(input => {
      // Skip read-only fields that should remain read-only (like generated IDs or names if they are populated by lookup)
      // For add mode, we generally enable inputs unless specifically readonly
      if (input.hasAttribute('readonly') && !['issueDate', 'noOfLeaves', 'chequeStart', 'chequePrefix', 'chequeEnd', 'branchId', 'accountId'].includes(input.id)) {
        return;
      }
      // Some fields are always readonly (like names populated by lookup), handled by specific logic or just don't enable them if they have a specific class
      input.disabled = !enabled;
    });

    // Enable/Disable Lookups
    const lookups = document.querySelectorAll('.cb-lookup');
    lookups.forEach(btn => {
      btn.disabled = !enabled;
    });
  }

  function clearFields() {
    const inputs = document.querySelectorAll('.cb-input, .cb-select');
    inputs.forEach(input => {
      if (input.id !== 'branchId') { // Keep branch ID default
        input.value = '';
      }
    });
  }

  function onAdd() {
    isAddMode = true;
    toggleFields(true);
    clearFields();
    // Set default Branch ID if needed
    const branchInput = document.getElementById('branchId');
    if (branchInput && !branchInput.value) branchInput.value = '1010';

    // Default dates/values
    const now = new Date();
    // Format date as needed (e.g. MM/DD/YYYY)

    // Update button states
    document.querySelector('[data-action="add"]').disabled = true;
    document.querySelector('[data-action="edit"]').disabled = true;
    document.querySelector('[data-action="delete"]').disabled = true;
    document.querySelector('[data-action="save"]').disabled = false;
    document.querySelector('[data-action="cancel"]').disabled = false;
  }

  function formatDateTime(date) {
    // smalldatetime format: YYYY-MM-DD HH:MM:SS (or appropriate format for backend)
    // Based on previous requests, standard JS date string or specific format.
    // Let's use MM/DD/YYYY HH:MM:SS as used in Client Address
    const pad = (n) => n.toString().padStart(2, '0');
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const yyyy = date.getFullYear();
    const hh = pad(date.getHours());
    const min = pad(date.getMinutes());
    const ss = pad(date.getSeconds());
    return `${mm}/${dd}/${yyyy} ${hh}:${min}:${ss}`;
  }

  async function onSave() {
    const saveBtn = document.querySelector('[data-action="save"]');
    if (saveBtn) saveBtn.disabled = true;

    try {
      const branchId = document.getElementById('branchId').value;
      const accountId = document.getElementById('accountId').value;
      const bookType = document.getElementById('bookType').value; // Need ID mapping? Assuming value usage
      const chequeStart = document.getElementById('chequeStart').value;
      const chequeEnd = document.getElementById('chequeEnd').value;
      const prefix = document.getElementById('chequePrefix').value;
      const leaves = document.getElementById('noOfLeaves').value;
      const issueDate = document.getElementById('issueDate').value;

      // Mock session/env data (replace with actual if available via AccountService/global)
      const operatorId = 'SYSTEM'; // Placeholder
      const now = new Date();
      const timestamp = formatDateTime(now);

      const payload = {
        OurBranchID: branchId,
        AccountTypeID: '', // Missing field in UI? Or derived? Sending empty for now based on request.
        AccountID: accountId,
        ChequeRequestsID: '', // New record
        ChequeStart: parseInt(chequeStart || '0'),
        ChequeEnd: parseInt(chequeEnd || '0'),
        ChequePrefix: prefix,
        BookTypeID: bookType, // This might need to be a sub ID, but using value for now
        NoOfLeaves: parseInt(leaves || '0'),
        DateIssued: issueDate || timestamp, // Fallback to now
        CreatedBy: operatorId,
        CreatedOn: timestamp,
        ModifiedBy: operatorId,
        ModifiedOn: timestamp,
        SupervisedBy: operatorId,
        RequestDate: timestamp,
        ChequeRequestStatusID: '', // Placeholder
        ApprovedBy: operatorId,
        ApprovedOn: timestamp,
        DispatchedBy: operatorId,
        DispatchedOn: timestamp,
        UpdateCount: 1, // New record
        NewRecord: 1 // Always 1 for new
      };

      if (window.AccountService) {
        const response = await window.AccountService.addEditChequeBookRequests(payload);
        if (response.success) {
          showToast('Cheque Book Request saved successfully!', 'success');
          // Reset state or refresh view
          isAddMode = false;
          // document.querySelector('[data-action="add"]').disabled = false;
          // document.querySelector('[data-action="save"]').disabled = true;
          // In a real app, we would reload the grid here.
        } else {
          showToast('Failed to save: ' + (response.message || 'Unknown error'), 'error');
          if (saveBtn) saveBtn.disabled = false;
        }
      } else {
        console.error('AccountService not found');
        showToast('Service unavailable', 'error');
        if (saveBtn) saveBtn.disabled = false;
      }

    } catch (e) {
      console.error(e);
      showToast('An error occurred while saving.', 'error');
      if (saveBtn) saveBtn.disabled = false;
    }
  }

  function wireActions() {
    const btnAdd = document.querySelector('[data-action="add"]');
    const btnSave = document.querySelector('[data-action="save"]');
    const btnCancel = document.querySelector('[data-action="cancel"]');

    if (btnAdd) btnAdd.addEventListener('click', onAdd);
    if (btnSave) btnSave.addEventListener('click', onSave);
    if (btnCancel) btnCancel.addEventListener('click', function () {
      toggleFields(false);
      clearFields();
      isAddMode = false;
      // Reset buttons to initial state
      document.querySelector('[data-action="add"]').disabled = false;
      document.querySelector('[data-action="edit"]').disabled = false; // Assuming edit enabled if row selected?
      document.querySelector('[data-action="save"]').disabled = true;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireTitleBar();
    wireTabs();
    wireActions();

    // Initial state
    toggleFields(false);
    const saveBtn = document.querySelector('[data-action="save"]');
    const cancelBtn = document.querySelector('[data-action="cancel"]');
    if (saveBtn) saveBtn.disabled = true;
    if (cancelBtn) saveBtn.disabled = true; // Wait, cancel usually enabled? Or disabled initially?
    // Based on typical pattern: Add is enabled, Save/Cancel disabled.
    if (cancelBtn) cancelBtn.disabled = true;
  });
})();
