(function (global) {

  const environment = {
    production: false,
    name: 'LOCAL',
    
    // Base URLs for different services
    baseUrlAuth: "http://172.17.50.10:6802",
    baseUrlClient: "http://172.17.50.10:6902",
    baseUrlSystemCodes: "http://172.16.2.31:3306",
<<<<<<< HEAD
    baseUrlCommon :"http://172.16.2.31:3306",

    // Temporary default until authentication/session wiring is complete
    OurBranchID: "0603",
=======
    baseUrlCommon: "http://172.16.2.31:3306",
    baseUrlProduct: "http://172.16.2.31:3306"
    baseUrlOtherModules: "http://172.16.2.31:3306", // Bank Account Maintenance, etc.
    baseUrlCharges: "http://172.16.2.31:3306",

    // Optional defaults used by OldAPI screens that require Bank/Branch context.
    defaultBankId: "00",

    // Temporary defaults until authentication/session wiring is complete.
    // (Some legacy screens reference OurBranchID; newer ones may use defaultOurBranchId.)
    OurBranchID: "0603",
    defaultOurBranchId: "0101"
>>>>>>> f50a1dcd813ca8b315b2f1f37315ebca900732ab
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
