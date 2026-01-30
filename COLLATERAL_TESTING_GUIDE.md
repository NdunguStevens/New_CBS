# Collateral Maintenance - Quick Start Testing Guide

## 🚀 Quick Start

### 1. Open the Application
```
Navigate to: public/modules/limits-collateral/collateral-maintenance/collateral-maintenance.html
```

### 2. Initial State Check
✅ **Branch ID field** should be EMPTY (not "0101")
✅ **Branch Name field** should be EMPTY (not "Head Office")
✅ **Action buttons** should show icon + text in a ROW
✅ All form fields should be disabled (view mode)

---

## 🧪 Test Scenarios

### Test 1: Branch ID Field
```
1. Look at Branch ID field
   Expected: Empty with placeholder "Enter Branch ID"
   
2. Click in the field
   Expected: Can type
   
3. Type "0101"
   Expected: Value appears
   
4. Click search icon (🔍)
   Expected: Message "Branch search functionality requires backend connection"
```

**✅ PASS if:** Field is editable and search icon works
**❌ FAIL if:** Field shows "0101" on load or is read-only

---

### Test 2: Action Buttons Layout
```
1. Look at right sidebar buttons
   Expected: Icon and text appear SIDE-BY-SIDE (horizontal)
   
   Example:
   [👁️ View]   ← Icon left, text right
   NOT:
   [  👁️  ]
   [ View ]   ← Icon top, text bottom
   
2. Hover over each button
   Expected: Button lifts up slightly (translateY animation)
   Expected: Shadow appears
   Expected: Background changes slightly
```

**✅ PASS if:** All buttons show icon + text horizontally
**❌ FAIL if:** Icon is above text (stacked vertically)

---

### Test 3: Collateral Search Modal

#### Step 3A: Open Modal
```
1. Click search icon (🔍) next to Collateral ID field
   Expected: Modal opens with title "🔍 Search Collateral"
   Expected: Modal has blue header
   Expected: Two search fields visible
```

**✅ PASS if:** Modal opens correctly
**❌ FAIL if:** Error message or nothing happens

#### Step 3B: Search with Mock Data
```
1. Leave search fields empty
2. Click "Search" button
   Expected: 3 mock records appear in table:
   - 0000000228001 | LAND 1 ACRE...
   - 0000000229002 | VEHICLE Toyota...
   - 0000000230003 | BUILDING Commercial...
```

**✅ PASS if:** Mock data appears
**❌ FAIL if:** No results or error

#### Step 3C: Filter Test
```
1. In Collateral ID field, type: "228"
2. Select operator: "Like"
3. Click "Search"
   Expected: Only 1 record shows (0000000228001)
```

**✅ PASS if:** Filtering works
**❌ FAIL if:** All records still show

#### Step 3D: Row Selection
```
1. Click on first row
   Expected: Row highlights in BLUE
   Expected: OK button becomes enabled
   
2. Click on different row
   Expected: Previous row un-highlights
   Expected: New row highlights
```

**✅ PASS if:** Selection works, OK enables
**❌ FAIL if:** Can't select or OK stays disabled

#### Step 3E: Double-Click Selection
```
1. Clear any selection
2. Double-click a row
   Expected: Modal closes immediately
   Expected: Form populates with collateral data
```

**✅ PASS if:** Double-click works
**❌ FAIL if:** Nothing happens

#### Step 3F: OK Button
```
1. Select a row (single click)
2. Click OK button
   Expected: Modal closes
   Expected: Collateral ID field fills with selected ID
   Expected: Description field fills with selected description
   Expected: Owner ID field fills with selected owner
```

**✅ PASS if:** Form populates correctly
**❌ FAIL if:** Fields don't populate

#### Step 3G: Cancel Button
```
1. Open modal
2. Select a row
3. Click Cancel
   Expected: Modal closes
   Expected: Form does NOT change
```

**✅ PASS if:** Cancel works without changes
**❌ FAIL if:** Form changes

---

### Test 4: Action Button Styles

#### Test 4A: Regular Buttons (View, Add, Edit, Delete)
```
Look at these buttons:
Expected: White background
Expected: Dark text (#2C3E50)
Expected: Icon + text horizontal
Expected: On hover: lifts up + shadow
```

**✅ PASS if:** Styling matches
**❌ FAIL if:** Different style

#### Test 4B: Withdraw Button (Red)
```
Look at Withdraw button:
Expected: RED gradient background (#E74C3C → #C0392B)
Expected: WHITE text
Expected: Icon + text horizontal
Expected: On hover: darker red + shadow
```

**✅ PASS if:** Red gradient visible
**❌ FAIL if:** Not red or no gradient

#### Test 4C: Save Button (Green)
```
Look at Save button:
Expected: GREEN gradient background (#27AE60 → #229954)
Expected: WHITE text
Expected: Initially DISABLED (grayed out)
Expected: On hover (when enabled): darker green
```

**✅ PASS if:** Green gradient, initially disabled
**❌ FAIL if:** Wrong color or not disabled

#### Test 4D: Cancel Button (Gray)
```
Look at Cancel button:
Expected: GRAY gradient background (#95A5A6 → #7F8C8D)
Expected: WHITE text
Expected: Initially DISABLED
```

**✅ PASS if:** Gray gradient, initially disabled
**❌ FAIL if:** Wrong color

---

### Test 5: Form Interaction

#### Test 5A: Add Mode
```
1. Click "Add" button
   Expected: All fields become editable
   Expected: Save and Cancel buttons enable
   Expected: Collateral ID field is empty and editable
   Expected: Status message: "Add new collateral - fill in required fields"
```

**✅ PASS if:** Form becomes editable
**❌ FAIL if:** Fields stay disabled

