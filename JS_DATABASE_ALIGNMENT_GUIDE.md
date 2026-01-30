# JavaScript & Database Alignment Guide
## Loan Maintenance Module Pattern Implementation

**Document Date:** January 28, 2026
**Version:** 1.0

---

## Overview

This guide ensures consistent Search, Dropdown, and Database call patterns across all Loan Maintenance child screens:
- Loan Collaterals
- Writeoff Recovery  
- Insurance
- (Future: Guarantor, Legal Expense, etc.)

All patterns must align with the parent **Loan Maintenance** screen as the reference implementation.

---

## 1. SERVICE LAYER PATTERN

### 1.1 Service Class Structure

Each module must have a corresponding service class following this pattern:

```javascript
(function (global) {
  const CoreApi = global.CoreApi;
  const SearchService = global.SearchService;
  const BASE_URL = (Environment.baseUrlLoans || Environment.baseUrlCommon || "http://localhost:XXXX").replace(/\/+$/, "");
  const ENDPOINT = `${BASE_URL}/api/OldAPI`;

  class ModuleService {
    constructor() {
      this.moduleID = "XXXX";  // From START_MENU_HIERARCHY
      this.dynamicValues = {};
    }

    // Core methods that MUST be present:
    setDynamicValue(key, value) { /* store context */ }
    getDynamicValue(key) { /* retrieve context */ }
    getOperatorId() { /* from AuthService */ }
    getOurBranchId() { /* retrieve branch */ }
  }

  global.ModuleService = new ModuleService();
})(window);
```

### 1.2 Required Service Methods by Responsibility

**Data Fetching:**
```javascript
async fetchData(context = {}) {
  const payload = {
    OurBranchID: context.branchId || this.getOurBranchId(),
    AccountID: context.accountId || "",
    LoanSeries: context.loanSeries || 0,
    OperatorID: this.getOperatorId()
  };
  
  const envelope = CoreApi.makeRequestEnvelope("dbo.p_StoredProcName", payload);
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(envelope)
  });
  
  const raw = await response.json();
  return raw.Details || raw.Details01 || [];
}
```

**Search Implementation:**
```javascript
async performSearch(fieldName, searchPayload) {
  if (!SearchService) {
    console.error('[ModuleService] SearchService not available');
    return [];
  }
  
  const result = await SearchService.search(searchPayload);
  return result?.Details || result?.result || [];
}

selectSearchResult(fieldName, result) {
  // Map result fields to form fields
  // Update the corresponding form field with selected value
}
```

**Dropdown Population:**
```javascript
async populateDropdown(fieldName) {
  const dropdownConfigs = {
    'LoanPurpose': { storedProc: 'dbo.p_GetLoanPurposes', valueField: 'PurposeID', labelField: 'PurposeName' },
    'HealthCode': { storedProc: 'dbo.p_GetHealthCodes', valueField: 'CodeID', labelField: 'CodeName' }
  };
  
  const config = dropdownConfigs[fieldName];
  if (!config) return;
  
  const payload = { OurBranchID: this.getOurBranchId() };
  const envelope = CoreApi.makeRequestEnvelope(config.storedProc, payload);
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(envelope)
  });
  
  const raw = await response.json();
  const items = raw.Details || [];
  
  // Populate select element
  const selectEl = document.getElementById(fieldName);
  if (selectEl) {
    selectEl.innerHTML = '<option value="">--Select--</option>';
    items.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item[config.valueField];
      opt.textContent = item[config.labelField];
      selectEl.appendChild(opt);
    });
  }
}
```

---

## 2. DATABASE CALL PATTERNS

### 2.1 CoreApi Envelope Pattern

**MUST USE:** `CoreApi.makeRequestEnvelope(storedProcName, payloadObject)`

```javascript
const envelope = CoreApi.makeRequestEnvelope("dbo.p_GetLoanData", {
  OurBranchID: "1201",
  AccountID: "1201405000008",
  OperatorID: "MARTIN_MARANGA"
});

const response = await fetch(`${BASE_URL}/api/OldAPI`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(envelope)
});
```

### 2.2 Response Normalization Pattern

```javascript
normalizeResponse(raw) {
  // Try multiple possible response structures
  let details = raw?.Details 
    || raw?.Details01 
    || raw?.Details02
    || raw?.data?.SearchResults 
    || raw?.result?.ResultSets?.[0]
    || [];
  
  // Ensure it's an array
  if (!Array.isArray(details)) {
    details = details ? [details] : [];
  }
  
  return details;
}
```

### 2.3 Payload Sanitization Pattern

```javascript
const sanitizeString = (val) => {
  return (val === null || val === undefined || val === 'null' || val === 'undefined') 
    ? '' 
    : String(val).trim();
};

const sanitizeNumber = (val) => {
  const num = parseFloat(val);
  return isNaN(num) ? 0 : num;
};

const savePayload = {
  OurBranchID: sanitizeString(payload.OurBranchID),
  Amount: sanitizeNumber(payload.Amount),
  Notes: sanitizeString(payload.Notes)
};
```

