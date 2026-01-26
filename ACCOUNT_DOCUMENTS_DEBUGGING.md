# Account Documents Search Functionality - Debugging Guide

## Problem
The search functionality on the Account Documents form is not working when clicking the View button.

## Quick Fixes Applied

### 1. **Response Data Extraction**
The code now handles multiple response structures from the API:
- `Details02` (Overdraft API style)
- `Details` array (Standard format)
- Direct array response
- Direct object response

### 2. **Console Logging**
Enable browser DevTools (F12) to see detailed logs:

```
[AccountDocuments] Initialized with state: {...}
[AccountDocuments] AccountService available: true
[AccountDocuments] Service methods: { getAccountDocuments: true, addEditAccountDocuments: true }
[AccountDocuments] Calling getAccountDocuments with: { DocumentID: "...", Direction: 0 }
[AccountDocuments] Response: {...}
[AccountDocuments] Binding data to form: {...}
```

## Debugging Steps

### Step 1: Check Service Loading
Open Browser DevTools (F12) and check Console tab for:
```
[AccountDocuments] AccountService available: true
```

**If false**: The AccountService script is not loaded. Check:
- Is `public/assets/js/services/Account/AccountService.js` being loaded in the HTML?
- Are dependencies (CoreApi, Environment) loaded before AccountService?

### Step 2: Enter a Document ID
1. Open the Account Documents form
2. Enter a Document ID in the first field (e.g., "DOC001")
3. Click **View** button

### Step 3: Check API Request
In DevTools Console, you should see:
```
[AccountDocuments] Calling getAccountDocuments with: { DocumentID: "DOC001", Direction: 0 }
```

**If not shown**: The View button click handler isn't working.

### Step 4: Check API Response
You should see:
```
[AccountDocuments] Response: { success: true, data: {...}, ...}
```

**If `success: false`**:
- Check the `message` field for the error
- Common errors:
  - "Record not found" - Document ID doesn't exist
  - "Service unavailable" - AccountService methods missing

**If response shows `Details02` but no data**:
```javascript
// Check in DevTools:
response.data.Details02  // Should be an array with documents
```

### Step 5: Verify Data Binding
You should see:
```
[AccountDocuments] Binding data to form: { DocumentID: "DOC001", DocumentTypeID: "...", ... }
```

**If form fields don't populate**: Check field ID mapping in the code:
- `documentId` → should bind DocumentID
- `documentType` → should bind DocumentTypeID
- `documentClass` → should bind DocumentClassID
- etc.

## Common Issues & Solutions

### Issue 1: "AccountService not available"
**Cause**: AccountService script not loaded
**Solution**: 
```html
<!-- In account-documents.html, ensure these scripts are loaded: -->
<script src="../../assets/js/services/shared/coreApi.js"></script>
<script src="../../assets/js/services/Account/AccountService.js"></script>
```

### Issue 2: "Enter Document ID to view"
**Cause**: Document ID field is empty when View is clicked
**Solution**:
1. Enter a Document ID in the first input field
2. Make sure it's not whitespace-only
3. Click View button

### Issue 3: "Record not found"
**Cause**: Document ID doesn't exist in database
**Solution**:
1. Verify the Document ID exists
2. Check database for: `p_GetAccountDocuments` procedure
3. Ensure you have read permissions

### Issue 4: API response has data but form doesn't populate
**Cause**: Field ID mismatch or response structure changed
**Solution**:
1. Check console log: `[AccountDocuments] Response: {...}`
2. Compare field IDs with response field names
3. Update mapping in `bindFormData()` function if needed

## Testing the Fix

### Manual Test:
1. Open DevTools (F12)
2. Go to Account Documents form
3. Enter valid Document ID
4. Click View button
5. Check Console for logs
6. Verify form fills with data

### Console Check:
```javascript
// In DevTools Console, type:
window.AccountService
// Should show the service object with methods

// Check if service method works:
window.AccountService.getAccountDocuments({ DocumentID: "TEST" })
  .then(r => console.log(r))
```

## Response Structure Examples

### Success Response with Details02:
```javascript
{
  success: true,
  data: {
    Details: [...],
    Details02: [
      {
        DocumentID: "DOC001",
        DocumentTypeID: "IDENTITY",
        ReceivedBy: "USER1",
        ReceivedDate: "2026-01-15",
        ImageID: 5,
        LocationID: "VAULT_A",
        Remarks: "Clear copy",
        CreatedBy: "USER1",
        CreatedOn: "2026-01-10T10:00:00"
      }
    ]
  }
}
```

### Success Response with Details Array:
```javascript
{
  success: true,
  data: {
    Details: [
      {
        DocumentID: "DOC001",
        DocumentTypeID: "IDENTITY",
        ...data fields...
      }
    ]
  }
}
```

## Field Mapping Reference

| HTML Field ID | Response Property | Description |
|---|---|---|
| documentId | DocumentID | Document identifier |
| documentType | DocumentTypeID | Type of document |
| documentClass | DocumentClassID | Document classification |
| receivedBy | ReceivedBy | User who received it |
| receivedDate | ReceivedDate | Date document received |
| location | LocationID | Storage location |
| documentImage | DocumentImage | Image path |
| remarks | Remarks | Additional notes |
| createdBy | CreatedBy | Creation user |
| createdOn | CreatedOn | Creation date/time |
| modifiedBy | ModifiedBy | Last modified user |
| modifiedOn | ModifiedOn | Last modified date/time |
| supervisedBy | SupervisedBy | Supervision user |
| supervisedOn | SupervisedOn | Supervision date/time |

## Browser Console Commands for Testing

```javascript
// Check if AccountService is loaded
console.log(window.AccountService ? "✓ Loaded" : "✗ Not loaded");

// Test API call directly
window.AccountService.getAccountDocuments({ DocumentID: "TEST123", Direction: 0 })
  .then(result => {
    console.log("Success:", result.success);
    console.log("Message:", result.message);
    console.log("Data:", result.data);
  })
  .catch(err => console.error("Error:", err));

// Check form elements
console.log("View button:", document.querySelector('[data-action="view"]'));
console.log("DocumentID field:", document.getElementById("documentId"));

// Check state
console.log("Edit mode:", document.querySelector('.acd-window')?.__accountDocsState?.editMode);
```

## Next Steps if Problem Persists

1. **Check API Endpoint**: Verify the backend API is responding
   - Open DevTools Network tab
   - Click View button
   - Check if POST request is made to `/api/OldAPI`
   - Check response status and body

2. **Check Database**: Verify stored procedure `p_GetAccountDocuments` exists
   - Run in SQL: `SELECT * FROM INFORMATION_SCHEMA.ROUTINES WHERE ROUTINE_NAME = 'p_GetAccountDocuments'`

3. **Check Permissions**: Ensure user has execute permission on stored procedure
   - Check with DBA

4. **Enable Detailed Logging**: Add more logging in the code
   - See Commit: 7b3fc3d for current logging points

## File Location
`public/modules/account-maintenance/DataEntry/account-documents.js`

## Related Files
- `public/assets/js/services/Account/AccountService.js` - Service definition
- `public/assets/js/services/shared/coreApi.js` - API wrapper
- `public/modules/account-maintenance/DataEntry/account-documents.html` - Form structure
