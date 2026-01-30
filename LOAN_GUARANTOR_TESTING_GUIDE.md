# Loan Guarantor Testing Quick Start Guide

## Overview
This guide provides step-by-step instructions for testing the newly modernized Loan Guarantor screen.

---

## Pre-Test Checklist

Before starting tests, verify:
- [ ] Loan Maintenance module loads without errors
- [ ] Loan Guarantor subwindow can be opened
- [ ] Backend services are running (p_GetAccountGuarantors, p_AddEditAccountGuarantors)
- [ ] SearchModal is available
- [ ] Browser DevTools Console open for logging

---

## Test 1: Initial Page Load

**Objective**: Verify page loads with data and proper button states

**Steps**:
1. Navigate to Loan Maintenance > Data Entry > Loan Guarantor
2. Observe page initialization

**Expected Results**:
- [ ] Page loads without JavaScript errors
- [ ] Grid populated with guarantor records
- [ ] First row automatically highlighted (selected)
- [ ] Form fields populated from first row data
- [ ] BTS fields (AlreadyGuaranteedAmount, NetWorth, etc.) display correctly
- [ ] Button states:
  - Add: **Enabled**
  - Edit: **Enabled** (row selected)
  - Save: **Disabled**
  - Cancel: **Disabled**
  - Back: **Enabled**
- [ ] Console logs show:
  - `[LoanGuarantorService] fetchGuarantorDetails payload`
  - `[LoanGuarantorService] fetchGuarantors payload`
  - Response data with Details01 and Details02

**Pass/Fail**: ___

---

## Test 2: Grid Selection

**Objective**: Verify row selection and form population

**Steps**:
1. Click on different rows in the grid
2. Observe form field updates

**Expected Results** (per row selected):
- [ ] Row highlights with is-selected class (visual change)
- [ ] GuarantorID field updates to selected row value
- [ ] GuarantorType field updates to selected row value
- [ ] GuaranteeAmount field updates (formatted as currency)
- [ ] BTS fields update to selected row values
- [ ] AlreadyGuaranteedAmount persists correctly (from master data)
- [ ] Mode stays "view" (buttons unchanged)
- [ ] No console errors

**Pass/Fail**: ___

---

## Test 3: Lookup Button

**Objective**: Verify GuarantorID search modal opens

**Steps**:
1. Click lookup button next to GuarantorID field
2. Observe search modal opening

**Expected Results**:
- [ ] SearchModal opens without errors
- [ ] Modal shows guarantor list filtered by current branch
- [ ] Modal has search field to filter results
- [ ] Select a guarantor from list
- [ ] GuarantorID field populated with selection
- [ ] Modal closes automatically
- [ ] No console errors

**Pass/Fail**: ___

---

## Test 4: Add New Record

**Objective**: Verify Add workflow creates new record

**Steps**:
1. Click "Add" button
2. Observe form state change

**Expected Results (after Add click)**:
- [ ] Form clears all editable fields
- [ ] BTS fields empty (master data reset)
- [ ] GuarantorType input **enabled** (dropdown)
- [ ] GuarantorID input **enabled**
- [ ] GuaranteeAmount input **enabled**
- [ ] Remarks input **enabled**
- [ ] BTS fields **disabled** (read-only)
- [ ] Button states:
  - Add: **Disabled**
  - Edit: **Disabled**
  - Save: **Enabled** ← Can save new record
  - Cancel: **Enabled** ← Can cancel
  - Back: **Disabled**

**Fill Form**:
3. Select GuarantorType: "Individual Guarantor"
4. Enter GuarantorID: "G-TEST-001"
5. Enter GuaranteeAmount: "75000"
6. Enter Remarks: "Test guarantor record"

**Save Record**:
7. Click "Save" button
8. Observe database call

**Expected Results (after Save)**:
- [ ] Console logs show:
  - `[Loan Guarantor] Payloads data`
  - `[LoanGuarantorService] saveGuarantor payload`
  - `[LoanGuarantorService] saveGuarantor response`
- [ ] Page reloads automatically
- [ ] New row appears in grid
- [ ] New row is selected (highlighted)
- [ ] Form populated with new record data
- [ ] Mode reverts to "view"
- [ ] Button states reset to initial state
- [ ] No console errors

**Pass/Fail**: ___

---

## Test 5: Edit Existing Record

**Objective**: Verify Edit workflow updates record

**Steps**:
1. Click on any grid row to select it
2. Observe current values in form
3. Click "Edit" button

**Expected Results (after Edit click)**:
- [ ] Same input fields **enabled** as Add mode
- [ ] Current record data **still displayed** in form
- [ ] BTS fields **disabled** (read-only)
- [ ] Button states:
  - Save: **Enabled** ← Can save changes
  - Cancel: **Enabled** ← Can discard changes

**Modify Record**:
4. Change GuaranteeAmount from current value to "85000"
5. Change Remarks to "Updated for new loan"

**Save Changes**:
6. Click "Save" button

