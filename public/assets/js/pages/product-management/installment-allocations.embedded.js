// Edit/Save Mode Toggle
    const editBtn = document.getElementById('editBtn');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    let isEditMode = false;

    editBtn.addEventListener('click', function() {
      isEditMode = true;
      editBtn.style.display = 'none';
      saveBtn.style.display = 'inline-block';
      cancelBtn.style.display = 'inline-block';
      // Enable form controls
      document.querySelectorAll('.cm-form-control, .cm-form-check-input, .cm-btn--icon').forEach(el => {
        el.disabled = false;
      });
    });

    cancelBtn.addEventListener('click', function() {
      isEditMode = false;
      editBtn.style.display = 'inline-block';
      saveBtn.style.display = 'none';
      cancelBtn.style.display = 'none';
      // Disable form controls
      document.querySelectorAll('.cm-form-control, .cm-form-check-input, .cm-btn--icon').forEach(el => {
        el.disabled = true;
      });
    });

    saveBtn.addEventListener('click', function() {
      isEditMode = false;
      editBtn.style.display = 'inline-block';
      saveBtn.style.display = 'none';
      cancelBtn.style.display = 'none';
      // Disable form controls
      document.querySelectorAll('.cm-form-control, .cm-form-check-input, .cm-btn--icon').forEach(el => {
        el.disabled = true;
      });
      alert('Changes saved successfully.');
    });

    // Back Navigation with Parent Modal Restoration
    const backBtn = document.getElementById('backBtn');
    const navigateToParent = function() {
      try {
        if (window.parent && window.parent.closeModalWindow) {
          const currentModal = window.parent.document.getElementById('installmentAllocationsModal');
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

    backBtn.addEventListener('click', navigateToParent);

    // Initialize - Disable form controls by default
    document.addEventListener('DOMContentLoaded', function() {
      document.querySelectorAll('.cm-form-control, .cm-form-check-input, .cm-btn--icon').forEach(el => {
        el.disabled = true;
      });
    });
