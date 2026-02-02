# Repayment Accounts - Testing Guide

**Module ID:** 3119  
**Location:** Loans > Loan Maintenance > Data Entry > Repayment Accounts  
**Date:** January 30, 2026

---

## Pre-Testing Setup

### Database Verification

Ensure the following stored procedures exist and are accessible:

1. **p_GetRepaymentAccountDetail**
   - Parameters: @OurBranchID, @AccountID, @LoanSeries, @ApplicationID, @OperatorID
   - Returns: Repayment account records with details

2. **p_AddRepaymentAccountTrx**
   - Parameters: @OurBranchID, @AccountID, @LoanSeries, @ApplicationID, @CreatedBy, @DetailRecords (XML), @Remarks, @UpdateCount, @IsSupervised
   - Returns: Success/Error response

3. **p_GetUserRights**
   - Parameters: @Mode, @OurBranchID, @AccountID, @LoanSeries, @ApplicationID, @BankID, @UpdateCount
   - Returns: IsSupervised flag

### Test Data Requirements

- **Valid Branch ID:** Existing branch in DIM_BRANCH table
- **Valid Loan Account ID:** Existing loan account with active/normal status
- **Valid Loan Series:** Associated with the loan account
- **Valid Application ID:** Associated with the loan account
- **Operator ID:** Current logged-in operator with appropriate permissions
- **Multiple Repayment Accounts:** At least 3-5 linked accounts for comprehensive testing

---

## Test Cases

### Test Case 1: Initial Load

**Objective:** Verify screen loads correctly with data

**Steps:**
1. Open Loan Maintenance screen
2. Select a loan account with repayment accounts
3. Navigate to Data Entry > Repayment Accounts

**Expected Results:**
- Screen loads without errors
- Grid displays repayment account records
- Columns: Is Repayment Account, Repayment Account ID, Account Name, Is Main Repayment Account, Recovery Order
- Edit button is enabled
- Save/Cancel buttons are disabled
- Back button is enabled
- All editor fields are disabled

**SQL Profiler Check:**
```sql
EXEC p_GetRepaymentAccountDetail
  @OurBranchID = ?,
  @AccountID = ?,
  @LoanSeries = ?,
  @ApplicationID = ?,
  @OperatorID = ?
```

---

### Test Case 2: No Records Scenario

**Objective:** Verify behavior when no repayment accounts exist

**Steps:**
1. Open Loan Maintenance screen
2. Select a loan account with NO repayment accounts
3. Navigate to Data Entry > Repayment Accounts

**Expected Results:**
- Screen loads without errors
- Grid shows empty state: "No records to display."
- Edit button is disabled
- Back button is enabled
- Error message: "No records to display." (info)

---

### Test Case 3: Edit Mode Activation

**Objective:** Verify Edit button functionality

**Steps:**
1. Load screen with repayment account records
2. Click Edit button

**Expected Results:**
- Edit mode activated
- Edit button disabled
- Save button enabled
- Cancel button enabled
- Back button disabled
- Grid re-rendered (data reloaded from local copy)
- Editor fields remain disabled (until Alter is clicked)

**SQL Profiler Check:**
```sql
EXEC p_GetUserRights
  @Mode = 'EDIT',
  @OurBranchID = ?,
  @AccountID = ?,
  @LoanSeries = ?,
  @ApplicationID = ?,
  @BankID = ?,
  @UpdateCount = ?
```

---

### Test Case 4: Row Selection

**Objective:** Verify row selection behavior

**Steps:**
1. Enter edit mode
2. Click on any row in the grid

**Expected Results:**
- Selected row highlighted with `table-active` class
- Editor fields populated with row data:
  - Is Repayment Account checkbox reflects row value
  - Is Main Repayment Account checkbox reflects row value
  - Recovery Order field shows row value
- Behind The Scene fields populated:
  - Modified By
  - Modified On
  - Supervised By
  - Supervised On
- Alter button enabled
- Update/Clear buttons remain disabled

---

### Test Case 5: Alter Button Functionality

**Objective:** Verify Alter button enables editing

**Steps:**
1. Enter edit mode
2. Select a row
3. Click Alter button

**Expected Results:**
- Alter button disabled
- Update button enabled
- Clear button enabled
- Is Repayment Account checkbox enabled
- If Is Repayment Account is checked:
  - Is Main Repayment Account checkbox enabled
  - Recovery Order field enabled (unless Is Main is checked)
