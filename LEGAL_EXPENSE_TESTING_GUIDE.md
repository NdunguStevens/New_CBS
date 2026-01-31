# Legal Expense - Testing Guide

## Pre-Testing Setup

### Database Verification

Before testing, ensure the following database procedures exist:

```sql
-- Check procedures
SELECT * FROM sys.procedures WHERE name IN (
  'p_GetLegalExpenseDetail',
  'p_AddLegalExpenseTrx',
  'p_GetSearchResult',
  'p_GetCurrencyRate'
)
```

### Test Data Requirements

1. **Active Branch:** At least one active branch (e.g., 0101)
2. **Active Client:** At least one active client in the branch
3. **Active Loan Account:** At least one loan account with:
   - `ProductTypeID = 'LN'`
   - `LoanStatusID IN ('A', 'N')`
   - Has outstanding legal expense amount
4. **GL/CASA Accounts:** Active contra accounts for transactions

---

## Test Cases

### Test Case 1: Initial Load

**Objective:** Verify screen loads correctly

**Steps:**
1. Navigate to Loans > Loan Maintenance > Data Entry > Legal Expense
2. Observe initial screen state

**Expected Results:**
- ✅ Screen loads without JavaScript errors (check browser console)
- ✅ Branch ID is pre-populated from session
- ✅ Branch Name is displayed
- ✅ System Date is populated in Behind The Scene section
- ✅ Day Status is populated
- ✅ All transaction fields are disabled
- ✅ View button is enabled
- ✅ All other action buttons are disabled
- ✅ Grid shows "No transactions to display"
- ✅ Unposted Amount shows 0.00

---

### Test Case 2: Account Lookup - Branch

**Objective:** Verify branch lookup functionality

**Steps:**
1. Click the lookup button next to Branch ID field
2. Observe search modal
3. Search for a branch (e.g., "0101")
4. Select a branch

**Expected Results:**
- ✅ Search modal opens
- ✅ Branch list is displayed
- ✅ Search filters results
- ✅ Selected branch populates Branch ID and Branch Name fields
- ✅ Modal closes

**SQL Profiler:**
```sql
EXEC p_GetSearchResult 
  @TableID = 'DIM_BRANCH',
  @WhereStmt = 'IsActive=1',
  @SearchBy = 'BranchID',
  @SearchText = '0101'
```

---

### Test Case 3: Account Lookup - Client

**Objective:** Verify client lookup functionality

**Steps:**
1. Ensure Branch ID is populated
2. Click the lookup button next to Client ID field
3. Observe search modal
4. Search for a client
5. Select a client

**Expected Results:**
- ✅ Search modal opens
- ✅ Client list is filtered by Branch ID
- ✅ Search filters results
- ✅ Selected client populates Client ID and Client Name fields
- ✅ Modal closes

**SQL Profiler:**
```sql
EXEC p_GetSearchResult 
  @TableID = 'ClientActiveID',
  @WhereStmt = 'IsActive=1 AND OurBranchID=''0101''',
  @SearchBy = 'ClientID',
  @SearchText = ''
```

---

### Test Case 4: Account Lookup - Loan Account

**Objective:** Verify account lookup functionality

**Steps:**
1. Ensure Branch ID and Client ID are populated
2. Click the lookup button next to Account ID field
3. Observe search modal
4. Search for an account
5. Select an account

**Expected Results:**
- ✅ Search modal opens
- ✅ Account list is filtered by Branch ID and Client ID
- ✅ Only active loan accounts are shown (LoanStatusID = A or N)
- ✅ Search filters results
- ✅ Selected account populates Account ID and Account Name fields
- ✅ Modal closes

**SQL Profiler:**
```sql
EXEC p_GetSearchResult 
  @TableID = 'LoanID',
  @WhereStmt = 'ProductTypeID=''LN'' AND LoanStatusID IN (''A'',''N'') AND OurBranchID=''0101'' AND ClientID=''C001''',
  @SearchBy = 'AccountID',
  @SearchText = ''
```

---

### Test Case 5: View Account Details - Success

**Objective:** Verify View button loads account details

**Steps:**
1. Enter valid Branch ID and Account ID
2. Click View button
3. Observe screen changes

**Expected Results:**
- ✅ Loading message displays
- ✅ Success message displays
- ✅ Behind The Scene section is populated:
  - Currency ID
  - Product ID
  - Loan Series
  - Total Legal Expense
- ✅ Account Name is populated
- ✅ Transaction fields are enabled
- ✅ New button is enabled
- ✅ If existing transactions, grid is populated

