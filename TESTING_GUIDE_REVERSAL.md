# 🧪 Group Collection Reversal - Testing Guide

## Overview
This guide helps you test the Group Collection Reversal module implementation with dual API calls, form patching, and button wiring.

---

## 📁 Test Files Created

### 1. **test-reversal.html** - Automated Test Suite
- Location: `/modules/group-collection-reversal/test-reversal.html`
- Interactive test runner with visual results
- Tests service loading, API calls, form patching, and table display

### 2. **debug-helper.js** - Console Debugging Tool
- Location: `/modules/group-collection-reversal/debug-helper.js`
- Copy-paste into browser console for quick testing
- Provides `DEBUG_GCR` global object with test methods

---

## 🚀 Testing Methods

### Method 1: Automated Test Page

1. **Open Test Page**
   ```
   http://localhost:YOUR_PORT/modules/group-collection-reversal/test-reversal.html
   ```

2. **Click "Run All Tests"** button
   - Tests will run automatically
   - Results displayed with ✅ or ❌
   - Console output shown in real-time

3. **Individual Tests Available:**
   - ✅ Test 1: Service Loading
   - ✅ Test 2: API Call (Dual Request)
   - ✅ Test 3: Form Field Patching
   - ✅ Test 4: Table Display
   - ✅ Test 5: Button Wiring
   - ✅ Test 6: Receipt Selection

---

### Method 2: Manual Testing (Main Page)

1. **Open Main Module**
   ```
   http://localhost:YOUR_PORT/modules/group-collection-reversal/group-collection-reversal.html
   ```

2. **Open Browser Console** (F12)

3. **Check Service Loading**
   ```javascript
   console.log('TransactionService:', TransactionService);
   console.log('LookupService:', LookupService);
   ```

4. **Test Search Functionality**
   - Enter a Center ID or Scheme ID
   - Click search button
   - Watch console for API call logs
   - Verify both API calls are made:
     - `getGCReversalDetail`
     - `getGroupDefaultScheme`

5. **Verify Form Patching**
   - Check if Center ID and Scheme ID fields are populated
   - Check console for "📝 Patched..." messages

6. **Test Table Display**
   - Verify Receipt table shows data
   - Verify Receipt Details table shows data
   - Verify ClientWise Details table shows data

7. **Test Button Functionality**
   - Click View button → Should load/refresh data
   - Click a receipt row → Should highlight and select
   - Click Edit button → Should enable edit mode
   - Click Save button → Should reverse selected receipt
   - Click Cancel button → Should clear form

---

### Method 3: Console Debugging

1. **Open Main Module Page**

2. **Open Browser Console** (F12)

3. **Load Debug Helper**
   - Copy entire content of `debug-helper.js`
   - Paste into console
   - Press Enter

4. **Use Debug Commands**

   ```javascript
   // Show available commands
   DEBUG_GCR.help()

   // Check current state
   DEBUG_GCR.checkState()

   // Test dual API calls
   await DEBUG_GCR.testDualAPICalls()

   // Test form patching
   DEBUG_GCR.testFormPatching()

   // Test table rendering
   DEBUG_GCR.testTableRendering()

   // Simulate search
   DEBUG_GCR.simulateSearch('CENTER123', 'SCH456')

   // Run all tests
   await DEBUG_GCR.runAll()
   ```

---

## ✅ What to Verify

### 1. **Dual API Calls**
- [ ] Two separate API requests are made
- [ ] First call: `dbo.p_GetGCReversalDetail`
- [ ] Second call: `dbo.p_GetGroupDefaultScheme`
- [ ] Both responses are combined into `combinedData`
- [ ] Console shows both API request/response logs

### 2. **Form Field Patching**
- [ ] Center ID field populated from API response
- [ ] Scheme ID field populated from API response
- [ ] Fields support multiple naming conventions:
  - PascalCase: `CenterID`, `SchemeID`
  - camelCase: `centerId`, `schemeId`
  - snake_case: `center_id`, `scheme_id`
- [ ] Console shows "✓ Patched..." messages

### 3. **Table Display**
- [ ] Receipt table populated with rows
- [ ] Receipt Details table populated
- [ ] ClientWise Details table populated
- [ ] Amounts formatted as currency
- [ ] Tables handle different field name conventions
- [ ] Empty tables show "No records to display"

### 4. **Button Wiring**
- [ ] Search buttons trigger API calls
- [ ] View button loads/refreshes data
- [ ] Receipt rows are clickable
- [ ] Edit button requires selection
- [ ] Save button confirms and reverses
- [ ] Cancel button clears form
- [ ] All buttons show loading state
- [ ] Error messages display when appropriate

### 5. **Receipt Selection**
- [ ] Clicking row highlights it
- [ ] Selected receipt stored in state
- [ ] Selection required for Edit/Save
- [ ] Alert shows selected receipt ID
- [ ] Console shows selected data

---

## 🔍 Expected Console Output