- If Is Repayment Account is unchecked:
  - Is Main Repayment Account checkbox remains disabled
  - Recovery Order field remains disabled

---

### Test Case 6: Is Repayment Account Toggle

**Objective:** Verify checkbox behavior

**Steps:**
1. Enter edit mode
2. Select a row with Is Repayment Account = unchecked
3. Click Alter
4. Check Is Repayment Account checkbox

**Expected Results:**
- Is Main Repayment Account checkbox enabled
- Recovery Order field enabled

**Steps (continued):**
5. Uncheck Is Repayment Account checkbox

**Expected Results:**
- Is Main Repayment Account checkbox disabled and unchecked
- Recovery Order field disabled and cleared

---

### Test Case 7: Is Main Repayment Account Auto-Set

**Objective:** Verify auto-set of Recovery Order to 1

**Steps:**
1. Enter edit mode
2. Select a row
3. Click Alter
4. Check Is Repayment Account
5. Check Is Main Repayment Account

**Expected Results:**
- Recovery Order field auto-set to "1"
- Recovery Order field disabled

**Steps (continued):**
6. Uncheck Is Main Repayment Account

**Expected Results:**
- Recovery Order field enabled (can be changed)

---

### Test Case 8: Update Row - Valid Data

**Objective:** Verify Update button saves changes to row

**Steps:**
1. Enter edit mode
2. Select a row
3. Click Alter
4. Modify values:
   - Check Is Repayment Account
   - Check Is Main Repayment Account (Recovery Order auto-set to 1)
5. Click Update

**Expected Results:**
- Row updated in grid
- Grid re-rendered with new values
- Editor fields cleared and disabled
- Update/Clear buttons disabled
- Save button remains enabled (changes pending)
- ButtonMark set to 'A' in record

---

### Test Case 9: Update Row - Validation Errors

**Objective:** Verify validation during Update

**Test 9a: Recovery Order Required**

**Steps:**
1. Enter edit mode, select row, click Alter
2. Check Is Repayment Account
3. Leave Recovery Order empty
4. Click Update

**Expected Results:**
- Error: "Recovery Order is required when Is Repayment Account is checked."
- Row not updated

**Test 9b: Only One Main Account**

**Steps:**
1. Assume Row 1 has Is Main = true
2. Enter edit mode, select Row 2, click Alter
3. Check Is Repayment Account
4. Check Is Main Repayment Account
5. Click Update

**Expected Results:**
- Error: "Only one main repayment account can be selected."
- Row not updated

**Test 9c: Unique Recovery Order**

**Steps:**
1. Assume Row 1 has Recovery Order = 2
2. Enter edit mode, select Row 2, click Alter
3. Check Is Repayment Account
4. Set Recovery Order = 2
5. Click Update

**Expected Results:**
- Error: "Recovery Order must be unique."
- Row not updated

---

### Test Case 10: Clear Button

**Objective:** Verify Clear button clears editor

**Steps:**
1. Enter edit mode
2. Select a row
3. Click Alter
4. Modify some values
5. Click Clear
6. Confirm clear in dialog

**Expected Results:**
- Editor fields cleared and disabled
- Update/Clear buttons disabled
- Selected row de-selected (selectedIndex = -1)
- Grid re-rendered without selection

---

### Test Case 11: Multiple Row Updates

**Objective:** Verify multiple rows can be updated before save

**Steps:**
1. Enter edit mode
2. Select Row 1, Alter, set Is Repayment Account = true, Recovery Order = 1, Is Main = true, Update
3. Select Row 2, Alter, set Is Repayment Account = true, Recovery Order = 2, Update
4. Select Row 3, Alter, set Is Repayment Account = true, Recovery Order = 3, Update

**Expected Results:**
- All three rows updated in grid
- All three rows have ButtonMark = 'A'
- Save button remains enabled

---

### Test Case 12: Save - Validation Errors

**Objective:** Verify save validations

**Test 12a: No Changes**

**Steps:**
1. Enter edit mode
2. Do not make any changes
3. Click Save

**Expected Results:**
- Error: "No changes to save."
- Save not executed

**Test 12b: No Repayment Account (if required)**

**Steps:**
1. Assume RepaymentAccountRequired = true
2. Enter edit mode
3. Update all rows to set Is Repayment Account = false
4. Click Save

**Expected Results:**
- Error: "At least one repayment account must be selected."
- Save not executed

**Test 12c: No Main Account (if any selected)**

