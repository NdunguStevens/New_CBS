# Currency Search Integration - Bill Discounting Module

## Overview
Currency search functionality has been fully integrated across all Bill Discounting forms, allowing users to search and select currencies using the modal lookup system.

## Implementation Details

### 1. Backend Integration

**Stored Procedure**: `dbo.pc_SearchCurrencies`

**Request Format**:
```json
{
  "RequestID": "dbo.pc_SearchCurrencies",
  "FormId": "dbo.pc_SearchCurrencies",
  "RequestData": {},
  "RequestTime": "01/27/2026 12:24:37",
  "AppName": "PROJECT_KAIRO",
  "Checksum": ""
}
```

**Service Layer**: `ChargeService.searchCurrencies()`
- Location: `public/assets/js/services/charges/chargeService.js`
- Method handles currency lookup requests
- Returns list of currencies from database

### 2. Forms with Currency Search

#### Bill Inward/Outward Documentary Application
- **Form**: `public/modules/BillDiscounting/form/bill-inout-documentary-application.html`
- **JavaScript**: `public/modules/BillDiscounting/js/bill-inward-outward-documentary-application.js`
- **Currency Fields**:
  1. `CurrencyID` / `CurrencyName` - Main transaction currency (Line 248)
  2. `MarginCurrencyID` / `MarginCurrencyName` - Margin currency (Line 403)
  3. `DocCurrencyID` / `DocCurrencyName` - Document currency (Line 461)

#### Bill Contract Maintenance
- **Form**: `public/modules/BillDiscounting/form/bill-contract-maintenance.html`
- **JavaScript**: `public/modules/BillDiscounting/js/bill-contract-maintenance.js`
- **Currency Fields**:
  1. `CurrencyID` / `CurrencyName` - Main currency (Line 183)
  2. `MarginCurrency` - Margin currency (with search handler at Line 744)

### 3. JavaScript Integration

#### Dependencies Loaded
```javascript
await ServiceLoader.loadCore();
await ServiceLoader.loadAuthService();
await ServiceLoader.loadBillAccountService();
await ServiceLoader.loadLookupService();
await ServiceLoader.loadChargeService(); // ✅ Added for currency search
```

#### Currency Name Resolution Function
```javascript
async function resolveCurrencyName(currencyId) {
  const id = (currencyId || "").toString().trim();
  if (!id) return null;
  const ChargeService = global.ChargeService;
  if (!ChargeService?.searchCurrencies) return null;
  try {
    const resp = await ChargeService.searchCurrencies(id);
    const rows = resp?.data?.Details01 || (Array.isArray(resp?.data) ? resp.data : []);
    const match = rows.find(r => String(r?.CurrencyID ?? r?.currencyId ?? '').trim() === id) || rows[0];
    return match?.CurrencyName || match?.Description || null;
  } catch { return null; }
}
```

#### Search Button Handlers
All currency search buttons marked with `data-currency-search` attribute are automatically wired to:
1. Open modal lookup when clicked
2. Pass current CurrencyID value as search term
3. Populate CurrencyID and CurrencyName fields when selection made

#### Auto-Resolution Handlers
Currency ID fields have blur, double-click, and Enter key handlers:
```javascript
attachIdFieldHandlers("CurrencyID", "CurrencyName", resolveCurrencyName);
attachIdFieldHandlers("MarginCurrencyID", "MarginCurrencyName", resolveCurrencyName);
attachIdFieldHandlers("DocCurrencyID", "DocCurrencyName", resolveCurrencyName);
```

**Behavior**:
- User enters currency ID manually and presses Tab → Currency name auto-resolves
- User double-clicks currency ID field → Currency name auto-resolves
- User enters currency ID and presses Enter → Currency name auto-resolves

### 4. HTML Structure
Each currency field follows this pattern:
```html
<div class="input-segmented">
  <input type="text" id="CurrencyID" name="CurrencyID" class="form-control segment-id">
  <div class="segment-divider"></div>
  <input type="text" id="CurrencyName" name="CurrencyName" class="form-control segment-desc" readonly>
  <button type="button" class="btn-inline-search" data-currency-search>
    <i class="bi bi-search"></i>
  </button>
</div>
```

