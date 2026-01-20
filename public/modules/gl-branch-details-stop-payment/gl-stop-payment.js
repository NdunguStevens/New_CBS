/**
 * GL-Stop Payment/Void Module
 * Handles stop payment and void operations for GL Branch Details
 */

(function () {
    'use strict';

    // DOM Elements
    let elements = {};

    // State Management
    const state = {
        currentRecord: null,
        isEditMode: false,
        stopPaymentData: [],
        branches: [
            { id: '0101', name: 'Head Office' },
            { id: '0102', name: 'Branch 1' },
            { id: '0103', name: 'Branch 2' }
        ],
        reasons: [
            { id: 'R001', name: 'Lost Cheque' },
            { id: 'R002', name: 'Stolen Cheque' },
            { id: 'R003', name: 'Damaged Cheque' },
            { id: 'R004', name: 'Cancelled Transaction' },
            { id: 'R005', name: 'Other' }
        ]
    };

    /**
     * Initialize the module
     */
    function init() {
        cacheElements();
        bindEvents();
        populateDropdowns();
        renderGrid();
    }

    /**
     * Cache DOM elements for better performance
     */
    function cacheElements() {
        elements = {
            // Form Fields
            branchId: document.getElementById('branchId'),
            accountId: document.getElementById('accountId'),
            requestRefNo: document.getElementById('requestRefNo'),
            paymentType: document.getElementById('paymentType'),
            chequeStart: document.getElementById('chequeStart'),
            chequeEnd: document.getElementById('chequeEnd'),
            chequeDate: document.getElementById('chequeDate'),
            chequeAmount: document.getElementById('chequeAmount'),
            reasonId: document.getElementById('reasonId'),
            reason: document.getElementById('reason'),
            stopPaymentDate: document.getElementById('stopPaymentDate'),
            instructionGivenBy: document.getElementById('instructionGivenBy'),

            // Search Buttons
            branchSearch: document.getElementById('branchSearch'),
            accountSearch: document.getElementById('accountSearch'),
            requestRefSearch: document.getElementById('requestRefSearch'),

            // Grid
            gridBody: document.getElementById('stopPaymentGridBody'),

            // Action Buttons
            btnView: document.getElementById('btnView'),
            btnAdd: document.getElementById('btnAdd'),
            btnEdit: document.getElementById('btnEdit'),
            btnDelete: document.getElementById('btnDelete'),
            btnSave: document.getElementById('btnSave')
        };
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Search Buttons
        elements.branchSearch.addEventListener('click', handleBranchSearch);
        elements.accountSearch.addEventListener('click', handleAccountSearch);
        elements.requestRefSearch.addEventListener('click', handleRequestRefSearch);

        // Dropdown Changes
        elements.paymentType.addEventListener('change', handlePaymentTypeChange);
        elements.reasonId.addEventListener('change', handleReasonChange);

        // Action Buttons
        elements.btnView.addEventListener('click', handleView);
        elements.btnAdd.addEventListener('click', handleAdd);
        elements.btnEdit.addEventListener('click', handleEdit);
        elements.btnDelete.addEventListener('click', handleDelete);
        elements.btnSave.addEventListener('click', handleSave);

        // Input Validation
        elements.chequeStart.addEventListener('input', validateNumericInput);
        elements.chequeEnd.addEventListener('input', validateNumericInput);
        elements.chequeAmount.addEventListener('input', validateNumericInput);

        // Grid Row Selection
        elements.gridBody.addEventListener('click', handleGridRowClick);
    }

    /**
     * Populate dropdown options
     */
    function populateDropdowns() {
        // Populate Reason ID dropdown
        elements.reasonId.innerHTML = '<option value="">--Select--</option>';
        state.reasons.forEach(reason => {
            const option = document.createElement('option');
            option.value = reason.id;
            option.textContent = reason.id;
            elements.reasonId.appendChild(option);
        });

        // Populate Cheque Date dropdown (example dates)
        elements.chequeDate.innerHTML = '<option value="">--Select--</option>';
        const today = new Date();
        for (let i = 0; i < 30; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const option = document.createElement('option');
            option.value = dateStr;
            option.textContent = dateStr;
            elements.chequeDate.appendChild(option);
        }
    }

    /**
     * Handle branch search
     */
    function handleBranchSearch() {
        const branchId = prompt('Enter Branch ID:');
        if (branchId) {
            const branch = state.branches.find(b => b.id === branchId);
            if (branch) {
                elements.branchId.value = branch.id;
                document.querySelector('.branch-name').textContent = branch.name;
            } else {
                alert('Branch not found');
            }
        }
    }

    /**
     * Handle account search
     */
    function handleAccountSearch() {
        const accountId = prompt('Enter Account ID:');
        if (accountId) {
            elements.accountId.value = accountId;
            // Simulate loading account data
            loadAccountData(accountId);
        }
    }

    /**
     * Handle request reference search
     */
    function handleRequestRefSearch() {
        const refNo = prompt('Enter Request Reference Number:');
        if (refNo) {
            elements.requestRefNo.value = refNo;
            // Simulate loading request data
            loadRequestData(refNo);
        }
    }

    /**
     * Load account data (simulated)
     */
    function loadAccountData(accountId) {
        console.log('Loading account data for:', accountId);
        // Simulate API call
        // This would typically fetch account details from the server
    }

    /**
     * Load request data (simulated)
     */
    function loadRequestData(refNo) {
        console.log('Loading request data for:', refNo);
        // Simulate API call
        // This would typically fetch request details from the server
    }

    /**
     * Handle payment type change
     */
    function handlePaymentTypeChange() {
        const paymentType = elements.paymentType.value;
        console.log('Payment type changed to:', paymentType);
        // Adjust form behavior based on payment type
        if (paymentType === 'VOID') {
            // Enable/disable relevant fields for VOID
        } else if (paymentType === 'STOP') {
            // Enable/disable relevant fields for STOP
        }
    }

    /**
     * Handle reason change
     */
    function handleReasonChange() {
        const reasonId = elements.reasonId.value;
        if (reasonId) {
            const reason = state.reasons.find(r => r.id === reasonId);
            if (reason) {
                elements.reason.value = reason.name;
            }
        } else {
            elements.reason.value = '';
        }
    }

    /**
     * Validate numeric input
     */
    function validateNumericInput(e) {
        const value = e.target.value;
        e.target.value = value.replace(/[^0-9.]/g, '');
    }

    /**
     * Handle View button click
     */
    function handleView() {
        if (state.currentRecord) {
            alert('Viewing record:\n' + JSON.stringify(state.currentRecord, null, 2));
        } else {
            alert('Please select a record from the grid to view.');
        }
    }

    /**
     * Handle Add button click
     */
    function handleAdd() {
        if (!validateForm()) {
            return;
        }

        const newRecord = {
            prefix: elements.paymentType.value,
            start: elements.chequeStart.value,
            end: elements.chequeEnd.value,
            chequeDate: elements.chequeDate.value,
            reason: elements.reason.value,
            stopDate: elements.stopPaymentDate.value,
            amount: elements.chequeAmount.value,
            instructionGivenBy: elements.instructionGivenBy.value
        };

        state.stopPaymentData.push(newRecord);
        renderGrid();
        clearForm();
        alert('Record added successfully!');
    }

    /**
     * Handle Edit button click
     */
    function handleEdit() {
        if (!state.currentRecord) {
            alert('Please select a record from the grid to edit.');
            return;
        }

        state.isEditMode = true;
        populateFormWithRecord(state.currentRecord);
        alert('Record loaded for editing. Modify the fields and click Save to save changes.');
    }

    /**
     * Handle Delete button click
     */
    function handleDelete() {
        if (!state.currentRecord) {
            alert('Please select a record from the grid to delete.');
            return;
        }

        if (confirm('Are you sure you want to delete this record?')) {
            const index = state.stopPaymentData.indexOf(state.currentRecord);
            if (index > -1) {
                state.stopPaymentData.splice(index, 1);
                renderGrid();
                clearForm();
                alert('Record deleted successfully!');
            }
        }
    }

    /**
     * Handle Save button click
     */
    function handleSave() {
        if (!validateForm()) {
            return;
        }

        if (state.isEditMode && state.currentRecord) {
            // Update existing record
            const index = state.stopPaymentData.indexOf(state.currentRecord);
            if (index > -1) {
                state.stopPaymentData[index] = {
                    prefix: elements.paymentType.value,
                    start: elements.chequeStart.value,
                    end: elements.chequeEnd.value,
                    chequeDate: elements.chequeDate.value,
                    reason: elements.reason.value,
                    stopDate: elements.stopPaymentDate.value,
                    amount: elements.chequeAmount.value,
                    instructionGivenBy: elements.instructionGivenBy.value
                };
                renderGrid();
                clearForm();
                alert('Record updated successfully!');
            }
        } else {
            // Add new record
            const newRecord = {
                prefix: elements.paymentType.value,
                start: elements.chequeStart.value,
                end: elements.chequeEnd.value,
                chequeDate: elements.chequeDate.value,
                reason: elements.reason.value,
                stopDate: elements.stopPaymentDate.value,
                amount: elements.chequeAmount.value,
                instructionGivenBy: elements.instructionGivenBy.value
            };

            state.stopPaymentData.push(newRecord);
            renderGrid();
            clearForm();
            alert('Record saved successfully!');
        }
    }

    /**
     * Validate form fields
     */
    function validateForm() {
        const requiredFields = [
            { field: elements.paymentType, name: 'Payment Type' },
            { field: elements.chequeStart, name: 'Cheque Start' }
        ];

        for (const item of requiredFields) {
            if (!item.field.value.trim()) {
                alert(`Please enter ${item.name}`);
                item.field.focus();
                return false;
            }
        }

        return true;
    }

    /**
     * Populate form with selected record
     */
    function populateFormWithRecord(record) {
        elements.paymentType.value = record.prefix;
        elements.chequeStart.value = record.start;
        elements.chequeEnd.value = record.end;
        elements.chequeDate.value = record.chequeDate;
        elements.reason.value = record.reason;
        elements.stopPaymentDate.value = record.stopDate;
        elements.chequeAmount.value = record.amount;
        elements.instructionGivenBy.value = record.instructionGivenBy;
    }

    /**
     * Clear form fields
     */
    function clearForm() {
        elements.paymentType.value = 'VOID';
        elements.chequeStart.value = '';
        elements.chequeEnd.value = '';
        elements.chequeDate.value = '';
        elements.chequeAmount.value = '';
        elements.reasonId.value = '';
        elements.reason.value = '';
        elements.stopPaymentDate.value = '';
        elements.instructionGivenBy.value = '';
        state.isEditMode = false;
        state.currentRecord = null;
    }

    /**
     * Render data grid
     */
    function renderGrid() {
        if (state.stopPaymentData.length === 0) {
            elements.gridBody.innerHTML = `
                <tr class="no-records">
                    <td colspan="8">No records to display.</td>
                </tr>
            `;
            return;
        }

        let html = '';
        state.stopPaymentData.forEach((record, index) => {
            html += `
                <tr data-index="${index}">
                    <td>${record.prefix || ''}</td>
                    <td>${record.start || ''}</td>
                    <td>${record.end || ''}</td>
                    <td>${record.chequeDate || ''}</td>
                    <td>${record.reason || ''}</td>
                    <td>${record.stopDate || ''}</td>
                    <td>${record.amount || ''}</td>
                    <td>${record.instructionGivenBy || ''}</td>
                </tr>
            `;
        });

        elements.gridBody.innerHTML = html;
    }

    /**
     * Handle grid row click
     */
    function handleGridRowClick(e) {
        const row = e.target.closest('tr[data-index]');
        if (!row) return;

        // Remove previous selection
        document.querySelectorAll('.data-grid tbody tr').forEach(r => {
            r.classList.remove('selected');
        });

        // Add selection to clicked row
        row.classList.add('selected');

        // Store selected record
        const index = parseInt(row.dataset.index);
        state.currentRecord = state.stopPaymentData[index];
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
