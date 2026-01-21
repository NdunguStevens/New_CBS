(function (global) {

  const environment = {
    production: false,
    name: 'LOCAL',
    
    // Base URLs for different services
    baseUrlAuth: "http://172.17.50.10:6802",
    baseUrlClient: "http://172.17.50.10:6902",
    baseUrlSystemCodes: "http://172.16.2.31:3306",
    baseUrlCommon: "http://172.16.2.31:3306",
    
    // Default operational values
    bankID: "00",
    branchID: "0325",
    operatorID: "CYNTHIA_WANJIRU",
    moduleID: 1000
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
