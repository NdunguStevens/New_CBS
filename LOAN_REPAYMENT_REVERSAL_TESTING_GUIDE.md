# Loan Repayment Reversal - Testing Guide

## 🧪 Complete Testing Checklist

---

## 1️⃣ Pre-Testing Setup

### **Database Verification:**
```sql
-- Check procedures exist
SELECT * FROM sys.procedures 
WHERE name IN ('p_GetRepayReversalDetail', 'p_AddLoanRepayReversalTrx', 'p_GetSearchResult')

-- Check permissions
GRANT EXECUTE ON p_GetRepayReversalDetail TO [WebUserRole]
GRANT EXECUTE ON p_AddLoanRepayReversalTrx TO [WebUserRole]
GRANT EXECUTE ON p_GetSearchResult TO [WebUserRole]

-- Test GET procedure manually
EXEC p_GetRepayReversalDetail
  @OurBranchID = '1201',
  @AccountID = 'YOUR_TEST_ACCOUNT',
  @FromDate = '2025-01-01',
  @ToDate = '2025-01-30',
  @OperatorID = 'test_user'
```

### **File Verification:**
- [ ] Service file exists: `services/loans/loanRepaymentReversalService.js`
- [ ] HTML file exists: `modules/loans/loan-maintenance/dataentry/loan-repayment-reversal.html`
- [ ] JS file exists: `pages/loans/loan-maintenance/dataentry/loan-repayment-reversal.js`
- [ ] All files have correct paths in HTML script tags

---

## 2️⃣ Initial Load Testing

### **Test Case 1: Screen Opens Successfully**
**Steps:**
1. Navigate to: `/modules/loans/loan-maintenance/dataentry/loan-repayment-reversal.html`
2. Observe page load

**Expected Results:**
- [ ] Page loads without JavaScript errors
- [ ] All fields visible and enabled
- [ ] Branch ID pre-populated from session
- [ ] System Date shows current date
- [ ] Day Status shows "Open"
- [ ] Only View and Back buttons enabled
- [ ] Reverse and Cancel buttons disabled
- [ ] Grid shows "No records to display"

**Browser Console Check:**
```javascript
// Should see:
[LoanRepaymentReversal] Initializing...
[LoanRepaymentReversalService] Initializing service...
[LoanRepaymentReversal] Initialization complete
```

---

## 3️⃣ Lookup Functionality Testing

### **Test Case 2: Branch Lookup**
**Steps:**
1. Click search button next to Branch ID
2. Search modal should open
3. Select a branch

**Expected Results:**
- [ ] Modal opens with branch list
- [ ] Search works (if applicable)
- [ ] Selecting branch populates Branch ID and Branch Name
- [ ] Client ID and Account ID clear when branch changes

### **Test Case 3: Client Lookup**
**Steps:**
1. Enter/select Branch ID
2. Click search button next to Client ID
3. Select a client

**Expected Results:**
- [ ] Modal opens with client list filtered by branch
- [ ] Selecting client populates Client ID
- [ ] Account ID clears when client changes

### **Test Case 4: Account Lookup**
**Steps:**
1. Enter/select Branch ID and Client ID
2. Click search button next to Account ID
3. Select an account

**Expected Results:**
- [ ] Modal opens with account list filtered by branch and client
- [ ] Selecting account populates Account ID and Account Name
- [ ] Only active loan accounts shown (status 'A' or 'N')

---

## 4️⃣ Validation Testing

### **Test Case 5: Required Field Validations**
**Scenario A: Empty Account ID**
- [ ] Click View without entering Account ID
- [ ] Error message: "Account ID is required"
- [ ] Focus moves to Account ID field

**Scenario B: Empty From Date**
- [ ] Enter Account ID
- [ ] Leave From Date empty
- [ ] Click View
- [ ] Error message: "From Date is required"
- [ ] Focus moves to From Date field

**Scenario C: Empty To Date**
- [ ] Enter Account ID and From Date
- [ ] Leave To Date empty
- [ ] Click View
- [ ] Error message: "To Date is required"
- [ ] Focus moves to To Date field

