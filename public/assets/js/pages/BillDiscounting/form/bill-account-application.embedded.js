document.addEventListener('DOMContentLoaded', () => {
      // Sidebar Toggles
      document.querySelectorAll('.nav-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
          const section = btn.closest('.nav-section');
          const items = section.querySelector('.nav-items');
          const icon = btn.querySelector('.nav-chevron');

          items.classList.toggle('collapsed');
          if (icon) {
            icon.style.transform = items.classList.contains('collapsed') ? 'rotate(-90deg)' : 'rotate(0deg)';
          }
        });
      });

      // Modal Trigger handling
      const openParentModal = (modalId) => {
        if (window.parent && window.parent.bootstrap && window.parent.document.getElementById(modalId)) {
          const el = window.parent.document.getElementById(modalId);
          const modal = window.parent.bootstrap.Modal.getOrCreateInstance(el);
          modal.show();
        }
      };

      document.querySelectorAll('[data-open-parent-modal]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          openParentModal(btn.dataset.openParentModal);
        });
      });
    });
