# Loan Utilization - Complete Test Scenarios & Validation Guide

## Pre-Testing Requirements

### Database Setup
```sql
-- Verify stored procedures exist:
SELECT * FROM sys.objects WHERE type='P' AND name IN 
('p_GetLoanUtilization', 'p_AddEditLoanUtilization', 'p_GetSearchResult')

-- Verify code tables exist:
SELECT * FROM [Code] WHERE CodeID = 'UtilizeTypeID'
SELECT * FROM [Officer] WHERE Status = 'Active' -- or similar ActiveOfficerID table
```

### Application Requirements
- ✓ Loan Maintenance form accessible
- ✓ AuthService available (for operator ID)
- ✓ CoreApi available (for database calls)
- ✓ Bootstrap 5.3+ loaded
- ✓ Test user with appropriate permissions

### Test Data
- Valid Loan Account (with AccountID)
- Sample Officer ID from ActiveOfficerID table
- Sample Utilization Type codes in code table

---

## Test Scenario 1: Page Load and Initial Display

**Objective:** Verify screen loads correctly with proper data initialization

### Steps
1. Open Loan Maintenance form
2. Navigate to: Data Entry → Loan Utilization
3. Wait for page to fully load

### Expected Results
- [x] Account identifiers populated from parent (BranchID, ClientID, AccountID, LoanSeries)
- [x] Account info displays in form header (Branch Name)
- [x] Grid shows "No Records To Display" (if no existing records)
- [x] UtilizationType dropdown populated with code table values
- [x] View button is enabled, others disabled
- [x] Console shows initialization logs without errors

### Validation Checkpoints
```javascript
// In browser console:
console.log(LoanUtilizationService); // Should show 4 methods
console.log(state.parentData); // Should show branch, client, account
console.log(state.utilizationTypes); // Should show array of code values
```

---

## Test Scenario 2: Add New Record

**Objective:** Verify ability to create and add new utilization records

### Steps
1. Click "Add" button
2. System displays form with:
   - SL No auto-populated (e.g., "1")
   - All entry fields enabled
   - Date field focused
3. Enter test data:
   - **Utilize Date:** 2024-01-15 (or today)
   - **Verified By:** Leave empty for now
   - **Utilization Type:** Select from dropdown (e.g., "Stock")
   - **Amount:** 10000
   - **Description:** "Test utilization entry"
4. Click "Update" button
5. Record should appear in grid

### Expected Results
- [x] SL No auto-calculated (next sequence number)
- [x] Form clears after Update
- [x] Grid displays the new record:
   - Column 1: SL No = "1"
   - Column 2: Date = "15-01-2024" (formatted)
   - Column 3: Verified By = (empty)
   - Column 4: Officer Name = (empty)
   - Column 5: Type = "Stock"
   - Column 6: Amount = "10000"
   - Column 7: Description = "Test utilization entry"
- [x] Record is highlighted/selectable
- [x] "Save" button becomes enabled

### Validation
```javascript
// Check state.rows array:
state.rows[0] = {
  SLNo: "1",
  UtilizeDate: "2024-01-15",
  UtilizeTypeID: "SCH", // or whatever code ID
  UtilizeAmount: 10000,
  Description: "Test utilization entry",
  ButtonMark: "N", // New
  UpdateCount: 0
}
```

---

## Test Scenario 3: Add Multiple Records

**Objective:** Verify ability to add multiple records in single session

### Steps
1. From Test Scenario 2, click "Add" again
2. SL No should be "2" (auto-incremented)
3. Enter different data:
   - **Date:** 2024-01-16
   - **Type:** "Stock" (or another valid type)
   - **Amount:** 5000
   - **Description:** "Second test entry"
4. Click "Update"
5. Repeat for third record with:
   - **Date:** 2024-01-17
   - **Amount:** 7500
   - **Description:** "Third test entry"

### Expected Results
- [x] Grid now shows 3 rows
- [x] Each row has correct sequential SL No (1, 2, 3)
- [x] All data preserved correctly
- [x] "Save" button remains enabled
- [x] state.nextSLNo = 4 (ready for next record)

### Validation
```javascript
state.rows.length === 3
state.rows[1].SLNo === "2"
state.rows[2].SLNo === "3"
state.nextSLNo === 4
```

---

## Test Scenario 4: Modify Existing Record

**Objective:** Verify ability to edit and alter records

### Steps
1. Click on first grid row (SL No = "1")
2. Form populates with record data
3. Verify values match grid:
   - Amount should be "10000"
   - Description should be "Test utilization entry"
4. Click "Alter" button
5. Modify Amount to "12000"
6. Click "Update" button
7. Grid refreshes, row now shows Amount = "12000"

### Expected Results
- [x] Form populates when clicking grid row
- [x] Mode changes to "alter" (form enabled, buttons update)
- [x] Changes reflected immediately in grid
- [x] Row marked with ButtonMark = "E" (Edit)
- [x] UpdateCount incremented if applicable

