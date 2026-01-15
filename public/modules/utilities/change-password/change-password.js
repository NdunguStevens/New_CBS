// Change Password Module - System Utilities

document.addEventListener('DOMContentLoaded', function() {
  initializeChangePassword();
  initializeSidebar();
});

function initializeChangePassword() {
  const form = document.getElementById('changePasswordForm');
  const saveBtn = document.querySelector('[data-action="save-password"]');
  const cancelBtn = document.querySelector('[data-action="cancel-password"]');
  const oldPasswordInput = document.getElementById('oldPassword');
  const newPasswordInput = document.getElementById('newPassword');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const statusMessage = document.getElementById('statusMessage');

  // Get current user from session or local storage
  const currentUser = localStorage.getItem('currentUser') || 'CSADM';
  document.getElementById('userName').value = currentUser;

  // Save Button Click Handler
  saveBtn.addEventListener('click', function(e) {
    e.preventDefault();
    handlePasswordChange();
  });

  // Cancel Button Click Handler
  cancelBtn.addEventListener('click', function(e) {
    e.preventDefault();
    handleCancel();
  });

  // Real-time password validation
  confirmPasswordInput.addEventListener('input', function() {
    validatePasswordMatch();
  });

  newPasswordInput.addEventListener('input', function() {
    validatePasswordMatch();
  });

  function validatePasswordMatch() {
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    hideMessages();

    if (confirmPassword.length > 0) {
      if (newPassword !== confirmPassword) {
        showError('Passwords do not match');
        return false;
      }
    }
    return true;
  }

  function validateForm() {
    const oldPassword = oldPasswordInput.value.trim();
    const newPassword = newPasswordInput.value.trim();
    const confirmPassword = confirmPasswordInput.value.trim();

    hideMessages();

    if (!oldPassword) {
      showError('Please enter your old password');
      oldPasswordInput.focus();
      return false;
    }

    if (!newPassword) {
      showError('Please enter a new password');
      newPasswordInput.focus();
      return false;
    }

    if (newPassword.length < 6) {
      showError('New password must be at least 6 characters long');
      newPasswordInput.focus();
      return false;
    }

    if (!confirmPassword) {
      showError('Please confirm your new password');
      confirmPasswordInput.focus();
      return false;
    }

    if (newPassword !== confirmPassword) {
      showError('Passwords do not match');
      confirmPasswordInput.focus();
      return false;
    }

    if (oldPassword === newPassword) {
      showError('New password must be different from old password');
      newPasswordInput.focus();
      return false;
    }

    return true;
  }

  function handlePasswordChange() {
    if (!validateForm()) {
      return;
    }

    const oldPassword = oldPasswordInput.value;
    const newPassword = newPasswordInput.value;

    // Show loading state
    saveBtn.disabled = true;
    const originalContent = saveBtn.innerHTML;
    saveBtn.innerHTML = '<i class="bi bi-hourglass-split" aria-hidden="true"></i><span>Saving...</span>';

    // Simulate API call
    setTimeout(function() {
      try {
        // Simulate password change logic
        const success = true; // Replace with actual API call result

        if (success) {
          showSuccess('Password changed successfully!');

          // Clear form after success
          setTimeout(function() {
            clearForm();
          }, 1500);
        } else {
          showError('Failed to change password. Please check your old password.');
        }
      } catch (error) {
        showError('An error occurred. Please try again.');
      } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = originalContent;
      }
    }, 1000);
  }

  function handleCancel() {
    // Clear all form fields
    clearForm();
    showInfo('Form cleared');
  }

  function clearForm() {
    form.reset();
    oldPasswordInput.value = '';
    newPasswordInput.value = '';
    confirmPasswordInput.value = '';
    hideMessages();
  }

  function showError(message) {
    statusMessage.className = 'status error';
    statusMessage.querySelector('.status-text').textContent = message;
    statusMessage.querySelector('.bi').className = 'bi bi-exclamation-circle-fill';
    statusMessage.classList.remove('hidden');
  }

  function showSuccess(message) {
    statusMessage.className = 'status success';
    statusMessage.querySelector('.status-text').textContent = message;
    statusMessage.querySelector('.bi').className = 'bi bi-check-circle-fill';
    statusMessage.classList.remove('hidden');
  }

  function showInfo(message) {
    statusMessage.className = 'status info';
    statusMessage.querySelector('.status-text').textContent = message;
    statusMessage.querySelector('.bi').className = 'bi bi-info-circle';
    statusMessage.classList.remove('hidden');
  }

  function hideMessages() {
    statusMessage.classList.add('hidden');
  }

  // Handle message close button
  statusMessage.querySelector('.status-close').addEventListener('click', function() {
    hideMessages();
  });

  // Handle Enter key press
  form.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handlePasswordChange();
    }
  });
}

function initializeSidebar() {
  const navToggle = document.querySelector('.nav-toggle');
  const navItems = document.querySelector('.nav-items');
  const navChevron = document.querySelector('.nav-chevron');

  if (navToggle) {
    navToggle.addEventListener('click', function() {
      navItems.classList.toggle('collapsed');
      navToggle.classList.toggle('collapsed');
    });
  }

  // Handle nav item clicks
  const navItemButtons = document.querySelectorAll('.nav-item');
  navItemButtons.forEach(button => {
    button.addEventListener('click', function() {
      // Remove active class from all items
      navItemButtons.forEach(item => item.classList.remove('active'));
      // Add active class to clicked item
      this.classList.add('active');

      // Show/hide form sections
      const section = this.getAttribute('data-section');
      const formSections = document.querySelectorAll('.form-section');
      formSections.forEach(formSection => {
        if (formSection.getAttribute('data-section') === section) {
          formSection.classList.remove('hidden');
        } else {
          formSection.classList.add('hidden');
        }
      });
    });
  });
}

