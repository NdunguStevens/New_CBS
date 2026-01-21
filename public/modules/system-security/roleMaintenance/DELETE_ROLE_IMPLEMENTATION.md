# Delete Role Implementation Guide

## Overview

This document describes the implementation of the Delete Role functionality in the Role Maintenance module, including the custom confirmation dialog and API integration.

---

## API Specification

### Endpoint

**FormID:** `dbo.p_DeleteRoles`

### Request Data

```javascript
{
  "RoleID": "nvarchar",    // The ID of the role to delete
  "NewRecord": "tinyint"   // 0 for existing record deletion
}
```

### Example Request

```javascript
const requestData = {
  RoleID: "ITM",
  NewRecord: 0
};

const response = await RoleService.deleteRole(requestData);
```

### Response

```javascript
{
  "success": true,
  "code": "00",
  "message": "Success",
  "data": { ... }
}
```

---

## Service Method

Added to `roleService.js`:

```javascript
/**
 * Delete role
 * @param {object} requestData - { RoleID, NewRecord }
 * @returns {Promise} Normalized response with { success, code, message, data }
 */
deleteRole(requestData) {
  const envelope = CoreApi.makeRequestEnvelope("dbo.p_DeleteRoles", requestData);
  return CoreApi.post(endpoints.getRoles, envelope);
}
```

---

## Confirmation Dialog

### Why Custom Dialog?

- Better UX than browser's native `confirm()`
- Consistent styling with the application
- More informative (shows role details)
- Keyboard accessible
- Mobile responsive

### Dialog Structure

```
┌─────────────────────────────────────────────┐
│ ⚠️  Confirm Delete                          │
├─────────────────────────────────────────────┤
│                                             │
│  Are you sure you want to delete this role? │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │ Role ID: ITM                        │   │
│  │ Role Name: IT Manager Role          │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ⚠️ This action cannot be undone.          │
│                                             │
├─────────────────────────────────────────────┤
│                    [Cancel]  [🗑️ Delete]    │
└─────────────────────────────────────────────┘
```

### Dialog Features

| Feature | Description |
|---------|-------------|
| Visual Warning | Red warning icon and text |
| Role Info Box | Displays Role ID and Name |
| Cancel Button | Closes dialog without action |
| Delete Button | Executes deletion |
| Overlay Click | Closes dialog |
| Escape Key | Closes dialog |
| Animation | Smooth slide-in effect |
| Responsive | Adapts to mobile screens |

---

## Implementation Details

### Functions

#### 1. `handleDelete()`

Entry point when Delete button is clicked.

```javascript
function handleDelete() {
    if (!currentRole) {
        showStatus('Please select a role first', 'error');
        return;
    }
    
    const roleId = currentRole.RoleID || currentRole.id;
    const roleName = currentRole.RoleName || currentRole.name;
    
    showDeleteConfirmDialog(roleId, roleName);
}
```

#### 2. `showDeleteConfirmDialog(roleId, roleName)`

Creates and displays the confirmation modal.

- Creates modal HTML if not exists
- Updates role info in dialog
- Shows modal with animation
- Attaches event listeners

#### 3. `hideDeleteConfirmDialog()`

Hides the confirmation modal.

```javascript
function hideDeleteConfirmDialog() {
    const modal = document.getElementById('deleteConfirmModal');
    if (modal) {
        modal.classList.remove('show');
    }
}
```

#### 4. `confirmDeleteRole()`

Executes the actual deletion after user confirms.

```javascript
async function confirmDeleteRole() {
    hideDeleteConfirmDialog();
    
    // Validate role exists
    if (!currentRole) {
        showStatus('No role selected', 'error');
        return;
    }
    
    const roleId = currentRole.RoleID || currentRole.id;
    
    try {
        showStatus('Deleting role...', 'loading');
        
        const requestData = {
            RoleID: roleId,
            NewRecord: 0
        };
        
        const response = await window.RoleService.deleteRole(requestData);
        
        if (!response.success) {
            showStatus(response.message || 'Failed to delete role', 'error');
            return;
        }
        
        // Update local state
        // Clear form
        // Show success message
        
    } catch (error) {
        showStatus('Failed to delete role. Please try again.', 'error');
    }
}
```

---

## CSS Styles

### Overlay

```css
.delete-confirm-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: none;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    opacity: 0;
    transition: opacity 0.2s ease-out;
}

.delete-confirm-overlay.show {
    display: flex;
    opacity: 1;
}
```

### Dialog Animation

```css
@keyframes dialogSlideIn {
    from {
        transform: scale(0.9) translateY(-20px);
        opacity: 0;
    }
    to {
        transform: scale(1) translateY(0);
        opacity: 1;
    }
}

.delete-confirm-dialog {
    animation: dialogSlideIn 0.25s ease-out;
}
```

### Button Styles

```css
.btn-confirm-delete {
    background: #dc3545;
    color: white;
}

.btn-confirm-delete:hover {
    background: #c82333;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
}
```

---

## User Flow

```
┌──────────────────┐
│ User clicks      │
│ Delete button    │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐     ┌──────────────────┐
│ Role selected?   │──No─▶│ Show error:      │
│                  │      │ "Please select   │
└────────┬─────────┘      │  a role first"   │
         │                └──────────────────┘
        Yes
         │
         ▼
┌──────────────────┐
│ Show confirmation│
│ dialog           │
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
 Cancel    Confirm
    │         │
    ▼         ▼
┌────────┐  ┌──────────────────┐
│ Close  │  │ Call deleteRole  │
│ dialog │  │ API              │
└────────┘  └────────┬─────────┘
                     │
               ┌─────┴─────┐
               │           │
            Success      Error
               │           │
               ▼           ▼
        ┌──────────┐  ┌──────────┐
        │ Clear    │  │ Show     │
        │ form,    │  │ error    │
        │ show     │  │ message  │
        │ success  │  └──────────┘
        └──────────┘
```

---

## Accessibility

### Keyboard Support

| Key | Action |
|-----|--------|
| `Escape` | Closes dialog |
| `Tab` | Navigate between buttons |
| `Enter` | Activate focused button |

### Focus Management

- Cancel button receives focus when dialog opens
- Focus is trapped within dialog while open
- Focus returns to Delete button when dialog closes

---

## Error Handling

| Scenario | Behavior |
|----------|----------|
| No role selected | Error message, dialog not shown |
| API failure | Error message with details |
| Network error | Generic error message |
| Success | Success message, form cleared |

---

## Testing Checklist

- [ ] Delete button disabled when no role loaded
- [ ] Dialog shows correct role ID and name
- [ ] Cancel button closes dialog without deletion
- [ ] Clicking overlay closes dialog
- [ ] Escape key closes dialog
- [ ] Delete button calls API correctly
- [ ] Success message shown after deletion
- [ ] Form cleared after deletion
- [ ] Error message shown on API failure
- [ ] Button states updated after deletion
- [ ] Dialog is responsive on mobile

---

## Related Files

| File | Purpose |
|------|---------|
| `roleService.js` | API service with `deleteRole` method |
| `role-maintenance-new.js` | Main controller with delete logic |
| `role-maintenance.html` | Main UI template |

---

**Document Version:** 1.0  
**Last Updated:** January 21, 2026  
**Related:** DATA_ENTRY_INTEGRATION_GUIDE.md, BUTTON_STATE_BEHAVIOR.md
