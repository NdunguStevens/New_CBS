/**
 * Bill Contract Maintenance/Liquidation/Cancellation
 */
document.addEventListener('DOMContentLoaded', () => {
    // Handle "View" toggle
    document.querySelectorAll('.cm-nav-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const container = btn.closest('.cm-nav-section');
            const items = container.querySelector('.cm-nav-items');
            if (items) {
                items.hidden = !items.hidden;
                const icon = btn.querySelector('.bi');
                if (items.hidden) {
                    icon?.classList.replace('bi-chevron-down', 'bi-chevron-right');
                } else {
                    icon?.classList.replace('bi-chevron-right', 'bi-chevron-down');
                }
            }
        });
    });

    // Handle "DataEntry" sidebar buttons to open parent modals
    document.querySelectorAll('[data-open-parent-modal]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const modalId = btn.getAttribute('data-open-parent-modal');
            console.log('Opening modal:', modalId);

            // Check if we are inside an iframe and have access to parent
            if (window.parent && window.parent.bootstrap && window.parent.bootstrap.Modal) {
                const modalEl = window.parent.document.getElementById(modalId);
                if (modalEl) {
                    const modalInstance = window.parent.bootstrap.Modal.getOrCreateInstance(modalEl);
                    modalInstance.show();
                } else {
                    console.error('Modal element not found in parent document:', modalId);
                }
            } else {
                console.warn('Cannot access parent window or Bootstrap modal instance.');
            }
        });
    });
});
