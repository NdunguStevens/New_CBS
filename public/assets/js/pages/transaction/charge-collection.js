(() => {
  if (window.__chargeCollectionLoaded) {
    console.warn("charge-collection.js already loaded; skipping duplicate execution.");
    return;
  }
  window.__chargeCollectionLoaded = true;

  let dependenciesReady = false;

  // Load dependencies
  (async () => {
    const { ServiceLoader } = window;
    if (!ServiceLoader) {
      console.error('[ChargeCollection] ServiceLoader not available');
      return;
    }
    
    try {
      await ServiceLoader.loadCore();
      await ServiceLoader.loadCommonServices();
      await ServiceLoader.loadUIComponents(['lookupField']);
      
      const basePath = ServiceLoader.getBasePath();
      await ServiceLoader.loadScripts([
        `${basePath}data/countries.js`,
        `${basePath}auth/auth.config.js`,
        `${basePath}auth/auth.service.js`,
        `${basePath}app.js`
      ]);
      
      dependenciesReady = true;
      console.log('[ChargeCollection] Dependencies loaded');
      
      // Initialize page logic after dependencies are ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPage);
      } else {
        initPage();
      }
    } catch (error) {
      console.error('[ChargeCollection] Failed to load dependencies:', error);
    }
  })();

  function initPage() {
    if (!dependenciesReady) {
      console.warn('[ChargeCollection] Dependencies not ready, waiting...');
      setTimeout(initPage, 100);
      return;
    }

  const supportedPages = ["charge-collection"];
  const activePage = document.body?.dataset?.page;
  if (!supportedPages.includes(activePage)) {
    return;
  }

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  document.querySelectorAll("[data-dataentry-link]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const sectionId = button.dataset.dataentryLink;
      if (sectionId) {
        scrollToSection(sectionId);
      }
    });
  });

  const form = document.getElementById("charge-collection-form");
  const resetForm = () => form?.reset();

  document.querySelectorAll(
    "[data-center-lookup],[data-client-lookup],[data-currency-lookup],[data-charge-lookup],[data-contra-branch-lookup],[data-contra-account-lookup]"
  ).forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      console.info("Charge Collection: lookup clicked", button.dataset);
    });
  });

  document.querySelectorAll("[data-charge-action]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const action = button.dataset.chargeAction;
      if (action === "cancel") {
        resetForm();
      }
      console.info("Charge Collection: action", action);
    });
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    // Wiring for API save can be added when the backend endpoint is confirmed.
    console.info("Charge Collection: Save clicked", Object.fromEntries(new FormData(form).entries()));
  });
  }
})();