**SQL Profiler:**
```sql
EXEC p_GetLegalExpenseDetail 
  @OurBranchID = '0101',
  @AccountID = 'LN001',
  @OperatorID = 'web_portal'
```

---

### Test Case 6: View Account Details - Missing Branch ID

**Objective:** Verify validation for missing Branch ID

**Steps:**
1. Clear Branch ID field
2. Enter Account ID
3. Click View button

**Expected Results:**
- ✅ Error message: "Branch ID is required"
- ✅ No API call is made
- ✅ Branch ID field is focused

---

### Test Case 7: View Account Details - Missing Account ID

**Objective:** Verify validation for missing Account ID

**Steps:**
1. Enter Branch ID
2. Clear Account ID field
3. Click View button

**Expected Results:**
- ✅ Error message: "Account ID is required"
- ✅ No API call is made
- ✅ Account ID field is focused

---

### Test Case 8: New Transaction - Initial State

**Objective:** Verify New button prepares form for new transaction

**Steps:**
1. After successful View, click New button
2. Observe form state

**Expected Results:**
- ✅ Mode changes to 'NEW'
- ✅ All transaction fields are cleared
- ✅ Default values set:
  - Transaction Type: LE
  - Account Type: G
  - Exchange Rate: 1.0000
  - Fixed Amount: 0.00
  - Local Amount: 0.00
  - Forex Gain/Loss: 0.00
- ✅ Transaction fields are enabled
- ✅ Add button is enabled
- ✅ Clear button is enabled
- ✅ Transfer Type field is focused

---

### Test Case 9: Add Transaction - Transfer Type

**Objective:** Verify adding a Transfer transaction

**Steps:**
1. Click New button
2. Fill form:
   - Transfer Type: Transfer
   - Transaction Type: Legal Expense
   - Account Type: GL
   - Contra Branch ID: 0101 (lookup)
   - Contra Account ID: 1001 (lookup)
   - Fixed Amount: 1000.00
   - Exchange Rate: 1.0000
   - Narration: "Legal fee payment"
3. Click Add button

**Expected Results:**
- ✅ Local Amount calculates automatically (1000.00)
- ✅ Transaction is added to grid
- ✅ Grid shows 1 row with correct data
- ✅ Unposted Amount shows 1000.00
- ✅ Transaction fields are cleared
- ✅ Mode changes back to 'VIEW'
- ✅ Success message: "Transaction added successfully"

---

### Test Case 10: Add Transaction - Cash Type

**Objective:** Verify adding a Cash transaction

**Steps:**
1. Click New button
2. Fill form:
   - Transfer Type: Cash
   - Transaction Type: Legal Expense
   - Account Type: GL
   - Till: TILL001
   - Fixed Amount: 500.00
   - Exchange Rate: 1.0000
   - Narration: "Cash payment for legal fees"
3. Click Add button

**Expected Results:**
- ✅ Till field is enabled when Cash is selected
- ✅ Contra Branch/Account fields may not be required
- ✅ Transaction is added to grid
- ✅ Grid shows transaction with Till info
- ✅ Unposted Amount updates correctly

---

### Test Case 11: Add Transaction - Validation Errors

**Objective:** Verify validations prevent invalid transactions

**Scenarios:**

**11a: Missing Transfer Type**
1. Click New
2. Leave Transfer Type empty
3. Click Add
- ✅ Error: "Transfer Type is required"

**11b: Missing Transaction Type**
1. Click New
2. Fill Transfer Type
3. Leave Transaction Type empty
4. Click Add
- ✅ Error: "Transaction Type is required"

**11c: Missing Account Type**
1. Click New
2. Fill Transfer Type, Transaction Type
3. Leave Account Type empty
4. Click Add
- ✅ Error: "Account Type is required"

**11d: Missing Contra Branch (Transfer)**
1. Click New
2. Fill Transfer Type: Transfer
3. Leave Contra Branch ID empty
4. Click Add
- ✅ Error: "Contra Branch ID is required for Transfer"

**11e: Missing Contra Account (Transfer)**
1. Click New
2. Fill Transfer Type: Transfer, Contra Branch ID
3. Leave Contra Account ID empty
4. Click Add
- ✅ Error: "Contra Account ID is required for Transfer"

**11f: Zero Amount**
1. Click New
2. Fill all required fields
3. Set Fixed Amount to 0.00
4. Click Add
- ✅ Error: "Fixed Amount must be greater than 0"

**11g: Missing Narration**
1. Click New
2. Fill all required fields
3. Leave Narration empty
4. Click Add
- ✅ Error: "Narration is required"

---

### Test Case 12: Grid Selection

**Objective:** Verify transaction row selection

