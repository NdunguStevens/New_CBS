(function (global) {
  const svc = global.StaticDataService;

  if (!svc?.postOldApi) {
    console.error(
      "StaticDataService.postOldApi is not available. Ensure insurancePolicyService.js (or another StaticDataService bootstrap) is loaded before locationService.js."
    );
    return;
  }

  /**
   * Get Location.
   * Backend contract provided: FormId "dbo.P_GetLocation" with RequestData { LocationID, Direction }.
   * @param {string} LocationID
   * @param {number} Direction - smallint (use 0 by default unless backend specifies otherwise)
   */
  svc.getLocation = function getLocation(LocationID, Direction = 0) {
    return svc.postOldApi(
      "dbo.P_GetLocation",
      { LocationID, Direction },
      "PROJECT_KAIRO"
    );
  };

  /**
   * Add/Edit Location.
   * Backend contract provided: FormId "dbo.P_AddEditLocation".
   * `payload.NewRecord`: 1 = add, 0 = edit.
   */
  svc.addEditLocation = function addEditLocation(payload) {
    return svc.postOldApi(
      "dbo.P_AddEditLocation",
      payload || {},
      "PROJECT_KAIRO"
    );
  };
})(window);
