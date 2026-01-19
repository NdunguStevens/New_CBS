(function () {
  'use strict';

  const openParentModal = (modalId, fallbackUrl) => {
    if (!modalId) return false;

    try {
      const parent = window.parent;
      const parentBootstrap = parent?.bootstrap;
      const modalEl = parent?.document?.getElementById(modalId);
      if (parentBootstrap?.Modal && modalEl) {
        parentBootstrap.Modal.getOrCreateInstance(modalEl, {
          backdrop: false,
          focus: false,
          keyboard: true
        }).show();
        return true;
      }
    } catch {
      // Ignore cross-frame errors.
    }

    if (fallbackUrl) {
      window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
      return true;
    }

    return false;
  };

  // Capture-phase delegation so clicks aren't swallowed by other handlers.
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      const modalOpener = target?.closest?.('[data-open-parent-modal]');
      if (!modalOpener) return;

      event.preventDefault();
      event.stopPropagation();

      const modalId = modalOpener.getAttribute('data-open-parent-modal');
      const fallbackUrl = modalId === 'lgDocumentsModal'
        ? 'lg-documents.html'
        : modalId === 'lgGuarantorsModal'
          ? 'lg-guarantors.html'
          : modalId === 'lgNotesModal'
            ? 'lg-notes.html'
            : undefined;
      openParentModal(modalId, fallbackUrl);
    },
    true
  );
})();
