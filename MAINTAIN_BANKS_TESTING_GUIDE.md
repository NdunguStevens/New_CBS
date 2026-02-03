# Maintain Banks - Testing Guide

## 🧪 Test Setup Complete!

The Maintain Banks form has been fully patched and wired with debugging capabilities.

## 📁 Files Modified

1. **otherStaticDataService.js** - Service layer with Banks CRUD operations
2. **maintain-banks.js** - Form logic with enhanced logging and debugging
3. **maintain-banks.html** - Production form
4. **test-maintain-banks.html** - Standalone test page with test controls

---

## 🚀 How to Test

### Option 1: Test Page (Recommended for Initial Testing)

1. Open the test page directly in your browser:
   ```
   file:///c:/Users/clara.wanjiru/Desktop/Kairo/kairo/public/modules/static-data/test-maintain-banks.html
   ```

2. Or use the static server if you have one running:
   ```
   http://localhost:PORT/modules/static-data/test-maintain-banks.html
   ```

3. The test page includes:
   - **Test Control Panel** (top-right) with quick action buttons
   - **Live console log** showing all operations
   - **All form functionality** from the main page

### Option 2: Through Dashboard (Production)

1. Open: `public/dashboard.html`
2. Navigate to: **Static Data** module
3. Open: **Maintain Banks** modal
4. Open browser console (F12) to see detailed logs

---

## 🔍 Testing Scenarios

### 1. **Fetch Existing Bank**

**Test Page:**
- Enter a Bank ID (e.g., "01", "02") in the test input
- Click "🔍 Fetch Bank"
- Check console for request/response
- Verify form populates with data

**Manual:**
```javascript
MaintainBanksDebug.testFetch('01')
```

**Expected Result:**
- ✅ Status message: "Bank data loaded successfully"
- ✅ Form fields populated
- ✅ Behind-the-scene fields show audit data
- ✅ Console shows: Request → Response → Populated

### 2. **Add New Bank**

**Steps:**
1. Click "➕ Add" button (or test panel button)
2. Form should be enabled and cleared
3. Fill in the form:
   - Bank ID: `TEST001`
   - Short Name: `TST`
   - Bank Name: `Test Bank Limited`
   - Type: Select from dropdown
   - Credit Rating: `AAA`
4. Click "💾 Save"

**Or use test shortcut:**
```javascript
MaintainBanksDebug.populateTestData()
MaintainBanksDebug.setMode('add')
// Then click Save button
```

**Expected Result:**
- ✅ Form validation passes
- ✅ Save request sent
- ✅ Success message displayed
- ✅ Data reloaded and form switches to view mode

### 3. **Edit Existing Bank**

**Steps:**
1. Fetch a bank (see scenario 1)
2. Click "✏️ Edit" button
3. Modify some fields (e.g., Credit Rating)
4. Click "💾 Save"

**Expected Result:**
- ✅ Bank ID field disabled during edit
- ✅ Changes saved successfully
- ✅ Data reloaded with updates

### 4. **Delete Bank**

**Steps:**
1. Fetch a bank
2. Click "🗑️ Delete" button
3. Confirm deletion

**Console Command:**
```javascript
MaintainBanksDebug.testDelete()
```

**Expected Result:**
- ✅ Confirmation dialog appears
- ✅ Delete request sent
- ✅ Success message shown
- ✅ Form cleared

### 5. **Search Functionality**

**Bank Search:**
1. Enter partial bank ID or name in Bank ID field
2. Click search icon (🔍)
3. First matching result loads

**Client Search:**
1. Enter partial client ID or name in Client ID field
2. Click search icon (🔍)
3. First matching result populates

---

## 🐛 Debug Tools

### Available in Browser Console

```javascript
// Get current mode (view/add/edit)
MaintainBanksDebug.getCurrentMode()

// Get current bank data
MaintainBanksDebug.getCurrentData()

// Fetch specific bank
MaintainBanksDebug.testFetch('01')

// Get form data as object
MaintainBanksDebug.getFormData()

// Populate test data
MaintainBanksDebug.populateTestData()

// Switch modes
MaintainBanksDebug.setMode('add')
MaintainBanksDebug.setMode('edit')
MaintainBanksDebug.setMode('view')

// Trigger save
MaintainBanksDebug.testSave()

// Trigger delete
MaintainBanksDebug.testDelete()
```

