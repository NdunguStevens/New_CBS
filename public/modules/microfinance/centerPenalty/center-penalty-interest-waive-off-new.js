const penaltyData = [{branchId: '0101', centerId: 'C001', schemeId: 'S001', accounts: [{accountId: 'ACC001', accountName: 'John Doe', penaltyAmount: 500, penaltyWaived: 0, penaltySuspended: 0, receivable: 500, overdue: 200, accruedUpto: '2025-01-01', appliedUpto: '2025-01-15'}], reason: '', waiveOffStatus: '', createdBy: 'User1', createdOn: '2025-01-01', modifiedBy: 'User2', modifiedOn: '2025-01-02', supervisedBy: 'Supervisor', supervisedOn: '2025-01-03'}];
let currentData = null, editMode = false;
function handleBranchSearch() { showStatus('Lookup (Branch) is a UI stub', 'info'); }
function handleCenterSearch() { showStatus('Lookup (Center) is a UI stub', 'info'); }
function handleSchemeSearch() { showStatus('Lookup (Scheme) is a UI stub', 'info'); }
function loadPenaltyAccounts(accounts) { const tbody = document.querySelector('#penaltyTable tbody'); tbody.innerHTML = accounts.length ? accounts.map(a => `<tr><td><input type="checkbox"></td><td>${a.accountId}</td><td>${a.accountName}</td><td>${a.penaltyAmount}</td><td>${a.penaltyWaived}</td><td>${a.penaltySuspended}</td><td>${a.receivable}</td><td>${a.overdue}</td><td>${a.accruedUpto}</td><td>${a.appliedUpto}</td></tr>`).join('') : '<tr class="empty-row"><td colspan="10">No records to display</td></tr>'; }
function handleView() { if (!currentData) { showStatus('Load scheme first', 'error'); return; } showStatus(`Viewing penalties for scheme '${currentData.schemeId}'`, 'info'); }
function handleAdd() { editMode = true; setEditMode(true); showStatus('Add mode enabled', 'info'); }
function handleEdit() { editMode = !editMode; setEditMode(editMode); }
function handleDelete() { showStatus('Penalty records deleted', 'danger'); clearForm(); }
function handleSave() { if (!document.getElementById('Reason').value) { showStatus('Enter reason', 'error'); return; } showStatus('Penalty waive off saved', 'success'); editMode = false; setEditMode(false); }
function handleCancel() { clearForm(); }
function clearForm() { document.getElementById('BranchId').value = ''; document.getElementById('CenterId').value = ''; document.getElementById('SchemeId').value = ''; document.getElementById('Reason').value = ''; document.getElementById('PenaltyWaivedOff').value = ''; loadPenaltyAccounts([]); showStatus('Cancelled', 'info'); }
function setEditMode(enabled) { document.getElementById('Reason').disabled = !enabled; document.getElementById('PenaltyWaivedOff').disabled = !enabled; document.querySelector('[data-cpiw-action="save"]').disabled = !enabled; document.querySelector('[data-cpiw-action="delete"]').disabled = !enabled; }
function showStatus(msg, type = 'info') { const el = document.getElementById('statusMessage'); el.classList.remove('hidden'); el.querySelector('.status-text').textContent = msg; el.className = `status show status-${type}`; setTimeout(() => { el.classList.remove('show'); el.classList.add('hidden'); }, 4000); }
document.addEventListener('DOMContentLoaded', () => { 
    document.querySelector('[data-cpiw-lookup="branch"]').addEventListener('click', handleBranchSearch);
    document.querySelector('[data-cpiw-lookup="center"]').addEventListener('click', handleCenterSearch);
    document.querySelector('[data-cpiw-lookup="scheme"]').addEventListener('click', handleSchemeSearch);
    document.querySelector('[data-cpiw-action="view"]').addEventListener('click', handleView);
    document.querySelector('[data-cpiw-action="add"]').addEventListener('click', handleAdd);
    document.querySelector('[data-cpiw-action="edit"]').addEventListener('click', handleEdit);
    document.querySelector('[data-cpiw-action="delete"]').addEventListener('click', handleDelete);
    document.querySelector('[data-cpiw-action="save"]').addEventListener('click', handleSave);
    document.querySelector('[data-cpiw-action="cancel"]').addEventListener('click', handleCancel);
    const style = document.createElement('style'); 
    style.textContent = `.input-group-icon { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; margin-left: -35px; color: var(--text-gray); cursor: pointer; }`; 
    document.head.appendChild(style); 
});