(function (global) {
  if (global.__LoanRepaymentReversalLoaded) {
    console.warn("loan-repayment-reversal.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanRepaymentReversalLoaded = true;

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
    const shell = $("[data-lrr-shell]");
    if (!shell) return;

    const editable = $$('[data-editable]');
    const btsReadonly = ['#CurrencyID', '#ProductID', '#SystemDate', '#DayStatus']
      .map((id) => $(id))
      .filter(Boolean);

    const buttons = {
      view: $("[data-action='view']"),
      reverse: $("[data-action='reverse']"),
      cancel: $("[data-action='cancel']"),
      back: $("[data-action='back']")
    };

    const state = {
      hasRecord: false,
      reversed: false
    };

    const setUiState = () => {
      const canReverse = state.hasRecord && !state.reversed;
      if (buttons.reverse) buttons.reverse.disabled = !canReverse;

      // Keep BTS read-only
      btsReadonly.forEach((el) => {
        el.readOnly = true;
        el.disabled = true;
      });
    };

    const seedBts = () => {
      // Prototype: keep empty but ensure consistent state.
      btsReadonly.forEach((el) => {
        if (el && el.value == null) el.value = '';
      });
    };

    const validate = () => {
      const accountId = String($('#AccountID')?.value || '').trim();
      if (!accountId) {
        alert('Provide an Account ID.');
        $('#AccountID')?.focus();
        return false;
      }
      return true;
    };

    buttons.view?.addEventListener('click', () => {
      if (!validate()) return;
      state.hasRecord = true;
      state.reversed = false;
      seedBts();
      setUiState();
    });

    buttons.reverse?.addEventListener('click', () => {
      if (!state.hasRecord) {
        alert('No record loaded to reverse (prototype).');
        return;
      }
      state.reversed = true;
      setUiState();
      alert('Reversed (prototype).');
    });

    buttons.cancel?.addEventListener('click', () => {
      requestClose();
    });

    buttons.back?.addEventListener('click', () => {
      requestClose();
    });

    // Initialize service
    let service;
    if (typeof LoanRepaymentReversalService !== "undefined") {
      service = new LoanRepaymentReversalService();

      // Track dynamic values
      const branchIDField = $('#BranchID');
      const clientIDField = $('#ClientID');
      const accountIDField = $('#AccountID');

      if (branchIDField) {
        service.setDynamicValue("BranchID", branchIDField.value);
        branchIDField.addEventListener('change', () => {
          service.setDynamicValue("BranchID", branchIDField.value);
        });
      }

      if (clientIDField) {
        clientIDField.addEventListener('change', () => {
          service.setDynamicValue("ClientID", clientIDField.value);
        });
      }

      if (accountIDField) {
        accountIDField.addEventListener('change', () => {
          service.setDynamicValue("AccountID", accountIDField.value);
        });
      }

      // Initialize lookup buttons
      service.initializeLookupButtons();
    }

    seedBts();
    setUiState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
