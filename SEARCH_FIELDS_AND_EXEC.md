# Insurance Screen - Search Fields & Database Exec Statements

## Overview
Two search operations are implemented for the Insurance screen, both using the `p_GetSearchResult` stored procedure through the SearchService.

---

## Search Operation 1: Policy No Search

### HTML Field
- **Field ID**: `PolicyNo` 
- **Field Type**: Text Input with Search Button
- **Search Trigger**: Click search button next to PolicyNo field
- **HTML Location**: [insurance.html - Line 33](insurance.html#L33)

```html
<div class="cbs-field">
  <label class="cbs-label" for="PolicyNo">Policy No <span class="text-danger">*</span></label>
  <div class="input-group input-group-sm">
    <input class="form-control" id="PolicyNo" name="PolicyNo" type="text" />
    <button class="btn btn-outline-primary" type="button" aria-label="Lookup policy" data-lookup="policy" title="Search Policy">
      <i class="bi bi-search"></i>
    </button>
  </div>
</div>
```

### Sample Exec Statement
```sql
exec p_GetSearchResult 
  @WhereStmt=N'',
  @TableID=N'AccountInsuranceID',
  @RefID=NULL,
  @PrevOrNext=0,
  @AdvFilterString=N'AccountID=''1201806000004''',
  @OperatorID=N'MARTIN_MARANGA',
  @ModuleID=4320,
  @OurBranchID=N'1201',
  @SearchKey=NULL,
  @LanguageID='en'
```

### Parameter Details
| Parameter | Value | Notes |
|-----------|-------|-------|
| @WhereStmt | N'' | Empty - no custom WHERE clause |
| @TableID | N'AccountInsuranceID' | Table containing insurance records |
| @RefID | NULL | No reference ID needed |
| @PrevOrNext | 0 | Search mode (0=search, -1=prev, 1=next) |
| @AdvFilterString | N'AccountID=''1201806000004''' | Filters by current account |
| @OperatorID | N'MARTIN_MARANGA' | Current logged-in operator |
| @ModuleID | 4320 | Loan Maintenance module ID |
| @OurBranchID | N'1201' | User's branch ID |
| @SearchKey | NULL | Not used for this search |
| @LanguageID | 'en' | English language |

### Fields Returned
```
PolicyNo
PolicyDate
PolicyMaturityDate
```

### Service Method
**File**: [insurance-service.js - Line 315](public/assets/js/services/loans/insurance-service.js#L315)

```javascript
async searchPolicies(context = {}) {
  const accountId = context.accountId || this.getDynamicValue('AccountID') || '';
  const advFilterString = `AccountID='${accountId}'`;
  const direction = context.Direction || context.direction || 0;
  const currentPolicyNo = context.CurrentPolicyNo || context.currentPolicyNo || null;

  const payload = {
    WhereStmt: '',
    TableID: 'AccountInsuranceID',
    RefID: currentPolicyNo ? { PolicyNo: currentPolicyNo } : null,
    PrevOrNext: direction,
    AdvFilterString: advFilterString,
    OperatorID: this.getOperatorId(),
    ModuleID: 4320,
    OurBranchID: this.getOurBranchId(),
    SearchKey: null,
    LanguageID: 'en'
  };

  return await SearchService.searchClients(payload);
}
```

### Page Handler
**File**: [loan-insurance.js - Line 637](public/assets/js/pages/loans/loan-maintenance/dataentry/loan-insurance.js#L637)

```javascript
const policySearchBtn = $('[data-lookup="policy"]', root);
policySearchBtn?.addEventListener('click', async () => {
  clearMessage();
  try {
    const results = await service.searchPolicies({ 
      accountId: service.getDynamicValue('AccountID') 
    });
    
    const modal = getInsuranceSearchModal();
    modal.setData(results, (selected) => {
      if (selected) {
        $("#PolicyNo", root).value = selected.PolicyNo || '';
        $("#PolicyDate", root).value = selected.PolicyDate || '';
        // ... populate other fields
      }
    });
    modal.open();
  } catch (error) {
    console.error("[LoanInsurance] Policy search error:", error);
    showMessage('Search failed', 'Red');
  }
});
```

---

## Search Operation 2: Company ID Search

### HTML Field
- **Field ID**: `CompanyID`
- **Field Type**: Text Input with Search Button
- **Search Trigger**: Click search button next to CompanyID field
- **HTML Location**: [insurance.html - Line 54](insurance.html#L54)

```html
<div class="cbs-field">
  <label class="cbs-label" for="CompanyID">Company <span class="text-danger">*</span></label>
  <div class="input-group input-group-sm">
    <input class="form-control" id="CompanyID" name="CompanyID" type="text" />
    <button class="btn btn-outline-primary" type="button" aria-label="Lookup company" data-lookup="company" title="Search Company">
      <i class="bi bi-search"></i>
    </button>
  </div>
</div>
```

### Sample Exec Statement
```sql
exec p_GetSearchResult 
  @WhereStmt=N'',
  @TableID=N'InsuranceID',
  @RefID=NULL,
  @PrevOrNext=0,
  @AdvFilterString=N'',
  @OperatorID=N'MARTIN_MARANGA',
  @ModuleID=4320,
  @OurBranchID=N'1201',
  @SearchKey=NULL,
  @LanguageID='en'
```

### Parameter Details
| Parameter | Value | Notes |
|-----------|-------|-------|
| @WhereStmt | N'' | Empty - no custom WHERE clause |
| @TableID | N'InsuranceID' | Table containing insurance companies |
| @RefID | NULL | No reference ID needed |
| @PrevOrNext | 0 | Search mode (0=search, -1=prev, 1=next) |
| @AdvFilterString | N'' | Empty - global search, no filter |
| @OperatorID | N'MARTIN_MARANGA' | Current logged-in operator |
| @ModuleID | 4320 | Loan Maintenance module ID |
| @OurBranchID | N'1201' | User's branch ID |
| @SearchKey | NULL | Not used for this search |
| @LanguageID | 'en' | English language |

### Fields Returned
```
InsuranceID
name
```

### Service Method
**File**: [insurance-service.js - Line 354](public/assets/js/services/loans/insurance-service.js#L354)

```javascript
async searchCompanies(context = {}) {
  const payload = {
    WhereStmt: '',
    TableID: 'InsuranceID',
    RefID: null,
    PrevOrNext: 0,
    AdvFilterString: '',  // Global search - no filter
    OperatorID: this.getOperatorId(),
    ModuleID: 4320,
    OurBranchID: this.getOurBranchId(),
    SearchKey: null,
    LanguageID: 'en'
  };

  if (!SearchService) {
    console.error("[InsuranceService] SearchService not available");
    throw new Error("SearchService not available");
  }

  console.log("[InsuranceService] searchCompanies payload", payload);

  try {
    const raw = await SearchService.searchClients(payload);
    console.log("[InsuranceService] searchCompanies response", raw);

    if (raw && Array.isArray(raw.Details)) {
      return raw.Details;
    }
    return [];
  } catch (error) {
    console.error("[InsuranceService] searchCompanies error", error);
    throw error;
  }
}
```

### Page Handler
**File**: [loan-insurance.js - Line 662](public/assets/js/pages/loans/loan-maintenance/dataentry/loan-insurance.js#L662)

```javascript
const companySearchBtn = $('[data-lookup="company"]', root);
companySearchBtn?.addEventListener('click', async () => {
  clearMessage();
  try {
    const results = await service.searchCompanies();
    
    const modal = getInsuranceSearchModal();
    modal.setData(results, (selected) => {
      if (selected) {
        $("#CompanyID", root).value = selected.InsuranceID || '';
        // Selected company populated
      }
    });
    modal.open();
  } catch (error) {
    console.error("[LoanInsurance] Company search error:", error);
    showMessage('Search failed', 'Red');
  }
});
```

---

## Navigation Search (Previous/Next)

### Sample Exec Statement for Navigation
```sql
-- PREVIOUS RECORD: @PrevOrNext = -1
exec p_GetSearchResult 
  @WhereStmt=N'',
  @TableID=N'AccountInsuranceID',
  @RefID=N'{"PolicyNo":"POL-2024-001"}',
  @PrevOrNext=-1,
  @AdvFilterString=N'AccountID=''1201806000004''',
  @OperatorID=N'MARTIN_MARANGA',
  @ModuleID=4320,
  @OurBranchID=N'1201',
  @SearchKey=NULL,
  @LanguageID='en'

-- NEXT RECORD: @PrevOrNext = 1
exec p_GetSearchResult 
  @WhereStmt=N'',
  @TableID=N'AccountInsuranceID',
  @RefID=N'{"PolicyNo":"POL-2024-001"}',
  @PrevOrNext=1,
  @AdvFilterString=N'AccountID=''1201806000004''',
  @OperatorID=N'MARTIN_MARANGA',
  @ModuleID=4320,
  @OurBranchID=N'1201',
  @SearchKey=NULL,
  @LanguageID='en'
```

### Parameter Changes for Navigation
| Parameter | Value | Notes |
|-----------|-------|-------|
| @RefID | JSON object | Contains current PolicyNo as reference |
| @PrevOrNext | -1 or 1 | -1 for previous, 1 for next |
| @AdvFilterString | Same account filter | Stays the same for navigation |

---

## Search Flow Summary

```
┌─────────────────────────────────────────────────────────────┐
│                  POLICY NO SEARCH FLOW                      │
├─────────────────────────────────────────────────────────────┤
│ 1. User clicks search button next to PolicyNo field         │
│ 2. loan-insurance.js calls service.searchPolicies()         │
│ 3. insurance-service.js builds payload with:                │
│    - TableID: 'AccountInsuranceID'                          │
│    - AdvFilterString: 'AccountID=<current>'                 │
│ 4. SearchService.searchClients() sends to p_GetSearchResult │
│ 5. Database returns: PolicyNo, PolicyDate, MaturityDate     │
│ 6. Results displayed in singleton SearchModal               │
│ 7. User selects record, form fields auto-populated          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  COMPANY ID SEARCH FLOW                     │
├─────────────────────────────────────────────────────────────┤
│ 1. User clicks search button next to CompanyID field        │
│ 2. loan-insurance.js calls service.searchCompanies()        │
│ 3. insurance-service.js builds payload with:                │
│    - TableID: 'InsuranceID'                                 │
│    - AdvFilterString: '' (empty - global search)            │
│ 4. SearchService.searchClients() sends to p_GetSearchResult │
│ 5. Database returns: InsuranceID, name                      │
│ 6. Results displayed in singleton SearchModal               │
│ 7. User selects record, CompanyID field populated           │
└─────────────────────────────────────────────────────────────┘
```

---

## Implementation Checklist

- [x] PolicyNo search field implemented with search button
- [x] CompanyID search field implemented with search button
- [x] searchPolicies() service method with proper parameters
- [x] searchCompanies() service method with proper parameters
- [x] Search results returned to singleton modal
- [x] Form fields auto-populated on selection
- [x] Navigation support (prev/next) with direction parameter
- [x] Error handling for search failures
- [x] Module ID 4320 configured correctly
- [x] Account ID filter applied for policy search
- [x] Global search (no filter) for company search

---

## Related Documentation

- Main implementation: [INSURANCE_IMPLEMENTATION_COMPLETE.md](INSURANCE_IMPLEMENTATION_COMPLETE.md)
- Quick reference: [FEATURES_SUMMARY.md](FEATURES_SUMMARY.md)
- HTML template: [insurance.html](insurance.html)
- Service layer: [insurance-service.js](public/assets/js/services/loans/insurance-service.js)
- Page logic: [loan-insurance.js](public/assets/js/pages/loans/loan-maintenance/dataentry/loan-insurance.js)

