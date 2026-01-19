// Voucher Printing Format - Main JavaScript

// DOM Elements
const formatBtn = document.getElementById('formatBtn');
const viewBtn = document.getElementById('viewBtn');
const editBtn = document.getElementById('editBtn');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Form Elements
const format = document.getElementById('format');
const voucherFormatType = document.getElementById('voucherFormatType');
const formatPreview = document.getElementById('formatPreview');

// State
let isEditMode = false;

// Event Listeners
formatBtn.addEventListener('click', generateFormat);
viewBtn.addEventListener('click', viewFormat);
editBtn.addEventListener('click', enableEdit);
saveBtn.addEventListener('click', saveFormat);
cancelBtn.addEventListener('click', cancelOperation);
format.addEventListener('change', loadFormatTemplate);
voucherFormatType.addEventListener('change', updateFormatType);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    disableEdit();
});

function generateFormat() {
    if (!format.value) {
        showMessage('Please select a format first', 'warning');
        return;
    }

    const formatType = voucherFormatType.value;
    const template = getFormatTemplate(formatType);
    
    formatPreview.value = template;
    showMessage('Format generated successfully', 'success');
}

function viewFormat() {
    if (!format.value) {
        showMessage('Please select a format to view', 'warning');
        return;
    }

    if (!formatPreview.value.trim()) {
        showMessage('No format to view. Click "Format" to generate.', 'info');
        return;
    }

    // In a real application, this would open a print preview
    showMessage('Format preview loaded', 'info');
}

function enableEdit() {
    if (!formatPreview.value.trim()) {
        showMessage('No format to edit. Click "Format" to generate first.', 'warning');
        return;
    }

    isEditMode = true;
    formatPreview.readOnly = false;
    formatPreview.style.backgroundColor = '#FFFEF0';
    
    editBtn.disabled = true;
    saveBtn.disabled = false;
    formatBtn.disabled = true;
    
    showMessage('Edit mode enabled. Modify the format and click Save.', 'info');
}

function disableEdit() {
    isEditMode = false;
    formatPreview.readOnly = true;
    formatPreview.style.backgroundColor = '#FFFFFF';
    
    editBtn.disabled = false;
    saveBtn.disabled = true;
    formatBtn.disabled = false;
}

function saveFormat() {
    if (!formatPreview.value.trim()) {
        showMessage('No format to save', 'warning');
        return;
    }

    if (confirm('Are you sure you want to save this format?')) {
        // In a real application, this would save to backend
        console.log('Saving format:', {
            format: format.value,
            type: voucherFormatType.value,
            template: formatPreview.value
        });
        
        disableEdit();
        showMessage('Format saved successfully', 'success');
    }
}

function cancelOperation() {
    if (isEditMode) {
        if (confirm('Discard changes and exit edit mode?')) {
            disableEdit();
            showMessage('Edit mode cancelled', 'info');
        }
    } else {
        // Reset form
        format.value = '';
        voucherFormatType.value = 'single-row';
        formatPreview.value = '';
        showMessage('Form reset successfully', 'info');
    }
}

function loadFormatTemplate() {
    if (!format.value) {
        formatPreview.value = '';
        return;
    }

    // In a real application, this would load format from backend
    showMessage('Format template ready. Click "Format" to generate.', 'info');
}

function updateFormatType() {
    if (formatPreview.value.trim()) {
        if (confirm('Changing format type will clear current preview. Continue?')) {
            formatPreview.value = '';
        } else {
            // Revert selection (would need to track previous value)
            return;
        }
    }
}

function getFormatTemplate(type) {
    const templates = {
        'single-row': `
╔════════════════════════════════════════════════════════════════════════╗
║                          VOUCHER PRINTING FORMAT                       ║
║                              SINGLE ROW                                ║
╠════════════════════════════════════════════════════════════════════════╣
║ Date: [DATE]                                    Voucher No: [VOUCHER]  ║
║ Account: [ACCOUNT]                              Branch: [BRANCH]       ║
║ Description: [DESCRIPTION]                                             ║
║ Debit: [DEBIT]                                  Credit: [CREDIT]       ║
╚════════════════════════════════════════════════════════════════════════╝
        `.trim(),
        
        'multi-row': `
╔════════════════════════════════════════════════════════════════════════╗
║                          VOUCHER PRINTING FORMAT                       ║
║                              MULTI ROW                                 ║
╠════════════════════════════════════════════════════════════════════════╣
║ Voucher No: [VOUCHER]                                                  ║
║ Date: [DATE]                                                           ║
║ Branch: [BRANCH]                                                       ║
╠════════════════════════════════════════════════════════════════════════╣
║ Line  Account          Description              Debit        Credit    ║
╠════════════════════════════════════════════════════════════════════════╣
║ [1]   [ACCOUNT1]       [DESC1]                 [DEBIT1]     [CREDIT1] ║
║ [2]   [ACCOUNT2]       [DESC2]                 [DEBIT2]     [CREDIT2] ║
║ [3]   [ACCOUNT3]       [DESC3]                 [DEBIT3]     [CREDIT3] ║
╠════════════════════════════════════════════════════════════════════════╣
║ TOTAL:                                          [TOTAL_DR]  [TOTAL_CR] ║
╚════════════════════════════════════════════════════════════════════════╝
        `.trim(),
        
        'summary': `
╔════════════════════════════════════════════════════════════════════════╗
║                          VOUCHER PRINTING FORMAT                       ║
║                              SUMMARY                                   ║
╠════════════════════════════════════════════════════════════════════════╣
║ Period: [PERIOD]                                Voucher Count: [COUNT] ║
║ Total Debit: [TOTAL_DEBIT]                                             ║
║ Total Credit: [TOTAL_CREDIT]                                           ║
║ Difference: [DIFFERENCE]                                               ║
╚════════════════════════════════════════════════════════════════════════╝
        `.trim()
    };

    return templates[type] || templates['single-row'];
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