**Steps:**
1. Enter edit mode
2. Update Row 1: Is Repayment Account = true, Recovery Order = 1, Is Main = false
3. Update Row 2: Is Repayment Account = true, Recovery Order = 2, Is Main = false
4. Click Save

**Expected Results:**
- Error: "Exactly one main repayment account must be selected."
- Save not executed

---

### Test Case 13: Save - Success (Non-Supervised)

**Objective:** Verify successful save

**Steps:**
1. Enter edit mode
2. Update Row 1: Is Repayment Account = true, Recovery Order = 1, Is Main = true
3. Update Row 2: Is Repayment Account = true, Recovery Order = 2, Is Main = false
4. Click Save
5. Confirm save in dialog

**Expected Results:**
- Success message: "Repayment accounts saved successfully."
- Screen reloads data (API call to getRepaymentAccountDetails)
- Edit mode exited (mode = VIEW)
- Edit button enabled
- Save/Cancel buttons disabled
- Back button enabled
- Grid shows updated data
- Behind The Scene fields cleared

**SQL Profiler Check:**
```sql
EXEC p_AddRepaymentAccountTrx
  @OurBranchID = ?,
  @AccountID = ?,
  @LoanSeries = ?,
  @ApplicationID = ?,
  @CreatedBy = ?,
  @DetailRecords = '<dt_RepaymentAccount>
    <record>
      <RepaymentAccountID>...</RepaymentAccountID>
      ...
    </record>
  </dt_RepaymentAccount>',
  @Remarks = '',
  @UpdateCount = 0,
  @IsSupervised = 0
```

---

### Test Case 14: Save - Success (Supervised)

**Objective:** Verify supervised save

**Steps:**
1. Configure operator to require supervision
2. Enter edit mode
3. Update rows
4. Click Save
5. Confirm save
6. Enter remarks in prompt

**Expected Results:**
- Success message: "Repayment accounts saved successfully and sent for supervision."
- Edit mode exited
- Edit button disabled
- Save/Cancel buttons disabled
- Back button enabled
- Grid shows updated data (but not yet supervised)

---

### Test Case 15: Cancel - With Unsaved Changes

**Objective:** Verify Cancel restores original data

**Steps:**
1. Enter edit mode
2. Update Row 1: Is Repayment Account = true, Recovery Order = 1
3. Click Cancel
4. Confirm cancel in dialog

**Expected Results:**
- Edit mode exited
- Data restored from local copy (changes discarded)
- Grid re-rendered with original data
- Edit button enabled
- Save/Cancel buttons disabled
- Back button enabled
- Error message hidden

**SQL Profiler Check:**
```sql
EXEC p_GetUserRights
  @Mode = 'NONE',
  ...
```

---

### Test Case 16: Cancel - No Unsaved Changes

**Objective:** Verify Cancel with no changes

**Steps:**
1. Enter edit mode
2. Do not make any changes
3. Click Cancel
4. Confirm cancel

**Expected Results:**
- Edit mode exited normally
- All buttons return to initial state

---

### Test Case 17: Back - With Unsaved Changes

**Objective:** Verify Back with unsaved changes prompts confirmation

**Steps:**
1. Enter edit mode
2. Update a row
3. Click Back
4. Cancel in confirmation dialog

**Expected Results:**
- Confirmation dialog: "You have unsaved changes. Are you sure you want to go back?"
- Screen remains open if cancelled

**Steps (continued):**
5. Click Back again
6. Confirm in dialog

**Expected Results:**
- Edit lock released (API call to getUserRights('NONE'))
- Subwindow closes

---

### Test Case 18: Back - No Unsaved Changes

**Objective:** Verify Back in view mode

**Steps:**
1. Do not enter edit mode
2. Click Back

**Expected Results:**
- Subwindow closes immediately (no confirmation)

---

### Test Case 19: Edit Lock - Another Operator

**Objective:** Verify behavior when record is locked by another operator

**Setup:**
- Have another operator open the same loan account in edit mode (EventID = 3)

**Steps:**
1. Open screen for the same loan account

**Expected Results:**
- Warning message: "Record is being edited by another operator."
- Edit button disabled
- Back button enabled

---

### Test Case 20: Disbursed Status Block

**Objective:** Verify editing blocked for disbursed records

**Setup:**
- Have a loan account with WFAppStatusID = 'DIS' and WFAdvStageID = '60DISB'

**Steps:**
1. Open screen for disbursed loan account

**Expected Results:**
- Warning message: "Record is in [status] status and cannot be edited."
- Edit button disabled
- Back button enabled

