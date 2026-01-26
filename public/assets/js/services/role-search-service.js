(function (global) {
  class RoleSearchService {
    static async searchRoles(payload) {
      // Use the generic SearchService with TableID "Role"
      if (global.SearchService && global.SearchService.searchClients) {
        return await global.SearchService.searchClients(payload);
      }
      throw new Error('SearchService not available');
    }
  }
  global.RoleSearchService = RoleSearchService;
})(window);