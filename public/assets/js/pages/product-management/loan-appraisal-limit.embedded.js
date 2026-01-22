// View/Edit/Save Mode Toggle
    const viewBtn = document.getElementById('viewBtn');
    const editBtn = document.getElementById('editBtn');
    const saveRightBtn = document.getElementById('saveRightBtn');
    const cancelRightBtn = document.getElementById('cancelRightBtn');
    let isEditMode = false;

    editBtn.addEventListener('click', function() {
      isEditMode = true;
      editBtn.disabled = true;
      editBtn.style.opacity = '0.6';
      editBtn.style.cursor = 'not-allowed';
      viewBtn.disabled = true;
      viewBtn.style.opacity = '0.6';
      viewBtn.style.cursor = 'not-allowed';
      saveRightBtn.disabled = false;
      saveRightBtn.style.color = '#000';
      saveRightBtn.style.opacity = '1';
      saveRightBtn.style.cursor = 'pointer';
      cancelRightBtn.disabled = false;
      cancelRightBtn.style.color = '#000';
      cancelRightBtn.style.opacity = '1';
      cancelRightBtn.style.cursor = 'pointer';
      // Enable form controls
      document.querySelectorAll('input[type="text"], select').forEach(el => {
        el.disabled = false;
      });
    });

    cancelRightBtn.addEventListener('click', function() {
      isEditMode = false;
      editBtn.disabled = false;
      editBtn.style.opacity = '1';
      editBtn.style.cursor = 'pointer';
      viewBtn.disabled = false;
      viewBtn.style.opacity = '1';
      viewBtn.style.cursor = 'pointer';
      saveRightBtn.disabled = true;
      saveRightBtn.style.color = '#999';
      saveRightBtn.style.opacity = '0.6';
      saveRightBtn.style.cursor = 'not-allowed';
      cancelRightBtn.disabled = true;
      cancelRightBtn.style.color = '#999';
      cancelRightBtn.style.opacity = '0.6';
      cancelRightBtn.style.cursor = 'not-allowed';
      // Disable form controls
      document.querySelectorAll('input[type="text"], select').forEach(el => {
        el.disabled = true;
      });
    });

    saveRightBtn.addEventListener('click', function() {
      if (!saveRightBtn.disabled) {
        isEditMode = false;
        editBtn.disabled = false;
        editBtn.style.opacity = '1';
        editBtn.style.cursor = 'pointer';
        viewBtn.disabled = false;
        viewBtn.style.opacity = '1';
        viewBtn.style.cursor = 'pointer';
        saveRightBtn.disabled = true;
        saveRightBtn.style.color = '#999';
        saveRightBtn.style.opacity = '0.6';
        saveRightBtn.style.cursor = 'not-allowed';
        cancelRightBtn.disabled = true;
        cancelRightBtn.style.color = '#999';
        cancelRightBtn.style.opacity = '0.6';
        cancelRightBtn.style.cursor = 'not-allowed';
        // Disable form controls
        document.querySelectorAll('input[type="text"], select').forEach(el => {
          el.disabled = true;
        });
        alert('Changes saved successfully.');
      }
    });

    // Back Navigation with Parent Modal Restoration
    const navigateToParent = function() {
      try {
        if (window.parent && window.parent.closeModalWindow) {
          const currentModal = window.parent.document.getElementById('loanAppraisalLimitModal');
          if (currentModal) {
            window.parent.closeModalWindow(currentModal);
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

    // Make close buttons navigate to parent
    document.addEventListener('DOMContentLoaded', function() {
      // Check if this is opened in a modal (parent window exists)
      if (window.parent !== window) {
        // Disable form controls by default
        document.querySelectorAll('input[type="text"], select').forEach(el => {
          el.disabled = true;
        });
        
        // Override window close function to navigate to parent
        window.closeModalWindow = navigateToParent;
      }
    });
