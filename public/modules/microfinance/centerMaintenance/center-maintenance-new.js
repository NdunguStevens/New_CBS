// Sample data for Center Maintenance
const centerData = [
    {
        id: 'CM001',
        branchId: '0101',
        branchName: 'Head Office',
        centerId: 'C001',
        centerName: 'Downtown Center',
        centerProductId: 'CP001',
        centerProductName: 'Standard Center Product',
        primarySchemeId: 'PS001',
        primarySchemeName: 'Primary Scheme 1',
        creditOfficer: 'CO001',
        creditOfficerName: 'John Smith',
        registrationNo: 'REG001',
        groupFormedBy: 'GFB001',
        groupFormedByName: 'Initial Group'
    },
    {
        id: 'CM002',
        branchId: '0101',
        branchName: 'Head Office',
        centerId: 'C002',
        centerName: 'Uptown Center',
        centerProductId: 'CP002',
        centerProductName: 'Premium Center Product',
        primarySchemeId: 'PS002',
        primarySchemeName: 'Primary Scheme 2',
        creditOfficer: 'CO002',
        creditOfficerName: 'Jane Doe',
        registrationNo: 'REG002',
        groupFormedBy: 'GFB002',
        groupFormedByName: 'Secondary Group'
    }
];

let currentCenter = null;
let isEditMode = false;

function initializeCenterMaintenance() {
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('centerId').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleCenterSearch();
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.altKey) {
            switch(e.key.toUpperCase()) {
                case 'V': handleView(); break;
                case 'A': handleAdd(); break;
                case 'E': handleEdit(); break;
                case 'D': handleDelete(); break;
                case 'S': handleSave(); break;
                case 'C': handleCancel(); break;
            }
        }
    });
}

function handleBranchSearch() {
    showStatus('Lookup (Branch) is a UI stub in this prototype', 'info');
}

function handleCenterSearch() {
    const centerId = document.getElementById('centerId').value.trim();
    
    if (!centerId) {
        showStatus('Please enter a Center ID to search', 'error');
        return;
    }
    
    const center = centerData.find(c => c.centerId === centerId);
    
    if (!center) {
        showStatus(`Center ID '${centerId}' not found`, 'error');
        clearForm();
        return;
    }
    
    currentCenter = JSON.parse(JSON.stringify(center));
    populateForm(center);
    setEditMode(false);
    showStatus(`Center '${center.centerName}' loaded successfully`, 'success');
}

function handleCenterProductSearch() {
    showStatus('Lookup (Center Product) is a UI stub in this prototype', 'info');
}

function handlePrimarySchemeSearch() {
    showStatus('Lookup (Primary Scheme) is a UI stub in this prototype', 'info');
}

function handleCreditOfficerSearch() {
    showStatus('Lookup (Credit Officer) is a UI stub in this prototype', 'info');
}

function handleGroupFormedBySearch() {
    showStatus('Lookup (Group Formed By) is a UI stub in this prototype', 'info');
}

function populateForm(center) {
    document.getElementById('branchId').value = center.branchId;
    document.getElementById('branchName').value = center.branchName;
    document.getElementById('centerId').value = center.centerId;
    document.getElementById('centerName').value = center.centerName;
    document.getElementById('centerProductId').value = center.centerProductId;
    document.getElementById('centerProductName').value = center.centerProductName;
    document.getElementById('primarySchemeId').value = center.primarySchemeId;
    document.getElementById('primarySchemeName').value = center.primarySchemeName;
    document.getElementById('creditOfficer').value = center.creditOfficer;
    document.getElementById('creditOfficerName').value = center.creditOfficerName;
    document.getElementById('registrationNo').value = center.registrationNo;
    document.getElementById('groupFormedBy').value = center.groupFormedBy;
    document.getElementById('groupFormedByName').value = center.groupFormedByName;
}

function clearForm() {
    document.getElementById('centerId').value = '';
    document.getElementById('centerName').value = '';
    document.getElementById('centerProductId').value = '';
    document.getElementById('centerProductName').value = '';
    document.getElementById('primarySchemeId').value = '';
    document.getElementById('primarySchemeName').value = '';
    document.getElementById('creditOfficer').value = '';
    document.getElementById('creditOfficerName').value = '';
    document.getElementById('registrationNo').value = '';
    document.getElementById('groupFormedBy').value = '';
    document.getElementById('groupFormedByName').value = '';
    currentCenter = null;
    setEditMode(false);
}

