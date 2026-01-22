# Migration Guide: Moving to New Service Architecture

## Overview

This guide helps you migrate existing pages to the new architecture where:
- HTML files only handle display
- JavaScript files handle service loading and business logic

## Quick Start

### For New Pages

1. Copy the template files:
   - HTML: `modules/_template-page.html`
   - JS: `pages/_template-page.js`

2. Customize for your module

3. Done! Your HTML only loads 2 scripts:
   ```html
   <script src="../../assets/js/services/shared/serviceLoader.js"></script>
   <script src="../../assets/js/pages/your-module/your-page.js"></script>
   ```

### For Existing Pages

Follow this step-by-step migration process.

## Migration Steps

### Step 1: Identify Current Service Dependencies

Look at your HTML file and identify all service scripts:

```html
<!-- BEFORE: Multiple service scripts in HTML -->
<script src="../../assets/js/environment.js"></script>
<script src="../../assets/js/config.js"></script>
<script src="../../assets/js/services/shared/coreApi.js"></script>
<script src="../../assets/js/services/client/clientService.js"></script>
<script src="../../assets/js/services/shared/lookupService.js"></script>
<script src="../../assets/js/services/shared/searchService.js"></script>
<script src="../../assets/js/ui/lookupField.js"></script>
<script src="../../assets/js/pages/your-module/your-page.js"></script>
```

### Step 2: Update HTML File

Remove all service scripts. Keep only ServiceLoader and your page JS:

```html
<!-- AFTER: Only 2 scripts -->
<script src="../../assets/js/services/shared/serviceLoader.js"></script>
<script src="../../assets/js/pages/your-module/your-page.js"></script>
```

### Step 3: Update Page JavaScript File

Add service loading logic to your JS file:

```javascript
(function (global) {
  // Prevent duplicate loading
  if (global.__YourPageLoaded) {
    console.warn("your-page.js already loaded");
    return;
  }
  global.__YourPageLoaded = true;

  /**
   * Load dependencies
   */
  async function loadDependencies() {
    const { ServiceLoader } = global;
    
    if (!ServiceLoader) {
      throw new Error("ServiceLoader not available");
    }

    // Load what you need
    await ServiceLoader.loadCore();
    await ServiceLoader.loadCommonServices(); // Client, Lookup, Search
    
    // Load UI components if needed
    await ServiceLoader.loadUIComponents(['lookupField']);
  }

  /**
   * Initialize page (your existing init logic)
   */
  async function init() {
    // Wait for services to be ready
    const ClientService = await ServiceLoader.waitForService('ClientService');
    const LookupService = await ServiceLoader.waitForService('LookupService');
    
    // YOUR EXISTING INITIALIZATION CODE HERE
    // Just move your current init logic here
  }

  /**
   * Start application
   */
  async function start() {
    try {
      await loadDependencies();
      
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
      } else {
        await init();
      }
    } catch (error) {
      console.error('Failed to start:', error);
    }
  }

  start();
})(window);
```

### Step 4: Test

1. Open your page in browser
2. Check console for errors
3. Verify all functionality works

## Example Migration

### Before (Old Pattern)

**HTML:**
```html
<body>
  <div id="clientForm">
    <!-- form fields -->
  </div>

  <script src="../../assets/js/environment.js"></script>
  <script src="../../assets/js/services/shared/coreApi.js"></script>
  <script src="../../assets/js/services/client/clientService.js"></script>
  <script src="../../assets/js/services/shared/lookupService.js"></script>
  <script src="../../assets/js/pages/client/client-form.js"></script>
</body>
```

**JavaScript (client-form.js):**
```javascript
(function() {
  // Assumes ClientService and LookupService are already loaded
  document.addEventListener('DOMContentLoaded', async () => {
    const types = await LookupService.getClientTypes();
    populateDropdown(types);
  });
})();
```

### After (New Pattern)

**HTML:**
```html
<body>
  <div id="clientForm">
    <!-- form fields -->
  </div>

  <script src="../../assets/js/services/shared/serviceLoader.js"></script>
  <script src="../../assets/js/pages/client/client-form.js"></script>
</body>
```

**JavaScript (client-form.js):**
```javascript
(function(global) {
  if (global.__ClientFormLoaded) return;
  global.__ClientFormLoaded = true;

  async function loadDependencies() {
    await ServiceLoader.loadCore();
    await ServiceLoader.loadClientService();
    await ServiceLoader.loadLookupService();
  }

  async function init() {
    const LookupService = await ServiceLoader.waitForService('LookupService');
    const types = await LookupService.getClientTypes();
    populateDropdown(types);
  }

  async function start() {
    await loadDependencies();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      await init();
    }
  }

  start();
})(window);
```

## ServiceLoader API Reference

### Core Loading Methods

```javascript
// Load core dependencies (Environment, Config, CoreApi)
await ServiceLoader.loadCore();

// Load all common services (Client, Lookup, Search)
await ServiceLoader.loadCommonServices();

// Load specific services
await ServiceLoader.loadClientService();
await ServiceLoader.loadLookupService();
await ServiceLoader.loadSearchService();

// Load UI components
await ServiceLoader.loadUIComponents(['lookupField', 'dataTable']);

// Load any custom script
await ServiceLoader.loadScript(path);
await ServiceLoader.loadScripts([path1, path2, path3]);
```

### Service Availability

```javascript
// Check if service is loaded
if (ServiceLoader.isServiceLoaded('ClientService')) {
  // Use it
}

// Wait for service to become available
const ClientService = await ServiceLoader.waitForService('ClientService', 5000);

// Use the service
const response = await ClientService.getClient({ ClientID: '123' });
```

## Common Patterns

### Pattern 1: Simple Page

```javascript
async function start() {
  await ServiceLoader.loadCore();
  await ServiceLoader.loadLookupService();
  
  const LookupService = await ServiceLoader.waitForService('LookupService');
  // Use LookupService...
}
```

### Pattern 2: Form with Client Operations

```javascript
async function start() {
  await ServiceLoader.loadCommonServices(); // Client, Lookup, Search
  
  const ClientService = await ServiceLoader.waitForService('ClientService');
  const LookupService = await ServiceLoader.waitForService('LookupService');
  
  // Initialize form...
}
```

### Pattern 3: Complex Page with UI Components

```javascript
async function start() {
  await ServiceLoader.loadCore();
  await ServiceLoader.loadCommonServices();
  await ServiceLoader.loadUIComponents(['lookupField', 'dataTable', 'modal']);
  
  // Initialize components...
}
```

## Benefits

1. **Separation of Concerns**: HTML is purely presentational
2. **Lazy Loading**: Only load services when needed
3. **Better Organization**: Dependencies are explicit in JS
4. **Easier Testing**: JS files can be tested independently
5. **Reduced HTML Bloat**: No more long script lists
6. **Flexibility**: Easy to add/remove service dependencies

## Troubleshooting

### Issue: "ServiceLoader not available"
**Solution**: Ensure `serviceLoader.js` is loaded in HTML before your page JS

### Issue: "Timeout waiting for [ServiceName]"
**Solution**: Make sure you're loading that service in `loadDependencies()`

### Issue: Services loading multiple times
**Solution**: Use the duplicate prevention pattern:
```javascript
if (global.__YourPageLoaded) return;
global.__YourPageLoaded = true;
```

### Issue: DOMContentLoaded already fired
**Solution**: Check `document.readyState`:
```javascript
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  await init();
}
```

## Next Steps

1. Start with new pages using the template
2. Migrate existing pages gradually
3. Eventually remove deprecated service files from `/services/` root

For questions, see `services/README.md` or contact the development team.
