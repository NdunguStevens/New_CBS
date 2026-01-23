(function () {
      const close = () => window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');

      document.querySelectorAll('[data-dataentry-close]').forEach((btn) => {
        btn.addEventListener('click', () => close());
      });

      document.querySelectorAll('[data-mcn-de-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const type = btn.getAttribute('data-mcn-de-action');
          if (type === 'view') {
            window.alert('View is a UI stub in this prototype.');
            return;
          }
          if (type === 'add') {
            window.alert('Add is a UI stub in this prototype.');
            return;
          }
          window.alert(type + ' is disabled in this prototype.');
        });
      });

      const lookupBtn = document.querySelector('[data-mcn-lookup="subGroupId"]');
      lookupBtn?.addEventListener('click', () => {
        window.alert('Sub Group ID lookup is a UI stub in this prototype.');
      });
    })();
