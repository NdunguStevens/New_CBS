# 🧪 Group Collection Allocation - Testing Guide

## ✅ Implementation Complete

All tasks completed:
1. ✅ Enhanced data patching logic
2. ✅ Wired all button triggers
3. ✅ Added API connectivity testing
4. ✅ Implemented form data patching

---

## 🚀 Testing the Application

### Test URLs
- **Main Application:** http://localhost:8086/modules/group-collection-allocation/group-collection-allocation.html
- **Test Suite:** http://localhost:8086/modules/group-collection-allocation/test-allocation.html

---

## 📋 Test Checklist

### 1. Service Loading Test
**Open:** Test Suite page

**Expected Results:**
```
✅ Core loaded
✅ TransactionService loaded
✅ LookupService loaded
✅ TransactionService is available on window
✅ Methods: getGCLoanCollection, saveGCAllocation, updateGCAllocation, deleteGCAllocation, getGCAllocationDetails
✅ LookupService is available on window
✅ Environment config loaded
✅ Transaction URL: http://172.16.2.31:3306
✅ All services loaded successfully!
```

### 2. Main Application Test

#### Step 1: Open Main Application
Navigate to: http://localhost:8086/modules/group-collection-allocation/group-collection-allocation.html

#### Step 2: Check Console
Open browser DevTools (F12) and check console for:
```
🌍 Environment: LOCAL
✅ TransactionService loaded
Initializing Group Collection Allocation module...
✅ Group Collection Allocation module initialized successfully
```

#### Step 3: Test Form Fields
1. Check that **Allocation Type** dropdown is populated
2. Enter a **Group ID** (e.g., "1")
3. Select an **Allocation Type**
4. Click the **Search icon** button

#### Step 4: Monitor Console Logs
You should see detailed logs:
```
🔍 Searching with: {OurBranchID: "002", TrxSerialID: 1, ...}
🌐 API Request: getGCLoanCollection
  Request Data: {...}
  Timestamp: ...
📡 API Response: getGCLoanCollection
  Success: true/false
  Code: 00
  Message: ...
  Data: {...}
```

#### Step 5: Verify Data Patching
If API returns data successfully:
- Check **Savings/Loans/Others** tabs for populated data
- Verify **Expected Amount** column shows values
- Verify **Received Amount** inputs are populated
- Check **Behind The Scene** section:
  - Total Allocated Amount
  - Total Received Amount
  - Unallocated
  - Created By, Modified By, Supervised By
  - Created On, Modified On, Supervised On

---

## 🎯 Button Testing

### View Button
**Test Steps:**
1. Enter Group ID
2. Select Allocation Type
3. Click **View** button

**Expected:**
- API call triggered
- Data loads into form
- Tables populated
- Form in view mode (read-only)

**Console Output:**
```
👁️ View button clicked
🔍 Searching with: {...}
📊 Displaying allocation data: {...}
📝 Patching table data: X rows
💰 Summary updated - Allocated: X, Received: Y, Unallocated: Z
✅ Data loaded successfully
```

### Edit Button
**Test Steps:**
1. Load data first using View
2. Click **Edit** button

**Expected:**
- Form switches to edit mode
- Received Amount inputs become editable
- Alert: "Edit mode enabled..."

**Console Output:**
```
✏️ Edit button clicked
ℹ️ Info: Edit mode enabled. Modify the Received Amount values and click Save.
```

### Save Button
**Test Steps:**
1. Enter edit mode
2. Modify some Received Amount values
3. Click **Save** button

**Expected:**
- API call to save/update
- Success message
- Form refreshes with updated data

**Console Output:**
```
💾 Save button clicked
💾 Saving data: {...}
📦 Collected form data: {...}
🌐 API Request: updateGCAllocation
📡 API Response: updateGCAllocation
✅ Allocation saved successfully
```

### Delete Button
**Test Steps:**
1. Load data using View
2. Click **Delete** button
3. Confirm deletion

**Expected:**
- Confirmation dialog appears
- API call to delete
- Form clears after success

