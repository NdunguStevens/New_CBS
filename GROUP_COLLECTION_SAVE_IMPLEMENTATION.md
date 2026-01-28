# Group Collection Save Functionality Implementation

## Overview
Implemented save functionality for the Group Collection module that validates form data, generates XML DetailRecords from the grid, and calls the `dbo.p_AddEditTrxGroup` stored procedure.

## Files Modified

### 1. groupCollectionService.js
**Location:** `public/assets/js/services/groupCollection/groupCollectionService.js`

**Changes:**
- Added `saveGroupCollection` method to call `dbo.p_AddEditTrxGroup`
- Method accepts a requestData object with all 21 required parameters
- Follows the same pattern as existing service methods (CoreApi.makeRequestEnvelope)

### 2. group-collection.html
**Location:** `public/modules/group-collection/group-collection.html`

**Changes:**
- Added hidden field `tillIdField` to store the Till ID separate from the display name
- Structure: `<input type="hidden" id="tillIdField" />`

### 3. group-collection.js
**Location:** `public/modules/group-collection/group-collection.js`

**Major Changes:**

#### A. Form Elements
- Added `tillIdField` to formElements object and initialization

#### B. New Functions

**generateDetailRecordsXML()**
- Purpose: Converts grid data to XML format for DetailRecords parameter
- Process:
  1. Reads all rows from `projectionDetailsBody`
  2. Extracts Component, Expected Amount, Received Amount
  3. Derives ComponentTypeID from last character of Component
  4. Builds XML string with `<dt_GrpGridDetails>` nodes
- XML Format:
  ```xml
  <dt_GrpGridDetails>
    <ExpectedAmount>10343.4700</ExpectedAmount>
    <ReceivedAmount>500</ReceivedAmount>
    <GrpColComponentID>LA</GrpColComponentID>
    <GrpColComponentTypeID>C </GrpColComponentTypeID>
  </dt_GrpGridDetails>
  ```

**validateForm()**
- Purpose: Validates required fields before save
- Required Fields:
  - Branch ID
  - Center ID
  - Value Date
  - Transaction Type
- Shows error toast with validation messages
- Marks invalid fields with `kairo-invalid` CSS class

**handleSaveAction() [Updated]**
- Purpose: Main save handler for the Save button
- Process:
  1. Validates form using `validateForm()`
  2. Shows "Saving..." loading state on button
  3. Generates XML from grid using `generateDetailRecordsXML()`
  4. Collects all form data into requestData object
  5. Calls `GroupCollectionService.saveGroupCollection()`
  6. Shows success/error toast based on response
  7. Resets button state

#### C. Updated Functions

**loadTillDetails()**
- Now stores Till ID in hidden `tillIdField`
- Mapping: `matchingTill.Till` or `matchingTill.TillID` → `tillIdField.value`

**handleTransactionTypeChange()**
- Clears `tillIdField` when switching to Transfer transaction type

## Parameter Mapping

The save function maps form fields to stored procedure parameters:

| SP Parameter | Source | Notes |
|-------------|--------|-------|
| OurBranchID | branchIdField | Required |
| TrxGroupRowID | 0 | Hard-coded for new record |
| TrxBatchID | '' | Empty for new |
| TrxSerialID | serialIdField | Optional |
| ValueDate | valueDateField | Required |
| GroupID | centerIdField | Required (mapped from Center ID) |
| LoanSchemeID | '' | Not on form |
| OfficerID | creditOfficerIdField | Optional |
| Narration | narrationField | Optional |
| ReferenceNo | refField | Optional |
| TransactionTypeID | transactionTypeSelect | Required |
| TillID | tillIdField (hidden) | From Till API response |
| ContraBranchID | branchIdField | Same as OurBranchID |
| ContraAccountID | contraAccountIdField | Optional |
| IsPosted | 0 | Hard-coded |
| TrxFlagID | '' | Default |
| CreatedBy | 'web_portal' | Hard-coded |
| CreatedOn | new Date().toISOString() | Current timestamp |
| SupervisionID | 'web_portal' | Hard-coded |
| DetailRecords | generateDetailRecordsXML() | XML from grid |
| UpdateCount | 0 | Hard-coded for new |

