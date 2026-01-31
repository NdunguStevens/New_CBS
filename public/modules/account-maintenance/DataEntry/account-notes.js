(function () {
  var state = {
    notes: '',
    editing: false
  };

  function getCtx() {
    var ps = (window.parent && window.parent.AccountMaintenanceState) || {};
    return {
      AccountID: ps.AccountID || '',
      OurBranchID: ps.OurBranchID || '',
      OperatorID: ps.OperatorID || 'web_portal'
    };
  }

  function showMessage(text, type) {
    if (window.DataEntryBase && DataEntryBase.showMessage) {
      DataEntryBase.showMessage(text, type || 'info', 2500);
      return;
    }
    var bar = document.querySelector('.de-message-bar');
    if (!bar) return;
    var span = bar.querySelector('span');
    if (span) span.textContent = text;
    bar.classList.add('show');
    setTimeout(function () { bar.classList.remove('show'); }, 2500);
  }

  function setStatus(text) {
    if (window.DataEntryBase && DataEntryBase.setStatus) {
      DataEntryBase.setStatus(text);
    }
  }

  function showLoader(show) {
    var overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.hidden = !show;
  }

  function setEditing(on) {
    state.editing = on;
    var notes = document.getElementById('notes');
    if (notes) {
      notes.disabled = !on;
      if (on) notes.focus();
    }

    var btnView = document.querySelector('[data-action="view"]');
    var btnEdit = document.querySelector('[data-action="edit"]');
    var btnSave = document.querySelector('[data-action="save"]');
    var btnCancel = document.querySelector('[data-action="cancel"]');

    if (btnView) btnView.disabled = false;
    if (btnEdit) btnEdit.disabled = on; // disable edit while editing
    if (btnSave) btnSave.disabled = !on;
    if (btnCancel) btnCancel.disabled = !on;
  }

  function fillAudit(resp) {
    var map = {
      MakerID: resp.MakerID,
      MakerDT: resp.MakerDT,
      CheckerID: resp.CheckerID,
      CheckerDT: resp.CheckerDT,
      ModifierID: resp.ModifierID,
      ModifierDT: resp.ModifierDT
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el && map[id] !== undefined) el.textContent = map[id] || '-';
    });
  }

  function extractNotes(resp) {
    if (!resp) return '';
    if (resp.Notes) return resp.Notes;
    if (resp.note) return resp.note;
    if (resp.Data && resp.Data.Notes) return resp.Data.Notes;
    if (Array.isArray(resp.Data) && resp.Data.length) {
      var first = resp.Data[0];
      if (first.Notes) return first.Notes;
      if (first.note) return first.note;
    }
    return '';
  }

  async function loadNotes() {
    var ctx = getCtx();
    if (!ctx.AccountID || !ctx.OurBranchID) {
      showMessage('Load an account first.', 'warning');
      return;
    }

    showLoader(true);
    setStatus('Loading notes...');
    try {
      var resp = await AccountService.getAccountNotes({
        OurBranchID: ctx.OurBranchID,
        ourbranchID: ctx.OurBranchID,
        ModuleID: 'ACCOUNT',
        SearchID: ctx.AccountID
      });

      var notesVal = extractNotes(resp);
      state.notes = notesVal || '';
      var notes = document.getElementById('notes');
      if (notes) notes.value = state.notes;
      fillAudit(resp || {});
      setEditing(false);
      showMessage('Notes loaded.', 'success');
    } catch (err) {
      console.error('[AccountNotes] load failed', err);
      showMessage('Unable to load notes.', 'error');
    } finally {
      showLoader(false);
      setStatus('Ready');
    }
  }

  async function saveNotes() {
    var ctx = getCtx();
    if (!ctx.AccountID || !ctx.OurBranchID) {
      showMessage('Load an account first.', 'warning');
      return;
    }

    var notesEl = document.getElementById('notes');
    var notesVal = (notesEl && notesEl.value) || '';

    showLoader(true);
    setStatus('Saving notes...');
    try {
      await AccountService.updateAccountNotes({
        OurBranchID: ctx.OurBranchID,
        ModuleID: 'ACCOUNT',
        Searchkey: ctx.AccountID,
        Notes: notesVal,
        CreatedBy: ctx.OperatorID,
        ModifiedBy: ctx.OperatorID,
        SupervisedBy: ctx.OperatorID,
        UpdateCount: 0
      });

      state.notes = notesVal;
      setEditing(false);
      showMessage('Notes saved.', 'success');
    } catch (err) {
      console.error('[AccountNotes] save failed', err);
      showMessage('Save failed.', 'error');
    } finally {
      showLoader(false);
      setStatus('Ready');
    }
  }

  function wireActions() {
    var btnView = document.querySelector('[data-action="view"]');
    var btnEdit = document.querySelector('[data-action="edit"]');
    var btnSave = document.querySelector('[data-action="save"]');
    var btnCancel = document.querySelector('[data-action="cancel"]');
    var btnClose = document.querySelector('[data-action="close"]');

    if (btnView) btnView.addEventListener('click', loadNotes);
    if (btnEdit) btnEdit.addEventListener('click', function () { setEditing(true); });
    if (btnSave) btnSave.addEventListener('click', saveNotes);
    if (btnCancel) btnCancel.addEventListener('click', function () {
      var notes = document.getElementById('notes');
      if (notes) notes.value = state.notes;
      setEditing(false);
    });
    if (btnClose) btnClose.addEventListener('click', function () {
      if (window.DataEntryBase && DataEntryBase.closeChildForm) {
        DataEntryBase.closeChildForm();
      } else {
        window.parent?.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
      }
    });
  }

  function wireTitleBar() {
    document.querySelectorAll('.de-title-btn[data-action]').forEach(function (btn) {
      var action = btn.getAttribute('data-action');
      if (action === 'refresh') btn.addEventListener('click', loadNotes);
      if (action === 'close') btn.addEventListener('click', function () {
        if (window.DataEntryBase && DataEntryBase.closeChildForm) {
          DataEntryBase.closeChildForm();
        } else {
          window.parent?.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setEditing(false);
    wireTitleBar();
    wireActions();
    loadNotes();
  });
})();
