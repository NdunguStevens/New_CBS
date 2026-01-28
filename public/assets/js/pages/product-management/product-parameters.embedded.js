// Product Parameters Form JavaScript
(function () {
  const editBtn = document.getElementById('editBtn');
  const saveBtn = document.getElementById('saveBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const backBtn = document.getElementById('backBtn');
  const selectAllCheckbox = document.getElementById('selectAll');
  const parameterCheckboxes = document.querySelectorAll('.parameter-checkbox');

  // Edit/Save/Cancel Mode Toggle
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      editBtn.classList.add('hidden');
      saveBtn.classList.remove('hidden');
      cancelBtn.classList.remove('hidden');
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      editBtn.classList.remove('hidden');
      saveBtn.classList.add('hidden');
      cancelBtn.classList.add('hidden');
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      editBtn.classList.remove('hidden');
      saveBtn.classList.add('hidden');
      cancelBtn.classList.add('hidden');
      // Here you would typically save the form data
      // For now, just close the form
      if (window.parent && window.parent.closeChildForm) {
        window.parent.closeChildForm();
      }
    });
  }

  // Back Navigation - Close the child form overlay
  if (backBtn) {
    backBtn.addEventListener('click', function() {
      try {
        if (window.parent && window.parent.closeChildForm) {
          window.parent.closeChildForm();
        } else {
          // Fallback: send message to parent
          window.parent.postMessage('close', '*');
        }
      } catch (err) {
        console.error('Error closing form:', err);
      }
    });
  }

  // Handle select all checkbox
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

  // Initialize
  document.addEventListener('DOMContentLoaded', function() {
    // Form is read-only by default
  });
})();;
              }
            }
          });