## Validation Rules

### Required Fields
1. **Branch ID** - Must be populated
2. **Center ID** - Must be populated
3. **Value Date** - Must be selected
4. **Transaction Type** - Must be selected

### Optional Fields
- Serial ID
- Credit Officer ID
- Reference #
- Narration
- Till ID (required for Cash transaction type)
- Contra Account ID (required for Transfer/Cheque)

## XML Generation Logic

The grid data is converted to XML with the following mapping:

```javascript
Component (Column 1) → GrpColComponentID
Expected Amount (Column 2) → ExpectedAmount
Received Amount (Column 3 input) → ReceivedAmount
Component last character → GrpColComponentTypeID (with space padding)
```

Example: Component "LA" generates:
- GrpColComponentID: "LA"
- GrpColComponentTypeID: "A " (last char + space)

## User Experience Flow

1. **Fill Form**
   - Enter Branch ID and Center ID (triggers auto-load)
   - Select Value Date
   - Choose Transaction Type
   - Fill grid Received Amount values
   - Optionally enter Narration, Ref #, etc.

2. **Click Save**
   - Validation runs automatically
   - Invalid fields are marked in red
   - Error toast shows missing fields

3. **Validation Passes**
   - Button shows "Saving..." state
   - XML is generated from grid
   - API call is made to `dbo.p_AddEditTrxGroup`
   - Success toast shows confirmation
   - Button returns to "Save" state

4. **Error Handling**
   - API errors are caught and displayed in error toast
   - Button returns to enabled state
   - Form data is preserved for corrections

## Testing Checklist

### Basic Save
- [ ] Fill all required fields and save
- [ ] Verify XML DetailRecords format in console
- [ ] Check API request parameters in console
- [ ] Verify success toast appears

### Validation
- [ ] Try saving with empty Branch ID (should show error)
- [ ] Try saving with empty Center ID (should show error)
- [ ] Try saving with empty Value Date (should show error)
- [ ] Try saving with empty Transaction Type (should show error)
- [ ] Verify invalid fields are marked in red
- [ ] Verify error toast shows all missing fields

### Transaction Types
- [ ] Cash: Verify Till ID is populated in hidden field
- [ ] Transfer: Verify Till ID is cleared
- [ ] Cheque: Verify both Till and Contra Account work

### Grid Data
- [ ] Add multiple rows with different components
- [ ] Enter Received Amounts
- [ ] Save and verify XML contains all rows
- [ ] Verify XML structure matches expected format

### Error Scenarios
- [ ] Test with invalid API response
- [ ] Test with network error
- [ ] Verify error toast shows appropriate message
- [ ] Verify button returns to normal state

## Console Logging

The implementation includes detailed console logging for debugging:

```javascript
console.log('Save request data:', requestData);
console.log('DetailRecords XML:', detailRecordsXML);
console.log('Save response:', response);
```

You can monitor these in the browser console to troubleshoot issues.

## Known Considerations

1. **Till ID Field**: The Till API response uses the field name `Till` or `TillID` - the code checks both with fallback
2. **Component Type**: Derived from the last character of Component ID (e.g., "LA" → "A ")
3. **Hard-coded Values**: Several parameters use hard-coded defaults:
   - TrxGroupRowID: 0 (for new records)
   - IsPosted: 0
   - CreatedBy/SupervisionID: 'web_portal'
   - UpdateCount: 0
4. **Edit Mode**: Currently only supports new records (TrxGroupRowID=0). Edit mode would require passing the existing row ID.

## Next Steps

If you need to add edit functionality:
1. Add logic to detect edit mode (e.g., check if TrxGroupRowID exists in loaded data)
2. Pass the existing TrxGroupRowID instead of 0
3. Populate UpdateCount from loaded data
4. Consider adding a "Mode" indicator (Add vs Edit) in the UI

## Related Documentation
- [GROUP_COLLECTION_ALLOCATION_IMPLEMENTATION.md](GROUP_COLLECTION_ALLOCATION_IMPLEMENTATION.md)
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
