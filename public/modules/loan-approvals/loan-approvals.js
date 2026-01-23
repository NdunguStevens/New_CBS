// Loan Approvals Module JavaScript
// Integrated with LoanApprovalsService

(async function() {
    'use strict';

    // Load required services
    const { ServiceLoader } = window;
    
    try {
        await ServiceLoader.loadCore();
        await ServiceLoader.loadLoanApprovalsService();
        await ServiceLoader.loadLookupService();
        await ServiceLoader.loadSearchService();
        console.log('✅ All services loaded successfully');
    } catch (error) {
        console.error('❌ Failed to load services:', error);
        alert('Failed to load required services. Please refresh the page.');
        return;
    }

    // Get service references
    const LoanApprovalsService = window.LoanApprovalsService;
    const LookupService = window.LookupService;
    const SearchService = window.SearchService;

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
        
        // Load application data using the service
        loadApplicationData();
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

    // Load application data from API
    async function loadApplicationData() {
        try {
            showStatus('Loading application data...', 'info');

            // Get form values
            const branchId = branchIdField?.value.trim() || '0101';
            const applicationId = applicationIdField?.value.trim();

            if (!applicationId) {
                showStatus('Please enter an Application ID', 'warning');
                return;
            }

            // Prepare request data for p_GetWFLoanApprovals
            const requestData = {
                OurBranchID: branchId,
                LogInBranchID: branchId,
                ApplicationID: applicationId,
                RefNo: 1,
                OperatorID: 'web_portal',
                Direction: 1  // 1 for next, -1 for previous
            };

            console.log('📤 Fetching loan approval data:', requestData);

            // Call the service
            const result = await LoanApprovalsService.getWFLoanApprovals(requestData);

            if (result.success && result.data) {
                console.log('✅ Data loaded successfully:', result.data);
                
                // Extract data from response
                const details01 = result.data.Details01 && result.data.Details01.length > 0 ? result.data.Details01[0] : null;
                const details02 = result.data.Details02 && result.data.Details02.length > 0 ? result.data.Details02[0] : null;
                
                if (details01 && details02) {
                    // Populate header fields from Details02
                    if (details02.ApplicationDate) {
                        applicationDateField.value = new Date(details02.ApplicationDate).toISOString().split('T')[0];
                    }
                    
                    // Populate recommendation details - Applied (from Details01)
                    document.getElementById('loanAmountApplied').value = formatNumber(details01.LoanAmount || 0);
                    document.getElementById('termApplied').value = details01.LoanTerm || '';
                    document.getElementById('repaymentFrequencyApplied').value = details02.RepaymentFrequencyID || '';
                    document.getElementById('repaymentTermApplied').value = details02.RepaymentTerm || '';
                    document.getElementById('interestRateApplied').value = details01.InterestRate || '';
                    
                    // Populate recommendation details - Recommended (from Details02)
                    document.getElementById('loanAmountRecommended').value = formatNumber(details02.LoanAmount || 0);
                    document.getElementById('termRecommended').value = details02.Term || '';
                    document.getElementById('repaymentFrequencyRecommended').value = details02.RepaymentFrequencyID || '';
                    document.getElementById('repaymentTermRecommended').value = details02.RepaymentTerm || '';
                    
                    // Populate extra recommended fields
                    document.getElementById('interestRateType').value = details02.InterestType || '';
                    document.getElementById('baseRate').value = details02.BaseRate || '0';
                    document.getElementById('loanType').value = details01.LoanType || '';
                    
                    // Populate behind the scene fields
                    document.getElementById('clientId').value = details01.ClientID || '';
                    document.getElementById('mailingAddress').value = details01.Address1 || '';
                    document.getElementById('city').value = details01.City || '';
                    document.getElementById('phone').value = details01.Phone1 || '';
                    document.getElementById('productId').value = details01.ProductID || '';
                    document.getElementById('currencyId').value = details01.CurrencyID || '';
                    document.getElementById('collateralValue').value = formatNumber(details01.CollateralValue || 0);
                    document.getElementById('noOfGuarantors').value = details01.NoOfGuarantors || '0';
                    document.getElementById('calculationMethod').value = details01.CalculationMethod || '';
                    document.getElementById('applicationStatus').value = details01.WFAppStatus || details01.WFAppStatusID || '';
                    
                    // Populate approval details table if available
                    const details03 = result.data.Details03 || [];
                    if (details03.length > 0) {
                        populateApprovalDetailsTable(details03);
                    } else {
                        // Clear table if no approval details
                        approvalDetailsTableBody.innerHTML = '<tr class="empty-state"><td colspan="6">No approval details available.</td></tr>';
                    }
                    
                    showStatus('Application data loaded successfully', 'success');
                } else {
                    showStatus('No application data found for this Application ID.', 'warning');
                }
            } else {
                console.error('❌ Failed to load data:', result.message);
                showStatus(`Error: ${result.message || 'No data returned'}`, 'error');
            }
        } catch (error) {
            console.error('❌ Error loading application data:', error);
            showStatus('Failed to load application data. Please try again.', 'error');
        }
    }

    // Format number with commas
    function formatNumber(num) {
        if (!num || num === 0) return '0.00';
        return parseFloat(num).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    // Load demo data (fallback)
    function loadDemoData() {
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
    async function handleView(e) {
        e.preventDefault();
        
        const applicationId = applicationIdField?.value.trim();
        
        if (!applicationId) {
            showStatus('Please enter an application ID to view', 'warning');
            return;
        }

        showStatus('Loading application details...', 'info');
        
        // Load data from API
        await loadApplicationData();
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

})(); // End of async IIFE
