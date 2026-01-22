(function (global) {

  const environment = {
    production: false,
    name: 'LOCAL',

    // Base URLs for different services
    baseUrlAuth: "http://172.17.50.10:6802",
    baseUrlClient: "http://172.17.50.10:6902",
    baseUrlSystemCodes: "http://172.16.2.31:3306",
    baseUrlCommon: "http://172.16.2.31:3306",
    baseUrlProduct: "http://172.16.2.31:3306",
    baseUrlOtherModules: "http://172.16.2.31:3306", // Bank Account Maintenance, etc.
    baseUrlCharges: "http://172.16.2.31:3306",

    // Optional defaults used by OldAPI screens that require Bank/Branch context.
    // If your Auth session does not include BankID, set this to your bank code.
    // Branch is usually sourced from the Auth session; set only if needed.
    defaultBankId: "00",

    // Temporary defaults until authentication/session wiring is complete.
    // (Some legacy screens reference OurBranchID; newer ones may use defaultOurBranchId.)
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