---

## 📊 What to Monitor

### Console Logs (F12)

Look for these emoji indicators:
- 🏦 - Module loaded
- 🔍 - Loading data
- 📤 - Request being sent
- 📥 - Response received
- ✅ - Success operation
- ❌ - Error occurred
- ⚠️ - Warning
- 🗑️ - Deleting
- 💾 - Saving
- 📝 - Populating form

### Network Tab (F12 → Network)

Monitor these requests:
- **GetBanks** - Fetch operation
- **AddEditBank** - Save operation
- **DeleteBank** - Delete operation

Check:
- ✅ Request payload matches expected format
- ✅ Response status is 200
- ✅ Response has `success: true`

---

## ✅ Test Checklist

- [ ] **Service Loaded**: Console shows "🏦 Maintain Banks Module Loaded"
- [ ] **Dropdowns Loaded**: Type dropdown populated with bank types
- [ ] **Fetch Works**: Can load existing bank by ID
- [ ] **Form Populates**: All fields fill correctly
- [ ] **Add Mode**: Form enables and clears
- [ ] **Add Validation**: Empty fields show error
- [ ] **Add Save**: New bank creates successfully
- [ ] **Edit Mode**: Form enables, Bank ID disabled
- [ ] **Edit Save**: Changes persist
- [ ] **Delete**: Bank removes successfully
- [ ] **Bank Search**: Search icon finds banks
- [ ] **Client Search**: Search icon finds clients
- [ ] **Status Messages**: All actions show feedback
- [ ] **Behind-the-Scene**: Audit fields populate

---

## 🔧 Troubleshooting

### Services Not Loading

**Check:**
```javascript
// Should all return true/object
!!window.ServiceLoader
!!window.CoreApi
!!window.OtherStaticDataService
!!window.LookupService
!!window.SearchService
```

**Fix:** Ensure environment.js and serviceLoader.js are loaded first

### Dropdowns Empty

**Check console for:** "Error loading dropdowns"

**Verify:**
- `baseUrlSystemCodes` in environment.js is correct
- Network request to system codes API succeeds
- CodeID "BankTypeID" exists in backend

### API Calls Failing

**Check:**
1. Network tab for failed requests
2. Console for error details
3. `Environment.baseUrlCommon` is correct
4. Backend API is running

**Verify Request Format:**
```javascript
{
  "RequestID": "dbo.p_GetBanks",
  "FormId": "dbo.p_GetBanks",
  "RequestData": { ... },
  "RequestTime": "01/29/2026 08:58:34",
  "AppName": "PROJECT_KAIRO",
  "Checksum": ""
}
```

### Form Not Updating

**Check:**
1. Current mode: `MaintainBanksDebug.getCurrentMode()`
2. Current data: `MaintainBanksDebug.getCurrentData()`
3. Console for population errors

---

## 📸 Expected Test Results

### Successful Fetch
```
🔍 Loading bank data for ID: 01
📤 Request: {BankID: "01", OurBranchID: "002", ...}
📥 Response: {success: true, data: [...]}
✅ Bank data loaded: {BankID: "01", BankName: "..."}
📝 Populating form with data: {...}
✅ Form populated successfully
```

### Successful Save
```
💾 Saving bank...
📤 Form data to save: {BankID: "TEST001", ...}
📥 Save response: {success: true, ...}
✅ Bank saved successfully
🔍 Loading bank data for ID: TEST001
...
```

### Successful Delete
```
🗑️ Deleting bank: TEST001
📤 Delete request: {BankID: "TEST001", ...}
📥 Delete response: {success: true}
✅ Bank deleted successfully
```

---

## 🎯 Next Steps

After successful testing:
1. ✅ Test all CRUD operations
2. ✅ Verify data persists in database
3. ✅ Test edge cases (empty fields, special characters)
4. ✅ Test search with various inputs
5. ✅ Test navigation to sub-sections (Bank Limit, Signatories)
6. 🚀 Deploy to production

---

## 🆘 Need Help?

All operations are logged to console with clear emoji indicators. If something fails:

1. Open browser console (F12)
2. Look for ❌ error messages
3. Check Network tab for failed requests
4. Use debug commands to inspect state
5. Review request/response payloads

**Happy Testing! 🎉**