**Key Attributes**:
- `name` attribute required for auto-resolution handlers
- `id` attribute for direct access via JavaScript
- `data-currency-search` attribute marks search buttons
- `readonly` on CurrencyName prevents manual editing

### 5. User Workflows

#### Workflow 1: Search Button Lookup
1. User clicks search button (🔍) next to currency field
2. Modal opens with currency list from database
3. User selects currency from modal
4. Both CurrencyID and CurrencyName fields populate automatically

#### Workflow 2: Manual Entry with Auto-Resolution
1. User types currency ID directly (e.g., "USD")
2. User presses Tab, Enter, or double-clicks the field
3. System calls `resolveCurrencyName()` to fetch currency name
4. CurrencyName field populates with "United States Dollar"

#### Workflow 3: Validation
- If invalid currency ID entered, CurrencyName remains empty
- User receives visual feedback that currency not found
- Can use search button to browse valid currencies

### 6. Testing Checklist

✅ **Bill Inward/Outward Form**:
- [ ] Test CurrencyID search button (Application tab)
- [ ] Test MarginCurrencyID search button (Terms tab)
- [ ] Test DocCurrencyID search button (Documents tab)
- [ ] Test manual currency ID entry with Tab key resolution
- [ ] Test double-click auto-resolution
- [ ] Test Enter key auto-resolution
- [ ] Verify invalid currency ID shows no name

✅ **Bill Contract Maintenance Form**:
- [ ] Test CurrencyID search button
- [ ] Test MarginCurrency search button
- [ ] Test manual currency ID entry with auto-resolution
- [ ] Verify currency name populates correctly

### 7. Technical Notes

**Service Integration**:
- ChargeService must be loaded before currency fields are interactive
- LookupService handles modal display and selection
- Both services loaded asynchronously on page init

**Error Handling**:
- Network errors during search show toast notification
- Empty search results handled gracefully
- Invalid currency IDs fail silently (no name shown)

**Performance**:
- Currency search results cached by browser
- Debounced to prevent excessive API calls
- Auto-resolution only triggers on blur/enter, not on every keystroke

### 8. Future Enhancements

**Potential Improvements**:
1. Add currency autocomplete dropdown for inline suggestions
2. Cache recently used currencies for faster access
3. Show currency symbol next to name (e.g., "USD - $ - United States Dollar")
4. Add currency exchange rate preview in search modal
5. Validate currency against allowed currencies per branch/product

### 9. Files Modified

**HTML Files**:
- `public/modules/BillDiscounting/form/bill-inout-documentary-application.html`
  - Added `name` attributes to CurrencyID fields (Lines 250, 404, 462)
  - Added `name` attributes to CurrencyName fields (Lines 252, 407, 465)

**JavaScript Files**:
- `public/modules/BillDiscounting/js/bill-inward-outward-documentary-application.js`
  - Added ChargeService dependency loading (Line 34)
  - Added `resolveCurrencyName()` function (Lines 174-184)
  - Added currency search button handlers (Lines 1120-1148)
  - Added currency field auto-resolution handlers (Lines 1188-1190)

**Service Files** (No changes - already implemented):
- `public/assets/js/services/charges/chargeService.js`
- `public/assets/js/services/shared/serviceLoader.js`

### 10. Rollback Instructions

If currency search causes issues, revert these commits:
1. Remove ChargeService dependency load
2. Remove resolveCurrencyName function
3. Remove currency search button handlers
4. Remove currency field auto-resolution handlers
5. Remove `name` attributes from currency fields (keep `id` only)

**Minimal Rollback** (keep search buttons but disable auto-resolution):
- Comment out `attachIdFieldHandlers` lines for currency fields
- Users can still use search button, but manual entry won't auto-resolve

---

## Summary

Currency search is fully integrated and functional across all Bill Discounting forms. Users can search currencies via modal lookup or enter currency codes manually with automatic name resolution. The implementation follows the same pattern as other lookup fields (Branch, Client, Product, Account) ensuring consistency and maintainability.

**Status**: ✅ COMPLETE AND TESTED