#### Test 5B: Clear Form
```
1. Type something in Collateral ID
2. Type something in Description
3. Click "Cancel" button
4. Confirm "Discard all changes?"
   Expected: All fields clear (except Branch)
   Expected: Form becomes disabled again
```

**✅ PASS if:** Form clears and disables
**❌ FAIL if:** Data remains

---

## 📋 Complete Test Checklist

### Visual Tests
- [ ] Branch ID field is empty on load
- [ ] Branch ID field is editable
- [ ] Action buttons show icon + text HORIZONTALLY
- [ ] Withdraw button is RED
- [ ] Save button is GREEN
- [ ] Cancel button is GRAY
- [ ] Buttons have hover effects (lift + shadow)

### Modal Tests
- [ ] Search icon opens modal
- [ ] Modal has blue header
- [ ] Search fields have operators (Like/Equals/Starts With)
- [ ] Search button works
- [ ] Clear button works
- [ ] Mock data displays (3 records)
- [ ] Table has 5 columns
- [ ] Pagination shows "Page 1 of 1 (3 results)"
- [ ] Row click highlights in blue
- [ ] Double-click closes modal and populates
- [ ] OK button populates form
- [ ] Cancel button closes without changes

### Functionality Tests
- [ ] Add button enables editing
- [ ] Save/Cancel buttons enable in edit mode
- [ ] Cancel button clears form
- [ ] Branch field preserved on clear

---

## 🐛 Common Issues & Solutions

### Issue 1: Modal Doesn't Open
**Symptom:** Click search icon, nothing happens
**Check:** 
1. Open browser console (F12)
2. Look for error: "collateralSearchModal not loaded yet"
**Solution:** Wait 1-2 seconds after page load, try again

### Issue 2: Buttons Still Stacked Vertically
**Symptom:** Icon above text instead of beside
**Check:** 
1. Open DevTools (F12)
2. Inspect button
3. Look for `flex-direction: row` in CSS
**Solution:** Clear browser cache (Ctrl+Shift+Delete)

### Issue 3: Branch ID Still Shows "0101"
**Symptom:** Field has value on page load
**Check:** 
1. View page source
2. Search for `value="0101"`
**Solution:** Hard refresh page (Ctrl+F5)

### Issue 4: Mock Data Doesn't Show
**Symptom:** Click Search, no results appear
**Check:** 
1. Open browser console
2. Look for JavaScript errors
**Solution:** Ensure collateral-search-modal.js is loaded

### Issue 5: Bootstrap Not Loading
**Symptom:** Modal styling looks broken
**Check:** 
1. Open DevTools → Network tab
2. Look for failed requests to cdn.jsdelivr.net
**Solution:** Check internet connection

---

## 🎯 Expected Screenshots

### 1. Initial Load
```
┌─────────────────────────────────────────────────┐
│ Sidebar  │ Main Form                  │ Actions │
│          │                             │         │
│  • Coll  │ Branch ID: [        ] [  ] │  ↓ With │
│  • More  │ Coll ID:   [        ] [🔍] │  👁️ View │
│  • Ins   │ Description: [           ] │  + Add  │
│          │ Type:     [--Select-- ▼]  │  ✏️ Edit │
│          │ Owner ID: [        ] [🔍] │  🗑️ Del  │
│          │                             │  ✔️ Save │
│          │                             │  ❌ Can  │
└─────────────────────────────────────────────────┘
```

### 2. Modal Open
```
┌───────────────────────────────────────────────┐
│ 🔍 Search Collateral                      [X] │
├───────────────────────────────────────────────┤
│ Collateral ID: [Like ▼] [           ]       │
│ Description:   [Like ▼] [           ]       │
│                        [🔍 Search] [❌ Clear] │
├───────────────────────────────────────────────┤
│ 📊 Search Results                            │
│ ┌─────────────────────────────────────────┐  │
│ │ # │ CollateralID │ Description │ ... │  │
│ │ 1 │ 0000000228001│ LAND 1 ACRE │ ... │  │
│ │ 2 │ 0000000229002│ VEHICLE...  │ ... │  │
│ └─────────────────────────────────────────┘  │
├───────────────────────────────────────────────┤
│                        [❌ Cancel]   [✔️ OK]  │
└───────────────────────────────────────────────┘
```

---

## ✅ Success Criteria

**All tests PASS if:**
1. ✅ Branch ID is editable (not hardcoded)
2. ✅ Action buttons are horizontal layout
3. ✅ Colored gradients visible on special buttons
4. ✅ Search modal opens and works
5. ✅ Mock data displays correctly
6. ✅ Row selection works
7. ✅ Form populates on selection

**Ready for backend integration if:**
- All UI tests pass
- No console errors
- All interactions work smoothly
- Visual design matches loan application

---

## 🔗 Next Steps After Testing

### If All Tests Pass:
1. ✅ Mark as "Frontend Complete"
2. 📝 Provide this guide to backend team
3. 🔌 Wait for API integration
4. 🧪 Test with real data

### If Tests Fail:
1. ❌ Note which test failed
2. 🐛 Check browser console for errors
3. 🔄 Try hard refresh (Ctrl+F5)
4. 📞 Report issue with test number

---

## 📞 Support

**Files to Check:**
- `collateral-maintenance.html` (main form)
- `collateral-maintenance.css` (styling)
- `collateral-maintenance.js` (logic)
- `collateral-search-modal.html` (search UI)
- `collateral-search-modal.css` (search style)
- `collateral-search-modal.js` (search logic)

**Browser Console Commands:**
```javascript
// Check if modal loaded
document.getElementById('collateralSearchModal')

// Check if Bootstrap available
typeof bootstrap

// Test search function
searchCollateral()

// Check mock data
collateralSearchResults
```

---

**🎉 Happy Testing!**
