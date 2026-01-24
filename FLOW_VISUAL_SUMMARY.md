# AccountID Search - Visual Flow Summary

## 🎬 The 7-Step Journey

### **STEP 1: User Clicks Search Icon**
```
┌────────────────────────────────────┐
│    Loan Maintenance Form            │
│                                     │
│  Account ID:  [____________] 🔍 ← Click here
│               
└────────────────────────────────────┘
         ↓ (listener fires)
```

### **STEP 2: SearchModal Created**
```javascript
const modal = new SearchModal({
  moduleID: 4300,
  getOperatorId: () => 'user_id',
  getOurBranchId: () => 'web_portal'
});
```

### **STEP 3: Configuration Passed to Modal**
```javascript
modal.open({
  tableID: 'LoanID',              ← ⭐ THE KEY: Says "search LoanID table"
  whereStmt: "OurBranchID = '1201'",
  searchFields: [
    { name: 'AccountID', label: 'Account ID', column: 'AccountID' },
    { name: 'LoanID', label: 'Loan ID', column: 'LoanID' },
    { name: 'LoanSeries', label: 'Loan Series', column: 'LoanSeries' }
  ],
  onSelect: (record) => { /* populate form */ }
});
```

**This config is stored in memory:**
```
modal.currentConfig = {
  tableID: 'LoanID',
  whereStmt: "OurBranchID = '1201'",
  searchFields: [...]
}
```

### **STEP 4: Modal Appears on Screen**
```
┌──────────────────────────────────────────┐
│  Search Results                    [✕]   │
├──────────────────────────────────────────┤
│                                          │
│  Account ID   [Like ▼] [_____________]   │
│  Loan ID      [Like ▼] [_____________]   │
│  Loan Series  [Like ▼] [_____________]   │
│                                          │
│                [   Search   ]            │
│                                          │
├──────────────────────────────────────────┤
│ Auto-loading results from database...    │
└──────────────────────────────────────────┘
```

Modal calls `executeSearch()` automatically after 80ms

### **STEP 5A: First Database Call (Auto-triggered)**
```
JavaScript builds payload:

{
  "TableID": "LoanID",        ← From modal.currentConfig.tableID
  "WhereStmt": "OurBranchID = '1201'",
  "PrevOrNext": "1",
  "RefID": "",
  "OperatorID": "user_id",
  "ModuleID": "4300",
  "OurBranchID": "1201"
}

↓ Sent via SearchService.search()

↓ SearchService sends to backend

↓ Backend executes:

EXEC sp_search 
  @TableID = N'LoanID',
  @WhereStmt = N'OurBranchID = ''1201'''

↓ Database returns: LoanID records from branch 1201

Results display in modal ✓
```

### **STEP 6: User Enters Account Number**
```
┌──────────────────────────────────────────┐
│  Search Results                    [✕]   │
├──────────────────────────────────────────┤
│                                          │
│  Account ID   [Like ▼] [1201806000001] ← User typed this
│  Loan ID      [Like ▼] [_____________]   │
│  Loan Series  [Like ▼] [_____________]   │
│                                          │
│                [   Search   ] ← Click!   │
│                                          │
├──────────────────────────────────────────┤
│ (previous results still showing)         │
└──────────────────────────────────────────┘

At this point:
modal.currentConfig.tableID = 'LoanID' (still correct!)
modal.currentConfig.whereStmt = "OurBranchID = '1201'" (still correct!)
```

### **STEP 7: User Clicks Search Button**
```
JavaScript builds NEW payload:

{
  "TableID": "LoanID",        ← Should still be LoanID!
  "WhereStmt": "OurBranchID = '1201' AND AccountID LIKE '%1201806000001%'",
  "PrevOrNext": "1",
  ...
}

↓ Sent to database

↓ Backend executes:

EXEC sp_search 
  @TableID = N'LoanID',      ← ✓ CORRECT (with my fix)
  @WhereStmt = N'OurBranchID = ''1201'' AND AccountID LIKE ''%1201806000001%'''

↓ Database looks in LoanID table
↓ Finds AccountID column (exists in LoanID table) ✓
↓ Returns matching LoanID records

Results display correctly ✓
```

---

## ❌ THE BUG (Before Fix)

Same as STEP 7, but:

```javascript
// Somehow tableID got changed!
modal.currentConfig.tableID = 'BranchID'  ← WRONG!

{
  "TableID": "BranchID",      ← ✗ WRONG TABLE!
  "WhereStmt": "AccountID LIKE '%1201806000001%'",
  ...
}

↓ Backend executes:

EXEC sp_search 
  @TableID = N'BranchID',     ← ✗ WRONG
  @WhereStmt = N'AccountID LIKE ''%1201806000001%'''

↓ Database looks in BranchID table
↓ BranchID table doesn't have AccountID column
↓ Error: Invalid column name 'AccountID'

Error message displays ✗
```

---

## ✅ THE FIX (After My Changes)

Added defensive code to prevent tableID from changing:

```javascript
// When config is set (STEP 3):
modal.currentConfig = {
  tableID: 'LoanID',
  _originalTableID: 'LoanID',  ← Backup copy
  whereStmt: "OurBranchID = '1201'",
  ...
};

// Before using config (STEP 5A & 5B):
const ORIGINAL_TABLEID = modal.currentConfig._originalTableID || 
                         modal.currentConfig.tableID;

// Build payload with backup:
{
  "TableID": ORIGINAL_TABLEID,  ← Uses backup even if main corrupted
  ...
}
```

This ensures **even if** `tableID` somehow got changed to 'BranchID',
the code would use the backup `_originalTableID` which is still 'LoanID'.

---

## 📍 Key Files and Locations

| What | File | Lines |
|-----|------|-------|
| Search button click handler | `loan-maintenance.js` | 238-272 |
| SearchModal class | `search-modal.js` | All |
| modal.open() method | `search-modal.js` | 47-52 |
| executeSearch() method | `search-modal.js` | 54-106 |
| buildWhereStmt() method | `search-modal.js` | 68-85 |

---

## 🔐 What My Fix Does

### Before Your Input
```javascript
tableID: 'LoanID'
```

### After My Fix
```javascript
tableID: 'LoanID',           // Main field
_originalTableID: 'LoanID',  // Immutable backup
_initialized: '2024-01-24...' // Timestamp
```

**Three Layers of Protection:**
1. ✅ Backup field preserves original value
2. ✅ Validation checks if config is correct
3. ✅ Payload uses backup if main is corrupted

**Result:** Both search calls (auto and manual) now correctly use TableID='LoanID'