---

### Test Case 21: Grid Scrolling

**Objective:** Verify grid scrolls correctly with many records

**Setup:**
- Loan account with 20+ repayment accounts

**Steps:**
1. Load screen
2. Scroll grid vertically

**Expected Results:**
- Grid scrolls smoothly
- Sticky headers remain visible at top
- All rows accessible

---

### Test Case 22: Field State Transitions

**Objective:** Verify field enable/disable states

**Scenario Matrix:**

| State | Is Repayment | Is Main | Recovery Order |
|-------|-------------|---------|----------------|
| Initial | Disabled | Disabled | Disabled |
| Alter (IsRep unchecked) | Enabled | Disabled | Disabled |
| Alter + Check IsRep | Enabled | Enabled | Enabled |
| Alter + Check IsRep + Check IsMain | Enabled | Enabled | Disabled (auto-set to 1) |
| Alter + Check IsRep + Uncheck IsMain | Enabled | Enabled | Enabled |
| Alter + Uncheck IsRep | Enabled | Disabled (cleared) | Disabled (cleared) |

---

### Test Case 23: Behind The Scene Fields

**Objective:** Verify BTS fields populate correctly

**Steps:**
1. Load screen
2. Select a row that has been modified before

**Expected Results:**
- Modified By shows operator who last modified
- Modified On shows timestamp
- Supervised By shows supervisor (if supervised)
- Supervised On shows timestamp (if supervised)

---

### Test Case 24: Error Message Display

**Objective:** Verify error messages display correctly

**Steps:**
1. Trigger various errors (validation, API failures)

**Expected Results:**
- Error display area becomes visible
- Appropriate alert color:
  - Red (alert-danger) for errors
  - Blue (alert-info) for info messages
  - Yellow (alert-warning) for warnings
  - Green (alert-success) for success messages
- Icon displayed (bi-exclamation-triangle-fill)
- Message text clear and helpful

---

### Test Case 25: Session Data Validation

**Objective:** Verify behavior with missing session data

**Setup:**
- Clear sessionStorage or parent context

**Steps:**
1. Attempt to load screen

**Expected Results:**
- Error message: "Branch ID and Account ID are required."
- Edit button disabled
- Back button enabled
- No API call made

---

### Test Case 26: API Failure Handling

**Objective:** Verify graceful handling of API failures

**Test 26a: Load Failure**

**Setup:**
- Simulate API failure (database down, network error)

**Steps:**
1. Load screen

**Expected Results:**
- Error message: "Failed to load repayment account data. Please try again."
- Edit button disabled
- Back button enabled

**Test 26b: Save Failure**

**Setup:**
- Simulate save API failure

**Steps:**
1. Enter edit mode, make changes, save

**Expected Results:**
- Error message: "Failed to save repayment accounts." (or specific error from API)
- Edit mode remains active
- Save button re-enabled (can retry)

---

### Test Case 27: Concurrent Editing Prevention

**Objective:** Verify edit lock mechanism

**Steps:**
1. Operator A opens screen in edit mode
2. Operator B tries to open same screen

**Expected Results:**
- Operator B sees: "Record is being edited by another operator."
- Operator B cannot edit
- After Operator A saves/cancels, Operator B can edit

---

### Test Case 28: XSS Prevention

**Objective:** Verify HTML escaping

**Steps:**
1. Create repayment account with name containing HTML/script tags
2. Load screen

**Expected Results:**
- Grid displays escaped HTML (e.g., `&lt;script&gt;`)
- No script execution
- No layout breaking

---

### Test Case 29: Performance - Large Dataset

**Objective:** Verify performance with many records

**Setup:**
- Loan account with 100+ repayment accounts

**Steps:**
1. Load screen
2. Scroll grid
3. Select rows
4. Update rows
5. Save

**Expected Results:**
- Load time < 3 seconds
- Grid renders smoothly
- Scroll is responsive
- Row selection is instant
- Update operations are fast
- Save completes in reasonable time

---

### Test Case 30: Browser Compatibility

**Objective:** Verify screen works across browsers

**Browsers to Test:**
- Google Chrome (latest)
- Microsoft Edge (latest)
- Mozilla Firefox (latest)
- Safari (latest, if available)

**Tests:**
- All functionality works
- Grid renders correctly
- Buttons are clickable
- Fields are editable
- Messages display properly

---

## Browser Compatibility Testing

