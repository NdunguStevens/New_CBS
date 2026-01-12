/**
 * Environment Configuration
 * 
 * This file contains base URL configurations for different environments.
 * Only the base URLs (protocol + host + port) should be stored here.
 * API endpoint paths (from /api onwards) should remain in the service layer.
 * 
 * To switch environments, uncomment the desired environment block and
 * comment out the others.
 */

(function (global) {
  // ============================
  // LOCAL ENVIRONMENT (Mixed with UAT Client Service)
  // ============================
  const environment = {
    production: false,
    name: 'LOCAL',
    
    // Base URLs for different services
    baseUrlAuth: "http://172.17.50.10:6802",
    baseUrlClient: "http://172.17.50.10:6902",
    baseUrlSystemCodes: "http://localhost:5059"
  };

  // ============================
  // TEST/DEV ENVIRONMENT
  // ============================
  // const environment = {
  //   production: false,
  //   name: 'TEST',
  //   
  //   // Base URLs for different services - UPDATE THESE WITH YOUR TEST SERVER IPs/DOMAINS
  //   baseUrlAuth: "http://your-test-server:5177",
  //   baseUrlClient: "http://your-test-server:6902",
  //   baseUrlSystemCodes: "http://your-test-server:5059"
  // };

  // ============================
  // UAT ENVIRONMENT
  // ============================
  // const environment = {
  //   production: false,
  //   name: 'UAT',
  //   
  //   // Base URLs for different services
  //   baseUrlAuth: "http://172.17.50.10:5177",
  //   baseUrlClient: "http://172.17.50.10:6902",
  //   baseUrlSystemCodes: "http://172.17.50.10:5059"
  // };

  // Expose environment globally
  global.Environment = environment;

  // Log current environment for debugging
  console.log(`🌍 Environment: ${environment.name}`);
})(window);
