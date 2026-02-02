/**
 * Repayment Accounts Service
 * 
 * Service layer for Repayment Accounts functionality in Loan Maintenance module.
 * Handles all API communication for repayment accounts operations.
 * 
 * Module ID: 3119
 * Location: Loans > Loan Maintenance > Data Entry > Repayment Accounts
 * 
 * Database Procedures:
 * - p_GetRepaymentAccountDetail: Fetches repayment account details
 * - p_AddRepaymentAccountTrx: Saves repayment account records
 * 
 * @author CBS Development Team
 * @date January 30, 2026
 */

(function (global) {
  'use strict';

  // Module guard
  if (global.RepaymentAccountsService) {
    console.warn('RepaymentAccountsService already loaded');
    return;
  }

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================

  /**
   * Get current operator ID from AuthService
   * @returns {string} Operator ID
   */
  function getOperatorId() {
    if (typeof AuthService !== 'undefined' && AuthService.getOperatorID) {
      return AuthService.getOperatorID();
    }
    return '';
  }

  /**
   * Escape XML special characters
   * @param {string} str - String to escape
   * @returns {string} Escaped string
   */
  function escapeXml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  // ============================================================================
  // API METHODS
  // ============================================================================

  /**
   * Get Repayment Account Details
   * 
   * Fetches repayment account details for a specific loan account.
   * Calls: p_GetRepaymentAccountDetail
   * 
   * @param {Object} params - Request parameters
   * @param {string} params.OurBranchID - Branch ID
   * @param {string} params.AccountID - Account ID
   * @param {string} params.LoanSeries - Loan Series
   * @param {string} params.ApplicationID - Application ID
   * @returns {Promise<Object>} API response
   */
  async function getRepaymentAccountDetails(params) {
    try {
      const formId = 'frmRepaymentAccounts';
      const operatorId = getOperatorId();

      const requestData = {
        FormID: formId,
        QueryID: 'GetRepaymentAccountDetail',
        Params: [
          { ParamName: 'OurBranchID', ParamValue: params.OurBranchID || '' },
          { ParamName: 'AccountID', ParamValue: params.AccountID || '' },
          { ParamName: 'LoanSeries', ParamValue: params.LoanSeries || '' },
          { ParamName: 'ApplicationID', ParamValue: params.ApplicationID || '' },
          { ParamName: 'OperatorID', ParamValue: operatorId }
        ]
      };

      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const response = await CoreApi.post('/api/core/execute', envelope);

      return response;
    } catch (error) {
      console.error('Error fetching repayment account details:', error);
      throw error;
    }
  }

  /**
   * Save Repayment Accounts
   * 
   * Saves repayment account records.
   * Calls: p_AddRepaymentAccountTrx
   * 
   * @param {Object} params - Request parameters
   * @param {string} params.OurBranchID - Branch ID
   * @param {string} params.AccountID - Account ID
   * @param {string} params.LoanSeries - Loan Series
   * @param {string} params.ApplicationID - Application ID
   * @param {Array} params.RepaymentAccounts - Array of repayment account records
   * @param {string} params.Remarks - Remarks (for supervised transactions)
   * @param {number} params.UpdateCount - Update count
   * @param {string} params.IsSupervised - Is supervised flag (0 or 1)
   * @returns {Promise<Object>} API response
   */
  async function saveRepaymentAccounts(params) {
    try {
      const formId = 'frmRepaymentAccounts';
      const operatorId = getOperatorId();

      // Build XML for repayment accounts
      let xmlRecords = '<dt_RepaymentAccount>';
      
      if (params.RepaymentAccounts && Array.isArray(params.RepaymentAccounts)) {
        params.RepaymentAccounts.forEach((record) => {
          xmlRecords += '<record>';
          xmlRecords += `<RepaymentAccountID>${escapeXml(record.RepaymentAccountID || '')}</RepaymentAccountID>`;
          xmlRecords += `<AccountName>${escapeXml(record.AccountName || '')}</AccountName>`;
          xmlRecords += `<Applicable>${escapeXml(record.Applicable || 'false')}</Applicable>`;
          xmlRecords += `<IsMainRepaymentAccount>${escapeXml(record.IsMainRepaymentAccount || 'false')}</IsMainRepaymentAccount>`;
          xmlRecords += `<RecoveryOrder>${escapeXml(record.RecoveryOrder || '0')}</RecoveryOrder>`;
          xmlRecords += `<CreatedBy>${escapeXml(record.CreatedBy || operatorId)}</CreatedBy>`;
          xmlRecords += `<ModifiedBy>${escapeXml(record.ModifiedBy || '')}</ModifiedBy>`;
          xmlRecords += `<UpdateCount>${escapeXml(record.UpdateCount || '1')}</UpdateCount>`;
          xmlRecords += `<ApplicationID>${escapeXml(params.ApplicationID || '')}</ApplicationID>`;
          xmlRecords += `<AccountID>${escapeXml(params.AccountID || '')}</AccountID>`;
          xmlRecords += `<LoanSeries>${escapeXml(params.LoanSeries || '')}</LoanSeries>`;
          xmlRecords += `<OurBranchID>${escapeXml(params.OurBranchID || '')}</OurBranchID>`;
          xmlRecords += `<ButtonMark>${escapeXml(record.ButtonMark || 'A')}</ButtonMark>`;
          xmlRecords += '</record>';
        });
      }
      
      xmlRecords += '</dt_RepaymentAccount>';

      const requestData = {
        FormID: formId,
        QueryID: 'SaveRepaymentAccounts',
        Params: [
          { ParamName: 'OurBranchID', ParamValue: params.OurBranchID || '' },
          { ParamName: 'AccountID', ParamValue: params.AccountID || '' },
          { ParamName: 'LoanSeries', ParamValue: params.LoanSeries || '' },
          { ParamName: 'ApplicationID', ParamValue: params.ApplicationID || '' },
          { ParamName: 'CreatedBy', ParamValue: operatorId },
          { ParamName: 'DetailRecords', ParamValue: xmlRecords },
          { ParamName: 'Remarks', ParamValue: params.Remarks || '' },
          { ParamName: 'UpdateCount', ParamValue: params.UpdateCount || '0' },
          { ParamName: 'IsSupervised', ParamValue: params.IsSupervised || '0' }
        ]
      };

      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const response = await CoreApi.post('/api/core/execute', envelope);

      return response;
    } catch (error) {
      console.error('Error saving repayment accounts:', error);
      throw error;
    }
  }

  /**
   * Get User Rights
   * 
   * Checks user rights for a specific mode (EDIT, NONE, etc.)
   * 
   * @param {Object} params - Request parameters
   * @param {string} params.Mode - Mode (EDIT, NONE, etc.)
   * @param {string} params.OurBranchID - Branch ID
   * @param {string} params.AccountID - Account ID
   * @param {string} params.LoanSeries - Loan Series
   * @param {string} params.ApplicationID - Application ID
   * @param {string} params.BankID - Bank ID
   * @param {number} params.UpdateCount - Update count
   * @returns {Promise<Object>} API response
   */
  async function getUserRights(params) {
    try {
      const formId = 'frmRepaymentAccounts';

      const requestData = {
        FormID: formId,
        QueryID: 'GetUserRights',
        Params: [
          { ParamName: 'Mode', ParamValue: params.Mode || '' },
          { ParamName: 'OurBranchID', ParamValue: params.OurBranchID || '' },
          { ParamName: 'AccountID', ParamValue: params.AccountID || '' },
          { ParamName: 'LoanSeries', ParamValue: params.LoanSeries || '' },
          { ParamName: 'ApplicationID', ParamValue: params.ApplicationID || '' },
          { ParamName: 'BankID', ParamValue: params.BankID || '' },
          { ParamName: 'UpdateCount', ParamValue: params.UpdateCount || '0' }
        ]
      };

      const envelope = CoreApi.makeRequestEnvelope(formId, requestData);
      const response = await CoreApi.post('/api/core/execute', envelope);

      return response;
    } catch (error) {
      console.error('Error getting user rights:', error);
      throw error;
    }
  }

  // ============================================================================
  // PUBLIC API
  // ============================================================================

  const RepaymentAccountsService = {
    getRepaymentAccountDetails,
    saveRepaymentAccounts,
    getUserRights
  };

  // Expose to global scope
  global.RepaymentAccountsService = RepaymentAccountsService;

  console.log('RepaymentAccountsService initialized');

})(window);
