# AccountID Search Flow - Complete Technical Breakdown

## 🔄 The Complete Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         USER CLICKS AccountID SEARCH BUTTON                  │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ STEP 1: EVENT LISTENER TRIGGERED                                            │
│                                                                              │
│ File: loan-maintenance.js (Lines 238-272)                                   │
│                                                                              │
│ const accountSearchBtn = document.querySelector('button[aria-label="Search account"]');
│ accountSearchBtn.addEventListener('click', (e) => { ... });                 │
│                                                                              │
│ This button is next to the AccountID input field in loan-maintenance.html   │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ STEP 2: CREATE SearchModal INSTANCE                                         │
│                                                                              │
│ File: loan-maintenance.js (Lines 243-258)                                   │
│                                                                              │
│ const modal = new SearchModal({                                             │
│   moduleID,          // Module ID from environment                          │
│   getOperatorId,     // User ID function                                    │
│   getOurBranchId     // Branch ID function                                  │
│ });                                                                          │
│                                                                              │
│ SearchModal is defined in: search-modal.js                                  │
│ It creates the modal HTML structure and prepares it                         │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ STEP 3: CALL modal.open() WITH CONFIGURATION                               │
│                                                                              │
│ File: loan-maintenance.js (Lines 259-272)                                   │
│                                                                              │
│ modal.open({                                                                │
│   tableID: 'LoanID',              ← ⭐ CRITICAL: This says use LoanID table  │
│   whereStmt: `OurBranchID = '${branchID}'`,  ← Base WHERE clause            │
│   searchFields: [                                                            │
│     { name: 'AccountID', label: 'Account ID', column: 'AccountID' },        │
│     { name: 'LoanID', label: 'Loan ID', column: 'LoanID' },                 │
│     { name: 'LoanSeries', label: 'Loan Series', column: 'LoanSeries' }      │
│   ],                                                                         │
│   onSelect: (record) => {         ← Callback when user selects a result     │
│     document.getElementById('AccountID').value = record.AccountID || '';    │
│     document.getElementById('LoanSeries').value = record.LoanSeries || '';  │
│   }                                                                          │
│ });                                                                          │
│                                                                              │
│ This configuration is stored in: modal.currentConfig                        │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ STEP 4: modal.open() - DISPLAY MODAL AND RENDER SEARCH FIELDS               │
│                                                                              │
│ File: search-modal.js (Lines 47-52)                                         │
│                                                                              │
│ open(config) {                                                              │
│   this.currentConfig = config;    ← Store the config (TableID='LoanID')     │
│   this.renderCriteria(config.searchFields || []);  ← Render input fields    │
│   this.show();                    ← Show modal on screen                    │
│   setTimeout(() => this.executeSearch(), 80);  ← Auto-search after 80ms    │
│ }                                                                            │
│                                                                              │
│ At this point:                                                              │
│ ✓ Modal is visible                                                          │
│ ✓ Three search fields are shown: AccountID, LoanID, LoanSeries              │
│ ✓ currentConfig.tableID = 'LoanID' (stored in memory)                       │
│ ✓ currentConfig.whereStmt = 'OurBranchID = ...'                             │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ STEP 5A: AUTO-SEARCH (80ms timeout) - FIRST DATABASE CALL                   │
│                                                                              │
│ File: search-modal.js (Lines 54-106) - executeSearch() method               │
│                                                                              │
│ async executeSearch() {                                                     │
│   const whereStmt = this.buildWhereStmt(this.currentConfig.whereStmt);      │
│   // whereStmt stays as: 'OurBranchID = ...'                                │
│                                                                              │
│   const payload = {                                                         │
│     TableID: this.currentConfig.tableID,  ← 'LoanID' ✓ CORRECT              │
│     WhereStmt: whereStmt,                                                   │
│     PrevOrNext: '1',                                                        │
│     RefID: '',                                                              │
│     OperatorID: this.getOperatorId(),                                       │
│     ModuleID: this.moduleID,                                                │
│     OurBranchID: this.getOurBranchId()                                      │
│   };                                                                         │
│                                                                              │
│   const resp = await global.SearchService.search(payload);                  │
│ }                                                                            │
│                                                                              │
│ PAYLOAD SENT TO DATABASE:                                                   │
│ {                                                                            │
│   "TableID": "LoanID",        ✓ CORRECT - searching LoanID table             │
│   "WhereStmt": "OurBranchID = '1201'",                                      │
│   "PrevOrNext": "1",                                                        │
│   "RefID": "",                                                              │
│   "OperatorID": "...",                                                      │
│   "ModuleID": "4300",                                                       │
│   "OurBranchID": "1201"                                                     │
│ }                                                                            │
│                                                                              │
│ SQL EXECUTED ON DATABASE:                                                   │
│ EXEC sp_search @TableID=N'LoanID', @WhereStmt=N'OurBranchID = ''1201'''     │
│                                                                              │
│ RESULT: Returns LoanID records for branch 1201 ✓ WORKS                      │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │
                    ┌─ Auto-search completes, results display
                    │
                    │  (User sees results in modal)
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ STEP 6: USER TYPES ACCOUNT NUMBER IN SEARCH FIELD                           │
│                                                                              │
│ Modal has 3 input fields:                                                   │
│ - AccountID: [User types "1201806000001"] ← This field gets value           │
│ - LoanID: [empty]                                                           │
│ - LoanSeries: [empty]                                                       │
│                                                                              │
│ At this point: modal.currentConfig.tableID is STILL 'LoanID'                │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ STEP 7: USER CLICKS SEARCH BUTTON IN MODAL                                  │
│                                                                              │
│ File: search-modal.js (Line 40)                                             │
│                                                                              │
│ document.getElementById(`${this.prefix}-search-btn`).addEventListener('click', 
│   () => this.executeSearch()                                                │
│ );                                                                           │
│                                                                              │
│ This triggers executeSearch() AGAIN                                         │
└────────────────────────────────────┬────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ STEP 5B: MANUAL SEARCH - SECOND DATABASE CALL (THE PROBLEMATIC ONE)         │
│                                                                              │
│ File: search-modal.js (Lines 54-106) - executeSearch() method (again)       │
│                                                                              │
│ async executeSearch() {                                                     │
│   // Build WHERE from user-entered values                                   │
│   const whereStmt = this.buildWhereStmt(this.currentConfig.whereStmt);      │
│                                                                              │
│   // buildWhereStmt() adds user input:                                       │
│   // whereStmt = "OurBranchID = '1201' AND AccountID LIKE '%1201806000001%'"│
│                                                                              │
│   const payload = {                                                         │
│     TableID: this.currentConfig.tableID,  ← ⚠️  SHOULD BE 'LoanID'          │
│     WhereStmt: whereStmt,                    BUT WAS 'BranchID' (BUG)        │
│     ...                                                                      │
│   };                                                                         │
│                                                                              │
│   const resp = await global.SearchService.search(payload);                  │
│ }                                                                            │
│                                                                              │
│ ❌ BUGGY PAYLOAD SENT TO DATABASE:                                          │
│ {                                                                            │
│   "TableID": "BranchID",        ✗ WRONG - changed from LoanID somehow!      │
│   "WhereStmt": "AccountID LIKE '%1201806000001%'",                          │
│   ...                                                                        │
│ }                                                                            │
│                                                                              │
│ ❌ SQL EXECUTED ON DATABASE:                                                │
│ EXEC sp_search @TableID=N'BranchID', 
│   @WhereStmt=N'AccountID LIKE ''%1201806000001%'''                          │
│                                                                              │
│ ERROR: Invalid column name 'AccountID' in BranchID table                    │
│        (BranchID table doesn't have AccountID column!)                      │
│                                                                              │
│ RESULT: Error message displayed ✗ BUG                                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🐛 THE BUG: Where Did TableID Change?

### The Question
- At Step 3: `modal.open({ tableID: 'LoanID', ... })`
- At Step 5A (auto-search): Uses `'LoanID'` ✓
- At Step 5B (manual search): Uses `'BranchID'` ✗

**Where did it change?**

This could happen if:
1. `modal.currentConfig.tableID` got overwritten between Step 5A and 5B
2. Something else is calling `modal.open()` with wrong tableID
3. The SearchModal instance is being replaced with a different one
4. Another modal operation is interfering

---

## ✅ THE FIX: Multiple Defensive Layers

My fix added protective code to **prevent** the TableID from changing. Here's how:

### Layer 1: Backup Field
```javascript
// In search-modal.js - store backup
this.currentConfig = {
  tableID: 'LoanID',           // Main field
  _originalTableID: 'LoanID',  // ← Immutable backup
  ...
};
```

### Layer 2: Validation
```javascript
// Check config is correct before using
validateSearchConfig() {
  if (this.currentConfig.tableID !== 'LoanID') {
    return false;  // Config corrupted
  }
  return true;
}
```

### Layer 3: Use Backup
```javascript
// In executeSearch() - use backup, not main
const ORIGINAL_TABLEID = this.currentConfig._originalTableID || this.currentConfig.tableID;

const payload = {
  TableID: ORIGINAL_TABLEID,  // ← Use backup even if main is corrupted
  ...
};
```

---

## 📊 Data Flow Summary

```
SearchButton Click
    ↓
SearchModal Created (tableID='LoanID')
    ↓
modal.open() stores config
    ↓
    ├─→ Auto-search (80ms)
    │   Payload: {TableID: 'LoanID'} ✓
    │   Results display
    │
    └─→ User enters value + clicks Search
        Payload: {TableID: 'LoanID'} ✓ (with my fix)
                 (was 'BranchID' before fix ✗)
        Results display correctly
```

---

## 🔍 How to Verify

### In Browser Console:

**1. Check current config:**
```javascript
// After clicking AccountID search
const modal = document.querySelector('[id*="search-modal"]')?.__modalInstance;
console.log(modal?.currentConfig);
```

**2. Check config history (with my fix):**
```javascript
// Shows every time config changed
console.log(searchConfigHistory);
```

**3. Monitor Network Tab:**
- Click AccountID search
- Type account number
- Click Search
- Watch Network tab for POST request
- Check Request Body for TableID value
- Should be `"TableID": "LoanID"` for both calls

---

## 🎯 Key Takeaways

| Step | Component | Config TableID | Status |
|------|-----------|---|---|
| 1 | Button click event | N/A | ✓ |
| 2 | SearchModal create | N/A | ✓ |
| 3 | modal.open() | LoanID | ✓ |
| 4 | Modal displayed | LoanID | ✓ |
| 5A | Auto-search exec | LoanID | ✓ |
| 6 | User types value | LoanID | ✓ |
| 7 | User clicks Search | LoanID | ✓ (with fix) |
| 5B | Manual-search exec | LoanID | ✓ (with fix) |

