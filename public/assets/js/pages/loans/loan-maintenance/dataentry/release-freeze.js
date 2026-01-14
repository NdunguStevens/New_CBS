(function (global) {
  const root = document.querySelector('[data-lrf-root]');
  if (!root) return;

  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => Array.from(root.querySelectorAll(sel));

  const actionBtns = {
    view: $('[data-action="view"]'),
    edit: $('[data-action="edit"]'),
    save: $('[data-action="save"]'),
    cancel: $('[data-action="cancel"]'),
    back: $('[data-action="back"]'),
  };

  const editable = [
    $('#ReleaseReason'),
  ].filter(Boolean);

  let mode = 'view';

  function requestClose() {
    global.parent?.postMessage({ type: 'lm-subwindow-close' }, '*');
  }

  function setEditable(enabled) {
    editable.forEach((el) => {
      el.disabled = !enabled;
    });
  }

  function setMode(next) {
    mode = next;
    const isView = mode === 'view';

    setEditable(!isView);

    actionBtns.view?.classList.toggle('lrf-action-btn--primary', isView);

    if (actionBtns.edit) actionBtns.edit.disabled = !isView;
    if (actionBtns.save) actionBtns.save.disabled = isView;
    if (actionBtns.cancel) actionBtns.cancel.disabled = isView;

    if (!isView) {
      $('#ReleaseReason')?.focus();
    }
  }

  actionBtns.view?.addEventListener('click', () => setMode('view'));

  actionBtns.edit?.addEventListener('click', () => setMode('edit'));

  actionBtns.save?.addEventListener('click', () => {
    const payload = {
      releaseReason: $('#ReleaseReason')?.value || '',
    };
    console.log('[Release Freeze] Save', payload);
    alert('Saved (prototype).');
    setMode('view');
  });

  actionBtns.cancel?.addEventListener('click', () => {
    if (!confirm('Cancel changes?')) return;
    setMode('view');
  });

  actionBtns.back?.addEventListener('click', requestClose);

  // Seed BTS fields (readonly) with blanks.
  const setIfEmpty = (id, value) => {
    const el = $(id);
    if (el && !el.value) el.value = value;
  };

  setIfEmpty('#Reason', '');
  setIfEmpty('#AccountID', '');
  setIfEmpty('#FreezeDate', '');
  setIfEmpty('#FreezeCategory', '');
  setIfEmpty('#ReferenceID', '');
  setIfEmpty('#EffectiveDate', '');
  setIfEmpty('#FreezeValue', '');

  setIfEmpty('#CreatedBy', '');
  setIfEmpty('#CreatedOn', '');
  setIfEmpty('#ModifiedBy', '');
  setIfEmpty('#ModifiedOn', '');
  setIfEmpty('#SupervisedBy', '');
  setIfEmpty('#SupervisedOn', '');

  setMode('view');
})(window);
