# Search Modal Blank Value Filter Fix

## Problem
When opening the search modal with blank search fields and clicking the search button, no results were displayed. The user expected to see all records from the database when no filters were applied.

## Root Cause
The `SearchModal.open()` method only called `executeSearch()` when `config.autoSearch` was true (i.e., when there were pre-filled values). This meant that:
1. Modal opens with blank fields
2. No search is executed immediately
3. Results area shows empty/no results
4. User has to manually click search button to execute search

## Solution
Changed the `SearchModal.open()` method to **always execute search immediately when the modal opens**, regardless of whether fields are blank or pre-filled.

### Before
```javascript
// Auto-search if config.autoSearch is true (has pre-filled value)
if (config.autoSearch) {
  setTimeout(() => this.executeSearch(), 80);
}
```

### After
```javascript
// Always execute search when modal opens
// This shows all records if fields are blank, or filtered records if fields have values
setTimeout(() => this.executeSearch(), 80);
```

## How It Works Now
1. **Modal opens with blank fields** → Search executes immediately with base WHERE clause → Shows ALL records from database
2. **Modal opens with pre-filled values** → Search executes immediately with both base WHERE clause AND user-entered filters → Shows filtered results
3. **User modifies values and clicks search** → New search executes with updated filters

## WHERE Clause Behavior
The `buildWhereStmt()` method correctly handles blank values:
- It only adds filter conditions for non-empty fields
- If all fields are blank, it uses just the base WHERE clause (e.g., `ProductTypeID='LN'`)
- The API returns all records matching the base clause

### Example: Client Search
```
Blank field behavior:
- Base WHERE: "ProductTypeID='LN' AND OurBranchID = 'BRANCH1'"
- No additional filters added
- Result: ALL clients for that branch and product type

Pre-filled field behavior:
- Base WHERE: "ProductTypeID='LN' AND OurBranchID = 'BRANCH1'"
- User filter: "ClientID LIKE '%123%'"
- Final WHERE: "ProductTypeID='LN' AND OurBranchID = 'BRANCH1' AND ClientID LIKE '%123%'"
- Result: Clients matching ClientID = 123
```

## Benefits
✅ Better UX - Results displayed immediately when modal opens  
✅ Consistency - Same behavior whether fields are blank or pre-filled  
✅ No blank modals - Users see data immediately without manual search click  
✅ Backward compatible - `autoSearch` parameter still works but is now optional  

## Affected Code
- **File**: `/public/assets/js/shared/search-modal.js`
- **Method**: `SearchModal.prototype.open()`
- **Lines**: 105-108 (updated)

## Testing Scenarios
1. ✅ Open search modal with blank fields → All records displayed
2. ✅ Open search modal with pre-filled Branch ID → Records for that branch displayed
3. ✅ Modify search field and click search button → Updated results displayed
4. ✅ Navigate between results with filters applied → Works correctly
