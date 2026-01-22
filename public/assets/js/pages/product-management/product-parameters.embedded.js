document.addEventListener('DOMContentLoaded', function() {
      const navigateToParent = function() {
        try {
          // Close the child modal and restore parent
          if (window.parent && window.parent.closeModalWindow) {
            const currentModal = window.parent.document.getElementById('productParametersModal');
            if (currentModal) {
              window.parent.closeModalWindow(currentModal);
              // After modal closes, show the parent modal that was stored
              setTimeout(function() {
                if (window.parent.currentOpenModal) {
                  const parentModal = window.parent.document.getElementById(window.parent.currentOpenModal);
                  if (parentModal) {
                    const instance = window.parent.bootstrap.Modal.getOrCreateInstance(parentModal);
                    instance.show();
                  }
                }
              }, 100);
            }
          }
        } catch (err) {
          console.error('Error navigating to parent:', err);
        }
      };

      // Handle Back button
      const backBtn = document.getElementById('backBtn');
      if (backBtn) {
        backBtn.addEventListener('click', navigateToParent);
      }

      // Handle Close button
      const closeBtn = document.getElementById('closeBtn');
      if (closeBtn) {
        closeBtn.addEventListener('click', navigateToParent);
      }

      // Handle Go Back link
      const goBackLink = document.getElementById('goBackLink');
      if (goBackLink) {
        goBackLink.addEventListener('click', function(e) {
          e.preventDefault();
          navigateToParent();
        });
      }

      // Handle select all checkbox
      const selectAllCheckbox = document.getElementById('selectAll');
      const parameterCheckboxes = document.querySelectorAll('.parameter-checkbox');

      if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
          parameterCheckboxes.forEach(checkbox => {
            checkbox.checked = this.checked;
          });
        });
      }

      // Handle individual checkboxes to update select all
      parameterCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
          if (!this.checked) {
            selectAllCheckbox.checked = false;
          } else if (Array.from(parameterCheckboxes).every(cb => cb.checked)) {
            selectAllCheckbox.checked = true;
          }
        });
      });
      // Inline Mode Enhancements
      if (window.location.search.includes('inline=true')) {
        // Hide the redundant sidebar
        const sidebar = document.querySelector('.product-parameters-sidebar');
        if (sidebar) sidebar.style.display = 'none';

        // Adjust container to fit iframe better
        const container = document.querySelector('.product-parameters-container');
        if (container) {
          container.style.height = '100%';
          container.style.width = '100%';
        }

        // Override back button behavior for inline
        if (backBtn) {
          backBtn.onclick = function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (window.parent && window.parent.closeModalWindow) {
              window.parent.closeModalWindow();
            }
          };
        }

        // Override close button behavior for inline
              if (closeBtn) {
                closeBtn.onclick = function (e) {
                  e.preventDefault();
                  e.stopPropagation();
                  if (window.parent && window.parent.closeModalWindow) {
                    window.parent.closeModalWindow();
                  }
                };
              }
            }
          });
