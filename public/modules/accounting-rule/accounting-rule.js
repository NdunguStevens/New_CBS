// Accounting Rule - JavaScript Functions

// Open Rule Details Modal
function showRuleDetailsForm() {
    const modal = document.getElementById('ruleDetailsModal');
    modal.style.display = 'flex';
}

// Close Rule Details Modal
function closeRuleDetailsModal() {
    const modal = document.getElementById('ruleDetailsModal');
    modal.style.display = 'none';
}

// Minimize Rule Details Modal
function minimizeRuleDetailsModal() {
    alert('Minimize functionality');
}

// Keep old functions for compatibility
function showMainForm() {
    closeRuleDetailsModal();
}

function minimizeRuleDetails() {
    minimizeRuleDetailsModal();
}

function handleViewChange(value) {
    if (value === 'details') {
        showRuleDetailsForm();
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('ruleDetailsModal');
    if (e.target === modal) {
        closeRuleDetailsModal();
    }
});

// Button functionality
document.addEventListener('DOMContentLoaded', function() {
    // Save buttons
    const saveButtons = document.querySelectorAll('.btn-primary');
    saveButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            alert('Form saved successfully!');
        });
    });

    // Search button
    const searchBtn = document.querySelector('.search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', function(e) {
            e.preventDefault();
            alert('Search for existing rules');
        });
    }
});
