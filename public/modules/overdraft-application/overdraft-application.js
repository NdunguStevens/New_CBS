(() => {
    const form = document.getElementById('overdraftForm');
    const statusBar = document.getElementById('statusMessage');
    const statusIcon = statusBar.querySelector('.bi');
    const statusText = statusBar.querySelector('.status-text');
    const statusClose = statusBar.querySelector('.status-close');
    const actionButtons = {
        view: document.querySelector('[data-action="view"]'),
        add: document.querySelector('[data-action="add"]'),
        edit: document.querySelector('[data-action="edit"]'),
        delete: document.querySelector('[data-action="delete"]'),
        save: document.querySelector('[data-action="save"]'),
        cancel: document.querySelector('[data-action="cancel"]'),
        back: document.querySelector('[data-action="back"]')
    };
    const tableBody = document.querySelector('#applicationsTable tbody');
    const requiredFields = Array.from(form.querySelectorAll('[data-required="true"]'));
    const editableFields = Array.from(form.querySelectorAll('input, select, textarea')).filter(el => !el.readOnly);

    let isEditMode = false;
    let currentRecord = null;
    let activeSection = 'dataentry';
    let statusTimer;

    const icons = {
        success: 'bi-check-circle',
        error: 'bi-x-circle',
        warning: 'bi-exclamation-triangle',
        info: 'bi-info-circle'
    };

    function showStatus(message, type = 'info') {
        clearTimeout(statusTimer);
        statusBar.classList.remove('hidden', 'success', 'error', 'warning', 'info');
        statusBar.classList.add(type);
        statusIcon.className = `bi ${icons[type] || icons.info}`;
        statusText.textContent = message;
        statusTimer = setTimeout(hideStatus, 5000);
    }

    function hideStatus() {
        statusBar.classList.add('hidden');
    }

    statusClose.addEventListener('click', hideStatus);

    function setFormEnabled(enabled) {
        editableFields.forEach(field => {
            field.disabled = !enabled;
        });
        isEditMode = enabled;
    }

    function clearInvalid() {
        form.querySelectorAll('.is-invalid').forEach(field => field.classList.remove('is-invalid'));
    }

    function clearForm() {
        form.reset();
        clearInvalid();
        ['createdBy', 'createdOn', 'modifiedBy', 'modifiedOn', 'supervisedBy', 'supervisedOn'].forEach(id => {
            const field = form.elements[id];
            if (field) field.value = '';
        });
    }

    function loadRecord(record) {
        Object.entries(record).forEach(([key, value]) => {
            const field = form.elements[key];
            if (field) {
                field.value = value ?? '';
            }
        });
    }

    function validateForm() {
        clearInvalid();
        let firstInvalid = null;
        requiredFields.forEach(field => {
            if (!String(field.value || '').trim()) {
                field.classList.add('is-invalid');
                if (!firstInvalid) firstInvalid = field;
            }
        });
        if (firstInvalid) {
            firstInvalid.focus();
            showStatus('Please complete all required fields.', 'error');
            return false;
        }
        return true;
    }

    function getUserContext() {
        return window.kairoUser || (window.sessionStorage ? window.sessionStorage.getItem('kairoUser') : null);
    }

    function updateAudit(user) {
        const now = new Date();
        const stamp = now.toLocaleString();
        if (!form.createdBy.value) {
            form.createdBy.value = user;
            form.createdOn.value = stamp;
        }
        form.modifiedBy.value = user;
        form.modifiedOn.value = stamp;
    }

    function collectFormData() {
        const data = {};
        const fd = new FormData(form);
        fd.forEach((value, key) => {
            data[key] = value;
        });
        return data;
    }

    function renderTable() {
        tableBody.innerHTML = '';
        if (!currentRecord) {
            const row = document.createElement('tr');
            row.className = 'empty-row';
            const cell = document.createElement('td');
            cell.colSpan = 5;
            cell.textContent = 'No records loaded. Connect backend to list applications.';
            row.appendChild(cell);
            tableBody.appendChild(row);
            return;
        }
        const row = document.createElement('tr');
        const columns = [
            currentRecord.applicationId || 'Pending',
            currentRecord.clientId || 'Pending',
            currentRecord.appliedAmount || '0',
            currentRecord.status || 'Draft',
            currentRecord.applicationDate || ''
        ];
        columns.forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });
        tableBody.appendChild(row);
    }

    function setActiveSection(section) {
        activeSection = section;
        
        // Update nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.section === section);
        });
        
        // Update nav toggle text and icon
        const navToggle = document.querySelector('.nav-toggle');
        const activeItem = document.querySelector(`.nav-item[data-section="${section}"]`);
        if (activeItem && navToggle) {
            const icon = activeItem.querySelector('i').className;
            const text = activeItem.querySelector('span').textContent;
            navToggle.querySelector('i').className = icon;
            navToggle.querySelector('.nav-toggle-label').textContent = text;
            navToggle.dataset.currentSection = section;
        }
        
        // Update form sections
        document.querySelectorAll('.form-section').forEach(sec => {
            sec.classList.toggle('hidden', sec.dataset.section !== section);
        });
    }

    // Modal Helper Functions
    function showStatusInModal(message, type = 'info', messageId = 'statusMessage') {
        const statusElement = document.getElementById(messageId);
        if (!statusElement) return;

        const textElement = statusElement.querySelector('.status-text');
        if (textElement) {
            textElement.textContent = message;
        }
        
        statusElement.className = `status-message ${type}`;
        statusElement.classList.remove('hidden');
        
        // Auto-hide after 3 seconds for non-error messages
        if (type !== 'error') {
            setTimeout(() => {
                statusElement.classList.add('hidden');
            }, 3000);
        }
        
        // Handle close button
        const closeBtn = statusElement.querySelector('.status-close');
        if (closeBtn) {
            closeBtn.onclick = () => statusElement.classList.add('hidden');
        }
    }

    // Documents Modal Functions
    function openDocumentsModal() {
        const documentsModal = document.getElementById('documentsModal');
        if (documentsModal) {
            documentsModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            
            const firstInput = documentsModal.querySelector('select, input:not([readonly])');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
            
            showStatusInModal('Documents module opened', 'info', 'documentsStatusMessage');
        }
    }

    function closeDocumentsModal() {
        const documentsModal = document.getElementById('documentsModal');
        if (documentsModal) {
            documentsModal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }

    function saveDocumentsData() {
        const form = document.getElementById('documentsForm');
        const formData = new FormData(form);
        
        showStatusInModal('Document data saved successfully', 'success', 'documentsStatusMessage');
        console.log('Document data to be saved:', Object.fromEntries(formData));
        
        setTimeout(() => {
            closeDocumentsModal();
        }, 1500);
    }

    // Interest Rates Modal Functions
    function openInterestRatesModal() {
        const interestRatesModal = document.getElementById('interestRatesModal');
        if (interestRatesModal) {
            interestRatesModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            
            const firstInput = interestRatesModal.querySelector('select, input:not([readonly])');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
            
            showStatusInModal('Interest Rates module opened', 'info', 'interestRatesStatusMessage');
        }
    }

    function closeInterestRatesModal() {
        const interestRatesModal = document.getElementById('interestRatesModal');
        if (interestRatesModal) {
            interestRatesModal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }

    function saveInterestRatesData() {
        const form = document.getElementById('interestRatesForm');
        const formData = new FormData(form);
        
        showStatusInModal('Interest rates data saved successfully', 'success', 'interestRatesStatusMessage');
        console.log('Interest rates data to be saved:', Object.fromEntries(formData));
        
        setTimeout(() => {
            closeInterestRatesModal();
        }, 1500);
    }

    // Guarantor Modal Functions
    function openGuarantorModal() {
        const guarantorModal = document.getElementById('guarantorModal');
        if (guarantorModal) {
            guarantorModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            
            const firstInput = guarantorModal.querySelector('select, input:not([readonly])');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
            
            showStatusInModal('Guarantor module opened', 'info', 'guarantorStatusMessage');
        }
    }

    function closeGuarantorModal() {
        const guarantorModal = document.getElementById('guarantorModal');
        if (guarantorModal) {
            guarantorModal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }

    function saveGuarantorData() {
        const form = document.getElementById('guarantorForm');
        const formData = new FormData(form);
        
        const requiredFields = form.querySelectorAll('[data-required="true"]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                field.classList.add('is-invalid');
                isValid = false;
            } else {
                field.classList.remove('is-invalid');
            }
        });
        
        if (!isValid) {
            showStatusInModal('Please fill in all required fields', 'error', 'guarantorStatusMessage');
            return;
        }
        
        showStatusInModal('Guarantor data saved successfully', 'success', 'guarantorStatusMessage');
        console.log('Guarantor data to be saved:', Object.fromEntries(formData));
        
        setTimeout(() => {
            closeGuarantorModal();
        }, 1500);
    }

    // Navigation toggle and dropdown functionality
    const navToggle = document.querySelector('.nav-toggle');
    const navItems = document.querySelector('.nav-items');
    
    // Initialize dropdown as expanded
    if (navToggle && navItems) {
        navToggle.classList.remove('collapsed');
        navItems.classList.remove('collapsed');
    }
    
    if (navToggle) {
        navToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navToggle.classList.toggle('collapsed');
            navItems.classList.toggle('collapsed');
        });
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (navToggle && navItems && !navToggle.contains(e.target) && !navItems.contains(e.target)) {
            // Don't auto-collapse on outside click - keep dropdown visible
            // navToggle.classList.add('collapsed');
            // navItems.classList.add('collapsed');
        }
    });

    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const section = item.dataset.section;
            
            if (section === 'guarantor') {
                // Open guarantor modal instead of switching sections
                openGuarantorModal();
            } else if (section === 'interest-rates') {
                // Open interest rates modal instead of switching sections
                openInterestRatesModal();
            } else if (section === 'documents') {
                // Open documents modal instead of switching sections
                openDocumentsModal();
            } else {
                setActiveSection(section);
                
                // Keep dropdown open after selection
                // navToggle.classList.add('collapsed');
                // navItems.classList.add('collapsed');
            }
        });
    });

    document.querySelectorAll('.btn-inline-search').forEach(btn => {
        btn.addEventListener('click', () => {
            showStatus('Lookup requires backend integration.', 'info');
        });
    });

    const browseBtn = document.querySelector('.btn-browse');
    if (browseBtn) {
        browseBtn.addEventListener('click', () => {
            showStatus('File browsing is handled by the host page. Integrate file picker.', 'warning');
        });
    }

    if (actionButtons.view) {
        actionButtons.view.addEventListener('click', () => {
            if (currentRecord) {
                loadRecord(currentRecord);
                renderTable();
                showStatus('View mode enabled.', 'info');
            } else {
                showStatus('No record loaded. Connect backend or add a new record.', 'info');
            }
            setFormEnabled(false);
        });
    }

    if (actionButtons.add) {
        actionButtons.add.addEventListener('click', () => {
            clearForm();
            setFormEnabled(true);
            const firstRequired = requiredFields[0];
            if (firstRequired) firstRequired.focus();
            showStatus('Add mode enabled. Fill required fields.', 'info');
        });
    }

    if (actionButtons.edit) {
        actionButtons.edit.addEventListener('click', () => {
            if (!currentRecord) {
                showStatus('Load a record before editing.', 'warning');
                return;
            }
            setFormEnabled(true);
            showStatus('Edit mode enabled.', 'info');
        });
    }

    if (actionButtons.save) {
        actionButtons.save.addEventListener('click', () => {
            if (!validateForm()) return;
            const user = getUserContext();
            if (!user) {
                showStatus('User context missing. Connect authentication to proceed.', 'error');
                return;
            }
            const data = collectFormData();
            currentRecord = { ...data };
            updateAudit(user);
            renderTable();
            setFormEnabled(false);
            showStatus('Application saved. Connect backend to persist.', 'success');
        });
    }

    if (actionButtons.cancel) {
        actionButtons.cancel.addEventListener('click', () => {
            if (!isEditMode) {
                showStatus('Nothing to cancel.', 'info');
                return;
            }
            const confirmed = window.confirm('Discard unsaved changes?');
            if (!confirmed) return;
            clearInvalid();
            if (currentRecord) {
                loadRecord(currentRecord);
                renderTable();
            } else {
                clearForm();
                renderTable();
            }
            setFormEnabled(false);
            showStatus('Changes discarded.', 'warning');
        });
    }

    if (actionButtons.delete) {
        actionButtons.delete.addEventListener('click', () => {
            if (!currentRecord) {
                showStatus('No record selected for deletion.', 'warning');
                return;
            }
            const confirmed = window.confirm('Confirm deletion of this record?');
            if (!confirmed) return;
            currentRecord = null;
            clearForm();
            renderTable();
            setFormEnabled(false);
            showStatus('Record cleared. Connect backend to delete permanently.', 'info');
        });
    }

    if (actionButtons.back) {
        actionButtons.back.addEventListener('click', () => {
            if (window.history.length > 1) {
                window.history.back();
            }
        });
    }

    form.addEventListener('input', (event) => {
        const target = event.target;
        if (target.classList.contains('is-invalid')) {
            target.classList.remove('is-invalid');
        }
    });

    // Initialize modal event listeners
    const guarantorModal = document.getElementById('guarantorModal');
    const interestRatesModal = document.getElementById('interestRatesModal');
    const documentsModal = document.getElementById('documentsModal');
    
    // Documents Modal Events
    const documentsModalClose = documentsModal?.querySelector('.modal-close');
    const documentsAddBtn = documentsModal?.querySelector('[data-action="add-document"]');
    const documentsEditBtn = documentsModal?.querySelector('[data-action="edit-document"]');
    const documentsViewBtn = documentsModal?.querySelector('[data-action="view-document"]');
    const documentsDeleteBtn = documentsModal?.querySelector('[data-action="delete-document"]');
    const documentsSaveBtn = documentsModal?.querySelector('[data-action="save-document"]');
    const documentsCancelBtn = documentsModal?.querySelector('[data-action="cancel-document"]');
    const documentsBackBtn = documentsModal?.querySelector('[data-action="back-document"]');
    const showImageBtn = documentsModal?.querySelector('[data-action="show-image"]');

    if (documentsModalClose) {
        documentsModalClose.addEventListener('click', closeDocumentsModal);
    }

    if (documentsAddBtn) {
        documentsAddBtn.addEventListener('click', () => {
            showStatusInModal('Add new document record', 'info', 'documentsStatusMessage');
        });
    }

    if (documentsEditBtn) {
        documentsEditBtn.addEventListener('click', () => {
            showStatusInModal('Edit mode enabled', 'info', 'documentsStatusMessage');
        });
    }

    if (documentsViewBtn) {
        documentsViewBtn.addEventListener('click', () => {
            showStatusInModal('Viewing document details', 'info', 'documentsStatusMessage');
        });
    }

    if (documentsDeleteBtn) {
        documentsDeleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this document record?')) {
                showStatusInModal('Document record deleted', 'success', 'documentsStatusMessage');
            }
        });
    }

    if (documentsSaveBtn) {
        documentsSaveBtn.addEventListener('click', saveDocumentsData);
    }

    if (documentsCancelBtn) {
        documentsCancelBtn.addEventListener('click', closeDocumentsModal);
    }

    if (documentsBackBtn) {
        documentsBackBtn.addEventListener('click', closeDocumentsModal);
    }

    if (showImageBtn) {
        showImageBtn.addEventListener('click', () => {
            showStatusInModal('Show image functionality requires backend integration', 'info', 'documentsStatusMessage');
        });
    }

    // Close modals when clicking outside
    if (documentsModal) {
        documentsModal.addEventListener('click', (e) => {
            if (e.target === documentsModal) {
                closeDocumentsModal();
            }
        });
    }
    
    // Interest Rates Modal Events
    const interestRatesModalClose = interestRatesModal?.querySelector('.modal-close');
    const interestRatesAddBtn = interestRatesModal?.querySelector('[data-action="add-interest-rate"]');
    const interestRatesEditBtn = interestRatesModal?.querySelector('[data-action="edit-interest-rate"]');
    const interestRatesViewBtn = interestRatesModal?.querySelector('[data-action="view-interest-rate"]');
    const interestRatesDeleteBtn = interestRatesModal?.querySelector('[data-action="delete-interest-rate"]');
    const interestRatesSaveBtn = interestRatesModal?.querySelector('[data-action="save-interest-rate"]');
    const interestRatesCancelBtn = interestRatesModal?.querySelector('[data-action="cancel-interest-rate"]');

    if (interestRatesModalClose) {
        interestRatesModalClose.addEventListener('click', closeInterestRatesModal);
    }

    if (interestRatesAddBtn) {
        interestRatesAddBtn.addEventListener('click', () => {
            showStatusInModal('Add new interest rate record', 'info', 'interestRatesStatusMessage');
        });
    }

    if (interestRatesEditBtn) {
        interestRatesEditBtn.addEventListener('click', () => {
            showStatusInModal('Edit mode enabled', 'info', 'interestRatesStatusMessage');
        });
    }

    if (interestRatesViewBtn) {
        interestRatesViewBtn.addEventListener('click', () => {
            showStatusInModal('Viewing interest rate details', 'info', 'interestRatesStatusMessage');
        });
    }

    if (interestRatesDeleteBtn) {
        interestRatesDeleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this interest rate record?')) {
                showStatusInModal('Interest rate record deleted', 'success', 'interestRatesStatusMessage');
            }
        });
    }

    if (interestRatesSaveBtn) {
        interestRatesSaveBtn.addEventListener('click', saveInterestRatesData);
    }

    if (interestRatesCancelBtn) {
        interestRatesCancelBtn.addEventListener('click', closeInterestRatesModal);
    }

    // Close modals when clicking outside
    if (interestRatesModal) {
        interestRatesModal.addEventListener('click', (e) => {
            if (e.target === interestRatesModal) {
                closeInterestRatesModal();
            }
        });
    }
    
    // Guarantor Modal Events
    const guarantorModalClose = guarantorModal?.querySelector('.modal-close');
    const guarantorAddBtn = guarantorModal?.querySelector('[data-action="add-guarantor"]');
    const guarantorEditBtn = guarantorModal?.querySelector('[data-action="edit-guarantor"]');
    const guarantorViewBtn = guarantorModal?.querySelector('[data-action="view-guarantor"]');
    const guarantorDeleteBtn = guarantorModal?.querySelector('[data-action="delete-guarantor"]');
    const guarantorSaveBtn = guarantorModal?.querySelector('[data-action="save-guarantor"]');
    const guarantorCancelBtn = guarantorModal?.querySelector('[data-action="cancel-guarantor"]');

    if (guarantorModalClose) guarantorModalClose.addEventListener('click', () => closeGuarantorModal());
    if (guarantorSaveBtn) guarantorSaveBtn.addEventListener('click', () => saveGuarantorData());
    if (guarantorCancelBtn) guarantorCancelBtn.addEventListener('click', () => closeGuarantorModal());
    
    if (guarantorAddBtn) {
        guarantorAddBtn.addEventListener('click', () => {
            const form = document.getElementById('guarantorForm');
            form.reset();
            const formElements = form.querySelectorAll('input, select, textarea');
            formElements.forEach(element => {
                element.disabled = false;
                if (element.hasAttribute('readonly') && !element.id.includes('Modal')) {
                    element.removeAttribute('readonly');
                }
            });
            showStatusInModal('Add mode activated - ready to enter new guarantor', 'info', 'guarantorStatusMessage');
        });
    }
    
    if (guarantorEditBtn) {
        guarantorEditBtn.addEventListener('click', () => {
            const form = document.getElementById('guarantorForm');
            const formElements = form.querySelectorAll('input:not([readonly]), select, textarea');
            formElements.forEach(element => element.disabled = false);
            showStatusInModal('Edit mode activated - form is now editable', 'info', 'guarantorStatusMessage');
        });
    }

    if (guarantorViewBtn) {
        guarantorViewBtn.addEventListener('click', () => {
            const form = document.getElementById('guarantorForm');
            const formElements = form.querySelectorAll('input, select, textarea');
            formElements.forEach(element => element.disabled = true);
            showStatusInModal('View mode activated - form is read-only', 'info', 'guarantorStatusMessage');
        });
    }

    if (guarantorDeleteBtn) {
        guarantorDeleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this guarantor record?')) {
                const form = document.getElementById('guarantorForm');
                form.reset();
                showStatusInModal('Guarantor record deleted successfully', 'success', 'guarantorStatusMessage');
            }
        });
    }

    if (guarantorModal) {
        guarantorModal.addEventListener('click', (e) => {
            if (e.target === guarantorModal) closeGuarantorModal();
        });
    }

    // Handle Escape key to close any open modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (!guarantorModal?.classList.contains('hidden')) closeGuarantorModal();
            if (!documentsModal?.classList.contains('hidden')) closeDocumentsModal();
            if (!interestRatesModal?.classList.contains('hidden')) closeInterestRatesModal();
        }
    });

    // User Defined Fields Section Handlers
    let udfFieldsData = [];
    let isUdfEditMode = false;

    function initializeUdfSection() {
        const addBtn = document.querySelector('[data-action="add"]');
        const editBtn = document.querySelector('[data-action="edit"]');
        const deleteBtn = document.querySelector('[data-action="delete"]');
        const saveBtn = document.querySelector('[data-action="save"]');
        const cancelBtn = document.querySelector('[data-action="cancel"]');

        if (addBtn) {
            addBtn.addEventListener('click', () => {
                if (activeSection === 'user-defined-fields') {
                    handleUdfAdd();
                }
            });
        }

        if (editBtn) {
            editBtn.addEventListener('click', () => {
                if (activeSection === 'user-defined-fields') {
                    handleUdfEdit();
                }
            });
        }

        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                if (activeSection === 'user-defined-fields') {
                    handleUdfDelete();
                }
            });
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                if (activeSection === 'user-defined-fields') {
                    handleUdfSave();
                }
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                if (activeSection === 'user-defined-fields') {
                    handleUdfCancel();
                }
            });
        }
    }

    function handleUdfAdd() {
        const fieldsContainer = document.getElementById('udfFieldsContainer');
        
        if (fieldsContainer) {
            fieldsContainer.classList.remove('hidden');
            renderUdfFields();
        }
        
        isUdfEditMode = true;
        showStatus('Add mode enabled. Fill in the fields and click Save', 'success');
    }

    function handleUdfEdit() {
        if (udfFieldsData.length === 0) {
            showStatus('No fields available to edit. Click Add to create fields', 'info');
            return;
        }
        
        isUdfEditMode = true;
        const fieldsContainer = document.getElementById('udfFieldsContainer');
        if (fieldsContainer) {
            const inputs = fieldsContainer.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                input.removeAttribute('readonly');
                input.removeAttribute('disabled');
            });
        }
        
        showStatus('Edit mode enabled. Modify fields and click Save', 'success');
    }

    function handleUdfDelete() {
        if (udfFieldsData.length === 0) {
            showStatus('No fields available to delete', 'info');
            return;
        }
        
        if (confirm('Are you sure you want to delete all user defined fields?')) {
            udfFieldsData = [];
            const fieldsContainer = document.getElementById('udfFieldsContainer');
            
            if (fieldsContainer) {
                fieldsContainer.classList.add('hidden');
                fieldsContainer.innerHTML = '';
            }
            
            showStatus('User defined fields deleted successfully', 'success');
        }
    }

    function handleUdfSave() {
        if (!isUdfEditMode) {
            showStatus('Click Add or Edit to make changes', 'info');
            return;
        }
        
        const fieldsContainer = document.getElementById('udfFieldsContainer');
        if (fieldsContainer) {
            const inputs = fieldsContainer.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                input.setAttribute('readonly', 'readonly');
                if (input.tagName === 'SELECT') {
                    input.setAttribute('disabled', 'disabled');
                }
            });
        }
        
        isUdfEditMode = false;
        showStatus('User defined fields saved successfully', 'success');
    }

    function handleUdfCancel() {
        if (isUdfEditMode && confirm('Discard unsaved changes?')) {
            isUdfEditMode = false;
            
            if (udfFieldsData.length === 0) {
                const fieldsContainer = document.getElementById('udfFieldsContainer');
                
                if (fieldsContainer) {
                    fieldsContainer.classList.add('hidden');
                    fieldsContainer.innerHTML = '';
                }
            }
            
            showStatus('Changes cancelled', 'info');
        } else if (!isUdfEditMode) {
            showStatus('No changes to cancel', 'info');
        }
    }

    function renderUdfFields() {
        const fieldsContainer = document.getElementById('udfFieldsContainer');
        if (!fieldsContainer) return;
        
        const fieldsHTML = `
            <div class="form-grid two-col">
                <div class="form-control-group">
                    <label for="udfField1" class="form-label">
                        <i class="bi bi-input-cursor-text" aria-hidden="true"></i>
                        <span>Reference Number</span>
                    </label>
                    <input type="text" id="udfField1" name="referenceNumber" class="form-control" placeholder="Enter reference number">
                </div>
                
                <div class="form-control-group">
                    <label for="udfField2" class="form-label">
                        <i class="bi bi-calendar3" aria-hidden="true"></i>
                        <span>Effective Date</span>
                    </label>
                    <input type="date" id="udfField2" name="effectiveDate" class="form-control">
                </div>

                <div class="form-control-group">
                    <label for="udfField3" class="form-label">
                        <i class="bi bi-list-ul" aria-hidden="true"></i>
                        <span>Category</span>
                    </label>
                    <select id="udfField3" name="category" class="form-control">
                        <option value="">Select category</option>
                        <option value="type1">Type 1</option>
                        <option value="type2">Type 2</option>
                        <option value="type3">Type 3</option>
                    </select>
                </div>

                <div class="form-control-group">
                    <label for="udfField4" class="form-label">
                        <i class="bi bi-cash" aria-hidden="true"></i>
                        <span>Custom Amount</span>
                    </label>
                    <input type="number" id="udfField4" name="customAmount" class="form-control" placeholder="0.00" step="0.01">
                </div>

                <div class="form-control-group">
                    <label for="udfField5" class="form-label">
                        <i class="bi bi-toggles" aria-hidden="true"></i>
                        <span>Status Flag</span>
                    </label>
                    <select id="udfField5" name="statusFlag" class="form-control">
                        <option value="">Select status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="pending">Pending</option>
                    </select>
                </div>

                <div class="form-control-group">
                    <label for="udfField6" class="form-label">
                        <i class="bi bi-check-circle" aria-hidden="true"></i>
                        <span>Verified</span>
                    </label>
                    <select id="udfField6" name="verified" class="form-control">
                        <option value="">Select option</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                    </select>
                </div>

                <div class="form-control-group full-row">
                    <label for="udfField7" class="form-label">
                        <i class="bi bi-chat-left-text" aria-hidden="true"></i>
                        <span>Additional Notes</span>
                    </label>
                    <textarea id="udfField7" name="additionalNotes" class="form-control" placeholder="Enter any additional notes or comments" rows="3"></textarea>
                </div>
            </div>
        `;
        
        fieldsContainer.innerHTML = fieldsHTML;
    }

    // Initialize UDF handlers
    initializeUdfSection();

    setFormEnabled(false);
    renderTable();
    showStatus('View mode. Use Add to capture a new application.', 'info');
})();
