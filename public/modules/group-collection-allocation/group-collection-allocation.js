(function() {
  'use strict';

  // DOM Elements
  let formElements = {
    groupIdField: null,
    schemeIdField: null,
    valueDateField: null,
    allocationTypeSelect: null,
    savingsTab: null,
    loansTab: null,
    othersTab: null,
    savingsTabContent: null,
    loansTabContent: null,
    othersTabContent: null,
    savingsTableBody: null,
    loansTableBody: null,
    othersTableBody: null,
    totalAllocatedField: null,
    totalReceivedField: null,
    unallocatedField: null,
    createdByField: null,
    modifiedByField: null,
    supervisedByField: null,
    createdOnField: null,
    modifiedOnField: null,
    supervisedOnField: null,
    viewBtn: null,
    editBtn: null,
    deleteBtn: null,
    saveBtn: null,
    cancelBtn: null
  };

  /**
   * Initialize form elements
   */
  function initializeElements() {
    formElements.groupIdField = document.getElementById('groupIdField');
    formElements.schemeIdField = document.getElementById('schemeIdField');
    formElements.valueDateField = document.getElementById('valueDateField');
    formElements.allocationTypeSelect = document.getElementById('allocationTypeSelect');
    formElements.savingsTab = document.getElementById('savingsTab');
    formElements.loansTab = document.getElementById('loansTab');
    formElements.othersTab = document.getElementById('othersTab');
    formElements.savingsTabContent = document.getElementById('savingsTabContent');
    formElements.loansTabContent = document.getElementById('loansTabContent');
    formElements.othersTabContent = document.getElementById('othersTabContent');
    formElements.savingsTableBody = document.getElementById('savingsTableBody');
    formElements.loansTableBody = document.getElementById('loansTableBody');
    formElements.othersTableBody = document.getElementById('othersTableBody');
    formElements.totalAllocatedField = document.getElementById('totalAllocatedField');
    formElements.totalReceivedField = document.getElementById('totalReceivedField');
    formElements.unallocatedField = document.getElementById('unallocatedField');
    formElements.createdByField = document.getElementById('createdByField');
    formElements.modifiedByField = document.getElementById('modifiedByField');
    formElements.supervisedByField = document.getElementById('supervisedByField');
    formElements.createdOnField = document.getElementById('createdOnField');
    formElements.modifiedOnField = document.getElementById('modifiedOnField');
    formElements.supervisedOnField = document.getElementById('supervisedOnField');
    formElements.viewBtn = document.getElementById('viewBtn');
    formElements.editBtn = document.getElementById('editBtn');
    formElements.deleteBtn = document.getElementById('deleteBtn');
    formElements.saveBtn = document.getElementById('saveBtn');
    formElements.cancelBtn = document.getElementById('cancelBtn');
  }

  /**
   * Bind event listeners
   */
  function bindEvents() {
    // Tab clicks
    if (formElements.savingsTab) {
      formElements.savingsTab.addEventListener('click', () => switchTab('savings'));
    }
    if (formElements.loansTab) {
      formElements.loansTab.addEventListener('click', () => switchTab('loans'));
    }
    if (formElements.othersTab) {
      formElements.othersTab.addEventListener('click', () => switchTab('others'));
    }

    // Right side panel buttons
    if (formElements.viewBtn) {
      formElements.viewBtn.addEventListener('click', handleViewAction);
    }
    if (formElements.editBtn) {
      formElements.editBtn.addEventListener('click', handleEditAction);
    }
    if (formElements.deleteBtn) {
      formElements.deleteBtn.addEventListener('click', handleDeleteAction);
    }
    if (formElements.saveBtn) {
      formElements.saveBtn.addEventListener('click', handleSaveAction);
    }
    if (formElements.cancelBtn) {
      formElements.cancelBtn.addEventListener('click', handleCancelAction);
    }

    // Search buttons
    setupSearchHandlers();
  }

  /**
   * Switch active tab
   */
  function switchTab(tabName) {
    // Remove active class from all tabs
    document.querySelectorAll('.gca-tab').forEach(tab => {
      tab.classList.remove('active');
    });

    // Hide all tab contents
    document.querySelectorAll('.gca-tab-content').forEach(content => {
      content.style.display = 'none';
    });

    // Activate clicked tab
    if (tabName === 'savings') {
      formElements.savingsTab.classList.add('active');
      formElements.savingsTabContent.style.display = 'flex';
    } else if (tabName === 'loans') {
      formElements.loansTab.classList.add('active');
      formElements.loansTabContent.style.display = 'flex';
    } else if (tabName === 'others') {
      formElements.othersTab.classList.add('active');
      formElements.othersTabContent.style.display = 'flex';
    }

    console.log('Switched to tab:', tabName);
  }

  /**
   * Setup search button handlers
   */
  function setupSearchHandlers() {
    const searchButtons = document.querySelectorAll('[data-search]');
    searchButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const searchType = btn.getAttribute('data-search');
        handleSearch(searchType);
      });
    });
  }

  /**
   * Handle search functionality
   */
  function handleSearch(searchType) {
    console.log('Searching for:', searchType);
    // TODO: Implement search logic based on searchType
    // groupId
  }

  /**
   * Handle View action
   */
  function handleViewAction() {
    console.log('View action clicked');
    // TODO: Implement view logic
  }

  /**
   * Handle Edit action
   */
  function handleEditAction() {
    console.log('Edit action clicked');
    // TODO: Implement edit logic
  }

  /**
   * Handle Delete action
   */
  function handleDeleteAction() {
    console.log('Delete action clicked');
    // TODO: Implement delete logic
  }

  /**
   * Handle Save action
   */
  function handleSaveAction() {
    console.log('Save action clicked');
    // TODO: Implement save logic
  }

  /**
   * Handle Cancel action
   */
  function handleCancelAction() {
    console.log('Cancel action clicked');
    // Clear form fields
    clearForm();
  }

  /**
   * Clear all form fields
   */
  function clearForm() {
    if (formElements.groupIdField) formElements.groupIdField.value = '';
    if (formElements.schemeIdField) formElements.schemeIdField.value = '';
    if (formElements.valueDateField) formElements.valueDateField.value = '';
    if (formElements.allocationTypeSelect) formElements.allocationTypeSelect.value = '';
  }

  /**
   * Initialize module when DOM is ready
   */
  function init() {
    initializeElements();
    bindEvents();
    console.log('Group Collection Allocation module initialized');
  }

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
