(function () {
  'use strict';

  const scrollToTarget = (target) => {
    if (!target) return;
    const el = document.querySelector(target);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  document.addEventListener('click', (event) => {
    const navButton = event.target.closest('[data-scroll-target]');
    if (navButton) {
      event.preventDefault();
      scrollToTarget(navButton.getAttribute('data-scroll-target'));
      return;
    }

    const actionButton = event.target.closest('[data-lg-maintenance-action]');
    if (!actionButton) return;

    const action = actionButton.getAttribute('data-lg-maintenance-action');
    const toast = document.getElementById('formToast');
    if (!toast) return;

    toast.classList.remove('d-none', 'alert-success', 'alert-danger');
    toast.classList.add('alert-success');
    toast.textContent = `Action '${action}' is a prototype (no backend).`;

    window.setTimeout(() => {
      toast.classList.add('d-none');
    }, 2000);
  });
})();
