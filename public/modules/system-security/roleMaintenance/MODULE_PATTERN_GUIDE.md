# Module Development Pattern Guide
## Role Maintenance as Reference Implementation

This guide documents the complete architecture, styling, and functionality patterns used in the Role Maintenance module. Use this as a template for creating consistent modules across the application.

---

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [File Structure](#file-structure)
3. [Main Page Structure](#main-page-structure)
4. [CSS Architecture](#css-architecture)
5. [JavaScript Patterns](#javascript-patterns)
6. [Service Layer Integration](#service-layer-integration)
7. [Button State Management](#button-state-management)
8. [Modal/Data Entry Patterns](#modaldata-entry-patterns)
9. [Form Layouts](#form-layouts)
10. [API Integration](#api-integration)
11. [Implementation Prompt](#implementation-prompt)

---

## Architecture Overview

### Three-Tier Layout
```
┌─────────────────────────────────────────────────────┐
│                  Main Module Page                    │
│  ┌──────┐  ┌─────────────────────┐  ┌──────────┐  │
│  │ Left │  │    Main Content     │  │  Right   │  │
│  │ Nav  │  │    (Form Fields)    │  │  Action  │  │
│  │ Bar  │  │                     │  │  Buttons │  │
│  └──────┘  └─────────────────────┘  └──────────┘  │
└─────────────────────────────────────────────────────┘
```

### Key Principles
- **Separation of Concerns**: Navigation, content, and actions are visually separated
- **Service Layer**: All API calls go through dedicated service classes
- **State Management**: Button states reflect current data/edit mode
- **Responsive Design**: Mobile-first with tablet/desktop enhancements
- **Consistent Styling**: Shared CSS variables and component classes

---

## File Structure

```
moduleName/
├── module-name.html              # Main module page
├── module-name.css               # Module-specific styles
├── module-name.js                # Business logic
├── dataEntry/                    # Popup modal screens
│   ├── data-entry-1.html
│   ├── data-entry-2.html
│   └── data-entry-3.html
└── MODULE_PATTERN_GUIDE.md       # This guide
```

---

## Main Page Structure

### HTML Template
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Module Name</title>
    <link rel="preconnect" href="https://cdn.jsdelivr.net" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css">
    <link rel="stylesheet" href="module-name.css">
</head>
<body>
    <div class="module-shell">
        <div class="module-layout">
            <!-- Left Navigation Sidebar (200px) -->
            <aside class="sidebar" aria-label="Section navigation">
                <div class="sidebar-title">Module Name</div>
                <div class="nav-section">
                    <button type="button" class="nav-toggle" data-current-section="dataentry">
                        <i class="bi bi-pencil-square" aria-hidden="true"></i>
                        <span class="nav-toggle-label">DataEntry</span>
                        <i class="bi bi-chevron-down nav-chevron" aria-hidden="true"></i>
                    </button>
                    <div class="nav-items">
                        <button type="button" class="nav-item" data-module-open="dataEntry/file1.html">
                            <i class="bi bi-file-text" aria-hidden="true"></i>
                            <span>Data Entry 1</span>
                        </button>
                    </div>
                </div>
            </aside>

            <!-- Main Content Area -->
            <main class="content" role="main">
                <div id="statusMsg" class="alert alert-info" role="alert" style="display: none;"></div>

                <form id="moduleForm" class="form" novalidate>
                    <div class="form-section" data-section="dataentry">
                        <!-- Card-based form sections -->
                        <section class="card">
                            <div class="card-header">
                                <i class="bi bi-info-circle" aria-hidden="true"></i>
                                <span>Section Title</span>
                            </div>
                            <div class="card-body form-grid two-col">
                                <!-- Form fields here -->
                            </div>
                        </section>
                    </div>
                </form>
            </main>

            <!-- Right Action Sidebar (120px) -->
            <aside class="action-bar" aria-label="Actions">
                <button class="action-btn view" data-action="view">
                    <i class="bi bi-eye-fill" aria-hidden="true"></i>
                    <span>View</span>
                </button>
                <button class="action-btn add" data-action="add">
                    <i class="bi bi-plus-circle" aria-hidden="true"></i>
                    <span>Add</span>
                </button>
                <button class="action-btn edit" data-action="edit">
                    <i class="bi bi-pencil-fill" aria-hidden="true"></i>
                    <span>Edit</span>
                </button>
                <button class="action-btn delete" data-action="delete">
                    <i class="bi bi-trash-fill" aria-hidden="true"></i>
                    <span>Delete</span>
                </button>
                <button class="action-btn save" data-action="save">
                    <i class="bi bi-save-fill" aria-hidden="true"></i>
                    <span>Save</span>
                </button>
                <button class="action-btn cancel" data-action="cancel">
                    <i class="bi bi-x-circle" aria-hidden="true"></i>
                    <span>Cancel</span>
                </button>
            </aside>
        </div>
    </div>

    <!-- Modal for Data Entry Popups -->
    <div class="modal fade" id="moduleDataEntryModal" tabindex="-1" 
         aria-labelledby="moduleDataEntryTitle" aria-hidden="true"
         data-bs-backdrop="static" data-bs-keyboard="false">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable mcs-dataentry-dialog">
            <div class="modal-content">
                <div class="modal-header um-modal-header">
                    <h5 class="modal-title um-modal-title" id="moduleDataEntryTitle">Data Entry</h5>
                    <div class="um-window-controls">
                        <button type="button" class="um-window-btn" data-module-action="minimize">
                            <i class="bi bi-dash"></i>
                        </button>
                        <button type="button" class="um-window-btn" data-module-action="maximize">
                            <i class="bi bi-square"></i>
                        </button>
                        <button type="button" class="um-window-btn um-close" data-module-action="close">
                            <i class="bi bi-x"></i>
                        </button>
                    </div>
                </div>
                <div class="modal-body um-modal-body">
                    <iframe id="moduleDataEntryFrame" class="um-dataentry-frame" 
                            title="Module popup" src="about:blank"></iframe>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="../../../assets/js/config.js"></script>
    <script src="../../../assets/js/environment.js"></script>
    <script src="../../../assets/js/services/shared/serviceLoader.js"></script>
    <script src="module-name.js"></script>
</body>
</html>
```

---

## CSS Architecture

### CSS Variables (Define in :root)
```css
:root {
    --primary: #4A90E2;
    --primary-dark: #357ABD;
    --secondary: #F5F7FA;
    --border: #DDE6ED;
    --text-dark: #2C3E50;
    --text-gray: #5A6C7D;
    --text-light: #8B98A5;
    --white: #FFFFFF;
    --success: #27AE60;
    --warning: #F39C12;
    --danger: #E74C3C;
    --info: #3498DB;
    --radius: 3px;
    --shadow-sm: 0 6px 16px rgba(44, 62, 80, 0.06);
    --transition: all 0.2s ease;
}
```

### Essential Layout Classes
```css
/* Main Layout */
.module-layout {
    display: grid;
    grid-template-columns: 200px 1fr 120px;
    min-height: 100vh;
    background: rgba(255, 255, 255, 0.85);
    align-items: flex-start;
}

/* Left Sidebar Navigation */
.sidebar {
    width: 200px;
    background: var(--secondary);
    border-right: 1px solid var(--border);
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

/* Main Content Area */
.content {
    flex: 1;
    padding: 10px;
    overflow: auto;
}

/* Right Action Sidebar */
.action-bar {
    width: 120px;
    background: var(--secondary);
    border-left: 1px solid var(--border);
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
}
```

### Component Classes
```css
/* Card Component */
.card {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: 4px;
    box-shadow: var(--shadow-sm);
    overflow: hidden;
}

.card-header {
    display: flex;
    align-items: center;
    gap: 6px;
    background: linear-gradient(90deg, var(--primary) 0%, var(--primary-dark) 100%);
    color: var(--white);
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 600;
}

.card-body {
    padding: 10px;
}

/* Form Grid Layouts */
.form-grid {
    display: grid;
    row-gap: 8px;
    column-gap: 12px;
}

.form-grid.two-col {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.form-grid.three-col {
    grid-template-columns: repeat(3, minmax(0, 1fr));
}

/* Form Controls */
.form-control-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.form-label {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    color: var(--text-gray);
}

.form-control {
    padding: 6px 8px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    font-size: 11px;
}

/* Action Buttons */
.action-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px 8px;
    background: var(--white);
    border: 1px solid currentColor;
    border-radius: var(--radius);
    font-size: 10px;
    font-weight: 600;
    cursor: pointer;
    transition: var(--transition);
}

.action-btn:hover {
    transform: translateY(-1px);
    box-shadow: var(--shadow-sm);
}

/* Button Color Variants */
.action-btn.view { color: var(--info); border-color: var(--info); }
.action-btn.view:hover { background: var(--info); color: var(--white); }

.action-btn.add { color: var(--success); border-color: var(--success); }
.action-btn.add:hover { background: var(--success); color: var(--white); }

.action-btn.edit { color: var(--warning); border-color: var(--warning); }
.action-btn.edit:hover { background: var(--warning); color: var(--white); }

.action-btn.delete { color: var(--danger); border-color: var(--danger); }
.action-btn.delete:hover { background: var(--danger); color: var(--white); }

.action-btn.save { color: var(--success); border-color: var(--success); }
.action-btn.save:hover { background: var(--success); color: var(--white); }

.action-btn.cancel { color: var(--danger); border-color: var(--danger); }
.action-btn.cancel:hover { background: var(--danger); color: var(--white); }
```

### Modal Styles
```css
/* Modal Container */
.modal {
    position: fixed;
    z-index: 1050;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
}

.mcs-dataentry-dialog {
    width: 900px;
    max-width: 95vw;
    height: 85vh;
    max-height: 95vh;
}

.um-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    background: linear-gradient(90deg, var(--primary) 0%, var(--primary-dark) 100%);
    color: var(--white);
}

.um-window-btn {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: none;
    color: var(--white);
    cursor: pointer;
}

.um-dataentry-frame {
    width: 100%;
    height: 100%;
    border: none;
}
```

### Data Entry Modal Styles
```css
/* Data Entry Container (inside iframe) */
.dataentry-container {
    width: 100%;
    height: 100%;
    min-height: 100vh;
    background: var(--secondary);
}

.dataentry-main {
    display: flex;
    flex-direction: row;
    width: 100%;
    height: 100%;
    min-height: 100vh;
}

.dataentry-content {
    flex: 1;
    padding: 10px;
    overflow-y: auto;
    background: var(--white);
}

.dataentry-sidebar {
    width: 120px;
    background: var(--secondary);
    border-left: 1px solid var(--border);
    padding: 10px;
    display: flex;
    flex-direction: column;
}

.dataentry-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
}
```

---

## JavaScript Patterns

### Module Initialization
```javascript
// Module state variables
let currentRecord = null;
let isEditMode = false;
let selectedRecordIndex = -1;
let recordNotFound = false;
let statusTimeout = null;
let recordsData = [];

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', async function() {
    const { ServiceLoader } = window;
    
    try {
        await ServiceLoader.loadCore();
        await ServiceLoader.loadModuleService(); // Your service
        await ServiceLoader.loadLookupService();
        
        console.log('✅ Module initialized');
        setupEventListeners();
        initializeFormState();
    } catch (error) {
        console.error('❌ Module initialization failed:', error);
    }
});
```

### Event Listener Setup
```javascript
function setupEventListeners() {
    // Action button handlers
    const actionButtons = {
        'view': handleView,
        'add': handleAdd,
        'edit': handleEdit,
        'delete': handleDelete,
        'save': handleSave,
        'cancel': handleCancel
    };
    
    Object.entries(actionButtons).forEach(([action, handler]) => {
        const btn = document.querySelector(`[data-action="${action}"]`);
        if (btn) {
            btn.addEventListener('click', handler);
        }
    });
    
    // Primary key field - search on Enter
    const primaryKeyField = document.getElementById('primaryKey');
    if (primaryKeyField) {
        primaryKeyField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleView();
        });
    }
}
```

### Form State Management
```javascript
function initializeFormState() {
    setEditMode(false);
    updateButtonStates();
}

function setEditMode(enabled) {
    const formFields = [
        'field1', 'field2', 'field3' // Add all field IDs
    ];
    
    formFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field && fieldId !== 'primaryKey') { // Always keep primary key enabled
            if (field.type === 'checkbox') {
                field.disabled = !enabled;
            } else {
                if (enabled) {
                    field.removeAttribute('readonly');
                } else {
                    field.setAttribute('readonly', true);
                }
            }
        }
    });
    
    isEditMode = enabled;
    updateButtonStates();
}
```

### Button State Machine
```javascript
function updateButtonStates() {
    const buttons = {
        view: document.querySelector('[data-action="view"]'),
        add: document.querySelector('[data-action="add"]'),
        edit: document.querySelector('[data-action="edit"]'),
        delete: document.querySelector('[data-action="delete"]'),
        save: document.querySelector('[data-action="save"]'),
        cancel: document.querySelector('[data-action="cancel"]')
    };
    
    // Default State: Only View and Cancel active
    if (!currentRecord && !isEditMode && !recordNotFound) {
        buttons.view.style.opacity = '1';
        buttons.add.style.opacity = '0.5';
        buttons.edit.style.opacity = '0.5';
        buttons.delete.style.opacity = '0.5';
        buttons.save.style.opacity = '0.5';
        buttons.cancel.style.opacity = '1';
    }
    
    // Record Not Found: View, Add, Cancel active
    else if (recordNotFound && !isEditMode) {
        buttons.view.style.opacity = '1';
        buttons.add.style.opacity = '1';
        buttons.edit.style.opacity = '0.5';
        buttons.delete.style.opacity = '0.5';
        buttons.save.style.opacity = '0.5';
        buttons.cancel.style.opacity = '1';
    }
    
    // Record Found: View, Edit, Delete, Cancel active
    else if (currentRecord && !isEditMode) {
        buttons.view.style.opacity = '1';
        buttons.add.style.opacity = '0.5';
        buttons.edit.style.opacity = '1';
        buttons.delete.style.opacity = '1';
        buttons.save.style.opacity = '0.5';
        buttons.cancel.style.opacity = '1';
    }
    
    // Edit/Add Mode: Only Save and Cancel active
    else if (isEditMode) {
        buttons.view.style.opacity = '0.5';
        buttons.add.style.opacity = '0.5';
        buttons.edit.style.opacity = '0.5';
        buttons.delete.style.opacity = '0.5';
        buttons.save.style.opacity = '1';
        buttons.cancel.style.opacity = '1';
    }
}
```

### Snackbar Notifications
```javascript
function showStatus(message, type = 'info', details = null) {
    const statusDiv = document.getElementById('statusMsg');
    if (!statusDiv) return;
    
    // Clear any existing timeout
    if (statusTimeout) {
        clearTimeout(statusTimeout);
        statusTimeout = null;
    }
    
    // Reset and configure
    statusDiv.className = 'alert';
    statusDiv.classList.add(`alert-${type}`, 'd-flex');
    
    // Icon mapping
    const icons = {
        success: 'bi-check-circle-fill',
        danger: 'bi-x-circle-fill',
        warning: 'bi-exclamation-triangle-fill',
        info: 'bi-info-circle-fill'
    };
    
    statusDiv.innerHTML = `
        <i class="bi ${icons[type] || icons.info}"></i>
        <span>${message}${details ? '<br><small>' + details + '</small>' : ''}</span>
        <button type="button" class="btn-close" aria-label="Close"></button>
    `;
    
    // Show with animation
    statusDiv.style.display = 'flex';
    
    // Close button handler
    const closeBtn = statusDiv.querySelector('.btn-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            statusDiv.classList.add('hiding');
            setTimeout(() => {
                statusDiv.style.display = 'none';
                statusDiv.className = 'alert';
                statusDiv.innerHTML = '';
            }, 300);
        });
    }
    
    // Auto-hide after 3 seconds
    statusTimeout = setTimeout(() => {
        statusDiv.classList.add('hiding');
        setTimeout(() => {
            statusDiv.style.display = 'none';
            statusDiv.className = 'alert';
            statusDiv.innerHTML = '';
        }, 300);
    }, 3000);
}
```

---

## Service Layer Integration

### Service Structure
```javascript
// In: assets/js/services/moduleName/moduleService.js
(function(window) {
    'use strict';
    
    const ModuleService = {
        /**
         * Get records by ID
         * @param {Object} requestData - Request parameters
         * @returns {Promise<Object>} Normalized response
         */
        async getRecords(requestData) {
            const fullRequest = {
                FormID: "dbo.p_GetRecords",
                ...requestData
            };
            
            const result = await window.CoreApi.makeRequestEnvelope(fullRequest);
            return result;
        },
        
        /**
         * Add or edit record
         * @param {Object} requestData - Request parameters
         * @returns {Promise<Object>} Normalized response
         */
        async addEditRecord(requestData) {
            const fullRequest = {
                FormID: "dbo.p_AddEditRecord",
                ...requestData
            };
            
            const result = await window.CoreApi.makeRequestEnvelope(fullRequest);
            return result;
        },
        
        /**
         * Close/delete record
         * @param {Object} requestData - Request parameters
         * @returns {Promise<Object>} Normalized response
         */
        async closeRecord(requestData) {
            const fullRequest = {
                FormID: "dbo.p_CloseRecord",
                ...requestData
            };
            
            const result = await window.CoreApi.makeRequestEnvelope(fullRequest);
            return result;
        }
    };
    
    window.ModuleService = ModuleService;
})(window);
```

### Service Loader Integration
```javascript
// In: assets/js/services/shared/serviceLoader.js
// Add this method to ServiceLoader object:

