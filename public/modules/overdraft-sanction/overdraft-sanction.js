// Overdraft Sanction - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize navigation
    initNavigation();
    
    // Initialize form interactions
    initFormInteractions();
    
    // Initialize modals
    initModals();
});

// Navigation System
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const navToggle = document.querySelector('.nav-toggle');
    const navItemsContainer = document.querySelector('.nav-items');
    const formSections = document.querySelectorAll('.form-section');
    
    // Toggle navigation collapse
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            this.classList.toggle('collapsed');
            navItemsContainer.classList.toggle('hidden');
        });
    }
    
    // Handle section navigation
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const targetSection = this.getAttribute('data-section');
            const modalAction = this.getAttribute('data-action');
            
            // If it's a modal action, handle it differently
            if (modalAction === 'open-interest-rates-modal') {
                openInterestRatesModal();
                return;
            }
            
            if (!targetSection) return;
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Update nav toggle label
            const label = this.querySelector('span').textContent;
            if (navToggle) {
                navToggle.querySelector('.nav-toggle-label').textContent = label;
            }
            
            // Show target section, hide others
            formSections.forEach(section => {
                if (section.getAttribute('data-section') === targetSection) {
                    section.classList.remove('hidden');
                } else {
                    section.classList.add('hidden');
                }
            });
        });
    });
}

// Initialize Modals
function initModals() {
    const interestRatesModal = document.getElementById('interestRatesModal');
    const modalClose = interestRatesModal?.querySelector('.modal-close');
    
    // Close modal on X button
    if (modalClose) {
        modalClose.addEventListener('click', function() {
            closeInterestRatesModal();
        });
    }
    
    // Close modal on overlay click
    if (interestRatesModal) {
        interestRatesModal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeInterestRatesModal();
            }
        });
    }
    
    // Close modal on Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeInterestRatesModal();
        }
    });
}

// Open Interest Rates Modal
function openInterestRatesModal() {
    const modal = document.getElementById('interestRatesModal');
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

// Close Interest Rates Modal
function closeInterestRatesModal() {
    const modal = document.getElementById('interestRatesModal');
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

// Form Interactions
function initFormInteractions() {
    // Action buttons
    const actionBtns = document.querySelectorAll('.action-btn');
    
    actionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.getAttribute('data-action');
            handleAction(action);
        });
    });
    
    // Search buttons
    const searchBtns = document.querySelectorAll('.btn-inline-search');
    searchBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            console.log('Search clicked');
            // Add search modal logic here
        });
    });
}

// Handle action button clicks
function handleAction(action) {
    switch(action) {
        case 'view':
            enableViewMode();
            break;
        case 'edit':
            enableEditMode();
            break;
        case 'save':
            saveSanction();
            break;
        case 'sanction':
            sanctionApplication();
            break;
        case 'reject':
            rejectApplication();
            break;
        case 'cancel':
            cancelOperation();
            break;
        default:
            console.log('Unknown action:', action);
    }
}

// Enable view mode (read-only)
function enableViewMode() {
    const formControls = document.querySelectorAll('.form-control');
    formControls.forEach(control => {
        control.setAttribute('readonly', true);
        control.setAttribute('disabled', true);
    });
    showMessage('View mode enabled', 'info');
}

// Enable edit mode
function enableEditMode() {
    const formControls = document.querySelectorAll('.form-control:not([readonly])');
    formControls.forEach(control => {
        control.removeAttribute('readonly');
        control.removeAttribute('disabled');
    });
    showMessage('Edit mode enabled', 'info');
}

// Save sanction
function saveSanction() {
    showMessage('Sanction saved successfully', 'success');
}

// Sanction application
function sanctionApplication() {
    if (confirm('Are you sure you want to sanction this application?')) {
        showMessage('Application sanctioned successfully', 'success');
    }
}

// Reject application
function rejectApplication() {
    if (confirm('Are you sure you want to reject this application?')) {
        showMessage('Application rejected', 'error');
    }
}

// Cancel operation
function cancelOperation() {
    if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
        window.location.reload();
    }
}

// Show status message
function showMessage(message, type = 'info') {
    const statusEl = document.getElementById('statusMessage');
    if (!statusEl) return;
    
    const icon = statusEl.querySelector('.bi');
    const text = statusEl.querySelector('.status-text');
    
    // Set message
    text.textContent = message;
    
    // Set type and icon
    statusEl.className = `status ${type}`;
    
    if (type === 'success') {
        icon.className = 'bi bi-check-circle-fill';
    } else if (type === 'error') {
        icon.className = 'bi bi-x-circle-fill';
    } else {
        icon.className = 'bi bi-info-circle-fill';
    }
    
    // Show message
    statusEl.classList.remove('hidden');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        statusEl.classList.add('hidden');
    }, 5000);
}

