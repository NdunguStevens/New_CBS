# Repayment Accounts - Quick Reference

**Module ID:** 3119  
**For:** Developers working with Repayment Accounts functionality

---

## File Locations

```
Service:     public/assets/js/services/loans/repaymentAccountsService.js
HTML:        public/modules/loans/loan-maintenance/dataentry/repayment-accounts.html
JavaScript:  public/assets/js/pages/loans/loan-maintenance/dataentry/repayment-accounts.js
```

---

## Service Methods

| Method | Parameters | Returns | Database Procedure |
|--------|-----------|---------|-------------------|
| `getRepaymentAccountDetails()` | OurBranchID, AccountID, LoanSeries, ApplicationID | Array of records | p_GetRepaymentAccountDetail |
| `saveRepaymentAccounts()` | OurBranchID, AccountID, LoanSeries, ApplicationID, RepaymentAccounts[], Remarks, UpdateCount, IsSupervised | Success/Error | p_AddRepaymentAccountTrx |
| `getUserRights()` | Mode, OurBranchID, AccountID, LoanSeries, ApplicationID, BankID, UpdateCount | IsSupervised flag | p_GetUserRights |

---

## Button Functions

| Button | Data Action | Function | Key Behavior |
|--------|-------------|----------|--------------|
| Edit | `edit` | `onEditClick()` | Enter edit mode, check user rights |
| Save | `save` | `onSaveClick()` | Validate and save changes to DB |
| Cancel | `cancel` | `onCancelClick()` | Cancel edit mode, restore original data |
| Back | `back` | `onBackClick()` | Close subwindow, release edit lock |
| Alter | `alter` | `onAlterClick()` | Enable editing of selected row |
| Update | `update` | `onUpdateClick()` | Update selected row with editor values |
| Clear | `clear` | `onClearClick()` | Clear editor fields |

---

## State Properties

```javascript
state = {
  repaymentAccounts: [],          // Current array of records
  repaymentAccountsLocal: [],     // Original copy for cancel
  selectedIndex: -1,              // Selected row (-1 = none)
  mode: 'VIEW',                   // VIEW or EDIT
  isEdited: false,                // Has data been modified?
  hasRecords: false,              // Are records loaded?
  OurBranchID: '',                // From session
  AccountID: '',                  // From session
  LoanSeries: '',                 // From session
  ApplicationID: '',              // From session
  hdnIsSupervised: '0',           // Supervised transaction flag
  hdnEditMode: 'NONE',            // Current edit mode
  RepaymentAccountRequired: false // Is repayment account required?
}
```

---

## Repayment Account Record Structure

```javascript
{
  RepaymentAccountID: 'ACC001',
  AccountName: 'Savings Account',
  Applicable: true,                   // Is Repayment Account
  IsMainRepaymentAccount: true,       // Is Main Repayment Account
  RecoveryOrder: 1,
  CreatedBy: 'OP001',
  ModifiedBy: '',
  ModifiedOn: '',
  SupervisedBy: '',
  SupervisedOn: '',
  UpdateCount: 1,
  ApplicationID: 'APP001',
  AccountID: 'LN001',
  LoanSeries: '001',
  OurBranchID: '0101',
  ButtonMark: '',                     // 'A' = altered
  WFAppStatusID: '',
  WFAdvStageID: ''
}
```

---

## Common Operations

### Initialize Screen
```javascript
init() {
  cacheDomElements();           // Cache DOM references
  initializeFromSession();      // Get session data
  bindEvents();                 // Bind event listeners
  loadRepaymentAccountData();   // Load data from API
}
```

### Load Repayment Account Data
```javascript
const params = {
  OurBranchID: state.OurBranchID,
  AccountID: state.AccountID,
  LoanSeries: state.LoanSeries,
  ApplicationID: state.ApplicationID
};
const response = await RepaymentAccountsService.getRepaymentAccountDetails(params);
```

### Select Row
```javascript
function selectRow(index, record) {
  state.selectedIndex = index;
  // Load record into editor
  elements.isRepaymentAccount.checked = record.Applicable;
  elements.isMainRepaymentAccount.checked = record.IsMainRepaymentAccount;
  elements.recoveryOrder.value = record.RecoveryOrder;
  // Load Behind The Scene
  elements.modifiedBy.value = record.ModifiedBy;
  // Enable Alter button if in edit mode
  if (state.hdnEditMode === 'EDIT') {
    enableButtons(['btnAlter']);
  }
  renderGrid();
}
```

