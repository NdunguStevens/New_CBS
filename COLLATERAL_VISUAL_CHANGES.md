# Collateral Maintenance - Visual Changes Reference

## 1. Branch ID Field

### BEFORE:
```
Branch ID: [0101          ] [Head Office                    ]
```
- **Hardcoded values**: 0101 and Head Office
- **Not editable** by user
- **No search capability**

### AFTER:
```
Branch ID: [Enter Branch ID] [Branch Name                ] [🔍]
```
- **Empty/editable** field with placeholder
- **User can type** branch ID manually
- **Search button** added for branch lookup
- **Branch name** auto-populates on selection

---

## 2. Action Buttons Layout

### BEFORE (Column/Stacked Layout):
```
┌──────────┐
│    ↓     │  Withdraw
│   👁️    │  View
│    +     │  Add
│    ✏️    │  Edit
│   🗑️    │  Delete
│    ✔️    │  Save
│    ❌    │  Cancel
└──────────┘
```
- Icon **above** text (column direction)
- `flex-direction: column`

### AFTER (Row/Inline Layout):
```
┌──────────────┐
│ ↓  Withdraw  │
│ 👁️ View      │
│ +  Add       │
│ ✏️ Edit       │
│ 🗑️ Delete     │
│ ✔️ Save       │
│ ❌ Cancel     │
└──────────────┘
```
- Icon **beside** text (row direction)
- `flex-direction: row`
- Matches loan application style

---

## 3. Collateral Search Modal

### BEFORE:
- **No search modal**
- Search button showed info message only
- Manual entry required for all fields

### AFTER:
```
╔═══════════════════════════════════════════════╗
║ 🔍 Search Collateral                      [X] ║
╠═══════════════════════════════════════════════╣
║ Search Criteria:                              ║
║                                                ║
║ Collateral ID:  [Like ▼] [_____________]     ║
║ Description:    [Like ▼] [_____________]     ║
║                                                ║
║                        [🔍 Search] [❌ Clear]  ║
╠═══════════════════════════════════════════════╣
║ 📊 Search Results                             ║
║ ┌───────────────────────────────────────────┐ ║
║ │ # │ CollateralID │ Description │ Owner...│ ║
║ ├───┼──────────────┼─────────────┼─────────┤ ║
║ │ 1 │ 0000000228001│ LAND 1 ACRE │ 000000..│ ║
║ │ 2 │ 0000000229002│ VEHICLE Toy │ 000000..│ ║
║ │ 3 │ 0000000230003│ BUILDING Co │ 000000..│ ║
║ └───────────────────────────────────────────┘ ║
║                                                ║
║ [◄ Previous]  [Next ►]   Page 1 of 1 (3)     ║
╠═══════════════════════════════════════════════╣
║                        [❌ Cancel]   [✔️ OK]   ║
╚═══════════════════════════════════════════════╝
```

**Features:**
- ✅ Two search fields with operators
- ✅ Dynamic results table with 5 columns
- ✅ Pagination (10 records per page)
- ✅ Click to select row
- ✅ Double-click to confirm
- ✅ OK button populates main form

---

## 4. Search Modal - Field Mapping

### User Actions → Database Call:
```javascript
User enters:
  Collateral ID: "228001" (Like)
  Description: "LAND" (Like)

↓ Triggers API Call:

POST /api/collaterals/search
{
  "ourBranchID": "0101",
  "collateralID": "228001",
  "operatorID": "STEVE",
  "direction": 0,
  "description": "LAND",
  "operator": "like"
}

↓ Executes Stored Procedure:

exec p_GetCollaterals 
  @OurBranchID = N'0101',
  @CollateralID = N'0000000228001',
  @OperatorID = N'STEVE',
  @Direction = 0

↓ Returns Results:

[
  {
    "collateralID": "0000000228001",
    "description": "LAND 1 ACRE : Place identification number...",
    "ownerClientID": "0000000228",
    "collateralTypeID": "01"
  }
]
```

---

## 5. Form Population Flow

### When user selects a collateral:

