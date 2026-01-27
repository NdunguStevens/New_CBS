# Bill Inward/Outward Documentary Application - Data Load Testing Guide

## Overview
The Load button and auto-load functionality have been implemented for the Bill Inward/Outward Documentary Application. The system now automatically loads application data when you:
1. Click the "Load" button next to ApplicationID
2. Press Enter while in the ApplicationID field
3. Tab out of (blur) the ApplicationID field
4. Change the ApplicationID field

## Testing Steps

### Step 1: Prerequisites
- Ensure you have a valid ApplicationID from your Bill Account Application data
- The system requires these parameters to be available:
  - ApplicationID (required)
  - BranchID (optional, defaults to "0101")
  - OperatorID (from session)

### Step 2: Open the Form
1. Navigate to: **Bill Inward/Outward Documentary Application**
2. The form should load with an empty header section containing:
   - Branch ID (with search button)
   - Bill Reference No
   - **Application ID (with Load button)**
   - Bill No
   - Client ID
   - Account ID
   - Account Product ID
   - LC/PO Reference No

### Step 3: Test Data Load - Method 1 (Load Button)
1. In the header section, locate the "Application ID" field
2. Enter a valid ApplicationID (e.g., "1001")
3. Click the blue **Load** button next to the ApplicationID field
4. **Expected Result:**
   - Toast message appears: "Retrieving data..."
   - After 1-2 seconds: "Data retrieved successfully." appears
   - Form fields populate with the application data:
     - HeaderBranchID, HeaderBranchName
     - HeaderClientID, HeaderClientName
     - HeaderAccountID, HeaderAccountName
     - HeaderAccountProductID, HeaderAccountProductName
     - BillNo, BillReferenceNo, Amount, BillDate, etc.

### Step 4: Test Data Load - Method 2 (Auto-Load on Enter)
1. Clear the Application ID field
2. Enter a different valid ApplicationID
3. Press the **Enter** key while the ApplicationID field is active
4. **Expected Result:** Same as Method 1

### Step 5: Test Data Load - Method 3 (Auto-Load on Tab Out)
1. Clear the Application ID field
2. Enter a different valid ApplicationID
3. Press **Tab** key or click another field (blur event)
4. **Expected Result:** Same as Method 1

### Step 6: Verify Populated Fields
Check that these fields are populated with correct data:

#### Header Section (Always populated)
- [ ] HeaderBranchID - Branch ID from application
- [ ] HeaderBranchName - Branch name (auto-resolved)
- [ ] HeaderApplicationID - The ApplicationID you entered
- [ ] HeaderClientID - Client ID from application
- [ ] HeaderClientName - Client name
- [ ] HeaderAccountID - Account ID from application
- [ ] HeaderAccountName - Account name
- [ ] HeaderAccountProductID - Product ID
- [ ] HeaderAccountProductName - Product name

#### Bill Section
- [ ] BillNo - Bill number
- [ ] BillReferenceNo - Bill reference
- [ ] Amount - Bill amount

#### Application Tab Fields (if data exists)
- [ ] BillTypeID - Type of bill
- [ ] CurrencyID - Currency code
- [ ] LocalAmount - Local currency amount
- [ ] BillDate - Date of bill
- [ ] ExpiryDueDate - Due date
- [ ] InterestRate - Interest rate percentage
- [ ] ApplicationRemarks - Any remarks

## Error Handling & Troubleshooting

### Symptom: "Service not available" Toast
**Possible Causes:**
- BillAccountService not loaded
- Dependencies not ready
**Solution:**
- Wait a moment and try again
- Check browser console (F12 → Console tab) for errors

### Symptom: "Please enter an Application ID" Toast
**Possible Causes:**
- ApplicationID field is empty
**Solution:**
- Enter a valid ApplicationID in the field

### Symptom: "No data found for Application ID: xxxx" Toast
**Possible Causes:**
- ApplicationID doesn't exist
- ApplicationID is from a different branch
- User doesn't have permission to view this application
**Solution:**
- Verify the ApplicationID is correct
- Check that you're in the correct branch
- Use the search button to find valid applications

### Symptom: Form fields not populated even after "success" toast
**Possible Causes:**
- Response data structure doesn't match expected format
- Fields in the form have different names than expected
**Solution:**
1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Look for "[BillInwardOutwardDocApp]" log messages
4. Check the "Response data keys" to see what fields are available
5. Note any "Fields in response but no matching form inputs" warnings

## Browser Console Debugging

For detailed debugging information, open the browser console (F12 → Console tab) and look for:

```
[BillInwardOutwardDocApp] ========== onLoadBillApplication START ==========
[BillInwardOutwardDocApp] Final payload to send: {ApplicationID, OperatorID, Direction, OurBranchID, BankID}
[BillInwardOutwardDocApp] API response status: true/false
[BillInwardOutwardDocApp] Response data keys: [list of available fields]
[BillInwardOutwardDocApp] Found ApplicationID: true/false
[BillInwardOutwardDocApp] ✓ Form populated
[BillInwardOutwardDocApp] ========== onLoadBillApplication END ==========
```

## Field Mapping Reference

The system maps the following response fields to form fields:

| Response Field | Form Field(s) |
|---|---|
| ApplicationID | HeaderApplicationID |
| BranchID, OurBranchID | HeaderBranchID |
| BranchName, OurBranchName | HeaderBranchName |
| ClientID | HeaderClientID |
| ClientName | HeaderClientName |
| AccountID | HeaderAccountID |
| AccountName | HeaderAccountName |
| ProductID | HeaderAccountProductID |
| ProductName | HeaderAccountProductName |
| BillNo | BillNo |
| BillReferenceNo | BillReferenceNo |
| Amount | Amount |
| BillDate | BillDate |
| DueDate, ExpiryDate | ExpiryDueDate |
| InterestRate | InterestRate |
| Remarks, ApplicationRemarks | ApplicationRemarks |
| ApplicationStatus, BDAplnStatusID, BDApplnStatusID | ApplicationStatus |

## Implementation Details

### Load Button Location
File: `bill-inward-outward-documentary-application.html` (Line ~136)
```html
<button type="button" id="btn-load-bill-application" class="btn btn-primary">
  <i class="bi bi-download"></i> Load
</button>
```

### Data Retrieval Function
File: `bill-inward-outward-documentary-application.js`
- Function: `onLoadBillApplication()`
- Service: `BillAccountService.getBillApplication()` or `BillAccountService.getAccountApplication()`
- Stored Procedure: `dbo.p_GetBillApplication`

### Event Listeners
The ApplicationID field has three event listeners:
1. `click` on Load button → calls `onLoadBillApplication()`
2. `change` event on ApplicationID field → calls `onLoadBillApplication()`
3. `blur` event on ApplicationID field → calls `onLoadBillApplication()`
4. `keydown` (Enter key) on ApplicationID field → calls `onLoadBillApplication()`

## Support Information

For issues or unexpected behavior:
1. Check the console logs (F12 → Console)
2. Verify the ApplicationID exists and is valid
3. Ensure dependencies are loaded (check for "[BillInwardOutwardDocApp] Dependencies loaded" message)
4. Contact support with:
   - The ApplicationID you're trying to load
   - Complete console output from the error
   - Browser and OS information