async loadModuleService() {
    if (window.ModuleService) {
        console.log('✅ ModuleService already loaded');
        return;
    }
    
    await this.loadCore(); // Ensure CoreApi is loaded first
    
    const script = document.createElement('script');
    script.src = '/assets/js/services/moduleName/moduleService.js';
    script.async = false;
    
    return new Promise((resolve, reject) => {
        script.onload = () => {
            if (window.ModuleService) {
                console.log('✅ ModuleService loaded successfully');
                resolve();
            } else {
                reject(new Error('ModuleService not available after load'));
            }
        };
        script.onerror = () => reject(new Error('Failed to load ModuleService'));
        document.head.appendChild(script);
    });
}
```

---

## Button State Management

### State Diagram
```
┌─────────────────────────────────────────────────────────────┐
│                      DEFAULT STATE                          │
│  View: Active  |  Add: Disabled  |  Edit: Disabled          │
│  Delete: Disabled  |  Save: Disabled  |  Cancel: Active     │
└────────────────────┬────────────────────────────────────────┘
                     │ View (Not Found)
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  RECORD NOT FOUND STATE                     │
│  View: Active  |  Add: Active  |  Edit: Disabled            │
│  Delete: Disabled  |  Save: Disabled  |  Cancel: Active     │
└────────────────────┬────────────────────────────────────────┘
                     │ Add Click
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      ADD/EDIT MODE                          │
│  View: Disabled  |  Add: Disabled  |  Edit: Disabled        │
│  Delete: Disabled  |  Save: Active  |  Cancel: Active       │
└────────────────────┬────────────────────────────────────────┘
                     │ View (Found)
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    RECORD FOUND STATE                       │
│  View: Active  |  Add: Disabled  |  Edit: Active            │
│  Delete: Active  |  Save: Disabled  |  Cancel: Active       │
└─────────────────────────────────────────────────────────────┘
```

---

## Modal/Data Entry Patterns

### Data Entry HTML Template
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Data Entry Name</title>
    <link rel="preconnect" href="https://cdn.jsdelivr.net" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" />
    <link rel="stylesheet" href="../module-name.css" />
</head>
<body>
    <div class="dataentry-container">
        <div class="dataentry-main">
            <!-- Content Area -->
            <div class="dataentry-content">
                <section class="card">
                    <div class="card-body">
                        <!-- Content here - NO card-header (title shown in modal header) -->
                    </div>
                </section>
            </div>
            
            <!-- Right Sidebar Actions -->
            <div class="dataentry-sidebar">
                <div class="dataentry-actions">
                    <button type="button" class="action-btn edit" data-de-action="edit">
                        <i class="bi bi-pencil-fill" aria-hidden="true"></i>
                        <span>Edit</span>
                    </button>
                    <button type="button" class="action-btn save" data-de-action="save" style="opacity: 0.5;">
                        <i class="bi bi-save-fill" aria-hidden="true"></i>
                        <span>Save</span>
                    </button>
                    <button type="button" class="action-btn cancel" data-dataentry-close>
                        <i class="bi bi-x-circle" aria-hidden="true"></i>
                        <span>Cancel</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        (function () {
            const close = () => window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
            
            document.querySelectorAll('[data-dataentry-close]').forEach((btn) => {
                btn.addEventListener('click', () => close());
            });
            
            // Additional data entry logic here
        })();
    </script>
</body>
</html>
```

