(function (global) {
  console.log('[Environment] Script loading...');

  const environment = {
    production: false,
    name: 'LOCAL',

    // Base URLs for different services
    baseUrlAuth: "http://172.17.50.10:6802",
<<<<<<< Updated upstream
    baseUrlClient: "http://172.16.2.31:3306",
<<<<<<< Updated upstream
    baseUrlClientDocuments: "http://172.16.2.31:5102",
=======
    baseUrlClientSpm: "http://172.16.2.31:3306",
>>>>>>> Stashed changes
=======
    baseUrlClient: "http://172.17.50.10:6902",
  baseUrlClientDocuments: "http://172.16.2.31:5102",
  baseUrlClientSpm: "http://172.16.2.31:3306",
>>>>>>> Stashed changes
    baseUrlSystemCodes: "http://172.16.2.31:3306",
    baseUrlCommon: "http://172.16.2.31:3306",
    baseUrlProduct: "http://172.16.2.31:3306",
    baseUrlOtherModules: "http://172.16.2.31:3306", // Bank Account Maintenance, etc.
    baseUrlCharges: "http://172.16.2.31:3306",
    workingDate: "2025-05-08",
    // Temporary default until authentication/session wiring is complete
    defaultBankId: "00",
    OurBranchID: "0603",
    defaultOurBranchId: "0101"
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

  global.Environment = environment;

  console.log(`🌍 Environment: ${environment.name}`);
})(window);
