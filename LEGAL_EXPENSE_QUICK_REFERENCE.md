# Legal Expense - Quick Reference Guide

## File Locations

```
Service:     public/assets/js/services/loans/legalExpenseService.js
HTML:        public/modules/loans/loan-maintenance/dataentry/legal-expense.html
JavaScript:  public/assets/js/pages/loans/loan-maintenance/dataentry/legal-expense.js
```

---

## Quick Lookup Tables

### Service Methods

| Method | Purpose | Parameters | Returns |
|--------|---------|------------|---------|
| `getLegalExpenseDetails()` | Load account details | `{ OurBranchID, AccountID }` | `{ success, Details, Details01, Details02 }` |
| `saveLegalExpenseTransaction()` | Save transactions | `{ OurBranchID, LoanAccountID, LoanSeries, transactions[] }` | `{ success, message }` |
| `searchBranches()` | Branch lookup | `{ SearchText, SearchBy }` | `{ success, data[] }` |
| `searchClients()` | Client lookup | `{ SearchText, SearchBy, BranchID }` | `{ success, data[] }` |
| `searchAccounts()` | Account lookup | `{ SearchText, SearchBy, BranchID, ClientID }` | `{ success, data[] }` |
| `searchContraAccounts()` | Contra account lookup | `{ SearchText, SearchBy, BranchID, AccountType }` | `{ success, data[] }` |
| `getCurrencyRate()` | Get exchange rate | `{ FromCurrencyID, ToCurrencyID, ValueDate }` | `{ success, rate }` |

---

### Button Functions

| Button | Data Action | Function | Key Behavior |
|--------|-------------|----------|--------------|
| View | `view` | `onViewClick()` | Loads account details, enables transaction fields |
| New | `new` | `onNewClick()` | Clears form, sets mode to NEW, enables fields |
| Alter | `alter` | `onAlterClick()` | Loads selected transaction for editing |
| Remove | `remove` | `onRemoveClick()` | Deletes selected transaction from grid |
| Update | `update` | `onUpdateClick()` | Updates selected transaction in grid |
| Clear | `clear` | `onClearClick()` | Resets transaction fields |
| Proceed | `proceed` | `onProceedClick()` | Validates unposted amount, enables Save |
| Denomination | `denomination` | `onDenominationClick()` | Placeholder for future implementation |
| Add | `add` | `onAddClick()` | Adds current transaction to grid |
| Save | `save` | `onSaveClick()` | Saves all transactions to database |
| Cancel | `cancel` | `onCancelClick()` | Resets form (with confirmation) |
| Back | `back` | `onBackClick()` | Closes subwindow (with confirmation) |

---

### State Properties

```javascript
state = {
  transactions: [],        // Array of transaction objects
  btsData: null,          // Behind The Scene data
  selectedIndex: -1,      // Currently selected transaction
  mode: 'VIEW',           // Current mode: VIEW, NEW, EDIT
  hasRecords: false,      // Account details loaded
  loanSeries: null,       // Loan series for account
  accountCurrencyID: null,
  localCurrencyID: 'KES'
}
```

---

### Transaction Object Structure

```javascript
{
  TransferType: 'T',           // T = Transfer, C = Cash
  TrxTypeID: 'LE',             // Legal Expense
  AccountType: 'G',            // G = GL, C = CASA
  ContraBranchID: '0101',
  ContraAccountID: '1001',
  TrxAmount: '1000.00',
  LocalAmount: '1000.00',
  ExchangeRate: '1.0000',
  ForexGainLoss: '0.00',
  ReferenceNo: 'REF123',
  Narration: 'Legal expense payment',
  TillID: ''
}
```

---

## Common Operations

### Initialize Screen
```javascript
// Called on page load
init()
  → cacheDomElements()
  → initializeFromSession()  // Sets branch, system date
  → bindEvents()
  → initializeLookups()
  → updateButtonStates()
```

### Load Account Details
```javascript
// User clicks View button
onViewClick()
  → validateAccountInputs()
  → LegalExpenseService.getLegalExpenseDetails()
  → bindBehindTheSceneData()  // Currency, Product, Loan Series
  → bindTransactionsToGrid()   // If existing transactions
  → enableTransactionFields()
  → updateButtonStates()
```

### Add New Transaction
```javascript
// User clicks New button
onNewClick()
  → clearTransactionFields()
  → Set defaults (TransactionType: LE, AccountType: G, ExchangeRate: 1.0000)
  → enableTransactionFields()

// User fills form and clicks Add
onAddClick()
  → validateTransactionInputs()
  → readTransactionFromForm()
  → state.transactions.push(txn)
  → bindTransactionsToGrid()
  → calculateUnpostedAmount()
  → clearTransactionFields()
```