### Update Row
```javascript
const updatedRecord = state.repaymentAccounts[state.selectedIndex];
updatedRecord.Applicable = elements.isRepaymentAccount.checked;
updatedRecord.IsMainRepaymentAccount = elements.isMainRepaymentAccount.checked;
updatedRecord.RecoveryOrder = parseInt(elements.recoveryOrder.value);
updatedRecord.ModifiedBy = state.OperatorID;
updatedRecord.UpdateCount = parseInt(originalRecord.UpdateCount || 0) + 1;
updatedRecord.ButtonMark = 'A';
```

### Save Changes
```javascript
const params = {
  OurBranchID: state.OurBranchID,
  AccountID: state.AccountID,
  LoanSeries: state.LoanSeries,
  ApplicationID: state.ApplicationID,
  RepaymentAccounts: state.repaymentAccounts,
  Remarks: remarks,
  UpdateCount: state.hdnSVUpdateCount,
  IsSupervised: state.hdnIsSupervised
};
const response = await RepaymentAccountsService.saveRepaymentAccounts(params);
```

---

## Validation Rules

### Required Fields
- Branch ID (for data loading)
- Account ID (for data loading)
- Recovery Order (if Is Repayment Account checked)

### Conditional Fields
- Is Main Repayment Account (enabled if Is Repayment Account checked)
- Recovery Order (enabled if Is Repayment Account checked, auto-set to 1 if Is Main checked)

---

## Calculation Formulas

### Auto-set Recovery Order
```javascript
if (isMainRepaymentAccount) {
  recoveryOrder = 1;  // Automatically set to 1 for main account
  recoveryOrderField.disabled = true;
}
```

---

## Database Procedures

### p_GetRepaymentAccountDetail
```sql
EXEC p_GetRepaymentAccountDetail
  @OurBranchID = '0101',
  @AccountID = 'LN001',
  @LoanSeries = '001',
  @ApplicationID = 'APP001',
  @OperatorID = 'OP001'
```

### p_AddRepaymentAccountTrx
```sql
DECLARE @XML XML = '<dt_RepaymentAccount>
  <record>
    <RepaymentAccountID>ACC001</RepaymentAccountID>
    <AccountName>Savings Account</AccountName>
    <Applicable>true</Applicable>
    <IsMainRepaymentAccount>true</IsMainRepaymentAccount>
    <RecoveryOrder>1</RecoveryOrder>
    <CreatedBy>OP001</CreatedBy>
    <ModifiedBy></ModifiedBy>
    <UpdateCount>1</UpdateCount>
    <ApplicationID>APP001</ApplicationID>
    <AccountID>LN001</AccountID>
    <LoanSeries>001</LoanSeries>
    <OurBranchID>0101</OurBranchID>
    <ButtonMark>A</ButtonMark>
  </record>
</dt_RepaymentAccount>'

EXEC p_AddRepaymentAccountTrx
  @OurBranchID = '0101',
  @AccountID = 'LN001',
  @LoanSeries = '001',
  @ApplicationID = 'APP001',
  @CreatedBy = 'OP001',
  @DetailRecords = @XML,
  @Remarks = '',
  @UpdateCount = 0,
  @IsSupervised = 0
```

---

## Mode States

| Mode | Description | Enabled Buttons | Field State |
|------|-------------|----------------|-------------|
| **VIEW** | Initial state, viewing data | Edit, Back | All disabled |
| **EDIT** | Edit mode, can alter rows | Save, Cancel, Alter (if row selected) | Alter enables fields |

---

## Button State Logic

