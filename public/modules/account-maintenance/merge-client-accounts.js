/**
 * Merge Client Accounts Module
 * Handles merging accounts from one client to another
 */
(function() {
    'use strict';

    // ============================================================
    // STATE MANAGEMENT
    // ============================================================
    const state = {
        branchId: '',
        branchName: '',
        fromClientId: '',
        fromClientName: '',
        toClientId: '',
        toClientName: '',
        fromAccounts: [],
        toAccounts: [],
        selectedAccounts: new Set()
    };

    // ============================================================
    // DOM ELEMENTS
    // ============================================================
    const elements = {
        // Branch
        branchId: document.getElementById('branchId'),
        branchName: document.getElementById('branchName'),
        btnBranchLookup: document.getElementById('btnBranchLookup'),
        
        // From Client
        fromClientId: document.getElementById('fromClientId'),
        fromClientName: document.getElementById('fromClientName'),
        btnFromClientLookup: document.getElementById('btnFromClientLookup'),
        fromAccountsGrid: document.getElementById('fromAccountsGrid'),
        selectAllFrom: document.getElementById('selectAllFrom'),
        
        // To Client
        toClientId: document.getElementById('toClientId'),
        toClientName: document.getElementById('toClientName'),
        btnToClientLookup: document.getElementById('btnToClientLookup'),
        toAccountsGrid: document.getElementById('toAccountsGrid'),
        
        // Summary
        selectedCount: document.getElementById('selectedCount'),
        totalBalance: document.getElementById('totalBalance'),
        
        // Actions
        btnView: document.getElementById('btnView'),
        btnMerge: document.getElementById('btnMerge'),
        btnClear: document.getElementById('btnClear'),
        
        // UI
        loadingOverlay: document.getElementById('loadingOverlay'),
        messageBar: document.getElementById('messageBar')
    };

    // ============================================================
    // UI HELPERS
    // ============================================================
    function showLoading(show = true) {
        if (elements.loadingOverlay) {
            elements.loadingOverlay.hidden = !show;
        }
    }

    function showMessage(message, type = 'info') {
        if (elements.messageBar) {
            elements.messageBar.textContent = message;
            elements.messageBar.className = `de-message-bar de-message-bar--${type}`;
            elements.messageBar.hidden = false;
            
            setTimeout(() => {
                elements.messageBar.hidden = true;
            }, 3000);
        }
    }

    function updateStatusBar(message) {
        const statusBar = document.querySelector('.de-status-bar');
        if (statusBar) {
            statusBar.textContent = message;
        }
    }

    // ============================================================
    // TABLE RENDERING
    // ============================================================
    function renderFromAccountsTable(accounts) {
        if (!elements.fromAccountsGrid) return;
        
        if (!accounts || accounts.length === 0) {
            elements.fromAccountsGrid.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="empty-state">
                            <i class="bi bi-inbox d-block"></i>
                            <span>No accounts found for this client.</span>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        elements.fromAccountsGrid.innerHTML = accounts.map((acc, index) => `
            <tr data-index="${index}" class="${state.selectedAccounts.has(index) ? 'selected' : ''}">
                <td>
                    <input type="checkbox" class="form-check-input account-checkbox" 
                           data-index="${index}" 
                           ${state.selectedAccounts.has(index) ? 'checked' : ''} 
                           aria-label="Select account ${acc.AccountID}" />
                </td>
                <td>${acc.AccountType || '-'}</td>
                <td>${acc.OurBranchID || '-'}</td>
                <td>${acc.ProductID || '-'}</td>
                <td class="fw-medium">${acc.AccountID || '-'}</td>
                <td class="text-end">${formatCurrency(acc.ClearBalance)}</td>
            </tr>
        `).join('');

        // Attach checkbox listeners
        elements.fromAccountsGrid.querySelectorAll('.account-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', handleAccountSelection);
        });

        // Attach row click listeners
        elements.fromAccountsGrid.querySelectorAll('tr[data-index]').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    const checkbox = row.querySelector('.account-checkbox');
                    if (checkbox) {
                        checkbox.checked = !checkbox.checked;
                        checkbox.dispatchEvent(new Event('change'));
                    }
                }
            });
        });
    }

    function renderToAccountsTable(accounts) {
        if (!elements.toAccountsGrid) return;
        
        if (!accounts || accounts.length === 0) {
            elements.toAccountsGrid.innerHTML = `
                <tr>
                    <td colspan="5">
                        <div class="empty-state">
                            <i class="bi bi-inbox d-block"></i>
                            <span>No accounts found for this client.</span>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        elements.toAccountsGrid.innerHTML = accounts.map((acc) => `
            <tr>
                <td>${acc.AccountType || '-'}</td>
                <td>${acc.OurBranchID || '-'}</td>
                <td>${acc.ProductID || '-'}</td>
                <td class="fw-medium">${acc.AccountID || '-'}</td>
                <td class="text-end">${formatCurrency(acc.ClearBalance)}</td>
            </tr>
        `).join('');
    }

    function formatCurrency(value) {
        if (value === null || value === undefined) return '-';
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    }

    // ============================================================
    // SELECTION HANDLING
    // ============================================================
    function handleAccountSelection(e) {
        const index = parseInt(e.target.dataset.index);
        const row = e.target.closest('tr');
        
        if (e.target.checked) {
            state.selectedAccounts.add(index);
            row?.classList.add('selected');
        } else {
            state.selectedAccounts.delete(index);
            row?.classList.remove('selected');
        }
        
        updateSummary();
        updateMergeButton();
    }

    function handleSelectAll(e) {
        const checkboxes = elements.fromAccountsGrid.querySelectorAll('.account-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = e.target.checked;
            const index = parseInt(checkbox.dataset.index);
            if (e.target.checked) {
                state.selectedAccounts.add(index);
            } else {
                state.selectedAccounts.delete(index);
            }
        });
        
        renderFromAccountsTable(state.fromAccounts);
        updateSummary();
        updateMergeButton();
    }

    function updateSummary() {
        const selectedCount = state.selectedAccounts.size;
        let totalBalance = 0;
        
        state.selectedAccounts.forEach(index => {
            if (state.fromAccounts[index]) {
                totalBalance += state.fromAccounts[index].ClearBalance || 0;
            }
        });
        
        if (elements.selectedCount) {
            elements.selectedCount.textContent = selectedCount;
        }
        if (elements.totalBalance) {
            elements.totalBalance.textContent = formatCurrency(totalBalance);
        }
    }

    function updateMergeButton() {
        if (elements.btnMerge) {
            const canMerge = state.fromClientId && 
                            state.toClientId && 
                            state.selectedAccounts.size > 0 &&
                            state.fromClientId !== state.toClientId;
            elements.btnMerge.disabled = !canMerge;
        }
    }

    // ============================================================
    // API CALLS (Mock for now)
    // ============================================================
    async function searchBranch(branchId) {
        showLoading(true);
        try {
            // Mock data - replace with actual API call
            await new Promise(resolve => setTimeout(resolve, 500));
            return { BranchID: branchId, BranchName: 'Head Office' };
        } catch (error) {
            console.error('Error searching branch:', error);
            showMessage('Error searching branch', 'error');
            return null;
        } finally {
            showLoading(false);
        }
    }

    async function searchClient(clientId) {
        showLoading(true);
        try {
            // Mock data - replace with actual API call
            await new Promise(resolve => setTimeout(resolve, 500));
            return { ClientID: clientId, ClientName: `Client ${clientId}` };
        } catch (error) {
            console.error('Error searching client:', error);
            showMessage('Error searching client', 'error');
            return null;
        } finally {
            showLoading(false);
        }
    }

    async function loadClientAccounts(clientId) {
        showLoading(true);
        try {
            // Mock data - replace with actual API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Sample mock accounts
            return [
                { AccountType: 'Savings', OurBranchID: '0101', ProductID: 'SAV001', AccountID: `${clientId}-001`, ClearBalance: 15000.50 },
                { AccountType: 'Current', OurBranchID: '0101', ProductID: 'CUR001', AccountID: `${clientId}-002`, ClearBalance: 45000.00 },
                { AccountType: 'Fixed Deposit', OurBranchID: '0101', ProductID: 'FD001', AccountID: `${clientId}-003`, ClearBalance: 100000.00 }
            ];
        } catch (error) {
            console.error('Error loading accounts:', error);
            showMessage('Error loading client accounts', 'error');
            return [];
        } finally {
            showLoading(false);
        }
    }

    async function mergeAccounts() {
        if (!confirm('Are you sure you want to merge the selected accounts? This action cannot be undone.')) {
            return;
        }

        showLoading(true);
        try {
            // Mock API call - replace with actual implementation
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            showMessage('Accounts merged successfully!', 'success');
            updateStatusBar('Merge completed successfully');
            
            // Clear and refresh
            clearForm();
        } catch (error) {
            console.error('Error merging accounts:', error);
            showMessage('Error merging accounts', 'error');
        } finally {
            showLoading(false);
        }
    }

    // ============================================================
    // EVENT HANDLERS
    // ============================================================
    async function handleFromClientSearch() {
        const clientId = elements.fromClientId?.value?.trim();
        if (!clientId) {
            showMessage('Please enter a Client ID', 'warning');
            return;
        }

        const client = await searchClient(clientId);
        if (client) {
            state.fromClientId = client.ClientID;
            state.fromClientName = client.ClientName;
            elements.fromClientName.value = client.ClientName;
            
            // Load accounts
            state.fromAccounts = await loadClientAccounts(clientId);
            state.selectedAccounts.clear();
            renderFromAccountsTable(state.fromAccounts);
            updateSummary();
            updateMergeButton();
            
            updateStatusBar(`Loaded ${state.fromAccounts.length} accounts for source client`);
        }
    }

    async function handleToClientSearch() {
        const clientId = elements.toClientId?.value?.trim();
        if (!clientId) {
            showMessage('Please enter a Client ID', 'warning');
            return;
        }

        if (clientId === state.fromClientId) {
            showMessage('Target client cannot be the same as source client', 'error');
            return;
        }

        const client = await searchClient(clientId);
        if (client) {
            state.toClientId = client.ClientID;
            state.toClientName = client.ClientName;
            elements.toClientName.value = client.ClientName;
            
            // Load accounts
            state.toAccounts = await loadClientAccounts(clientId);
            renderToAccountsTable(state.toAccounts);
            updateMergeButton();
            
            updateStatusBar(`Loaded ${state.toAccounts.length} accounts for target client`);
        }
    }

    async function handleBranchSearch() {
        const branchId = elements.branchId?.value?.trim();
        if (!branchId) {
            showMessage('Please enter a Branch ID', 'warning');
            return;
        }

        const branch = await searchBranch(branchId);
        if (branch) {
            state.branchId = branch.BranchID;
            state.branchName = branch.BranchName;
            elements.branchName.value = branch.BranchName;
            updateStatusBar(`Branch: ${branch.BranchName}`);
        }
    }

    function clearForm() {
        // Reset state
        state.fromClientId = '';
        state.fromClientName = '';
        state.toClientId = '';
        state.toClientName = '';
        state.fromAccounts = [];
        state.toAccounts = [];
        state.selectedAccounts.clear();
        
        // Reset form fields
        if (elements.fromClientId) elements.fromClientId.value = '';
        if (elements.fromClientName) elements.fromClientName.value = '';
        if (elements.toClientId) elements.toClientId.value = '';
        if (elements.toClientName) elements.toClientName.value = '';
        
        // Reset tables
        renderFromAccountsTable([]);
        renderToAccountsTable([]);
        
        // Reset summary
        updateSummary();
        updateMergeButton();
        
        updateStatusBar('Form cleared');
    }

    function handleClose() {
        // Send close message to parent
        if (window.parent && window.parent !== window) {
            window.parent.postMessage({ action: 'close' }, '*');
        }
    }

    // ============================================================
    // SECTION TOGGLE
    // ============================================================
    function initSectionToggles() {
        document.querySelectorAll('[data-section-toggle]').forEach(header => {
            header.addEventListener('click', () => {
                const section = header.closest('.form-section');
                const content = section.querySelector('.section-content');
                const icon = header.querySelector('.section-toggle-btn i');
                
                if (content) {
                    const isHidden = content.style.display === 'none';
                    content.style.display = isHidden ? 'block' : 'none';
                    if (icon) {
                        icon.className = isHidden ? 'bi bi-chevron-down' : 'bi bi-chevron-up';
                    }
                }
            });
        });
    }

    // ============================================================
    // INITIALIZATION
    // ============================================================
    function init() {
        console.log('[MergeClientAccounts] Initializing...');
        
        // Event listeners
        elements.btnFromClientLookup?.addEventListener('click', handleFromClientSearch);
        elements.btnToClientLookup?.addEventListener('click', handleToClientSearch);
        elements.btnBranchLookup?.addEventListener('click', handleBranchSearch);
        elements.selectAllFrom?.addEventListener('change', handleSelectAll);
        elements.btnClear?.addEventListener('click', clearForm);
        elements.btnMerge?.addEventListener('click', mergeAccounts);
        
        // Enter key handlers
        elements.fromClientId?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleFromClientSearch();
        });
        elements.toClientId?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleToClientSearch();
        });
        elements.branchId?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleBranchSearch();
        });
        
        // Window controls
        document.querySelectorAll('[data-action="close"]').forEach(btn => {
            btn.addEventListener('click', handleClose);
        });
        
        // Initialize section toggles
        initSectionToggles();
        
        // Set default branch
        elements.branchId.value = '0101';
        elements.branchName.value = 'Head Office';
        state.branchId = '0101';
        state.branchName = 'Head Office';
        
        updateStatusBar('Ready');
        console.log('[MergeClientAccounts] Initialization complete');
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