### Successful Load:
```
🔄 Loading Group Collection Reversal dependencies...
✅ Services loaded successfully
🚀 Initializing Group Collection Reversal module...
🔗 Binding event listeners...
🔍 Loading reversal details...

🌐 API Request: getGCReversalDetail
  Request Data: {...}
  Timestamp: 2026-01-20T...

📡 API Response: getGCReversalDetail
  Success: true
  Code: 000
  Message: Success
  Data: {...}

🌐 API Request: getGroupDefaultScheme
  Request Data: {...}
  
📡 API Response: getGroupDefaultScheme
  Success: true
  Code: 000
  Message: Success
  Data: {...}

📝 Patching form fields...
✓ Patched centerIdField: CENTER123
✓ Patched schemeIdField: SCHEME456

📊 Displaying reversal data: {...}
✅ Displayed 3 receipt records
✅ Module initialized successfully
```

### Successful Selection:
```
📌 Selected receipt: {TscSerial: "TSC001", ...}
```

### Successful Save:
```
💾 Save button clicked
🌐 API Request: saveGCReversal
  Request Data: {CenterID: "...", SchemeID: "...", ...}
  
📡 API Response: saveGCReversal
  Success: true
  Message: Reversal completed successfully
```

---

## 🐛 Common Issues & Solutions

### Issue 1: Services Not Loading
**Symptom:** `TransactionService is not defined`

**Solution:**
- Check ServiceLoader script is loaded first
- Verify path: `../../assets/js/services/shared/serviceLoader.js`
- Check browser console for 404 errors

### Issue 2: Only One API Call Made
**Symptom:** Only seeing one API request in console

**Solution:**
- Verify TransactionService has both methods:
  - `getGCReversalDetail()`
  - `getGroupDefaultScheme()`
- Check network tab for both requests
- Ensure both calls are awaited in `loadReversalDetails()`

### Issue 3: Form Fields Not Patched
**Symptom:** Fields remain empty after API call

**Solution:**
- Check API response structure in console
- Verify field names match mapping configuration
- Check `patchFormFields()` function is called
- Look for "Patched..." console messages

### Issue 4: Tables Empty
**Symptom:** "No records to display" shown

**Solution:**
- Check API response has `Details`, `Receipts`, etc.
- Verify data structure: array vs object
- Check console for data arrays
- Verify flexible field mapping in display functions

### Issue 5: Buttons Not Working
**Symptom:** Clicking buttons does nothing

**Solution:**
- Check console for errors
- Verify button IDs match: `viewBtn`, `editBtn`, `saveBtn`, `cancelBtn`
- Ensure `bindEvents()` is called
- Check event listeners in Elements tab

---

## 📊 Test Scenarios

### Scenario 1: Initial Load
1. Open page
2. Watch console for service loading
3. Verify initial API calls (if auto-loaded)
4. Check tables display

### Scenario 2: Search by Center ID
1. Enter Center ID
2. Click search button
3. Verify both API calls made
4. Verify form fields patched
5. Verify tables populated

### Scenario 3: Search by Scheme ID
1. Enter Scheme ID
2. Click search button
3. Verify both API calls made
4. Verify form fields patched
5. Verify tables populated

### Scenario 4: View Receipt
1. Search for data
2. Click a receipt row
3. Verify row highlighted
4. Click View button
5. Verify console shows receipt details

### Scenario 5: Reverse Receipt
1. Search for data
2. Click a receipt row
3. Click Edit button (verify edit mode)
4. Click Save button
5. Confirm reversal
6. Verify API call made
7. Verify success message
8. Verify data refreshed

### Scenario 6: Cancel Operation
1. Search for data
2. Make changes
3. Click Cancel button
4. Verify form cleared
5. Verify mode reset

---

## 🎯 Success Criteria

All tests pass when:
- ✅ Both API calls execute successfully
- ✅ Form fields populated with correct data
- ✅ All three tables display data
- ✅ Receipt selection works
- ✅ All buttons trigger correct actions
- ✅ Error handling works (try invalid data)
- ✅ Loading states shown during operations
- ✅ Console shows detailed logs
- ✅ No JavaScript errors in console

---

## 📝 Testing Checklist

```
□ Open test-reversal.html
□ Run all automated tests
□ All tests show green ✅
□ Open main module page
□ Services load without errors
□ Search by Center ID works
□ Search by Scheme ID works
□ Both API calls visible in network tab
□ Form fields auto-populated
□ Receipt table shows data
□ Receipt Details table shows data
□ ClientWise table shows data
□ Row selection highlights receipt
□ View button shows receipt details
□ Edit button enables edit mode
□ Save button reverses receipt (with confirm)
□ Cancel button clears form
□ Console shows no errors
□ All console logs are informative
```

---

## 🔗 Quick Links

- Main Module: `/modules/group-collection-reversal/group-collection-reversal.html`
- Test Page: `/modules/group-collection-reversal/test-reversal.html`
- Debug Helper: `/modules/group-collection-reversal/debug-helper.js`
- Transaction Service: `/assets/js/services/transaction/transactionService.js`

---

## 📞 Debug Commands Quick Reference

```javascript
// In browser console after loading debug-helper.js

DEBUG_GCR.help()                          // Show all commands
DEBUG_GCR.checkState()                     // Check current state
await DEBUG_GCR.testDualAPICalls()         // Test both APIs
DEBUG_GCR.testFormPatching()               // Test field patching
DEBUG_GCR.testTableRendering()             // Test tables
DEBUG_GCR.simulateSearch('C123', 'S456')   // Fill search fields
await DEBUG_GCR.runAll()                   // Run all tests
```

---

**Happy Testing! 🎉**