```javascript
// Initial Load (with records)
Enable: Edit, Back
Disable: Save, Cancel, Alter, Update, Clear

// Edit Mode
Enable: Save, Cancel
Disable: Edit, Back, Alter, Update, Clear

// Row Selected in Edit Mode
Enable: Save, Cancel, Alter
Disable: Edit, Back, Update, Clear

// Alter Clicked
Enable: Save, Cancel, Update, Clear
Disable: Edit, Back, Alter

// After Update
Enable: Save, Cancel
Disable: Edit, Back, Alter, Update, Clear

// After Save (Non-Supervised)
Enable: Edit, Back
Disable: Save, Cancel, Alter, Update, Clear

// After Save (Supervised)
Enable: Back
Disable: Edit, Save, Cancel, Alter, Update, Clear
```

---

## Error Messages

| Code | Message | Trigger |
|------|---------|---------|
| No records | "No records to display." | Data load returns empty array |
| No changes | "No changes to save." | Save clicked with no ButtonMark='A' |
| Select row | "Please select a record to alter/update." | Alter/Update clicked with no selection |
| Required field | "Recovery Order is required when Is Repayment Account is checked." | Update with empty Recovery Order |
| At least one | "At least one repayment account must be selected." | Save with no applicable accounts (if required) |
| One main | "Exactly one main repayment account must be selected." | Save with multiple or no main accounts (if any selected) |
| Only one main | "Only one main repayment account can be selected." | Update with Is Main checked when another exists |
| Unique order | "Recovery Order must be unique." | Update with duplicate Recovery Order |
| Edit lock | "Record is being edited by another operator." | Load with EventID=3, different operator |
| Disbursed | "Record is in [status] status and cannot be edited." | Load with WFAppStatusID='DIS' and WFAdvStageID='60DISB' |

---

## Debugging Tips

### Console Logs
```javascript
// Check state
console.log('Current state:', state);

// Check selected record
console.log('Selected record:', state.repaymentAccounts[state.selectedIndex]);

// Check validation
console.log('Validation result:', validateBeforeSave());

// Check API response
console.log('API response:', response);
```

### SQL Profiler
Monitor these procedures:
- `p_GetRepaymentAccountDetail`
- `p_AddRepaymentAccountTrx`
- `p_GetUserRights`

Check for:
- Correct parameters
- Return values
- Execution time
- Errors

---

## Common Issues & Solutions

### Issue: Grid not rendering
**Solution:** Check if `state.repaymentAccounts` is populated. Verify API response format.

### Issue: Buttons not enabling
**Solution:** Check `state.mode` and `state.selectedIndex`. Verify button state logic.

### Issue: Validation failing
**Solution:** Check `validateBeforeSave()` and `validateUpdate()` logic. Console log validation checks.

### Issue: Save failing
**Solution:** Check XML format. Verify all required parameters. Check SQL Profiler for procedure errors.

### Issue: Session data missing
**Solution:** Verify parent window context. Check sessionStorage. Ensure context passed correctly.

---

## Performance Tips

1. **Cache DOM elements** - Done in `cacheDomElements()`
2. **Minimize re-renders** - Only call `renderGrid()` when data changes
3. **Use event delegation** - Grid rows use individual click handlers (consider delegation for large datasets)
4. **Debounce field changes** - Not implemented, consider for large datasets

---

## Testing Quick Checks

- [ ] Screen loads without errors
- [ ] Grid displays records
- [ ] Row selection works
- [ ] Edit mode activates
- [ ] Alter enables fields
- [ ] Update saves to row
- [ ] Validations trigger correctly
- [ ] Save succeeds
- [ ] Cancel restores data
- [ ] Back closes window
- [ ] Behind The Scene fields populate

---

## Quick Start Guide

1. **Open screen from Loan Maintenance**
   - Ensure Branch ID, Account ID, Loan Series, Application ID in session

2. **Verify data loads**
   - Grid should populate with repayment account records
   - Edit button should be enabled

3. **Enter edit mode**
   - Click Edit button
   - Save/Cancel buttons should enable

4. **Select a row**
   - Click on any row
   - Editor fields should populate
   - Alter button should enable

5. **Modify values**
   - Click Alter
   - Change Is Repayment Account, Is Main, Recovery Order
   - Click Update

6. **Save changes**
   - Click Save
   - Confirm save
   - Verify success message

7. **Close screen**
   - Click Back
   - Screen should close

---

**Quick Reference Date:** January 30, 2026  
**Module ID:** 3119  
**For questions:** Contact CBS Development Team
