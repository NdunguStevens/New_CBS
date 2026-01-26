(function (global) {
    console.log('%c============================================', 'background: #222; color: #bada55; font-size: 14px;');
    console.log('%c LOAN MAINTENANCE JS LOADING', 'background: #222; color: #bada55; font-size: 14px;');
    console.log('%c============================================', 'background: #222; color: #bada55; font-size: 14px;');
    
    if (global.__LoanMaintenanceLoaded) {
      console.warn("loan-maintenance.js already loaded; skipping duplicate execution.");
      return;
    }
    global.__LoanMaintenanceLoaded = true;

    let currentEventType = "None";
    let currentMode = "entry";
  
    // DOM Elements
    const form = document.getElementById("loan-form");
    const navButtons = Array.from(document.querySelectorAll("[data-lm-nav]"));
    
    // Selects
    const selects = [
        'LoanPurpose',
        'HealthCode',
        'RepaymentMethod', 
        'LineOfBusiness',
        //'LegalStatus'
    ];

    function resetLoanMaintenanceForm() {
      if (!form) return;
      const defaultBranch = getLoggedInBranchId && getLoggedInBranchId();
      const fields = form.querySelectorAll('input, select, textarea');
      fields.forEach((el) => {
        if (el.id === "BranchID") {
          el.disabled = false;
          el.value = defaultBranch || "";
          return;
        }
        if (el.type === "checkbox") {
          el.checked = false;
          el.disabled = false;
          return;
        }
        if (el.tagName === "SELECT") {
          el.disabled = false;
          el.value = "";
          return;
        }
        el.disabled = false;
        el.value = "";
      });

      // Auto-populate BranchName using the BranchID if possible, without opening a modal
      if (defaultBranch) {
        // If LookupService.getBranchNameById is available and synchronous, use it
        if (window.LookupService?.getBranchNameById) {
          document.getElementById('BranchName').value = window.LookupService.getBranchNameById(defaultBranch) || '';
        } else if (window.LookupService?.getBranchName) {
          // If an async method is available, use it
          window.LookupService.getBranchName(defaultBranch).then(function(name) {
            document.getElementById('BranchName').value = name || '';
          }).catch(function() {
            document.getElementById('BranchName').value = '';
          });
        } else {
          // Otherwise, just clear the BranchName field
          document.getElementById('BranchName').value = '';
        }
      }
    }

    // Wait for LookupService to be available before running a callback
    function waitForLookupService(callback, maxWaitMs = 5000, intervalMs = 50) {
      const start = Date.now();
      (function poll() {
        if (window.LookupService && (window.LookupService.getBranchNameById || window.LookupService.getBranchName)) {
          callback();
        } else if (Date.now() - start < maxWaitMs) {
          setTimeout(poll, intervalMs);
        } else {
          // Timeout: still run callback, but LookupService may not be available
          callback();
        }
      })();
    }

    function init() {
        console.log("=".repeat(50));
        console.log("[LoanMaintenance] INITIALIZATION STARTED");
        console.log("=".repeat(50));
        
        console.log('[LoanMaintenance] Checking global services...');
        console.log('  - LoanMaintenanceService:', typeof global.LoanMaintenanceService);
        console.log('  - SearchService:', typeof global.SearchService);
        console.log('  - LookupService:', typeof global.LookupService);
        console.log('  - CoreApi:', typeof global.CoreApi);
        
        // Check if buttons exist
        const viewBtn = document.querySelector('[data-shell-mode="View"]');
        const editBtn = document.querySelector('[data-shell-mode="Update"]');
        const saveBtn = document.querySelector('[data-submit-action="save"]');
        const cancelBtn = document.querySelector('[data-submit-action="cancel"]');
        
        console.log('[LoanMaintenance] Button elements found:');
        console.log('  - View button:', viewBtn ? 'YES' : 'NOT FOUND');
        console.log('  - Edit button:', editBtn ? 'YES' : 'NOT FOUND');
        console.log('  - Save button:', saveBtn ? 'YES' : 'NOT FOUND');
        console.log('  - Cancel button:', cancelBtn ? 'YES' : 'NOT FOUND');
        

      // Always reset form on first load, but wait for LookupService to be available
      waitForLookupService(resetLoanMaintenanceForm);

        populatePlaceholders();
        initNavigation();
        initLoanLookup();
        initShellActions();
        initializeDropdowns();
        initializeLookupButtons();
        bindEventTypeButtons();
        syncEventType("None");
        
        // Initialize button states - Entry mode: only View is enabled
        console.log('[LoanMaintenance] Setting initial button state (Entry mode)...');
        setEntryMode();
        
        console.log("=".repeat(50));
        console.log("[LoanMaintenance] INITIALIZATION COMPLETED");
        console.log("=".repeat(50));
    }

    /**
     * Initialize all dropdowns with system code data
     */
    async function initializeDropdowns() {
      try {
        const LoanMaintenanceService = global.LoanMaintenanceService;
        if (!LoanMaintenanceService) {
          console.warn('[LoanMaintenance] LoanMaintenanceService not available yet');
          return;
        }

        console.log('[LoanMaintenance] Initializing dropdowns...');
        await LoanMaintenanceService.initializeAllDropdowns();
        console.log('[LoanMaintenance] Dropdowns initialized successfully');
      } catch (error) {
        console.error('[LoanMaintenance] Failed to initialize dropdowns:', error);
      }
    }

    /**
     * Attach search event listeners for lookup buttons
     */
    function initializeLookupButtons() {
      const getValue = (id) => document.getElementById(id)?.value?.trim?.() || "";
      // Use shared SearchModal for all lookups
      const SearchModal = global.SearchModal;
      const moduleID = '4300';
      const getOperatorId = () => (typeof window.getOperatorId === 'function' ? window.getOperatorId() : 'web_portal');
      const getOurBranchId = () => getValue('BranchID');

      // Create modal instances once and reuse them
      const branchModal = new SearchModal({
        prefix: 'lm-branch-search',
        moduleID,
        getOperatorId,
        getOurBranchId
      });

      // BranchID search
      const branchSearchBtn = document.querySelector('button[aria-label="Lookup branch"]');
      if (branchSearchBtn) {
        branchSearchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          branchModal.open({
            tableID: 'BranchID',
            searchFields: [
              { name: 'BranchID', label: 'Branch ID', column: 'OurBranchID' },
              { name: 'BranchName', label: 'Branch Name', column: 'BranchName' }
            ],
            onSelect: (record) => {
              document.getElementById('BranchID').value = record.OurBranchID || '';
              document.getElementById('BranchName').value = record.BranchName || '';
            }
          });
        });
      }

      // BranchID auto-lookup on blur
      const branchIdField = document.getElementById('BranchID');
      if (branchIdField && branchIdField.dataset.lmAutoLookup !== "1") {
        branchIdField.dataset.lmAutoLookup = "1";
        branchIdField.addEventListener('blur', async (e) => {
          const value = e.target.value?.trim();
          if (value) {
            await LoanMaintenanceService.autoLookupField('BranchID', value);
          }
        });
      }

      // Create client modal instance
      const clientModal = new SearchModal({
        prefix: 'lm-client-search',
        moduleID,
        getOperatorId,
        getOurBranchId
      });

      // ClientID search
      const clientSearchBtn = document.querySelector('button[aria-label="Search client"]');
      if (clientSearchBtn) {
        clientSearchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const branchID = getValue('BranchID');
          if (!branchID) {
            alert('Please enter Branch ID first');
            return;
          }
          clientModal.open({
            tableID: 'ClientAccountID',
            whereStmt: `ProductTypeID='LN' AND OurBranchID = '${branchID}'`,
            searchFields: [
              { name: 'ClientID', label: 'Client ID', column: 'ClientID' },
              { name: 'ClientName', label: 'Client Name', column: 'ClientName' }
            ],
            onSelect: (record) => {
              document.getElementById('ClientID').value = record.ClientID || '';
            }
          });
        });
      }

      // ClientID auto-lookup on blur
      const clientIdField = document.getElementById('ClientID');
      if (clientIdField && clientIdField.dataset.lmAutoLookup !== "1") {
        clientIdField.dataset.lmAutoLookup = "1";
        clientIdField.addEventListener('blur', async (e) => {
          const value = e.target.value?.trim();
          if (value) {
            await LoanMaintenanceService.autoLookupField('ClientID', value);
          }
        });
      }

      // Create account modal instance
      const accountModal = new SearchModal({
        prefix: 'lm-account-search',
        moduleID,
        getOperatorId,
        getOurBranchId
      });

      // AccountID search
      const accountSearchBtn = document.querySelector('button[aria-label="Search account"]');
      if (accountSearchBtn) {
        accountSearchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const branchID = getValue('BranchID');
          const clientID = getValue('ClientID');
          if (!branchID) {
            alert('Please enter Branch ID first');
            return;
          }
          let whereStmt = `OurBranchID = '${branchID}'`;
          if (clientID) {
            whereStmt += ` AND ClientID = '${clientID}'`;
          }
          accountModal.open({
            tableID: 'LoanID',
            whereStmt,
            searchFields: [
              { name: 'AccountID', label: 'Account ID', column: 'AccountID' },
              { name: 'LoanID', label: 'Loan ID', column: 'LoanID' },
              { name: 'LoanSeries', label: 'Loan Series', column: 'LoanSeries' }
            ],
            onSelect: (record) => {
              document.getElementById('AccountID').value = record.AccountID || '';
              document.getElementById('LoanSeries').value = record.LoanSeries || '';
            }
          });
        });
      }

      // AccountID auto-lookup on blur
      const accountIdField = document.getElementById('AccountID');
      if (accountIdField && accountIdField.dataset.lmAutoLookup !== "1") {
        accountIdField.dataset.lmAutoLookup = "1";
        accountIdField.addEventListener('blur', async (e) => {
          const value = e.target.value?.trim();
          if (value) {
            await LoanMaintenanceService.autoLookupField('AccountID', value);
          }
        });
      }

      // Create loan series modal instance
      const loanSeriesModal = new SearchModal({
        prefix: 'lm-loanseries-search',
        moduleID,
        getOperatorId,
        getOurBranchId
      });

      // LoanSeries search
      const loanSeriesSearchBtn = document.querySelector('button[aria-label="Search loan series"]');
      if (loanSeriesSearchBtn) {
        loanSeriesSearchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const branchID = getValue('BranchID');
          const accountID = getValue('AccountID');
          if (!branchID || !accountID) {
            alert('Please enter Branch ID and Account ID first');
            return;
          }
          loanSeriesModal.open({
            tableID: 'LoanSeriesID',
            whereStmt: `OurBranchID = '${branchID}' AND AccountID = '${accountID}'`,
            searchFields: [
              { name: 'LoanSeries', label: 'Loan Series', column: 'LoanSeries' },
              { name: 'LoanRefNo', label: 'Loan Ref No', column: 'LoanRefNo' }
            ],
            onSelect: (record) => {
              document.getElementById('LoanSeries').value = record.LoanSeries || '';
              document.getElementById('LoanRefNo').value = record.LoanRefNo || '';
            }
          });
        });
      }

      // LoanSeries auto-lookup on blur
      const loanSeriesField = document.getElementById('LoanSeries');
      if (loanSeriesField && loanSeriesField.dataset.lmAutoLookup !== "1") {
        loanSeriesField.dataset.lmAutoLookup = "1";
        loanSeriesField.addEventListener('blur', async (e) => {
          const value = e.target.value?.trim();
          if (value) {
            await LoanMaintenanceService.autoLookupField('LoanSeries', value);
          }
        });
      }

      // Create repayment modal instance
      const repaymentModal = new SearchModal({
        prefix: 'lm-repayment-search',
        moduleID,
        getOperatorId,
        getOurBranchId
      });

      // MainRepaymentAccountID search
      const repaymentSearchBtn = document.querySelector('button[aria-label="Search repayment account"]');
      if (repaymentSearchBtn) {
        repaymentSearchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const clientID = getValue('ClientID');
          if (!clientID) {
            alert('Please enter Client ID first');
            return;
          }
          repaymentModal.open({
            tableID: 'RepaymentAccountID',
            whereStmt: `ClientID = '${clientID}'`,
            searchFields: [
              { name: 'RepaymentAccountID', label: 'Repayment Account ID', column: 'RepaymentAccountID' }
            ],
            onSelect: (record) => {
              document.getElementById('RepaymentAccountID').value = record.RepaymentAccountID || '';
            }
          });
        });
      }

      // RepaymentAccountID auto-lookup on blur
      const repaymentAccountIdField = document.getElementById('RepaymentAccountID');
      if (repaymentAccountIdField && repaymentAccountIdField.dataset.lmAutoLookup !== "1") {
        repaymentAccountIdField.dataset.lmAutoLookup = "1";
        repaymentAccountIdField.addEventListener('blur', async (e) => {
          const value = e.target.value?.trim();
          if (value) {
            await LoanMaintenanceService.autoLookupField('RepaymentAccountID', value);
          }
        });
      }

      // FundID search
      const fundSearchBtn = document.querySelector('button[aria-label="Search fund"]');
      if (fundSearchBtn) {
        fundSearchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const modal = new SearchModal({
            moduleID,
            getOperatorId,
            getOurBranchId
          });
          modal.open({
            tableID: 'FundID',
            searchFields: [
              { name: 'FundID', label: 'Fund ID', column: 'FundID' },
              { name: 'FundName', label: 'Fund Name', column: 'FundName' }
            ],
            onSelect: (record) => {
              document.getElementById('FundID').value = record.FundID || '';
            }
          });
        });
      }

      // FundID auto-lookup on blur
      const fundIdField = document.getElementById('FundID');
      if (fundIdField && fundIdField.dataset.lmAutoLookup !== "1") {
        fundIdField.dataset.lmAutoLookup = "1";
        fundIdField.addEventListener('blur', async (e) => {
          const value = e.target.value?.trim();
          if (value) {
            await LoanMaintenanceService.autoLookupField('FundID', value);
          }
        });
      }

      // LegalOfficer search
      const legalOfficerSearchBtn = document.querySelector('button[aria-label="Search legal officer"]');
      if (legalOfficerSearchBtn) {
        legalOfficerSearchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const branchID = getValue('BranchID');
          if (!branchID) {
            alert('Please enter Branch ID first');
            return;
          }
          const modal = new SearchModal({
            moduleID,
            getOperatorId,
            getOurBranchId
          });
          modal.open({
            tableID: 'LegalOfficer',
            whereStmt: `OurBranchID = '${branchID}'`,
            searchFields: [
              { name: 'LegalOfficer', label: 'Legal Officer', column: 'LegalOfficer' },
              { name: 'OfficerName', label: 'Officer Name', column: 'OfficerName' }
            ],
            onSelect: (record) => {
              document.getElementById('LegalOfficer').value = record.LegalOfficer || '';
            }
          });
        });
      }

      // LegalOfficer auto-lookup on blur
      const legalOfficerField = document.getElementById('LegalOfficer');
      if (legalOfficerField && legalOfficerField.dataset.lmAutoLookup !== "1") {
        legalOfficerField.dataset.lmAutoLookup = "1";
        legalOfficerField.addEventListener('blur', async (e) => {
          const value = e.target.value?.trim();
          if (value) {
            await LoanMaintenanceService.autoLookupField('LegalOfficer', value);
          }
        });
      }

      // CreditOfficer auto-lookup on blur
      const creditOfficerField = document.getElementById('CreditOfficer');
      if (creditOfficerField && creditOfficerField.dataset.lmAutoLookup !== "1") {
        creditOfficerField.dataset.lmAutoLookup = "1";
        creditOfficerField.addEventListener('blur', async (e) => {
          const value = e.target.value?.trim();
          if (value) {
            await LoanMaintenanceService.autoLookupField('CreditOfficer', value);
          }
        });
      }
    }

    function initShellActions() {
      const viewBtn = document.querySelector('[data-shell-mode="View"]');
      if (viewBtn && viewBtn.dataset.lmBound !== "1") {
        viewBtn.dataset.lmBound = "1";
        viewBtn.addEventListener("click", (e) => {
          e.preventDefault();
          console.log('[LoanMaintenance] View button clicked - clearing request cache');
          lastGetLoanKey = ""; // Reset the request tracking so it doesn't skip
          syncEventType("View");
          tryGetLoan();
        });
      }

      const editBtn = document.querySelector('[data-shell-mode="Update"]');
      if (editBtn && editBtn.dataset.lmBound !== "1") {
        editBtn.dataset.lmBound = "1";
        editBtn.addEventListener("click", (e) => {
          e.preventDefault();
          if (currentMode !== "view") {
            console.warn('[LoanMaintenance] Edit allowed only after View');
            return;
          }
          syncEventType("Edit");
          setEditMode();
        });
      }

      const saveBtn = document.querySelector('[data-submit-action="save"]');
      if (saveBtn && saveBtn.dataset.lmBound !== "1") {
        saveBtn.dataset.lmBound = "1";
        saveBtn.addEventListener("click", async (e) => {
          e.preventDefault();
          await handleSave();
        });
      }

      const cancelBtn = document.querySelector('[data-submit-action="cancel"]');
      if (cancelBtn && cancelBtn.dataset.lmBound !== "1") {
        cancelBtn.dataset.lmBound = "1";
        cancelBtn.addEventListener("click", (e) => {
          e.preventDefault();
          handleCancel();
        });
      }
    }

    function getOperatorId() {
      try {
        const session = global.AuthService?.getSession?.();
        return session?.operatorId || session?.operatorID || session?.name || "web_portal";
      } catch {
        return "web_portal";
      }
    }

    function readField(id) {
      const el = document.getElementById(id);
      return el?.value?.trim?.() || "";
    }

    // Navigation state
    let navDirection = 0; // 1 for Next, -1 for Previous
    let navType = "A"; // 'A' = AccountID, 'S' = LoanSeries, 'R' = Ref No

    // Set navigation type externally (e.g., from UI buttons or selection)
    function setNavigationType(type) {
      if (["A", "S", "R"].includes(type)) {
        navType = type;
      }
    }

    // Set navigation direction externally (1 for Next, -1 for Previous)
    function setNavigationDirection(dir) {
      if (dir === 1 || dir === -1) {
        navDirection = dir;
      }
    }

    function buildGetLoanRequestData(customDirection, customType) {
      const payload = {
        OurBranchID: readField("BranchID"),
        ClientID: readField("ClientID"),
        AccountID: readField("AccountID"),
        LoanSeries: readField("LoanSeries"),
        OperatorID: getOperatorId(),
        Direction: typeof customDirection === 'number' ? customDirection : navDirection,
        DirectionType: customType || navType
      };
      const loanRefNo = readField("LoanRefNo");
      if (loanRefNo) {
        payload.LoanRefNo = loanRefNo;
      }
      return payload;
    }

    function toNull(value) {
      if (value === undefined || value === null) return null;
      const trimmed = String(value).trim();
      return trimmed === "" ? null : trimmed;
    }

    function toNumberOrNull(value) {
      const num = Number(value);
      return Number.isFinite(num) ? num : null;
    }

    function toNull(value) {
      if (value === undefined || value === null) return '';
      const trimmed = String(value).trim();
      return trimmed === "" ? '' : trimmed;
    }

    function toNumberOrNull(value) {
      const num = Number(value);
      return Number.isFinite(num) ? num : null;
    }

    function buildEditLoanRequestData() {
      // Build payload with ALL fields from p_EditLoans stored procedure
      // Empty optional fields are passed as empty string '' instead of null
      const payload = {
        // Required parameters
        OurBranchID: toNull(readField("BranchID")),
        AccountID: toNull(readField("AccountID")),
        LoanSeries: toNumberOrNull(readField("LoanSeries")) || 0,
        LoanRefNo: toNumberOrNull(readField("LoanRefNo")),
        
        // Loan Information - ALL fields must be present
        PurposeCodeID: toNull(document.getElementById("LoanPurpose")?.value),
        FundID: toNull(readField("FundID")),
        CreditOfficerID: toNull(readField("CreditOfficer")),
        HealthCodeID: toNull(document.getElementById("HealthCode")?.value),
        RepaymentMethodID: toNull(document.getElementById("RepaymentMethod")?.value),
        RepaymentAccountID: toNull(readField("RepaymentAccountID")),
        SuspendInterest: document.getElementById("StopInterestAccrual")?.checked ? 1 : '',
        
        // Audit trail - ALL fields must be present
        ModifiedBy: getOperatorId(),
        ModifiedOn: '',
        SupervisedBy: '',
        
        // Additional info - ALL fields must be present
        NewRecord: 2,
        BusinessLineID: toNull(document.getElementById("LineOfBusiness")?.value),
        LegalOfficer: toNull(readField("LegalOfficer")),
        LegalStatusID: toNull(document.getElementById("LegalStatus")?.value)
      };
      
      console.log('[LoanMaintenance] Edit payload (empty fields as blank string):', JSON.stringify(payload, null, 2));
      return payload;
    }

    function validateEditPayload(payload) {
      const missing = [];
      if (!payload.OurBranchID) missing.push("BranchID");
      if (!payload.AccountID) missing.push("AccountID");
      if (payload.LoanSeries == null) missing.push("LoanSeries");
      // LoanRefNo is NOT required for View anymore
      if (!payload.PurposeCodeID) missing.push("LoanPurpose");
      if (!payload.RepaymentMethodID) missing.push("RepaymentMethod");
      if (!payload.HealthCodeID) missing.push("HealthCode");
      if (!payload.BusinessLineID) missing.push("LineOfBusiness");
      // FundID is optional - don't require it
      // if (!payload.FundID) missing.push("FundID");

      if (missing.length > 0) {
        // Remove popup: just return false if required fields are missing
        return false;
      }
      return true;
    }

    async function handleSave() {
      if (currentMode !== "edit") {
        alert('Switch to Edit mode before saving.');
        return;
      }

      console.log('[LoanMaintenance] ===== SAVE INITIATED =====');
      const payload = buildEditLoanRequestData();
      console.log('[LoanMaintenance] Edit payload built:', JSON.stringify(payload, null, 2));
      
      if (!validateEditPayload(payload)) {
        console.log('[LoanMaintenance] Validation failed, aborting save');
        return;
      }

      try {
        console.log('[LoanMaintenance] Saving loan with payload:', payload);
        const result = await LoansService.editLoan(payload);
        console.log('[LoanMaintenance] Save result:', result);

        if (!result?.success) {
          console.error('[LoanMaintenance] Save failed with result:', result);
          alert('Save failed:\n' + (result?.message || 'Unknown error'));
          return;
        }

        console.log('[LoanMaintenance] ===== SAVE SUCCESSFUL =====');
        alert('Loan updated successfully');
        // After a successful save, clear the form but keep BranchID,
        // and return to Entry mode per latest requirement
        clearFormKeepBranch();
        lastGetLoanKey = "";
        setEntryMode();
        syncEventType("None");
      } catch (error) {
        console.error('[LoanMaintenance] Save error:', error);
        alert('Error while saving: ' + (error.message || 'Unknown error'));
      }
    }

    function handleCancel() {
      console.log('[LoanMaintenance] ===== CANCEL BUTTON CLICKED =====');
      clearFormKeepBranch();
      lastGetLoanKey = "";
      setEntryMode();
      syncEventType("None");
      console.log('[LoanMaintenance] Form cleared, Entry mode set, View button enabled');
    }

    function setInputValue(id, value) {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = value == null ? "" : String(value);
    }


    function formatDateDDMMYYYY(dateStr) {
      if (!dateStr) return "";
      let text = String(dateStr);
      // Remove time if present
      if (text.includes("T")) text = text.split("T")[0];
      // Accept YYYY-MM-DD or YYYY/MM/DD
      const match = text.match(/^(\d{4})[-\/](\d{2})[-\/](\d{2})$/);
      if (match) {
        return `${match[3]}-${match[2]}-${match[1]}`;
      }
      // Already DD-MM-YYYY or invalid, return as is
      return text;
    }

    function toDateOnly(value) {
      if (!value) return "";
      const text = String(value);
      if (text.includes("T")) return text.split("T")[0];
      return text;
    }

    function setDateValue(id, value) {
      // Use DD-MM-YYYY for specific date fields
      const ddmmyyyyFields = [
        "LoanStatementFromDate", "LoanStatementToDate",
        "DisbursedDate", "LastRescheduleDate", "SanctionDate", "InstallmentStartDate", "MaturityDate"
      ];
      if (ddmmyyyyFields.includes(id)) {
        setInputValue(id, formatDateDDMMYYYY(value));
      } else {
        setInputValue(id, toDateOnly(value));
      }
    }

    function setCheckboxValue(id, value) {
      const el = document.getElementById(id);
      if (!el || el.type !== "checkbox") return;
      el.checked = value === true || value === 1 || value === "1" || String(value).toLowerCase() === "true";
    }

    /**
     * Find the description/label for a code value in a dropdown
     * @param {string} id - Select element ID
     * @param {string} value - Code value to find
     * @returns {string} Description/label or the value itself if not found
     */
    function getDropdownLabel(id, value) {
      const el = document.getElementById(id);
      if (!el || el.tagName !== "SELECT") return value;
      
      const option = Array.from(el.options).find((opt) => opt.value === String(value));
      if (option && option.textContent !== "--Select--") {
        return option.textContent;
      }
      return value;
    }

    function ensureSelectValue(id, value, label) {
      const el = document.getElementById(id);
      if (!el || el.tagName !== "SELECT") return;
      const strValue = value == null ? "" : String(value);
      if (!strValue) return;

      // Only set if an option already exists; otherwise leave blank (no fallback)
      const existing = Array.from(el.options).find((opt) => opt.value === strValue);
      if (!existing) {
        console.warn(`[LoanMaintenance] No matching option for ${id} value="${strValue}"; leaving blank`);
        return;
      }

      el.value = strValue;
      console.log(`[LoanMaintenance] Set ${id} value="${strValue}" label="${existing.textContent}"`);
    }

    function populateSelectFromList(selectId, items, valueKey, labelKey) {
      const el = document.getElementById(selectId);
      if (!el || el.tagName !== "SELECT") return;
      if (!Array.isArray(items) || items.length === 0) return;

      const existingValues = new Set(Array.from(el.options).map((o) => o.value));
      const seen = new Set();
      items.forEach((item) => {
        const value = item?.[valueKey];
        if (value == null) return;
        const strValue = String(value);
        if (!strValue || existingValues.has(strValue) || seen.has(strValue)) return;
        seen.add(strValue);

        const opt = document.createElement("option");
        opt.value = strValue;
        opt.textContent = item?.[labelKey] == null ? strValue : String(item[labelKey]);
        el.appendChild(opt);
      });
    }

    function getLoggedInBranchId() {
      try {
        const session = global.AuthService?.getSession?.();
        return session?.branchId || session?.BranchID || session?.branchID || readField("BranchID") || "";
      } catch {
        return readField("BranchID") || "";
      }
    }

    function setActionButtonsState({ view = false, edit = false, save = false, cancel = false }) {
      // Get button elements
      const viewBtn = document.querySelector('[data-shell-mode="View"]');
      const editBtn = document.querySelector('[data-shell-mode="Update"]');
      const saveBtn = document.querySelector('[data-submit-action="save"]');
      const cancelBtn = document.querySelector('[data-submit-action="cancel"]');

      console.log('[LoanMaintenance] setActionButtonsState called');
      console.log('[LoanMaintenance]   Requested state: { view:', view, ', edit:', edit, ', save:', save, ', cancel:', cancel, '}');
      console.log('[LoanMaintenance]   Buttons found: view=' + !!viewBtn + ', edit=' + !!editBtn + ', save=' + !!saveBtn + ', cancel=' + !!cancelBtn);
      
      // Apply button states - convert boolean to disabled value (true means disabled)
      if (viewBtn) {
        const oldState = viewBtn.disabled;
        viewBtn.disabled = !view; // If view=true, disabled=false (button is enabled)
        console.log('[LoanMaintenance]   View: ' + oldState + ' → ' + viewBtn.disabled + ' (requested: ' + view + ')');
      } else {
        console.error('[LoanMaintenance]   View button NOT FOUND!');
      }
      
      if (editBtn) {
        const oldState = editBtn.disabled;
        editBtn.disabled = !edit;
        console.log('[LoanMaintenance]   Edit: ' + oldState + ' → ' + editBtn.disabled + ' (requested: ' + edit + ')');
      } else {
        console.error('[LoanMaintenance]   Edit button NOT FOUND!');
      }
      
      if (saveBtn) {
        const oldState = saveBtn.disabled;
        saveBtn.disabled = !save;
        console.log('[LoanMaintenance]   Save: ' + oldState + ' → ' + saveBtn.disabled + ' (requested: ' + save + ')');
      } else {
        console.error('[LoanMaintenance]   Save button NOT FOUND!');
      }
      
      if (cancelBtn) {
        const oldState = cancelBtn.disabled;
        cancelBtn.disabled = !cancel;
        console.log('[LoanMaintenance]   Cancel: ' + oldState + ' → ' + cancelBtn.disabled + ' (requested: ' + cancel + ')');
      } else {
        console.error('[LoanMaintenance]   Cancel button NOT FOUND!');
      }
      
      // Immediate verification (not delayed)
      console.log('[LoanMaintenance] IMMEDIATE BUTTON STATE AFTER SETTING:');
      const v = document.querySelector('[data-shell-mode="View"]');
      const e = document.querySelector('[data-shell-mode="Update"]');
      const s = document.querySelector('[data-submit-action="save"]');
      const c = document.querySelector('[data-submit-action="cancel"]');
      console.log('[LoanMaintenance]   View.disabled:', v?.disabled);
      console.log('[LoanMaintenance]   Edit.disabled:', e?.disabled);
      console.log('[LoanMaintenance]   Save.disabled:', s?.disabled);
      console.log('[LoanMaintenance]   Cancel.disabled:', c?.disabled);
    }
    
    // Add a global debug function you can call from console
    global.LoanMaintenanceDebug = {
      checkButtonStates: function() {
        console.log('='.repeat(60));
        console.log('[DEBUG] BUTTON STATE CHECK');
        const viewBtn = document.querySelector('[data-shell-mode="View"]');
        const editBtn = document.querySelector('[data-shell-mode="Update"]');
        const saveBtn = document.querySelector('[data-submit-action="save"]');
        const cancelBtn = document.querySelector('[data-submit-action="cancel"]');
        
        console.log('View button found:', !!viewBtn);
        if (viewBtn) {
          console.log('  - disabled property:', viewBtn.disabled);
          console.log('  - has disabled attr:', viewBtn.hasAttribute('disabled'));
          console.log('  - classList:', Array.from(viewBtn.classList).join(' '));
          console.log('  - style.opacity:', viewBtn.style.opacity);
        }
        
        console.log('Edit button found:', !!editBtn);
        if (editBtn) {
          console.log('  - disabled property:', editBtn.disabled);
          console.log('  - has disabled attr:', editBtn.hasAttribute('disabled'));
          console.log('  - classList:', Array.from(editBtn.classList).join(' '));
          console.log('  - style.opacity:', editBtn.style.opacity);
        }
        
        console.log('Save button found:', !!saveBtn);
        if (saveBtn) {
          console.log('  - disabled property:', saveBtn.disabled);
          console.log('  - has disabled attr:', saveBtn.hasAttribute('disabled'));
          console.log('  - classList:', Array.from(saveBtn.classList).join(' '));
        }
        
        console.log('Cancel button found:', !!cancelBtn);
        if (cancelBtn) {
          console.log('  - disabled property:', cancelBtn.disabled);
          console.log('  - has disabled attr:', cancelBtn.hasAttribute('disabled'));
          console.log('  - classList:', Array.from(cancelBtn.classList).join(' '));
        }
        
        console.log('Current mode:', currentMode);
        console.log('='.repeat(60));
      },
      
      forceViewMode: function() {
        console.log('[DEBUG] FORCING VIEW MODE...');
        setViewMode();
        setTimeout(() => {
          this.checkButtonStates();
        }, 100);
      },
      
      forceEntryMode: function() {
        console.log('[DEBUG] FORCING ENTRY MODE...');
        setEntryMode();
        setTimeout(() => {
          this.checkButtonStates();
        }, 100);
      },
      
      testButtonDisable: function() {
        console.log('[DEBUG] TESTING: Disabling Edit button manually...');
        const editBtn = document.querySelector('[data-shell-mode="Update"]');
        if (editBtn) {
          editBtn.disabled = true;
          console.log('Edit button disabled property set to:', editBtn.disabled);
          console.log('Edit button should appear GRAYED OUT and not clickable');
          console.log('Edit button classList:', Array.from(editBtn.classList).join(' '));
          setTimeout(() => {
            console.log('Edit button NOW has these styles:');
            console.log('  - style.opacity:', editBtn.style.opacity);
            console.log('  - getComputedStyle opacity:', window.getComputedStyle(editBtn).opacity);
            console.log('  - getComputedStyle cursor:', window.getComputedStyle(editBtn).cursor);
          }, 100);
        } else {
          console.error('Edit button not found!');
        }
      },
      
      testButtonEnable: function() {
        console.log('[DEBUG] TESTING: Enabling Edit button manually...');
        const editBtn = document.querySelector('[data-shell-mode="Update"]');
        if (editBtn) {
          editBtn.disabled = false;
          console.log('Edit button disabled property set to:', editBtn.disabled);
          console.log('Edit button should appear NORMAL and clickable');
        } else {
          console.error('Edit button not found!');
        }
      }
    };

    function setAllFieldsDisabled(disabled) {
      const fields = form?.querySelectorAll('input, select, textarea') || [];
      fields.forEach((el) => {
        el.disabled = disabled;
      });

      // IMPORTANT: Do NOT disable search buttons - they should remain functional
      // Users need to be able to search even in view mode to navigate between records
      // Only the input fields should be disabled, not the search functionality
    }

    function setFieldsEnabledOnly(enabledIds = []) {
      const allow = new Set(enabledIds);
      setAllFieldsDisabled(true);

      const fields = form?.querySelectorAll('input, select, textarea') || [];
      fields.forEach((el) => {
        if (allow.has(el.id)) {
          el.disabled = false;
        }
      });

      // Enable search buttons for fields that are enabled (for Edit mode)
      const searchButtons = form?.querySelectorAll('button.btn-outline-primary') || [];
      searchButtons.forEach((btn) => {
        // Try to associate the button with the nearest input/select in its group
        let associatedId = btn.previousElementSibling?.id;
        if (!associatedId) {
          const lastInput = btn.parentElement?.querySelector('input, select');
          associatedId = lastInput?.id;
        }
        if (associatedId && allow.has(associatedId)) {
          btn.disabled = false;
        } else {
          // Keep search buttons enabled even if field is disabled (for navigation)
          btn.disabled = false;
        }
      });
    }

    function setEntryMode() {
      console.log('[LoanMaintenance] ===== ENTERING ENTRY MODE =====');
      currentMode = "entry";
      setAllFieldsDisabled(false);
      
      // Enable all search buttons in Entry mode
      const searchButtons = form?.querySelectorAll('button.btn-outline-primary') || [];
      searchButtons.forEach((btn) => {
        btn.disabled = false;
      });
      console.log('[LoanMaintenance] Search buttons enabled, count:', searchButtons.length);
      
      // In Entry mode: Only View is enabled, Edit/Save/Cancel are disabled
      setActionButtonsState({ view: true, edit: false, save: false, cancel: false });
      console.log('[LoanMaintenance] Entry mode set: View=enabled, Edit/Save/Cancel=disabled');
    }

    function setViewMode() {
      console.log('%c▶▶▶ ENTERING VIEW MODE ◀◀◀', 'background: #4CAF50; color: white; font-size: 14px; font-weight: bold;');
      console.log('Current mode before:', currentMode);
      currentMode = "view";
      console.log('Current mode after:', currentMode);
      
      // Disable all input fields and all search buttons
      console.log('Disabling all input fields and search buttons...');
      setAllFieldsDisabled(true);
      // Disable all search buttons
      const searchButtons = form?.querySelectorAll('button.btn-outline-primary') || [];
      searchButtons.forEach((btn) => {
        btn.disabled = true;
      });
      // Set button states: View=OFF, Edit=ON, Save=OFF, Cancel=ON
      console.log('Setting button states...');
      setActionButtonsState({ view: false, edit: true, save: false, cancel: true });
      console.log('Search buttons disabled, count:', searchButtons.length);
      console.log('%c▶▶▶ VIEW MODE COMPLETE ◀◀◀', 'background: #4CAF50; color: white; font-size: 14px; font-weight: bold;');
    }

    function setEditMode() {
      console.log('[LoanMaintenance] ===== ENTERING EDIT MODE =====');
      currentMode = "edit";
      
      // In Edit mode, ONLY enable:
      // - Loan Information section fields
      // - Main Repayment Account ID (RepaymentAccountID)
      // ALL other fields must remain DISABLED
      const editableIds = [
        // Loan Information section (these are the ONLY editable fields in Edit mode)
        "LoanPurpose",
        "HealthCode",
        "RepaymentMethod",
        "LineOfBusiness",
        "LegalStatus",
        "FundID",
        "CreditOfficer",
        "StopInterestAccrual",
        "LegalOfficer",
        "LegalOfficerName",
        
        // Main Repayment Account ID
        "RepaymentAccountID"
      ];
      
      setFieldsEnabledOnly(editableIds);
      setActionButtonsState({ view: false, edit: false, save: true, cancel: true });
      console.log('[LoanMaintenance] Edit mode set: Save and Cancel buttons enabled, only Loan Information section editable');
    }

    function clearFormKeepBranch() {
      console.log('[LoanMaintenance] Clearing form, keeping BranchID...');
      const defaultBranch = getLoggedInBranchId();
      console.log('[LoanMaintenance] Setting BranchID to logged-in branch:', defaultBranch);
      
      const fields = form?.querySelectorAll('input, select, textarea') || [];
      fields.forEach((el) => {
        if (el.id === "BranchID") {
          el.disabled = false;
          el.value = defaultBranch || "";
          console.log('[LoanMaintenance] BranchID field set to:', el.value);
          return;
        }
        if (el.type === "checkbox") {
          el.checked = false;
          el.disabled = false;
          return;
        }
        if (el.tagName === "SELECT") {
          el.disabled = false;
          el.value = "";
          return;
        }
        el.disabled = false;
        el.value = "";
      });
      navDirection = 0;
      navType = "A";
      console.log('[LoanMaintenance] Form cleared successfully');
    }

    // Listen for module close event to reset form
    document.addEventListener('lm-module-close', function() {
      resetLoanMaintenanceForm();
    });

    // Optionally, if the module is hidden via a specific element, observe and reset
    const workspace = document.querySelector('.cm-workspace');
    if (workspace) {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.attributeName === 'hidden' && workspace.hidden) {
            resetLoanMaintenanceForm();
          }
        });
      });
      observer.observe(workspace, { attributes: true });
    }

    function syncEventType(nextType) {
      currentEventType = nextType || "None";
      if (global.LoanMaintenanceService?.setEventType) {
        global.LoanMaintenanceService.setEventType(currentEventType);
      }
    }

    function bindEventTypeButtons() {
      const actionButtons = [
        ...document.querySelectorAll('[data-shell-mode]'),
        ...document.querySelectorAll('.lm-bottom-actions .cm-shell__action')
      ];

      actionButtons.forEach((btn) => {
        if (btn.dataset.lmEvtBound === "1") return;
        btn.dataset.lmEvtBound = "1";
        btn.addEventListener('click', () => {
          const mode = btn.dataset.shellMode || btn.title || btn.textContent?.trim();
          if (!mode) return;
          if (mode.toLowerCase() === 'view') {
            syncEventType('View');
          } else if (mode.toLowerCase() === 'add') {
            syncEventType('Add');
          } else if (mode.toLowerCase() === 'edit' || mode.toLowerCase() === 'update') {
            syncEventType('Edit');
          }
        });
      });
    }

    function bindLoanToForm(payload) {
      console.log('%c========== BINDING LOAN DATA TO FORM ==========', 'background: green; color: white; font-size: 14px; font-weight: bold;');
      console.log('[LoanMaintenance] bindLoanToForm payload:', payload);
      console.log('[LoanMaintenance] payload keys:', payload ? Object.keys(payload) : 'null');
      
      if (!payload || typeof payload !== "object") {
        console.warn('[LoanMaintenance] No payload to bind', payload);
        return;
      }

      // Handle different response formats
      let status = null;
      let header = null;
      let healthCodes = [];
      
      // Format 1: Legacy format with Details01/Details02/Details03
      if (payload.Details01 || payload.Details02) {
        console.log('[LoanMaintenance] Using Details array format');
        status = Array.isArray(payload.Details01) ? payload.Details01[0] : null;
        header = Array.isArray(payload.Details02) ? payload.Details02[0] : null;
        healthCodes = Array.isArray(payload.Details03) ? payload.Details03 : [];
      }
      // Format 2: Direct object (API returns single loan record)
      else {
        console.log('[LoanMaintenance] Using direct object format (single record)');
        header = payload;
        status = payload;
      }

      console.log('[LoanMaintenance] Extracted header:', header);
      console.log('[LoanMaintenance] Extracted status:', status);

      // Populate health code dropdown from response if available
      if (healthCodes.length > 0) {
        console.log('[LoanMaintenance] Populating health codes from response');
        populateSelectFromList("HealthCode", healthCodes, "SubCodeID", "Description");
      }

      // Top identifiers
      if (header) {
        console.log('[LoanMaintenance] Setting header fields...');
        setInputValue("BranchID", header.OurBranchID || header.BranchID);
        setInputValue("BranchName", header.BranchName);
        setInputValue("ClientID", header.ClientID);
        setInputValue("AccountID", header.AccountID);
        setInputValue("LoanSeries", header.LoanSeries);
        setInputValue("LoanRefNo", header.LoanRefNo);
        setInputValue("FileNumber", header.FileNumber);
        setInputValue("RepaymentAccountID", header.RepaymentAccountID);

        // Loan Information section
        ensureSelectValue("LoanPurpose", header.PurposeCodeID);
        ensureSelectValue("RepaymentMethod", header.RepaymentMethodID);
        ensureSelectValue("LineOfBusiness", header.BusinessLineID);
        ensureSelectValue("HealthCode", header.HealthCodeID);

        setInputValue("FundID", header.FundID);
        setInputValue("LoanType", header.LoanType);
        setInputValue("CreditOfficer", header.CreditOfficer);
        setCheckboxValue("StopInterestAccrual", header.StopInterestAccrual);

        // Audit trail (Behind The Scene)
        setInputValue("CreatedBy", header.CreatedBy);
        setInputValue("ModifiedBy", header.ModifiedBy);
        setInputValue("SupervisedBy", header.SupervisedBy);
        setDateValue("CreatedOn", header.CreatedOn);
        setDateValue("ModifiedOn", header.ModifiedOn);
        setDateValue("SupervisedOn", header.SupervisedOn);
      }

      // Current Status + Loan Details from Details01
      if (status) {
        console.log('[LoanMaintenance] Binding status fields, LoanBalance value:', status.LoanBalance);
        // Current Status
        setInputValue("LoanBalance", status.LoanBalance);
        setInputValue("LoanAmount", status.LoanAmount);
        setInputValue("DisbursedAmount", status.DisbursedAmount);
        setDateValue("FirstDisbursementDate", status.FirstDisbursementDate);
        setInputValue("UnearnedInterest", status.UnearnedInterest);
        setInputValue("OutstandingPrincipal", status.OutstandingPrincipal);
        setInputValue("InterestReceivable", status.InterestReceivable);
        setInputValue("OutstandingInterest", status.OutstandingInterest);
        setInputValue("ODueInterestReceivable", status.ODueInterestReceivable);
        setInputValue("PenaltyReceivable", status.PenaltyReceivable);
        setInputValue("LossProvisionAmount", status.LossProvisionAmount);
        setInputValue("InterestSuspended", status.InterestSuspended);
        setInputValue("LoanStatus", status.LoanStatus);
        setInputValue("ArrearAmount", status.ArrearAmount);
        setInputValue("ArrearDays", status.ArrearDays);
        setDateValue("LastRescheduleDate", status.LastRescheduleDate);
        setInputValue("NoOfReschedule", status.NoOfReschedule);

        // Loan Details tab
        setInputValue("ProductID", status.ProductID);
        setInputValue("CurrencyID", status.CurrencyID);
        setInputValue("SanctionAmount", status.SanctionedAmount);
        setDateValue("SanctionDate", status.SanctionedDate);
        setInputValue("BookedAmount", status.BookedAmount);
        setInputValue("Term", status.Term);
        setInputValue("RepaymentTerm", status.RepaymentTerm);
        setInputValue("RepaymentFrequency", status.RepaymentFrequency);
        setInputValue("InterestRateType", status.InterestType);
        setInputValue("InterestRate", status.InterestRate);
        setDateValue("InstallmentStartDate", status.InstallmentStartDate);
        setDateValue("MaturityDate", status.MaturityDate);
        
        console.log('[LoanMaintenance] Status fields set');
      }
      
      console.log('%c========== LOAN DATA BINDING COMPLETE ==========', 'background: green; color: white; font-size: 14px; font-weight: bold;');
    }

    let lastGetLoanKey = "";
    // Accepts optional direction and type for navigation
    async function tryGetLoan(direction, directionType) {
      console.log('%c========================================', 'background: #ff0000; color: white; font-size: 14px; font-weight: bold;');
      console.log('%c[LoanMaintenance] tryGetLoan CALLED', 'background: #ff0000; color: white; font-size: 14px; font-weight: bold;');
      console.log('%c========================================', 'background: #ff0000; color: white; font-size: 14px; font-weight: bold;');
      
      const LoansService = global.LoansService;
      console.log('[LoanMaintenance] LoansService available:', !!LoansService);
      console.log('[LoanMaintenance] LoansService.getLoan available:', typeof LoansService?.getLoan);
      
      if (!LoansService?.getLoan) {
        console.warn('[LoanMaintenance] LoansService not available yet');
        console.log('[LoanMaintenance] Retrying in 500ms...');
        setTimeout(tryGetLoan, 500);
        return;
      }

      const payload = buildGetLoanRequestData(direction, directionType);
      console.log('[LoanMaintenance] Request payload:', payload);
      
      if (!payload.OurBranchID || !payload.AccountID || !payload.LoanSeries) {
        console.warn('[LoanMaintenance] Missing required identifiers for GetLoan', payload);
        // No popup: just return silently
        return;
      }

      const requestKey = `${payload.OurBranchID}|${payload.AccountID}|${payload.LoanSeries}|${payload.LoanRefNo}|${payload.Direction}|${payload.DirectionType}`;
      if (requestKey === lastGetLoanKey) {
        console.log('[LoanMaintenance] Same request as last call, skipping');
        return;
      }
      lastGetLoanKey = requestKey;

      console.log('[LoanMaintenance] Calling LoansService.getLoan with payload:', payload);
      
      try {
        const result = await LoansService.getLoan(payload);
        
        console.log('[LoanMaintenance] GetLoan result received:', result);
        console.log('[LoanMaintenance] result.success:', result?.success);
        console.log('[LoanMaintenance] result.code:', result?.code);
        console.log('[LoanMaintenance] result.message:', result?.message);
        console.log('[LoanMaintenance] result.data:', result?.data);
        
        if (!result?.success) {
          let userMsg = '';
          if (result?.code === 'NO_DATA') {
            userMsg = 'No loan details found for the provided criteria.';
          } else if (result?.message) {
            userMsg = 'Failed to load loan details: ' + result.message;
          } else {
            userMsg = 'Failed to load loan details due to an unknown error.';
          }
          console.error('[LoanMaintenance] GetLoan failed:', {
            code: result?.code,
            message: result?.message,
            data: result?.data
          });
          alert(userMsg);
          // Reset form to default values (keep branch info)
          resetLoanMaintenanceForm();
          // Set branch name if possible
          const defaultBranch = getLoggedInBranchId && getLoggedInBranchId();
          if (defaultBranch) {
            document.getElementById('BranchID').value = defaultBranch;
            // Try to set BranchName if available in select or cache
            if (window.LookupService?.getBranchNameById) {
              document.getElementById('BranchName').value = window.LookupService.getBranchNameById(defaultBranch) || '';
            } else {
              document.getElementById('BranchName').value = '';
            }
          }
          setEntryMode();
          return;
        }

        console.log('[LoanMaintenance] GetLoan success, binding data to form');
        bindLoanToForm(result.data);
        console.log('[LoanMaintenance] Data bound, now calling setViewMode()');
      
        // Verify buttons exist before calling setViewMode
        const viewBtn = document.querySelector('[data-shell-mode="View"]');
        const editBtn = document.querySelector('[data-shell-mode="Update"]');
        const saveBtn = document.querySelector('[data-submit-action="save"]');
        const cancelBtn = document.querySelector('[data-submit-action="cancel"]');
      
        console.log('[LoanMaintenance] Button check before setViewMode:');
        console.log('  - View button exists:', !!viewBtn);
        console.log('  - Edit button exists:', !!editBtn);
        console.log('  - Save button exists:', !!saveBtn);
        console.log('  - Cancel button exists:', !!cancelBtn);
      
        setViewMode();
        console.log('[LoanMaintenance] setViewMode() completed - buttons should now show: Edit=enabled, Cancel=enabled, View=disabled, Save=disabled');
        
        // IMMEDIATE verification
        console.log('%c=== BUTTON STATE VERIFICATION AFTER setViewMode ===', 'background: #FFC107; color: black; font-size: 12px; font-weight: bold;');
        setTimeout(() => {
          const v = document.querySelector('[data-shell-mode="View"]');
          const e = document.querySelector('[data-shell-mode="Update"]');
          const s = document.querySelector('[data-submit-action="save"]');
          const c = document.querySelector('[data-submit-action="cancel"]');
          
          console.log('%cButton State After setViewMode:', 'color: #FFC107; font-weight: bold;');
          console.log('  View (should be DISABLED):', {
            disabled: v?.disabled,
            classList: v?.className,
            dataAttr: v?.getAttribute('data-shell-mode')
          });
          console.log('  Edit (should be ENABLED):', {
            disabled: e?.disabled,
            classList: e?.className,
            dataAttr: e?.getAttribute('data-shell-mode')
          });
          console.log('  Save (should be DISABLED):', {
            disabled: s?.disabled,
            classList: s?.className,
            dataAttr: s?.getAttribute('data-submit-action')
          });
          console.log('  Cancel (should be ENABLED):', {
            disabled: c?.disabled,
            classList: c?.className,
            dataAttr: c?.getAttribute('data-submit-action')
          });
        }, 0);
      } catch (error) {
        console.error('[LoanMaintenance] Exception in tryGetLoan:', error);
        alert('Error: ' + error.message);
      }
    }

    function initLoanLookup() {
      const loanRefNoEl = document.getElementById("LoanRefNo");
      if (!loanRefNoEl) return;

      loanRefNoEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          tryGetLoan();
        }
      });

      loanRefNoEl.addEventListener("blur", () => {
        if (loanRefNoEl.value?.trim()) {
          tryGetLoan();
        }
      });
    }

  function initNavigation() {
    const navButtons = Array.from(document.querySelectorAll("[data-lm-nav]"));

    const subwindow = document.getElementById("lmSubwindow");
    const subwindowFrame = document.getElementById("lmSubwindowFrame");
    const subwindowTitle = document.getElementById("lmSubwindowTitle");
    const closeBtn = document.getElementById("lmSubwindowClose");
    const cancelBtn = document.getElementById("lmSubwindowCancel");
    const backBtn = document.getElementById("lmSubwindowBack");

    const viewRoutes = new Map([
      ["installment-schedule", "view/installment-schedule.html"],
      ["loan-statement", "view/loan-statement.html"],
      ["penalty-interest-waive-off-history", "view/penalty-interest-waive-off-history.html"],
      ["loan-history", "view/loan-history.html"],
      ["guarantors", "view/guarantors.html"],
      ["loan-interest-worksheet", "view/loan-interest-worksheet.html"],
    ]);

    const dataEntryRoutes = new Map([
      ["guarantor", "dataentry/guarantor.html"],
      ["instruction", "dataentry/instruction.html"],
      ["insurance", "dataentry/insurance.html"],
      ["legal-expense", "dataentry/legal-expense.html"],
      ["loan-closing-opening", "dataentry/loan-closing-opening.html"],
      ["loan-collaterals", "dataentry/loan-collaterals.html"],
      ["loan-legal-remarks", "dataentry/loan-legal-remarks.html"],
      ["loan-repayment-reversal", "dataentry/loan-repayment-reversal.html"],
      ["loan-utilization", "dataentry/loan-utilization.html"],
      ["repayment-accounts", "dataentry/repayment-accounts.html"],
      ["release-freeze", "dataentry/release-freeze.html"],
      ["user-defined-fields", "dataentry/user-defined-fields.html"],
      ["writeoff-recovery", "dataentry/writeoff-recovery.html"],
      ["loan-utilization-modal", "dataentry/loan-utilization-modal.html"],
      ["repayment-accounts-modal", "dataentry/repayment-accounts-modal.html"],
    ]);

    let currentMainKey = "view";

    function clearNavActive() {
      navButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.removeAttribute("aria-current");
      });
    }

    function setNavActive(button) {
      clearNavActive();
      if (!button) return;
      button.classList.add("is-active");
      button.setAttribute("aria-current", "page");
    }

    function findButtonByKey(key) {
      return navButtons.find((b) => b.getAttribute("data-lm-nav") === key) || null;
    }

    function closeSubwindow() {
      if (!subwindow) return;
      subwindow.setAttribute("hidden", "");
      if (subwindowFrame) subwindowFrame.src = "about:blank";
      document.body.classList.remove("lm-subwindow-open");
      subwindow.style.removeProperty("top");
      setNavActive(findButtonByKey(currentMainKey));
    }

    function openViewBase(sourceButton) {
      currentMainKey = "view";
      closeSubwindow();
      setNavActive(sourceButton);
    }

    function openSubwindow(key, sourceButton) {
      if (!subwindow || !subwindowFrame) return;
      const url = dataEntryRoutes.get(key) || viewRoutes.get(key);
      if (!url) return;

      // Integrate the subwindow into the main module by hiding the outer action rail.
      document.body.classList.add("lm-subwindow-open");

      // Some legacy screens include their own action rail (View/Reverse/Back etc).
      // For those, hide the generic subwindow action rail to avoid duplication.
      subwindow.classList.toggle(
        "lm-subwindow--no-actions",
        key === "loan-repayment-reversal" ||
          key === "installment-schedule" ||
          key === "loan-history" ||
          key === "guarantors" ||
          key === "writeoff-recovery" ||
          key === "release-freeze" ||
          key === "instruction" ||
          key === "repayment-accounts" ||
          key === "guarantor" ||
          key === "loan-collaterals" ||
          key === "loan-closing-opening" ||
          key === "loan-utilization" ||
          key === "loan-statement" ||
          key === "penalty-interest-waive-off-history" ||
          key === "loan-interest-worksheet" ||
          key === "insurance" ||
          key === "legal-expense" ||
          key === "loan-legal-remarks" ||
          key === "user-defined-fields"
      );

      const label =
        (sourceButton && (sourceButton.textContent || "").trim()) ||
        (key || "Data Entry").replace(/-/g, " ");
      if (subwindowTitle) subwindowTitle.textContent = label;

      subwindowFrame.setAttribute("src", url);
      subwindow.removeAttribute("hidden");
      setNavActive(sourceButton);

      // With the identifiers area hidden while open, keep the subwindow pinned near the top.
      subwindow.style.top = "8px";

      // Ensure the subwindow starts scrolled to top each open.
      const content = subwindow.querySelector(".lm-subwindow__content");
      if (content) content.scrollTop = 0;
    }

    navButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const target = btn.getAttribute("data-lm-nav");
        if (!target) return;

        // Navigation logic for Previous/Next buttons
        if (target === "nav-prev-account") {
          setNavigationType("A");
          setNavigationDirection(-1);
          tryGetLoan(-1, "A");
          return;
        }
        if (target === "nav-next-account") {
          setNavigationType("A");
          setNavigationDirection(1);
          tryGetLoan(1, "A");
          return;
        }
        if (target === "nav-prev-series") {
          setNavigationType("S");
          setNavigationDirection(-1);
          tryGetLoan(-1, "S");
          return;
        }
        if (target === "nav-next-series") {
          setNavigationType("S");
          setNavigationDirection(1);
          tryGetLoan(1, "S");
          return;
        }
        if (target === "nav-prev-ref") {
          setNavigationType("R");
          setNavigationDirection(-1);
          tryGetLoan(-1, "R");
          return;
        }
        if (target === "nav-next-ref") {
          setNavigationType("R");
          setNavigationDirection(1);
          tryGetLoan(1, "R");
          return;
        }

        // Existing navigation for subwindows/views
        if (target === "view") {
          openViewBase(btn);
          return;
        }
        if (viewRoutes.has(target)) {
          openSubwindow(target, btn);
          return;
        }
        if (dataEntryRoutes.has(target)) {
          openSubwindow(target, btn);
          return;
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeSubwindow);
    if (cancelBtn) cancelBtn.addEventListener("click", closeSubwindow);
    if (backBtn) backBtn.addEventListener("click", closeSubwindow);

    // Allow embedded pages to request closing the subwindow.
    global.addEventListener("message", (event) => {
      const data = event?.data;
      if (data && data.type === "lm-subwindow-close") {
        closeSubwindow();
      }
    });

    // Default state: keep overlay closed and select View.
    openViewBase(findButtonByKey("view"));
  }

    function populatePlaceholders() {
        // Just for demo purposes based on screenshot
        // In real app, these would come from an API or config
    }

    // Initialize when DOM is ready (services already loaded via HTML)
    if (document.readyState === 'loading') {
      console.log('[LoanMaintenance] Waiting for DOMContentLoaded...');
      document.addEventListener('DOMContentLoaded', () => {
        console.log('[LoanMaintenance] DOMContentLoaded fired, initializing...');
        init();
      });
    } else {
      console.log('[LoanMaintenance] DOM already ready, initializing immediately...');
      init();
    }
  })(window);