### Modal Control JavaScript
```javascript
// In main module HTML file
const popupModalEl = document.getElementById('moduleDataEntryModal');
const popupFrame = document.getElementById('moduleDataEntryFrame');
const popupTitleEl = document.getElementById('moduleDataEntryTitle');
const popupModal = popupModalEl ? bootstrap.Modal.getOrCreateInstance(popupModalEl) : null;

const openPopup = (src, title) => {
    if (!popupModal || !popupFrame) return;
    popupFrame.src = src;
    if (popupTitleEl && title) {
        popupTitleEl.textContent = title;
    }
    popupModal.show();
};

const closePopup = () => {
    if (!popupModal) return;
    popupModal.hide();
};

// Listen for close messages from iframe
window.addEventListener('message', (event) => {
    if (event?.data?.type !== 'kairo-dataentry-close') return;
    if (event.source !== popupFrame.contentWindow) return;
    closePopup();
});

// Nav item click handler
document.querySelector('.sidebar')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-module-open]');
    if (!btn) return;
    e.preventDefault();
    const src = btn.getAttribute('data-module-open');
    if (!src) return;
    const title = btn.querySelector('span')?.textContent || 'Data Entry';
    openPopup(src, title);
});
```

---

## Form Layouts

### Two-Column Form
```html
<div class="form-grid two-col">
    <div class="form-control-group">
        <label for="field1" class="form-label required">
            <i class="bi bi-hash" aria-hidden="true"></i>
            <span>Field 1</span>
        </label>
        <input type="text" id="field1" class="form-control" placeholder="Enter value" />
    </div>
    <div class="form-control-group">
        <label for="field2" class="form-label">
            <i class="bi bi-tag" aria-hidden="true"></i>
            <span>Field 2</span>
        </label>
        <input type="text" id="field2" class="form-control" placeholder="Enter value" />
    </div>
</div>
```

