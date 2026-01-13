// Workflow Type - Main JavaScript

// DOM Elements - Buttons
const viewBtn = document.getElementById('viewBtn');
const addBtn = document.getElementById('addBtn');
const editBtn = document.getElementById('editBtn');
const deleteBtn = document.getElementById('deleteBtn');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Form Elements
const workflowTypeId = document.getElementById('workflowTypeId');
const description = document.getElementById('description');
const validFrom = document.getElementById('validFrom');
const validTo = document.getElementById('validTo');
const module = document.getElementById('module');
const noOfGuarantors = document.getElementById('noOfGuarantors');
const enforceMakerChecker = document.getElementById('enforceMakerChecker');

// Search Button
const searchWorkflowBtn = document.getElementById('searchWorkflowBtn');

// Behind The Scene Elements
const createdBy = document.getElementById('createdBy');
const modifiedBy = document.getElementById('modifiedBy');
const supervisedBy = document.getElementById('supervisedBy');
const createdOn = document.getElementById('createdOn');
const modifiedOn = document.getElementById('modifiedOn');
const supervisedOn = document.getElementById('supervisedOn');

// Sidebar Menu Items
const menuItems = document.querySelectorAll('.menu-item');

// State
let isEditMode = false;
let currentWorkflow = null;
let activeWorkflowType = 'dataentry';

// Event Listeners
viewBtn.addEventListener('click', viewWorkflow);
addBtn.addEventListener('click', addNewWorkflow);
editBtn.addEventListener('click', enableEdit);
deleteBtn.addEventListener('click', deleteWorkflow);
saveBtn.addEventListener('click', saveWorkflow);
cancelBtn.addEventListener('click', cancelOperation);
searchWorkflowBtn.addEventListener('click', searchWorkflow);

// Sidebar Menu Navigation
menuItems.forEach(item => {
    item.addEventListener('click', () => {
        // Remove active class from all items
        menuItems.forEach(i => i.classList.remove('active'));
        // Add active class to clicked item
        item.classList.add('active');
        
        activeWorkflowType = item.dataset.workflowType;
        loadWorkflowType(activeWorkflowType);
    });
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    disableEdit();
    loadWorkflowType('dataentry');
});

function loadWorkflowType(type) {
    // Hide all sections first
    const dataentrySection = document.getElementById('dataentrySection');
    const stageChecklistSection = document.getElementById('stageChecklistSection');
    const otherSections = document.getElementById('otherSections');
    
    if (dataentrySection) dataentrySection.style.display = 'none';
    if (stageChecklistSection) stageChecklistSection.style.display = 'none';
    if (otherSections) otherSections.style.display = 'none';
    
    // Show the appropriate section based on type
    if (type === 'dataentry') {
        if (dataentrySection) dataentrySection.style.display = 'block';
        // Clear form
        workflowTypeId.value = '';
        description.value = '';
        validFrom.value = '';
        validTo.value = '';
        module.value = '';
        noOfGuarantors.value = '';
        enforceMakerChecker.checked = false;
        clearAuditFields();
        currentWorkflow = null;
    } else if (type === 'stage-checklist') {
        if (stageChecklistSection) stageChecklistSection.style.display = 'block';
    } else if (type === 'stage-setting') {
        // Open modal for stage-setting
        openWorkflowStageSettingModal();
        return;
    } else if (type === 'verification') {
        // Open modal for verification fields
        openVerificationFieldsModal();
        return;
    } else if (type === 'contract-doc') {
        // Open modal for contract doc setting
        openContractDocSettingModal();
        return;
    } else if (type === 'workflow-fees') {
        // Open modal for workflow fees
        openWorkflowFeesModal();
        return;
    } else {
        // Other sections - show under development message
        if (otherSections) otherSections.style.display = 'block';
    }
    
    // Load data based on workflow type
    // In a real application, this would fetch data from backend
    console.log('Loading workflow type:', type);
}

function viewWorkflow() {
    if (!workflowTypeId.value.trim()) {
        showMessage('Please enter Workflow Type ID to view', 'warning');
        return;
    }

    // In a real application, this would fetch workflow from backend
    showMessage('Loading workflow...', 'info');
}