### Validation
```javascript
state.rows[0].UtilizeAmount === 12000
state.rows[0].ButtonMark === "E"
state.selectedIndex === 0
```

---

## Test Scenario 5: Delete Record

**Objective:** Verify ability to remove records

### Steps
1. Ensure you have multiple records (from Test Scenario 3)
2. Click second row (SL No = "2") to select
3. Click "Remove" button
4. Confirmation dialog appears: "Are you sure you want to delete this utilization record?"
5. Click "OK"
6. Grid updates, showing only 2 rows (SL No = 1 and 3)

### Expected Results
- [x] Record removed from grid immediately
- [x] Grid refreshes showing correct remaining records
- [x] Selected row resets to none
- [x] Form clears
- [x] No errors in console

### Validation
```javascript
state.rows.length === 2
state.rows[0].SLNo === "1"
state.rows[1].SLNo === "3" // Note: SL No not recalculated (correct)
state.selectedIndex === -1
```

---

## Test Scenario 6: Officer Search Integration

**Objective:** Verify officer lookup and name mapping

### Steps
1. Add new record or modify existing one
2. Click search icon next to "Verified By" field
3. Prompt appears: "Enter Officer ID:"
4. Enter a valid officer ID (e.g., "OFF001")
5. System searches and populates:
   - **Verified By field:** "OFF001"
   - **Officer Name in grid:** Should show officer's name

### Expected Results
- [x] Officer ID appears in form field
- [x] Officer name displays in grid (Column 4)
- [x] Officer mapping cached: state.officerMap["OFF001"] = "Officer Name"
- [x] No duplicate database calls for same officer
- [x] Error message if officer not found

### Validation
```javascript
state.officerMap["OFF001"] === "John Smith" // Example
state.rows[0].VerifiedBy === "OFF001"
state.rows[0].OfficerName === "John Smith"
```

---

## Test Scenario 7: Save to Database

**Objective:** Verify records are properly persisted

### Steps
1. After adding multiple records (Test Scenario 3)
2. Grid shows 3 records
3. Click "Save" button
4. System calls saveLoanUtilization() with:
   - OurBranchID, AccountID, LoanSeries
   - records array with all entries
5. Success message appears: "Data Saved Successfully"
6. Wait for completion

### Expected Results
- [x] Success alert message displays
- [x] No JavaScript errors in console
- [x] Network request shows:
  - Endpoint: /api/OldAPI
  - Procedure: p_AddEditLoanUtilization
  - Status: 200 OK
- [x] Response: { success: true }
- [x] Page reloads data to verify persistence

### Network Inspection
**Request Structure:**
```xml
POST /api/OldAPI

<Envelope>
  <FormId>dbo.p_AddEditLoanUtilization</FormId>
  <Data>
    <OurBranchID>0101</OurBranchID>
    <AccountID>ACC001</AccountID>
    <LoanSeries>1</LoanSeries>
    <OperatedBy>web_portal</OperatedBy>
    <DetailRecords>
      <dt_LoanUtilization>
        <record>
          <SLNo>1</SLNo>
          <UtilizeDate>2024-01-15</UtilizeDate>
          ...
        </record>
        ...
      </dt_LoanUtilization>
    </DetailRecords>
  </Data>
</Envelope>
```

---

## Test Scenario 8: Validation Rules

**Objective:** Verify form validation prevents invalid saves

### Test 8A: Missing Date
1. Click "Add"
2. Enter only Amount: "1000"
3. Click "Update"
4. **Expected:** Error message: "Utilize Date is required"
5. Form does NOT clear, stays in edit mode

### Test 8B: Missing Type
1. Enter Date: "2024-01-15"
2. Leave Type empty
3. Click "Update"
4. **Expected:** Error message: "Utilization Type is required"

### Test 8C: Invalid Amount
1. Enter Date: "2024-01-15"
2. Select Type
3. Enter Amount: "0" or negative
4. Click "Update"
5. **Expected:** Error message: "Utilization Amount must be greater than 0"

### Test 8D: Save with No Records
1. Clear all records from grid
2. Try to click "Save"
3. **Expected:** Button disabled or error: "No utilization records to save"

---

## Test Scenario 9: Cancel Operations

**Objective:** Verify cancel functionality works correctly

### Test 9A: Cancel Edit
1. Click on grid row to select
2. Click "Alter" to edit
3. Modify a field
4. Click "Cancel"
5. Confirmation: "Cancel current operation?"
6. Click "OK"
7. **Expected:** 
   - Form reverts to original values
   - Mode returns to "view"
   - Grid unchanged

### Test 9B: Cancel Add
1. Click "Add"
2. Enter data but don't click "Update"
3. Click "Cancel"
4. Confirmation: "Cancel current operation?"
5. Click "OK"
6. **Expected:**
   - Form clears
   - Selection resets
   - Mode returns to "view"

### Test 9C: Close from View Mode
1. When in view mode with data loaded
2. Click "Cancel"
3. **Expected:** Subwindow closes (message posted to parent)

---