### Three-Column Form (Audit Fields)
```html
<div class="form-grid three-col">
    <div class="form-control-group">
        <label for="createdBy" class="form-label">
            <i class="bi bi-person-badge" aria-hidden="true"></i>
            <span>Created By</span>
        </label>
        <input type="text" id="createdBy" class="form-control" readonly />
    </div>
    <div class="form-control-group">
        <label for="modifiedBy" class="form-label">
            <i class="bi bi-person-gear" aria-hidden="true"></i>
            <span>Modified By</span>
        </label>
        <input type="text" id="modifiedBy" class="form-control" readonly />
    </div>
    <div class="form-control-group">
        <label for="supervisedBy" class="form-label">
            <i class="bi bi-person-check" aria-hidden="true"></i>
            <span>Supervised By</span>
        </label>
        <input type="text" id="supervisedBy" class="form-control" readonly />
    </div>
</div>
```

### Table Layout
```html
<div class="data-table">
    <table style="width: 100%; border-collapse: collapse;">
        <thead>
            <tr style="background: var(--primary); color: var(--white);">
                <th style="padding: 8px; border: 1px solid var(--border);">Column 1</th>
                <th style="padding: 8px; border: 1px solid var(--border);">Column 2</th>
                <th style="padding: 8px; border: 1px solid var(--border); text-align: center;">Action</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td colspan="3" style="padding: 20px; text-align: center; color: var(--text-light);">
                    No records to display.
                </td>
            </tr>
        </tbody>
    </table>
</div>
```

