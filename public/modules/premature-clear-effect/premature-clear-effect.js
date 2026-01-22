// Premature Clear Effect - Main JavaScript

(async function() {
    'use strict';

    // Load services
    const { ServiceLoader } = window;
    await ServiceLoader.loadCore();
    await ServiceLoader.loadPrematureClearEffectService();
    await ServiceLoader.loadSearchService();

    // Get services
    const PrematureClearEffectService = window.PrematureClearEffectService;
    const SearchService = window.SearchService;

// DOM Elements
const viewBtn = document.getElementById('viewBtn');
const editBtn = document.getElementById('editBtn');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Form Elements
const branchId = document.getElementById('branchId');
const branchName = document.getElementById('branchName');
const accountId = document.getElementById('accountId');
const searchBranchBtn = document.getElementById('searchBranchBtn');
const searchAccountBtn = document.getElementById('searchAccountBtn');

// Table Elements
const chequesTableBody = document.getElementById('chequesTableBody');

// Data Storage
let cheques = [];
let isEditMode = false;

// Event Listeners
viewBtn.addEventListener('click', viewCheques);
editBtn.addEventListener('click', enableEdit);
saveBtn.addEventListener('click', saveCheques);
cancelBtn.addEventListener('click', cancelOperation);
searchBranchBtn.addEventListener('click', searchBranch);
searchAccountBtn.addEventListener('click', searchAccount);

// Initialize
function init() {
    disableEdit();
    renderTable();
}

async function viewCheques() {
    if (!branchId.value || !branchId.value.trim()) {
        showMessage('Please enter a Branch ID', 'warning');
        branchId.focus();
        return;
    }

    if (!accountId.value || !accountId.value.trim()) {
        showMessage('Please enter an Account ID', 'warning');
        accountId.focus();
        return;
    }

    async function fetchValueDatedTransactions() {
        try {
            const requestData = {
                OurBranchID: branchId.value.trim(),
                AccountID: accountId.value.trim(),
                OperatorID: "web_portal" // Get from logged-in user context
            };

            console.log('🚀 Starting API request...');
            console.log('📋 Request Parameters:', requestData);
            
            showMessage('Loading cheques...', 'info');

            const result = await PrematureClearEffectService.getAccountValueDatedTrx(requestData);

            console.log('✅ API Call Complete');
            console.log('📊 Full Result Object:', result);
            console.log('📈 Success:', result.success);
            console.log('🔢 Response Code:', result.code);
            console.log('💬 Message:', result.message);
            console.log('📦 Data:', result.data);

            if (result.success) {
                // Backend returns Details array with transaction data
                const transactions = result.data.Details || result.data;
                
                console.log('🎯 Transactions Found:', transactions);
                console.log('📏 Transaction Count:', transactions ? transactions.length : 0);
                
                if (transactions && transactions.length > 0) {
                    cheques = transactions;
                    renderTable();
                    showMessage(`✅ Loaded ${transactions.length} cheque(s) successfully`, 'success');
                    console.log('✨ Rendered table with', transactions.length, 'records');
                } else {
                    cheques = [];
                    renderTable();
                    showMessage('ℹ️ No cheques found for this account', 'info');
                    console.log('⚠️ No transactions returned from API');
                }
            } else {
                console.warn('❌ API returned error');
                console.warn('Error Code:', result.code);
                console.warn('Error Message:', result.message);
                
                // Handle specific error codes
                if (result.code === '091') {
                    showMessage('❌ Account not found. Please check and try again.', 'warning');
                } else {
                    showMessage(`❌ ${result.message || 'Failed to load cheques'}`, 'error');
                }
                cheques = [];
                renderTable();
            }
        } catch (error) {
            console.error('💥 Exception caught in fetchValueDatedTransactions');
            console.error('Error Type:', error.name);
            console.error('Error Message:', error.message);
            console.error('Error Stack:', error.stack);
            
            showMessage('💥 Error loading cheques: ' + error.message, 'error');
            cheques = [];
            renderTable();
        }
    }
    
    fetchValueDatedTransactions();
}

function enableEdit() {
    if (cheques.length === 0) {
        showMessage('No records to edit. Please view cheques first.', 'warning');
        return;
    }

    isEditMode = true;
    accountId.disabled = false;
    viewBtn.disabled = false;
    editBtn.disabled = true;
    saveBtn.disabled = false;
    
    showMessage('Edit mode enabled', 'info');
}

function disableEdit() {
    isEditMode = false;
    accountId.disabled = false;
    viewBtn.disabled = false;
    editBtn.disabled = false;
    saveBtn.disabled = true;
}

function saveCheques() {
    if (!accountId.value.trim()) {
        showMessage('Please enter an Account ID', 'warning');
        return;
    }

    if (confirm('Are you sure you want to save the changes?')) {
        // In a real application, this would save data to backend
        showMessage('Changes saved successfully', 'success');
        disableEdit();
    }
}

function cancelOperation() {
    if (isEditMode) {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
            disableEdit();
            // Reload original data
            cheques = [];
            renderTable();
            showMessage('Operation cancelled', 'info');
        }
    } else {
        // Reset form
        branchId.value = '0101';
        branchName.value = 'Head Office';
        accountId.value = '';
        cheques = [];
        renderTable();
        showMessage('Form reset successfully', 'info');
    }
}

function searchBranch() {
    // Branch search functionality - to be implemented with real data
    showMessage('Branch search feature - connect to backend', 'info');
}

function searchAccount() {
    if (!accountId.value.trim()) {
        showMessage('Please enter an Account ID', 'warning');
        return;
    }

    // Account search functionality - to be implemented with real data
    showMessage('Account search feature - connect to backend', 'info');
}

function renderTable() {
    chequesTableBody.innerHTML = '';

    if (cheques.length === 0) {
        chequesTableBody.innerHTML = `
            <tr class="empty-row">
                <td colspan="6">No records to display.</td>
            </tr>
        `;
        return;
    }

    cheques.forEach((cheque) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${cheque.chequeId}</td>
            <td>${cheque.chequeDate}</td>
            <td>${cheque.valueDate}</td>
            <td>${formatCurrency(cheque.amount)}</td>
            <td>${cheque.accountId}</td>
            <td>${cheque.bankName}</td>
        `;
        chequesTableBody.appendChild(row);
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function showMessage(message, type) {
    // Simple alert for now - can be replaced with toast notifications
    const icon = {
        success: '✓',
        error: '✗',
        warning: '⚠',
        info: 'ℹ'
    };

    alert(`${icon[type] || ''} ${message}`);
}

// Initialize on load
init();

})();