// Close status message
const statusClose = document.querySelector('.status-close');
if (statusClose) {
    statusClose.addEventListener('click', function() {
        document.getElementById('statusMessage').classList.add('hidden');
    });
}

// DOM Elements - Buttons (legacy compatibility)
const viewBtn = document.querySelector('[data-action="view"]');
const editBtn = document.querySelector('[data-action="edit"]');
const saveBtn = document.querySelector('[data-action="save"]');
const sanctionBtn = document.querySelector('[data-action="sanction"]');
const rejectBtn = document.querySelector('[data-action="reject"]');
const cancelBtn = document.querySelector('[data-action="cancel"]');

// Search Buttons
const searchBranchBtn = document.getElementById('searchBranchBtn');
const searchAccountBtn = document.getElementById('searchAccountBtn');
const searchApplicationBtn = document.getElementById('searchApplicationBtn');
const searchClientBtn = document.getElementById('searchClientBtn');
const searchProductBtn = document.getElementById('searchProductBtn');
const searchOfficerBtn = document.getElementById('searchOfficerBtn');

// Sidebar Menu Items (legacy dropdown supported)
const menuItems = document.querySelectorAll('.menu-item');
const sectionSelect = document.getElementById('sectionSelect');

// Form Elements - Account Identification
const overdraftType = document.getElementById('overdraftType');
const branchId = document.getElementById('branchId');
const branchName = document.getElementById('branchName');
const accountId = document.getElementById('accountId');
const applicationId = document.getElementById('applicationId');

// Application Details
const clientId = document.getElementById('clientId');
const clientName = document.getElementById('clientName');
const product = document.getElementById('product');
const productName = document.getElementById('productName');
const overdraftPurpose = document.getElementById('overdraftPurpose');
const lineOfBusiness = document.getElementById('lineOfBusiness');
const creditOfficer = document.getElementById('creditOfficer');
const officerName = document.getElementById('officerName');
const appliedAmount = document.getElementById('appliedAmount');
const applicationDate = document.getElementById('applicationDate');
const expiryDate = document.getElementById('expiryDate');
const reviewDate = document.getElementById('reviewDate');
const status = document.getElementById('status');
const fileId = document.getElementById('fileId');
const remarks = document.getElementById('remarks');

// Client Details
const limitId = document.getElementById('limitId');
const limitAmount = document.getElementById('limitAmount');
const limitExpiryDate = document.getElementById('limitExpiryDate');
const totalOdAmount = document.getElementById('totalOdAmount');
const totalTodAmount = document.getElementById('totalTodAmount');

// Audit Fields
const createdBy = document.getElementById('createdBy');
const modifiedBy = document.getElementById('modifiedBy');
const supervisedBy = document.getElementById('supervisedBy');
const createdOn = document.getElementById('createdOn');
const modifiedOn = document.getElementById('modifiedOn');
const supervisedOn = document.getElementById('supervisedOn');

// State
let isEditMode = false;
let currentSanction = null;
let activeSection = 'dataentry';

// Event Listeners
viewBtn.addEventListener('click', viewSanction);
editBtn.addEventListener('click', enableEdit);
saveBtn.addEventListener('click', saveSanction);
sanctionBtn.addEventListener('click', sanctionApplication);
rejectBtn.addEventListener('click', rejectApplication);
cancelBtn.addEventListener('click', cancelOperation);

// Note: searchBranchBtn uses onclick in HTML to call openBranchSearch()
searchAccountBtn.addEventListener('click', searchAccount);
searchApplicationBtn.addEventListener('click', searchApplication);
searchClientBtn.addEventListener('click', searchClient);
searchProductBtn.addEventListener('click', searchProduct);
searchOfficerBtn.addEventListener('click', searchOfficer);

// Sidebar Menu Navigation (old menu)
if (menuItems && menuItems.length) {
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            menuItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            activeSection = item.dataset.section;
            if (sectionSelect) sectionSelect.value = activeSection;
            loadSection(activeSection);
        });
    });
}

