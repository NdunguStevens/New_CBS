# Visual Architecture Diagram

## 🏗️ Complete System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                          LOAN MAINTENANCE SCREEN                        │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Form Fields:                                                    │  │
│  │  Branch ID:  [1201]                                              │  │
│  │  Client ID:  [____]                                              │  │
│  │  Account ID: [____] [🔍] ← USER CLICKS THIS BUTTON              │  │
│  │  Loan Series:[____] [🔍]                                         │  │
│  │                                                                   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Click listener (loan-maintenance.js:241)
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    EVENT HANDLER: accountSearchBtn                      │
│                                                                          │
│  const branchID = '1201'                                               │
│  const clientID = ''                                                    │
│  const whereStmt = `OurBranchID = '${branchID}'`                       │
│                                                                          │
│  const modal = new SearchModal({...})                                  │
│  modal.open({                                                          │
│    tableID: 'LoanID',              ← ⭐ SETS THE TABLE                 │
│    whereStmt,                      ← Base WHERE clause                 │
│    searchFields: [...],            ← What fields to show               │
│    onSelect: (record) => {...}     ← Callback on selection            │
│  })                                                                      │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Creates SearchModal instance (search-modal.js:1-45)
         │ and calls open() (search-modal.js:47-52)
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                          SEARCH MODAL                                   │
│                                                                          │
│  Stores config in memory:                                              │
│  this.currentConfig = {                                                │
│    tableID: 'LoanID',              ← CRITICAL CONFIGURATION            │
│    _originalTableID: 'LoanID',     ← MY FIX: Backup copy              │
│    whereStmt: "OurBranchID = '1201'",                                 │
│    searchFields: [...],                                                │
│    onSelect: (record) => {...}                                         │
│  }                                                                       │
│                                                                          │
│  Loads HTML from search-modal.html                                     │
│  Injects into DOM                                                       │
│  Renders search fields                                                  │
│  Shows modal on screen                                                  │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Search Results                                          [✕]     │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │                                                                   │  │
│  │  Account ID   [Like ▼] [____________]                            │  │
│  │  Loan ID      [Like ▼] [____________]                            │  │
│  │  Loan Series  [Like ▼] [____________]                            │  │
│  │                                                                   │  │
│  │                    [  Search  ]                                   │  │
│  │                                                                   │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │                                                                   │  │
│  │  Auto-search results will appear here...                         │  │
│  │                                                                   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  Then: Auto-triggers executeSearch() after 80ms                         │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ setTimeout(() => this.executeSearch(), 80)
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    EXECUTE SEARCH: AUTO-SEARCH                          │
│                                                                          │
│  async executeSearch() {  (search-modal.js:54-106)                      │
│                                                                          │
│    1. Build WHERE from user input + base WHERE                          │
│       Input is empty (auto-search), so:                                 │
│       whereStmt = "OurBranchID = '1201'"                                │
│                                                                          │
│    2. Build payload                                                     │
│       const payload = {                                                 │
│         TableID: this.currentConfig.tableID,  ← 'LoanID' ✓             │
│         WhereStmt: whereStmt,                 ← "OurBranchID..."       │
│         PrevOrNext: '1',                                                │
│         RefID: '',                                                      │
│         OperatorID: this.getOperatorId(),                               │
│         ModuleID: this.moduleID,                                        │
│         OurBranchID: this.getOurBranchId()                              │
│       }                                                                  │
│                                                                          │
│    3. Send to database                                                  │
│       const resp = await SearchService.search(payload)                  │
│                                                                          │
│  }                                                                       │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Calls SearchService.search(payload)
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    SEARCH SERVICE: SEND TO BACKEND                      │
│                                                                          │
│  Sends HTTP POST request:                                              │
│  URL: /api/search                                                       │
│  Method: POST                                                           │
│  Body: {                                                                │
│    "TableID": "LoanID",                                                │
│    "WhereStmt": "OurBranchID = '1201'",                                │
│    "PrevOrNext": "1",                                                   │
│    "RefID": "",                                                         │
│    "OperatorID": "user_id",                                            │
│    "ModuleID": "4300",                                                  │
│    "OurBranchID": "1201"                                               │
│  }                                                                       │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ HTTP POST
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                         ASP.NET BACKEND                                 │
│                                                                          │
│  Receives payload                                                       │
│  Extracts: TableID = 'LoanID'                                           │
│           WhereStmt = "OurBranchID = '1201'"                            │
│                                                                          │
│  Calls stored procedure:                                                │
│  sp_search with @TableID='LoanID'                                      │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Execute SP
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                         SQL DATABASE                                     │
│                                                                          │
│  EXEC sp_search                                                         │
│    @TableID = N'LoanID',                                               │
│    @WhereStmt = N'OurBranchID = ''1201'''                              │
│                                                                          │
│  Query LoanID table where OurBranchID = 1201                           │
│                                                                          │
│  Returns:                                                               │
│  ┌────────────────────────────────────────────────────┐               │
│  │ AccountID | LoanID | LoanSeries | Name            │               │
│  ├────────────────────────────────────────────────────┤               │
│  │ 1201...001| 1      | 1          | Customer 1      │               │
│  │ 1201...003| 2      | 1          | Customer 2      │               │
│  │ 1201...005| 3      | 2          | Customer 3      │               │
│  └────────────────────────────────────────────────────┘               │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Return results
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    SEARCH MODAL: DISPLAY RESULTS                        │
│                                                                          │
│  Results displayed in table:                                            │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  #  │ AccountID      │ LoanID │ LoanSeries │ Name       │        │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │  1  │ 1201806000001  │ 1      │ 1          │ Customer 1 │ ← Click│  │
│  │  2  │ 1201806000003  │ 2      │ 1          │ Customer 2 │        │  │
│  │  3  │ 1201806000005  │ 3      │ 2          │ Customer 3 │        │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  User sees results ✓                                                     │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ User types account number in search field
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                          USER INPUT                                     │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Search Results                                          [✕]     │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │                                                                   │  │
│  │  Account ID   [Like ▼] [1201806000001] ← User typed this        │  │
│  │  Loan ID      [Like ▼] [____________]                            │  │
│  │  Loan Series  [Like ▼] [____________]                            │  │
│  │                                                                   │  │
│  │                    [  Search  ] ← Now click this                 │  │
│  │                                                                   │  │
│  │ Previous results still showing                                   │  │
│  │                                                                   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  At this point: currentConfig.tableID is STILL 'LoanID'                │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Click Search button - triggers executeSearch() AGAIN
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                  EXECUTE SEARCH: MANUAL SEARCH                          │
│                                                                          │
│  async executeSearch() {  (search-modal.js:54-106)                      │
│                                                                          │
│    1. Build WHERE from user input + base WHERE                          │
│       Input = "1201806000001"                                           │
│       Filter = "AccountID LIKE '%1201806000001%'"                       │
│       whereStmt = "OurBranchID = '1201' AND AccountID LIKE '...'"      │
│                                                                          │
│    2. Build payload WITH MY FIX:                                        │
│       const ORIGINAL_TABLEID = currentConfig._originalTableID ||       │
│                                currentConfig.tableID;                   │
│       const payload = {                                                 │
│         TableID: ORIGINAL_TABLEID,  ← Uses BACKUP 'LoanID' ✓          │
│         WhereStmt: whereStmt,       ← "OurBranchID AND AccountID..."  │
│         ...                                                             │
│       }                                                                  │
│                                                                          │
│    3. Send to database                                                  │
│       const resp = await SearchService.search(payload)                  │
│                                                                          │
│  }                                                                       │
│                                                                          │
│  BEFORE MY FIX:                                                         │
│  - TableID somehow became 'BranchID' (bug!)                             │
│  - Database error: 'AccountID' not in BranchID table                    │
│                                                                          │
│  AFTER MY FIX:                                                          │
│  - Uses backup _originalTableID = 'LoanID'                              │
│  - Database search works correctly ✓                                     │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Sends corrected payload
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    SEARCH SERVICE → BACKEND → DATABASE                  │
│                                                                          │
│  EXEC sp_search                                                         │
│    @TableID = N'LoanID',  ← ✓ CORRECT                                  │
│    @WhereStmt = N'OurBranchID = ''1201'' AND                           │
│                  AccountID LIKE ''%1201806000001%'''                   │
│                                                                          │
│  Query LoanID table                                                     │
│  Find row where AccountID = 1201806000001                              │
│                                                                          │
│  Returns:                                                               │
│  ┌────────────────────────────────────────────────────────┐           │
│  │ AccountID | LoanID | LoanSeries | Name                │           │
│  ├────────────────────────────────────────────────────────┤           │
│  │ 1201...001| 1      | 1          | Specific Customer   │           │
│  └────────────────────────────────────────────────────────┘           │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Return filtered results
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    SEARCH MODAL: DISPLAY RESULTS                        │
│                                                                          │
│  Results table updates with only matching record:                       │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  #  │ AccountID      │ LoanID │ LoanSeries │ Name           │    │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │  1  │ 1201806000001  │ 1      │ 1          │ Specific Cust. │    │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  User clicks on the row                                                 │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Calls onSelect callback
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    POPULATE FORM FIELDS                                 │
│                                                                          │
│  onSelect: (record) => {                                                │
│    document.getElementById('AccountID').value = '1201806000001';       │
│    document.getElementById('LoanSeries').value = '1';                  │
│  }                                                                       │
│                                                                          │
│  Modal closes                                                            │
│  Form is now populated with selected data ✓                             │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
         │
         │ Back to Loan Maintenance form
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    LOAN MAINTENANCE FORM UPDATED                        │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Form Fields:                                                    │  │
│  │  Branch ID:  [1201]                                              │  │
│  │  Client ID:  [____]                                              │  │
│  │  Account ID: [1201806000001] ← POPULATED ✓                       │  │
│  │  Loan Series:[1] ← POPULATED ✓                                   │  │
│  │                                                                   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  User can now continue with form entry                                  │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🔴 The Bug Point

The **critical difference** between buggy and fixed versions:

```
BUGGY VERSION:
    executeSearch() {
        tableID = this.currentConfig.tableID  // Was 'BranchID' ✗
        Payload uses BranchID
        Database error ✗
    }

FIXED VERSION:
    executeSearch() {
        tableID = this.currentConfig._originalTableID || 
                  this.currentConfig.tableID  // Uses backup 'LoanID' ✓
        Payload uses LoanID
        Database works ✓
    }
```

---

## 🟢 Success Path

Both auto-search and manual search now:
1. ✅ Build correct payload
2. ✅ Send correct TableID
3. ✅ Database finds column
4. ✅ Returns results
5. ✅ User sees data

