(function (global) {
  const root = document.querySelector('[data-lmis-root]');
  if (!root) return;

  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => Array.from(root.querySelectorAll(sel));

  function requestClose() {
    global.parent?.postMessage({ type: 'lm-subwindow-close' }, '*');
  }

  const buttons = {
    print: $('[data-action="print"]'),
    represent: $('[data-action="represent"]'),
    unpay: $('[data-action="unpay"]'),
    image: $('[data-action="image"]'),
    back: $('[data-action="back"]'),
  };

  buttons.print?.addEventListener('click', () => alert('Print (prototype).'));
  buttons.represent?.addEventListener('click', () => alert('Represent Chq (prototype).'));
  buttons.unpay?.addEventListener('click', () => alert('Unpay Trx (prototype).'));
  buttons.image?.addEventListener('click', () => alert('Image (prototype).'));
  buttons.back?.addEventListener('click', requestClose);

  // Seed filter selects (prototype)
  const sel1 = $('#Filter1');
  const sel2 = $('#Filter2');
  [sel1, sel2].forEach((sel) => {
    if (!sel) return;
    if (sel.options.length <= 1) {
      sel.add(new Option('--Select--', ''));
      sel.value = '';
    }
  });

  // Optional: allow ESC to close.
  global.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') requestClose();
  });

  // ========== Installment Schedule Logic ===========
  // Helper to get parent field value (from parent Loan Maintenance form)
  function getParentFieldValue(id) {
    try {
      if (window.parent && window.parent.document) {
        const el = window.parent.document.getElementById(id);
        return el ? el.value?.trim?.() : '';
      }
    } catch (e) {}
    return '';
  }

  const statusEl = root.querySelector('.lmis-status');

  // Render results in the grid
  function renderGrid(rows) {
    const tbody = root.querySelector('.lmis-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (!rows || !rows.length) {
      if (statusEl) {
        statusEl.textContent = 'No Details Found  [No:1011]';
        statusEl.style.display = '';
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="12" class="text-start">No records to display.</td>`;
      tbody.appendChild(tr);
      return;
    }
    if (statusEl) {
      statusEl.textContent = '';
      statusEl.style.display = 'none';
    }

    // Helper to format date to DD-MM-YYYY
    function formatDate(dateStr) {
      if (!dateStr) return '';
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr; // Return as-is if invalid
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    }

    for (const row of rows) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${row.InstallmentNo ?? ''}</td>
        <td>${formatDate(row.InstallmentDueDate)}</td>
        <td>${row.LoanBalance ?? ''}</td>
        <td>${row.PrincipalBalance ?? ''}</td>
        <td>${row.InstallmentAmount ?? ''}</td>
        <td>${row.PrincipalDue ?? ''}</td>
        <td>${row.InterestRate ?? ''}</td>
        <td>${row.InterestDue ?? ''}</td>
        <td>${row.ExpectedInterest ?? ''}</td>
        <td>${row.Tax ?? ''}</td>
        <td>${row.Others ?? ''}</td>
        <td>${row.PaidStatus ?? ''}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  // Fetch and display installments
  async function loadInstallments() {
    const OurBranchID = getParentFieldValue('BranchID');
    const AccountID = getParentFieldValue('AccountID');
    const LoanSeries = getParentFieldValue('LoanSeries');
    if (!OurBranchID || !AccountID || !LoanSeries) {
      renderGrid([]);
      return;
    }
    // Use the new InstallmentScheduleService
    if (!window.InstallmentScheduleService) {
      console.error('InstallmentScheduleService not loaded');
      renderGrid([]);
      return;
    }
    const resp = await window.InstallmentScheduleService.getInstallments({ OurBranchID, AccountID, LoanSeries });
    let rows = [];
    if (resp && resp.success && Array.isArray(resp.data)) {
      rows = resp.data;
    } else if (resp && resp.success && Array.isArray(resp.Details)) {
      rows = resp.Details;
    }
    // Do not sort rows; display as received from DB
    renderGrid(rows);
  }

  // Auto-load on screen open
  loadInstallments();
})(window);