function handleView() {
    if (!currentCenter) {
        showStatus('Please select a center first', 'error');
        return;
    }
    
    setEditMode(false);
    populateForm(currentCenter);
    showStatus(`Viewing center '${currentCenter.centerName}'`, 'info');
}

function handleAdd() {
    clearForm();
    setEditMode(true);
    showStatus('Creating new center', 'warning');
}

function handleEdit() {
    if (!currentCenter) {
        showStatus('Please select a center first', 'error');
        return;
    }
    
    setEditMode(true);
    showStatus(`Editing center '${currentCenter.centerName}'`, 'warning');
}

function handleDelete() {
    if (!currentCenter) {
        showStatus('Please select a center first', 'error');
        return;
    }
    
    if (confirm(`Delete center '${currentCenter.centerId}'?`)) {
        const index = centerData.indexOf(currentCenter);
        if (index > -1) {
            centerData.splice(index, 1);
        }
        clearForm();
        showStatus(`Center '${currentCenter.centerId}' deleted successfully`, 'success');
    }
}

function handleSave() {
    if (!validateForm()) {
        return;
    }
    
    if (!currentCenter) {
        const newCenter = {
            id: 'CM' + (centerData.length + 1).toString().padStart(3, '0'),
            branchId: document.getElementById('branchId').value.trim(),
            branchName: document.getElementById('branchName').value.trim(),
            centerId: document.getElementById('centerId').value.trim(),
            centerName: document.getElementById('centerName').value.trim(),
            centerProductId: document.getElementById('centerProductId').value.trim(),
            centerProductName: document.getElementById('centerProductName').value.trim(),
            primarySchemeId: document.getElementById('primarySchemeId').value.trim(),
            primarySchemeName: document.getElementById('primarySchemeName').value.trim(),
            creditOfficer: document.getElementById('creditOfficer').value.trim(),
            creditOfficerName: document.getElementById('creditOfficerName').value.trim(),
            registrationNo: document.getElementById('registrationNo').value.trim(),
            groupFormedBy: document.getElementById('groupFormedBy').value.trim(),
            groupFormedByName: document.getElementById('groupFormedByName').value.trim()
        };
        centerData.push(newCenter);
        currentCenter = newCenter;
    } else {
        currentCenter.centerName = document.getElementById('centerName').value.trim();
        currentCenter.centerProductId = document.getElementById('centerProductId').value.trim();
        currentCenter.centerProductName = document.getElementById('centerProductName').value.trim();
        currentCenter.primarySchemeId = document.getElementById('primarySchemeId').value.trim();
        currentCenter.primarySchemeName = document.getElementById('primarySchemeName').value.trim();
        currentCenter.creditOfficer = document.getElementById('creditOfficer').value.trim();
        currentCenter.creditOfficerName = document.getElementById('creditOfficerName').value.trim();
        currentCenter.registrationNo = document.getElementById('registrationNo').value.trim();
        currentCenter.groupFormedBy = document.getElementById('groupFormedBy').value.trim();
        currentCenter.groupFormedByName = document.getElementById('groupFormedByName').value.trim();
    }
    
    setEditMode(false);
    showStatus(`Center '${currentCenter.centerId}' saved successfully`, 'success');
}

function handleCancel() {
    if (isEditMode) {
        if (currentCenter) {
            populateForm(currentCenter);
        } else {
            clearForm();
        }
        setEditMode(false);
        showStatus('Changes cancelled', 'warning');
    } else {
        clearForm();
        showStatus('Cancelled', 'info');
    }
}

function validateForm() {
    const centerId = document.getElementById('centerId').value.trim();
    const centerProductId = document.getElementById('centerProductId').value.trim();
    const primarySchemeId = document.getElementById('primarySchemeId').value.trim();
    
    if (!centerId) {
        showStatus('Center ID is required', 'error');
        return false;
    }
    
    if (!centerProductId) {
        showStatus('Center Product ID is required', 'error');
        return false;
    }
    
    if (!primarySchemeId) {
        showStatus('Primary Scheme ID is required', 'error');
        return false;
    }
    
    return true;
}