**Scenario D: Invalid Date Range**
- [ ] Enter Account ID
- [ ] Set From Date = 2025-01-30
- [ ] Set To Date = 2025-01-01 (earlier than From Date)
- [ ] Click View
- [ ] Error message: "From Date cannot be after To Date"
- [ ] Focus moves to From Date field

---

## 5️⃣ View Functionality Testing

### **Test Case 6: Successful Data Load**
**Steps:**
1. Enter valid Account ID (with repayment transactions)
2. Enter valid From Date and To Date
3. Click View

**Expected Results:**
- [ ] View button disabled during loading
- [ ] Message: "Loading data..."
- [ ] Grid populates with transactions
- [ ] Each row shows:
  - [ ] Checkbox
  - [ ] Transaction Amount (formatted with 2 decimals)
  - [ ] Value Date (DD/MM/YYYY format)
  - [ ] Trx Date (DD/MM/YYYY format)
  - [ ] Description
  - [ ] TrxBatchID
- [ ] Behind The Scene fields populated:
  - [ ] Currency ID
  - [ ] Product ID
  - [ ] System Date (readonly)
  - [ ] Day Status (readonly)
- [ ] All input fields disabled
- [ ] View button disabled
- [ ] Reverse button enabled
- [ ] Cancel button enabled
- [ ] Message: "Data loaded successfully"

**SQL Profiler Check:**
```sql
-- Should see this call:
EXEC p_GetRepayReversalDetail
  @OurBranchID = '...',
  @AccountID = '...',
  @FromDate = '...',
  @ToDate = '...',
  @OperatorID = '...'
```

### **Test Case 7: No Transactions Found**
**Steps:**
1. Enter valid Account ID
2. Enter date range with NO transactions
3. Click View

**Expected Results:**
- [ ] Message: "No transactions found for the selected criteria"
- [ ] Grid remains empty
- [ ] View button re-enabled
- [ ] Reverse button remains disabled
- [ ] Fields remain enabled

### **Test Case 8: Branch Closed**
**Steps:**
1. Test with account in a closed branch
2. Click View

**Expected Results:**
- [ ] Data loads successfully
- [ ] Grid populated
- [ ] Message: "Branch is closed. Reversal is not allowed."
- [ ] Reverse button disabled
- [ ] Cancel button enabled

---

## 6️⃣ Grid Interaction Testing

### **Test Case 9: Individual Row Selection**
**Steps:**
1. Load transactions (via View)
2. Click checkbox on first row
3. Click checkbox on second row
4. Uncheck first row

**Expected Results:**
- [ ] Checking row checkbox adds to selection
- [ ] Unchecking row checkbox removes from selection
- [ ] Selected count updates in state
- [ ] Select All checkbox updates if all/none selected

### **Test Case 10: Select All Functionality**
**Steps:**
1. Load transactions
2. Click "Select All" checkbox
3. Verify all rows checked
4. Uncheck "Select All"
5. Verify all rows unchecked

**Expected Results:**
- [ ] Checking Select All checks all row checkboxes
- [ ] Unchecking Select All unchecks all row checkboxes
- [ ] Individual row state tracked correctly

### **Test Case 11: Grid Scrolling**
**Steps:**
1. Load account with many transactions (>10)
2. Observe grid

**Expected Results:**
- [ ] Grid scrolls vertically if content exceeds 350px
- [ ] Table header remains visible (sticky)
- [ ] All rows accessible via scroll

---

## 7️⃣ Reverse Functionality Testing

### **Test Case 12: No Selection Validation**
**Steps:**
1. Load transactions
2. Do NOT check any checkboxes
3. Click Reverse

**Expected Results:**
- [ ] Message: "Please select at least one transaction to reverse"
- [ ] No confirmation dialog shown
- [ ] No API call made
- [ ] Reverse button remains enabled

### **Test Case 13: Successful Reversal**
**Steps:**
1. Load transactions
2. Select one or more transactions
3. Click Reverse
4. Click OK on confirmation dialog

