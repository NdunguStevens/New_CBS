(function (global) {
  if (global.__LoanInsuranceLoaded) {
    console.warn("loan-insurance.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanInsuranceLoaded = true;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function requestClose() {
    try {
      global.parent?.postMessage({ type: "lm-subwindow-close" }, "*");
    } catch {
      // ignore
    }
  }

  function init() {
    const root = document;
    const panel = $(".lins-shell", root);
    if (!panel) return;

    const actionBtns = {
      view: $("[data-action='view']", root),
      add: $("[data-action='add']", root),
      edit: $("[data-action='edit']", root),
      del: $("[data-action='delete']", root),
      save: $("[data-action='save']", root),
      cancel: $("[data-action='cancel']", root),
      back: $("[data-action='back']", root),
      prev: $("[data-action='prev']", root),
      next: $("[data-action='next']", root)
    };

    const lookupBtns = $$('[data-lookup]', root);

    const inputs = $$('input, select, textarea', root).filter((el) => {
      // Keep BTS fields readonly regardless.
      if (el.hasAttribute('readonly')) return false;
      return true;
    });

    const state = {
      mode: 'view',
      hasRecord: false
    };

    const setMode = (mode) => {
      state.mode = mode;
      const isView = mode === 'view';

      inputs.forEach((el) => {
        el.disabled = isView;
      });

      if (actionBtns.view) actionBtns.view.classList.toggle('lins-action-btn--primary', isView);

      // In this prototype, edit/delete become enabled only once we have a record.
      if (actionBtns.edit) actionBtns.edit.disabled = isView || !state.hasRecord;
      if (actionBtns.del) actionBtns.del.disabled = isView || !state.hasRecord;

      if (actionBtns.save) actionBtns.save.disabled = isView;
      if (actionBtns.cancel) actionBtns.cancel.disabled = isView;
    };

    const clearForm = () => {
      inputs.forEach((el) => {
        if (el.tagName === 'SELECT') {
          el.value = '';
        } else {
          el.value = '';
        }
      });
    };

    actionBtns.view?.addEventListener('click', () => setMode('view'));

    actionBtns.add?.addEventListener('click', () => {
      clearForm();
      state.hasRecord = false;
      setMode('add');
      $("#PolicyNo", root)?.focus();
    });

    actionBtns.edit?.addEventListener('click', () => {
      if (!state.hasRecord) {
        alert('No record loaded to edit (prototype).');
        return;
      }
      setMode('edit');
    });

    actionBtns.del?.addEventListener('click', () => {
      if (!state.hasRecord) {
        alert('No record to delete (prototype).');
        return;
      }
      if (!confirm('Delete this insurance record?')) return;
      state.hasRecord = false;
      clearForm();
      setMode('view');
      alert('Deleted (prototype).');
    });

    actionBtns.save?.addEventListener('click', () => {
      const payload = {
        policyNo: $("#PolicyNo", root)?.value || '',
        policyDate: $("#PolicyDate", root)?.value || '',
        insuranceType: $("#InsuranceType", root)?.value || '',
        companyId: $("#CompanyID", root)?.value || '',
        maturityDate: $("#MaturityDate", root)?.value || '',
        policyAmount: $("#PolicyAmount", root)?.value || '',
        premiumType: $("#PremiumType", root)?.value || '',
        premiumFrequency: $("#PremiumFrequency", root)?.value || '',
        premiumAmount: $("#PremiumAmount", root)?.value || '',
        lastPremiumPaidDate: $("#LastPremiumPaidDate", root)?.value || '',
        nextPremiumDate: $("#NextPremiumDate", root)?.value || '',
        nominees: [
          {
            name: root.querySelector('[name="Nominee1Name"]')?.value || '',
            relation: root.querySelector('[name="Nominee1Relation"]')?.value || '',
            share: root.querySelector('[name="Nominee1Share"]')?.value || ''
          },
          {
            name: root.querySelector('[name="Nominee2Name"]')?.value || '',
            relation: root.querySelector('[name="Nominee2Relation"]')?.value || '',
            share: root.querySelector('[name="Nominee2Share"]')?.value || ''
          },
          {
            name: root.querySelector('[name="Nominee3Name"]')?.value || '',
            relation: root.querySelector('[name="Nominee3Relation"]')?.value || '',
            share: root.querySelector('[name="Nominee3Share"]')?.value || ''
          }
        ],
        remarks: $("#InsuranceRemarks", root)?.value || ''
      };

      console.log('Loan Insurance Save (prototype)', payload);
      state.hasRecord = true;
      setMode('view');
      alert('Saved (prototype).');
    });

    actionBtns.cancel?.addEventListener('click', () => {
      if (!confirm('Cancel changes?')) return;
      setMode('view');
    });

    actionBtns.back?.addEventListener('click', () => requestClose());

    actionBtns.prev?.addEventListener('click', () => alert('Previous record (prototype).'));
    actionBtns.next?.addEventListener('click', () => alert('Next record (prototype).'));

    lookupBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.getAttribute('data-lookup');
        alert(`Lookup: ${kind} (prototype).`);
      });
    });

    // Seed BTS and default readonly state.
    const setIfEmpty = (id, value) => {
      const el = $(id, root);
      if (el && !el.value) el.value = value;
    };

    setIfEmpty('#LoanAmount', '');
    setIfEmpty('#TotalPolicyAmount', '');
    setIfEmpty('#CreatedBy', '');
    setIfEmpty('#ModifiedBy', '');
    setIfEmpty('#SupervisedBy', '');
    setIfEmpty('#CreatedOn', '');
    setIfEmpty('#ModifiedOn', '');
    setIfEmpty('#SupervisedOn', '');

    setMode('view');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