function setEditMode(enabled) {
    isEditMode = enabled;
    const editBtn = document.querySelector('.action-button.edit');
    const deleteBtn = document.querySelector('.action-button.delete');
    const saveBtn = document.querySelector('.action-button.save');
    const addBtn = document.querySelector('.action-button.add');
    
    const inputs = document.querySelectorAll('.field-control input, .field-control select');
    inputs.forEach(input => {
        if (input.hasAttribute('readonly')) {
            input.disabled = true;
        } else {
            input.disabled = !enabled;
        }
    });
    
    if (enabled) {
        editBtn.disabled = true;
        deleteBtn.disabled = true;
        addBtn.disabled = true;
        saveBtn.disabled = false;
        document.getElementById('centerId').disabled = !currentCenter;
        document.getElementById('branchId').disabled = true;
    } else {
        editBtn.disabled = !currentCenter;
        deleteBtn.disabled = !currentCenter;
        addBtn.disabled = false;
        saveBtn.disabled = true;
        document.getElementById('centerId').disabled = false;
        document.getElementById('branchId').disabled = false;
    }
}

function showStatus(message, type = 'info') {
    const statusMsg = document.getElementById('statusMsg');
    statusMsg.textContent = message;
    statusMsg.className = `status-message show status-${type}`;
    
    setTimeout(() => {
        statusMsg.classList.remove('show');
    }, 4000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeCenterMaintenance);

// Add input-group-icon styling
const style = document.createElement('style');
style.textContent = `
    .input-group-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        margin-left: -35px;
        color: var(--text-gray);
        cursor: pointer;
        transition: color 0.3s;
    }
    
    .input-group-icon:hover {
        color: var(--primary);
    }
    
    .field-control {
        display: flex;
        align-items: center;
        position: relative;
    }
    
    .field-control input {
        width: 100%;
    }
`;
document.head.appendChild(style);

// Modal handling for data entry
(function() {
    const popupModalEl = document.getElementById('centerMaintenanceDataEntryModal');
    const popupFrame = document.getElementById('centerMaintenanceDataEntryFrame');
    const popupModal = popupModalEl ? bootstrap.Modal.getOrCreateInstance(popupModalEl) : null;
    const popupTitle = document.getElementById('centerMaintenanceDataEntryTitle');

    const openPopup = (src, title) => {
        if (!popupModal || !popupFrame) return;
        popupFrame.src = src;
        if (popupTitle && title) {
            popupTitle.textContent = title;
        }
        popupModal.show();
    };

    const closePopup = () => {
        if (!popupModal) return;
        popupModal.hide();
    };

    if (popupModalEl && popupFrame) {
        popupModalEl.addEventListener('hidden.bs.modal', () => {
            popupFrame.src = 'about:blank';
        });

        window.addEventListener('message', (event) => {
            if (event?.data?.type !== 'kairo-dataentry-close') return;
            if (event.source !== popupFrame.contentWindow) return;
            closePopup();
        });
    }

    const setActiveNavItem = (btn) => {
        const items = btn.closest('.menu-items');
        if (!items) return;
        items.querySelectorAll('.menu-item').forEach((el) => el.classList.remove('is-active'));
        btn.classList.add('is-active');
    };

    // Handle menu toggle (matching center loan scheme pattern)
    document.querySelectorAll('.menu-arrow').forEach((arrow) => {
        arrow.addEventListener('click', (e) => {
            const menuSection = e.currentTarget.closest('.menu-section');
            const menuItems = menuSection.querySelector('.menu-items');
            const isExpanded = e.currentTarget.getAttribute('aria-expanded') === 'true';
            
            if (isExpanded) {
                menuItems.setAttribute('hidden', '');
                e.currentTarget.setAttribute('aria-expanded', 'false');
                e.currentTarget.querySelector('i').className = 'bi bi-chevron-down';
            } else {
                menuItems.removeAttribute('hidden');
                e.currentTarget.setAttribute('aria-expanded', 'true');
                e.currentTarget.querySelector('i').className = 'bi bi-chevron-up';
            }
        });
    });

    document.querySelector('.cm-legacy-nav')?.addEventListener('click', (e) => {
        const btn = e.target.closest?.('[data-mcn-open]');
        if (!btn) return;
        e.preventDefault();
        const src = btn.getAttribute('data-mcn-open');
        if (!src) return;
        const title = btn.textContent?.trim() || 'Data Entry';
        setActiveNavItem(btn);
        openPopup(src, title);
    });
})();