### Edit Existing Transaction
```javascript
// User clicks row in grid
Row Click Handler
  → state.selectedIndex = index
  → bindTransactionsToGrid()  // Re-render with selection

// User clicks Alter button
onAlterClick()
  → loadTransactionToForm(selectedTransaction)
  → enableTransactionFields()

// User modifies and clicks Update
onUpdateClick()
  → validateTransactionInputs()
  → readTransactionFromForm()
  → state.transactions[selectedIndex] = txn
  → bindTransactionsToGrid()
  → calculateUnpostedAmount()
```

### Save Transactions
```javascript
// User clicks Proceed
onProceedClick()
  → Validate unposted amount matches Total Legal Expense

// User clicks Save
onSaveClick()
  → Confirm with user
  → LegalExpenseService.saveLegalExpenseTransaction()
  → Show success/error message
  → resetForm()
```

---

## Validation Rules

### Required Fields

**Account Details (for View):**
- ✅ Branch ID
- ✅ Account ID

**Transaction Details (for Add/Update):**
- ✅ Transfer Type
- ✅ Transaction Type
- ✅ Account Type
- ✅ Fixed Amount (must be > 0)
- ✅ Narration

**Conditional (Transfer Type = T):**
- ✅ Contra Branch ID
- ✅ Contra Account ID

---

## Calculation Formulas

### Local Amount
```javascript
LocalAmount = FixedAmount × ExchangeRate
```

### Unposted Amount
```javascript
UnpostedAmount = Σ(all transaction amounts)
```

### Forex Gain/Loss
```javascript
// Placeholder - to be implemented based on legacy logic
ForexGainLoss = 0.00
```

---

## Database Procedures

### p_GetLegalExpenseDetail
```sql
EXEC p_GetLegalExpenseDetail 
  @OurBranchID = '0101',
  @AccountID = 'LN001',
  @OperatorID = 'web_portal'
```

**Returns:**
- **Details:** Main account info
- **Details01:** Existing transactions
- **Details02:** Behind The Scene data (CurrencyID, ProductID, LoanSeries, TotalLegalExpense)

### p_AddLegalExpenseTrx
```sql
EXEC p_AddLegalExpenseTrx 
  @OurBranchID = '0101',
  @LoanAccountID = 'LN001',
  @LoanSeries = 1,
  @CreatedBy = 'web_portal',
  @DetailRecords = '<dt_LegalExpense>
    <record>
      <TransferType>T</TransferType>
      <TrxTypeID>LE</TrxTypeID>
      <AccountType>G</AccountType>
      <ContraBranchID>0101</ContraBranchID>
      <ContraAccountID>1001</ContraAccountID>
      <TrxAmount>1000.00</TrxAmount>
      <LocalAmount>1000.00</LocalAmount>
      <ExchangeRate>1.0000</ExchangeRate>
      <ForexGainLoss>0.00</ForexGainLoss>
      <ReferenceNo>REF123</ReferenceNo>
      <Narration>Legal expense payment</Narration>
      <TillID></TillID>
    </record>
  </dt_LegalExpense>'
```

---

## Lookup Configurations

### Branch Lookup
- **TableID:** `DIM_BRANCH`
- **WhereStmt:** `IsActive=1`
- **SearchBy:** `BranchID`
- **Display:** `BranchName`

### Client Lookup
- **TableID:** `ClientActiveID`
- **WhereStmt:** `IsActive=1 AND OurBranchID='$BranchID$'`
- **SearchBy:** `ClientID`
- **Display:** `ClientName`

### Account Lookup
- **TableID:** `LoanID`
- **WhereStmt:** `ProductTypeID='LN' AND LoanStatusID IN ('A','N') AND OurBranchID='$BranchID$' AND ClientID='$ClientID$'`
- **SearchBy:** `AccountID`
- **Display:** `AccountName`

### Contra Branch Lookup
- **TableID:** `DIM_BRANCH`
- **WhereStmt:** `IsActive=1`
- **SearchBy:** `BranchID`
- **Display:** `BranchName`

### Contra Account Lookup (Dynamic)
- **If AccountType = G:**
  - **TableID:** `GLID`
- **If AccountType = C:**
  - **TableID:** `CASAID`
- **WhereStmt:** `IsActive=1 AND OurBranchID='$ContraBranchID$'`
- **SearchBy:** `AccountID`
- **Display:** `AccountName`

---

## Mode States

### VIEW Mode
- Default mode after View or after Add/Update
- Transaction fields disabled
- Grid rows can be selected
- **Available Actions:** View, New, Alter (if row selected), Remove (if row selected), Proceed, Save, Cancel, Back