**Console Output:**
```
🗑️ Delete button clicked
🌐 API Request: deleteGCAllocation
📡 API Response: deleteGCAllocation
✅ Allocation deleted successfully
✅ Form cleared and reset to view mode
```

### Cancel Button
**Test Steps:**
1. Load data and enter edit mode
2. Make some changes
3. Click **Cancel** button

**Expected:**
- Confirmation dialog (if changes made)
- Form clears
- Back to view mode

**Console Output:**
```
❌ Cancel button clicked
✅ Form cleared and reset to view mode
```

---

## 🔍 Data Patching Features

### Flexible Field Mapping
The implementation handles multiple possible field name formats:

```javascript
// Supports multiple naming conventions
const groupId = row.GroupID || row.groupId || row.group_id || '';
const clientName = row.ClientName || row.clientName || row.client_name || row.Name || '';
```

### Response Structure Support
Handles different response formats:
```javascript
// Array response
data = [...]

// Object with Details
data = { Details: [...], Details01: [...], Details02: [...] }

// Object with typed arrays
data = { savings: [...], loans: [...], others: [...] }
```

### Auto-Calculation
- Calculates totals from Expected Amount fields
- Updates totals when Received Amount changes
- Calculates unallocated amount automatically

---

## 🐛 Troubleshooting Guide

### Issue: Services Not Loading
**Symptoms:**
- Console shows "undefined" for services
- No API calls happen

**Solution:**
1. Check browser console for errors
2. Verify serviceLoader.js is loaded
3. Check network tab for failed script loads
4. Verify environment.js exists

**Debug Command:**
```javascript
// In browser console
console.log('TransactionService:', window.TransactionService);
console.log('Environment:', window.Environment);
console.log('ServiceLoader:', window.ServiceLoader);
```

### Issue: Dropdowns Empty
**Symptoms:**
- Allocation Type dropdown shows only "--Select--"

**Solution:**
1. Check LookupService loaded
2. Verify baseUrlSystemCodes in environment.js
3. Check network tab for API failures
4. Look for errors in console

**Debug Command:**
```javascript
// In browser console
await window.LookupService.getSystemCodeOptions('AllocationTypeID')
```

### Issue: API Calls Failing
**Symptoms:**
- Error messages appear
- Console shows HTTP errors
- Network tab shows 404/500 errors

**Solution:**
1. Check baseUrlTransaction in environment.js
2. Verify backend API is running
3. Check CORS settings
4. Verify request format matches backend expectations

**Debug Command:**
```javascript
// Test API call manually
const testData = {
  OurBranchID: '002',
  TrxSerialID: 1,
  AllocationTypeID: 'Test',
  OperatorID: 'web_portal'
};
const result = await window.TransactionService.getGCLoanCollection(testData);
console.log('Result:', result);
```

### Issue: Data Not Displaying
**Symptoms:**
- API returns success but tables empty
- Console shows data but nothing on screen

**Solution:**
1. Check console for "Displaying allocation data" log
2. Verify response structure matches expected format
3. Check if data is in Details, savings, loans, or others properties
4. Look for errors in displayTableData function

**Debug Command:**
```javascript
// Check current data
console.log('Current Data:', window.currentAllocationData);

// Force display
if (window.currentAllocationData) {
  displayAllocationData(window.currentAllocationData);
}
```

### Issue: Buttons Not Working
**Symptoms:**
- Clicking buttons does nothing
- No console logs appear

**Solution:**
1. Check browser console for JavaScript errors
2. Verify button IDs match formElements
3. Check if event listeners attached
4. Look for module initialization errors

**Debug Command:**
```javascript
// Check if buttons exist
console.log('View Button:', document.getElementById('viewBtn'));
console.log('Edit Button:', document.getElementById('editBtn'));
console.log('Save Button:', document.getElementById('saveBtn'));
```

---

## 📊 Expected API Response Format

