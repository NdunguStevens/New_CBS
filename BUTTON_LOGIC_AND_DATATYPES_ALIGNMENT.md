# Button Logic and Field Datatypes Alignment with Legacy System

## Overview
Updated Loan Maintenance module to match legacy `frmLoanMaintenance.js` button logic and field datatypes.

---

## 1. Button State Logic (per legacy fnEnableDisable)

### Entry Mode (Initial State)
```javascript
// Only View button enabled
View: ENABLED
Edit: DISABLED
Save: DISABLED
Cancel: DISABLED
```
- **Trigger**: Page load, Cancel button click
- **Fields**: All editable, BranchID pre-populated with logged-in branch
- **Search buttons**: All ENABLED

### View Mode (After successful View button click)
```javascript
// View clicked → fetches loan data → shows in read-only form
View: DISABLED
Edit: ENABLED
Save: DISABLED
Cancel: DISABLED
```
- **Trigger**: View button clicked and GetLoan succeeds
- **Fields**: ALL read-only (search buttons also disabled)
- **Actions**: User can now click Edit to make changes

### Edit Mode (After Edit button click)
```javascript
// Edit clicked → enables form editing
View: DISABLED
Edit: DISABLED
Save: ENABLED
Cancel: ENABLED
```
- **Trigger**: Edit button clicked from View mode
- **Fields**: ONLY loan information fields editable:
  - LoanPurpose
  - HealthCode
  - RepaymentMethod
  - LineOfBusiness
  - LegalStatus
  - FundID
  - CreditOfficer
  - StopInterestAccrual
  - LegalOfficer
  - RepaymentAccountID

### After Save/Cancel
```javascript
// Save or Cancel clicked
Returns to Entry Mode (initial state)
```

---

## 2. Field Datatypes and Conversions

### Numeric Fields
| Field | Legacy Type | Current Type | Conversion |
|-------|------------|-------------|-----------|
| `LoanSeries` | Integer | Integer | `parseInt(readField("LoanSeries")) \|\| 0` |
| `LoanRefNo` | Integer/Null | Integer/Null | `readField("LoanRefNo") ? parseInt(...) : null` |
| `SuspendInterest` | Boolean (0/1) | Number (0/1) | `checked ? 1 : 0` (not empty string) |

### String/Code Fields
| Field | Type | Validation |
|-------|------|-----------|
| `OurBranchID` | String | Required for Save |
| `AccountID` | String | Required for Save |
| `PurposeCodeID` | String/Code | Required for Save |
| `FundID` | String/ID | Optional |
| `HealthCodeID` | String/Code | Null if not selected (selectedIndex == 0) |
| `RepaymentMethodID` | String/Code | Required for Save |
| `LegalOfficer` | String/ID | Optional |

### Special Cases
#### HealthCodeID Handling
```javascript
// Legacy: if (fnGetControl("cboHealthCodeID").selectedIndex == 0) then null
// Current implementation:
HealthCodeID: document.getElementById("HealthCode")?.value === "0" || !document.getElementById("HealthCode")?.value 
  ? null 
  : toNull(document.getElementById("HealthCode")?.value)
```

---

## 3. Implementation Details

### Button State Management Functions
1. **setEntryMode()** - Lines 1150-1164
   - Sets currentMode = "entry"
   - Enables all fields for input
   - Enables all search buttons
   - Button state: View=enabled, others disabled

2. **setViewMode()** - Lines 1167-1185
   - Sets currentMode = "view"
   - Disables all fields (read-only)
   - Disables all search buttons
   - Button state: Edit=enabled, others disabled
   - **Key fix**: Cancel button is now DISABLED in View mode (per legacy)

3. **setEditMode()** - Lines 1188-1215
   - Sets currentMode = "edit"
   - Enables ONLY specified edit fields
   - Button state: Save=enabled, Cancel=enabled, View/Edit disabled

4. **clearFormKeepBranch()** - Lines 1218-1246
   - Clears all fields except BranchID
   - Resets BranchID to logged-in branch
   - Used when returning from View/Edit to Entry mode

### Form Binding and Data Flow
1. **View button click** → validates Branch/Client/Account → calls `tryGetLoan()` → on success → `setViewMode()`
2. **Edit button click** → calls `setEditMode()` (form becomes editable)
3. **Save button click** → validates payload → calls save API → returns to Entry mode
4. **Cancel button click** → clears form → returns to Entry mode

---

## 4. Key Changes from Original Implementation

### Change 1: Cancel Button in View Mode
**Before**: Cancel was ENABLED in View mode
**After**: Cancel is DISABLED in View mode (per legacy fnEnableDisable)
```javascript
// Line 1183: Changed from
setActionButtonsState({ view: false, edit: true, save: false, cancel: true });
// To:
setActionButtonsState({ view: false, edit: true, save: false, cancel: false });
```

### Change 2: Field Datatypes
**Before**: Some numeric conversions were inconsistent
**After**: Strict type matching with legacy:
- LoanSeries: `parseInt(...) || 0` (always number, default 0)
- LoanRefNo: `parseInt(...) ? value : null` (null if empty)
- SuspendInterest: `1` or `0` (not empty string)
- HealthCodeID: `null` if selectedIndex == 0

### Change 3: SuspendInterest/StopInterestAccrual
**Before**: `checked ? 1 : ''` (empty string for false)
**After**: `checked ? 1 : 0` (proper boolean/numeric representation)

---

## 5. Validation Rules (per legacy)

### For View Operation
- BranchID: Required
- ClientID: Required
- AccountID: Required

### For Edit Operation (buildEditLoanRequestData)
All of these must have values in the payload:
- OurBranchID: Required
- AccountID: Required
- LoanSeries: Required (defaults to 0 if empty)
- PurposeCodeID: Required
- HealthCodeID: Required (or null if not selected)
- RepaymentMethodID: Required
- BusinessLineID: Required
- LoanRefNo: Optional (can be null)
- FundID: Optional
- LegalOfficer: Optional
- RepaymentAccountID: Optional

---

## 6. Testing Checklist

- [ ] Entry mode: Only View button enabled
- [ ] View button click: Form loads, transitions to View mode (Edit enabled)
- [ ] Edit button click: Form becomes editable, Save/Cancel enabled
- [ ] Save button click: Validation passes, save completes, returns to Entry mode
- [ ] Cancel button click: Form clears, returns to Entry mode
- [ ] Cancel button: Disabled in View mode (NOT in Entry/Edit)
- [ ] LoanSeries/LoanRefNo: Numeric values sent correctly
- [ ] SuspendInterest: 1 or 0 (not empty string)
- [ ] HealthCodeID: null when "--Select--" is selected
- [ ] Search buttons: Enabled in Entry mode, disabled in View mode

---

## 7. Related Code Files

- **Main implementation**: `/public/assets/js/pages/loans/loan-maintenance/loan-maintenance.js`
- **Search Modal**: `/public/assets/js/shared/search-modal.js` (updated for pre-population)
- **Legacy reference**: `/legacy/frmLoanMaintenance.js` (lines 1-100, 240-280, 359-400)
