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
    // Use absolute path from root to avoid path calculation issues
    return '/assets/js/';
  }

  function resolveCoreScriptsToLoad() {
    const scripts = [];

    // Some pages include these scripts via relative paths (e.g. ../../assets/js/environment.js)
    // which bypasses our internal caching (different URL string). Avoid re-loading by checking globals.
    if (!global.Environment) scripts.push('/assets/js/environment.js');
    if (!global.CoreBankingConfig) scripts.push('/assets/js/config.js');
    if (!global.CoreApi) scripts.push('/assets/js/services/shared/coreApi.js');

    return scripts;
  }

  /**
   * Load core dependencies (Environment, Config, CoreApi)
   * @returns {Promise} Resolves when core dependencies are loaded
   */
  async function loadCore() {
    const scripts = resolveCoreScriptsToLoad();
    if (scripts.length) {
      await loadScripts(scripts);
    }
  }

  /**
   * Load Auth service
   * @returns {Promise} Resolves when auth service is loaded
   */
  async function loadAuthService() {
    await loadCore();
    await loadScript('/assets/js/auth/auth.service.js');
  }

  /**
   * Load client service
   * @returns {Promise} Resolves when client service is loaded
   */
  async function loadClientService() {
    await loadCore();
    const basePath = getBasePath();
    await loadScript('/assets/js/services/client/clientService.js');
  }

  /**
   * Load lookup service
   * @returns {Promise} Resolves when lookup service is loaded
   */
  async function loadLookupService() {
    await loadCore();
    await loadScript('/assets/js/services/shared/lookupService.js');
  }

  /**
   * Load search service
   * @returns {Promise} Resolves when search service is loaded
   */
  async function loadSearchService() {
    await loadCore();
    await loadScript('/assets/js/services/shared/searchService.js');
  }

  /**
   * Load loans service
   * @returns {Promise} Resolves when loans service is loaded
   */
  async function loadLoansService() {
    await loadCore();
    await loadScript('/assets/js/services/loans/loansService.js');
  }

  /**
   * Load unlock system record locks service
   * @returns {Promise} Resolves when unlock service is loaded
   */
  async function loadUnlockSystemRecordLocksService() {
    await loadCore();
    await loadScript('/assets/js/services/utilities/unlockSystemRecordLocksService.js');
  }

  /**
   * Load unsupervised data view service
   * @returns {Promise} Resolves when unsupervised data view service is loaded
   */
  async function loadUnsupervisedDataViewService() {
    await loadCore();
    await loadScript('/assets/js/services/utilities/unsupervisedDataViewService.js');
  }

  /**
   * Load loan application service (workflow)
   * @returns {Promise} Resolves when loan application service is loaded
   */
  async function loadLoanApplicationService() {
    await loadCore();
    await loadScript('/assets/js/services/workflow/loanApplicationService.js');
  }

  /**
   * Load application status individual service (workflow)
   * @returns {Promise} Resolves when application status individual service is loaded
   */
  async function loadApplicationStatusIndividualService() {
    await loadCore();
    await loadScript('/assets/js/services/workflow/applicationStatusIndividualService.js');
  }

  /**
   * Load premature clear effect service (utilities)
   * @returns {Promise} Resolves when premature clear effect service is loaded
   */
  async function loadPrematureClearEffectService() {
    await loadCore();
    await loadScript('/assets/js/services/utilities/prematureClearEffectService.js');
  }

  /**
   * Load loan appraisal service (workflow)
   * @returns {Promise} Resolves when loan appraisal service is loaded
   */
  async function loadLoanAppraisalService() {
    await loadCore();
    await loadScript('/assets/js/services/workflow/loanAppraisalService.js');
  }

  /**
   * Load loan approvals service (workflow)
   * @returns {Promise} Resolves when loan approvals service is loaded
   */
  async function loadLoanApprovalsService() {
    await loadCore();
    await loadScript('/assets/js/services/workflow/loanApprovalsService.js');
  }

  /**
   * Load loan collaterals service (workflow/loans)
   * @returns {Promise} Resolves when loan collaterals service is loaded
   */
  async function loadLoanCollateralsService() {
    await loadCore();
    await loadScript('/assets/js/services/workflow/loanCollateralsService.js');
  }
  /**
   * Load other modules service (Bank Account Maintenance, etc.)
   * @returns {Promise} Resolves when other modules service is loaded
   */
  async function loadOtherModulesService() {
    await loadCore();
    return loadScript(`${getBasePath()}services/otherModules/otherModulesService.js`);
  }

  /**
   * Load bill account service
   * @returns {Promise} Resolves when bill account service is loaded
   */
  async function loadBillAccountService() {
    await loadCore();
    await loadScript('/assets/js/services/bill/billAccountService.js');
  }

  /**
   * Load charges and rates service
   * @returns {Promise} Resolves when charges and rates service is loaded
   */
  async function loadChargesRatesService() {
    await loadCore();
    await loadScript('/assets/js/services/charges-rates/chargesRatesService.js');
  }

  /**
   * Load transaction supervision service
   * @returns {Promise} Resolves when transaction supervision service is loaded
   */
  async function loadTransactionSupervisionService() {
    await loadCore();
    await loadScript('/assets/js/services/transactionSupervision/transactionSupervisionService.js');
  }

  /**
   * Load charge service
   * @returns {Promise} Resolves when charge service is loaded
   */
  async function loadChargeService() {
    await loadCore();
    await loadScript('/assets/js/services/charges/chargeService.js');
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
   * Load user service
   * @returns {Promise} Resolves when user service is loaded
   */
  async function loadUserService() {
    await loadCore();
    await loadScript('/assets/js/services/user/userService.js');
  }

  /**
   * Load role service
   * @returns {Promise} Resolves when role service is loaded
   */
  async function loadRoleService() {
    await loadCore();
    await loadScript('/assets/js/services/role/roleService.js');
  }

  /**
   * Load Static Data service
   * @returns {Promise} Resolves when static data service is loaded
   */
  async function loadStaticDataService() {
    await loadCore();
    // Consolidated static-data service (covers all static-data submodules)
    await loadScript('/assets/js/services/static-data/staticDataService.js');
  }

  /**
   * Load System Utilities service
   * @returns {Promise} Resolves when system utilities service is loaded
   */
  async function loadSystemUtilitiesService() {
    await loadCore();
    // Consolidated system-utilities service (covers all system-utilities submodules)
    await loadScript('/assets/js/services/system-utilities/systemUtilitiesService.js');
  }

  /**
   * Load common services (Client, Lookup, Search)
   * @returns {Promise} Resolves when all common services are loaded
   */
  async function loadCommonServices() {
    await loadCore();
    await loadScripts([
      '/assets/js/services/client/clientService.js',
      '/assets/js/services/shared/lookupService.js',
      '/assets/js/services/shared/searchService.js'
    ]);
  }

  /**
   * Load UI components
   * @param {string[]} components - Array of component names
   * @returns {Promise} Resolves when all components are loaded
   */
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
    loadAuthService,
    loadClientService,
    loadBillAccountService,
    loadLookupService,
    loadSearchService,
    loadLoansService,
    loadUnlockSystemRecordLocksService,
    loadUnsupervisedDataViewService,
    loadLoanApplicationService,
    loadApplicationStatusIndividualService,
    loadPrematureClearEffectService,
    loadLoanAppraisalService,
    loadLoanApprovalsService,
    loadLoanCollateralsService,
    loadUserService,
    loadRoleService,
    loadChargesRatesService,
    loadOtherModulesService,
    loadTransactionSupervisionService,
    loadChargeService,
    loadSystemAuditService,
    loadStaticDataService,
    loadSystemUtilitiesService,
    loadCommonServices,
    loadUIComponents,
    isServiceLoaded,
    waitForService,
    getBasePath
  };

  global.ServiceLoader = ServiceLoader;
})(window);
