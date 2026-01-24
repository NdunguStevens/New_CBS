(function initSpmRiskAcceptanceLevelRouting() {
      document.querySelectorAll('[data-spmral-route]').forEach((btn) => {
        btn.addEventListener('click', (event) => {
          event.preventDefault();
          const route = btn.dataset.spmralRoute;
          if (route) {
            window.location.href = route;
          }
        });
      });

      document.querySelectorAll('[data-spmral-toggle]').forEach((btn) => {
        btn.addEventListener('click', (event) => {
          event.preventDefault();
          const toggleKey = btn.dataset.spmralToggle;
          if (!toggleKey) return;
          const target = document.querySelector(`[data-spmral-subnav="${toggleKey}"]`);
          if (!target) return;

          const willOpen = target.hidden;
          target.hidden = !willOpen;
          btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
          btn.classList.toggle('is-open', willOpen);
        });
      });
    })();