## Test Scenario 10: Reload and Verification

**Objective:** Verify saved data persists and loads correctly

### Steps
1. After Test Scenario 7 (save successful)
2. Click "View" button
3. Grid refreshes with saved records
4. Verify each record shows correct data
5. Officer names display correctly (from mapping)

### Expected Results
- [x] All saved records load from database
- [x] SL No, dates, types, amounts correct
- [x] Officer names populated from loaded data
- [x] state.officerMap rebuilt from loaded records
- [x] state.nextSLNo calculated correctly for next add
- [x] No duplicate officer searches

---

## Test Scenario 11: Dropdown Population

**Objective:** Verify code table dropdown loads correctly

### Steps
1. Page loads (Test Scenario 1)
2. Check UtilizationType dropdown
3. Click to expand
4. Should show:
   - "--Select--" (placeholder)
   - "Stock" (or other codes)
   - Possibly "Shortages", "Damage", etc.

### Expected Results
- [x] Dropdown populated on page load
- [x] All codes from UtilizeTypeID table present
- [x] Option values match CodeID
- [x] Option text matches Description
- [x] Dropdown functions (can select, value changes form)

### Validation
```javascript
state.utilizationTypes.length > 0
document.getElementById('UtilizationType').options.length > 1
state.utilizationTypes[0].CodeID // Should match option value
```

---

## Error Scenarios & Recovery

### Scenario A: Service Not Available
**When:** Page loads but LoanUtilizationService not found

**What Happens:**
- Console warning: "LoanUtilizationService not available yet"
- User message: "Loan Utilization Service not available"

**Recovery:**
- Check: Service script loaded in parent (loan-maintenance.html line 469)
- Check: CoreApi available in parent window
- Refresh page

### Scenario B: Database Connection Error
**When:** Save fails due to database issue

**What Happens:**
- Console error logged
- User message: "Error saving records: [error message]"

**Recovery:**
- Check: Database server running
- Check: Stored procedures exist
- Verify: Network connectivity
- Retry save operation

### Scenario C: Invalid Officer ID
**When:** Officer search returns no results

**What Happens:**
- User message: "Officer not found"
- VerifiedBy field NOT updated

**Recovery:**
- Verify: Officer ID exists in database
- Check: Officer's ReportingBranchID matches
- Retry with different officer ID

### Scenario D: XML Serialization Error
**When:** Description contains special characters

**What Happens:**
- Console error: "XML special character not escaped"
- Save fails

**Recovery:**
- System should auto-escape (escapeXml function)
- If not: Check special chars in descriptions
- Avoid: &, <, >, ", '

---

## Performance Benchmarks

### Expected Load Times
- **Page Load:** < 2 seconds
- **Load Utilization Types:** < 1 second  
- **Officer Search:** < 2 seconds
- **Save Record:** < 2 seconds

### Resource Usage
- **Memory:** < 10 MB
- **Network Requests:** 3-4 requests per operation
- **DOM Elements:** < 500

---

## Logging & Debugging

### Key Console Logs to Verify
```javascript
// Page load:
[LoanUtilization] Initializing Loan Utilization module...
[LoanUtilization] Initializing...
[LoanUtilization] Parent data: {...}
[LoanUtilization] Loading data...
[LoanUtilization] Data loaded: {...}
[LoanUtilization] Loading utilization types...
[LoanUtilization] Utilization types loaded: [...]
[LoanUtilization] Initialization complete

// Add record:
[LoanUtilization] Add clicked
[LoanUtilization] Mode changed to: add

// Save:
[LoanUtilization] Save clicked - saving all records
[LoanUtilization] Data Saved Successfully
[LoanUtilization] Data loaded: {...}
```

### Network Inspector (DevTools → Network Tab)
1. Filter by XHR requests
2. Should see POST to `/api/OldAPI`
3. Request body contains form data and records
4. Response should have `success: true`

---

## Acceptance Criteria

✅ **MUST HAVE:**
- [x] Load existing records from database
- [x] Add new records with validation
- [x] Modify existing records
- [x] Delete records with confirmation
- [x] Save all records to database
- [x] Populate dropdown from code table
- [x] Search and select officers
- [x] Display officer names in grid
- [x] Validate required fields
- [x] Show success/error messages

✅ **SHOULD HAVE:**
- [x] Auto-increment SL numbers
- [x] Cache officer lookups
- [x] Pretty date formatting
- [x] Form field enabling/disabling
- [x] Button state management
- [x] Confirmation dialogs
- [x] Console logging for debugging

✅ **NICE TO HAVE:**
- [x] Date picker convenience button
- [x] Grid row highlighting
- [x] Empty state message
- [x] Responsive design
- [x] Comprehensive error messages

---

## Sign-Off

**Tested By:** _________________
**Date:** _________________
**Result:** ☐ PASS  ☐ FAIL

**Issues Found:**
1. ___________________________
2. ___________________________
3. ___________________________

**Notes:** _____________________________________

---

**All test scenarios must PASS before production deployment.**
