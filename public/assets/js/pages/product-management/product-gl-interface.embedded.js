document.addEventListener('DOMContentLoaded', function () {
      // Initialize button states on page load
      const buttons = {
        add: document.getElementById('addBtn'),
        edit: document.getElementById('editBtn'),
        delete: document.getElementById('deleteBtn'),
        save: document.getElementById('saveBtn'),
        cancel: document.getElementById('cancelBtn'),
        back: document.getElementById('backBtn'),
        close: document.getElementById('closeBtn'),
        // Grid toolbar buttons
        alter: document.querySelector('.btn-alter'),
        remove: document.querySelector('.btn-remove'),
        update: document.querySelector('.btn-update'),
        clear: document.querySelector('.btn-clear')
      };

      // On page load, only Edit, Delete, and Cancel should be enabled
      if (buttons.add) buttons.add.disabled = true;
      if (buttons.edit) buttons.edit.disabled = false;
      if (buttons.delete) buttons.delete.disabled = false;
      if (buttons.save) buttons.save.disabled = true;
      if (buttons.cancel) buttons.cancel.disabled = false;
      if (buttons.back) buttons.back.disabled = true;
      if (buttons.close) buttons.close.disabled = true;
      
      // Disable grid toolbar buttons
      if (buttons.alter) buttons.alter.disabled = true;
      if (buttons.remove) buttons.remove.disabled = true;
      if (buttons.update) buttons.update.disabled = true;
      if (buttons.clear) buttons.clear.disabled = true;

      console.log('[GL Interface] Initial button states set - Only Edit, Delete, and Cancel enabled');

      // Handle Edit button click
      if (buttons.edit) {
        buttons.edit.addEventListener('click', function() {
          console.log('[GL Interface] Edit button clicked');
          
          // Enable grid toolbar buttons
          if (buttons.alter) buttons.alter.disabled = false;
          if (buttons.remove) buttons.remove.disabled = false;
          
          // Enable Save and Cancel, disable Edit and Delete
          if (buttons.save) buttons.save.disabled = false;
          if (buttons.cancel) buttons.cancel.disabled = false;
          if (buttons.edit) buttons.edit.disabled = true;
          if (buttons.delete) buttons.delete.disabled = true;
          
          console.log('[GL Interface] Edit mode activated - Alter and Remove buttons enabled');
        });
      }

      // Handle Alter button click
      if (buttons.alter) {
        buttons.alter.addEventListener('click', function() {
          console.log('[GL Interface] Alter button clicked');
          
          // Enable Account ID field for editing
          const accountIDInput = document.getElementById('accountID');
          if (accountIDInput) {
            accountIDInput.disabled = false;
            accountIDInput.readOnly = false;
            accountIDInput.focus();
          }
          
          // Enable Update and Clear buttons
          if (buttons.update) buttons.update.disabled = false;
          if (buttons.clear) buttons.clear.disabled = false;
          
          console.log('[GL Interface] Alter mode activated - Account ID enabled, Update and Clear buttons enabled');
        });
      }

      // Handle Update button click
      if (buttons.update) {
        buttons.update.addEventListener('click', function() {
          console.log('[GL Interface] Update button clicked');
          
          // Enable Save and Cancel buttons
          if (buttons.save) buttons.save.disabled = false;
          if (buttons.cancel) buttons.cancel.disabled = false;
          
          console.log('[GL Interface] Update mode activated - Save and Cancel buttons enabled');
        });
      }

      // Handle Cancel button click
      if (buttons.cancel) {
        buttons.cancel.addEventListener('click', function() {
          console.log('[GL Interface] Cancel button clicked');
          
          // Clear form fields
          const accountTagSelect = document.getElementById('accountTag');
          const accountIDInput = document.getElementById('accountID');
          
          if (accountTagSelect) accountTagSelect.selectedIndex = 0;
          if (accountIDInput) accountIDInput.value = '';
          
          // Clear row selection
          document.querySelectorAll('.data-grid-table tbody tr').forEach(r => {
            r.style.backgroundColor = '';
          });
          
          console.log('[GL Interface] Form fields cleared');
        });
      }

      // Handle Clear button click
      if (buttons.clear) {
        buttons.clear.addEventListener('click', function() {
          console.log('[GL Interface] Clear button clicked');
          
          // Clear form fields
          const accountTagSelect = document.getElementById('accountTag');
          const accountIDInput = document.getElementById('accountID');
          
          if (accountTagSelect) accountTagSelect.selectedIndex = 0;
          if (accountIDInput) accountIDInput.value = '';
          
          // Clear row selection
          document.querySelectorAll('.data-grid-table tbody tr').forEach(r => {
            r.style.backgroundColor = '';
          });
          
          console.log('[GL Interface] Form fields cleared');
        });
      }

      const navigateToParent = function () {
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

      // Function to open account search modal
      function openAccountSearchModal() {
        console.log('[GL Interface] Opening account search modal');
        
        // Create modal overlay and iframe
        const overlay = document.createElement('div');
        overlay.className = 'account-search-modal-overlay';
        overlay.style.cssText = `
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(4px);
          z-index: 9999; display: flex; align-items: center; justify-content: center;
          padding: 20px;
        `;

        const modal = document.createElement('div');
        modal.style.cssText = `
          width: 900px; height: 600px; background: white;
          border-radius: 16px; overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          display: flex; flex-direction: column;
        `;

        const iframe = document.createElement('iframe');
        iframe.src = '../common/account-search.html';
        iframe.style.cssText = 'flex: 1; width: 100%; border: none;';

        const header = document.createElement('div');
        header.style.cssText = `
          padding: 10px 20px; border-bottom: 1px solid #eee; 
          display: flex; justify-content: space-between; align-items: center;
          background: #0a6ba5; color: white; flex-shrink: 0;
        `;
        header.innerHTML = `
          <div>
            <div style="font-size: 11px; opacity: 0.9;">Account Maintenance</div>
            <div style="font-weight:600; font-size: 16px;">Find an Existing Account</div>
          </div>
          <button class="close-btn" style="
            border: 2px solid white; 
            background: transparent; 
            font-size: 32px; 
            cursor: pointer; 
            color: white; 
            padding: 0; 
            width: 40px; 
            height: 40px; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            border-radius: 50%; 
            line-height: 1; 
            font-weight: bold;
            font-family: Arial, sans-serif;
          ">&times;</button>
        `;
        
        const closeBtn = header.querySelector('.close-btn');
        closeBtn.addEventListener('mouseenter', function() {
          this.style.background = 'rgba(255,255,255,0.2)';
        });
        closeBtn.addEventListener('mouseleave', function() {
          this.style.background = 'transparent';
        });

        closeBtn.addEventListener('click', () => {
          overlay.remove();
          messageHandler.remove();
        });

        modal.appendChild(header);
        modal.appendChild(iframe);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) {
            overlay.remove();
            messageHandler.remove();
          }
        });

        // Listen for account selection from modal
        const messageHandler = {
          handler: (event) => {
            if (event.data && event.data.type === 'accountSelected') {
              console.log('[GL Interface] Account selected from modal:', event.data.account);
              const accountIDInput = document.getElementById('accountID');
              if (accountIDInput && event.data.account) {
                accountIDInput.value = event.data.account.AccountID || event.data.account.accountID || '';
              }
              overlay.remove();
              messageHandler.remove();
            } else if (event.data && event.data.type === 'closeAccountSearch') {
              console.log('[GL Interface] Close button clicked in modal');
              overlay.remove();
              messageHandler.remove();
            }
          },
          remove: () => {
            window.removeEventListener('message', messageHandler.handler);
          }
        };

        window.addEventListener('message', messageHandler.handler);
      }

      // Handle Account ID search button click
      const accountSearchBtn = document.querySelector('.btn-lookup');
      console.log('[GL Interface] Account search button found:', accountSearchBtn);
      
      if (accountSearchBtn) {
        console.log('[GL Interface] Attaching click handler to account search button');
        accountSearchBtn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          console.log('[GL Interface] Account search button clicked');
          openAccountSearchModal();
        });
      } else {
        console.error('[GL Interface] Account search button not found with selector .btn-lookup');
      }

      // Add F2 key handler to Account ID field
      const accountIDInput = document.getElementById('accountID');
      if (accountIDInput) {
        accountIDInput.addEventListener('keydown', function(e) {
          if (e.key === 'F2') {
            e.preventDefault();
            console.log('[GL Interface] F2 pressed on Account ID field');
            openAccountSearchModal();
          }
        });
        console.log('[GL Interface] F2 key handler attached to Account ID field');
      } else {
        console.warn('[GL Interface] Account ID input field not found');
      }

      // Function to populate Account Tag dropdown
      function populateAccountTagDropdown(data) {
        const accountTagSelect = document.getElementById('accountTag');
        if (!accountTagSelect) {
          console.error('Account Tag dropdown not found');
          return;
        }

        // Clear existing options except the first one
        accountTagSelect.innerHTML = '<option value="">--Select--</option>';

        if (data && Array.isArray(data)) {
          console.log('[GL Interface] Account Tag data sample:', data[0]);
          data.forEach(item => {
            const option = document.createElement('option');
            // Map to actual field names from Details01
            option.value = item.SubCodeID || item.AccountTagID || item.ID || item.Value || '';
            option.textContent = item.Description || item.AccountTagName || item.Name || item.Text || item.Value || '';
            accountTagSelect.appendChild(option);
          });
          console.log(`[GL Interface] Populated ${data.length} account tags`);
        }
      }

      // Function to populate the grid
      function populateGrid(data) {
        const tableBody = document.querySelector('.data-grid-table tbody');
        if (!tableBody) {
          console.error('Grid table body not found');
          return;
        }

        // Clear existing rows
        tableBody.innerHTML = '';

        if (data && Array.isArray(data) && data.length > 0) {
          console.log('[GL Interface] Grid data sample:', data[0]);
          data.forEach(item => {
            const row = document.createElement('tr');
            // Store data in the row for later use
            row.dataset.accountTag = item.Description || item.AccountTag || item.Tag || '';
            row.dataset.accountId = item.AccountID || item.GLAccountNumber || item.AccountNumber || '';
            row.dataset.accountName = item.AccountName || item.GLAccountName || item.Name || '';
            
            // Map to actual field names from Details02
            row.innerHTML = `
              <td>${item.Description || item.AccountTag || item.Tag || ''}</td>
              <td>${item.AccountID || item.GLAccountNumber || item.AccountNumber || ''}</td>
              <td>${item.AccountName || item.GLAccountName || item.Name || ''}</td>
            `;
            
            // Add click event to bind data to form fields
            row.style.cursor = 'pointer';
            row.addEventListener('click', function() {
              // Remove previous selection highlighting
              document.querySelectorAll('.data-grid-table tbody tr').forEach(r => {
                r.style.backgroundColor = '';
              });
              
              // Highlight selected row
              this.style.backgroundColor = '#e3f2fd';
              
              // Bind data to form fields
              const accountTagSelect = document.getElementById('accountTag');
              const accountIDInput = document.getElementById('accountID');
              
              if (accountTagSelect && this.dataset.accountTag) {
                // Try to find and select the matching option
                const options = accountTagSelect.options;
                for (let i = 0; i < options.length; i++) {
                  if (options[i].textContent === this.dataset.accountTag) {
                    accountTagSelect.selectedIndex = i;
                    break;
                  }
                }
              }
              
              if (accountIDInput) {
                accountIDInput.value = this.dataset.accountId || '';
              }
              
              console.log('[GL Interface] Row clicked - Data bound to form:', {
                accountTag: this.dataset.accountTag,
                accountId: this.dataset.accountId
              });
            });
            
            tableBody.appendChild(row);
          });
          console.log(`[GL Interface] Populated grid with ${data.length} rows`);
        } else {
          // Show empty state
          const emptyRow = document.createElement('tr');
          emptyRow.innerHTML = '<td colspan="3" style="text-align: center; color: var(--text-gray); padding: 20px;">No data available</td>';
          tableBody.appendChild(emptyRow);
          console.log('[GL Interface] No data to display in grid');
        }
      }

      // Function to call the API
      async function fetchGLInterfaceData(requestData) {
        try {
          console.log('[GL Interface] Fetching data with request:', requestData);

          const Environment = window.Environment || {};
          const BASE_URL = (Environment.baseUrlCommon || "http://172.16.2.31:3306").replace(/\/+$/, "");
          const apiUrl = `${BASE_URL}/api/OldAPI`;
          
          console.log('[GL Interface] API URL:', apiUrl);
          
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const result = await response.json();
          console.log('[GL Interface] API Response:', result);

          // Process the response - use Details01 and Details02 from the result
          if (result.Details01) {
            console.log('[GL Interface] Populating Account Tag dropdown with Details01:', result.Details01);
            populateAccountTagDropdown(result.Details01);
          }

          if (result.Details02) {
            console.log('[GL Interface] Populating grid with Details02:', result.Details02);
            populateGrid(result.Details02);
          }

        } catch (error) {
          console.error('[GL Interface] Error fetching data:', error);
          alert('Error loading GL Interface data: ' + error.message);
        }
      }

      // Listen for messages from parent
      window.addEventListener('message', function(event) {
        if (event.data && event.data.type === 'init' && event.data.data) {
          console.log('[GL Interface] Received init message from parent:', event.data.data);
          fetchGLInterfaceData(event.data.data);
        }
      });

      // Also check if data was passed via parent window
      if (window.parent && window.parent.childFormRequestData) {
        console.log('[GL Interface] Found request data in parent:', window.parent.childFormRequestData);
        fetchGLInterfaceData(window.parent.childFormRequestData);
      }
    });

