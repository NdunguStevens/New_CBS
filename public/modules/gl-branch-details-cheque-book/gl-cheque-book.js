/**
 * GL-Cheque Book Module
 * Handles form state management, tab switching, grid operations, and action buttons
 */

(function () {
  'use strict';

  // DOM Elements
  const elements = {
    // Form fields
    branchId: document.getElementById('branchId'),
    branchName: document.getElementById('branchName'),
    accountId: document.getElementById('accountId'),
    issueDate: document.getElementById('issueDate'),
    bookType: document.getElementById('bookType'),
    noOfLeaves: document.getElementById('noOfLeaves'),
    cpoPrefix: document.getElementById('cpoPrefix'),
    cpoStart: document.getElementById('cpoStart'),
    cpoEnd: document.getElementById('cpoEnd'),

    // Behind The Scene fields
    currencyId: document.getElementById('currencyId'),
    createdBy: document.getElementById('createdBy'),
    createdOn: document.getElementById('createdOn'),
    approvedBy: document.getElementById('approvedBy'),
    approvedOn: document.getElementById('approvedOn'),
    dispatchedBy: document.getElementById('dispatchedBy'),
    dispatchedOn: document.getElementById('dispatchedOn'),

    // Tabs
    tabButtons: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    issuedCPOsBody: document.getElementById('issuedCPOsBody'),
    requestedCPOsBody: document.getElementById('requestedCPOsBody'),

    // Action buttons
    approveBtn: document.getElementById('approveBtn'),
    dispatchBtn: document.getElementById('dispatchBtn'),
    viewBtn: document.getElementById('viewBtn'),
    addBtn: document.getElementById('addBtn'),
    editBtn: document.getElementById('editBtn'),
    deleteBtn: document.getElementById('deleteBtn'),
    saveBtn: document.getElementById('saveBtn'),

    // Search buttons
    searchBtns: document.querySelectorAll('.search-btn')
  };

  // State
  let currentTab = 'issued';
  let issuedCPOsData = [];
  let requestedCPOsData = [];
  let isEditMode = false;
  let currentRecord = null;

  /**
   * Initialize the module
   */
  function init() {
    setupEventListeners();
    loadInitialData();
    updateButtonStates();
  }

  /**
   * Setup all event listeners
   */
  function setupEventListeners() {
    // Tab switching
    elements.tabButtons.forEach(btn => {
      btn.addEventListener('click', handleTabSwitch);
    });

    // Search buttons
    elements.searchBtns.forEach(btn => {
      btn.addEventListener('click', handleSearch);
    });

    // Action buttons
    elements.approveBtn.addEventListener('click', handleApprove);
    elements.dispatchBtn.addEventListener('click', handleDispatch);
    elements.viewBtn.addEventListener('click', handleView);
    elements.addBtn.addEventListener('click', handleAdd);
    elements.editBtn.addEventListener('click', handleEdit);
    elements.deleteBtn.addEventListener('click', handleDelete);
    elements.saveBtn.addEventListener('click', handleSave);

    // Book Type change
    elements.bookType.addEventListener('change', handleBookTypeChange);

    // Input validations
    elements.noOfLeaves.addEventListener('input', validateNumericInput);
    elements.cpoStart.addEventListener('input', validateNumericInput);
    elements.cpoEnd.addEventListener('input', validateNumericInput);
  }

  /**
   * Handle tab switching
   */
  function handleTabSwitch(e) {
    const targetTab = e.currentTarget.dataset.tab;

    // Update tab buttons
    elements.tabButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === targetTab);
    });

    // Update tab contents
    elements.tabContents.forEach(content => {
      content.classList.toggle('active', content.id === `${targetTab}-tab`);
    });

    currentTab = targetTab;
  }

  /**
   * Handle search button clicks
   */
  function handleSearch(e) {
    const searchBtn = e.currentTarget;
    const inputGroup = searchBtn.closest('.input-with-search');
    const inputs = inputGroup.querySelectorAll('input');

    // Determine search type
    if (inputs[0].id === 'branchId') {
      searchBranch();
    } else if (inputs[0].id === 'accountId') {
      searchAccount();
    }
  }

  /**
   * Search for branch
   */
  function searchBranch() {
    console.log('Search branch functionality');
    // TODO: Implement branch search dialog
    alert('Branch search functionality will be implemented');
  }

  /**
   * Search for account
   */
  function searchAccount() {
    console.log('Search account functionality');
    // TODO: Implement account search dialog
    alert('Account search functionality will be implemented');
  }

  /**
   * Handle book type change
   */
  function handleBookTypeChange(e) {
    const selectedValue = e.target.value;
    if (selectedValue) {
      // Auto-populate number of leaves based on selection
      elements.noOfLeaves.value = selectedValue;
    }
  }

  /**
   * Validate numeric input
   */
  function validateNumericInput(e) {
    const input = e.target;
    input.value = input.value.replace(/[^0-9]/g, '');
  }

  /**
   * Handle Approve button
   */
  function handleApprove() {
    if (!validateForm()) {
      return;
    }

    if (confirm('Are you sure you want to approve this cheque book?')) {
      console.log('Approving cheque book...');
      // TODO: Implement approve logic
      alert('Cheque book approved successfully');
      updateBehindTheScene('approved');
    }
  }

  /**
   * Handle Dispatch button
   */
  function handleDispatch() {
    if (!validateForm()) {
      return;
    }

    if (confirm('Are you sure you want to dispatch this cheque book?')) {
      console.log('Dispatching cheque book...');
      // TODO: Implement dispatch logic
      alert('Cheque book dispatched successfully');
      updateBehindTheScene('dispatched');
    }
  }

  /**
   * Handle View button
   */
  function handleView() {
    console.log('View cheque book details');
    // TODO: Implement view logic
    setFormReadOnly(true);
    isEditMode = false;
    updateButtonStates();
  }

  /**
   * Handle Add button
   */
  function handleAdd() {
    console.log('Add new CPO record');
    clearForm();
    setFormReadOnly(false);
    isEditMode = false;
    currentRecord = null;
    updateButtonStates();
  }

  /**
   * Handle Edit button
   */
  function handleEdit() {
    console.log('Edit cheque book');
    setFormReadOnly(false);
    isEditMode = true;
    updateButtonStates();
  }

  /**
   * Handle Delete button
   */
  function handleDelete() {
    if (!currentRecord) {
      alert('Please select a record to delete');
      return;
    }

    if (confirm('Are you sure you want to delete this record?')) {
      console.log('Deleting record...');
      // TODO: Implement delete logic
      clearForm();
      loadGridData();
      alert('Record deleted successfully');
    }
  }

  /**
   * Handle Save button
   */
  function handleSave() {
    if (!validateForm()) {
      return;
    }

    const formData = getFormData();
    console.log('Saving cheque book:', formData);

    // TODO: Implement save logic (API call)
    
    // Simulate successful save
    setTimeout(() => {
      alert('Cheque book saved successfully');
      updateBehindTheScene('created');
      loadGridData();
      setFormReadOnly(true);
      isEditMode = false;
      updateButtonStates();
    }, 500);
  }

  /**
   * Validate form data
   */
  function validateForm() {
    if (!elements.branchId.value) {
      alert('Please enter Branch ID');
      elements.branchId.focus();
      return false;
    }

    if (!elements.accountId.value) {
      alert('Please enter Account ID');
      elements.accountId.focus();
      return false;
    }

    if (!elements.issueDate.value) {
      alert('Please select Issue Date');
      elements.issueDate.focus();
      return false;
    }

    if (!elements.bookType.value) {
      alert('Please select Book Type');
      elements.bookType.focus();
      return false;
    }

    return true;
  }

  /**
   * Get form data
   */
  function getFormData() {
    return {
      branchId: elements.branchId.value,
      branchName: elements.branchName.value,
      accountId: elements.accountId.value,
      issueDate: elements.issueDate.value,
      bookType: elements.bookType.value,
      noOfLeaves: elements.noOfLeaves.value,
      cpoPrefix: elements.cpoPrefix.value,
      cpoStart: elements.cpoStart.value,
      cpoEnd: elements.cpoEnd.value
    };
  }

  /**
   * Clear form
   */
  function clearForm() {
    elements.accountId.value = '';
    elements.issueDate.value = '';
    elements.bookType.value = '';
    elements.noOfLeaves.value = '';
    elements.cpoPrefix.value = '';
    elements.cpoStart.value = '';
    elements.cpoEnd.value = '';

    // Clear Behind The Scene
    elements.currencyId.value = '';
    elements.createdBy.value = '';
    elements.createdOn.value = '';
    elements.approvedBy.value = '';
    elements.approvedOn.value = '';
    elements.dispatchedBy.value = '';
    elements.dispatchedOn.value = '';
  }

  /**
   * Set form readonly state
   */
  function setFormReadOnly(readonly) {
    const editableFields = [
      elements.accountId,
      elements.issueDate,
      elements.bookType,
      elements.noOfLeaves,
      elements.cpoPrefix,
      elements.cpoStart,
      elements.cpoEnd
    ];

    editableFields.forEach(field => {
      if (readonly) {
        field.setAttribute('readonly', 'readonly');
        if (field.tagName === 'SELECT') {
          field.setAttribute('disabled', 'disabled');
        }
      } else {
        field.removeAttribute('readonly');
        if (field.tagName === 'SELECT') {
          field.removeAttribute('disabled');
        }
      }
    });
  }

  /**
   * Update Behind The Scene section
   */
  function updateBehindTheScene(action) {
    const currentUser = 'ADMIN'; // TODO: Get from session
    const currentDate = new Date().toLocaleString();

    if (action === 'created') {
      elements.createdBy.value = currentUser;
      elements.createdOn.value = currentDate;
    } else if (action === 'approved') {
      elements.approvedBy.value = currentUser;
      elements.approvedOn.value = currentDate;
    } else if (action === 'dispatched') {
      elements.dispatchedBy.value = currentUser;
      elements.dispatchedOn.value = currentDate;
    }
  }

  /**
   * Update button states based on form state
   */
  function updateButtonStates() {
    const hasData = elements.accountId.value !== '';

    elements.approveBtn.disabled = !hasData || isEditMode;
    elements.dispatchBtn.disabled = !hasData || isEditMode;
    elements.viewBtn.disabled = !hasData;
    elements.editBtn.disabled = !hasData || isEditMode;
    elements.deleteBtn.disabled = !hasData || isEditMode;
    elements.saveBtn.disabled = !isEditMode && hasData;
  }

  /**
   * Load initial data
   */
  function loadInitialData() {
    // Set current date as default
    const today = new Date().toISOString().split('T')[0];
    elements.issueDate.value = today;

    // Load grid data
    loadGridData();
  }

  /**
   * Load grid data
   */
  function loadGridData() {
    // TODO: Fetch data from API
    // For now, show "No records to display"
    renderIssuedCPOs([]);
    renderRequestedCPOs([]);
  }

  /**
   * Render Issued CPOs grid
   */
  function renderIssuedCPOs(data) {
    if (data.length === 0) {
      elements.issuedCPOsBody.innerHTML = `
        <tr class="no-data-row">
          <td colspan="7">No records to display.</td>
        </tr>
      `;
      return;
    }

    elements.issuedCPOsBody.innerHTML = data.map(item => `
      <tr>
        <td>${item.start}</td>
        <td>${item.end}</td>
        <td>${item.chequePrefix}</td>
        <td>${item.leaves}</td>
        <td>${item.issueDate}</td>
        <td>${item.paid}</td>
        <td>${item.stopped}</td>
      </tr>
    `).join('');
  }

  /**
   * Render Requested CPOs grid
   */
  function renderRequestedCPOs(data) {
    if (data.length === 0) {
      elements.requestedCPOsBody.innerHTML = `
        <tr class="no-data-row">
          <td colspan="7">No records to display.</td>
        </tr>
      `;
      return;
    }

    elements.requestedCPOsBody.innerHTML = data.map(item => `
      <tr>
        <td>${item.start}</td>
        <td>${item.end}</td>
        <td>${item.chequePrefix}</td>
        <td>${item.leaves}</td>
        <td>${item.issueDate}</td>
        <td>${item.paid}</td>
        <td>${item.stopped}</td>
      </tr>
    `).join('');
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