---

## API Integration

### View/Search Handler
```javascript
async function handleView() {
    const primaryKey = document.getElementById('primaryKey').value.trim();
    
    if (!primaryKey) {
        showStatus('Please enter a search value', 'warning');
        return;
    }
    
    try {
        const requestData = {
            RecordID: primaryKey,
            BranchID: window.Environment?.defaultBranchId || '',
            OperatorID: window.Environment?.operatorId || '',
            Direction: 0 // 0 = exact, 1 = next, -1 = previous
        };
        
        const response = await ModuleService.getRecords(requestData);
        
        if (!response.success) {
            showStatus(response.message || 'Failed to fetch record', 'danger');
            recordNotFound = true;
            currentRecord = null;
            clearFormFields(true); // Preserve primary key
            updateButtonStates();
            return;
        }
        
        // Parse response - adjust based on your API structure
        const recordData = response.data?.Details01?.[0];
        
        if (!recordData) {
            showStatus('Record not found', 'warning');
            recordNotFound = true;
            currentRecord = null;
            clearFormFields(true);
            updateButtonStates();
            return;
        }
        
        // Success
        currentRecord = { ...recordData };
        recordNotFound = false;
        populateForm(recordData);
        setEditMode(false);
        showStatus(`Record loaded successfully`, 'success');
        
    } catch (error) {
        console.error('View error:', error);
        showStatus('Error fetching record', 'danger', error.message);
    }
}
```

