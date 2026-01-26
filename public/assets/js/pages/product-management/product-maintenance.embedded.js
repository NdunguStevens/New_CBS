document.addEventListener('DOMContentLoaded', function () {
      // Helper to open inline "modal"
      function openInlineModal(url) {
        const container = document.getElementById('data-entry-container');
        const iframe = document.getElementById('data-entry-iframe');

        if (container && iframe) {
          container.classList.remove('d-none');
          container.style.display = 'block'; // Show the container
          // Append ?inline=true to URL
          const separator = url.includes('?') ? '&' : '?';
          iframe.src = url + separator + 'inline=true';
        }
      }

      // Exposed global for child pages to call
      window.closeModalWindow = function () {
        const container = document.getElementById('data-entry-container');
        const iframe = document.getElementById('data-entry-iframe');

        if (container && iframe) {
          container.classList.add('d-none');
          container.style.display = 'none'; // Hide the container
          iframe.src = ''; // Clear source to stop processing
        }
      };

      // Get all Data Entry nav items
      const navItems = document.querySelectorAll('.cm-legacy-nav__item');

      const subModules = [
        { name: 'Product GL Interface', url: 'product-gl-interface.html', modalId: 'productGLInterfaceModal' },
        { name: 'Product Documents', url: 'product-documents.html', modalId: 'productDocumentsModal' },
        { name: 'Dormant Account', url: 'dormant-account.html', modalId: 'dormantAccountModal' },
        { name: 'Settings', url: 'settings.html', modalId: 'settingsModal' },
        { name: 'User Defined Fields', url: 'user-defined-fields.html', modalId: 'userDefinedFieldsModal' },
        { name: 'Product Charges', url: 'product-charges.html', modalId: 'productChargesModal' },
        { name: 'Product Notification', url: 'product-notification.html', modalId: 'productNotificationModal' }
      ];

      navItems.forEach(btn => {
        const foundModule = subModules.find(m => btn.textContent.includes(m.name));
        if (foundModule) {
          btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('Opening inline:', foundModule.name);
            openInlineModal(foundModule.url);
          });
        }
      });
    });