**Expected Results (after Save)**:
- [ ] Console logs show save request/response
- [ ] Page reloads automatically
- [ ] Grid shows updated values in selected row
- [ ] Form reflects updates
- [ ] CreatedBy/CreatedOn **unchanged** (preserved from original)
- [ ] Mode reverts to "view"
- [ ] Button states reset
- [ ] No console errors

**Pass/Fail**: ___

---

## Test 6: Cancel While Adding

**Objective**: Verify Cancel discards changes during Add

**Steps**:
1. Click "Add" button
2. Fill in form:
   - GuarantorType: "Corporate Guarantor"
   - GuarantorID: "G-TEMP-001"
   - GuaranteeAmount: "50000"
3. Click "Cancel" button

**Expected Results**:
- [ ] Form clears
- [ ] Mode reverts to "view"
- [ ] Button states reset to initial
- [ ] Record **NOT added** to database
- [ ] Grid unchanged (same rows as before)
- [ ] No console errors
- [ ] No API call to p_AddEditAccountGuarantors

**Pass/Fail**: ___

---

## Test 7: Cancel While Editing

**Objective**: Verify Cancel discards changes during Edit

**Steps**:
1. Select a grid row
2. Click "Edit" button
3. Change GuaranteeAmount to "999999"
4. Click "Cancel" button

**Expected Results**:
- [ ] Form **reverts** to original row data
- [ ] GuaranteeAmount shows **original value** (not 999999)
- [ ] Mode reverts to "view"
- [ ] Button states reset
- [ ] Record **NOT updated** in database
- [ ] No API call to p_AddEditAccountGuarantors
- [ ] No console errors

**Pass/Fail**: ___

---

## Test 8: Currency Formatting

**Objective**: Verify currency fields format correctly

**Steps**:
1. Click "Add" button
2. Enter GuaranteeAmount: "1000000"
3. Click outside field (blur event)

**Expected Results**:
- [ ] Field displays as: "1,000,000.00"
- [ ] Enter GuaranteeAmount: "50000.5"
- [ ] Field displays as: "50,000.50"
- [ ] On save: backend receives numeric value (1000000, not "1,000,000.00")

**Check BTS Currency Fields**:
4. Select a row with AlreadyGuaranteedAmount populated
5. Observe value formatting

**Expected Results**:
- [ ] AlreadyGuaranteedAmount displays as currency (1,000.00 format)
- [ ] MaxGuaranteeAmount displays as currency
- [ ] NetWorth displays as currency
- [ ] All formatted with 2 decimal places and thousand separators

**Pass/Fail**: ___

---

## Test 9: Required Field Validation

**Objective**: Verify mandatory field validation

**Steps**:
1. Click "Add" button
2. Leave GuarantorType empty
3. Click "Save" button

**Expected Results**:
- [ ] Alert popup: "Guarantor Type is required"
- [ ] Record **NOT saved**
- [ ] Form stays in edit mode
- [ ] User can correct and retry

**Repeat for GuarantorID**:
4. Select GuarantorType but leave GuarantorID empty
5. Click "Save"

**Expected Results**:
- [ ] Alert popup: "Guarantor ID is required"
- [ ] Record **NOT saved**

**Repeat for GuaranteeAmount**:
6. Fill GuarantorType and GuarantorID
7. Leave GuaranteeAmount empty (or "0")
8. Click "Save"

**Expected Results**:
- [ ] Alert popup: "Guarantee Amount must be greater than 0"
- [ ] Record **NOT saved**

**Pass/Fail**: ___

---

## Test 10: Max Guarantee Amount Validation

**Objective**: Verify constraint validation

**Steps**:
1. Identify a row with MaxGuaranteeAmount populated (e.g., 100,000)
2. Click "Edit" button
3. Change GuaranteeAmount to: "150000" (exceeds max)
4. Click "Save" button

**Expected Results**:
- [ ] Alert popup: "Guarantee Amount cannot exceed Max Guarantee Amount (100,000.00)"
- [ ] Record **NOT saved**
- [ ] User prompted to correct
- [ ] Change GuaranteeAmount to: "75000" (within max)
- [ ] Click "Save" → Should save successfully

**Pass/Fail**: ___

---

## Test 11: Back Button (Subwindow Close)

**Objective**: Verify Back button closes subwindow

**Steps**:
1. Click "Back" button
2. Observe subwindow behavior

**Expected Results**:
- [ ] Subwindow closes
- [ ] Parent Loan Maintenance page remains open
- [ ] postMessage sent: `{ type: "lm-subwindow-close" }`
- [ ] No console errors

**Alternative (from View mode)**:
3. Click "Cancel" button (when in view mode with no edits)

**Expected Results**:
- [ ] Same behavior as Back button
- [ ] Subwindow closes

**Pass/Fail**: ___

---

## Test 12: Field Persistence Across Selections

**Objective**: Verify BTS fields don't disappear

**Steps**:
1. Select Row 1 (observe AlreadyGuaranteedAmount = 50,000)
2. Select Row 2 (observe AlreadyGuaranteedAmount updates)
3. Select Row 3 (observe update)
4. Select Row 1 again

