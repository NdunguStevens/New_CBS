
// Modern Statement View Implementation
(function () {
  // Utility: Format date as dd-mmm-yyyy
  function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = d.toLocaleString('en-US', { month: 'short' });
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }

  // Set default dates to today
  function setDefaultDates() {
    const today = formatDate(new Date());
    document.getElementById('fromDate').value = today;
    document.getElementById('toDate').value = today;
  }

  // Datepicker logic (uses browser date input for simplicity)
  function wireDatePickers() {
    function pickDate(inputId) {
      const input = document.getElementById(inputId);
      const picker = document.createElement('input');
      picker.type = 'date';
      picker.style.position = 'absolute';
      picker.style.opacity = 0;
      picker.onchange = function () {
        if (picker.value) {
          input.value = formatDate(picker.value);
        }
        picker.remove();
      };
      document.body.appendChild(picker);
      picker.focus();
      picker.click();
    }
    document.getElementById('fromDatePicker').addEventListener('click', function () { pickDate('fromDate'); });
    document.getElementById('toDatePicker').addEventListener('click', function () { pickDate('toDate'); });
  }

  // API call to fetch statement data
  async function fetchStatement() {
    const state = window.AccountMaintenanceState || {};
    const OurBranchID = state.OurBranchID || '';
    const AccountID = state.AccountID || '';
    const OperatorID = state.OperatorID || '';
    const fromDate = document.getElementById('fromDate').value;
    const toDate = document.getElementById('toDate').value;
    const payload = {
      RequestID: 'dbo.p_GetAccountTransactions',
      FormId: 'dbo.p_GetAccountTransactions',
      RequestData: {
        OurBranchID,
        AccountID,
        FromDate: fromDate,
        ToDate: toDate,
        OperatorID
      },
      RequestTime: formatDate(new Date()) + ' ' + new Date().toLocaleTimeString(),
      AppName: 'PROJECT_KAIRO',
      Checksum: ''
    };
    // Show loader
    if (window.DataEntryBase && window.DataEntryBase.showLoader) window.DataEntryBase.showLoader('Loading statement...');
    try {
      // Replace with actual API call
      const response = await window.coreApi.post('/api/account/statement', payload);
      populateGrid(response && response.data ? response.data : []);
    } catch (err) {
      if (window.DataEntryBase && window.DataEntryBase.showMessage) window.DataEntryBase.showMessage('Failed to load statement', 'error');
      populateGrid([]);
    } finally {
      if (window.DataEntryBase && window.DataEntryBase.hideLoader) window.DataEntryBase.hideLoader();
    }
  }

  // Populate grid with statement data
  function populateGrid(rows) {
    const grid = document.getElementById('statementGrid').getElementsByTagName('tbody')[0];
    grid.innerHTML = '';
    if (!rows || !rows.length) {
      grid.innerHTML = '<tr class="de-table__empty"><td colspan="7">No records to display.</td></tr>';
      document.getElementById('recordCount').textContent = '0 records';
      return;
    }
    rows.forEach(row => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="checkbox" /></td>
        <td>${row.Date || ''}</td>
        <td>${row.ValueDate || ''}</td>
        <td>${row.Particulars || ''}</td>
        <td class="de-text-danger">${row.Debit || ''}</td>
        <td class="de-text-success">${row.Credit || ''}</td>
        <td>${row.Closing || ''}</td>
      `;
      grid.appendChild(tr);
    });
    document.getElementById('recordCount').textContent = `${rows.length} records`;
  }

  // Print statement grid professionally
  function printStatement() {
    const grid = document.getElementById('statementGrid');
    const win = window.open('', '', 'width=900,height=700');
    win.document.write('<html><head><title>Statement Print</title>');
    win.document.write('<link rel="stylesheet" href="view-base.css?v=20250128" />');
    win.document.write('<style>body{font-family:Segoe UI,sans-serif;} table{width:100%;border-collapse:collapse;} th,td{border:1px solid #e2e8f0;padding:6px;} th{background:#f8fafc;} .de-text-danger{color:#ef4444;} .de-text-success{color:#10b981;}</style>');
    win.document.write('</head><body>');
    win.document.write('<h2>Account Statement</h2>');
    win.document.write(grid.outerHTML);
    win.document.write('</body></html>');
    win.document.close();
    win.print();
  }

  // Reset form to original state
  function resetForm() {
    document.getElementById('statementFor').value = '1';
    setDefaultDates();
    populateGrid([]);
    document.getElementById('recordCount').textContent = '0 records';
  }

  // Wire up all actions
  function wireActions() {
    document.querySelector('.de-action-btn[data-action="view"]').addEventListener('click', fetchStatement);
    document.querySelector('.de-action-btn[data-action="print"]').addEventListener('click', printStatement);
    document.querySelector('.de-action-btn[data-action="close"]').addEventListener('click', resetForm);
    document.querySelector('.de-action-btn[data-action="refresh"]').addEventListener('click', function () { window.location.reload(); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setDefaultDates();
    wireDatePickers();
    wireActions();
  });
})();
