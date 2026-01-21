/**
 * Service Loader Utility
 * Dynamically loads service scripts and manages dependencies
 */
(function (global) {
  const loadedScripts = new Set();
  const loadingPromises = new Map();

  function getAssetsJsBaseUrl() {
    const current = document.currentScript && document.currentScript.src;
    if (current) {
      try {
        // serviceLoader.js: .../assets/js/services/shared/serviceLoader.js
        // Need to go up 2 levels: shared -> services, then back to assets/js
        return new URL('../../', current).href;
      } catch {
        // ignore
      }
    }

    const scripts = Array.from(document.getElementsByTagName('script'));
    const match = scripts
      .map(s => s.src)
      .find(src => src && src.includes('assets/js/services/shared/serviceLoader.js'));

    if (match) {
      try {
        return new URL('../../', match).href;
      } catch {
        // ignore
      }
    }

    return '/assets/js/';
  }

  const ASSETS_JS_BASE = getAssetsJsBaseUrl();

  function assetUrl(pathWithinAssetsJs) {
    return new URL(String(pathWithinAssetsJs).replace(/^\/+/, ''), ASSETS_JS_BASE).href;
  }

  /**
   * Load a JavaScript file dynamically
   * @param {string} src - Script source path
   * @returns {Promise} Resolves when script is loaded
   */
  function loadScript(src) {
    // Return cached promise if already loading
    if (loadingPromises.has(src)) {
      return loadingPromises.get(src);
    }

    // Return immediately if already loaded
    if (loadedScripts.has(src)) {
      return Promise.resolve();
    }

    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => {
        loadedScripts.add(src);
        loadingPromises.delete(src);
        resolve();
      };
      script.onerror = () => {
        loadingPromises.delete(src);
        reject(new Error(`Failed to load script: ${src}`));
      };
      document.head.appendChild(script);
    });

    loadingPromises.set(src, promise);
    return promise;
  }

  /**
   * Load multiple scripts in sequence
   * @param {string[]} scripts - Array of script paths
   * @returns {Promise} Resolves when all scripts are loaded
   */
  async function loadScripts(scripts) {
    for (const script of scripts) {
      await loadScript(script);
    }
  }

  /**
   * Get the base path for assets
   * @returns {string} Base path (absolute from root)
   */
  function getBasePath() {
    return ASSETS_JS_BASE;
  }

  /**
   * Load core dependencies (Environment, Config, CoreApi)
   * @returns {Promise} Resolves when core dependencies are loaded
   */
  async function loadCore() {
    await loadScripts([
      assetUrl('environment.js'),
      assetUrl('config.js'),
      assetUrl('services/shared/coreApi.js')
    ]);
  }

  /**
   * Load client service
   * @returns {Promise} Resolves when client service is loaded
   */
  async function loadClientService() {
    await loadCore();
    const basePath = getBasePath();
    await loadScript(assetUrl('services/client/clientService.js'));
  }

  /**
   * Load lookup service
   * @returns {Promise} Resolves when lookup service is loaded
   */
  async function loadLookupService() {
    await loadCore();
    await loadScript(assetUrl('services/shared/lookupService.js'));
  }

  /**
   * Load search service
   * @returns {Promise} Resolves when search service is loaded
   */
  async function loadSearchService() {
    await loadCore();
    await loadScript(assetUrl('services/shared/searchService.js'));
  }

  /**
   * Load loans service
   * @returns {Promise} Resolves when loans service is loaded
   */
  async function loadLoansService() {
    await loadCore();
    await loadScript(assetUrl('services/loans/loansService.js'));
  }

  /**
   * Load Product service (FD, RD, SC)
   * @returns {Promise} Resolves when Product service is loaded
   */
  async function loadProductService() {
    await loadCore();
    await loadScript(assetUrl('services/products/productService.js'));
  }

  /**
   * Load Product Loan service
   * @returns {Promise} Resolves when Product Loan service is loaded
   */
  async function loadProductLoanService() {
    await loadCore();
    await loadScript(assetUrl('services/products/productLoanService.js'));
  }

  /**
   * Load Product Bill Contract service
   * @returns {Promise} Resolves when Product Bill Contract service is loaded
   */
  async function loadProductBillContractService() {
    await loadCore();
    await loadScript(assetUrl('services/products/productBillContractService.js'));
  }

  /**
   * Load Product (SB, CA, CS, SH) service
   * @returns {Promise} Resolves when Product (SB, CA, CS, SH) service is loaded
   */
  async function loadProductSBCACSService() {
    await loadCore();
    await loadScript(assetUrl('services/products/productSBCACSService.js'));
  }

  /**
   * Load system audit service
   * @returns {Promise} Resolves when system audit service is loaded
   */
  async function loadSystemAuditService() {
    await loadCore();
    await loadScript('/assets/js/services/System_Audit/systemAuditService.js');
  }

  /**
   * Load common services (Client, Lookup, Search)
   * @returns {Promise} Resolves when all common services are loaded
   */
  async function loadCommonServices() {
    await loadCore();
    await loadScripts([
      assetUrl('services/client/clientService.js'),
      assetUrl('services/shared/lookupService.js'),
      assetUrl('services/shared/searchService.js')
    ]);
  }

  /**
   * Load UI components
   * @param {string[]} components - Array of component names
   * @returns {Promise} Resolves when all components are loaded
   */
  async function loadUIComponents(components = []) {
    const scripts = components.map(comp => assetUrl(`ui/${comp}.js`));
    await loadScripts(scripts);
  }

  /**
   * Check if a service is loaded
   * @param {string} serviceName - Service name on window object
   * @returns {boolean} True if service is available
   */
  function isServiceLoaded(serviceName) {
    return typeof global[serviceName] !== 'undefined';
  }

  /**
   * Wait for a service to be available
   * @param {string} serviceName - Service name on window object
   * @param {number} timeout - Timeout in milliseconds (default: 5000)
   * @returns {Promise} Resolves when service is available
   */
  function waitForService(serviceName, timeout = 5000) {
    return new Promise((resolve, reject) => {
      if (isServiceLoaded(serviceName)) {
        resolve(global[serviceName]);
        return;
      }

      const startTime = Date.now();
      const interval = setInterval(() => {
        if (isServiceLoaded(serviceName)) {
          clearInterval(interval);
          resolve(global[serviceName]);
        } else if (Date.now() - startTime > timeout) {
          clearInterval(interval);
          reject(new Error(`Timeout waiting for ${serviceName}`));
        }
      }, 50);
    });
  }

  const ServiceLoader = {
    loadScript,
    loadScripts,
    loadCore,
    loadClientService,
    loadLookupService,
    loadSearchService,
    loadLoansService,
    loadProductService,
    loadProductLoanService,
    loadProductBillContractService,
    loadProductSBCACSService,
    loadSystemAuditService,
    loadCommonServices,
    loadUIComponents,
    isServiceLoaded,
    waitForService,
    getBasePath
  };

  global.ServiceLoader = ServiceLoader;
})(window);