### NEW Mode
- Activated by New button
- Transaction fields enabled
- Form cleared with defaults
- **Available Actions:** Add, Clear, Cancel, Back

### EDIT Mode
- Activated by Alter button
- Transaction fields enabled
- Selected transaction loaded into form
- **Available Actions:** Update, Clear, Cancel, Back

---

## Button State Logic

```javascript
// Transaction action buttons
btnNew:    enabled if hasRecords
btnAlter:  enabled if hasSelection && mode === VIEW
btnRemove: enabled if hasSelection && mode === VIEW
btnUpdate: enabled if mode === EDIT
btnClear:  enabled if mode === NEW || mode === EDIT

// Main action buttons
btnAdd:     enabled if mode === NEW
btnProceed: enabled if hasTransactions
btnSave:    enabled if hasTransactions
```

---

## Error Messages Reference

| Code | Message |
|------|---------|
| - | "Branch ID is required" |
| - | "Account ID is required" |
| - | "Please view account details first" |
| - | "Transfer Type is required" |
| - | "Transaction Type is required" |
| - | "Account Type is required" |
| - | "Contra Branch ID is required for Transfer" |
| - | "Contra Account ID is required for Transfer" |
| - | "Fixed Amount must be greater than 0" |
| - | "Narration is required" |
| - | "Please select a transaction to alter" |
| - | "Please select a transaction to remove" |
| - | "No transaction selected for update" |
| - | "No transactions to proceed" |
| - | "No transactions to save" |
| - | "Unposted amount (X) does not match Total Legal Expense (Y)" |
| - | "Please select Account Type first" |

---

## Debugging Tips

### Check State
```javascript
console.log('[LegalExpense] State:', state);
console.log('[LegalExpense] Transactions:', state.transactions);
console.log('[LegalExpense] Mode:', state.mode);
```

### Check Service Response
```javascript
const response = await LegalExpenseService.getLegalExpenseDetails(params);
console.log('[LegalExpense] Service response:', response);
```

### Check DOM Elements
```javascript
console.log('[LegalExpense] Elements:', elements);
console.log('[LegalExpense] Branch ID:', elements.branchID?.value);
```

### SQL Profiler
1. Open SQL Profiler
2. Run query trace
3. Perform action in UI
4. Verify stored procedure calls

---

## Common Issues & Solutions

### Issue: Transaction fields disabled after View
**Solution:** Check that `enableTransactionFields()` is called after successful View

### Issue: Lookups not working
**Solution:** Verify SearchService is loaded and initialized in `initializeLookups()`

### Issue: Unposted amount not calculating
**Solution:** Check `calculateUnpostedAmount()` is called after `bindTransactionsToGrid()`

### Issue: Save not working
**Solution:** 
1. Check transactions array is not empty
2. Verify XML formatting in service
3. Check SQL Profiler for procedure call

### Issue: Grid not updating
**Solution:** Ensure `bindTransactionsToGrid()` is called after state changes

---

## Performance Tips

1. **DOM Caching:** All elements cached in `cacheDomElements()` - use `elements.fieldName` instead of repeated `getElementById()`
2. **Event Delegation:** Use single listener on grid body instead of per-row listeners
3. **Batch Updates:** Update state first, then render once
4. **Avoid Re-renders:** Only call `bindTransactionsToGrid()` when grid data changes

---

## Testing Quick Checks

✅ Load screen → No errors  
✅ Click View → Account details load  
✅ Click New → Form clears, defaults set  
✅ Click Add → Transaction added to grid  
✅ Click row → Row selected  
✅ Click Alter → Transaction loaded to form  
✅ Click Update → Transaction updated in grid  
✅ Click Remove → Transaction deleted  
✅ Click Proceed → Unposted validation  
✅ Click Save → Transactions saved  
✅ All lookups work  

---

## Quick Start Guide

1. **Open Screen:** Navigate to Loans > Loan Maintenance > Data Entry > Legal Expense
2. **Enter Account:** Branch ID (pre-filled), Account ID (lookup or type)
3. **Click View:** Load account details
4. **Click New:** Prepare new transaction
5. **Fill Transaction:** Transfer Type, Account Type, Contra Account, Amount, Narration
6. **Click Add:** Add transaction to grid
7. **Repeat:** Add more transactions as needed
8. **Click Proceed:** Validate totals
9. **Click Save:** Save all transactions
10. **Done:** Form resets automatically

---

**Module ID:** 3118  
**Version:** 1.0.0  
**Last Updated:** January 30, 2026