function addNewWorkflow() {
    isEditMode = true;
    currentWorkflow = null;
    
    // Clear form
    workflowTypeId.value = '';
    description.value = '';
    validFrom.value = '';
    validTo.value = '';
    module.value = '';
    noOfGuarantors.value = '';
    enforceMakerChecker.checked = false;
    
    // Clear audit fields
    clearAuditFields();
    
    // Enable editing
    workflowTypeId.disabled = false;
    description.disabled = false;
    validFrom.disabled = false;
    validTo.disabled = false;
    module.disabled = false;
    noOfGuarantors.disabled = false;
    enforceMakerChecker.disabled = false;
    
    // Update button states
    addBtn.disabled = true;
    editBtn.disabled = true;
    deleteBtn.disabled = true;
    viewBtn.disabled = true;
    saveBtn.disabled = false;
    
    workflowTypeId.focus();
    showMessage('Enter new workflow type details', 'info');
}

function enableEdit() {
    if (!currentWorkflow && !workflowTypeId.value.trim()) {
        showMessage('No workflow to edit. Click Add to create new workflow.', 'warning');
        return;
    }

    isEditMode = true;
    
    workflowTypeId.disabled = false;
    description.disabled = false;
    validFrom.disabled = false;
    validTo.disabled = false;
    module.disabled = false;
    noOfGuarantors.disabled = false;
    enforceMakerChecker.disabled = false;
    
    addBtn.disabled = true;
    editBtn.disabled = true;
    deleteBtn.disabled = true;
    viewBtn.disabled = true;
    saveBtn.disabled = false;
    
    showMessage('Edit mode enabled', 'info');
}

function disableEdit() {
    isEditMode = false;
    
    workflowTypeId.disabled = false;
    description.disabled = false;
    validFrom.disabled = false;
    validTo.disabled = false;
    module.disabled = false;
    noOfGuarantors.disabled = false;
    enforceMakerChecker.disabled = false;
    
    addBtn.disabled = false;
    editBtn.disabled = false;
    deleteBtn.disabled = false;
    viewBtn.disabled = false;
    saveBtn.disabled = true;
}

function deleteWorkflow() {
    if (!currentWorkflow && !workflowTypeId.value.trim()) {
        showMessage('No workflow to delete', 'warning');
        return;
    }

    if (confirm('Are you sure you want to delete this workflow type?')) {
        // In a real application, this would send delete request to backend
        
        // Clear form
        workflowTypeId.value = '';
        description.value = '';
        validFrom.value = '';
        validTo.value = '';
        module.value = '';
        noOfGuarantors.value = '';
        enforceMakerChecker.checked = false;
        clearAuditFields();
        currentWorkflow = null;
        
        showMessage('Workflow type deleted successfully', 'success');
    }
}

function saveWorkflow() {
    // Validate
    if (!workflowTypeId.value.trim()) {
        showMessage('Please enter Workflow Type ID', 'warning');
        workflowTypeId.focus();
        return;
    }

    if (!description.value.trim()) {
        showMessage('Please enter Description', 'warning');
        description.focus();
        return;
    }

    if (!module.value) {
        showMessage('Please select Module', 'warning');
        module.focus();
        return;
    }

    if (confirm('Save this workflow type?')) {
        // In a real application, this would save to backend
        const workflowData = {
            workflowTypeId: workflowTypeId.value,
            description: description.value,
            validFrom: validFrom.value,
            validTo: validTo.value,
            module: module.value,
            noOfGuarantors: noOfGuarantors.value,
            enforceMakerChecker: enforceMakerChecker.checked,
            workflowType: activeWorkflowType
        };

        console.log('Saving workflow:', workflowData);
        
        // Update audit fields (simulated)
        if (!currentWorkflow) {
            createdBy.value = 'Admin';
            createdOn.value = new Date().toLocaleString();
        }
        modifiedBy.value = 'Admin';
        modifiedOn.value = new Date().toLocaleString();
        
        currentWorkflow = workflowData;
        disableEdit();
        showMessage('Workflow type saved successfully', 'success');
    }
}

