# Loan Repayment Reversal - Quick Reference Guide

## 🎯 Quick Start

### **Service Usage:**
```javascript
// GET repayment transactions
const response = await LoanRepaymentReversalService.getRepaymentReversalDetails({
  OurBranchID: '1201',
  AccountID: '1201806000001',
  FromDate: '2025-01-01',
  ToDate: '2025-01-30',
  OperatorID: 'web_portal'
});

// REVERSE transactions
const reverseResponse = await LoanRepaymentReversalService.reverseRepaymentTransactions({
  OurBranchID: '1201',
  LoanAccountID: '1201806000001',
  LoanSeries: 1,
  CreatedBy: 'web_portal',
  selectedTransactions: [...]
});
```

---

## 📂 File Locations

| File Type | Path |
|-----------|------|
| **HTML** | `public/modules/loans/loan-maintenance/dataentry/loan-repayment-reversal.html` |
| **JavaScript** | `public/assets/js/pages/loans/loan-maintenance/dataentry/loan-repayment-reversal.js` |
| **Service** | `public/assets/js/services/loans/loanRepaymentReversalService.js` |
| **Legacy HTML** | `legacy/frmLoanRepayReversal.aspx` |
| **Legacy JS** | `legacy/frmLoanRepayReversal.js` |

---

## 🔑 Key Features

### **Button Workflow:**
1. **View** → Load transactions for date range
2. **Reverse** → Reverse selected transactions (with confirmation)
3. **Cancel** → Clear form and reset
4. **Back** → Close window

### **Grid Features:**
- Select All checkbox
- Individual row selection
- Transaction Amount (currency formatted)
- Value Date & Trx Date
- Description & TrxBatchID

### **Lookups:**
- Branch (DIM_BRANCH)
- Client (ClientActiveID, filtered by branch)
- Account (LoanID, filtered by branch & client)

---

## 🗄️ Database Procedures

### **p_GetRepayReversalDetail**
**Parameters:**
- @OurBranchID
- @AccountID
- @FromDate
- @ToDate
- @OperatorID

**Returns:**
- Details (metadata)
- Details01 (transaction list)
- Details02 (Behind The Scene data)

### **p_AddLoanRepayReversalTrx**
**Parameters:**
- @OurBranchID
- @LoanAccountID
- @LoanSeries
- @CreatedBy
- @DetailRecords (XML)

**XML Format:**
```xml
<dt_LoanRepayReversal>
  <record>
    <TrxBatchID>BATCH001</TrxBatchID>
    <ValueDate>2025-01-15</ValueDate>
    <TrxDate>2025-01-15</TrxDate>
    <TransactionAmount>5000.00</TransactionAmount>
    <Description>Repayment</Description>
  </record>
</dt_LoanRepayReversal>
```

---

## ✅ Validations

1. ✅ Account ID required
2. ✅ From Date required
3. ✅ To Date required
4. ✅ From Date ≤ To Date
5. ✅ At least one transaction selected for reversal

---

## 🎨 UI Structure

```
┌─────────────────────────────────────────────────┐
│ Account Details                                 │
│  ├─ Branch ID + Name (with lookup)             │
│  ├─ Client ID (with lookup)                    │
│  ├─ Account ID + Name (with lookup)            │
│  └─ From Date + To Date                        │
├─────────────────────────────────────────────────┤
│ Receipt Details (Grid)                         │
│  ├─ [✓] Transaction Amount | Date | Desc       │
│  └─ (Scrollable, max 350px height)            │
├─────────────────────────────────────────────────┤
│ Behind The Scene                                │
│  └─ Currency, Product, System Date, Day Status │
├─────────────────────────────────────────────────┤
│ Actions (Right Side)                            │
│  ├─ [View]                                     │
│  ├─ [Reverse] (disabled initially)             │
│  ├─ [Cancel] (disabled initially)              │
│  └─ [Back]                                     │
└─────────────────────────────────────────────────┘
```

---

## 🐛 Debugging

### **Check Service Loaded:**
```javascript
console.log(window.LoanRepaymentReversalService);
// Should show object with methods
```

### **Check State:**
```javascript
// In browser console during debugging
console.log(state); // View current state
```

### **SQL Profiler:**
```sql
-- Filter by application name
ApplicationName = 'YourAppName'

-- Look for procedures
p_GetRepayReversalDetail
p_AddLoanRepayReversalTrx
```

