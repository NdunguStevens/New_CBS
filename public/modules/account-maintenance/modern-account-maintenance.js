// Account Maintenance JavaScript
(function () {
    const CHILD_FORMS = {
        'documents': 'DataEntry/account-documents.html',
        'signatories': 'DataEntry/account-signatories.html',
        'account-sweeping': 'DataEntry/account-sweeping.html',
        'nomination': 'DataEntry/account-nomination.html',
        'closing': 'DataEntry/account-closing.html',
        'charge-rates': 'DataEntry/account-charge-rates.html',
        'blocking-unblocking': 'DataEntry/account-blocking-unblocking.html',
        'user-defined-fields': 'DataEntry/user-defined-fields.html',
        'account-classification': 'DataEntry/account-classification.html',
        'account-notification': 'DataEntry/account-notification.html',
        'special-conditions': 'DataEntry/account-special-conditions.html',
        'interest-rates': 'DataEntry/account-interest-rates.html',
        'account-notes': 'DataEntry/account-notes.html',
        'freeze-release': 'DataEntry/account-freeze-release.html',
        'card-maintenance': 'DataEntry/card-maintenance.html',
        'cheque-book': 'DataEntry/account-cheque-book.html',
        'stop-payment-void': 'DataEntry/account-stop-payment-void.html',
        'cancel-stop-payment': 'DataEntry/account-cancel-stop-payment.html',
        'activate-dormant': 'DataEntry/account-activate-dormant.html',
        'reminders': 'DataEntry/account-reminders.html',
        'account-activation': 'DataEntry/account-activation.html',
        'account-transfer': 'DataEntry/account-transfer.html',
        'statement-view': 'View/statement-view.html',
        'signature-photo': 'View/signature-photo.html',
        'client-portfolio': 'View/client-portfolio.html',
        'loan-repayment-details': 'View/loan-repayment-details.html',
        'debit-interest-worksheet': 'View/debit-interest-worksheet.html',
        'credit-interest-worksheet': 'View/credit-interest-worksheet.html'
    };

    function getOverlayEls() {
        return {
            overlay: document.querySelector('[data-child-overlay]'),
            iframe: document.querySelector('[data-child-iframe]')
        };
    }

    const THEME_VAR_KEYS = [
        // Core theme vars used by modern-account-maintenance.css and DataEntry overlay
        '--copilot-bg-gradient',
        '--copilot-primary',
        '--copilot-primary-hover',
        '--copilot-text-main',
        '--copilot-text-muted',
        '--copilot-card-bg',
        '--kairo-border-color',
        '--kairo-font-family',
        '--kairo-font-size',

        // New form background overrides
        '--kairo-form-canvas-bg',
        '--kairo-form-surface-bg',
        '--kairo-form-actions-bg'
    ];

    function copyThemeVarsToDocument(targetDoc) {
        if (!targetDoc || !targetDoc.documentElement) return;
        const computed = getComputedStyle(document.documentElement);
        THEME_VAR_KEYS.forEach((key) => {
            const value = computed.getPropertyValue(key);
            const trimmed = value === undefined || value === null ? '' : String(value).trim();
            if (trimmed) targetDoc.documentElement.style.setProperty(key, trimmed);
        });
    }

    function applyThemeVarsToChildIframe() {
        const { iframe } = getOverlayEls();
        if (!iframe) return;
        try {
            const doc = iframe.contentDocument;
            if (!doc) return;
            copyThemeVarsToDocument(doc);
        } catch {
            // ignore
        }
    }

    function setOverlayOpen(isOpen) {
        const { overlay } = getOverlayEls();
        if (!overlay) return;
        overlay.classList.toggle('is-open', Boolean(isOpen));
        overlay.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }

    function openChildForm(childKey) {
        const path = CHILD_FORMS[childKey];
        const { iframe } = getOverlayEls();
        if (!path || !iframe) return;
        iframe.onload = function () {
            applyThemeVarsToChildIframe();
        };
        iframe.src = path;
        setOverlayOpen(true);
    }

    function closeChildForm() {
        const { iframe } = getOverlayEls();
        if (iframe) iframe.src = 'about:blank';
        setOverlayOpen(false);
    }

    function setSectionOpen(sectionEl, isOpen) {
        if (!sectionEl) return;
        sectionEl.classList.toggle('is-open', Boolean(isOpen));

        const toggle = sectionEl.querySelector('.nav-arrow');
        const items = sectionEl.querySelector('.nav-items');

        if (toggle) toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (items) items.hidden = !isOpen;
    }

    function wireNavSections() {
        const sections = Array.from(document.querySelectorAll('[data-nav-section]'));
        if (!sections.length) return;

        sections.forEach(section => {
            const toggle = section.querySelector('.nav-arrow');
            if (!toggle) return;

            toggle.addEventListener('click', function () {
                const willOpen = !section.classList.contains('is-open');

                // behave like a dropdown: opening one closes the other
                sections.forEach(s => setSectionOpen(s, false));
                setSectionOpen(section, willOpen);
            });
        });

        // ensure initial state is consistent with markup
        sections.forEach(section => {
            const initiallyOpen = section.classList.contains('is-open');
            setSectionOpen(section, initiallyOpen);
        });
    }

    function wireSidebar() {
        document.querySelectorAll('.sidebar-item[data-child-form]').forEach(item => {
            item.addEventListener('click', function () {
                document.querySelectorAll('.sidebar-item[data-child-form]').forEach(i => i.classList.remove('active'));
                this.classList.add('active');

                const childKey = this.getAttribute('data-child-form');
                if (childKey) openChildForm(childKey);
            });
        });
    }

    function wireOverlayClose() {
        const { overlay } = getOverlayEls();
        if (!overlay) return;

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) closeChildForm();
        });

        window.addEventListener('message', function (event) {
            const data = event && event.data;
            if (!data || typeof data !== 'object') return;
            if (data.type === 'accountMaintenanceChildClose') closeChildForm();
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeChildForm();
        });
    }

    function wireLookupButtons() {
        document.querySelectorAll('.btn-lookup').forEach(btn => {
            btn.addEventListener('click', function () {
                const input = this.previousElementSibling;
                alert('Lookup for: ' + (input ? input.value || 'Search' : 'Search'));
            });
        });
    }

    function wirePlusButtons() {
        document.querySelectorAll('.btn-plus').forEach(btn => {
            btn.addEventListener('click', function () {
                const input = this.previousElementSibling;
                alert('Details for: ' + (input ? input.value || 'Field' : 'Field'));
            });
        });
    }

    function wireNavButtons() {
        document.querySelectorAll('.btn-nav').forEach(btn => {
            btn.addEventListener('click', function () {
                const group = this.parentElement.querySelector('span').textContent;
                const direction = this.textContent.includes('◀') ? 'Previous' : 'Next';
                console.log(direction + ' ' + group);
            });
        });
    }

    function wireActionButtons() {
        document.querySelectorAll('.btn-action').forEach(btn => {
            btn.addEventListener('click', function () {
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
    }

    document.addEventListener('DOMContentLoaded', function () {
        wireNavSections();
        wireSidebar();
        wireOverlayClose();
        wireLookupButtons();
        wirePlusButtons();
        wireNavButtons();
        wireActionButtons();

        // If the host app uses KairoTheme, it will dispatch these on the parent window.
        try {
            const host = window.parent && window.parent !== window ? window.parent : window;
            host.addEventListener('kairo-theme-model-changed', applyThemeVarsToChildIframe);
            host.addEventListener('kairo-theme-changed', applyThemeVarsToChildIframe);
        } catch {
            // ignore
        }
    });
})();
