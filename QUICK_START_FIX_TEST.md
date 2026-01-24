# Quick Reference: AccountID Search Fix

## What Was Fixed
The AccountID search now **always** uses TableID='LoanID' for both:
- ✓ Automatic initial search
- ✓ User-triggered search after entering value

## How to Test

### Quick Test (30 seconds)
1. Open Loan Maintenance screen
2. Press F12 (Developer Tools) → Console tab
3. Click AccountID search button
4. Look for colored console logs showing "TableID: LoanID"
5. Enter an AccountID and click Search
6. Verify console still shows "TableID: LoanID" (not BranchID)

### Expected Console Output
You should see this for BOTH auto-search and manual search:

```
[LoanMaintenanceService] FINAL SEARCH PAYLOAD:
{
  "TableID": "LoanID",
  "WhereStmt": "AccountID LIKE '%...'",
  ...
}
```

## If There's Still a Bug

In browser console, type:
```javascript
loanMaintenanceService.searchConfigHistory
```

This shows:
- Timestamp of each config change
- What changed
- Stack trace of where change came from

Share this output if the bug persists - it will show exactly what's overwriting the config.

## Code Changes Summary

**Added:**
- `trackConfigChange()` - logs config modifications
- `validateSearchConfig()` - ensures AccountID uses LoanID
- `searchConfigHistory` - tracks all config changes
- `_originalTableID` - backup of correct TableID
- Early validation in `executeSearch()` - prevents wrong execution

**Result:**
- Multiple defensive layers
- Comprehensive debugging info
- Preserves correct TableID even if config gets corrupted

## Files Changed
- `/public/assets/js/pages/loans/loan-maintenance/loan-maintenance-service.js`

## Documentation Files Created
- `ACCOUNTID_SEARCH_DEBUG.md` - detailed debug guide
- `ACCOUNTID_SEARCH_FIX_SUMMARY.md` - implementation details