| Feature | Chrome | Edge | Firefox | Safari |
|---------|--------|------|---------|--------|
| Screen Load | ☐ | ☐ | ☐ | ☐ |
| Grid Rendering | ☐ | ☐ | ☐ | ☐ |
| Grid Scrolling | ☐ | ☐ | ☐ | ☐ |
| Sticky Headers | ☐ | ☐ | ☐ | ☐ |
| Row Selection | ☐ | ☐ | ☐ | ☐ |
| Button Clicks | ☐ | ☐ | ☐ | ☐ |
| Field Editing | ☐ | ☐ | ☐ | ☐ |
| Checkbox Toggle | ☐ | ☐ | ☐ | ☐ |
| Save Operation | ☐ | ☐ | ☐ | ☐ |
| Error Display | ☐ | ☐ | ☐ | ☐ |

---

## Test Summary Template

**Tester:** ___________________  
**Date:** ___________________  
**Environment:** ___________________

| Test Case | Result | Notes |
|-----------|--------|-------|
| TC1: Initial Load | ☐ Pass ☐ Fail | |
| TC2: No Records | ☐ Pass ☐ Fail | |
| TC3: Edit Mode | ☐ Pass ☐ Fail | |
| TC4: Row Selection | ☐ Pass ☐ Fail | |
| TC5: Alter Button | ☐ Pass ☐ Fail | |
| TC6: IsRepayment Toggle | ☐ Pass ☐ Fail | |
| TC7: IsMain Auto-Set | ☐ Pass ☐ Fail | |
| TC8: Update Valid | ☐ Pass ☐ Fail | |
| TC9: Update Validation | ☐ Pass ☐ Fail | |
| TC10: Clear Button | ☐ Pass ☐ Fail | |
| TC11: Multiple Updates | ☐ Pass ☐ Fail | |
| TC12: Save Validation | ☐ Pass ☐ Fail | |
| TC13: Save Success | ☐ Pass ☐ Fail | |
| TC14: Save Supervised | ☐ Pass ☐ Fail | |
| TC15: Cancel with Changes | ☐ Pass ☐ Fail | |
| TC16: Cancel no Changes | ☐ Pass ☐ Fail | |
| TC17: Back with Changes | ☐ Pass ☐ Fail | |
| TC18: Back no Changes | ☐ Pass ☐ Fail | |
| TC19: Edit Lock | ☐ Pass ☐ Fail | |
| TC20: Disbursed Block | ☐ Pass ☐ Fail | |
| TC21: Grid Scrolling | ☐ Pass ☐ Fail | |
| TC22: Field States | ☐ Pass ☐ Fail | |
| TC23: BTS Fields | ☐ Pass ☐ Fail | |
| TC24: Error Display | ☐ Pass ☐ Fail | |
| TC25: Session Validation | ☐ Pass ☐ Fail | |
| TC26: API Failures | ☐ Pass ☐ Fail | |
| TC27: Concurrent Edit | ☐ Pass ☐ Fail | |
| TC28: XSS Prevention | ☐ Pass ☐ Fail | |
| TC29: Performance | ☐ Pass ☐ Fail | |
| TC30: Browser Compatibility | ☐ Pass ☐ Fail | |

**Overall Result:** ☐ Pass ☐ Fail  
**Blockers:** _____________________________________  
**Comments:** _____________________________________

---

## Issue Reporting Template

**Issue ID:** ___________________  
**Test Case:** ___________________  
**Severity:** ☐ Critical ☐ High ☐ Medium ☐ Low

**Description:**
_____________________________________________

**Steps to Reproduce:**
1. ___________________________________________
2. ___________________________________________
3. ___________________________________________

**Expected Result:**
_____________________________________________

**Actual Result:**
_____________________________________________

**Screenshots/Logs:**
_____________________________________________

**Environment:**
- Browser: ___________________
- OS: ___________________
- User Role: ___________________

---

## Deployment Checklist

- [ ] All test cases passed
- [ ] No critical or high severity issues
- [ ] SQL Profiler verification completed
- [ ] Browser compatibility tested
- [ ] Performance acceptable
- [ ] Security validation (XSS, SQL injection) passed
- [ ] User acceptance testing completed
- [ ] Documentation reviewed and approved
- [ ] Deployment plan prepared
- [ ] Rollback plan prepared
- [ ] Production database procedures verified
- [ ] Go-live approved by stakeholders

---

**Testing Guide Date:** January 30, 2026  
**Module ID:** 3119  
**Ready for QA:** ✅