---

## 3. SEARCH FUNCTIONALITY PATTERN

### 3.1 Search Modal Initialization

```javascript
displaySearchModal(fieldName, tableID, whereStmt = '', advFilterString = '') {
  // Initialize modal if needed
  this.initializeSearchModal();
  
  // Store search configuration
  this.currentSearchConfig = {
    tableID: tableID,
    whereStmt: whereStmt,
    fieldName: fieldName,
    advFilterString: advFilterString,
    _initialized: new Date().toISOString()
  };
  
  // Render search criteria
  this.renderSearchCriteria(tableID);
  
  // Display modal
  this.searchModalElement.style.display = 'flex';
}
```

### 3.2 Search Button Handler

```html
<!-- HTML with data-lookup attribute -->
<button class="btn btn-outline-primary" type="button" 
        aria-label="Search account" 
        title="Search account"
        data-lookup="account-id">
  <i class="bi bi-search"></i>
</button>
```

```javascript
// JavaScript to handle lookup button clicks
document.querySelectorAll('[data-lookup]').forEach(btn => {
  btn.addEventListener('click', async (e) => {
    const lookupType = btn.getAttribute('data-lookup');
    
    // Determine tableID, fieldName, and search parameters based on lookupType
    const lookupConfig = {
      'account-id': {
        fieldName: 'AccountID',
        tableID: 'LoanID',
        whereStmt: '', // Built from current field value
        advFilterString: `OurBranchID='${this.getOurBranchId()}'`
      },
      'fund-id': {
        fieldName: 'FundID',
        tableID: 'Fund',
        whereStmt: '',
        advFilterString: ''
      }
    };
    
    const config = lookupConfig[lookupType];
    if (config) {
      this.displaySearchModal(config.fieldName, config.tableID, config.whereStmt, config.advFilterString);
    }
  });
});
```

### 3.3 Search Result Selection

```javascript
selectSearchResult(fieldName, result) {
  console.log(`[ModuleService] selectSearchResult for ${fieldName}:`, result);
  
  // Field-specific mappings
  const fieldMappings = {
    'AccountID': {
      targetField: 'AccountID',
      readOnlyField: 'AccountName',
      valueKey: 'AccountID',
      labelKey: 'AccountName'
    },
    'ClientID': {
      targetField: 'ClientID',
      readOnlyField: 'ClientName',
      valueKey: 'ClientID',
      labelKey: 'Name'
    }
  };
  
  const mapping = fieldMappings[fieldName];
  if (!mapping) return;
  
  // Update form fields with selected values
  const targetEl = document.getElementById(mapping.targetField);
  const readOnlyEl = document.getElementById(mapping.readOnlyField);
  
  if (targetEl) targetEl.value = result[mapping.valueKey] || '';
  if (readOnlyEl) readOnlyEl.value = result[mapping.labelKey] || '';
}
```

---

## 4. DROPDOWN POPULATION PATTERN

### 4.1 Dropdown Configuration Object

```javascript
const dropdownConfigs = {
  'LoanPurpose': {
    storedProc: 'dbo.p_GetLoanPurposes',
    valueField: 'PurposeID',
    labelField: 'PurposeName',
    filters: { OurBranchID: '$BranchID$' }  // $placeholder$ for dynamic values
  },
  'HealthCode': {
    storedProc: 'dbo.p_GetHealthCodes',
    valueField: 'CodeID',
    labelField: 'CodeName'
  },
  'CollateralType': {
    storedProc: 'dbo.p_GetCollateralTypes',
    valueField: 'TypeID',
    labelField: 'TypeName'
  }
};
```

### 4.2 Bulk Dropdown Population

```javascript
async initializeDropdowns() {
  const dropdownFields = ['LoanPurpose', 'HealthCode', 'RepaymentMethod', 'LineOfBusiness', 'LegalStatus'];
  
  for (const fieldName of dropdownFields) {
    try {
      await this.populateDropdown(fieldName);
    } catch (error) {
      console.error(`[ModuleService] Error populating ${fieldName}:`, error);
    }
  }
}

async populateDropdown(fieldName) {
  const config = this.dropdownConfigs[fieldName];
  if (!config) return;
  
  // Resolve placeholders in filter values
  const filters = {};
  Object.entries(config.filters || {}).forEach(([key, val]) => {
    filters[key] = this.resolvePlaceholders(val);
  });
  
  const payload = { 
    ...filters,
    OperatorID: this.getOperatorId()
  };
  
  const envelope = CoreApi.makeRequestEnvelope(config.storedProc, payload);
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(envelope)
  });
  
  const raw = await response.json();
  const items = this.normalizeResponse(raw);
  
  // Populate select element
  const selectEl = document.getElementById(fieldName);
  if (selectEl) {
    selectEl.innerHTML = '<option value="">--Select--</option>';
    items.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item[config.valueField] || '';
      opt.textContent = item[config.labelField] || '';
      selectEl.appendChild(opt);
    });
  }
}

resolvePlaceholders(stmt) {
  if (!stmt) return "";
  let resolved = stmt;
  resolved = resolved.replace(/\$BranchID\$/g, this.getOurBranchId());
  resolved = resolved.replace(/\$AccountID\$/g, this.getDynamicValue("AccountID") || "");
  return resolved;
}
```

