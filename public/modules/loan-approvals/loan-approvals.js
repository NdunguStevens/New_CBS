// Loan Approvals Module JavaScript
// Matching Overdraft Applications functionality

(function() {
    'use strict';

    // DOM Elements
    const form = document.getElementById('loanApprovalsForm');
    const statusMessage = document.getElementById('statusMessage');
    const approvalDetailsTableBody = document.getElementById('approvalDetailsTableBody');

    // Form fields
    const branchIdField = document.getElementById('branchId');
    const branchDescriptionField = document.getElementById('branchDescription');
    const referenceNoField = document.getElementById('referenceNo');
    const workflowTypeIdField = document.getElementById('workflowTypeId');
    const applicationIdField = document.getElementById('applicationId');
    const applicationDateField = document.getElementById('applicationDate');

    // Initialize module
    function init() {
        attachEventListeners();
        setDefaultDate();
    }

    // Attach event listeners
    function attachEventListeners() {
        // Search buttons
        document.querySelector('[data-action="search-branch"]')?.addEventListener('click', searchBranch);
        document.querySelector('[data-action="search-workflow"]')?.addEventListener('click', searchWorkflow);
        document.querySelector('[data-action="search-application"]')?.addEventListener('click', searchApplication);

        // Action buttons
        document.querySelector('[data-action="view"]')?.addEventListener('click', handleView);
        document.querySelector('[data-action="edit"]')?.addEventListener('click', handleEdit);
        document.querySelector('[data-action="reject"]')?.addEventListener('click', handleReject);
        document.querySelector('[data-action="approve"]')?.addEventListener('click', handleApprove);
        document.querySelector('[data-action="cancel"]')?.addEventListener('click', handleCancel);

        // Status message close button
        document.querySelector('.status-close')?.addEventListener('click', hideStatus);

        // Form validation
        form?.addEventListener('submit', handleSubmit);

        // Branch ID field - auto-populate description
        branchIdField?.addEventListener('blur', handleBranchIdBlur);
    }

    // Set default date to today
    function setDefaultDate() {
        if (applicationDateField && !applicationDateField.value) {
            const today = new Date().toISOString().split('T')[0];
            applicationDateField.value = today;
        }
    }

    // Search handlers
    function searchBranch(e) {
        e.preventDefault();
        showStatus('Search branch functionality would open a dialog here', 'info');
    }

    function searchWorkflow(e) {
        e.preventDefault();
        showStatus('Search workflow functionality would open a dialog here', 'info');
    }

    function searchApplication(e) {
        e.preventDefault();
        showStatus('Search application functionality would open a dialog here', 'info');
        
        // Simulate loading application data
        setTimeout(() => {
            loadApplicationData();
        }, 500);
    }

    // Handle branch ID blur - auto-populate description
    function handleBranchIdBlur() {
        const branchId = branchIdField?.value.trim();
        
        if (branchId && branchDescriptionField) {
            // Simulate branch lookup
            const branchData = {
                '0101': 'Head Office',
                '0102': 'Branch 1',
                '0103': 'Branch 2'
            };
            
            branchDescriptionField.value = branchData[branchId] || '';
        }
    }

    // Load application data (demo)
    function loadApplicationData() {
        // Populate recommendation details
        document.getElementById('loanAmountApplied').value = '500,000.00';
        document.getElementById('termApplied').value = '12';
        document.getElementById('repaymentTermApplied').value = '12';
        document.getElementById('approvedAmountApplied').value = '450,000.00';
        document.getElementById('interestRateApplied').value = '12.5';

        document.getElementById('loanAmountRecommended').value = '450,000.00';
        document.getElementById('termRecommended').value = '12';
        document.getElementById('repaymentTermRecommended').value = '12';
        document.getElementById('interestRateType').value = 'Fixed';
        document.getElementById('baseRate').value = '10.0';
        document.getElementById('loanType').value = 'Personal Loan';

        // Populate behind the scene
        document.getElementById('clientId').value = 'CL001234';
        document.getElementById('mailingAddress').value = '123 Main Street, Nairobi';
        document.getElementById('city').value = 'Nairobi';
        document.getElementById('phone').value = '+254 712 345 678';
        document.getElementById('productId').value = 'PL001';
        document.getElementById('currencyId').value = 'KES';
        document.getElementById('collateralValue').value = '600,000.00';
        document.getElementById('noOfGuarantors').value = '2';
        document.getElementById('calculationMethod').value = 'Reducing Balance';
        document.getElementById('applicationStatus').value = 'Pending Approval';

        // Populate approval details table
        populateApprovalDetailsTable([
            {
                ruleId: 'RULE001',
                upperLimit: '500,000.00',
                appraisedBy: 'John Doe',
                appraisedOn: '2026-01-10',
                appraisedAmount: '450,000.00',
                remarks: 'Approved within limit'
            },
            {
                ruleId: 'RULE002',
                upperLimit: '1,000,000.00',
                appraisedBy: 'Jane Smith',
                appraisedOn: '2026-01-12',
                appraisedAmount: '450,000.00',
                remarks: 'Additional verification completed'
            }
        ]);

        showStatus('Application data loaded successfully', 'success');
    }

    // Populate approval details table
    function populateApprovalDetailsTable(data) {
        if (!approvalDetailsTableBody) return;

        if (!data || data.length === 0) {
            approvalDetailsTableBody.innerHTML = '<tr class="empty-state"><td colspan="6">No records to display.</td></tr>';
            return;
        }

        approvalDetailsTableBody.innerHTML = data.map(item => `
            <tr>
                <td>${escapeHtml(item.ruleId)}</td>
                <td>${escapeHtml(item.upperLimit)}</td>
                <td>${escapeHtml(item.appraisedBy)}</td>
                <td>${escapeHtml(item.appraisedOn)}</td>
                <td>${escapeHtml(item.appraisedAmount)}</td>
                <td>${escapeHtml(item.remarks)}</td>
            </tr>
        `).join('');
    }

    // Action handlers
    function handleView(e) {
        e.preventDefault();
        
        const applicationId = applicationIdField?.value.trim();
        
        if (!applicationId) {
            showStatus('Please enter an application ID to view', 'warning');
            return;
        }

        showStatus('Opening application details...', 'info');
        
        // Simulate loading data
        setTimeout(() => {
            loadApplicationData();
        }, 300);
    }

    function handleEdit(e) {
        e.preventDefault();
        
        const applicationId = applicationIdField?.value.trim();
        
        if (!applicationId) {
            showStatus('Please enter an application ID to edit', 'warning');
            return;
        }

        // Enable form fields for editing
        const fields = form.querySelectorAll('.form-control:not([readonly])');
        fields.forEach(field => {
            field.disabled = false;
        });

        showStatus('Application ready for editing', 'info');
    }

    function handleReject(e) {
        e.preventDefault();
        
        const applicationId = applicationIdField?.value.trim();
        
        if (!applicationId) {
            showStatus('Please enter an application ID to reject', 'warning');
            return;
        }

        if (confirm('Are you sure you want to reject this loan application?')) {
            showStatus('Application rejected successfully', 'success');
            
            // Update status
            const statusField = document.getElementById('applicationStatus');
            if (statusField) {
                statusField.value = 'Rejected';
            }
        }
    }

    function handleApprove(e) {
        e.preventDefault();
        
        const applicationId = applicationIdField?.value.trim();
        
        if (!applicationId) {
            showStatus('Please enter an application ID to approve', 'warning');
            return;
        }

        if (confirm('Are you sure you want to approve this loan application?')) {
            showStatus('Application approved successfully', 'success');
            
            // Update status
            const statusField = document.getElementById('applicationStatus');
            if (statusField) {
                statusField.value = 'Approved';
            }
        }
    }

    function handleCancel(e) {
        e.preventDefault();
        
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
            resetForm();
            showStatus('Form reset successfully', 'info');
        }
    }

    // Form submission handler
    function handleSubmit(e) {
        e.preventDefault();
        
        if (validateForm()) {
            showStatus('Form submitted successfully', 'success');
        }
    }

    // Form validation
    function validateForm() {
        const requiredFields = form.querySelectorAll('[data-required="true"]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                field.style.borderColor = 'var(--danger-color)';
                isValid = false;
            } else {
                field.style.borderColor = '';
            }
        });

        if (!isValid) {
            showStatus('Please fill in all required fields', 'error');
        }

        return isValid;
    }

    // Reset form
    function resetForm() {
        form?.reset();
        setDefaultDate();
        approvalDetailsTableBody.innerHTML = '<tr class="empty-state"><td colspan="6">No records to display.</td></tr>';
        
        // Clear behind the scene fields
        document.getElementById('clientId').value = '';
        document.getElementById('mailingAddress').value = '';
        document.getElementById('city').value = '';
        document.getElementById('phone').value = '';
        document.getElementById('productId').value = '';
        document.getElementById('currencyId').value = '';
        document.getElementById('collateralValue').value = '';
        document.getElementById('noOfGuarantors').value = '';
        document.getElementById('calculationMethod').value = '';
        document.getElementById('applicationStatus').value = '';
    }

    // Status message functions
    function showStatus(message, type = 'info') {
        if (!statusMessage) return;

        const iconMap = {
            success: 'bi-check-circle-fill',
            error: 'bi-exclamation-circle-fill',
            warning: 'bi-exclamation-triangle-fill',
            info: 'bi-info-circle-fill'
        };

        const icon = statusMessage.querySelector('.bi');
        const text = statusMessage.querySelector('.status-text');

        if (icon && text) {
            icon.className = `bi ${iconMap[type] || iconMap.info}`;
            text.textContent = message;
            statusMessage.className = `status ${type}`;
            
            // Auto-hide after 5 seconds
            setTimeout(hideStatus, 5000);
        }
    }

    function hideStatus() {
        if (statusMessage) {
            statusMessage.classList.add('hidden');
        }
    }

    // Utility functions
    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, m => map[m]);
    }

    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency: 'KES'
        }).format(amount);
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-KE', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(date);
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
