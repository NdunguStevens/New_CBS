/**
 * Group Loan Pending Application Module - JavaScript
 * Following Kairo Banking Application Standards
 */

(function() {
    'use strict';

    // State Management Variables
    let applicationsData = [];
    let statusReasonsData = [];
    let selectedApplication = null;

    // DOM Elements
    const elements = {
        // Form Inputs
        branchId: document.getElementById('branchId'),
        branchName: document.getElementById('branchName'),
        centerId: document.getElementById('centerId'),
        centerName: document.getElementById('centerName'),
        groupId: document.getElementById('groupId'),
        groupName: document.getElementById('groupName'),
        schemeId: document.getElementById('schemeId'),
        schemeName: document.getElementById('schemeName'),
        
        // Buttons
        viewBtn: document.getElementById('viewBtn'),
        cancelBtn: document.getElementById('cancelBtn'),
        
        // Search Buttons
        searchBranchBtn: document.getElementById('searchBranchBtn'),
        searchCenterBtn: document.getElementById('searchCenterBtn'),
        searchGroupBtn: document.getElementById('searchGroupBtn'),
        searchSchemeBtn: document.getElementById('searchSchemeBtn'),
        
        // Tables
        applicationTableBody: document.getElementById('applicationTableBody'),
        statusReasonsTableBody: document.getElementById('statusReasonsTableBody'),
        
        // Status Message
        statusMessage: document.getElementById('statusMessage')
    };

    // Initialize Module
    function init() {
        attachEventListeners();
        loadInitialData();
    }

    // Attach Event Listeners
    function attachEventListeners() {
        // Action Buttons
        elements.viewBtn.addEventListener('click', handleView);
        elements.cancelBtn.addEventListener('click', handleCancel);
        
        // Search Buttons
        elements.searchBranchBtn.addEventListener('click', () => searchRecord('branch'));
        elements.searchCenterBtn.addEventListener('click', () => searchRecord('center'));
        elements.searchGroupBtn.addEventListener('click', () => searchRecord('group'));
        elements.searchSchemeBtn.addEventListener('click', () => searchRecord('scheme'));
        
        // Enter Key Navigation
        document.querySelectorAll('.form-input').forEach(input => {
            input.addEventListener('keydown', handleEnterKey);
        });

        // Table Row Selection
        elements.applicationTableBody.addEventListener('click', handleRowSelection);
    }

    // Handle Enter Key
    function handleEnterKey(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            const inputs = Array.from(document.querySelectorAll('.form-input:not([readonly]):not([disabled])'));
            const currentIndex = inputs.indexOf(event.target);
            if (currentIndex < inputs.length - 1) {
                inputs[currentIndex + 1].focus();
            }
        }
    }

    // View Function
    function handleView() {
        if (!elements.branchId.value) {
            showStatusMessage('Please enter a Branch ID to view applications.', 'warning');
            elements.branchId.focus();
            return;
        }
        
        // TODO: Fetch data from backend
        showStatusMessage('Loading pending applications...', 'info');
        
        // Simulate loading data
        setTimeout(() => {
            loadPendingApplications();
        }, 500);
    }

    // Cancel Function
    function handleCancel() {
        clearForm();
        clearTables();
        showStatusMessage('Form cleared.', 'info');
    }

    // Search Record
    function searchRecord(type) {
        // TODO: Implement search modal or lookup functionality
        showStatusMessage(`Search ${type} functionality to be implemented.`, 'info');
        
        // Simulate search result
        switch(type) {
            case 'branch':
                if (elements.branchId.value === '0325') {
                    elements.branchName.value = 'Tillil';
                }
                break;
            case 'center':
                elements.centerName.value = 'Sample Center';
                break;
            case 'group':
                elements.groupName.value = 'Sample Group';
                break;
            case 'scheme':
                elements.schemeName.value = 'Sample Scheme';
                break;
        }
    }

    // Load Initial Data
    function loadInitialData() {
        // Set default values if needed
        console.log('Group Loan Pending Application module initialized');
    }

    // Load Pending Applications
    function loadPendingApplications() {
        // TODO: Replace with actual API call
        // Simulated data
        applicationsData = [];
        
        // Clear tables
        clearTables();
        
        if (applicationsData.length === 0) {
            showStatusMessage('No pending applications found for the selected criteria.', 'info');
        } else {
            populateApplicationsTable();
            showStatusMessage(`Found ${applicationsData.length} pending application(s).`, 'success');
        }
    }

    // Populate Applications Table
    function populateApplicationsTable() {
        elements.applicationTableBody.innerHTML = '';
        
        if (applicationsData.length === 0) {
            elements.applicationTableBody.innerHTML = `
                <tr class="no-records">
                    <td colspan="8">No records to display.</td>
                </tr>
            `;
            return;
        }
        
        applicationsData.forEach((app, index) => {
            const row = document.createElement('tr');
            row.dataset.index = index;
            row.innerHTML = `
                <td>${app.clientId || ''}</td>
                <td>${app.clientName || ''}</td>
                <td>${app.applicationId || ''}</td>
                <td>${app.applicationDate || ''}</td>
                <td>${app.loanAmount || ''}</td>
                <td>${app.loanTerm || ''}</td>
                <td>${app.loanPeriod || ''}</td>
                <td>${app.applicationStatus || ''}</td>
            `;
            elements.applicationTableBody.appendChild(row);
        });
    }

    // Populate Status Reasons Table
    function populateStatusReasonsTable(reasons) {
        elements.statusReasonsTableBody.innerHTML = '';
        
        if (!reasons || reasons.length === 0) {
            elements.statusReasonsTableBody.innerHTML = `
                <tr class="no-records">
                    <td colspan="4">No records to display.</td>
                </tr>
            `;
            return;
        }
        
        reasons.forEach(reason => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${reason.ruleName || ''}</td>
                <td>${reason.ruleType || ''}</td>
                <td>${reason.isPassed || ''}</td>
                <td>${reason.remarks || ''}</td>
            `;
            elements.statusReasonsTableBody.appendChild(row);
        });
    }

    // Handle Row Selection
    function handleRowSelection(event) {
        const row = event.target.closest('tr');
        if (!row || row.classList.contains('no-records')) return;
        
        // Remove previous selection
        elements.applicationTableBody.querySelectorAll('tr').forEach(r => {
            r.classList.remove('selected');
        });
        
        // Select current row
        row.classList.add('selected');
        
        const index = parseInt(row.dataset.index);
        selectedApplication = applicationsData[index];
        
        // Load status reasons for selected application
        loadStatusReasons(selectedApplication);
    }

    // Load Status Reasons
    function loadStatusReasons(application) {
        // TODO: Fetch status reasons from backend
        // Simulated data
        const reasons = [];
        
        populateStatusReasonsTable(reasons);
    }

    // Clear Form
    function clearForm() {
        elements.branchId.value = '';
        elements.branchName.value = '';
        elements.centerId.value = '';
        elements.centerName.value = '';
        elements.groupId.value = '';
        elements.groupName.value = '';
        elements.schemeId.value = '';
        elements.schemeName.value = '';
        
        applicationsData = [];
        statusReasonsData = [];
        selectedApplication = null;
    }

    // Clear Tables
    function clearTables() {
        elements.applicationTableBody.innerHTML = `
            <tr class="no-records">
                <td colspan="8">No records to display.</td>
            </tr>
        `;
        
        elements.statusReasonsTableBody.innerHTML = `
            <tr class="no-records">
                <td colspan="4">No records to display.</td>
            </tr>
        `;
    }

    // Show Status Message
    function showStatusMessage(message, type = 'info') {
        elements.statusMessage.textContent = message;
        elements.statusMessage.className = `status-message ${type}`;
        elements.statusMessage.style.display = 'block';
        
        setTimeout(() => {
            elements.statusMessage.style.display = 'none';
        }, 5000);
    }

    // Initialize on DOM Ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