**Steps:**
1. Add 2-3 transactions
2. Click on first transaction row
3. Observe selection
4. Click on second transaction row

**Expected Results:**
- ✅ Clicked row is highlighted (table-active class)
- ✅ Only one row is selected at a time
- ✅ state.selectedIndex updates correctly
- ✅ Alter and Remove buttons become enabled

---

### Test Case 13: Alter Transaction

**Objective:** Verify editing an existing transaction

**Steps:**
1. Add a transaction
2. Click on the transaction row to select it
3. Click Alter button
4. Modify Amount to 1500.00
5. Modify Narration to "Updated legal fee"
6. Click Update button

**Expected Results:**
- ✅ Mode changes to 'EDIT'
- ✅ Selected transaction data loads into form
- ✅ Transaction fields are enabled
- ✅ Update button is enabled
- ✅ After Update:
  - Transaction is updated in grid with new values
  - Local Amount recalculates if Exchange Rate changed
  - Unposted Amount updates
  - Form clears
  - Mode returns to 'VIEW'
- ✅ Success message: "Transaction updated successfully"

---

### Test Case 14: Remove Transaction

**Objective:** Verify deleting a transaction

**Steps:**
1. Add 2 transactions
2. Click on first transaction row to select it
3. Click Remove button
4. Confirm deletion in prompt

**Expected Results:**
- ✅ Confirmation prompt appears
- ✅ After confirmation:
  - Selected transaction is removed from grid
  - Grid shows only 1 remaining transaction
  - Unposted Amount updates correctly
  - Selection is cleared
  - Alter and Remove buttons are disabled
- ✅ Success message: "Transaction removed successfully"

---

### Test Case 15: Clear Transaction Form

**Objective:** Verify Clear button resets form

**Steps:**
1. Click New button
2. Fill some transaction fields
3. Click Clear button

**Expected Results:**
- ✅ All transaction fields are cleared/reset to defaults
- ✅ Mode returns to 'VIEW'
- ✅ Add and Clear buttons are disabled

---

### Test Case 16: Amount Calculations - Exchange Rate

**Objective:** Verify Local Amount calculates correctly

**Steps:**
1. Click New button
2. Fill:
   - Transfer Type: Transfer
   - Fixed Amount: 1000.00
   - Exchange Rate: 1.0000
3. Observe Local Amount
4. Change Exchange Rate to 1.2000
5. Observe Local Amount

**Expected Results:**
- ✅ With Exchange Rate 1.0000:
  - Local Amount = 1000.00
- ✅ With Exchange Rate 1.2000:
  - Local Amount = 1200.00
- ✅ Calculation updates automatically on field change

---

### Test Case 17: Unposted Amount Calculation

**Objective:** Verify Unposted Amount sums all transactions

**Steps:**
1. Add transaction: 1000.00
2. Observe Unposted Amount
3. Add transaction: 500.00
4. Observe Unposted Amount
5. Add transaction: 750.00
6. Observe Unposted Amount

**Expected Results:**
- ✅ After first transaction: 1000.00
- ✅ After second transaction: 1500.00
- ✅ After third transaction: 2250.00
- ✅ Calculation updates after each Add/Update/Remove

---

### Test Case 18: Contra Account Lookup - GL

**Objective:** Verify contra account lookup for GL accounts

**Steps:**
1. Click New button
2. Select Account Type: GL
3. Enter Contra Branch ID: 0101
4. Click lookup button for Contra Account ID
5. Observe search modal

**Expected Results:**
- ✅ Search modal opens
- ✅ TableID is 'GLID'
- ✅ Only GL accounts are shown
- ✅ Accounts are filtered by Contra Branch ID

**SQL Profiler:**
```sql
EXEC p_GetSearchResult 
  @TableID = 'GLID',
  @WhereStmt = 'IsActive=1 AND OurBranchID=''0101''',
  @SearchBy = 'AccountID',
  @SearchText = ''
```

---

### Test Case 19: Contra Account Lookup - CASA

**Objective:** Verify contra account lookup for CASA accounts

**Steps:**
1. Click New button
2. Select Account Type: CASA
3. Enter Contra Branch ID: 0101
4. Click lookup button for Contra Account ID
5. Observe search modal

**Expected Results:**
- ✅ Search modal opens
- ✅ TableID is 'CASAID'
- ✅ Only CASA accounts are shown
- ✅ Accounts are filtered by Contra Branch ID

**SQL Profiler:**
```sql
EXEC p_GetSearchResult 
  @TableID = 'CASAID',
  @WhereStmt = 'IsActive=1 AND OurBranchID=''0101''',
  @SearchBy = 'AccountID',
  @SearchText = ''
```