function cancelOperation() {
    if (isEditMode) {
        if (confirm('Discard changes?')) {
            disableEdit();
            showMessage('Operation cancelled', 'info');
        }
    } else {
        // Reset form
        workflowTypeId.value = '';
        description.value = '';
        validFrom.value = '';
        validTo.value = '';
        module.value = '';
        noOfGuarantors.value = '';
        enforceMakerChecker.checked = false;
        clearAuditFields();
        currentWorkflow = null;
        showMessage('Form reset', 'info');
    }
}

function searchWorkflow() {
    if (!workflowTypeId.value.trim()) {
        showMessage('Please enter Workflow Type ID', 'warning');
        return;
    }
    
    // Workflow search functionality - to be implemented with real data
    showMessage('Workflow search feature - connect to backend', 'info');
}

function clearAuditFields() {
    createdBy.value = '';
    modifiedBy.value = '';
    supervisedBy.value = '';
    createdOn.value = '';
    modifiedOn.value = '';
    supervisedOn.value = '';
}

function showMessage(message, type) {
    // Simple alert for now - can be replaced with toast notifications
    const icon = {
        success: '✓',
        error: '✗',
        info: 'ℹ'
    }[type] || 'ℹ';
    
    console.log(`${icon} ${message}`);
}

// Open Workflow Stage Checklist Modal
function openWorkflowStageChecklistModal() {
    // Check if we're in an iframe (inside dashboard modal)
    if (window.parent && window.parent !== window) {
        // We're inside dashboard, trigger modal from parent
        window.parent.postMessage({
            action: 'openModal',
            modalId: 'workflowStageChecklistModal'
        }, '*');
    } else {
        // Standalone - open in new window or show message
        window.open('workflow-stage-checklist.html', 'Workflow Stage Checklist', 'width=1200,height=800');
    }
}

// Open Workflow Stage Setting Modal
function openWorkflowStageSettingModal() {
    // Check if we're in an iframe (inside dashboard modal)
    if (window.parent && window.parent !== window) {
        // We're inside dashboard, trigger modal from parent
        window.parent.postMessage({
            action: 'openModal',
            modalId: 'workflowStageSettingModal'
        }, '*');
    } else {
        // Standalone - open in new window or show message
        window.open('workflow-stage-setting.html', 'Workflow Stage Setting', 'width=1200,height=800');
    }
}

// Open Verification Fields Modal
function openVerificationFieldsModal() {
    // Check if we're in an iframe (inside dashboard modal)
    if (window.parent && window.parent !== window) {
        // We're inside dashboard, trigger modal from parent
        window.parent.postMessage({
            action: 'openModal',
            modalId: 'verificationFieldsModal'
        }, '*');
    } else {
        // Standalone - open in new window or show message
        window.open('verification-fields.html', 'Verification Fields', 'width=1200,height=800');
    }
}

// Open Contract Doc Setting Modal
function openContractDocSettingModal() {
    // Check if we're in an iframe (inside dashboard modal)
    if (window.parent && window.parent !== window) {
        // We're inside dashboard, trigger modal from parent
        window.parent.postMessage({
            action: 'openModal',
            modalId: 'contractDocSettingModal'
        }, '*');
    } else {
        // Standalone - open in new window or show message
        window.open('contract-doc-setting.html', 'Contract Document Setting', 'width=1200,height=800');
    }
}

// Open Workflow Fees Modal
function openWorkflowFeesModal() {
    // Check if we're in an iframe (inside dashboard modal)
    if (window.parent && window.parent !== window) {
        // We're inside dashboard, trigger modal from parent
        window.parent.postMessage({
            action: 'openModal',
            modalId: 'workflowFeesModal'
        }, '*');
    } else {
        // Standalone - open in new window or show message
        window.open('workflow-fees.html', 'Workflow Fees', 'width=1200,height=800');
    }
}
        window.open('workflow-stage-checklist.html', 'Workflow Stage Checklist', 'width=1200,height=800');
    }
}
        warning: '⚠',
        info: 'ℹ'
    };

    alert(`${icon[type] || ''} ${message}`);
}
