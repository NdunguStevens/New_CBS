document.addEventListener('DOMContentLoaded', function() {
      let currentMode = 'view'; // 'view', 'add', 'edit'
      let currentData = null;

      const navigateToParent = function() {
        try {
          // Try to close via iframe parent communication
          if (window.parent && window.parent !== window) {
            // Send close message to parent
            window.parent.postMessage('close', '*');
            
            // Also try direct methods
            if (window.parent.closeChildForm) {
              window.parent.closeChildForm();
            } else if (window.parent.closeModalWindow) {
              window.parent.closeModalWindow();
            }
          }
        } catch (err) {
          console.error('Error navigating to parent:', err);
        }
      };

      // Get form fields
      const fields = {
        dormantDays: document.getElementById('dormantDays'),
        balanceFrom: document.getElementById('balanceFrom'),
        balanceTo: document.getElementById('balanceTo'),
        allowCredit: document.getElementById('allowCredit'),
        changeProductID: document.getElementById('changeProductID'),
        dormantProductID: document.getElementById('dormantProductID'),
        closeAccount: document.getElementById('closeAccount'),
        creditBalanceGL: document.getElementById('creditBalanceGL'),
        debitBalanceGL: document.getElementById('debitBalanceGL'),
        closeDormantDays: document.getElementById('closeDormantDays')
      };

      // Get action buttons
      const buttons = {
        add: document.querySelector('.btn-action:has(.bi-plus-lg)'),
        edit: document.querySelector('.btn-action:has(.bi-pencil)'),
        delete: document.querySelector('.btn-action:has(.bi-trash)'),
        save: document.querySelector('.btn-action:has(.bi-floppy)'),
        cancel: document.querySelector('.btn-action:has(.bi-x-circle)'),
        back: document.getElementById('backBtn')
      };

      // Enable/disable form fields
      function setFieldsEnabled(enabled) {
        Object.values(fields).forEach(field => {
          if (field) field.disabled = !enabled;
        });
      }

      // Clear form
      function clearForm() {
        Object.values(fields).forEach(field => {
          if (field) {
            if (field.type === 'checkbox') {
              field.checked = false;
            } else {
              field.value = '';
            }
          }
        });
      }

      // Set button states based on mode
      function setButtonStates(mode) {
        if (mode === 'view') {
          if (buttons.add) buttons.add.disabled = false;
          if (buttons.edit) buttons.edit.disabled = false;
          if (buttons.delete) buttons.delete.disabled = false;
          if (buttons.save) buttons.save.disabled = true;
          if (buttons.cancel) buttons.cancel.disabled = true;
          setFieldsEnabled(false);
        } else if (mode === 'add' || mode === 'edit') {
          if (buttons.add) buttons.add.disabled = true;
          if (buttons.edit) buttons.edit.disabled = true;
          if (buttons.delete) buttons.delete.disabled = true;
          if (buttons.save) buttons.save.disabled = false;
          if (buttons.cancel) buttons.cancel.disabled = false;
          setFieldsEnabled(true);
        }
      }

      // Handle Add button
      if (buttons.add) {
        buttons.add.addEventListener('click', function() {
          console.log('Add button clicked');
          currentMode = 'add';
          clearForm();
          setButtonStates('add');
          if (fields.dormantDays) fields.dormantDays.focus();
        });
      }

      // Handle Edit button
      if (buttons.edit) {
        buttons.edit.addEventListener('click', function() {
          console.log('Edit button clicked');
          currentMode = 'edit';
          setButtonStates('edit');
          if (fields.dormantDays) fields.dormantDays.focus();
        });
      }

      // Handle Save button
      if (buttons.save) {
        buttons.save.addEventListener('click', function() {
          console.log('Save button clicked - Mode:', currentMode);
          
          // Validate required fields
          if (!fields.dormantDays || !fields.dormantDays.value) {
            alert('Please enter Dormant Days');
            return;
          }

          // Collect form data
          const formData = {
            DormantDays: fields.dormantDays.value,
            BalanceFrom: fields.balanceFrom?.value || '',
            BalanceTo: fields.balanceTo?.value || '',
            AllowCredit: fields.allowCredit?.checked || false,
            ChangeProductID: fields.changeProductID?.checked || false,
            DormantProductID: fields.dormantProductID?.value || '',
            CloseAccount: fields.closeAccount?.checked || false,
            CreditBalanceGL: fields.creditBalanceGL?.value || '',
            DebitBalanceGL: fields.debitBalanceGL?.value || '',
            CloseDormantDays: fields.closeDormantDays?.value || ''
          };

          console.log('Form data to save:', formData);
          
          // TODO: Add API call to save data
          // For now, just simulate success
          alert('Dormant Account Settings saved successfully!');
          currentMode = 'view';
          setButtonStates('view');
        });
      }

      // Handle Cancel button
      if (buttons.cancel) {
        buttons.cancel.addEventListener('click', function() {
          console.log('Cancel button clicked');
          if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
            currentMode = 'view';
            clearForm();
            setButtonStates('view');
          }
        });
      }

      // Handle Back button
      if (buttons.back) {
        buttons.back.addEventListener('click', navigateToParent);
      }

      // Initialize
      setButtonStates('view');
    });