```
1. User clicks search icon
   ↓
2. Modal opens
   ↓
3. User enters criteria & clicks Search
   ↓
4. Results appear in table
   ↓
5. User clicks a row (highlights blue)
   ↓
6. User clicks OK button
   ↓
7. Modal closes
   ↓
8. Form fields auto-populate:
   • Collateral ID
   • Description
   • Owner ID
   • (More fields loaded via API)
```

---

## 6. Button Style Comparison

### Regular Button (View, Add, Edit, Delete):
```css
BEFORE:
┌────────┐
│   👁️   │  /* Icon centered, large */
│  View  │  /* Text below, centered */
└────────┘

AFTER:
┌──────────────┐
│ 👁️  View     │  /* Icon left, text right */
└──────────────┘
```

### Special Buttons (Withdraw, Save, Cancel):
```css
WITHDRAW (Red Gradient):
┌──────────────┐
│ ↓  Withdraw  │  background: #E74C3C → #C0392B
└──────────────┘

SAVE (Green Gradient):
┌──────────────┐
│ ✔️ Save       │  background: #27AE60 → #229954
└──────────────┘

CANCEL (Gray Gradient):
┌──────────────┐
│ ❌ Cancel     │  background: #95A5A6 → #7F8C8D
└──────────────┘
```

---

## 7. Responsive Behavior

### Action Buttons Hover Effect:
```
Normal State:
┌──────────────┐
│ 👁️ View       │
└──────────────┘

Hover State:
┌──────────────┐  ↑ -2px translateY
│ 👁️ View       │  + box-shadow
└──────────────┘  + background color change
```

### Search Modal Table:
- **Sticky header** stays visible when scrolling
- **Hover row** changes to light blue (#F0F7FF)
- **Selected row** changes to darker blue (#D6EBFF)
- **Max height**: 350px with scroll

---

## 8. Code Structure Changes

### HTML Structure:
```html
<!-- BEFORE -->
<button class="action-btn">
  <i class="bi bi-eye"></i>
  <span>View</span>
</button>

<!-- AFTER -->
<button class="action-btn">
  <i class="bi bi-eye"></i>
  <span>View</span>
</button>
```
*(Same HTML, but CSS changed)*

### CSS Change:
```css
/* BEFORE */
.action-btn {
  display: flex;
  flex-direction: column;  /* ← Stack vertically */
  align-items: center;
}

/* AFTER */
.action-btn {
  display: flex;
  flex-direction: row;     /* ← Inline horizontally */
  align-items: center;
  justify-content: flex-start;
}
```

---

## 9. Files Overview

### New Files Created:
1. **collateral-search-modal.html** (93 lines)
   - Bootstrap modal structure
   - Search form + results table

2. **collateral-search-modal.css** (338 lines)
   - Complete modal styling
   - Matches loan application design

3. **collateral-search-modal.js** (397 lines)
   - Search functionality
   - Pagination logic
   - Form population

### Modified Files:
1. **collateral-maintenance.html**
   - Added Bootstrap dependencies
   - Removed hardcoded branch values
   - Updated action buttons
   - Added modal integration

2. **collateral-maintenance.css**
   - Updated action button styles
   - Changed flex-direction to row
   - Added gradient backgrounds

3. **collateral-maintenance.js**
   - Removed branch initialization
   - Added modal open function
   - Updated clear form logic

---

## 10. Testing Checklist

- [ ] Branch ID field is empty on load
- [ ] Branch ID is editable (can type)
- [ ] Branch search button shows message
- [ ] Collateral search icon opens modal
- [ ] Search modal displays correctly
- [ ] Can enter search criteria
- [ ] Search button triggers search
- [ ] Mock data appears in results
- [ ] Can select a row (blue highlight)
- [ ] Double-click row closes modal
- [ ] OK button populates form
- [ ] Cancel button closes modal
- [ ] Action buttons display in row layout
- [ ] Button hover effects work
- [ ] Gradient buttons show colors
- [ ] All buttons responsive to click

---

## Summary

**3 Main Changes:**
1. ✅ **Editable Branch** - No more hardcoded values
2. ✅ **Row-based Actions** - Icon + text side-by-side
3. ✅ **Search Modal** - Full-featured collateral search

**Total Lines Added:** ~828 lines
**Files Modified:** 3
**Files Created:** 3

**Matches:** Loan Application design patterns ✅