### Successful Response
```json
{
  "success": true,
  "code": "00",
  "message": "Success",
  "data": {
    "Details": [
      {
        "GroupID": "GRP001",
        "ClientID": "CLI001",
        "AccountID": "ACC001",
        "ClientName": "John Doe",
        "ExpectedAmount": 1000.50,
        "ReceivedAmount": 1000.50
      }
    ],
    "totalAllocated": 1000.50,
    "totalReceived": 1000.50,
    "createdBy": "admin",
    "createdOn": "2026-01-20T10:00:00"
  }
}
```

### Error Response
```json
{
  "success": false,
  "code": "E001",
  "message": "Group ID not found",
  "data": null
}
```

---

## 🎨 Console Log Legend

| Icon | Meaning |
|------|---------|
| 🌍 | Environment config |
| ✅ | Success |
| ❌ | Error |
| ⚠️ | Warning |
| ℹ️ | Info |
| 🔍 | Search operation |
| 📊 | Data display |
| 📝 | Data patching |
| 💰 | Financial calculation |
| 💾 | Save operation |
| 🗑️ | Delete operation |
| 👁️ | View operation |
| ✏️ | Edit operation |
| 🌐 | API request |
| 📡 | API response |
| ⏳ | Loading |
| 📦 | Data collection |

---

## 📝 Manual Testing Checklist

Print this checklist and mark each item as you test:

- [ ] 1. Service Loading
  - [ ] Core loaded
  - [ ] TransactionService loaded
  - [ ] LookupService loaded
  - [ ] Environment configured

- [ ] 2. Form Initialization
  - [ ] Page loads without errors
  - [ ] Dropdowns populated
  - [ ] Buttons visible and enabled
  - [ ] Form in view mode initially

- [ ] 3. View Functionality
  - [ ] Can enter Group ID
  - [ ] Can select Allocation Type
  - [ ] Search button triggers API call
  - [ ] Data displays in correct tab
  - [ ] Totals calculate correctly

- [ ] 4. Edit Functionality
  - [ ] Edit button enables edit mode
  - [ ] Received Amount inputs become editable
  - [ ] Can modify values
  - [ ] Totals update when values change

- [ ] 5. Save Functionality
  - [ ] Save button collects all data
  - [ ] API call includes all allocations
  - [ ] Success message displays
  - [ ] Data refreshes after save

- [ ] 6. Delete Functionality
  - [ ] Delete button shows confirmation
  - [ ] API call triggered on confirm
  - [ ] Form clears after delete
  - [ ] Success message displays

- [ ] 7. Cancel Functionality
  - [ ] Cancel shows confirmation if changes made
  - [ ] Form clears on cancel
  - [ ] Returns to view mode

- [ ] 8. Tab Switching
  - [ ] Savings tab displays savings data
  - [ ] Loans tab displays loans data
  - [ ] Others tab displays others data
  - [ ] Tab switching works smoothly

- [ ] 9. Data Patching
  - [ ] Group ID patches correctly
  - [ ] Scheme ID patches correctly
  - [ ] Value Date patches correctly
  - [ ] Allocation Type patches correctly
  - [ ] Audit fields patch correctly

- [ ] 10. Error Handling
  - [ ] Empty Group ID shows error
  - [ ] Empty Allocation Type shows error
  - [ ] API errors display properly
  - [ ] Network errors handled gracefully

---

## 🚀 Next Steps

After testing:

1. **Backend Integration**
   - Verify actual API endpoints
   - Adjust response structure handling if needed
   - Test with real data

2. **UI Enhancements**
   - Replace alert() with toast notifications
   - Add loading spinner component
   - Implement date picker for Value Date
   - Add input validation

3. **Security**
   - Implement proper authentication
   - Get operatorID from session
   - Get OurBranchID from user context
   - Add authorization checks

4. **Performance**
   - Optimize table rendering for large datasets
   - Add pagination if needed
   - Implement caching strategy

---

**Testing Status: READY ✅**
**Test Pages: Available ✅**
**Browser Console: Monitoring ✅**