**Expected Results:**
- [ ] Confirmation dialog: "Are you sure you want to reverse X transaction(s)?"
- [ ] Reverse button disabled during processing
- [ ] Message: "Reversing transactions..."
- [ ] API call to p_AddLoanRepayReversalTrx
- [ ] Success message: "Transactions reversed successfully"
- [ ] Form cleared
- [ ] Grid shows "No records to display"
- [ ] All fields re-enabled
- [ ] Button states reset (View enabled, Reverse disabled)
- [ ] Focus moves to Account ID field

**SQL Profiler Check:**
```sql
-- Should see this call:
EXEC p_AddLoanRepayReversalTrx
  @OurBranchID = '...',
  @LoanAccountID = '...',
  @LoanSeries = ...,
  @CreatedBy = '...',
  @DetailRecords = '<dt_LoanRepayReversal><record>...</record></dt_LoanRepayReversal>'
```

**XML Format Verification:**
```xml
<dt_LoanRepayReversal>
  <record>
    <TrxBatchID>BATCH001</TrxBatchID>
    <ValueDate>2025-01-15</ValueDate>
    <TrxDate>2025-01-15</TrxDate>
    <TransactionAmount>5000.00</TransactionAmount>
    <Description>Loan Repayment</Description>
  </record>
  <!-- Additional records if multiple selected -->
</dt_LoanRepayReversal>
```

### **Test Case 14: Reversal Cancelled**
**Steps:**
1. Load transactions
2. Select transactions
3. Click Reverse
4. Click Cancel on confirmation dialog

**Expected Results:**
- [ ] Confirmation dialog shown
- [ ] Clicking Cancel closes dialog
- [ ] No API call made
- [ ] Form state unchanged
- [ ] Selected transactions remain selected
- [ ] Reverse button remains enabled

---

## 8️⃣ Cancel Functionality Testing

### **Test Case 15: Cancel After View**
**Steps:**
1. Load transactions via View
2. Click Cancel button

**Expected Results:**
- [ ] Grid cleared
- [ ] "No records to display" shown
- [ ] Behind The Scene fields cleared
- [ ] All input fields re-enabled
- [ ] Button states reset
- [ ] Focus moves to Account ID
- [ ] Message cleared

---

## 9️⃣ Error Handling Testing

### **Test Case 16: API Failure - GET**
**Setup:**
- Temporarily make p_GetRepayReversalDetail fail (wrong account ID or SQL error)

**Steps:**
1. Enter invalid account data
2. Click View

**Expected Results:**
- [ ] Error message displayed
- [ ] View button re-enabled
- [ ] Grid remains empty
- [ ] No unhandled JavaScript errors in console

### **Test Case 17: API Failure - REVERSE**
**Setup:**
- Load valid data
- Make p_AddLoanRepayReversalTrx fail (SQL constraint, permission issue)

**Steps:**
1. Select transactions
2. Click Reverse
3. Confirm dialog

**Expected Results:**
- [ ] Error message displayed
- [ ] Reverse button re-enabled
- [ ] Form state preserved
- [ ] No unhandled JavaScript errors

### **Test Case 18: Network Error**
**Setup:**
- Disconnect network or stop API server

**Steps:**
1. Try to View or Reverse

**Expected Results:**
- [ ] Error message: "An error occurred..."
- [ ] Button states handled gracefully
- [ ] No application crash
- [ ] Console shows network error details

---

## 🔟 Browser Compatibility Testing

### **Test on Multiple Browsers:**
- [ ] Chrome (latest)
- [ ] Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (if applicable)

**Verify:**
- [ ] Layout renders correctly
- [ ] All functionality works
- [ ] Date inputs work
- [ ] Checkboxes work
- [ ] Buttons work
- [ ] Grid scrolling works

---

## 1️⃣1️⃣ Performance Testing

### **Test Case 19: Large Dataset**
**Steps:**
1. Load account with 100+ transactions
2. Observe performance