---

## 5. PAGE-LEVEL IMPLEMENTATION

### 5.1 Lookup Button Initialization

```javascript
// In page JavaScript file
function initializeLookupButtons() {
  const lookupButtons = Array.from(document.querySelectorAll('[data-lookup]'));
  
  lookupButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const lookupType = btn.getAttribute('data-lookup');
      
      // Determine which field is being searched
      const fieldName = btn.closest('.input-group').querySelector('input')?.id || lookupType;
      
      // Call service method to display search modal
      if (window.ModuleService) {
        const config = window.ModuleService.getLookupConfig(lookupType);
        window.ModuleService.displaySearchModal(
          config.fieldName,
          config.tableID,
          config.whereStmt,
          config.advFilterString
        );
      }
    });
  });
}

// Call during page initialization
document.addEventListener('DOMContentLoaded', initializeLookupButtons);
```

### 5.2 Dropdown Initialization

```javascript
// In page JavaScript file
async function initializeDropdowns() {
  if (window.ModuleService) {
    try {
      await window.ModuleService.initializeDropdowns();
    } catch (error) {
      console.error('[Page] Error initializing dropdowns:', error);
    }
  }
}

// Call during page initialization
document.addEventListener('DOMContentLoaded', initializeDropdowns);
```

---

## 6. CONTEXT PROPAGATION PATTERN

### 6.1 Parent-to-Child Context

```javascript
// In child page (Loan Collaterals)
function getContextFromParent() {
  const parentDoc = window.parent?.document;
  const read = (id) => parentDoc?.getElementById(id)?.value?.trim?.() || "";
  
  const context = {
    branchId: read("BranchID"),
    clientId: read("ClientID"),
    accountId: read("AccountID"),
    loanSeries: read("LoanSeries"),
    loanRefNo: read("LoanRefNo")
  };
  
  // Sync with service
  if (window.ModuleService) {
    window.ModuleService.setDynamicValue("BranchID", context.branchId);
    window.ModuleService.setDynamicValue("AccountID", context.accountId);
  }
  
  return context;
}
```

---

## 7. IMPLEMENTATION CHECKLIST

### For Each Module (Loan Collaterals, Writeoff Recovery, Insurance):

**Service File (`module-service.js`):**
- [ ] Extends base pattern with `moduleID`, `dynamicValues`, core methods
- [ ] Implements `fetchData()` using `CoreApi.makeRequestEnvelope()`
- [ ] Implements `performSearch()` delegating to `SearchService`
- [ ] Implements `selectSearchResult()` with field mappings
- [ ] Implements `populateDropdown()` for all dropdown fields
- [ ] Implements response normalization via `normalizeResponse()`
- [ ] Implements payload sanitization for saves
- [ ] Exports as `window.ModuleService`

**Page File (`module.js`):**
- [ ] Calls `getContextFromParent()` to sync branch/account context
- [ ] Calls `initializeLookupButtons()` on DOMContentLoaded
- [ ] Calls `initializeDropdowns()` on DOMContentLoaded
- [ ] Handles form field changes that trigger dropdown/search updates
- [ ] Properly formats/parses display values (currency, date, etc.)
- [ ] Validates payload before saving via service

**HTML File (`module.html`):**
- ✅ Already updated - uses standard search buttons and dropdowns with `form-select` class

---

## 8. COMMON STORED PROCEDURES

### Search Operations:
- `p_SearchAccountByID` - Search loan accounts
- `p_SearchClientByID` - Search clients
- `p_SearchCollateralByID` - Search collaterals
- `p_SearchInsuranceByPolicy` - Search policies

### Data Fetch Operations:
- `p_GetLoanData` - Fetch loan master data
- `p_GetAccountCollaterals` - Fetch collateral assignments
- `p_GetWriteOffDetails` - Fetch write-off summary
- `p_GetInsuranceDetails` - Fetch insurance records

### Dropdown Operations:
- `p_GetLoanPurposes` - Populate LoanPurpose dropdown
- `p_GetHealthCodes` - Populate HealthCode dropdown
- `p_GetCollateralTypes` - Populate CollateralType dropdown
- `p_GetInsuranceTypes` - Populate InsuranceType dropdown

---

## 9. DEBUGGING & LOGGING

All services should include comprehensive logging:

```javascript
console.log('%c[ModuleService] METHOD_NAME', 'background: #FF9800; color: white; font-weight: bold;');
console.log('  Param:', paramValue);
console.log('  Result:', resultValue);
```

Use color-coded console output for easy tracking:
- **Blue (#2196F3)**: Service initialization
- **Orange (#FF9800)**: Search operations
- **Green (#4CAF50)**: Successful data fetch
- **Red (#F44336)**: Errors

---

**Last Updated:** January 28, 2026
**Review & Update:** Quarterly or when new patterns emerge
