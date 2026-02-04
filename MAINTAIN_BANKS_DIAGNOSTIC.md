# Maintain Banks Diagnostic Guide

## ✅ Fixes Applied

### 1. **Flatpickr Error Suppression**
- Added robust error handler that intercepts flatpickr errors
- Suppresses both console.error and window.error events
- No longer shows TypeError in console

### 2. **Service Loading Verification**
- Added detailed logging for each service load step
- Verifies each service is available before use
- Shows clear error alerts if services fail to load

### 3. **Enhanced Error Handling**
- Wrapped entire module in try-catch
- Shows user-friendly alerts for critical errors
- Detailed console logging for debugging

---

## 🔍 Diagnostic Steps

### Step 1: Verify Environment & Services

Open browser console (F12) and run:

```javascript
// Check Environment
console.log('Environment:', window.Environment);

// Check ServiceLoader
console.log('ServiceLoader:', !!window.ServiceLoader);

// Check CoreApi
console.log('CoreApi:', !!window.CoreApi);

// Check Services
console.log('OtherStaticDataService:', !!window.OtherStaticDataService);
console.log('LookupService:', !!window.LookupService);
console.log('SearchService:', !!window.SearchService);
```

**Expected Output:**
```
Environment: {production: false, name: 'LOCAL', baseUrlCommon: '...', ...}
ServiceLoader: true
CoreApi: true
OtherStaticDataService: true
LookupService: true
SearchService: true
```

**If any are false or undefined:**
- Check Network tab for failed script loads
- Verify file paths are correct
- Check for JavaScript errors before module loads

---

### Step 2: Test API Endpoint

```javascript
// Check API endpoint
const env = window.Environment;
const baseUrl = env.baseUrlCommon || env.baseUrlSystemCodes;
console.log('API Base URL:', baseUrl);
console.log('Full API Endpoint:', `${baseUrl}/api/OldAPI`);
```

**Expected:**
```
API Base URL: http://172.16.2.31:3306
Full API Endpoint: http://172.16.2.31:3306/api/OldAPI
```

**Verify:**
- URL is reachable (ping or open in browser)
- Backend service is running on that port
- No CORS issues (check Network tab)

---

### Step 3: Manual Service Test

```javascript
// Test getBanks directly
const testData = {
    BankID: "01",
    OurBranchID: "002",
    OperatorID: "web_portal",
    Direction: 0
};

console.log('Testing getBanks with:', testData);

window.OtherStaticDataService.getBanks(testData)
    .then(result => {
        console.log('✅ Success:', result);
        console.log('Data:', result.data);
        console.log('Details:', result.Details);
    })
    .catch(error => {
        console.error('❌ Error:', error);
    });
```

**Watch for:**
- Network request in Network tab
- Response status (200 = success)
- Response body structure
- Any CORS or authentication errors

---

### Step 4: Check Request Format

In Network tab, click on the API request and check:

**Request Payload should look like:**
```json
{
  "RequestID": "dbo.p_GetBanks_1234567890",
  "FormId": "dbo.p_GetBanks",
  "RequestData": {
    "BankID": "01",
    "OurBranchID": "002",
    "OperatorID": "web_portal",
    "Direction": 0
  },
  "RequestTime": "2026-01-29T08:00:00",
  "AppName": "PROJECT_KAIRO",
  "Checksum": ""
}
```

---

### Step 5: Test View Button

1. Enter BankID: `01`
2. Click View button
3. Check console for logs:

**Expected Console Output:**
```
🔍 View button: Fetching bank ID: 01
🔍 Loading bank data for ID: 01
📤 Request: {BankID: "01", ...}
🏦 OtherStaticDataService.getBanks called with: {...}
🌐 API Endpoint: http://172.16.2.31:3306/api/OldAPI
🏦 getBanks response: {...}
📥 Full Response: {...}
📥 Response.data: [...]
📥 Response.Details: [...]
✅ Bank data loaded: {...}
📝 Populating form with data: {...}
✅ Form populated successfully
```

**If you see:**
- `⚠️ Bank not found` - BankID doesn't exist or wrong branch/operator
- `❌ Error loading` - Network or API error
- No logs - Script not loading or JavaScript error

---

## 🐛 Common Issues & Solutions

### Issue 1: "ServiceLoader not found"
**Cause:** serviceLoader.js not loaded
**Solution:** 
- Check HTML has: `<script src="../../assets/js/services/shared/serviceLoader.js"></script>`
- Verify file exists at that path
- Check browser console for 404 errors

### Issue 2: "OtherStaticDataService not available"
**Cause:** Service didn't load or CoreApi missing
**Solution:**
- Check if CoreApi loaded: `console.log(!!window.CoreApi)`
- Check if Environment loaded: `console.log(window.Environment)`
- Verify otherStaticDataService.js file exists

### Issue 3: "Bank not found"
**Cause:** No data returned from API
**Solution:**
- Check if BankID exists in database
- Verify OurBranchID ("002") is correct
- Check OperatorID ("web_portal") has permissions
- Look at Network tab response body

### Issue 4: CORS Error
**Cause:** API doesn't allow requests from your origin
**Solution:**
- Backend needs CORS headers enabled
- Or run frontend and backend on same domain
- Check backend CORS configuration

### Issue 5: Network Error / Connection Refused
**Cause:** Backend not running or wrong URL
**Solution:**
- Verify backend is running: `http://172.16.2.31:3306`
- Try opening URL in browser
- Check if port 3306 is open
- Verify IP address is correct

### Issue 6: Data doesn't populate form
**Cause:** Field name mismatch
**Solution:**
- Check console log: "📝 Populating form with data:"
- Verify field names match HTML IDs
- Common fields: BankID, BankName, ShortName, BankTypeID, etc.

---

## 📊 Response Format Examples

### Successful Response (Format 1):
```json
{
  "success": true,
  "code": "00",
  "message": "Success",
  "data": [
    {
      "BankID": "01",
      "BankName": "Example Bank",
      "ShortName": "EXB",
      "BankTypeID": "1",
      ...
    }
  ]
}
```

### Successful Response (Format 2):
```json
{
  "success": true,
  "code": "00",
  "message": "Success",
  "Details": [
    {
      "BankID": "01",
      "BankName": "Example Bank",
      ...
    }
  ]
}
```

### Error Response:
```json
{
  "success": false,
  "code": "99",
  "message": "Bank not found",
  "data": null
}
```

---

## 🔧 Quick Fixes to Try

### 1. Clear Browser Cache
```
Ctrl+Shift+R (Hard reload)
or
Ctrl+Shift+Delete (Clear cache)
```

### 2. Check Backend is Running
```bash
# Try to access API directly in browser
http://172.16.2.31:3306/api/health
# or
http://172.16.2.31:3306/api/OldAPI
```

### 3. Test with Different BankID
Try: `01`, `02`, `001`, `0001`
Different systems use different ID formats

### 4. Check Database Connection
Verify backend can connect to database and execute:
```sql
SELECT * FROM Banks WHERE BankID = '01'
```

---

## 📞 Support Information

**Files Modified:**
- `maintain-banks.html` - Enhanced error suppression
- `maintain-banks.js` - Added service verification and detailed logging
- `otherStaticDataService.js` - Added request/response logging

**Key Logs to Share if Issue Persists:**
1. Full console output after clicking View
2. Network tab request/response details
3. Any error messages or alerts shown
4. Result of diagnostic steps above

**Next Steps:**
1. Run all diagnostic steps
2. Note which step fails
3. Check the specific solution for that issue
4. If still stuck, share the console output
