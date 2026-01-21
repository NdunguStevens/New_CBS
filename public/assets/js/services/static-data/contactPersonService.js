(function (global) {
  const svc = global.StaticDataService;

  if (!svc?.postOldApi) {
    console.error(
      "StaticDataService.postOldApi is not available. Ensure insurancePolicyService.js (or another StaticDataService bootstrap) is loaded before contactPersonService.js."
    );
    return;
  }

  /**
   * Get contact person.
   * Backend contract provided: FormID "dbo.p_GetContactPerson" with RequestData { ContactPersonID, Direction }.
   * @param {string} ContactPersonID
   * @param {number} Direction - smallint (use 0 by default unless backend specifies otherwise)
   */
  svc.getContactPerson = function getContactPerson(ContactPersonID, Direction = 0) {
    return svc.postOldApi(
      "dbo.p_GetContactPerson",
      { ContactPersonID, Direction },
      "PROJECT_KAIRO"
    );
  };

  /**
   * Add/Edit contact person.
   * Backend contract provided: FormID "dbo.P_AddEditContactPerson".
   * `payload.NewRecord`: 1 = add, 0 = edit.
   */
  svc.addEditContactPerson = function addEditContactPerson(payload) {
    return svc.postOldApi(
      "dbo.P_AddEditContactPerson",
      payload || {},
      "PROJECT_KAIRO"
    );
  };

  /**
   * Delete contact person.
   * Backend contract provided: FormID "dbo.P_DeleteContactPerson" with RequestData { ContactPersonID }.
   */
  svc.deleteContactPerson = function deleteContactPerson(ContactPersonID) {
    return svc.postOldApi(
      "dbo.P_DeleteContactPerson",
      { ContactPersonID },
      "PROJECT_KAIRO"
    );
  };
})(window);
