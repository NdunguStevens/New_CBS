/**
 * Service Loader Utility
 * Dynamically loads service scripts and manages dependencies
 */
(function (global) {
  const loadedScripts = new Set();
  const loadingPromises = new Map();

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
    // Resolve relative to where serviceLoader.js itself was loaded from.
    // This avoids issues when pages live under /modules/... or when opened via file://
    // (where absolute /assets/js would fail).
    let loaderSrc = document.currentScript?.src;

    if (!loaderSrc) {
      const scripts = Array.from(document.getElementsByTagName('script'));
      const match = scripts.find((s) => typeof s.src === 'string' && /serviceLoader\.js(\?.*)?$/i.test(s.src));
      loaderSrc = match?.src;
    }

    if (loaderSrc) {
      return loaderSrc.replace(/services\/shared\/serviceLoader\.js(\?.*)?$/i, '');
    }

    // Fallback to root-based path.
    return '/assets/js/';
  }

  /**
   * Load core dependencies (Environment, Config, CoreApi)
   * @returns {Promise} Resolves when core dependencies are loaded
   */
  async function loadCore() {
    const basePath = getBasePath();
    await loadScripts([
      `${basePath}environment.js`,
      `${basePath}config.js`,
      `${basePath}services/shared/coreApi.js`
    ]);
  }

  /**
   * Load client service
   * @returns {Promise} Resolves when client service is loaded
   */
  async function loadClientService() {
    await loadCore();
    const basePath = getBasePath();
    await loadScript(`${basePath}services/client/clientService.js`);
  }

  /**
   * Load lookup service
   * @returns {Promise} Resolves when lookup service is loaded
   */
  async function loadLookupService() {
    await loadCore();
    const basePath = getBasePath();
    await loadScript(`${basePath}services/shared/lookupService.js`);
  }

  /**
   * Load search service
   * @returns {Promise} Resolves when search service is loaded
   */
  async function loadSearchService() {
    await loadCore();
    const basePath = getBasePath();
    await loadScript(`${basePath}services/shared/searchService.js`);
  }

  /**
   * Load loans service
   * @returns {Promise} Resolves when loans service is loaded
   */
  async function loadLoansService() {
    await loadCore();
    const basePath = getBasePath();
    await loadScript(`${basePath}services/loans/loansService.js`);
  }

  /**
   * Load other modules service
   * @returns {Promise} Resolves when other modules service is loaded
   */
  async function loadOtherModulesService() {
    await loadCore();
    const basePath = getBasePath();
    await loadScript(`${basePath}services/other-modules/otherModulesService.js`);
  }

  /**
   * Load common services (Client, Lookup, Search)
   * @returns {Promise} Resolves when all common services are loaded
   */
  async function loadCommonServices() {
    await loadCore();
    const basePath = getBasePath();
    await loadScripts([
      `${basePath}services/client/clientService.js`,
      `${basePath}services/shared/lookupService.js`,
      `${basePath}services/shared/searchService.js`
    ]);
  }

  /**
   * Load UI components
   * @param {string[]} components - Array of component names
   * @returns {Promise} Resolves when all components are loaded
   */

  /**
   * Load fixed assets service
   * @returns {Promise} Resolves when fixed assets service is loaded
   */
  async function loadFixedAssetsService() {
    await loadCore();
    const basePath = getBasePath();
    await loadScript(`${basePath}services/fixedAssets/fixedAssetsService.js`);
  }

  async function loadUIComponents(components = []) {
    const scripts = components.map(comp => `/assets/js/ui/${comp}.js`);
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
    loadOtherModulesService,
    loadFixedAssetsService,
    loadCommonServices,
    loadUIComponents,
    isServiceLoaded,
    waitForService,
    getBasePath
  };

  global.ServiceLoader = ServiceLoader;
})(window);
