(() => {
  if (window.__kairoProductMaintenanceTreasuryLoaded) return;
  window.__kairoProductMaintenanceTreasuryLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  // Child form paths for inline overlay
  const CHILD_FORMS = {
    'product-gl-interface': 'DataEntry/product-gl-interface.html',
    'product-documents': 'DataEntry/product-documents.html',
    'user-defined-fields': 'DataEntry/user-defined-fields.html',
    'product-charges': 'DataEntry/product-charges.html'
  };

  // Forms that require a loaded product before navigation
  const PRODUCT_REQUIRED_FORMS = [
    'product-gl-interface', 'product-documents', 'user-defined-fields', 'product-charges'
  ];

  const state = {
    mode: MODES.VIEW,
  };

  const RECENT_KEY = "kairo.product.treasury.recent";
  const RECENT_LIMIT = 6;

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  // =========================================================================
  // INLINE CHILD FORM OVERLAY SYSTEM
  // =========================================================================
  function getOverlayEls() {
    return {
      overlay: qs('[data-child-inline]'),
      iframe: qs('[data-child-iframe]'),
      mainForm: qs('[data-main-form]'),
      mainContainer: qs('.main-container')
    };
  }

  function setOverlayOpen(isOpen) {
    const { overlay, iframe, mainForm, mainContainer } = getOverlayEls();
    if (!overlay || !mainForm) return;

    if (isOpen) {
      // Opening sequence
      mainContainer?.classList.add('child-opening');
      overlay.hidden = false;

      requestAnimationFrame(() => {
        mainForm.classList.add('is-behind');
        overlay.classList.add('is-visible');
        mainContainer?.classList.add('child-open');
        mainContainer?.classList.remove('child-opening');
      });
    } else {
      // Closing sequence
      overlay.classList.remove('is-visible');
      overlay.classList.add('is-closing');
      mainContainer?.classList.remove('child-open');

      setTimeout(() => {
        overlay.hidden = true;
        overlay.classList.remove('is-closing');
        mainForm.classList.remove('is-behind');
        if (iframe) iframe.src = 'about:blank';
      }, 300);
    }
  }

  function openChildForm(childKey) {
    const path = CHILD_FORMS[childKey];
    if (!path) {
      setToast(`Unknown child form: ${childKey}`, 'warning');
      return;
    }

    // Check if product is loaded for forms that require it
    if (PRODUCT_REQUIRED_FORMS.includes(childKey)) {
      const productId = (qs('#Product')?.value || '').trim();
      if (!productId) {
        setToast('Please load a product first before opening this form.', 'warning');
        return;
      }
    }

    const { iframe } = getOverlayEls();
    if (!iframe) return;

    // Load the child form with cache-busting
    iframe.src = `${path}?t=${Date.now()}`;
    setOverlayOpen(true);
  }

  function closeChildForm() {
    setOverlayOpen(false);
  }

  // Expose closeChildForm globally for child iframes
  window.closeChildForm = closeChildForm;

  function setToast(message, variant = "info") {
    const toast = qs("#pmtToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function loadRecent() {
    try {
      const raw = window.sessionStorage.getItem(RECENT_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveRecent(items) {
    try {
      window.sessionStorage.setItem(RECENT_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }

  function renderRecent() {
    const host = qs("[data-pmt-recent-list]");
    if (!host) return;
    const items = loadRecent();
    host.innerHTML = "";
    items.forEach((text) => {
      const div = document.createElement("div");
      div.className = "pmt-recent__item";
      div.textContent = text;
      host.appendChild(div);
    });
  }

  function pushRecentProduct() {
    const productName = (qs("#Product")?.value || "").trim();
    const productCode = (qs("#ProductCode")?.value || "").trim();

    const label = productCode && productName ? `${productCode} · ${productName}` : (productCode || productName);
    if (!label) return;

    const items = loadRecent().filter((x) => x && x !== label);
    items.unshift(label);
    saveRecent(items.slice(0, RECENT_LIMIT));
    renderRecent();
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#pmt-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea, button", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }

      // Keep left nav + action buttons enabled
      if (el.closest(".cm-legacy-nav") || el.closest(".cm-legacy-actions") || el.closest(".pmt-nav-actions")) {
        el.disabled = false;
        return;
      }

      if (el.tagName === "BUTTON") {
        // Buttons inside field groups should follow editability
        el.disabled = !isEditable;
        return;
      }

      el.disabled = !isEditable;
    });

    const saveBtn = qs('[data-pmt-action="save"]');
    const cancelBtn = qs('[data-pmt-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = !isEditable;
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        const next = (btn.getAttribute("data-shell-mode") || "").trim();
        const mode = MODES[next.toUpperCase()];
        if (!mode) return;
        setMode(mode);
      });
    });
  }

  function wireSidebar() {
    // Wire sidebar items with data-child-form attribute
    qsa('[data-child-form]').forEach(item => {
      item.style.cursor = 'pointer';
      item.addEventListener('click', () => {
        const childKey = item.getAttribute('data-child-form');
        if (!childKey) return;

        // Update active state
        qsa('[data-child-form]').forEach(el => el.classList.remove('active'));
        item.classList.add('active');

        openChildForm(childKey);
      });
    });
  }

  function wireOverlayClose() {
    // Close on Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const { overlay } = getOverlayEls();
        if (overlay && !overlay.hidden) {
          closeChildForm();
        }
      }
    });

    // Listen for close message from child iframe
    window.addEventListener('message', e => {
      if (e.data === 'closeChildForm' || e.data?.type === 'closeChildForm') {
        closeChildForm();
      }
    });
  }

  function bindActions() {
    const saveBtn = qs('[data-pmt-action="save"]');
    const cancelBtn = qs('[data-pmt-action="cancel"]');
    const deleteBtn = qs('[data-pmt-action="delete"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }
      setToast("Treasury product saved.", "success");
      setMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setToast("Cancelled.", "info");
      setMode(MODES.VIEW);
    });

    deleteBtn?.addEventListener("click", () => {
      setToast("Deleted (stub).", "danger");
      setMode(MODES.VIEW);
    });

    qsa('[data-pmt-action="search-product"], [data-pmt-action="search-currency"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-pmt-action");
        if (action === "search-product") {
          setToast("Product search opened (stub).", "info");
          pushRecentProduct();
        }
        if (action === "search-currency") setToast("Currency lookup opened (stub).", "info");
      });
    });

    const productField = qs("#Product");
    const productCodeField = qs("#ProductCode");
    [productField, productCodeField].filter(Boolean).forEach((el) => {
      el.addEventListener("blur", pushRecentProduct);
      el.addEventListener("change", pushRecentProduct);
    });

    qsa('[data-pmt-nav-action]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-pmt-nav-action");
        setToast(action === "back" ? "Back (stub)." : "Forward (stub).", "info");
      });
    });
  }

  // =========================================================================
  // SIDEBAR NAV SECTIONS (accordion behavior)
  // =========================================================================
  function setSectionOpen(section, open) {
    if (!section) return;
    const items = section.querySelector('.nav-items, .nav-items--card');
    const arrow = section.querySelector('.nav-arrow, .nav-arrow--card');
    const arrowIcon = arrow?.querySelector('i');

    if (open) {
      section.classList.add('is-open');
      if (items) items.hidden = false;
      if (arrow) arrow.setAttribute('aria-expanded', 'true');
      if (arrowIcon) {
        arrowIcon.classList.remove('bi-chevron-down');
        arrowIcon.classList.add('bi-chevron-up');
      }
    } else {
      section.classList.remove('is-open');
      if (items) items.hidden = true;
      if (arrow) arrow.setAttribute('aria-expanded', 'false');
      if (arrowIcon) {
        arrowIcon.classList.remove('bi-chevron-up');
        arrowIcon.classList.add('bi-chevron-down');
      }
    }
  }

  function wireNavSections() {
    const sections = qsa('[data-nav-section]');
    if (!sections.length) return;

    sections.forEach(section => {
      const header = section.querySelector('.nav-header, .nav-header--card');
      if (!header) return;

      header.addEventListener('click', function (e) {
        // Don't toggle if clicking on the badge number
        if (e.target.closest('.nav-badge')) return;

        const sidebar = qs('#main-sidebar');
        const mainContainer = qs('.main-container');
        const toggle = qs('#sidebarToggle');
        const isCollapsed = sidebar && sidebar.classList.contains('collapsed');

        // If sidebar is collapsed, expand it first and open this section
        if (isCollapsed) {
          sidebar.classList.remove('collapsed');
          if (mainContainer) mainContainer.classList.remove('sidebar-collapsed');
          if (toggle) toggle.setAttribute('aria-expanded', 'true');

          // Close all sections first, then open the clicked one
          sections.forEach(s => setSectionOpen(s, false));
          setSectionOpen(section, true);
          section.classList.add('expanded');
          return;
        }

        const willOpen = !section.classList.contains('is-open');

        // behave like a dropdown: opening one closes the other
        sections.forEach(s => setSectionOpen(s, false));
        setSectionOpen(section, willOpen);

        // Add expanded class for CSS styling
        if (willOpen) {
          section.classList.add('expanded');
        } else {
          section.classList.remove('expanded');
        }
      });
    });

    // ensure initial state is consistent with markup
    sections.forEach(section => {
      const initiallyOpen = section.classList.contains('is-open');
      setSectionOpen(section, initiallyOpen);
    });
  }

  // =========================================================================
  // SIDEBAR TOGGLE (expand/collapse sidebar)
  // =========================================================================
  function wireSidebarToggle() {
    const sidebar = qs('#main-sidebar');
    const toggle = qs('#sidebarToggle');
    const mainContainer = qs('.main-container');
    if (!sidebar || !toggle) return;

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      e.preventDefault();
      const isCollapsed = sidebar.classList.contains('collapsed');

      if (isCollapsed) {
        // Expanding
        sidebar.classList.remove('collapsed');
        if (mainContainer) mainContainer.classList.remove('sidebar-collapsed');
        toggle.setAttribute('aria-expanded', 'true');
        // Restore nav-items visibility based on section state
        qsa('.nav-section--card').forEach(section => {
          const items = section.querySelector('.nav-items--card');
          if (items) {
            const isSectionOpen = section.classList.contains('is-open');
            items.hidden = !isSectionOpen;
          }
        });
      } else {
        // Collapsing
        sidebar.classList.add('collapsed');
        if (mainContainer) mainContainer.classList.add('sidebar-collapsed');
        toggle.setAttribute('aria-expanded', 'false');
        // Show all nav-items when collapsed (for icon display)
        qsa('.nav-items--card').forEach(items => {
          items.hidden = false;
        });
      }
    });
  }

  // =========================================================================
  // COLLAPSIBLE FORM SECTIONS
  // =========================================================================
  function wireCollapsibleSections() {
    qsa('.form-section[data-section]').forEach(section => {
      const header = section.querySelector('[data-section-toggle]');
      const content = section.querySelector('[data-section-content]');
      const toggleBtn = section.querySelector('.section-toggle-btn');

      if (!header || !content) return;

      header.addEventListener('click', function (e) {
        // Don't toggle if clicking on a button (except the toggle button itself)
        if (e.target.closest('button') && !e.target.closest('.section-toggle-btn')) return;
        // Don't toggle if clicking on a checkbox or its label
        if (e.target.closest('input[type="checkbox"]') || e.target.closest('label[for]')) return;

        const isCollapsed = section.classList.contains('collapsed');

        if (isCollapsed) {
          // Expand
          section.classList.remove('collapsed');
          if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
        } else {
          // Collapse
          section.classList.add('collapsed');
          if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // =========================================================================
  // SUBMODULE SEARCH
  // =========================================================================
  function wireSubmoduleSearch() {
    const searchInput = qs('#submoduleSearch');
    const clearBtn = qs('#submoduleSearchClear');
    if (!searchInput) return;

    const allItems = qsa('.sidebar-item, .sidebar-item--enhanced');
    const allSections = qsa('[data-nav-section]');

    const performSearch = () => {
      const query = searchInput.value.trim().toLowerCase();
      if (clearBtn) clearBtn.hidden = !query;

      if (!query) {
        // Reset: show all items, collapse all sections
        allItems.forEach(item => item.style.display = '');
        allSections.forEach(section => setSectionOpen(section, false));
        return;
      }

      // Filter items
      allItems.forEach(item => {
        const text = (item.textContent || '').toLowerCase();
        item.style.display = text.includes(query) ? '' : 'none';
      });

      // Expand sections that have visible items
      allSections.forEach(section => {
        const visibleItems = section.querySelectorAll('.sidebar-item:not([style*="display: none"]), .sidebar-item--enhanced:not([style*="display: none"])');
        setSectionOpen(section, visibleItems.length > 0);
      });
    };

    searchInput.addEventListener('input', performSearch);
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        searchInput.value = '';
        performSearch();
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        performSearch();
        searchInput.focus();
      });
    }
  }

  window.addEventListener("load", () => {
    wireNavSections();
    wireSidebarToggle();
    wireCollapsibleSections();
    wireSubmoduleSearch();
    bindModeButtons();
    wireSidebar();
    wireOverlayClose();
    bindActions();
    renderRecent();
    setMode(MODES.VIEW);
  });
})();
