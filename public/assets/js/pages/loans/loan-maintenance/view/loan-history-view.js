(function (global) {
  if (global.__LoanHistoryLoaded) {
    console.warn("loan-history-view.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanHistoryLoaded = true;

  const $ = (sel, root = document) => root.querySelector(sel);

  function requestClose() {
    try {
      global.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
    } catch {
      // ignore
    }
  }

  // Helper to get parent field value (from parent Loan Maintenance form)
  function getParentFieldValue(id) {
    try {
      if (window.parent && window.parent.document) {
        const el = window.parent.document.getElementById(id);
        return el ? el.value?.trim?.() : '';
      }
    } catch (e) {
      console.error('Error accessing parent field:', e);
    }
    return '';
  }

  // Format date to DD-MM-YYYY
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  // Format number with commas
  function formatNumber(num) {
    if (num == null || num === '') return '';
    const numValue = parseFloat(num);
    if (isNaN(numValue)) return num;
    return numValue.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  // Render results in the grid
  function renderGrid(rows) {
    const tbody = document.querySelector('.lm-lh-grid tbody');
    const statusEl = document.querySelector('.lm-lh-status');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (!rows || !rows.length) {
      if (statusEl) {
        statusEl.textContent = 'No Details Found [No:1011]';
        statusEl.style.display = '';
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="9" class="lm-stmt-empty">No records to display.</td>`;
      tbody.appendChild(tr);
      return;
    }
    
    // Hide status message when we have data
    if (statusEl) {
      statusEl.textContent = '';
      statusEl.style.display = 'none';
    }
    
    // Render rows: ApplicationID, LoanSeries, FirstDisbursementDate, SanctionedAmount, DisbursedAmount, Term, InterestRate, ClosedDate, FileNumber
    for (const row of rows) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${row.ApplicationID ?? ''}</td>
        <td>${row.LoanSeries ?? ''}</td>
        <td>${formatDate(row.FirstDisbursementDate)}</td>
        <td class="text-end">${formatNumber(row.SanctionedAmount)}</td>
        <td class="text-end">${formatNumber(row.DisbursedAmount)}</td>
        <td>${row.Term ?? ''}</td>
        <td>${row.InterestRate ?? ''}</td>
        <td>${formatDate(row.ClosedDate)}</td>
        <td>${row.FileNumber ?? ''}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  // Fetch and display loan history
  async function loadLoanHistory() {
    const OurBranchID = getParentFieldValue('BranchID');
    const AccountID = getParentFieldValue('AccountID');
    
    if (!OurBranchID || !AccountID) {
      console.warn('Missing required parameters: BranchID or AccountID');
      renderGrid([]);
      return;
    }
    
    if (!window.LoanHistoryService) {
      console.error('LoanHistoryService not loaded');
      renderGrid([]);
      return;
    }
    
    try {
      const resp = await window.LoanHistoryService.getLoanHistory({ 
        OurBranchID, 
        AccountID 
      });
      
      let rows = [];
      if (resp && resp.success && Array.isArray(resp.data)) {
        rows = resp.data;
      } else if (resp && resp.success && Array.isArray(resp.Details)) {
        rows = resp.Details;
      }
      
      renderGrid(rows);
    } catch (error) {
      console.error('Error loading loan history:', error);
      renderGrid([]);
    }
  }

  function init() {
    const root = document;

    $("[data-action='back']", root)?.addEventListener('click', requestClose);

    // Auto-load loan history when screen opens
    loadLoanHistory();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
