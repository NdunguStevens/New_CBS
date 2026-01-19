(() => {
  const root = document;

  const navButtons = Array.from(root.querySelectorAll('[data-nav-target]'));
  const screens = Array.from(root.querySelectorAll('[data-screen]'));
  const actionGroups = Array.from(root.querySelectorAll('[data-actions-screen]'));

  const setActiveNav = (target) => {
    navButtons.forEach((btn) => {
      const isActive = btn.getAttribute('data-nav-target') === target;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-current', isActive ? 'page' : 'false');
    });
  };

  const setVisibleScreen = (target) => {
    screens.forEach((el) => {
      const isTarget = el.getAttribute('data-screen') === target;
      el.classList.toggle('is-hidden', !isTarget);
    });

    actionGroups.forEach((group) => {
      const isTarget = group.getAttribute('data-actions-screen') === target;
      group.classList.toggle('is-hidden', !isTarget);
    });
  };

  const showScreen = (target) => {
    setActiveNav(target);
    setVisibleScreen(target);
  };

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-nav-target');
      if (!target) return;

      if (target === 'denomination') {
        window.location.href = 'DenominationMaintenance.html';
        return;
      }
      showScreen(target);
    });
  });

  root.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.getAttribute('data-action');
    if (action === 'print') {
      window.print();
      return;
    }

    if (action === 'back') {
      showScreen('view');
    }
  });

  // Default
  showScreen('view');
})();
