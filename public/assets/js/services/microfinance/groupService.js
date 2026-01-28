(function (global) {
  const CoreApi = global.CoreApi;
  const BASE_URL = (global.Environment && global.Environment.baseUrlCommon || "http://localhost:XXXX").replace(/\/+$/, "");
  
  const GroupService = {
    getGroupDetails(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetGroupDetails", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    addEditGroup(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddEditGroupDetails", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    getGroupProductMinDetail(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetGroupProductMinDetail", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    // Add other methods for update, delete, etc. as needed
    updateGroup(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_UpdateGroup", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    deleteGroup(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_DeleteGroup", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    deleteGroupDetails(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_DeleteGroupDetails", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    getGroupLoanSchemeCombo(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetGroupLoanSchemeCombo", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    viewGroupMembers(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_ViewGroupMembers", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    getSubGroupDetails(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetSubGroupDetails", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    getGRTDetails(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetGRTDetails", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    addEditGRTDetails(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_AddEditGRTDetails", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    deleteGRTDetails(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_DeleteGRTDetails", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    getUserFieldsData(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetUserFieldsData", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    },
    getGroupBankAccounts(requestData) {
      const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetGroupBankAccounts", requestData);
      return CoreApi.post(`${BASE_URL}/api/OldAPI`, envelope);
    }
  };
  
  global.GroupService = GroupService;
})(window);