(function () {
      const controls = document.querySelectorAll('[data-window-action]');

      function closeParentModal() {
        try {
          if (window.parent && window.parent !== window) {
            const modalEl = window.parent.document.querySelector('.modal.show');
            if (modalEl && window.parent.bootstrap && window.parent.bootstrap.Modal) {
              const instance = window.parent.bootstrap.Modal.getInstance(modalEl) || new window.parent.bootstrap.Modal(modalEl);
              instance.hide();
              return;
            }
          }
        } catch (e) {
          // noop
        }

        try {
          window.close();
        } catch (e) {
          // noop
        }
      }

      function minimize() {
        document.body.classList.add('cm-window-minimized');
      }

      function restore() {
        document.body.classList.remove('cm-window-minimized');
      }

      controls.forEach((btn) => {
        btn.addEventListener('click', () => {
          const action = btn.getAttribute('data-window-action');
          if (action === 'close') closeParentModal();
          if (action === 'minimize') minimize();
          if (action === 'restore') restore();
        });
      });

      const backBtn = document.querySelector('[data-back]');
      backBtn?.addEventListener('click', () => {
        try {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'close-rule-details' }, '*');
            return;
          }
        } catch (e) {
          // noop
        }

        closeParentModal();
      });

      function positionOrderControls() {
        const gridPanel = document.getElementById('ruleDetailsGridPanel');
        const orderSlot = document.getElementById('orderSlot');
        const orderControls = document.getElementById('orderControls');
        if (!gridPanel || !orderSlot || !orderControls) return;

        const panelRect = gridPanel.getBoundingClientRect();
        const slotRect = orderSlot.getBoundingClientRect();

        const targetCenterY = panelRect.top + panelRect.height / 2;
        const orderHeight = orderControls.getBoundingClientRect().height || orderControls.offsetHeight || 0;

        const marginTop = targetCenterY - slotRect.top - orderHeight / 2;
        orderControls.style.marginTop = `${Math.max(0, Math.round(marginTop))}px`;
      }

      positionOrderControls();
      window.addEventListener('resize', positionOrderControls);
    })();