// Sidebar dropdown navigation (new legacy UI)
if (sectionSelect) {
    sectionSelect.addEventListener('change', () => {
        activeSection = sectionSelect.value;
        // keep old menu state in sync if present
        if (menuItems && menuItems.length) {
            menuItems.forEach(i => i.classList.toggle('active', i.dataset.section === activeSection));
        }
        loadSection(activeSection);
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    disableEdit();
    loadSection('dataentry');
    if (sectionSelect) sectionSelect.value = 'dataentry';
});

function loadSection(section) {
    console.log('Loading section:', section);
    // In a real application, this would load section-specific data
    // Interest Rates section could open a modal similar to overdraft maintenance
}

function viewSanction() {
    if (!applicationId.value.trim()) {
        showMessage('Please enter Application ID to view sanction', 'warning');
        return;
    }
    
    showMessage('View sanction feature - connect to backend to load application data', 'info');
}

function enableEdit() {
    if (!applicationId.value.trim()) {
        showMessage('Please enter Application ID to edit', 'warning');
        return;
    }

    isEditMode = true;
    enableFormFields();
    
    viewBtn.disabled = true;
    editBtn.disabled = true;
    sanctionBtn.disabled = true;
    rejectBtn.disabled = true;
    saveBtn.disabled = false;
    
    showMessage('Edit mode enabled', 'info');
}

function disableEdit() {
    isEditMode = false;
    
    // Disable form fields
    overdraftType.disabled = true;
    branchId.disabled = true;
    accountId.disabled = true;
    applicationId.disabled = true;
    clientId.disabled = true;
    product.disabled = true;
    overdraftPurpose.disabled = true;
    lineOfBusiness.disabled = true;
    creditOfficer.disabled = true;
    appliedAmount.disabled = true;
    applicationDate.disabled = true;
    expiryDate.disabled = true;
    reviewDate.disabled = true;
    status.disabled = true;
    fileId.disabled = true;
    remarks.disabled = true;
    limitId.disabled = true;
    limitAmount.disabled = true;
    limitExpiryDate.disabled = true;
    
    viewBtn.disabled = false;
    editBtn.disabled = false;
    sanctionBtn.disabled = false;
    rejectBtn.disabled = false;
    saveBtn.disabled = true;
}

function enableFormFields() {
    overdraftType.disabled = false;
    branchId.disabled = false;
    accountId.disabled = false;
    applicationId.disabled = false;
    clientId.disabled = false;
    product.disabled = false;
    overdraftPurpose.disabled = false;
    lineOfBusiness.disabled = false;
    creditOfficer.disabled = false;
    appliedAmount.disabled = false;
    applicationDate.disabled = false;
    expiryDate.disabled = false;
    reviewDate.disabled = false;
    status.disabled = false;
    fileId.disabled = false;
    remarks.disabled = false;
    limitId.disabled = false;
    limitAmount.disabled = false;
    limitExpiryDate.disabled = false;
}

function saveSanction() {
    // Validate required fields
    if (!applicationId.value.trim()) {
        showMessage('Please enter Application ID', 'error');
        applicationId.focus();
        return;
    }

    if (!clientId.value.trim()) {
        showMessage('Please enter Client ID', 'error');
        clientId.focus();
        return;
    }

    if (!appliedAmount.value) {
        showMessage('Please enter Applied Amount', 'error');
        appliedAmount.focus();
        return;
    }

    // Save sanction data
    currentSanction = {
        overdraftType: overdraftType.value,
        branchId: branchId.value,
        branchName: branchName.value,
        accountId: accountId.value,
        applicationId: applicationId.value,
        clientId: clientId.value,
        product: product.value,
        overdraftPurpose: overdraftPurpose.value,
        lineOfBusiness: lineOfBusiness.value,
        creditOfficer: creditOfficer.value,
        appliedAmount: parseFloat(appliedAmount.value),
        applicationDate: applicationDate.value,
        expiryDate: expiryDate.value,
        reviewDate: reviewDate.value,
        status: status.value,
        fileId: fileId.value,
        remarks: remarks.value,
        limitId: limitId.value,
        limitAmount: parseFloat(limitAmount.value) || 0,
        limitExpiryDate: limitExpiryDate.value,
        totalOdAmount: parseFloat(totalOdAmount.value) || 0,
        totalTodAmount: parseFloat(totalTodAmount.value) || 0
    };

    // Update audit fields (simulated)
    if (!createdBy.value) {
        createdBy.value = 'Admin';
        createdOn.value = new Date().toLocaleString();
    }
    modifiedBy.value = 'Admin';
    modifiedOn.value = new Date().toLocaleString();

    showMessage('Sanction saved successfully', 'success');
    disableEdit();
}

function sanctionApplication() {
    if (!applicationId.value.trim()) {
        showMessage('Please enter Application ID to sanction', 'warning');
        return;
    }

    if (confirm('Are you sure you want to sanction this overdraft application?')) {
        // Update status
        status.value = 'sanctioned';
        supervisedBy.value = 'Admin';
        supervisedOn.value = new Date().toLocaleString();
        
        showMessage('Application sanctioned successfully', 'success');
    }
}

function rejectApplication() {
    if (!applicationId.value.trim()) {
        showMessage('Please enter Application ID to reject', 'warning');
        return;
    }

    const reason = prompt('Please enter reason for rejection:');
    if (reason) {
        // Update status
        status.value = 'rejected';
        remarks.value = remarks.value ? remarks.value + '\nRejection Reason: ' + reason : 'Rejection Reason: ' + reason;
        supervisedBy.value = 'Admin';
        supervisedOn.value = new Date().toLocaleString();
        
        showMessage('Application rejected', 'success');
    }
}

function cancelOperation() {
    if (isEditMode) {
        if (confirm('Discard changes?')) {
            disableEdit();
            if (currentSanction) {
                loadSanctionData(currentSanction);
            }
        }
    } else {
        if (confirm('Clear form?')) {
            clearForm();
        }
    }
}

function searchBranch() {
    if (!branchId.value.trim()) {
        showMessage('Please enter Branch ID', 'warning');
        return;
    }
    showMessage('Branch search feature - connect to backend', 'info');
}

function searchAccount() {
    if (!accountId.value.trim()) {
        showMessage('Please enter Account ID', 'warning');
        return;
    }
    showMessage('Account search feature - connect to backend', 'info');
}

function searchApplication() {
    if (!applicationId.value.trim()) {
        showMessage('Please enter Application ID', 'warning');
        return;
    }
    showMessage('Application search feature - connect to backend', 'info');
}

function searchClient() {
    if (!clientId.value.trim()) {
        showMessage('Please enter Client ID', 'warning');
        return;
    }
    showMessage('Client search feature - connect to backend', 'info');
}

function searchProduct() {
    if (!product.value.trim()) {
        showMessage('Please enter Product', 'warning');
        return;
    }
    showMessage('Product search feature - connect to backend', 'info');
}

function searchOfficer() {
    if (!creditOfficer.value.trim()) {
        showMessage('Please enter Credit Officer', 'warning');
        return;
    }
    showMessage('Officer search feature - connect to backend', 'info');
}

function loadSanctionData(data) {
    overdraftType.value = data.overdraftType;
    branchId.value = data.branchId;
    branchName.value = data.branchName;
    accountId.value = data.accountId;
    applicationId.value = data.applicationId;
    clientId.value = data.clientId;
    product.value = data.product;
    overdraftPurpose.value = data.overdraftPurpose;
    lineOfBusiness.value = data.lineOfBusiness;
    creditOfficer.value = data.creditOfficer;
    appliedAmount.value = data.appliedAmount;
    applicationDate.value = data.applicationDate;
    expiryDate.value = data.expiryDate;
    reviewDate.value = data.reviewDate;
    status.value = data.status;
    fileId.value = data.fileId;
    remarks.value = data.remarks;
    limitId.value = data.limitId;
    limitAmount.value = data.limitAmount;
    limitExpiryDate.value = data.limitExpiryDate;
    totalOdAmount.value = data.totalOdAmount;
    totalTodAmount.value = data.totalTodAmount;
}

function clearForm() {
    overdraftType.value = '';
    branchId.value = '';
    branchName.value = '';
    accountId.value = '';
    applicationId.value = '';
    clientId.value = '';
    product.value = '';
    overdraftPurpose.value = '';
    lineOfBusiness.value = '';
    creditOfficer.value = '';
    appliedAmount.value = '';
    applicationDate.value = '';
    expiryDate.value = '0001-01-01';
    reviewDate.value = '0001-01-01';
    status.value = '';
    fileId.value = '';
    remarks.value = '';
    limitId.value = '';
    limitAmount.value = '';
    limitExpiryDate.value = '0001-01-01';
    totalOdAmount.value = '';
    totalTodAmount.value = '';
    createdBy.value = '';
    modifiedBy.value = '';
    supervisedBy.value = '';
    createdOn.value = '';
    modifiedOn.value = '';
    supervisedOn.value = '';
    
    currentSanction = null;
}

function showMessage(message, type) {
    const icon = {
        success: '✓',
        error: '✗',
        warning: '⚠',
        info: 'ℹ'
    };

    alert(`${icon[type] || ''} ${message}`);
}

// Branch Search Modal Functions
function openBranchSearch() {
    const modal = new bootstrap.Modal(document.getElementById('branchSearchModal'));
    modal.show();
}

function closeBranchSearchModal() {
    const modalElement = document.getElementById('branchSearchModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) {
        modal.hide();
    }
}

function setBranchFromSearch(branch) {
    if (branch) {
        branchId.value = branch.branchId;
        branchName.value = branch.branchName;
    }
}

