// Exit Types Module - JavaScript
(function() {
    'use strict';

    // State Management
    let currentExitType = null;
    let isEditMode = false;

    // DOM Elements
    const elements = {
        // Status Message
        statusMessage: document.getElementById('statusMessage'),
        statusText: document.getElementById('statusText'),
        statusClose: document.getElementById('statusClose'),

        // Exit Type ID
        exitTypeId: document.getElementById('exitTypeId'),
        exitTypeName: document.getElementById('exitTypeName'),
        btnSearchExitType: document.getElementById('btnSearchExitType'),

        // Allow Reinstatement Checkboxes
        chkReinstatementDenied: document.getElementById('chkReinstatementDenied'),
        chkReinstatementApproved: document.getElementById('chkReinstatementApproved'),
        chkReinstatementRejected: document.getElementById('chkReinstatementRejected'),
        chkReinstatementReversed: document.getElementById('chkReinstatementReversed'),

        // Allow Reinstatement Days Inputs
        daysReinstatementDenied: document.getElementById('daysReinstatementDenied'),
        daysReinstatementApproved: document.getElementById('daysReinstatementApproved'),
        daysReinstatementRejected: document.getElementById('daysReinstatementRejected'),
        daysReinstatementReversed: document.getElementById('daysReinstatementReversed'),

        // On Exit Checkboxes
        chkOnExitDenied: document.getElementById('chkOnExitDenied'),
        chkOnExitApproved: document.getElementById('chkOnExitApproved'),
        chkOnExitRejected: document.getElementById('chkOnExitRejected'),
        chkOnExitReversed: document.getElementById('chkOnExitReversed'),

        // On Loan Outstanding Checkboxes
        chkLoanDenied: document.getElementById('chkLoanDenied'),
        chkLoanApproved: document.getElementById('chkLoanApproved'),
        chkLoanRejected: document.getElementById('chkLoanRejected'),
        chkLoanReversed: document.getElementById('chkLoanReversed'),

        // On Loan Outstanding Values
        valueLoanDenied: document.getElementById('valueLoanDenied'),
        valueLoanApproved: document.getElementById('valueLoanApproved'),
        valueLoanRejected: document.getElementById('valueLoanRejected'),
        valueLoanReversed: document.getElementById('valueLoanReversed'),

        // On Loan Outstanding Rule Selects
        ruleLoanDenied: document.getElementById('ruleLoanDenied'),
        ruleLoanApproved: document.getElementById('ruleLoanApproved'),
        ruleLoanRejected: document.getElementById('ruleLoanRejected'),
        ruleLoanReversed: document.getElementById('ruleLoanReversed'),

        // Behind The Scene - Current Year
        currentYearNoOfExitTypes: document.getElementById('currentYearNoOfExitTypes'),
        currentYearNoOfMembers: document.getElementById('currentYearNoOfMembers'),
        currentYearNoOfReinstatement: document.getElementById('currentYearNoOfReinstatement'),

        // Behind The Scene - Previous Year
        previousYearNoOfExitTypes: document.getElementById('previousYearNoOfExitTypes'),
        previousYearNoOfMembers: document.getElementById('previousYearNoOfMembers'),
        previousYearNoOfReinstatement: document.getElementById('previousYearNoOfReinstatement'),

        // Action Buttons
        btnView: document.getElementById('btnView'),
        btnAdd: document.getElementById('btnAdd'),
        btnEdit: document.getElementById('btnEdit'),
        btnDelete: document.getElementById('btnDelete'),
        btnSave: document.getElementById('btnSave')
    };

    // Initialize Module
    function init() {
        attachEventListeners();
        setInitialState();
        loadBehindTheSceneData();
    }

    // Attach Event Listeners
    function attachEventListeners() {
        // Status Message Close
        if (elements.statusClose) {
            elements.statusClose.addEventListener('click', hideStatusMessage);
        }

        // Exit Type Search
        if (elements.btnSearchExitType) {
            elements.btnSearchExitType.addEventListener('click', handleSearchExitType);
        }

        if (elements.exitTypeId) {
            elements.exitTypeId.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    handleSearchExitType();
                }
            });
        }

        // Checkbox Enable/Disable Logic
        setupCheckboxToggles();

        // Action Buttons
        if (elements.btnView) elements.btnView.addEventListener('click', handleView);
        if (elements.btnAdd) elements.btnAdd.addEventListener('click', handleAdd);
        if (elements.btnEdit) elements.btnEdit.addEventListener('click', handleEdit);
        if (elements.btnDelete) elements.btnDelete.addEventListener('click', handleDelete);
        if (elements.btnSave) elements.btnSave.addEventListener('click', handleSave);
    }

    // Setup checkbox toggle logic
    function setupCheckboxToggles() {
        // Allow Reinstatement checkboxes enable/disable days inputs
        setupCheckboxInputPair(elements.chkReinstatementDenied, elements.daysReinstatementDenied);
        setupCheckboxInputPair(elements.chkReinstatementApproved, elements.daysReinstatementApproved);
        setupCheckboxInputPair(elements.chkReinstatementRejected, elements.daysReinstatementRejected);
        setupCheckboxInputPair(elements.chkReinstatementReversed, elements.daysReinstatementReversed);

        // On Loan Outstanding checkboxes enable/disable value and rule selects
        setupCheckboxMultiInputPair(elements.chkLoanDenied, [elements.valueLoanDenied, elements.ruleLoanDenied]);
        setupCheckboxMultiInputPair(elements.chkLoanApproved, [elements.valueLoanApproved, elements.ruleLoanApproved]);
        setupCheckboxMultiInputPair(elements.chkLoanRejected, [elements.valueLoanRejected, elements.ruleLoanRejected]);
        setupCheckboxMultiInputPair(elements.chkLoanReversed, [elements.valueLoanReversed, elements.ruleLoanReversed]);
    }

    // Setup single checkbox-input pair
    function setupCheckboxInputPair(checkbox, input) {
        if (checkbox && input) {
            checkbox.addEventListener('change', function() {
                input.disabled = !checkbox.checked;
                if (!checkbox.checked) {
                    input.value = '';
                }
            });
        }
    }

    // Setup checkbox with multiple inputs
    function setupCheckboxMultiInputPair(checkbox, inputs) {
        if (checkbox && inputs.length > 0) {
            checkbox.addEventListener('change', function() {
                inputs.forEach(input => {
                    if (input) {
                        input.disabled = !checkbox.checked;
                        if (!checkbox.checked) {
                            input.value = '';
                        }
                    }
                });
            });
        }
    }

    // Set Initial State
    function setInitialState() {
        setFormEditable(false);
        if (elements.btnSave) elements.btnSave.disabled = true;
        if (elements.btnEdit) elements.btnEdit.disabled = true;
        if (elements.btnDelete) elements.btnDelete.disabled = true;

        // Disable all dependent inputs initially
        disableAllDependentInputs();
    }

    // Disable all dependent inputs
    function disableAllDependentInputs() {
        // Days inputs
        [elements.daysReinstatementDenied, elements.daysReinstatementApproved, 
         elements.daysReinstatementRejected, elements.daysReinstatementReversed].forEach(el => {
            if (el) el.disabled = true;
        });

        // Loan outstanding inputs
        [elements.valueLoanDenied, elements.valueLoanApproved, elements.valueLoanRejected, elements.valueLoanReversed,
         elements.ruleLoanDenied, elements.ruleLoanApproved, elements.ruleLoanRejected, elements.ruleLoanReversed].forEach(el => {
            if (el) el.disabled = true;
        });
    }

    // Handle Search Exit Type
    function handleSearchExitType() {
        const exitTypeId = elements.exitTypeId?.value.trim();
        
        if (!exitTypeId) {
            showStatusMessage('Please enter an Exit Type ID', 'error');
            return;
        }

        // Simulate API call - Replace with actual API call
        setTimeout(() => {
            // Mock data for demonstration
            const mockData = {
                id: exitTypeId,
                name: 'Exit Type ' + exitTypeId,
                reinstatement: {
                    denied: { enabled: true, days: 30 },
                    approved: { enabled: false, days: 0 },
                    rejected: { enabled: true, days: 15 },
                    reversed: { enabled: false, days: 0 }
                },
                onExit: {
                    denied: true,
                    approved: false,
                    rejected: true,
                    reversed: false
                },
                onLoanOutstanding: {
                    denied: { enabled: true, value: 1000, rule: 'write-off' },
                    approved: { enabled: false, value: 0, rule: '' },
                    rejected: { enabled: true, value: 500, rule: 'provision' },
                    reversed: { enabled: false, value: 0, rule: '' }
                }
            };

            loadExitTypeData(mockData);
            showStatusMessage('Exit Type loaded successfully', 'success');
        }, 300);
    }

    // Load Exit Type Data into Form
    function loadExitTypeData(data) {
        currentExitType = data;

        // Set Exit Type Name
        if (elements.exitTypeName) elements.exitTypeName.value = data.name;

        // Set Reinstatement Data
        if (elements.chkReinstatementDenied) elements.chkReinstatementDenied.checked = data.reinstatement.denied.enabled;
        if (elements.daysReinstatementDenied) {
            elements.daysReinstatementDenied.value = data.reinstatement.denied.days;
            elements.daysReinstatementDenied.disabled = !data.reinstatement.denied.enabled;
        }

        if (elements.chkReinstatementApproved) elements.chkReinstatementApproved.checked = data.reinstatement.approved.enabled;
        if (elements.daysReinstatementApproved) {
            elements.daysReinstatementApproved.value = data.reinstatement.approved.days;
            elements.daysReinstatementApproved.disabled = !data.reinstatement.approved.enabled;
        }

        if (elements.chkReinstatementRejected) elements.chkReinstatementRejected.checked = data.reinstatement.rejected.enabled;
        if (elements.daysReinstatementRejected) {
            elements.daysReinstatementRejected.value = data.reinstatement.rejected.days;
            elements.daysReinstatementRejected.disabled = !data.reinstatement.rejected.enabled;
        }

        if (elements.chkReinstatementReversed) elements.chkReinstatementReversed.checked = data.reinstatement.reversed.enabled;
        if (elements.daysReinstatementReversed) {
            elements.daysReinstatementReversed.value = data.reinstatement.reversed.days;
            elements.daysReinstatementReversed.disabled = !data.reinstatement.reversed.enabled;
        }

        // Set On Exit Data
        if (elements.chkOnExitDenied) elements.chkOnExitDenied.checked = data.onExit.denied;
        if (elements.chkOnExitApproved) elements.chkOnExitApproved.checked = data.onExit.approved;
        if (elements.chkOnExitRejected) elements.chkOnExitRejected.checked = data.onExit.rejected;
        if (elements.chkOnExitReversed) elements.chkOnExitReversed.checked = data.onExit.reversed;

        // Set On Loan Outstanding Data
        if (elements.chkLoanDenied) elements.chkLoanDenied.checked = data.onLoanOutstanding.denied.enabled;
        if (elements.valueLoanDenied) {
            elements.valueLoanDenied.value = data.onLoanOutstanding.denied.value;
            elements.valueLoanDenied.disabled = !data.onLoanOutstanding.denied.enabled;
        }
        if (elements.ruleLoanDenied) {
            elements.ruleLoanDenied.value = data.onLoanOutstanding.denied.rule;
            elements.ruleLoanDenied.disabled = !data.onLoanOutstanding.denied.enabled;
        }

        if (elements.chkLoanApproved) elements.chkLoanApproved.checked = data.onLoanOutstanding.approved.enabled;
        if (elements.valueLoanApproved) {
            elements.valueLoanApproved.value = data.onLoanOutstanding.approved.value;
            elements.valueLoanApproved.disabled = !data.onLoanOutstanding.approved.enabled;
        }
        if (elements.ruleLoanApproved) {
            elements.ruleLoanApproved.value = data.onLoanOutstanding.approved.rule;
            elements.ruleLoanApproved.disabled = !data.onLoanOutstanding.approved.enabled;
        }

        if (elements.chkLoanRejected) elements.chkLoanRejected.checked = data.onLoanOutstanding.rejected.enabled;
        if (elements.valueLoanRejected) {
            elements.valueLoanRejected.value = data.onLoanOutstanding.rejected.value;
            elements.valueLoanRejected.disabled = !data.onLoanOutstanding.rejected.enabled;
        }
        if (elements.ruleLoanRejected) {
            elements.ruleLoanRejected.value = data.onLoanOutstanding.rejected.rule;
            elements.ruleLoanRejected.disabled = !data.onLoanOutstanding.rejected.enabled;
        }

        if (elements.chkLoanReversed) elements.chkLoanReversed.checked = data.onLoanOutstanding.reversed.enabled;
        if (elements.valueLoanReversed) {
            elements.valueLoanReversed.value = data.onLoanOutstanding.reversed.value;
            elements.valueLoanReversed.disabled = !data.onLoanOutstanding.reversed.enabled;
        }
        if (elements.ruleLoanReversed) {
            elements.ruleLoanReversed.value = data.onLoanOutstanding.reversed.rule;
            elements.ruleLoanReversed.disabled = !data.onLoanOutstanding.reversed.enabled;
        }

        // Enable Edit and Delete buttons
        if (elements.btnEdit) elements.btnEdit.disabled = false;
        if (elements.btnDelete) elements.btnDelete.disabled = false;
    }

    // Load Behind The Scene Data
    function loadBehindTheSceneData() {
        // Simulate API call - Replace with actual API call
        setTimeout(() => {
            // Mock statistics
            const stats = {
                currentYear: {
                    exitTypes: 12,
                    members: 145,
                    reinstatements: 23
                },
                previousYear: {
                    exitTypes: 10,
                    members: 132,
                    reinstatements: 18
                }
            };

            if (elements.currentYearNoOfExitTypes) elements.currentYearNoOfExitTypes.value = stats.currentYear.exitTypes;
            if (elements.currentYearNoOfMembers) elements.currentYearNoOfMembers.value = stats.currentYear.members;
            if (elements.currentYearNoOfReinstatement) elements.currentYearNoOfReinstatement.value = stats.currentYear.reinstatements;

            if (elements.previousYearNoOfExitTypes) elements.previousYearNoOfExitTypes.value = stats.previousYear.exitTypes;
            if (elements.previousYearNoOfMembers) elements.previousYearNoOfMembers.value = stats.previousYear.members;
            if (elements.previousYearNoOfReinstatement) elements.previousYearNoOfReinstatement.value = stats.previousYear.reinstatements;
        }, 500);
    }

    // Handle View
    function handleView() {
        if (!currentExitType) {
            showStatusMessage('Please search and load an Exit Type first', 'error');
            return;
        }

        setFormEditable(false);
        if (elements.btnSave) elements.btnSave.disabled = true;
        isEditMode = false;
        showStatusMessage('Viewing Exit Type in read-only mode', 'info');
    }

    // Handle Add
    function handleAdd() {
        clearForm();
        setFormEditable(true);
        if (elements.btnSave) elements.btnSave.disabled = false;
        if (elements.btnEdit) elements.btnEdit.disabled = true;
        if (elements.btnDelete) elements.btnDelete.disabled = true;
        isEditMode = false;
        currentExitType = null;
        
        // Focus on Exit Type ID
        if (elements.exitTypeId) elements.exitTypeId.focus();
        
        showStatusMessage('Add new Exit Type - Fill in the details and click Save', 'info');
    }

    // Handle Edit
    function handleEdit() {
        if (!currentExitType) {
            showStatusMessage('Please search and load an Exit Type first', 'error');
            return;
        }

        setFormEditable(true);
        if (elements.btnSave) elements.btnSave.disabled = false;
        isEditMode = true;
        showStatusMessage('Edit mode enabled - Modify the details and click Save', 'info');
    }

    // Handle Delete
    function handleDelete() {
        if (!currentExitType) {
            showStatusMessage('Please search and load an Exit Type first', 'error');
            return;
        }

        if (confirm(`Are you sure you want to delete Exit Type "${currentExitType.name}"?`)) {
            // Simulate API call - Replace with actual API call
            setTimeout(() => {
                showStatusMessage('Exit Type deleted successfully', 'success');
                clearForm();
                setInitialState();
                currentExitType = null;
            }, 300);
        }
    }

    // Handle Save
    function handleSave() {
        if (!validateForm()) {
            return;
        }

        const formData = collectFormData();

        // Simulate API call - Replace with actual API call
        setTimeout(() => {
            const action = isEditMode ? 'updated' : 'created';
            showStatusMessage(`Exit Type ${action} successfully`, 'success');
            
            currentExitType = formData;
            setFormEditable(false);
            if (elements.btnSave) elements.btnSave.disabled = true;
            if (elements.btnEdit) elements.btnEdit.disabled = false;
            if (elements.btnDelete) elements.btnDelete.disabled = false;
            isEditMode = false;
        }, 300);
    }

    // Validate Form
    function validateForm() {
        const exitTypeId = elements.exitTypeId?.value.trim();
        const exitTypeName = elements.exitTypeName?.value.trim();

        if (!exitTypeId) {
            showStatusMessage('Exit Type ID is required', 'error');
            elements.exitTypeId?.focus();
            return false;
        }

        if (!exitTypeName) {
            showStatusMessage('Exit Type Name is required', 'error');
            elements.exitTypeName?.focus();
            return false;
        }

        return true;
    }

    // Collect Form Data
    function collectFormData() {
        return {
            id: elements.exitTypeId?.value.trim(),
            name: elements.exitTypeName?.value.trim(),
            reinstatement: {
                denied: { 
                    enabled: elements.chkReinstatementDenied?.checked || false, 
                    days: parseInt(elements.daysReinstatementDenied?.value) || 0 
                },
                approved: { 
                    enabled: elements.chkReinstatementApproved?.checked || false, 
                    days: parseInt(elements.daysReinstatementApproved?.value) || 0 
                },
                rejected: { 
                    enabled: elements.chkReinstatementRejected?.checked || false, 
                    days: parseInt(elements.daysReinstatementRejected?.value) || 0 
                },
                reversed: { 
                    enabled: elements.chkReinstatementReversed?.checked || false, 
                    days: parseInt(elements.daysReinstatementReversed?.value) || 0 
                }
            },
            onExit: {
                denied: elements.chkOnExitDenied?.checked || false,
                approved: elements.chkOnExitApproved?.checked || false,
                rejected: elements.chkOnExitRejected?.checked || false,
                reversed: elements.chkOnExitReversed?.checked || false
            },
            onLoanOutstanding: {
                denied: { 
                    enabled: elements.chkLoanDenied?.checked || false, 
                    value: parseFloat(elements.valueLoanDenied?.value) || 0,
                    rule: elements.ruleLoanDenied?.value || ''
                },
                approved: { 
                    enabled: elements.chkLoanApproved?.checked || false, 
                    value: parseFloat(elements.valueLoanApproved?.value) || 0,
                    rule: elements.ruleLoanApproved?.value || ''
                },
                rejected: { 
                    enabled: elements.chkLoanRejected?.checked || false, 
                    value: parseFloat(elements.valueLoanRejected?.value) || 0,
                    rule: elements.ruleLoanRejected?.value || ''
                },
                reversed: { 
                    enabled: elements.chkLoanReversed?.checked || false, 
                    value: parseFloat(elements.valueLoanReversed?.value) || 0,
                    rule: elements.ruleLoanReversed?.value || ''
                }
            }
        };
    }

    // Clear Form
    function clearForm() {
        // Clear Exit Type fields
        if (elements.exitTypeId) elements.exitTypeId.value = '';
        if (elements.exitTypeName) elements.exitTypeName.value = '';

        // Clear Reinstatement checkboxes and inputs
        [elements.chkReinstatementDenied, elements.chkReinstatementApproved, 
         elements.chkReinstatementRejected, elements.chkReinstatementReversed].forEach(cb => {
            if (cb) cb.checked = false;
        });

        [elements.daysReinstatementDenied, elements.daysReinstatementApproved, 
         elements.daysReinstatementRejected, elements.daysReinstatementReversed].forEach(input => {
            if (input) {
                input.value = '';
                input.disabled = true;
            }
        });

        // Clear On Exit checkboxes
        [elements.chkOnExitDenied, elements.chkOnExitApproved, 
         elements.chkOnExitRejected, elements.chkOnExitReversed].forEach(cb => {
            if (cb) cb.checked = false;
        });

        // Clear On Loan Outstanding checkboxes and inputs
        [elements.chkLoanDenied, elements.chkLoanApproved, 
         elements.chkLoanRejected, elements.chkLoanReversed].forEach(cb => {
            if (cb) cb.checked = false;
        });

        [elements.valueLoanDenied, elements.valueLoanApproved, elements.valueLoanRejected, elements.valueLoanReversed,
         elements.ruleLoanDenied, elements.ruleLoanApproved, elements.ruleLoanRejected, elements.ruleLoanReversed].forEach(input => {
            if (input) {
                input.value = '';
                input.disabled = true;
            }
        });
    }

    // Set Form Editable
    function setFormEditable(editable) {
        const formControls = [
            elements.exitTypeId,
            elements.exitTypeName,
            elements.chkReinstatementDenied,
            elements.chkReinstatementApproved,
            elements.chkReinstatementRejected,
            elements.chkReinstatementReversed,
            elements.chkOnExitDenied,
            elements.chkOnExitApproved,
            elements.chkOnExitRejected,
            elements.chkOnExitReversed,
            elements.chkLoanDenied,
            elements.chkLoanApproved,
            elements.chkLoanRejected,
            elements.chkLoanReversed
        ];

        formControls.forEach(control => {
            if (control) {
                control.disabled = !editable;
            }
        });

        // Enable/disable dependent inputs based on checkbox state
        if (!editable) {
            disableAllDependentInputs();
        } else {
            // Re-evaluate dependent inputs based on current checkbox state
            setupCheckboxToggles();
        }
    }

    // Show Status Message
    function showStatusMessage(message, type = 'info') {
        if (!elements.statusMessage || !elements.statusText) return;

        elements.statusText.textContent = message;
        elements.statusMessage.className = `status ${type}`;
        elements.statusMessage.classList.remove('hidden');

        // Auto-hide after 5 seconds for success messages
        if (type === 'success') {
            setTimeout(hideStatusMessage, 5000);
        }
    }

    // Hide Status Message
    function hideStatusMessage() {
        if (elements.statusMessage) {
            elements.statusMessage.classList.add('hidden');
        }
    }

    // Initialize on DOM Content Loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
