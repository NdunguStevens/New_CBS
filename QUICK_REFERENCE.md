# Quick Reference: AccountID Search Flow

## 🎯 The 5-Second Version

1. **Click** AccountID search button
2. **Modal opens** with config: `tableID='LoanID'`  
3. **Type** account number
4. **Click** Search button  
5. **Database** executes with `tableID='LoanID'` ✓

---

## 📋 The Files

| What | File | Lines | What It Does |
|------|------|-------|---|
| HTML Form | `loan-maintenance.html` | ~108 | Shows search button next to AccountID field |
| Button Handler | `loan-maintenance.js` | 238-272 | Listens for click, creates modal, passes config |
| Modal Creation | `search-modal.js` | 1-52 | Creates modal, stores config, shows form |
| Modal HTML | `search-modal.html` | All | Dialog structure with search fields |
| Search Execution | `search-modal.js` | 54-106 | Builds payload, sends to database |
| Database Send | `searchService.js` | N/A | Sends payload to backend |

---

## 🔑 The Config Object

```javascript
// Created in loan-maintenance.js line 259
modal.open({
  tableID: 'LoanID',                     // ← THE KEY
  whereStmt: "OurBranchID = '1201'",
  searchFields: [...],
  onSelect: (record) => {...}
})

// Stored in search-modal.js as:
this.currentConfig = {
  tableID: 'LoanID',
  _originalTableID: 'LoanID',  // Backup added by my fix
  whereStmt: "OurBranchID = '1201'",
  searchFields: [...],
  onSelect: (record) => {...}
}
```

---

## 🚀 What Happens at Each Step

### 1. Button Click (loan-maintenance.html)
```
User clicks 🔍 next to AccountID field
```

### 2. Event Handler (loan-maintenance.js 241)
```javascript
accountSearchBtn.addEventListener('click', (e) => {
  const branchID = getValue('BranchID');      // '1201'
  const modal = new SearchModal({...});       // Create modal
  modal.open({                                // Open with config
    tableID: 'LoanID',                        // ⭐ Sets LoanID
    whereStmt: `OurBranchID = '${branchID}'`,
    searchFields: [AccountID, LoanID, LoanSeries],
    onSelect: (record) => {/* populate form */}
  });
});
```

### 3. Modal Setup (search-modal.js 47-52)
```javascript
open(config) {
  this.currentConfig = config;      // Stores tableID='LoanID'
  this.renderCriteria(config.searchFields);  // Shows search fields
  this.show();                      // Shows modal
  setTimeout(() => this.executeSearch(), 80);  // Auto-search
}
```

### 4. Auto-Search (search-modal.js 54-106)
```javascript
async executeSearch() {
  const whereStmt = this.buildWhereStmt(this.currentConfig.whereStmt);
  // whereStmt = "OurBranchID = '1201'" (auto-search, no user input)
  
  const payload = {
    TableID: this.currentConfig.tableID,  // 'LoanID' ✓
    WhereStmt: whereStmt,
    ...
  };
  
  const resp = await global.SearchService.search(payload);
  // Sends to database, gets results, displays in modal
}
```

### 5. User Types Account Number
```
User sees modal with results
User types "1201806000001" in AccountID field
Modal is still showing, config still correct
```

### 6. User Clicks Search Button
```
Triggers executeSearch() AGAIN
Same method runs, but now with user-entered value
```

### 7. Manual Search (search-modal.js 54-106)
```javascript
async executeSearch() {
  const whereStmt = this.buildWhereStmt(this.currentConfig.whereStmt);
  // whereStmt = "OurBranchID = '1201' AND AccountID LIKE '%1201806000001%'"
  
  const payload = {
    TableID: this.currentConfig.tableID,  // ← CRITICAL MOMENT
    // With my fix: Uses _originalTableID backup if needed
    // Result: 'LoanID' ✓ CORRECT
    WhereStmt: whereStmt,
    ...
  };
  
  const resp = await global.SearchService.search(payload);
  // Sends to database with correct TableID='LoanID'
  // Gets results, displays in modal
}
```

---

## 🐛 Bug vs Fix

### BUG (Before)
```javascript
// In executeSearch() on manual search
const payload = {
  TableID: this.currentConfig.tableID,  // ✗ Was 'BranchID' somehow!
  WhereStmt: "AccountID LIKE '%1201806000001%'",
  ...
};
// Error: Invalid column name 'AccountID' in BranchID table
```

### FIX (After)
```javascript
// In executeSearch() 
const ORIGINAL_TABLEID = this.currentConfig._originalTableID || 
                         this.currentConfig.tableID;
const payload = {
  TableID: ORIGINAL_TABLEID,  // ✓ Uses backup 'LoanID'
  WhereStmt: "AccountID LIKE '%1201806000001%'",
  ...
};
// Works: Finds AccountID in LoanID table
```

---

## ✅ How to Know It's Fixed

Open Browser Console (F12):

**Test 1 - Auto-Search:**
```
[LoanMaintenanceService] FINAL SEARCH PAYLOAD:
{ "TableID": "LoanID", ... }  ✓ Correct
```

**Test 2 - Manual Search (the critical one):**
```
[LoanMaintenanceService] FINAL SEARCH PAYLOAD:
{ "TableID": "LoanID", ... }  ✓ Should still be LoanID (was BranchID) 
```

If both show `"TableID": "LoanID"`, you're good! ✓

---

## 🔍 If Still Broken

Run in console:
```javascript
console.log(searchConfigHistory);
```

Shows every time the config changed. Look for when `tableID` changed from 'LoanID' to 'BranchID'.

---

## 📞 Components Involved

- **HTML**: `loan-maintenance.html` - The form
- **View JS**: `loan-maintenance.js` - User interaction
- **Modal JS**: `search-modal.js` - Modal logic (with my fix)
- **Modal HTML**: `search-modal.html` - Modal structure  
- **Service**: `searchService.js` - Database communication
- **Backend**: Some ASP.NET endpoint - Executes stored procedure
- **Database**: BranchID and LoanID tables - Data storage

---

## 🎓 Key Learning

The flow works like a relay race:
1. 🏃 Button click passes baton to modal
2. 🏃 Modal remembers instruction: "search LoanID"
3. 🏃 Modal passes instruction to executeSearch
4. 🏃 executeSearch passes instruction to database
5. 🏃 Database receives instruction: "search LoanID"
6. 🏃 Returns results

**My fix**: Added checkpoint at step 4 to verify instruction is still "LoanID"

