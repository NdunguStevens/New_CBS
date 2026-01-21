# Data Entry Integration Guide

## Overview

This guide documents the pattern for integrating data entry popup/iframe screens with their parent main screens, enabling seamless data flow and API communication.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Parent Window Setup](#parent-window-setup)
3. [Data Entry (Iframe) Setup](#data-entry-iframe-setup)
4. [API Integration Pattern](#api-integration-pattern)
5. [Loading States](#loading-states)
6. [Error Handling](#error-handling)
7. [Complete Code Templates](#complete-code-templates)
8. [Common Issues & Solutions](#common-issues--solutions)

---

## Architecture Overview

The data entry pattern uses an iframe-based modal system where:

```
┌──────────────────────────────────────────────────────────┐
│ Parent Window (main-screen.html)                          │
│                                                            │
│  ┌──────────────────────────────────────────────────┐    │
│  │ State Management                                  │    │
│  │ • window.currentRecord = { ... }                 │    │
│  │ • window.MyService (API service)                 │    │
│  │ • window.Environment (config)                    │    │
│  └──────────────────────────────────────────────────┘    │
│                                                            │
│  ┌──────────────────────────────────────────────────┐    │
│  │ Bootstrap Modal                                   │    │
│  │  ┌─────────────────────────────────────────────┐ │    │
│  │  │ Iframe (data-entry-screen.html)             │ │    │
│  │  │                                              │ │    │
│  │  │ 1. Access: window.parent.currentRecord      │ │    │
│  │  │ 2. Call: window.parent.MyService.getData()  │ │    │
│  │  │ 3. Display: Render fetched data             │ │    │
│  │  │ 4. Close: postMessage('close')              │ │    │
│  │  └─────────────────────────────────────────────┘ │    │
│  └──────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────┘
```

**Key Principles:**
- Parent window exposes state via `window.currentRecord` (globally accessible)
- Parent window exposes services via `window.MyService`
- Iframe accesses parent data via `window.parent`
- Communication is one-way: iframe reads from parent
- Iframe closes via `postMessage` event

---

## Parent Window Setup

### Step 1: Expose Current Record State

Make your current record accessible to child windows by exposing it on the window object:

```javascript
// At the top of your main script (outside DOMContentLoaded if possible)
// Make currentRecord accessible to child windows (iframes)
window.currentRecord = null;

// Also keep a local reference for internal use
let currentRecord = null;
let isEditMode = false;
```

**Important:** Both `window.currentRecord` and `currentRecord` should be kept in sync!

### Step 2: Synchronize State on Every Update

Update both variables whenever the record changes:

```javascript
// When viewing a record
async function handleView() {
    const recordId = document.getElementById('recordId').value.trim();
    
    if (!recordId) {
        showStatus('Please enter a Record ID to view', 'warning');
        return;
    }
    
    try {
        showStatus('Loading record data...', 'loading');
        
        const requestData = {
            RecordID: recordId,
            OurBranchID: window.Environment?.defaultBranchId || '002',
            OperatorID: window.Environment?.operatorId || 'CSADM'
        };
        
        const response = await window.MyService.getRecord(requestData);
        
        if (!response.success || !response.data?.Details01?.length) {
            currentRecord = null;
            window.currentRecord = null;  // ⚠️ CRITICAL: Clear window state
            showStatus('Record not found', 'error');
            return;
        }
        
        const record = response.data.Details01[0];
        currentRecord = record;
        window.currentRecord = record;  // ⚠️ CRITICAL: Sync window state
        
        populateForm(record);
        showStatus('Record loaded successfully', 'success');
        
    } catch (error) {
        currentRecord = null;
        window.currentRecord = null;  // ⚠️ CRITICAL: Clear on error
        console.error('Record fetch failed:', error);
        showStatus('Failed to load record', 'error');
    }
}

// When clearing form
function clearFormFields() {
    document.getElementById('recordId').value = '';
    document.getElementById('recordName').value = '';
    // ... clear other fields
    
    currentRecord = null;
    window.currentRecord = null;  // ⚠️ CRITICAL: Clear window state
}

// When saving a record
async function handleSave() {
    // ... validation and save logic
    
    const savedRecord = { /* saved data */ };
    currentRecord = savedRecord;
    window.currentRecord = savedRecord;  // ⚠️ CRITICAL: Update window state
    
    populateForm(savedRecord);
}

// When deleting a record
function handleDelete() {
    // ... delete logic
    
    currentRecord = null;
    window.currentRecord = null;  // ⚠️ CRITICAL: Clear window state
    clearFormFields();
}
```

### Step 3: Expose Services Globally

Make sure your service is accessible to child windows:

```javascript
// In your DOMContentLoaded or initialization
document.addEventListener('DOMContentLoaded', async function() {
    const { ServiceLoader } = window;
    
    try {
        await ServiceLoader.loadCore();
        await ServiceLoader.loadMyService();  // Loads to window.MyService
        
        initializeModule();
    } catch (error) {
        console.error('Failed to load services:', error);
    }
});
```

**Verification:** Services loaded via ServiceLoader are automatically exposed on `window` object. Verify with:
```javascript
console.log('Service available:', !!window.MyService);
```

---

## Data Entry (Iframe) Setup

### Step 1: Access Parent State

Create a helper function to safely access parent window data:

```javascript
/**
 * Get record data from parent window
 * @returns {Object|null} The current record or null if not available
 */
function getRecordFromParent() {
    try {
        if (window.parent && window.parent.currentRecord) {
            return window.parent.currentRecord;
        }
    } catch (error) {
        console.error('Cannot access parent record data:', error);
    }
    return null;
}
```

### Step 2: Access Parent Services

Access services from the parent window:

```javascript
/**
 * Get service from parent window
 * @returns {Object|null} The service instance or null
 */
function getParentService() {
    try {
        if (window.parent && window.parent.MyService) {
            return window.parent.MyService;
        }
    } catch (error) {
        console.error('Cannot access parent service:', error);
    }
    return null;
}

/**
 * Get environment config from parent window
 * @returns {Object} Environment configuration
 */
function getEnvironment() {
    try {
        return window.parent?.Environment || {};
    } catch (error) {
        console.error('Cannot access parent environment:', error);
        return {};
    }
}
```

### Step 3: Implement Loading Indicator

```javascript
/**
 * Show or hide loading indicator
 * @param {boolean} show - Whether to show loading
 */
function showLoading(show = true) {
    const tbody = document.querySelector('tbody');
    if (!tbody) return;
    
    if (show) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="padding: 40px; text-align: center; color: var(--text-gray);">
                    <i class="bi bi-hourglass-split" style="font-size: 24px; display: block; margin-bottom: 10px; animation: spin 2s linear infinite;"></i>
                    <span>Loading data...</span>
                </td>
            </tr>
        `;
    }
}

// Add spinner animation
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);
```

### Step 4: Fetch and Display Data

```javascript
let currentRecordData = null;
let fetchedData = [];

/**
 * Fetch data from API using parent record
 */
async function fetchData() {
    currentRecordData = getRecordFromParent();
    
    // Validate parent record exists
    if (!currentRecordData) {
        console.warn('No record selected in parent window');
        showNoRecordMessage();
        return;
    }
    
    const recordId = currentRecordData.RecordID || currentRecordData.id;
    console.log('Fetching data for RecordID:', recordId);
    
    showLoading(true);
    
    try {
        // Get service and environment from parent
        const MyService = getParentService();
        const Environment = getEnvironment();
        
        if (!MyService) {
            throw new Error('Service not available');
        }
        
        // Build request
        const requestData = {
            RecordID: recordId,
            OurBranchID: Environment.defaultBranchId || '002',
            OperatorID: Environment.operatorId || 'CSADM'
        };
        
        console.log('Request data:', requestData);
        
        // Call API
        const response = await MyService.getData(requestData);
        console.log('API response:', response);
        
        if (!response.success) {
            throw new Error(response.message || 'Failed to fetch data');
        }
        
        // Parse response - data might be in Details or Details01
        fetchedData = response.data?.Details || response.data?.Details01 || [];
        console.log('Fetched data:', fetchedData);
        
        // Display data
        if (fetchedData.length > 0) {
            populateTable(fetchedData);
        } else {
            showEmptyState();
        }
        
    } catch (error) {
        console.error('Error fetching data:', error);
        showErrorMessage(error.message);
    }
}

/**
 * Show message when no record is selected
 */
function showNoRecordMessage() {
    const tbody = document.querySelector('tbody');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="padding: 20px; text-align: center; color: var(--warning);">
                    <i class="bi bi-exclamation-triangle" style="font-size: 20px; display: block; margin-bottom: 8px;"></i>
                    Please select a record in the main screen first.
                </td>
            </tr>
        `;
    }
}

/**
 * Show empty state when no data returned
 */
function showEmptyState() {
    const tbody = document.querySelector('tbody');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="padding: 20px; text-align: center; color: var(--text-light);">
                    No data found for this record.
                </td>
            </tr>
        `;
    }
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showErrorMessage(message) {
    const tbody = document.querySelector('tbody');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="padding: 20px; text-align: center; color: var(--danger);">
                    <i class="bi bi-x-circle" style="font-size: 20px; display: block; margin-bottom: 8px;"></i>
                    Error loading data: ${message}
                </td>
            </tr>
        `;
    }
}

/**
 * Populate table with fetched data
 * @param {Array} data - Array of data objects
 */
function populateTable(data) {
    const tbody = document.querySelector('tbody');
    if (!tbody) return;
    
    tbody.innerHTML = data.map(item => `
        <tr>
            <td style="padding: 6px; border: 1px solid var(--border);">${item.Field1 || '-'}</td>
            <td style="padding: 6px; border: 1px solid var(--border);">${item.Field2 || '-'}</td>
            <td style="padding: 6px; border: 1px solid var(--border); text-align: center;">
                <input type="checkbox" ${item.IsActive ? 'checked' : ''} disabled />
            </td>
            <!-- Add more columns as needed -->
        </tr>
    `).join('');
}
```

### Step 5: Initialize on Load

```javascript
// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    fetchData();
});

// Also fetch when iframe becomes visible (modal shown)
if (document.readyState === 'complete') {
    fetchData();
}
```

### Step 6: Close Button Handler

```javascript
/**
 * Close the data entry modal
 */
const close = () => window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');

// Wire up close buttons
document.querySelectorAll('[data-dataentry-close]').forEach((btn) => {
    btn.addEventListener('click', () => close());
});
```

---

## API Integration Pattern

### Service Method Template

In your service file (e.g., `roleService.js`):

```javascript
/**
 * Get related data for a record
 * @param {Object} requestData - Request parameters
 * @param {string} requestData.RecordID - The record ID
 * @param {string} requestData.OurBranchID - Branch ID
 * @param {string} requestData.OperatorID - Operator ID
 * @returns {Promise<Object>} Normalized response
 */
async getData(requestData) {
    const envelope = CoreApi.makeRequestEnvelope(
        'dbo.p_GetData',
        requestData
    );
    return CoreApi.post(endpoints.getData, envelope);
}
```

### Request Data Pattern

Standard request structure:

```javascript
const requestData = {
    RecordID: recordId,                                      // Primary identifier
    OurBranchID: Environment.defaultBranchId || '002',      // Branch context
    OperatorID: Environment.operatorId || 'CSADM'           // User context
};
```

### Response Handling Pattern

```javascript
// Call API
const response = await MyService.getData(requestData);

// Check success
if (!response.success) {
    throw new Error(response.message || 'Operation failed');
}

// Parse data (check both common locations)
const data = response.data?.Details || response.data?.Details01 || [];

// Validate data
if (!data || data.length === 0) {
    showEmptyState();
    return;
}

// Process data
processData(data);
```

---

## Loading States

### Loading Indicator States

1. **Loading State** - Show spinner while fetching
2. **Success State** - Display data in table/form
3. **Empty State** - Show message when no data
4. **Error State** - Show error message
5. **No Record State** - Show warning when parent record not selected

### State Transition Flow

```
Initial Load
    ↓
Check Parent Record
    ↓
    ├─→ No Record → Show "Select record in main screen"
    ↓
    └─→ Has Record
            ↓
        Show Loading Spinner
            ↓
        Call API
            ↓
            ├─→ Error → Show Error Message
            ↓
            ├─→ Empty → Show "No data found"
            ↓
            └─→ Success → Populate Table/Form
```

---

## Error Handling

### Error Handling Checklist

```javascript
async function fetchData() {
    // 1. Check parent record exists
    const record = getRecordFromParent();
    if (!record) {
        showNoRecordMessage();
        return;
    }
    
    // 2. Validate required fields
    const recordId = record.RecordID || record.id;
    if (!recordId) {
        showErrorMessage('Invalid record ID');
        return;
    }
    
    try {
        // 3. Check service availability
        const service = getParentService();
        if (!service) {
            throw new Error('Service not available');
        }
        
        // 4. Make API call
        const response = await service.getData(requestData);
        
        // 5. Check response success
        if (!response.success) {
            throw new Error(response.message || 'API call failed');
        }
        
        // 6. Validate data structure
        const data = response.data?.Details || response.data?.Details01;
        if (!data) {
            throw new Error('Invalid response format');
        }
        
        // 7. Check empty data
        if (data.length === 0) {
            showEmptyState();
            return;
        }
        
        // 8. Process data
        populateTable(data);
        
    } catch (error) {
        // 9. Log error for debugging
        console.error('Fetch failed:', error);
        
        // 10. Show user-friendly message
        showErrorMessage(error.message);
    }
}
```

---

## Complete Code Templates

### Parent Window Template

```javascript
// parent-screen.js

// ═══════════════════════════════════════════════════════════════
// STEP 1: EXPOSE STATE GLOBALLY
// ═══════════════════════════════════════════════════════════════

window.currentRecord = null;  // ⚠️ CRITICAL: Expose to child windows
let currentRecord = null;
let isEditMode = false;

// ═══════════════════════════════════════════════════════════════
// STEP 2: LOAD SERVICES
// ═══════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', async function() {
    const { ServiceLoader } = window;
    
    try {
        await ServiceLoader.loadCore();
        await ServiceLoader.loadMyService();
        
        console.log('Services loaded:', {
            MyService: !!window.MyService,
            Environment: !!window.Environment
        });
        
        initializeModule();
    } catch (error) {
        console.error('Failed to load services:', error);
    }
});

// ═══════════════════════════════════════════════════════════════
// STEP 3: SYNCHRONIZE STATE ON ALL UPDATES
// ═══════════════════════════════════════════════════════════════

async function handleView() {
    const recordId = document.getElementById('recordId').value.trim();
    
    if (!recordId) {
        showStatus('Please enter a Record ID', 'warning');
        return;
    }
    
    try {
        showStatus('Loading...', 'loading');
        
        const response = await window.MyService.getRecord({
            RecordID: recordId,
            OurBranchID: window.Environment?.defaultBranchId || '002',
            OperatorID: window.Environment?.operatorId || 'CSADM'
        });
        
        if (!response.success || !response.data?.Details01?.length) {
            currentRecord = null;
            window.currentRecord = null;  // ⚠️ SYNC
            showStatus('Record not found', 'error');
            clearFormFields();
            return;
        }
        
        const record = response.data.Details01[0];
        currentRecord = record;
        window.currentRecord = record;  // ⚠️ SYNC
        
        populateForm(record);
        showStatus('Loaded successfully', 'success');
        
    } catch (error) {
        currentRecord = null;
        window.currentRecord = null;  // ⚠️ SYNC
        console.error('Load failed:', error);
        showStatus('Failed to load', 'error');
    }
}

function clearFormFields() {
    // Clear all form fields
    document.getElementById('recordId').value = '';
    document.getElementById('recordName').value = '';
    
    currentRecord = null;
    window.currentRecord = null;  // ⚠️ SYNC
}

async function handleSave() {
    // Validate and build request
    const savedData = { /* ... */ };
    
    try {
        const response = await window.MyService.saveRecord(savedData);
        
        if (response.success) {
            currentRecord = savedData;
            window.currentRecord = savedData;  // ⚠️ SYNC
            showStatus('Saved successfully', 'success');
        }
    } catch (error) {
        showStatus('Save failed', 'error');
    }
}

function handleDelete() {
    if (confirm('Delete this record?')) {
        // Delete logic
        currentRecord = null;
        window.currentRecord = null;  // ⚠️ SYNC
        clearFormFields();
    }
}
```

### Data Entry Iframe Template

```html
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Data Entry · Screen Name</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" />
    <link rel="stylesheet" href="../module-styles.css" />
</head>
<body>
    <div class="dataentry-container">
        <div class="dataentry-main">
            <div class="dataentry-content">
                <section class="card">
                    <div class="card-body">
                        <div class="data-table">
                            <table style="width: 100%; border-collapse: collapse;">
                                <thead>
                                    <tr style="background: var(--primary); color: var(--white);">
                                        <th style="padding: 8px; border: 1px solid var(--border);">Column 1</th>
                                        <th style="padding: 8px; border: 1px solid var(--border);">Column 2</th>
                                        <th style="padding: 8px; border: 1px solid var(--border);">Column 3</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td colspan="3" style="padding: 20px; text-align: center;">Loading...</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            </div>
            
            <div class="dataentry-sidebar">
                <div class="dataentry-actions">
                    <button type="button" class="action-btn view" data-action="view">
                        <i class="bi bi-eye-fill"></i>
                        <span>View</span>
                    </button>
                    <button type="button" class="action-btn edit" data-action="edit">
                        <i class="bi bi-pencil-fill"></i>
                        <span>Edit</span>
                    </button>
                    <button type="button" class="action-btn save" data-action="save">
                        <i class="bi bi-save-fill"></i>
                        <span>Save</span>
                    </button>
                    <button type="button" class="action-btn cancel" data-dataentry-close>
                        <i class="bi bi-x-circle"></i>
                        <span>Cancel</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        (function () {
            // ═══════════════════════════════════════════════════════════════
            // CONFIGURATION
            // ═══════════════════════════════════════════════════════════════
            
            const SERVICE_NAME = 'MyService';  // Change to your service name
            const GET_DATA_METHOD = 'getData';  // Change to your API method
            
            // ═══════════════════════════════════════════════════════════════
            // STATE
            // ═══════════════════════════════════════════════════════════════
            
            let currentRecordData = null;
            let fetchedData = [];
            
            // ═══════════════════════════════════════════════════════════════
            // PARENT WINDOW ACCESS
            // ═══════════════════════════════════════════════════════════════
            
            function getRecordFromParent() {
                try {
                    if (window.parent && window.parent.currentRecord) {
                        return window.parent.currentRecord;
                    }
                } catch (error) {
                    console.error('Cannot access parent record:', error);
                }
                return null;
            }
            
            function getParentService() {
                try {
                    if (window.parent && window.parent[SERVICE_NAME]) {
                        return window.parent[SERVICE_NAME];
                    }
                } catch (error) {
                    console.error('Cannot access parent service:', error);
                }
                return null;
            }
            
            function getEnvironment() {
                try {
                    return window.parent?.Environment || {};
                } catch (error) {
                    return {};
                }
            }
            
            // ═══════════════════════════════════════════════════════════════
            // UI HELPERS
            // ═══════════════════════════════════════════════════════════════
            
            function showLoading(show = true) {
                const tbody = document.querySelector('tbody');
                if (!tbody) return;
                
                if (show) {
                    tbody.innerHTML = `
                        <tr>
                            <td colspan="3" style="padding: 40px; text-align: center; color: var(--text-gray);">
                                <i class="bi bi-hourglass-split" style="font-size: 24px; display: block; margin-bottom: 10px; animation: spin 2s linear infinite;"></i>
                                <span>Loading data...</span>
                            </td>
                        </tr>
                    `;
                }
            }
            
            function showNoRecordMessage() {
                const tbody = document.querySelector('tbody');
                if (tbody) {
                    tbody.innerHTML = `
                        <tr>
                            <td colspan="3" style="padding: 20px; text-align: center; color: var(--warning);">
                                <i class="bi bi-exclamation-triangle" style="font-size: 20px; display: block; margin-bottom: 8px;"></i>
                                Please select a record in the main screen first.
                            </td>
                        </tr>
                    `;
                }
            }
            
            function showEmptyState() {
                const tbody = document.querySelector('tbody');
                if (tbody) {
                    tbody.innerHTML = `
                        <tr>
                            <td colspan="3" style="padding: 20px; text-align: center; color: var(--text-light);">
                                No data found for this record.
                            </td>
                        </tr>
                    `;
                }
            }
            
            function showErrorMessage(message) {
                const tbody = document.querySelector('tbody');
                if (tbody) {
                    tbody.innerHTML = `
                        <tr>
                            <td colspan="3" style="padding: 20px; text-align: center; color: var(--danger);">
                                <i class="bi bi-x-circle" style="font-size: 20px; display: block; margin-bottom: 8px;"></i>
                                Error: ${message}
                            </td>
                        </tr>
                    `;
                }
            }
            
            // ═══════════════════════════════════════════════════════════════
            // DATA RENDERING
            // ═══════════════════════════════════════════════════════════════
            
            function populateTable(data) {
                const tbody = document.querySelector('tbody');
                if (!tbody) return;
                
                tbody.innerHTML = data.map(item => `
                    <tr>
                        <td style="padding: 6px; border: 1px solid var(--border);">${item.Field1 || '-'}</td>
                        <td style="padding: 6px; border: 1px solid var(--border);">${item.Field2 || '-'}</td>
                        <td style="padding: 6px; border: 1px solid var(--border);">${item.Field3 || '-'}</td>
                    </tr>
                `).join('');
            }
            
            // ═══════════════════════════════════════════════════════════════
            // API INTEGRATION
            // ═══════════════════════════════════════════════════════════════
            
            async function fetchData() {
                currentRecordData = getRecordFromParent();
                
                if (!currentRecordData) {
                    console.warn('No record selected in parent window');
                    showNoRecordMessage();
                    return;
                }
                
                const recordId = currentRecordData.RecordID || currentRecordData.id;
                console.log('Fetching data for RecordID:', recordId);
                
                showLoading(true);
                
                try {
                    const Service = getParentService();
                    const Environment = getEnvironment();
                    
                    if (!Service) {
                        throw new Error('Service not available');
                    }
                    
                    const requestData = {
                        RecordID: recordId,
                        OurBranchID: Environment.defaultBranchId || '002',
                        OperatorID: Environment.operatorId || 'CSADM'
                    };
                    
                    console.log('Request data:', requestData);
                    
                    const response = await Service[GET_DATA_METHOD](requestData);
                    console.log('API response:', response);
                    
                    if (!response.success) {
                        throw new Error(response.message || 'Failed to fetch data');
                    }
                    
                    fetchedData = response.data?.Details || response.data?.Details01 || [];
                    console.log('Fetched data:', fetchedData);
                    
                    if (fetchedData.length > 0) {
                        populateTable(fetchedData);
                    } else {
                        showEmptyState();
                    }
                    
                } catch (error) {
                    console.error('Error fetching data:', error);
                    showErrorMessage(error.message);
                }
            }
            
            // ═══════════════════════════════════════════════════════════════
            // EVENT HANDLERS
            // ═══════════════════════════════════════════════════════════════
            
            const close = () => window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
            
            document.querySelectorAll('[data-dataentry-close]').forEach((btn) => {
                btn.addEventListener('click', () => close());
            });
            
            document.querySelectorAll('[data-action]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const action = btn.getAttribute('data-action');
                    window.alert(action + ' functionality not yet implemented.');
                });
            });
            
            // ═══════════════════════════════════════════════════════════════
            // INITIALIZATION
            // ═══════════════════════════════════════════════════════════════
            
            document.addEventListener('DOMContentLoaded', () => {
                fetchData();
            });
            
            if (document.readyState === 'complete') {
                fetchData();
            }
            
            // ═══════════════════════════════════════════════════════════════
            // STYLES
            // ═══════════════════════════════════════════════════════════════
            
            const style = document.createElement('style');
            style.textContent = `
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        })();
    </script>
</body>
</html>
```

---

## Common Issues & Solutions

### Issue 1: "No role selected in parent window"

**Cause:** `window.currentRecord` is not set or not synchronized

**Solution:**
```javascript
// ✅ CORRECT: Expose globally and keep in sync
window.currentRecord = null;
let currentRecord = null;

// Every time you update currentRecord:
currentRecord = newValue;
window.currentRecord = newValue;  // ALWAYS update both!
```

**Verification:**
```javascript
// In parent window console:
console.log('Current record:', window.currentRecord);

// In iframe console:
console.log('Parent record:', window.parent.currentRecord);
```

---

### Issue 2: "Service not available"

**Cause:** Service not loaded or not exposed on window object

**Solution:**
```javascript
// ✅ Verify service is loaded
console.log('Services:', {
    MyService: !!window.MyService,
    RoleService: !!window.RoleService,
    Environment: !!window.Environment
});

// ✅ ServiceLoader automatically exposes to window
await ServiceLoader.loadMyService();  // Creates window.MyService
```

---

### Issue 3: Data not loading when modal opens

**Cause:** Iframe loads before parent state is ready

**Solution:**
```javascript
// ✅ Use both event listeners
document.addEventListener('DOMContentLoaded', () => {
    fetchData();
});

if (document.readyState === 'complete') {
    fetchData();
}
```

---

### Issue 4: Cannot access parent window

**Cause:** Cross-origin restrictions or parent not accessible

**Solution:**
```javascript
// ✅ Always wrap in try-catch
function getRecordFromParent() {
    try {
        if (window.parent && window.parent.currentRecord) {
            return window.parent.currentRecord;
        }
    } catch (error) {
        console.error('Cannot access parent:', error);
    }
    return null;
}
```

---

### Issue 5: State out of sync

**Cause:** Updating local variable but not window variable

**Solution:**
```javascript
// ❌ WRONG: Only updates local
currentRecord = newValue;

// ✅ CORRECT: Updates both
currentRecord = newValue;
window.currentRecord = newValue;

// 💡 TIP: Create helper function
function setCurrentRecord(value) {
    currentRecord = value;
    window.currentRecord = value;
}
```

---

## Quick Reference Checklist

### Parent Window Checklist

- [ ] Expose state globally: `window.currentRecord = null;`
- [ ] Keep local reference: `let currentRecord = null;`
- [ ] Update both on every change
- [ ] Load services via ServiceLoader
- [ ] Verify services are on window object
- [ ] Clear state on error/delete/clear
- [ ] Set state on view/save/update

### Data Entry Checklist

- [ ] Create `getRecordFromParent()` helper
- [ ] Create `getParentService()` helper
- [ ] Create `getEnvironment()` helper
- [ ] Implement loading states (loading, success, empty, error, no-record)
- [ ] Show loading spinner during fetch
- [ ] Log request and response for debugging
- [ ] Handle all error cases gracefully
- [ ] Parse response (check Details and Details01)
- [ ] Close via postMessage
- [ ] Initialize on DOMContentLoaded + readyState check

### Debugging Checklist

- [ ] Console log parent state: `console.log(window.currentRecord)`
- [ ] Console log service: `console.log(window.MyService)`
- [ ] Console log request data
- [ ] Console log response
- [ ] Console log parsed data
- [ ] Check network tab for API calls
- [ ] Verify response structure matches expectations
- [ ] Test error scenarios

---

## Summary

**Key Principles:**

1. **Expose state on window object** - `window.currentRecord = value`
2. **Keep state synchronized** - Update both local and window variables
3. **Access via window.parent** - Child reads from parent
4. **Services via ServiceLoader** - Automatically exposed on window
5. **Graceful error handling** - Handle all failure scenarios
6. **Loading states** - Provide feedback during async operations
7. **Console logging** - Log for debugging during development

**Critical Pattern:**
```javascript
// Parent:
window.currentRecord = recordData;

// Child:
const record = window.parent.currentRecord;
const service = window.parent.MyService;
const response = await service.getData({ RecordID: record.RecordID });
```

This pattern ensures reliable communication between parent and child windows with proper error handling and loading states.

---

**Document Version:** 1.0  
**Last Updated:** January 21, 2026  
**Related:** MODULE_PATTERN_GUIDE.md, BUTTON_STATE_BEHAVIOR.md