**Expected Results:**
- [ ] Data loads within acceptable time (<3 seconds)
- [ ] Grid renders without lag
- [ ] Scrolling is smooth
- [ ] Selection works efficiently
- [ ] No memory leaks (check browser Task Manager)

### **Test Case 20: Multiple Operations**
**Steps:**
1. Perform View → Reverse → View → Cancel cycle 10 times

**Expected Results:**
- [ ] No performance degradation
- [ ] Memory usage stable
- [ ] Event listeners cleaned up properly
- [ ] No duplicate bindings

---

## 1️⃣2️⃣ Integration Testing

### **Test Case 21: From Loan Maintenance**
**Steps:**
1. Open Loan Maintenance screen
2. Navigate to Data Entry > Loan Repayment Reversal
3. Perform operations
4. Close sub-window

**Expected Results:**
- [ ] Opens as sub-window/iframe
- [ ] Operates independently
- [ ] Closes properly with Back button
- [ ] Parent window unaffected

### **Test Case 22: Session Integration**
**Steps:**
1. Login with different operators
2. Check Branch ID and System Date

**Expected Results:**
- [ ] Branch ID matches user's branch
- [ ] Operator ID used in API calls
- [ ] System Date matches server date

---

## 1️⃣3️⃣ Security Testing

### **Test Case 23: SQL Injection**
**Steps:**
1. Try entering SQL injection patterns in fields:
   - `'; DROP TABLE--`
   - `1' OR '1'='1`

**Expected Results:**
- [ ] All inputs properly escaped
- [ ] No SQL errors
- [ ] XML properly escaped
- [ ] No security vulnerabilities

### **Test Case 24: XSS Prevention**
**Steps:**
1. Try entering XSS patterns in Description field (if editable in source data):
   - `<script>alert('XSS')</script>`
   - `<img src=x onerror=alert('XSS')>`

**Expected Results:**
- [ ] HTML entities properly escaped
- [ ] No script execution
- [ ] Data displays safely

---

## 📊 Test Summary Template

```
=== LOAN REPAYMENT REVERSAL TEST RESULTS ===

Date: _____________
Tester: _____________
Environment: _____________

Initial Load:            [ PASS / FAIL ]
Lookup Functionality:    [ PASS / FAIL ]
Validations:             [ PASS / FAIL ]
View Functionality:      [ PASS / FAIL ]
Grid Interactions:       [ PASS / FAIL ]
Reverse Functionality:   [ PASS / FAIL ]
Cancel Functionality:    [ PASS / FAIL ]
Error Handling:          [ PASS / FAIL ]
Browser Compatibility:   [ PASS / FAIL ]
Performance:             [ PASS / FAIL ]
Integration:             [ PASS / FAIL ]
Security:                [ PASS / FAIL ]

Overall Status: [ PASS / FAIL ]

Issues Found:
1. _______________
2. _______________
3. _______________

Notes:
______________________
______________________
```

---

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] All test cases passed
- [ ] Database procedures tested
- [ ] Permissions granted
- [ ] SQL Profiler verified calls
- [ ] Browser compatibility confirmed
- [ ] Performance acceptable
- [ ] Security verified
- [ ] Documentation reviewed
- [ ] Stakeholder approval obtained
- [ ] Rollback plan prepared

---

## 📞 Issue Reporting Template

```
**Issue Title:** [Brief description]

**Severity:** [ Critical / High / Medium / Low ]

**Test Case:** [Test case number/name]

**Steps to Reproduce:**
1. 
2. 
3. 

**Expected Result:**

**Actual Result:**

**Screenshots/Logs:**

**Environment:**
- Browser: 
- OS: 
- Database: 

**Additional Notes:**
```

---

**Testing Status:** In Progress  
**Last Updated:** January 30, 2026

---

**Quick Links:**
- [Implementation Complete](LOAN_REPAYMENT_REVERSAL_IMPLEMENTATION_COMPLETE.md)
- [Quick Reference](LOAN_REPAYMENT_REVERSAL_QUICK_REFERENCE.md)