**Expected Results**:
- [ ] Row 1 AlreadyGuaranteedAmount = 50,000 (original value preserved)
- [ ] No fields disappear
- [ ] BTS values always match selected row
- [ ] masterGuarantorData properly overlaid each time

**Pass/Fail**: ___

---

## Test 13: Edit with CreatedBy Preservation

**Objective**: Verify audit trail integrity

**Steps**:
1. Select a row with CreatedBy = "admin"
2. Click "Edit"
3. Change GuaranteeAmount
4. Click "Save"
5. Page reloads, select same row again

**Expected Results**:
- [ ] CreatedBy field still shows "admin" (not changed)
- [ ] CreatedOn date unchanged
- [ ] ModifiedBy updated to current operator (if applicable)
- [ ] ModifiedOn updated to current timestamp (if applicable)
- [ ] Audit trail maintains integrity

**Pass/Fail**: ___

---

## Test 14: Console Logging

**Objective**: Verify logging for debugging

**Steps**:
1. Open DevTools Console (F12)
2. Clear logs (Ctrl+L)
3. Reload page
4. Perform Add action
5. Perform Save action

**Expected Console Logs**:
```
[LoanGuarantorService] fetchGuarantorDetails payload {...}
[LoanGuarantorService] fetchGuarantorDetails response {...}
[LoanGuarantorService] fetchGuarantors payload {...}
[LoanGuarantorService] fetchGuarantors response {...}
[Loan Guarantor] Save {...}
[LoanGuarantorService] saveGuarantor payload {...}
[LoanGuarantorService] saveGuarantor response {...}
[Loan Guarantor] Save successful
```

**Expected Results**:
- [ ] All logs present and readable
- [ ] No "undefined" values in logs
- [ ] No 404 errors for missing files
- [ ] No CORS errors
- [ ] HTTP status 200 for successful calls

**Pass/Fail**: ___

---

## Test 15: Error Handling

**Objective**: Verify graceful error handling

**Steps** (simulate backend error):
1. Modify network to return error response
2. Click "Add" and try to save

**Expected Results**:
- [ ] Error logged to console
- [ ] Alert shown to user with error message
- [ ] Form remains in edit mode (not closed)
- [ ] User can retry or cancel
- [ ] Page doesn't crash

**Pass/Fail**: ___

---

## Test Summary

| Test # | Test Name | Status | Notes |
|--------|-----------|--------|-------|
| 1 | Initial Page Load | ___ | |
| 2 | Grid Selection | ___ | |
| 3 | Lookup Button | ___ | |
| 4 | Add New Record | ___ | |
| 5 | Edit Existing Record | ___ | |
| 6 | Cancel While Adding | ___ | |
| 7 | Cancel While Editing | ___ | |
| 8 | Currency Formatting | ___ | |
| 9 | Required Field Validation | ___ | |
| 10 | Max Guarantee Validation | ___ | |
| 11 | Back Button (Close) | ___ | |
| 12 | Field Persistence | ___ | |
| 13 | CreatedBy Preservation | ___ | |
| 14 | Console Logging | ___ | |
| 15 | Error Handling | ___ | |

**Overall Result**: ___

---

## Sign-Off

**Tested By**: ___________________

**Date**: ___________________

**Status**: 
- [ ] All tests passed - Ready for production
- [ ] Some tests failed - Issues documented below
- [ ] Major issues - Blocked from production

**Issues Found**:
```
1. 
2. 
3. 
```

---

## Quick Reference: Command Sequences

### Quick Add Test
```
1. Click Add
2. Type GuarantorType = "Individual Guarantor"
3. Type GuarantorID = "G001"
4. Type GuaranteeAmount = "25000"
5. Click Save
→ Should succeed
```

### Quick Edit Test
```
1. Click row
2. Click Edit
3. Change GuaranteeAmount to "30000"
4. Click Save
→ Should succeed
```

### Quick Cancel Test
```
1. Click Add
2. Type values
3. Click Cancel
→ Form clears, back to view
```

### Quick Validation Test
```
1. Click Add
2. Click Save (empty)
→ Alert: "Guarantor Type is required"
```

---

## Troubleshooting

**Grid shows "No records to display"**
- Check browser console for p_GetAccountGuarantors errors
- Verify backend procedure returns Details02 data
- Check parent context (AccountID, OurBranchID) passed correctly

**BTS fields show empty**
- Check browser console for fetchGuarantorDetails errors
- Verify backend returns Details01 data
- Check masterGuarantorData assignment in loadData()

**Lookup button doesn't work**
- Check SearchModal script loaded
- Verify data-lookup="guarantor" attribute present
- Check service displaySearchModal() method

**Save fails silently**
- Check console for validation errors
- Check p_AddEditAccountGuarantors endpoint exists
- Check payload structure matches backend expectations

**Currency shows wrong format**
- Check formatCurrency() function working
- Verify parseFloat() parsing values correctly
- Check field blur events triggering

---

**End of Testing Guide**
