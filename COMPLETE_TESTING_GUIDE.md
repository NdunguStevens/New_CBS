# Complete Testing Guide for AccountID Search Fix

## Overview
This document provides step-by-step instructions to verify the AccountID search bug has been fixed.

---

## Part 1: Pre-Test Checklist

- [ ] Loan Maintenance application is running
- [ ] Browser is open (Chrome recommended for best DevTools)
- [ ] Database connection is active
- [ ] You have valid Branch ID and Account ID data

---

## Part 2: Quick Visual Test (2 minutes)

### Step 1: Open Loan Maintenance
1. Navigate to Loan Maintenance module
2. Verify the page loads without JavaScript errors

### Step 2: Initialize Search
1. Locate the **AccountID search button**
2. Click it
3. Verify modal dialog opens with title "Search Results - LoanID"

### Step 3: Auto-Search Observation
1. Modal displays search criteria fields (should show AccountID, LoanSeries, FileNumber)
2. Wait approximately 100ms
3. Modal auto-populates with results (if data exists)
4. Verify results display correctly

### Step 4: Manual Search
1. Clear any auto-populated results or start fresh
2. Enter a test AccountID in the first search field
3. Click the "Search" button in the modal
4. Verify results display for that AccountID

### Step 5: Success Criteria
✓ Modal opened with correct title
✓ Search fields render correctly
✓ Auto-search populated results
✓ Manual search works and returns correct AccountID results
✓ No JavaScript errors in console

---

## Part 3: Detailed Console Testing (5 minutes)

### Step 1: Open Developer Tools
1. Press **F12** (or Ctrl+Shift+I on Windows)
2. Go to **Console** tab
3. Clear any existing logs (Ctrl+L or right-click → Clear Console)

### Step 2: AccountID Search with Console Monitoring
1. Click AccountID search button
2. Watch console for colored logs

### Expected Initial Logs (displaySearchModal phase):
```
[CONFIG_TRACKER] displaySearchModal
  TableID: LoanID
  Field: AccountID
  History entries: 1

[LoanMaintenanceService] currentSearchConfig INITIALIZED:
{
  "tableID": "LoanID",
  "fieldName": "AccountID",
  "whereStmt": "",
  "advFilterString": "OurBranchID='1201'",
  "_originalTableID": "LoanID",
  "_initialized": "2024-..."
}
```

**Check**: TableID should be `LoanID` ✓

### Step 3: Monitor Auto-Search (100ms)
Watch for:
```
[LoanMaintenanceService] executeSearch STARTED
========================================
[LoanMaintenanceService] Current search config:
{
  "tableID": "LoanID",
  ...
}
[LoanMaintenanceService] Current search field: AccountID
[LoanMaintenanceService] TableID from config: LoanID
[LoanMaintenanceService] FieldName from config: AccountID

✓ Config validation passed

[LoanMaintenanceService] ✓ AccountID search correctly configured with TableID=LoanID

[LoanMaintenanceService] Processing 3 search criteria inputs
[LoanMaintenanceService] Field: AccountID, Value: "", Column: AccountID
[LoanMaintenanceService] Field: LoanSeries, Value: "", Column: LoanSeries
[LoanMaintenanceService] Field: FileNumber, Value: "", Column: FileNumber

[LoanMaintenanceService] Final WHERE statement: OurBranchID='1201'

[LoanMaintenanceService] FINAL SEARCH PAYLOAD:
{
  "TableID": "LoanID",
  "WhereStmt": "OurBranchID='1201'",
  "PrevOrNext": "1",
  "RefID": "",
  "OperatorID": "...",
  "ModuleID": "4300",
  "OurBranchID": "1201",
  "AdvFilterString": "OurBranchID='1201'"
}
```

**CRITICAL CHECK**: Line showing `"TableID": "LoanID"` ✓

### Step 4: Manual Search - THE CRITICAL TEST
1. In the modal, enter an AccountID (e.g., "1201806000001") in the first field
2. Click the **Search** button
3. Watch console closely for the new executeSearch logs

### Expected Manual Search Logs:
```
[LoanMaintenanceService] executeSearch STARTED
========================================
[LoanMaintenanceService] Current search config:
{
  "tableID": "LoanID",    ← MUST BE LoanID (not BranchID)
  ...
}

✓ Config validation passed

[LoanMaintenanceService] ✓ AccountID search correctly configured with TableID=LoanID

[LoanMaintenanceService] Processing 3 search criteria inputs
[LoanMaintenanceService] Field: AccountID, Value: "1201806000001", Column: AccountID
[LoanMaintenanceService] ✓ Added filter: AccountID LIKE '%1201806000001%'
[LoanMaintenanceService] Field: LoanSeries, Value: "", Column: LoanSeries
[LoanMaintenanceService] Field: FileNumber, Value: "", Column: FileNumber

[LoanMaintenanceService] Final WHERE statement: AccountID LIKE '%1201806000001%'

[LoanMaintenanceService] FINAL SEARCH PAYLOAD:
{
  "TableID": "LoanID",    ← CRITICAL: Must be "LoanID", not "BranchID"
  "WhereStmt": "AccountID LIKE '%1201806000001%'",
  ...
}
```

