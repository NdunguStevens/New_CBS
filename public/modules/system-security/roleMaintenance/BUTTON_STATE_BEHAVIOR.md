# Button State Behavior - Role Maintenance

This document defines the button state behavior for the Role Maintenance module to ensure consistent UX across the application.

## Button States Overview

Buttons can be in one of two states:
- **Active (Enabled)**: `opacity: 1` - User can click and interact
- **Inactive (Disabled)**: `opacity: 0.5` - Visual indication that button is not available

## State Definitions

### 1. Default State (On Page Load)
**Active Buttons:**
- View
- Cancel

**Inactive Buttons:**
- Add
- Edit
- Delete
- Save

**Description:** When the page loads, users can only view existing roles or cancel any operation. No data is loaded yet.

---

### 2. Role Not Found State
**Trigger:** User clicks View button and API returns no data for the entered Role ID

**Active Buttons:**
- View
- Add
- Cancel

**Inactive Buttons:**
- Edit
- Delete
- Save

**Description:** When a role is not found, the Role ID field is preserved. The Add button becomes active, allowing the user to create a new role with that ID. View remains active for re-searching, and Cancel can clear the form.

---

### 3. Role Found State
**Trigger:** User clicks View button and API successfully returns role data

**Active Buttons:**
- View
- Edit
- Delete
- Cancel

**Inactive Buttons:**
- Add
- Save

**Description:** When a role is successfully retrieved, the form displays the role data. Edit and Delete buttons are enabled to modify or remove the existing role. Add is disabled because the role already exists.

---

### 4. Add Mode State
**Trigger:** User clicks Add button

**Active Buttons:**
- Save
- Cancel

**Inactive Buttons:**
- View
- Add
- Edit
- Delete

**Description:** In add mode, form fields are editable. Only Save (to create the new role) and Cancel (to abort) are active. All other operations are disabled to prevent confusion.

---

### 5. Edit Mode State
**Trigger:** User clicks Edit button

**Active Buttons:**
- Save
- Cancel

**Inactive Buttons:**
- View
- Add
- Edit
- Delete

**Description:** In edit mode, form fields are editable. Only Save (to update the role) and Cancel (to revert changes) are active. All other operations are disabled.

---

## Button Behavior Matrix

| State | View | Add | Edit | Delete | Save | Cancel |
|-------|------|-----|------|--------|------|--------|
| Default (Page Load) | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Role Not Found | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| Role Found | ✅ | ❌ | ✅ | ✅ | ❌ | ✅ |
| Add Mode | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Edit Mode | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |

**Legend:**
- ✅ = Active (opacity: 1)
- ❌ = Inactive (opacity: 0.5)

---

## Cancel Button Behavior

The Cancel button is **always active** but performs different actions based on the current state:

1. **Default State:** Clears all form fields and returns to default state
2. **Role Not Found State:** Clears all form fields (including preserved Role ID) and returns to default state
3. **Role Found State:** Clears all form fields and returns to default state
4. **Add Mode:** Clears form fields and returns to default state
5. **Edit Mode:** Reverts form to last loaded role data and returns to Role Found state

---

## Implementation Notes

### State Variables
```javascript
let currentRole = null;        // Holds the currently loaded role data
let isEditMode = false;        // Tracks if in Add or Edit mode
let roleNotFound = false;      // Tracks if last search returned no data
```

### State Transitions

```
Page Load → Default State
    ↓ (View clicked, role not found)
Role Not Found State
    ↓ (Add clicked)
Add Mode State
    ↓ (Save clicked)
Role Found State

Page Load → Default State
    ↓ (View clicked, role found)
Role Found State
    ↓ (Edit clicked)
Edit Mode State
    ↓ (Save clicked)
Role Found State
```

### Key Functions
- `updateButtonStates()`: Updates all button opacity based on current state
- `setEditMode(enabled)`: Enables/disables form fields and updates button states
- `handleCancel()`: Clears form and resets to default state
- `clearFormFields(preserveRoleId)`: Clears form with optional Role ID preservation

---

## Consistency Guidelines

1. **Always call `updateButtonStates()` after state changes**
2. **Never enable Save button outside Add/Edit modes**
3. **Always keep Cancel button active** (opacity: 1)
4. **Preserve Role ID when role not found** to facilitate Add operation
5. **Reset `roleNotFound` flag when Cancel is clicked**

---

## Related Modules

This behavior should be consistent across:
- Role Maintenance
- User Maintenance
- Other security maintenance modules

Last Updated: January 21, 2026