### Add Handler
```javascript
function handleAdd() {
    const primaryKey = document.getElementById('primaryKey').value.trim();
    
    if (!primaryKey) {
        showStatus('Please enter a primary key value', 'warning');
        document.getElementById('primaryKey').focus();
        return;
    }
    
    currentRecord = null;
    recordNotFound = false;
    setEditMode(true);
    
    // Focus first editable field
    const firstField = document.getElementById('firstEditableField');
    if (firstField) firstField.focus();
    
    showStatus('Enter details for new record', 'info');
}
```

### Edit Handler
```javascript
function handleEdit() {
    if (!currentRecord) {
        showStatus('No record to edit', 'warning');
        return;
    }
    
    setEditMode(true);
    showStatus(`Editing record: ${currentRecord.Name || currentRecord.ID}`, 'info');
}
```

### Save Handler
```javascript
async function handleSave() {
    // Validate required fields
    const primaryKey = document.getElementById('primaryKey').value.trim();
    const field1 = document.getElementById('field1').value.trim();
    
    if (!primaryKey || !field1) {
        showStatus('Please fill all required fields', 'warning');
        return;
    }
    
    try {
        const requestData = {
            RecordID: primaryKey,
            Field1: field1,
            // Add all other fields
            NewRecord: currentRecord ? 0 : 1, // 1 for new, 0 for edit
            BranchID: window.Environment?.defaultBranchId || '',
            OperatorID: window.Environment?.operatorId || ''
        };
        
        const response = await ModuleService.addEditRecord(requestData);
        
        if (!response.success) {
            showStatus(response.message || 'Failed to save record', 'danger');
            return;
        }
        
        // Update local state
        currentRecord = { ...requestData };
        recordNotFound = false;
        
        // Refresh form
        populateForm(currentRecord);
        setEditMode(false);
        
        showStatus('Record saved successfully', 'success');
        
    } catch (error) {
        console.error('Save error:', error);
        showStatus('Error saving record', 'danger', error.message);
    }
}
```

