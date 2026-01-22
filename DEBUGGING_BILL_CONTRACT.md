# Product Bill Contract - Debugging Checklist

## ✅ Fixed Issues

1. **Button Selection** - Updated to find buttons by text content within `.cm-shell__action` elements
2. **Error Logging** - Added comprehensive console logging to track initialization and errors
3. **Error Handling** - Added try-catch wrapper around entire initialization

## 🔍 How to Debug

### Step 1: Open Browser Console
1. Open the product-bill-contract.html page
2. Press **F12** to open Developer Tools
3. Go to **Console** tab
4. Look for messages starting with 🚀 and ✓

### Step 2: Check Initialization Messages
You should see these messages in order:
```
🚀 Product Bill Contract page initializing...
📚 Loading core services...
✓ Core loaded
📚 Loading ProductBillContractService...
✓ ProductBillContractService loaded
📚 Loading LookupService...
✓ LookupService loaded
📚 Loading SearchService...
✓ SearchService loaded
✓ All services loaded successfully
ProductBillContractService: {getBillProduct: ƒ, createBillContract: ƒ, ...}
🎯 Initializing page...
✓ View button found and attached
✓ Save button found and attached
✓ Delete button found and attached
✓ Product search button found and attached
✓ Page initialization complete
```

### Step 3: Check Network Tab
1. Open **Network** tab in DevTools
2. Reload the page
3. Verify these scripts load successfully (status 200):
   - `/assets/js/services/shared/serviceLoader.js`
   - `/assets/js/pages/products/product-bill-contract.js`
   - `/assets/js/services/shared/coreApi.js`
   - `/assets/js/services/products/productBillContractService.js`
   - `/assets/js/services/shared/lookupService.js`
   - `/assets/js/services/shared/searchService.js`

### Step 4: Test View Button Click
1. Enter a Product ID in the ProductID field
2. Click **View** button
3. Watch the Console for:
   ```
   🔍 View button clicked
   📤 Sending request with ProductID: [your-id]
   📋 Request data: {BankID: "...", OurBranchID: "...", ...}
   ```
4. You should see either:
   - Success: `📥 Response: {success: true, data: {...}}`
   - Error: `❌ Error response: {success: false, message: "..."}`

## 🐛 Common Issues & Solutions

### Issue: "ProductBillContractService is not available"
**Solution:**
- Check that the service file exists: `/assets/js/services/products/productBillContractService.js`
- Verify the file name spelling (case-sensitive)
- Check Network tab to see if file loads without 404 error

### Issue: "View button not found"
**Solution:**
- Open Inspector (F12 → Inspector tab)
- Look for elements with class `cm-shell__action`
- Verify buttons exist with text "View", "Save", "Delete"
- Check if buttons are inside an iframe (if so, we need different approach)

### Issue: Click does nothing
**Solution:**
- Check Console for errors
- Verify button is found with "✓ View button found and attached"
- Try clicking button and watch Console for "🔍 View button clicked"
- If no message appears, button is not properly attached

### Issue: Network error / API call fails
**Solution:**
- Check that environment.js has correct `baseUrlProduct`
- Verify backend API endpoint: `/api/OldAPI` exists
- Check backend response format matches expected structure
- Check browser Console for full error message

## 📊 Request/Response Format

### Request Being Sent
```javascript
{
  RequestID: "dbo.p_GetBillProduct_[timestamp]",
  FormId: "dbo.p_GetBillProduct",
  RequestData: {
    BankID: "..." (from session),
    OurBranchID: "..." (from session),
    ProductID: "..." (user input),
    OperatorID: "..." (from session),
    Direction: 1
  },
  RequestTime: "2026-01-21 HH:MM:SS",
  AppName: "PROJECT_KAIRO",
  Checksum: ""
}
```

### Expected Response
```javascript
{
  success: true,
  code: "00",
  message: "Success",
  data: { /* bill product details */ }
}
```

## 🔧 Quick Fixes to Try

1. **Hard refresh the page**: Ctrl+Shift+R (or Cmd+Shift+R on Mac)
2. **Clear browser cache**: DevTools → Application → Cache Storage → Clear all
3. **Check session storage**: DevTools → Application → Session Storage
   - Verify `BankID`, `OurBranchID`, `OperatorID` are set
   - If not set, update the helper functions to use correct keys

## 📝 Session Storage Keys

The page looks for these values in session/local storage:
```javascript
BankID           // Used as bank identifier
OurBranchID      // Used as branch identifier (default: "002")
OperatorID       // Used as operator identifier (default: "web_portal")
```

If not set, default values are used. To set them, run in Console:
```javascript
sessionStorage.setItem('BankID', 'YourBankID');
sessionStorage.setItem('OurBranchID', '002');
sessionStorage.setItem('OperatorID', 'web_portal');
```

Then reload the page.

## 📞 Need More Help?

Share the output from the Console tab, especially:
1. Any red error messages
2. The initialization log messages
3. The request/response shown when clicking View button

This will help identify the exact issue.
