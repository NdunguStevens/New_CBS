// Bank Limit Maintenance - JavaScript Functionality

document.addEventListener('DOMContentLoaded', function() {
  initializeForm();
  attachEventListeners();
});

// Form state management
let formState = {
  isEditing: false,
  originalData: {},
  gridData: []
};

// Initialize form
function initializeForm() {
  setFormEditable(false);
  console.log('Bank Limit Maintenance form initialized');
}

// Attach event listeners
function attachEventListeners() {
  // Grid action buttons
  const newBtn = document.querySelector('.grid-actions .grid-btn:nth-child(1)');
  const alterBtn = document.querySelector('.grid-actions .grid-btn:nth-child(2)');
  const removeBtn = document.querySelector('.grid-actions .grid-btn:nth-child(3)');
  const updateBtn = document.querySelector('.grid-actions .grid-btn:nth-child(4)');
  const clearBtn = document.querySelector('.grid-actions .grid-btn:nth-child(5)');

  if (newBtn) newBtn.addEventListener('click', handleNew);
  if (alterBtn) alterBtn.addEventListener('click', handleAlter);
  if (removeBtn) removeBtn.addEventListener('click', handleRemove);
  if (updateBtn) updateBtn.addEventListener('click', handleUpdate);
  if (clearBtn) clearBtn.addEventListener('click', handleClear);

  // Search and calendar buttons
  const searchBtn = document.querySelector('.search-btn');
  const calendarBtn = document.querySelector('.calendar-btn');

  if (searchBtn) searchBtn.addEventListener('click', handleSearchCurrency);
  if (calendarBtn) calendarBtn.addEventListener('click', handleDatePicker);

  // Keyboard shortcuts
  document.addEventListener('keydown', handleKeyboardShortcuts);
}

// Grid Actions
function handleNew() {
  console.log('New limit record');
  clearFormFields();
  setFormEditable(true);
  enableSaveButton();
  formState.isEditing = true;
}

function handleAlter() {
  console.log('Alter limit record');
  if (!validateSelection()) return;
  setFormEditable(true);
  enableSaveButton();
  formState.isEditing = true;
}

function handleRemove() {
  console.log('Remove limit record');
  if (!validateSelection()) return;
  
  if (confirm('Are you sure you want to remove this limit record?')) {
    // Remove from grid
    removeFromGrid();
    clearFormFields();
  }
}

function handleUpdate() {
  console.log('Update limit record');
  if (!validateForm()) return;
  
  // Update grid with form data
  updateGridData();
  setFormEditable(false);
  disableSaveButton();
}

function handleClear() {
  console.log('Clear form');
  clearFormFields();
  setFormEditable(false);
  disableSaveButton();
  formState.isEditing = false;
}

// Action Panel Handlers - Removed (using grid buttons instead)

// Helper Functions
function handleSearchCurrency() {
  console.log('Search currency');
  // Open currency search modal
}

function handleDatePicker() {
  console.log('Open date picker');
  // Open date picker modal
}

function validateSelection() {
  // Check if a grid row is selected
  const selectedRow = document.querySelector('.data-grid tbody tr.selected');
  if (!selectedRow || selectedRow.classList.contains('no-data')) {
    alert('Please select a record from the grid');
    return false;
  }
  return true;
}

function validateForm() {
  const type = document.getElementById('type').value;
  const currencyId = document.getElementById('currencyId').value.trim();
  const limit = document.getElementById('limit').value.trim();

  if (!type) {
    alert('Please select a Type');
    document.getElementById('type').focus();
    return false;
  }

  if (!currencyId) {
    alert('Currency ID is required');
    document.getElementById('currencyId').focus();
    return false;
  }

  if (!limit) {
    alert('Limit is required');
    document.getElementById('limit').focus();
    return false;
  }

  return true;
}

function collectFormData() {
  return {
    type: document.getElementById('type').value,
    currencyId: document.getElementById('currencyId').value,
    limit: document.getElementById('limit').value,
    expiryDate: document.getElementById('expiryDate').value,
    remarks: document.getElementById('remarks').value
  };
}

function clearFormFields() {
  document.getElementById('type').selectedIndex = 0;
  document.getElementById('currencyId').value = '';
  document.getElementById('limit').value = '';
  document.getElementById('expiryDate').value = '01/Jan/0001';
  document.getElementById('remarks').value = '';
}

function setFormEditable(editable) {
  const inputs = document.querySelectorAll('.form-content .form-control:not([readonly])');
  inputs.forEach(input => {
    input.disabled = !editable;
  });
  
  const searchBtn = document.querySelector('.search-btn');
  const calendarBtn = document.querySelector('.calendar-btn');
  if (searchBtn) searchBtn.disabled = !editable;
  if (calendarBtn) calendarBtn.disabled = !editable;
}

function enableSaveButton() {
  const saveBtn = document.querySelector('.action-btn-save');
  if (saveBtn) saveBtn.disabled = false;
}

function disableSaveButton() {
  const saveBtn = document.querySelector('.action-btn-save');
  if (saveBtn) saveBtn.disabled = true;
}

function saveOriginalData() {
  formState.originalData = collectFormData();
}

function restoreOriginalData() {
  if (formState.originalData) {
    Object.keys(formState.originalData).forEach(key => {
      const element = document.getElementById(key);
      if (element) {
        element.value = formState.originalData[key] || '';
      }
    });
  }
}

function updateGridData() {
  const formData = collectFormData();
  const tbody = document.querySelector('.data-grid tbody');
  
  // Remove "no records" message if exists
  const noDataRow = tbody.querySelector('.no-data');
  if (noDataRow) {
    tbody.removeChild(noDataRow);
  }
  
  // Add new row
  const row = document.createElement('tr');
  row.innerHTML = `
    <td>${formData.type || ''}</td>
    <td>${formData.currencyId || ''}</td>
    <td>${formData.limit || ''}</td>
    <td>${formData.expiryDate || ''}</td>
  `;
  
  row.addEventListener('click', function() {
    // Remove previous selection
    tbody.querySelectorAll('tr').forEach(r => r.classList.remove('selected'));
    // Add selection to clicked row
    this.classList.add('selected');
    // Populate form with row data
    populateFormFromRow(this);
  });
  
  tbody.appendChild(row);
  formState.gridData.push(formData);
}

function removeFromGrid() {
  const selectedRow = document.querySelector('.data-grid tbody tr.selected');
  if (selectedRow) {
    selectedRow.remove();
    
    // Check if tbody is empty
    const tbody = document.querySelector('.data-grid tbody');
    if (tbody.children.length === 0) {
      const row = document.createElement('tr');
      row.className = 'no-data';
      row.innerHTML = '<td colspan="4">No records to display.</td>';
      tbody.appendChild(row);
    }
  }
}

function populateFormFromRow(row) {
  const cells = row.cells;
  document.getElementById('type').value = cells[0].textContent;
  document.getElementById('currencyId').value = cells[1].textContent;
  document.getElementById('limit').value = cells[2].textContent;
  document.getElementById('expiryDate').value = cells[3].textContent;
}

function handleKeyboardShortcuts(event) {
  // Ctrl/Cmd + S to save
  if ((event.ctrlKey || event.metaKey) && event.key === 's') {
    event.preventDefault();
    if (formState.isEditing) {
      handleUpdate();
    }
  }
  
  // Escape to cancel
  if (event.key === 'Escape') {
    if (formState.isEditing) {
      handleClear();
    }
  }
}

// Export functions if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    handleNew,
    handleAlter,
    handleRemove,
    handleUpdate,
    handleClear
  };
}