**CRITICAL CHECK**: Must show `"TableID": "LoanID"` ✓

### If You See an Error
If validation fails, you'll see:
```
[CRITICAL] Search config validation FAILED!
AccountID search must use TableID=LoanID
```

This indicates the bug still exists. Proceed to Part 4.

---

## Part 4: Advanced Debugging (if needed)

### Check Config History
If something seems wrong, inspect the full config history:

1. In browser console, type:
```javascript
loanMaintenanceService.searchConfigHistory
```

2. This displays all config changes. Example:
```
Array(2) [
  {
    timestamp: "2024-01-15T14:32:45.123Z",
    context: "displaySearchModal",
    searchField: "AccountID",
    config: {
      tableID: "LoanID",
      fieldName: "AccountID",
      ...
    },
    stackTrace: "..."
  },
  ... more entries
]
```

**Expected**: Only entries with tableID: "LoanID" for AccountID search

### Check Current Config
```javascript
loanMaintenanceService.currentSearchConfig
```

**Expected**:
```javascript
{
  tableID: "LoanID",
  fieldName: "AccountID",
  whereStmt: "...",
  advFilterString: "...",
  _originalTableID: "LoanID",
  _initialized: "..."
}
```

### Check Search Field
```javascript
loanMaintenanceService.currentSearchField
```

**Expected**: `"AccountID"`

---

## Part 5: SQL Verification (Optional)

If you want to verify the SQL being executed:

### Monitor Network Tab
1. Open DevTools → Network tab
2. Filter for "XHR" (XMLHttpRequest)
3. Perform AccountID search
4. Look for the search request

### Expected Request Body
```json
{
  "TableID": "LoanID",
  "WhereStmt": "AccountID LIKE '%1201806000001%'",
  "AdvFilterString": "OurBranchID='1201'",
  "PrevOrNext": "1",
  "RefID": "",
  "OperatorID": "...",
  "ModuleID": "4300",
  "OurBranchID": "1201"
}
```

**CRITICAL**: TableID must be "LoanID"

---

## Part 6: Summary Checklist

### Initial Setup ✓
- [ ] Modal opens with "Search Results - LoanID" title
- [ ] Search criteria fields render (AccountID, LoanSeries, FileNumber)

### Auto-Search ✓
- [ ] Modal auto-searches after 100ms
- [ ] Console shows `"TableID": "LoanID"`
- [ ] Results populate (if data exists)

### Manual Search ✓
- [ ] Can enter AccountID value in search field
- [ ] Clicking Search executes new query
- [ ] **CRITICAL**: Console shows `"TableID": "LoanID"` (not "BranchID")
- [ ] Results display correctly

### Validation ✓
- [ ] No red error messages in console
- [ ] Config history shows only LoanID entries
- [ ] Network request body has TableID: "LoanID"

---

## Result Interpretation

### Success ✓
If all checkmarks above are checked:
- **The bug has been fixed!**
- AccountID search now correctly uses TableID='LoanID' for both auto and manual searches

### Partial Success ⚠
If auto-search works but manual search still shows wrong TableID:
- The validation layer is detecting the issue
- Check searchConfigHistory to see what's changing the config
- Share the history with developer

### Still Failing ✗
If you see:
```
[CRITICAL] Search config validation FAILED!
AccountID search must use TableID=LoanID
```

Then:
1. Copy searchConfigHistory from console
2. Share error logs with development team
3. Include browser type and version

---

## Reference: What Should NOT Appear in Console

### ✗ Bad Signs
```
TableID: BranchID      ← Wrong table ID
TableID: undefined     ← Missing table ID
[CRITICAL] Search config validation FAILED!  ← Validation failed
Invalid column name 'AccountID'  ← Wrong column in wrong table
```

### ✓ Good Signs
```
TableID: LoanID        ← Correct
✓ Config validation passed  ← Validation passed
TableID from config: LoanID  ← Correct config
✓ AccountID search correctly configured  ← Correct
```

---

## Contact for Issues

If the bug persists or you see unusual errors:
1. Open browser console (F12)
2. Clear console (Ctrl+L)
3. Perform the search again
4. Right-click on first error → Save as → Save all messages
5. Share the saved logs with the development team

Include:
- Browser type and version
- Steps to reproduce
- Console logs/history
- searchConfigHistory output

