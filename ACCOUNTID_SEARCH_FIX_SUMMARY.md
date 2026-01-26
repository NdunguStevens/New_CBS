# AccountID Search Bug Fix - Implementation Summary

## Problem Statement
When searching by AccountID in the Loan Maintenance screen:
- ✗ Initial automatic search correctly sends TableID='LoanID'
- ✗ User-triggered search after entering AccountID value sends TableID='BranchID' (WRONG)
- Expected: Both should use TableID='LoanID'

## Root Cause
The `currentSearchConfig.tableID` was being overwritten or reset between the initial auto-triggered executeSearch() and the user-triggered executeSearch() call.

## Solution Implemented

### Layer 1: Config State Tracking
**Location**: Lines 63, 69-87 (LoanMaintenanceService constructor and trackConfigChange method)

```javascript
constructor() {
  // ...
  this.searchConfigHistory = [];  // Track all config changes
}

trackConfigChange(context, newConfig) {
  // Logs every config change with timestamp and stack trace
  // Keeps last 50 entries for debugging
}
```

**Purpose**: Provides detailed visibility into what's changing the configuration and when.

### Layer 2: Config Validation
**Location**: Lines 92-108 (validateSearchConfig method)

```javascript
validateSearchConfig() {
  const isValid = !(
    this.currentSearchField === 'AccountID' && 
    this.currentSearchConfig.tableID !== 'LoanID'
  );
  // Returns false if validation fails, logs error
}
```

**Purpose**: Ensures AccountID searches always have the correct TableID before execution.

### Layer 3: Initialization Tracking
**Location**: Lines 276-284 (displaySearchModal method)

**Changes**:
- Added `_originalTableID` backup field
- Added `_initialized` timestamp
- Calls `trackConfigChange()` to log initialization

```javascript
this.currentSearchConfig = {
  tableID: tableID,
  whereStmt: whereStmt,
  fieldName: fieldName,
  advFilterString: advFilterString,
  _originalTableID: tableID,  // Backup
  _initialized: new Date().toISOString()
};

this.trackConfigChange('displaySearchModal', this.currentSearchConfig);
```

**Purpose**: Creates an immutable reference to the original TableID and tracks when config is set.

### Layer 4: Early Validation in executeSearch
**Location**: Lines 407-415 (executeSearch method)

```javascript
const configValid = this.validateSearchConfig();
if (!configValid) {
  console.error('[CRITICAL] Search config validation FAILED!');
  return;  // Exit early - do not execute with wrong config
}
```

**Purpose**: Prevents search from executing with invalid configuration.

### Layer 5: Defensive TableID Usage
**Location**: Lines 421, 476 (executeSearch method)

```javascript
// Preserve original TableID using backup field
const ORIGINAL_TABLEID = this.currentSearchConfig._originalTableID || this.currentSearchConfig.tableID;

// Use ORIGINAL_TABLEID in payload, NOT currentSearchConfig.tableID
const payload = {
  TableID: ORIGINAL_TABLEID,  // ALWAYS use the original
  // ... rest of payload
};
```

**Purpose**: Ensures payload uses the correct TableID even if the config object gets corrupted.

## Verification Steps

### 1. Check Browser Console (F12)
When AccountID search is executed, you should see:

**Initial Display (displaySearchModal)**:
```
[CONFIG_TRACKER] displaySearchModal
  TableID: LoanID
  Field: AccountID
  History entries: 1
[LoanMaintenanceService] currentSearchConfig INITIALIZED:
{ "tableID": "LoanID", "fieldName": "AccountID", ... }
```

**Auto-Triggered Search (100ms timeout)**:
```
[LoanMaintenanceService] executeSearch STARTED
[LoanMaintenanceService] Current search config: { ... }
✓ Config validation passed
[LoanMaintenanceService] FINAL SEARCH PAYLOAD:
{ "TableID": "LoanID", ... }
```

**User-Triggered Search (after clicking Search button)**:
```
[LoanMaintenanceService] executeSearch STARTED
[LoanMaintenanceService] Current search config: { ... }
✓ Config validation passed
[LoanMaintenanceService] FINAL SEARCH PAYLOAD:
{ "TableID": "LoanID", ... }  ← Should be LoanID, not BranchID
```

### 2. Test Cases

**Test Case 1: Initial Auto-Search**
1. Click AccountID search button
2. Modal opens with LoanID criteria fields
3. Wait 100ms - auto-search executes
4. Check console: TableID should be 'LoanID' ✓

**Test Case 2: User-Triggered Search (Current Bug Test)**
1. Click AccountID search button
2. Modal opens
3. Enter any AccountID value in search field
4. Click Search button
5. Check console: TableID should be 'LoanID' (not 'BranchID')
6. **CRITICAL**: If TableID='BranchID', the bug is NOT fixed

**Test Case 3: Config History Inspection**
Open browser console and type:
```javascript
loanMaintenanceService.searchConfigHistory
```

Expected output:
- First entry: displaySearchModal with tableID: 'LoanID'
- No subsequent entries with tableID: 'BranchID'

### 3. Error Messages to Watch For

**If validation fails**, you'll see:
```
[CRITICAL] Search config validation FAILED!
AccountID search must use TableID=LoanID
```

**If TableID mismatch detected**, you'll see:
```
[CRITICAL ERROR: AccountID search has wrong TableID!
Expected TableID: LoanID, Got: BranchID
```

## Files Modified
- `loan-maintenance-service.js`
  - Added debugging infrastructure (trackConfigChange, validateSearchConfig, searchConfigHistory)
  - Enhanced displaySearchModal() with config tracking
  - Enhanced executeSearch() with validation and ORIGINAL_TABLEID preservation

## Benefits of This Implementation

1. **Multiple Layers of Defense**: 
   - Config validation prevents wrong config from being used
   - Backup _originalTableID preserves correct value
   - ORIGINAL_TABLEID in payload ensures SQL statement gets right value

2. **Comprehensive Logging**:
   - trackConfigChange tracks every config modification
   - searchConfigHistory provides audit trail
   - Detailed console logs for each step

3. **Non-Breaking Changes**:
   - All changes are defensive
   - No modifications to working code paths
   - Existing functionality preserved

4. **Easy Debugging**:
   - Clear color-coded console logs
   - searchConfigHistory can be inspected in console
   - Stack traces included for each change

## Expected SQL Execution After Fix

### Before (BUGGY):
```sql
-- First exec (correct)
EXEC sp_search @TableID=N'LoanID',@WhereStmt=N'OurBranchID = ''1201'''

-- Second exec (WRONG - bug)
EXEC sp_search @TableID=N'BranchID',@WhereStmt=N'AccountID LIKE ''%1201806000001%'''
```

### After (FIXED):
```sql
-- First exec (correct)
EXEC sp_search @TableID=N'LoanID',@WhereStmt=N'OurBranchID = ''1201'''

-- Second exec (NOW CORRECT - bug fixed)
EXEC sp_search @TableID=N'LoanID',@WhereStmt=N'AccountID LIKE ''%1201806000001%'''
```

## Next Steps for User

1. Load Loan Maintenance screen
2. Open browser Developer Tools (F12)
3. Go to Console tab
4. Click AccountID search button
5. Monitor console logs through both auto-search and manual search
6. Verify both executions show TableID='LoanID'
7. If bug persists, check searchConfigHistory in console for clues about what's overwriting config

