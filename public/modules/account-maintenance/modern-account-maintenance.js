// Account Maintenance JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Sidebar item click
    document.querySelectorAll('.sidebar-item:not(.dropdown)').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Lookup buttons
    document.querySelectorAll('.btn-lookup').forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.previousElementSibling;
            alert('Lookup for: ' + (input ? input.value || 'Search' : 'Search'));
        });
    });

    // Plus buttons
    document.querySelectorAll('.btn-plus').forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.previousElementSibling;
            alert('Details for: ' + (input ? input.value || 'Field' : 'Field'));
        });
    });

    // Navigation buttons
    document.querySelectorAll('.btn-nav').forEach(btn => {
        btn.addEventListener('click', function() {
            const group = this.parentElement.querySelector('span').textContent;
            const direction = this.textContent.includes('◀') ? 'Previous' : 'Next';
            console.log(direction + ' ' + group);
        });
    });

    // Action buttons
    document.querySelectorAll('.btn-action').forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.textContent;
            console.log('Action: ' + action);
            
            // Remove underline from all
            document.querySelectorAll('.btn-action').forEach(b => b.classList.remove('underline'));
            
            // Add underline to clicked
            if (action === 'View' || action === 'Add' || action === 'Edit') {
                this.classList.add('underline');
            }
        });
    });
});