### Delete Handler
```javascript
async function handleDelete() {
    if (!currentRecord) {
        showStatus('No record to delete', 'warning');
        return;
    }
    
    if (!confirm(`Are you sure you want to delete this record?`)) {
        return;
    }
    
    try {
        const requestData = {
            RecordID: currentRecord.ID,
            ClosedBy: window.Environment?.operatorId || '',
            ClosedDate: new Date().toISOString(),
            ClosedReasonID: '1',
            ClosedReason: 'User initiated deletion',
            BranchID: window.Environment?.defaultBranchId || '',
            OperatorID: window.Environment?.operatorId || ''
        };
        
        const response = await ModuleService.closeRecord(requestData);
        
        if (!response.success) {
            showStatus(response.message || 'Failed to delete record', 'danger');
            return;
        }
        
        // Clear state
        currentRecord = null;
        recordNotFound = false;
        clearFormFields();
        setEditMode(false);
        
        showStatus('Record deleted successfully', 'success');
        
    } catch (error) {
        console.error('Delete error:', error);
        showStatus('Error deleting record', 'danger', error.message);
    }
}
```

### Cancel Handler
```javascript
function handleCancel() {
    recordNotFound = false;
    
    if (currentRecord) {
        populateForm(currentRecord);
    } else {
        clearFormFields();
    }
    
    setEditMode(false);
    showStatus('Changes cancelled', 'info');
}
```

---

## Implementation Prompt

### Copy and use this prompt to create a new module:

```
Create a new module following the Role Maintenance pattern from MODULE_PATTERN_GUIDE.md with these specifications:

MODULE DETAILS:
- Module Name: [Enter module name, e.g., "Customer Maintenance"]
- Module ID: [Enter ID prefix, e.g., "CUST"]
- Primary Key Field: [Enter field name, e.g., "CustomerID"]
- Database Procedures:
  * Get: [e.g., "dbo.p_GetCustomers"]
  * AddEdit: [e.g., "dbo.p_AddEditCustomer"]
  * Close: [e.g., "dbo.p_CloseCustomer"]

MAIN FORM FIELDS (specify for each field):
1. [Field Name] - Type: [text/number/date/dropdown/checkbox] - Required: [Yes/No] - Icon: [Bootstrap icon class]
2. [Field Name] - Type: [text/number/date/dropdown/checkbox] - Required: [Yes/No] - Icon: [Bootstrap icon class]
[Add more as needed]

DATA ENTRY SCREENS (if applicable):
1. [Screen Name] - Description: [Brief description]
2. [Screen Name] - Description: [Brief description]
[Add more as needed]

IMPLEMENTATION REQUIREMENTS:
1. Create file structure matching Role Maintenance:
   - [module-name].html (main page)
   - [module-name].css (module styles)
   - [module-name].js (business logic)
   - dataEntry/ folder with popup screens

2. Apply complete styling from guide:
   - Three-tier layout (200px left nav, flexible content, 120px right actions)
   - Use CSS variables from :root
   - Card-based form sections
   - Bootstrap Icons for all labels
   - Gradient card headers

3. Implement full JavaScript functionality:
   - Service layer integration
   - Button state machine (4 states: default, not found, found, edit mode)
   - Snackbar notifications with 3-second auto-hide
   - Form validation
   - API integration (View/Add/Edit/Delete/Cancel)
   - Keep primary key field always enabled

4. Create service class:
   - File: assets/js/services/[module-name]/[module-name]Service.js
   - Methods: getRecords(), addEditRecord(), closeRecord()
   - Add loadModuleService() to serviceLoader.js

5. Modal/Data Entry setup:
   - Bootstrap modal with window controls
   - iframe-based content loading
   - dataentry-container structure (content + right sidebar)
   - No duplicate card headers (title in modal only)
   - Message-based close handling

6. Responsive design:
   - Mobile: stack layout vertically, sidebar at bottom
   - Tablet: maintain three-column layout
   - Desktop: full three-column with fixed widths

7. Match exact patterns from Role Maintenance:
   - Button opacity for disabled states
   - readonly for view mode, remove for edit mode
   - Form grid layouts (two-col, three-col)
   - Data table styling
   - Audit fields section (Created/Modified/Supervised)

Generate complete, production-ready code with proper error handling, loading states, and user feedback. Follow all naming conventions and file structure from the guide.
```

