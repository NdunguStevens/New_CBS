# AccountID Search Bug - Debug Guide

## Issue
When searching by AccountID, the first execution sends the correct TableID='LoanID', but when the user enters an AccountID value and clicks Search, the second execution sends TableID='BranchID' instead.

## Root Cause Analysis
The bug occurs because:
1. `displaySearchModal('AccountID', 'LoanID', '', advFilterString)` correctly sets `currentSearchConfig.tableID = 'LoanID'`
2. Initial auto-triggered executeSearch() uses the correct TableID
3. Something between the initial auto-exec and user-triggered exec is changing the TableID

## Recent Fixes Applied

### 1. **Config Initialization Tracking** (Lines ~250)
- Added `trackConfigChange()` method to log all config changes
- Added `searchConfigHistory` array to track changes over time
- All displaySearchModal calls now log their config changes

```javascript
this.trackConfigChange('displaySearchModal', this.currentSearchConfig);
```

### 2. **Config Validation** (Lines ~100)
- Added `validateSearchConfig()` method that checks:
  - If currentSearchField is 'AccountID', TableID MUST be 'LoanID'
  - Returns false if validation fails

### 3. **Early Validation in executeSearch()** (Lines ~407-415)
- executeSearch() now validates config BEFORE proceeding
- If validation fails, it exits early with error message
- Prevents execution with wrong TableID

### 4. **Defensive TableID Preservation** (Lines ~419)
- Added backup field: `_originalTableID`  
- Uses backup if main tableID gets corrupted
- Final payload uses ORIGINAL_TABLEID, not current

## How to Debug

### Step 1: Open Browser Console
1. Open the Loan Maintenance screen
2. Press F12 to open Developer Tools
3. Go to Console tab

### Step 2: Search for Account ID
1. Click the AccountID search button
2. Watch console for the initialization logs:
   - You should see: `[CONFIG_TRACKER] displaySearchModal`
   - TableID should show: `LoanID`

### Step 3: Observe Auto-Search  
1. Modal will auto-search after 100ms
2. Console will show:
   - `[LoanMaintenanceService] executeSearch STARTED`
   - `Config validation passed` (green)
   - `FINAL SEARCH PAYLOAD:` with `TableID: LoanID`

### Step 4: Manual Search
1. Enter an AccountID in the search field
2. Click the Search button
3. Watch console - this is where the bug manifests:
   - If `TableID: LoanID` - BUG IS FIXED ✓
   - If `TableID: BranchID` - BUG STILL EXISTS ✗

## What to Look For

### Good Execution (Expected):
```
[CONFIG_TRACKER] displaySearchModal
  TableID: LoanID
  Field: AccountID

[LoanMaintenanceService] executeSearch STARTED
✓ Config validation passed
[LoanMaintenanceService] FINAL SEARCH PAYLOAD:
{
  "TableID": "LoanID",
  "WhereStmt": "AccountID LIKE '%...'",
  "AdvFilterString": "OurBranchID='...'"
}
```

### Bad Execution (Bug):
```
[LoanMaintenanceService] FINAL SEARCH PAYLOAD:
{
  "TableID": "BranchID",    ← WRONG! Should be LoanID
  "WhereStmt": "AccountID LIKE '%...'",
  "AdvFilterString": "OurBranchID='...'"
}
```

## If Validation Fails
If you see:
```
[CRITICAL] Search config validation FAILED!
AccountID search must use TableID=LoanID
```

This means the config got corrupted somewhere. Check:
1. Is renderSearchCriteria being called again?
2. Is another method overwriting currentSearchConfig?
3. Check searchConfigHistory in console:
   ```javascript
   // In console, type:
   loanMaintenanceService.searchConfigHistory
   ```

## Files Modified
- `loan-maintenance-service.js` (main file with fixes)
  - Added: `trackConfigChange()` method
  - Added: `validateSearchConfig()` method  
  - Added: `searchConfigHistory` array in constructor
  - Modified: `displaySearchModal()` - now tracks changes
  - Modified: `executeSearch()` - now validates and uses ORIGINAL_TABLEID

## Expected Behavior After Fix
1. User clicks AccountID search button → Modal shows with LoanID fields ✓
2. Modal auto-searches → Correct exec with TableID=LoanID ✓
3. User enters AccountID → Still correct ✓
4. User clicks Search button → Exec with TableID=LoanID ✓ (CRITICAL)
5. Results display correctly ✓

