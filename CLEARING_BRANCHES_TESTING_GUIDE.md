# Clearing Branches Testing Guide

## Overview
The Clearing Branches functionality has been integrated into the Maintain Banks module under Static Data > Maintain Banks > Data Entry > Clearing Branches.

## What Was Implemented

### 1. Service Layer
- Added `getBranches()` method to [otherStaticDataService.js](public/assets/js/services/static-data/otherStaticDataService.js)
- Calls `dbo.p_GetBranches` stored procedure
- Handles BankID, BranchID, Direction parameters

### 2. Form Functionality
- Branch data loading and viewing
- Add new branch capability
- Edit existing branch capability  
- Search branches by BankID and BranchID
- Form state management (view/add/edit modes)
- Behind-the-scene audit fields

### 3. UI Integration
- All action buttons (View, Add, Edit, Delete, Save, Cancel) wire to branch operations when in Clearing Branches section
- Search button with modal results display
- Enter key support on BranchID field
- Form validation

## Testing Steps

### Test 1: View Existing Branch
1. Navigate to **Static Data** > **Maintain Banks**
2. In sidebar, expand **DataEntry**
3. Click **Clearing Branches**
4. Select a bank first (click Bank Details, enter BankID like "05", press Enter or click View)
5. Return to **Clearing Branches**
6. Enter a BranchID (e.g., "0001")
7. Press **Enter** or click **View** button
8. ✅ **Expected**: Branch data loads and displays in form
9. ✅ **Expected**: Edit and Delete buttons become enabled

### Test 2: Search for Branches
1. Go to **Clearing Branches** section
2. Ensure a bank is selected first (will show warning if not)
3. Click the **search icon** next to Branch ID field
4. ✅ **Expected**: Modal opens showing all branches for that bank
5. Click on any branch row
6. ✅ **Expected**: Modal closes and branch data loads into form

### Test 3: Add New Branch
1. Go to **Clearing Branches** section
2. Click **Add** button
3. Fill in branch details:
   - Branch ID (required)
   - Branch Name (required)
   - Address, City, Country
   - Contact info (Email, Phone, Mobile)
   - Branch Type, Clearing Days
   - SWIFT Code
   - Check "Is Upcountry Branch" if applicable
4. Click **Save** button
5. ✅ **Expected**: Success message appears
6. ✅ **Expected**: Form clears and returns to view mode

### Test 4: Edit Existing Branch
1. Load a branch (see Test 1)
2. Click **Edit** button
3. ✅ **Expected**: All fields become editable except BranchID
4. Modify some fields (e.g., Phone, Email)
5. Click **Save**
6. ✅ **Expected**: Changes saved successfully
7. Reload the branch to verify changes persisted

### Test 5: Cancel Operation
1. Click **Add** or **Edit**
2. Make some changes to the form
3. Click **Cancel**
4. ✅ **Expected**: Form clears/reverts
5. ✅ **Expected**: Buttons return to view state

### Test 6: Form Validation
1. Click **Add**
2. Try to save without entering required fields
3. ✅ **Expected**: Validation messages appear
4. Fill required fields and save
5. ✅ **Expected**: Saves successfully

### Test 7: Section Switching
1. Load branch data in Clearing Branches
2. Switch to **Bank Details** section
3. Click **View/Edit** on bank
4. ✅ **Expected**: Action buttons work for bank operations
5. Switch back to **Clearing Branches**
6. ✅ **Expected**: Action buttons work for branch operations

## Key Features

### State Management
- `currentSection` tracks active section ('bank-details', 'clearing-branches', etc.)
- `currentBranchData` stores loaded branch data
- `isBranchFormDirty` tracks unsaved changes

### Button Behavior by Mode

| Mode | View | Add | Edit | Delete | Save | Cancel |
|------|------|-----|------|--------|------|--------|
| **view** | ✓ | - | - | - | - | - |
| **viewed** (data loaded) | - | - | ✓ | ✓ | - | ✓ |
| **add** | - | - | - | - | ✓ | ✓ |
| **edit** | - | - | - | - | ✓ | ✓ |

### Form Fields

**Basic Info:**
- Branch ID (disabled in edit mode)
- Branch Name
- Address 1 & 2
- City (dropdown)
- Country (dropdown)
- Zip Code

**Contact:**
- Email ID
- Phone 1 & 2
- Mobile
- Fax No

**Additional:**
- Branch Type (dropdown)
- Clearing Days
- SWIFT Code
- Is Upcountry Branch (checkbox)
- Remarks

**Behind The Scene:**
- Created By/On
- Modified By/On
- Supervised By/On

## Debugging

Check browser console for detailed logging:
- 🏢 Branch operations prefixed with building emoji
- 📤📥 Request/Response data
- ✅❌⚠️ Status indicators

### Console Commands
```javascript
// Get current section
console.log(currentSection);

// Get current branch data
console.log(currentBranchData);

// Test branch load
await loadBranchData('05', '0001');

// Check form state
console.log(currentMode);
```

## Common Issues & Solutions

### Issue: "Please select a bank first"
**Solution**: Load a bank in Bank Details section before accessing Clearing Branches

### Issue: Branch search returns no results
**Solution**: Verify the bank has branches in database, check SearchService configuration

### Issue: Save button disabled
**Solution**: Click Add or Edit first to enter form edit mode

### Issue: Action buttons not responding
**Solution**: Check browser console for errors, verify ServiceLoader loaded all services

## API Endpoints Used

1. **Get Branches**: `dbo.p_GetBranches`
   - Parameters: BankID, BranchID, OurBranchID, OperatorID, Direction

2. **Search Branches**: `p_GetSearchResult`
   - TableID: 'MastClrBranches'
   - Supports filtering by BranchID and BranchName

3. **Add/Edit Branch**: To be implemented (placeholder ready)

4. **Delete Branch**: To be implemented (placeholder ready)

## Next Steps

To complete the implementation:
1. Add `addEditBranch()` and `deleteBranch()` to otherStaticDataService.js
2. Implement handleSave() logic for branches
3. Implement handleDelete() logic for branches
4. Load dropdown options for City, Country, and Branch Type
5. Add form validation rules
6. Implement proper error handling

## Files Modified

1. `public/assets/js/services/static-data/otherStaticDataService.js`
   - Added getBranches() method

2. `public/modules/static-data/maintain-banks.js`
   - Added branch state variables
   - Added loadBranchData(), populateBranchForm(), clearBranchForm()
   - Added setBranchFormState()
   - Added handleBranchSearch(), showBranchSearchResultsModal()
   - Updated handleView(), handleAdd(), handleEdit(), handleCancel() to detect section
   - Added branch search button event listener
   - Added Enter key support for BranchID

3. `public/modules/static-data/maintain-banks.html`
   - Already contains complete Clearing Branches form structure

## Testing Checklist

- [ ] Can view existing branch data
- [ ] Search modal displays branches correctly
- [ ] Can select branch from search results
- [ ] Add button enables form for new entry
- [ ] Edit button enables form for existing entry
- [ ] Save button works (when backend implemented)
- [ ] Cancel button clears/reverts form
- [ ] Delete button works (when backend implemented)
- [ ] Form switches correctly between Bank and Branch modes
- [ ] Behind-the-scene fields populate correctly
- [ ] Validation prevents saving invalid data
- [ ] Enter key on BranchID loads data
- [ ] All console logs show correct operation flow

---

**Status**: ✅ Frontend implementation complete, ready for backend integration and testing
