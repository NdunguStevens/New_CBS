(function (global) {
  const root = document.querySelector('[data-lmgua-root]');
  if (!root) return;
  const $ = (sel) => root.querySelector(sel);

  // Utility to get parent Loan Maintenance values
  function getLoanMaintenanceContext() {
    try {
      const parentDoc = global.parent?.document;
      if (!parentDoc) return {};
      return {
        OurBranchID: parentDoc.getElementById('BranchID')?.value || '',
        AccountID: parentDoc.getElementById('AccountID')?.value || '',
        LoanSeries: parentDoc.getElementById('LoanSeries')?.value || '',
        OperatorID: global.parent?.getOperatorId ? global.parent.getOperatorId() : (parentDoc.getElementById('OperatorID')?.value || 'web_portal')
      };
    } catch {
      return {};
    }
  }

  function renderGuarantors(rows) {
    const tbody = root.querySelector('tbody');
    if (!tbody) return;
    if (!rows || !rows.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-start">No Details Found [No:1011]</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map(row => `
      <tr>
        <td>${row.GuarantorID ?? ''}</td>
        <td>${row.GuarantorName ?? ''}</td>
        <td>${row.GuaranteeAmount ?? ''}</td>
        <td>${row.GuarantorType ?? ''}</td>
        <td>${row.GuaranteeSignedBy ?? ''}</td>
        <td>${row.Networth ?? ''}</td>
        <td>${row.Liability ?? ''}</td>
      </tr>
    `).join('');
  }

  function updateFooter() {
    const footer = root.querySelector('.lmis-footer');
    if (footer) footer.textContent = 'Nimble 1.0 Banking';
  }

  document.addEventListener('DOMContentLoaded', async () => {
    updateFooter();
    if (!global.GuarantorService) return;
    const ctx = getLoanMaintenanceContext();
    if (!ctx.OurBranchID || !ctx.AccountID || !ctx.LoanSeries || !ctx.OperatorID) {
      renderGuarantors([]);
      return;
    }
    const rows = await global.GuarantorService.getGuarantors({
      OurBranchID: ctx.OurBranchID,
      AccountID: ctx.AccountID,
      LoanSeries: ctx.LoanSeries,
      OperatorID: ctx.OperatorID
    });
    renderGuarantors(rows);
  });
})(window);
(function (global) {
  const root = document.querySelector('[data-lmgua-root]');
  if (!root) return;

  const $ = (sel) => root.querySelector(sel);

  function requestClose() {
    global.parent?.postMessage({ type: 'lm-subwindow-close' }, '*');
  }

  const buttons = {
    print: $('[data-action="print"]'),
    represent: $('[data-action="represent"]'),
    unpay: $('[data-action="unpay"]'),
    image: $('[data-action="image"]'),
    reverse: $('[data-action="reverse"]'),
    back: $('[data-action="back"]'),
  };

  buttons.print?.addEventListener('click', () => alert('Print (prototype).'));

  // These are disabled by default; handlers are here for completeness.
  buttons.represent?.addEventListener('click', () => alert('Represent Chq (prototype).'));
  buttons.unpay?.addEventListener('click', () => alert('Unpay Trx (prototype).'));
  buttons.image?.addEventListener('click', () => alert('Image (prototype).'));
  buttons.reverse?.addEventListener('click', () => alert('Reverse (prototype).'));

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

  global.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') requestClose();
  });
})(window);
