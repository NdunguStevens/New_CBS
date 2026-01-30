document.addEventListener('DOMContentLoaded', function() {
  const navigateToParent = function() {
    try {
      // Send close message to parent
      window.parent.postMessage('close', '*');
      
      // Fallback to direct parent methods
      if (window.parent && window.parent.closeChildForm) {
        window.parent.closeChildForm();
      } else if (window.parent && window.parent.closeModalWindow) {
        window.parent.closeModalWindow();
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
});