---

### Test Case 20: Proceed Validation - Success

**Objective:** Verify Proceed validates totals correctly

**Steps:**
1. View account with Total Legal Expense = 2500.00
2. Add transactions totaling exactly 2500.00
3. Click Proceed button

**Expected Results:**
- ✅ Info message: "Ready to save. Click Save to proceed."
- ✅ Save button is enabled
- ✅ No validation errors

---

### Test Case 21: Proceed Validation - Mismatch

**Objective:** Verify Proceed catches total mismatch

**Steps:**
1. View account with Total Legal Expense = 2500.00
2. Add transactions totaling 2000.00
3. Click Proceed button

**Expected Results:**
- ✅ Warning message: "Unposted amount (2000.00) does not match Total Legal Expense (2500.00)"
- ✅ Save button remains enabled (user can still force save if needed)

---

### Test Case 22: Save Transactions - Success

**Objective:** Verify Save button saves transactions successfully

**Steps:**
1. Add multiple transactions (totaling Total Legal Expense)
2. Click Proceed button
3. Click Save button
4. Confirm in prompt

**Expected Results:**
- ✅ Confirmation prompt: "Are you sure you want to save these legal expense transactions?"
- ✅ After confirmation:
  - Loading message displays
  - API call to saveLegalExpenseTransaction
  - Success message: "Legal expense transactions saved successfully"
  - Form resets after 1.5 seconds
  - All fields cleared
  - Transaction fields disabled
  - Grid cleared

**SQL Profiler:**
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
      <Narration>Legal fee payment</Narration>
      <TillID></TillID>
    </record>
    <!-- Additional records... -->
  </dt_LegalExpense>'
