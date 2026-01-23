document.addEventListener('DOMContentLoaded', () => {
            // Sidebar Toggles
            document.querySelectorAll('.nav-toggle').forEach(btn => {
                btn.addEventListener('click', () => {
                    const section = btn.closest('.nav-section');
                    const items = section.querySelector('.nav-items');
                    const icon = btn.querySelector('.nav-chevron');

                    items.classList.toggle('collapsed');
                    if (icon) {
                        icon.style.transform = items.classList.contains('collapsed') ? 'rotate(-90deg)' : 'rotate(0deg)';
                    }
                });
            });
        });