---

## 🚨 Common Issues

### **Issue: No transactions loaded**
- ✅ Check Account ID is valid
- ✅ Check date range has transactions
- ✅ Verify SQL Profiler shows procedure call
- ✅ Check response in browser console

### **Issue: Reverse button disabled**
- ✅ Ensure View button was clicked first
- ✅ Check branch status is not 'Closed'
- ✅ Verify hasRecords state is true

### **Issue: Lookup not working**
- ✅ Verify SearchService is loaded
- ✅ Check console for errors
- ✅ Ensure p_GetSearchResult works in SQL

---

## 📊 State Flow

```
Initial State:
  hasRecords = false
  transactions = []
  selectedRows = Set()
  
  [View Button Enabled]

↓ Click View

Loading State:
  API call to p_GetRepayReversalDetail
  
  ↓ Success

Loaded State:
  hasRecords = true
  transactions = [...]
  Fields disabled
  
  [View Disabled, Reverse Enabled, Cancel Enabled]

↓ Select Transactions + Click Reverse

Reversing State:
  Confirmation dialog shown
  API call to p_AddLoanRepayReversalTrx
  
  ↓ Success

Reset State:
  hasRecords = false
  transactions = []
  selectedRows = Set()
  Fields enabled
  
  [Back to Initial State]
```

---

## 🔄 API Response Examples

### **GET Response:**
```json
{
  "success": true,
  "Details": [],
  "Details01": [
    {
      "TrxBatchID": "BATCH001",
      "TransactionAmount": 5000.00,
      "ValueDate": "2025-01-15T00:00:00",
      "TrxDate": "2025-01-15T00:00:00",
      "Description": "Loan Repayment"
    }
  ],
  "Details02": [
    {
      "CurrencyID": "ETB",
      "ProductID": "LOAN01",
      "LoanSeries": 1,
      "BranchStatus": "Open",
      "BranchStatusID": "O"
    }
  ]
}
```

### **REVERSE Response:**
```json
{
  "success": true,
  "message": "Transactions reversed successfully"
}
```

---

## 🎓 Code Snippets

### **Get Selected Transactions:**
```javascript
function getSelectedTransactions() {
  const selected = [];
  state.selectedRows.forEach(index => {
    if (state.transactions[index]) {
      selected.push(state.transactions[index]);
    }
  });
  return selected;
}
```

### **Update Grid:**
```javascript
function bindTransactionsToGrid(transactions) {
  const rows = transactions.map((trx, index) => {
    return `
      <tr data-row-index="${index}">
        <td class="text-center">
          <input type="checkbox" data-row-checkbox data-row-index="${index}" />
        </td>
        <td class="text-end">${trx.TransactionAmount.toFixed(2)}</td>
        <td>${formatDate(trx.ValueDate)}</td>
        <td>${formatDate(trx.TrxDate)}</td>
        <td>${escapeHtml(trx.Description)}</td>
        <td>${escapeHtml(trx.TrxBatchID)}</td>
      </tr>
    `;
  }).join('');
  
  elements.gridBody.innerHTML = rows;
}
```

---

## 📝 Testing Commands

### **Browser Console Tests:**
```javascript
// Test service availability
console.log(LoanRepaymentReversalService);

// Test GET method
LoanRepaymentReversalService.getRepaymentReversalDetails({
  OurBranchID: '1201',
  AccountID: '1201806000001',
  FromDate: '2025-01-01',
  ToDate: '2025-01-30'
}).then(r => console.log(r));

// Test branch search
LoanRepaymentReversalService.searchBranches().then(r => console.log(r));
```

---

## 🏁 Deployment Checklist

- [ ] Service file exists and loads
- [ ] HTML references correct service path
- [ ] JavaScript loads without errors
- [ ] CSS styling matches Loan Collaterals
- [ ] Database procedures exist and work
- [ ] Operator has permissions to procedures
- [ ] Module ID 3117 is configured
- [ ] SearchService integration works
- [ ] Error handling tested
- [ ] Branch status logic works

---

**Quick Access:** [Implementation Complete Doc](LOAN_REPAYMENT_REVERSAL_IMPLEMENTATION_COMPLETE.md)

**Last Updated:** January 30, 2026