```

---

### Test Case 23: Save Transactions - No Transactions

**Objective:** Verify Save validation when no transactions exist

**Steps:**
1. Click View button (load account)
2. Do not add any transactions
3. Click Save button

**Expected Results:**
- ✅ Warning message: "No transactions to save"
- ✅ No API call is made

---

### Test Case 24: Cancel - With Unsaved Transactions

**Objective:** Verify Cancel button prompts confirmation

**Steps:**
1. Add 2 transactions (do not save)
2. Click Cancel button
3. Observe prompt
4. Confirm cancellation

**Expected Results:**
- ✅ Confirmation prompt: "Are you sure you want to cancel? All unsaved transactions will be lost."
- ✅ After confirmation:
  - Form is reset
  - All fields cleared
  - Transactions are lost
  - Grid cleared
  - Transaction fields disabled

---

### Test Case 25: Cancel - No Unsaved Transactions

**Objective:** Verify Cancel button without unsaved data

**Steps:**
1. Load screen
2. Click Cancel button (before adding any transactions)

**Expected Results:**
- ✅ No confirmation prompt
- ✅ Form resets immediately

---

### Test Case 26: Back - With Unsaved Transactions

**Objective:** Verify Back button prompts confirmation

**Steps:**
1. Add 2 transactions (do not save)
2. Click Back button
3. Observe prompt
4. Confirm

**Expected Results:**
- ✅ Confirmation prompt: "Are you sure you want to go back? All unsaved transactions will be lost."
- ✅ After confirmation:
  - postMessage sent to parent window
  - Subwindow closes

---

### Test Case 27: Back - No Unsaved Transactions

**Objective:** Verify Back button without unsaved data

**Steps:**
1. Load screen
2. Click Back button (before adding any transactions)

**Expected Results:**
- ✅ No confirmation prompt
- ✅ postMessage sent immediately
- ✅ Subwindow closes

---

### Test Case 28: Transfer Type Change Behavior

**Objective:** Verify field behavior when Transfer Type changes

**Steps:**
1. Click New button
2. Select Transfer Type: Cash
3. Observe Till field
4. Change Transfer Type to Transfer
5. Observe Till field and Contra fields

**Expected Results:**
- ✅ When Cash selected:
  - Till field is enabled
- ✅ When Transfer selected:
  - Till field is disabled and cleared
  - Contra Branch and Contra Account fields are required

---

### Test Case 29: Account Type Change Behavior

**Objective:** Verify Contra Account lookup changes based on Account Type

**Steps:**
1. Click New button
2. Select Account Type: GL
3. Note available contra accounts
4. Change Account Type to CASA
5. Note available contra accounts

**Expected Results:**
- ✅ When GL selected:
  - Contra Account lookup uses GLID table
- ✅ When CASA selected:
  - Contra Account lookup uses CASAID table
- ✅ Contra Account field is cleared when Account Type changes

---

### Test Case 30: Multiple Transaction Workflow

**Objective:** Verify complete workflow with multiple transactions

**Steps:**
1. View account (Total Legal Expense: 5000.00)
2. Add transaction 1: Transfer, GL, 2000.00
3. Add transaction 2: Cash, GL, 1500.00
4. Add transaction 3: Transfer, CASA, 1500.00
5. Verify Unposted Amount: 5000.00
6. Click Proceed
7. Click Save
8. Confirm

**Expected Results:**
- ✅ All 3 transactions added to grid successfully
- ✅ Unposted Amount = 5000.00
- ✅ Proceed validation passes
- ✅ Save succeeds
- ✅ All transactions saved to database
- ✅ Form resets

**SQL Profiler:**
```sql
-- Should see XML with 3 <record> entries
```

---

## Browser Compatibility Testing

Test on the following browsers:

- [ ] **Chrome (Latest):** Full functionality
- [ ] **Edge (Latest):** Full functionality
- [ ] **Firefox (Latest):** Full functionality
- [ ] **Safari (Latest):** Full functionality

**Check:**
- Screen layout
- Button functionality
- Lookups
- Grid scrolling
- Error messages
- Modals

---

## Performance Testing

### Test Case 31: Large Transaction Set

**Objective:** Verify performance with many transactions

**Steps:**
1. Add 50 transactions
2. Observe grid scrolling
3. Observe unposted amount calculation
4. Try to save

**Expected Results:**
- ✅ Grid scrolls smoothly
- ✅ Unposted amount calculates correctly
- ✅ No performance degradation
- ✅ Save completes within reasonable time

---

## Error Handling Testing

### Test Case 32: Network Error

**Objective:** Verify graceful handling of network errors

**Steps:**
1. Disable network (or use DevTools to simulate offline)
2. Click View button
3. Observe error handling

**Expected Results:**
- ✅ Error message displays
- ✅ No JavaScript errors in console
- ✅ Form remains usable

### Test Case 33: Database Error

**Objective:** Verify handling of database/API errors

**Steps:**
1. Modify database to cause error (e.g., missing procedure)
2. Click View button
3. Observe error handling

**Expected Results:**
- ✅ Error message displays
- ✅ No JavaScript errors in console
- ✅ Form remains usable

---

## Security Testing

### Test Case 34: SQL Injection Prevention

**Objective:** Verify SQL injection is prevented

**Steps:**
1. Enter malicious SQL in Account ID field:
   ```
   LN001'; DROP TABLE Loans; --
   ```
2. Click View button

**Expected Results:**
- ✅ Input is escaped/parameterized
- ✅ No SQL injection occurs
- ✅ Database remains intact

### Test Case 35: XSS Prevention

**Objective:** Verify XSS is prevented

**Steps:**
1. Enter malicious script in Narration field:
   ```html
   <script>alert('XSS')</script>
   ```
2. Add transaction
3. Observe grid

**Expected Results:**
- ✅ Script is escaped when displayed in grid
- ✅ No alert is triggered
- ✅ HTML entities are visible: `&lt;script&gt;...`

---

## Test Summary Template

```
Test Date: __________
Tester: __________
Environment: __________

Total Test Cases: 35
Passed: ____
Failed: ____
Blocked: ____
Not Tested: ____

Pass Rate: ____%

Critical Issues:
1. 
2. 
3. 

Non-Critical Issues:
1. 
2. 
3. 

Notes:


Approved for Deployment: [ ] Yes  [ ] No

Sign-off:
QA Lead: ______________ Date: __________
Dev Lead: ______________ Date: __________
```

---

## Issue Reporting Template

```
Issue ID: ______
Test Case: ______
Severity: [ ] Critical  [ ] High  [ ] Medium  [ ] Low

Description:


Steps to Reproduce:
1. 
2. 
3. 

Expected Result:


Actual Result:


Environment:
- Browser: __________
- OS: __________
- Date: __________

Screenshots/Logs:


Assigned To: __________
Status: [ ] Open  [ ] In Progress  [ ] Fixed  [ ] Closed
```

---

## Deployment Checklist

Before deploying to production:

- [ ] All test cases passed
- [ ] No critical or high severity issues
- [ ] SQL Profiler verification completed
- [ ] Performance testing completed
- [ ] Security testing completed
- [ ] Browser compatibility verified
- [ ] Documentation reviewed and approved
- [ ] Code review completed
- [ ] User acceptance testing completed
- [ ] Backup plan prepared
- [ ] Rollback procedure documented

---

**Module ID:** 3118  
**Version:** 1.0.0  
**Last Updated:** January 30, 2026
