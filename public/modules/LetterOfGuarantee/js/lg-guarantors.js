(function () {
  'use strict';

  const closeParentModalIfPossible = () => {
    try {
      const parent = window.parent;
      const parentBootstrap = parent?.bootstrap;
      const modalEl = parent?.document?.getElementById('lgGuarantorsModal');
      if (parentBootstrap?.Modal && modalEl) {
        parentBootstrap.Modal.getOrCreateInstance(modalEl).hide();
        return true;
      }
    } catch {
      // Ignore cross-frame errors.
    }
    return false;
  };

  const setToast = (message, type = 'success') => {
    const toast = document.getElementById('formToast');
    if (!toast) return;
    toast.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning', 'alert-info');
    toast.classList.add(`alert-${type}`);
    toast.textContent = message;
  };

  const hideToast = () => {
    const toast = document.getElementById('formToast');
    if (!toast) return;
    toast.classList.add('d-none');
    toast.textContent = '';
  };

  const setMode = (form, mode) => {
    const normalized = (mode || 'view').toLowerCase();
    form.dataset.mode = normalized;

    const isEditable = normalized === 'add' || normalized === 'edit';
    form.querySelectorAll('[data-editable="true"]').forEach((el) => {
      el.disabled = !isEditable;
    });

    const saveBtn = form.querySelector('[data-lg-guarantors-action="save"]');
    const cancelBtn = form.querySelector('[data-lg-guarantors-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = !isEditable;

    form.querySelectorAll('[data-lg-guarantors-mode]').forEach((btn) => {
      const btnMode = (btn.getAttribute('data-lg-guarantors-mode') || '').toLowerCase();
      btn.classList.toggle('is-active', btnMode === normalized);
      btn.setAttribute('aria-pressed', btnMode === normalized ? 'true' : 'false');
    });
  };

  const init = () => {
    const form = document.getElementById('lg-guarantors-form');
    if (!form) return;

    setMode(form, 'view');

    form.addEventListener('click', (event) => {
      const modeBtn = event.target.closest('[data-lg-guarantors-mode]');
      if (modeBtn) {
        hideToast();
        setMode(form, modeBtn.getAttribute('data-lg-guarantors-mode'));
        return;
      }

      const actionBtn = event.target.closest('[data-lg-guarantors-action]');
      if (!actionBtn) return;

      const action = (actionBtn.getAttribute('data-lg-guarantors-action') || '').toLowerCase();
      hideToast();

      if (action === 'back') {
        if (!closeParentModalIfPossible()) {
          window.close();
        }
        return;
      }

      if (action === 'cancel') {
        form.reset();
        setMode(form, 'view');
        setToast('Changes discarded.', 'warning');
        return;
      }

      if (action === 'save') {
        setMode(form, 'view');
        setToast('Saved.', 'success');
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