---

## Quick Reference Checklist

### HTML Structure
- [ ] Three-tier layout: sidebar (200px) + content (flex) + actions (120px)
- [ ] Bootstrap Icons CDN linked
- [ ] Modal with window controls (minimize, maximize, close)
- [ ] Status message div for snackbars
- [ ] Card components with gradient headers
- [ ] Form grid layouts (two-col, three-col)
- [ ] Data entry files use dataentry-container structure
- [ ] No duplicate headers in modals

### CSS Styling
- [ ] CSS variables defined in :root
- [ ] Module layout grid (200px 1fr 120px)
- [ ] Sidebar, content, action-bar classes
- [ ] Card, card-header, card-body styles
- [ ] Form-grid, form-control-group, form-label
- [ ] Action button variants (view, add, edit, delete, save, cancel)
- [ ] Modal and dataentry styles
- [ ] Snackbar animations (slideInLeft, slideOutLeft)
- [ ] Responsive breakpoints (@media max-width: 768px)

### JavaScript Functionality
- [ ] State variables (currentRecord, isEditMode, recordNotFound, statusTimeout)
- [ ] Service loader integration (loadCore, loadModuleService, loadLookupService)
- [ ] Event listeners setup (buttons, Enter key)
- [ ] initializeFormState() called on load
- [ ] setEditMode() manages field states
- [ ] updateButtonStates() implements state machine
- [ ] showStatus() with animations and auto-hide
- [ ] handleView/Add/Edit/Delete/Save/Cancel implementations
- [ ] API error handling
- [ ] Form validation
- [ ] Modal control (open, close, message handling)

### Service Layer
- [ ] Service file created in assets/js/services/[module]/
- [ ] Three methods: getRecords, addEditRecord, closeRecord
- [ ] CoreApi.makeRequestEnvelope() wrapper
- [ ] Exported to window object
- [ ] loadModuleService() added to serviceLoader.js
- [ ] Service loaded before module initialization

### Best Practices
- [ ] Primary key field always enabled
- [ ] Preserve primary key on "not found" for Add flow
- [ ] Opacity (0.5/1) for button states, not disabled attribute
- [ ] readonly for view mode, remove for edit mode
- [ ] 3-second auto-hide on snackbar notifications
- [ ] Proper error messages with details
- [ ] Console logging for debugging
- [ ] Proper HTML semantics (section, aside, main)
- [ ] ARIA labels for accessibility

---

## Support and Maintenance

### Common Issues and Solutions

**Issue**: Buttons not responding
- Check data-action attributes match event listeners
- Verify button selectors in JavaScript
- Check console for errors

**Issue**: API calls failing
- Verify service is loaded (check ServiceLoader)
- Check FormID matches stored procedure
- Verify Environment variables (defaultBranchId, operatorId)
- Check network tab for request/response

**Issue**: Form fields not enabling/disabling
- Check field IDs match setEditMode() array
- Verify readonly attribute management
- Check checkbox disabled handling separately

**Issue**: Snackbar not showing
- Verify statusMsg div exists
- Check showStatus() is called with correct type
- Check CSS animations are loaded

**Issue**: Modal not opening
- Verify Bootstrap JS is loaded
- Check modal initialization code
- Verify iframe src is set correctly
- Check data-module-open attribute on nav buttons

---

## Version History

- v1.0.0 (2026-01-21) - Initial pattern guide based on Role Maintenance implementation
  - Three-tier layout architecture
  - Service layer integration
  - Button state machine
  - Snackbar notifications
  - Modal/data entry patterns
  - Complete styling guide
  - Implementation prompt

---

## Credits

**Reference Implementation**: Role Maintenance Module  
**Architecture**: Three-tier responsive layout  
**Framework**: Bootstrap 5.3.3, Bootstrap Icons  
**Pattern**: Service layer with CoreApi integration  

---

**End of Guide** - Use the Implementation Prompt section to create new modules following this pattern.
