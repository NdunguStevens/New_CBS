// Product Maintenance JavaScript
(function () {
    console.warn('=== Product Maintenance (SB,CA,CS,SH) Script Starting ===');
    
    const CHILD_FORMS = {
        'product-gl-interface': 'product-gl-interface.html',
        'product-documents': 'product-documents.html',
        'dormant-account': 'dormant-account.html',
        'settings': 'product-parameters.html',
        'user-defined-fields': 'user-defined-fields.html',
        'product-charges': 'product-charges.html',
        'product-notification': 'product-notification.html'
    };

    function getOverlayEls() {
        return {
            overlay: document.querySelector('[data-child-overlay]'),
            iframe: document.querySelector('[data-child-iframe]')
        };
    }

    function setOverlayOpen(isOpen) {
        const { overlay } = getOverlayEls();
        if (!overlay) return;
        overlay.classList.toggle('is-open', Boolean(isOpen));
        overlay.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }

    function getProductID() {
        const productInput = document.getElementById('ProductID');
        return productInput ? productInput.value.trim() : '';
    }

    function getBranchID() {
        return window.SESSION?.BranchID || '0101';
    }

    function getBankID() {
        return window.SESSION?.BankID || '00';
    }

    function getOperatorID() {
        return window.SESSION?.OperatorID || 'ADMIN';
    }

    function getModuleID() {
        return 2525;
    }

    function buildGLInterfaceRequestData() {
        const productID = getProductID();
        
        console.warn('[Product Maintenance] Product ID:', productID);
        
        if (!productID) {
            alert('Please enter or select a Product ID first');
            return null;
        }

        const now = new Date();
        const timestamp = now.toLocaleString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }).replace(',', '');

        const requestData = {
            RequestID: 'dbo.p_GetGLInterface',
            FormId: 'dbo.p_GetGLInterface',
            RequestData: {
                OurBranchID: getBranchID(),
                BankID: getBankID(),
                RelevantID: productID,
                ModuleID: getModuleID(),
                OperatorID: getOperatorID()
            },
            RequestTime: timestamp,
            AppName: 'PROJECT_KAIRO',
            Checksum: ''
        };

        console.warn('[Product Maintenance] Built request data:', requestData);
        return requestData;
    }

    function openChildForm(childKey) {
        const path = CHILD_FORMS[childKey];
        const { iframe } = getOverlayEls();
        if (!path || !iframe) return;

        console.warn('[Product Maintenance] Opening child form:', childKey);

        // Only build request data for Product GL Interface
        if (childKey === 'product-gl-interface') {
            const requestData = buildGLInterfaceRequestData();
            if (!requestData) return;

            // Store request data for child form to access
            window.childFormRequestData = requestData;
            console.warn('[Product Maintenance] Stored request data in window.childFormRequestData');

            iframe.src = path;
            setOverlayOpen(true);

            // Send data to iframe once loaded
            iframe.onload = function() {
                console.warn('[Product Maintenance] Iframe loaded, sending data to child');
                try {
                    iframe.contentWindow.postMessage({
                        type: 'init',
                        data: requestData
                    }, '*');
                    console.warn('[Product Maintenance] postMessage sent successfully');
                } catch (error) {
                    console.error('[Product Maintenance] Error sending data to child form:', error);
                }
            };
        } else {
            // Other forms open normally without request data
            console.warn('[Product Maintenance] Opening form without request data');
            iframe.src = path;
            setOverlayOpen(true);
        }
    }

    function closeChildForm() {
        const { iframe } = getOverlayEls();
        if (iframe) iframe.src = '';
        setOverlayOpen(false);
    }

    // Expose closeChildForm globally for iframe communication
    window.closeChildForm = closeChildForm;
    window.closeModalWindow = closeChildForm;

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

            toggle.addEventListener('click', () => {
                const isOpen = section.classList.contains('is-open');
                setSectionOpen(section, !isOpen);
            });
        });

        // Open first section by default (DataEntry)
        if (sections[0]) {
            setSectionOpen(sections[0], true);
        }
    }

    function wireSidebar() {
        console.warn('[Product Maintenance] Wiring sidebar items');
        document.querySelectorAll('.sidebar-item[data-child-form]').forEach(item => {
            item.addEventListener('click', () => {
                const formKey = item.getAttribute('data-child-form');
                console.warn('[Product Maintenance] Sidebar item clicked:', formKey);
                if (formKey) {
                    openChildForm(formKey);
                }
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
            if (event.data === 'close' || event.data?.type === 'close') {
                closeChildForm();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeChildForm();
        });
    }

    // Initialize on DOM ready
    document.addEventListener('DOMContentLoaded', function () {
        console.warn('[Product Maintenance] Initializing...');
        wireNavSections();
        wireSidebar();
        wireOverlayClose();
        console.warn('[Product Maintenance] Initialization complete');
        // Action buttons handled by assets/js/pages/products/product-maintenance.js
    });

    console.warn('=== Product Maintenance (SB,CA,CS,SH) Script Loaded ===');
})();
