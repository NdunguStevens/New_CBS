# Account Maintenance Master Prompt - Page Styling Guide

## Overview
This is the definitive reference for adapting **ANY page** to match the Account Maintenance look, feel, and structure. Use this prompt to convert existing pages or create new pages that follow the standard design pattern.

**Key Principle:** All styling comes from `styles.css` - NO individual form CSS files.

---

## LAYOUT TYPES

### Type A: Three-Panel Layout
```
┌─────────────────────────────────────────────────────────────────┐
│  ┌───────────┬─────────────────────────────┬──────────────┐    │
│  │ LEFT NAV  │     CENTER CONTENT          │ RIGHT ACTIONS│    │
│  │ ~11vw     │      Flexible (1fr)         │   ~9vw       │    │
│  └───────────┴─────────────────────────────┴──────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```
**Use for:** Account Maintenance, Client Maintenance, LG Application, etc.

### Type B: Two-Panel Layout (No Left Nav)
```
┌─────────────────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────┬──────────────┐        │
│  │         FORM CONTENT                │ RIGHT ACTIONS│        │
│  │         Flexible (1fr)              │   ~9vw       │        │
│  └─────────────────────────────────────┴──────────────┘        │
└─────────────────────────────────────────────────────────────────┘
```
**Use for:** Simpler forms, data entry screens, projections, etc.

---

## QUICK CONVERSION CHECKLIST

### Step 1: Update HTML Head
```html
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>[Page Title] · [Module Name]</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" />
  <link rel="stylesheet" href="../../assets/css/styles.css" />
  <!-- ❌ REMOVE: Any custom CSS file like page-name.css -->
</head>
```

### Step 2: Update Body Tag
```html
<body class="client-maintenance copilot-theme" data-page="[your-page-name]">
```

### Step 3: Add Background Orbs
```html
<div class="cm-react-orbs" aria-hidden="true">
  <span class="cm-react-orb cm-react-orb--primary"></span>
  <span class="cm-react-orb cm-react-orb--secondary"></span>
  <span class="cm-react-orb cm-react-orb--accent"></span>
</div>
```

### Step 4: Add Your Page to styles.css
Add your `data-page` value to the CSS selector groups (see Section 8).

---

## TYPE A: THREE-PANEL LAYOUT TEMPLATE

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>[Page Title] · [Module Name]</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" />
  <link rel="stylesheet" href="../../assets/css/styles.css" />
</head>

<body class="client-maintenance copilot-theme" data-page="[page-name]">
  <div class="cm-react-orbs" aria-hidden="true">
    <span class="cm-react-orb cm-react-orb--primary"></span>
    <span class="cm-react-orb cm-react-orb--secondary"></span>
    <span class="cm-react-orb cm-react-orb--accent"></span>
  </div>

  <div class="cm-workspace">
    <form id="[formId]" class="cm-shell-form" autocomplete="off" novalidate>

      <!-- LEFT PANEL -->
      <aside class="cm-legacy-nav card-surface" aria-label="Options menu">
        <div class="cm-nav-section">
          <button type="button" class="cm-nav-toggle"
            onclick="this.closest('.cm-nav-section').querySelector('.cm-nav-items').classList.toggle('is-collapsed'); this.querySelector('.bi').classList.toggle('bi-chevron-down'); this.querySelector('.bi').classList.toggle('bi-chevron-right');">
            <span class="cm-nav-toggle__label">Data Entry</span>
            <i class="bi bi-chevron-down"></i>
          </button>
          <div class="cm-nav-items">
            <button type="button" class="cm-legacy-nav__item"><span>View</span></button>
          </div>
        </div>
      </aside>

      <!-- CENTER CONTENT -->
      <section class="cm-legacy-content">
        <section class="cm-top-identifiers card-surface">
          <div class="cm-top-identifiers__grid">
            <!-- Search fields here -->
          </div>
        </section>
        <div class="cm-scroll-region">
          <section class="card-surface">
            <header class="cm-step__header">
              <h3 class="section-title mb-0">Section Title</h3>
            </header>
            <div class="cbs-grid cbs-grid--two cbs-grid--tight">
              <!-- Form fields here -->
            </div>
          </section>
        </div>
      </section>

      <!-- RIGHT PANEL -->
      <aside class="cm-legacy-actions card-surface">
        <div class="cm-legacy-actions__group">
          <p class="cm-legacy-actions__title">Mode switch</p>
          <button type="button" class="cm-shell__action cm-shell__action--primary" data-shell-mode="View">View</button>
          <button type="button" class="cm-shell__action" data-shell-mode="Add" disabled>Add</button>
          <button type="button" class="cm-shell__action" data-shell-mode="Update" disabled>Edit</button>
        </div>
        <div class="cm-legacy-actions__group">
          <p class="cm-legacy-actions__title">Workflow</p>
          <button type="button" class="cm-shell__action cm-shell__action--success" data-submit-action="save" disabled>Save</button>
          <button type="button" class="cm-shell__action cm-shell__action--danger" data-submit-action="cancel" disabled>Cancel</button>
        </div>
      </aside>

    </form>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
  <script src="../../assets/js/environment.js"></script>
  <script src="../../assets/js/auth/auth.config.js"></script>
  <script src="../../assets/js/auth/auth.service.js"></script>
  <script src="../../assets/js/app.js"></script>
  <script src="[page-name].js"></script>
</body>
</html>
```

---

## TYPE B: TWO-PANEL LAYOUT TEMPLATE (No Left Nav)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>[Page Title] · [Module Name]</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" />
  <link rel="stylesheet" href="../../assets/css/styles.css" />
</head>

<body class="client-maintenance copilot-theme" data-page="[page-name]">
  <div class="cm-react-orbs" aria-hidden="true">
    <span class="cm-react-orb cm-react-orb--primary"></span>
    <span class="cm-react-orb cm-react-orb--secondary"></span>
    <span class="cm-react-orb cm-react-orb--accent"></span>
  </div>

  <div class="cm-workspace">
    <form id="[formId]" class="cm-shell-form cm-shell-form--two-panel" autocomplete="off" novalidate>

      <!-- MAIN CONTENT (No Left Nav) -->
      <section class="cm-legacy-content cm-legacy-content--full">
        <div class="cm-scroll-region">
          
          <!-- Section Card -->
          <section class="card-surface">
            <header class="cm-step__header">
              <h3 class="section-title mb-0">Identification</h3>
            </header>
            <div class="cbs-grid cbs-grid--two cbs-grid--tight">
              <!-- Form fields here -->
            </div>
          </section>

          <!-- Another Section -->
          <section class="card-surface">
            <header class="cm-step__header">
              <h3 class="section-title mb-0">Details</h3>
            </header>
            <div class="cbs-grid cbs-grid--two cbs-grid--tight">
              <!-- More form fields -->
            </div>
          </section>

          <!-- Table Section (if needed) -->
          <section class="card-surface">
            <header class="cm-step__header">
              <h3 class="section-title mb-0">Application Details</h3>
            </header>
            <div class="table-responsive">
              <table class="table table-sm table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Column 1</th>
                    <th>Column 2</th>
                  </tr>
                </thead>
                <tbody id="tableBody">
                  <tr>
                    <td colspan="2" class="text-center text-muted py-3">No records to display.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

        </div>
      </section>

      <!-- RIGHT PANEL -->
      <aside class="cm-legacy-actions card-surface">
        <div class="cm-legacy-actions__group">
          <p class="cm-legacy-actions__title">Mode switch</p>
          <button type="button" class="cm-shell__action cm-shell__action--primary" data-shell-mode="View">View</button>
          <button type="button" class="cm-shell__action" data-shell-mode="Add" disabled>Add</button>
          <button type="button" class="cm-shell__action" data-shell-mode="Update" disabled>Edit</button>
        </div>
        <div class="cm-legacy-actions__group">
          <p class="cm-legacy-actions__title">Workflow</p>
          <button type="button" class="cm-shell__action cm-shell__action--success" data-submit-action="save" disabled>Done</button>
          <button type="button" class="cm-shell__action cm-shell__action--danger" data-submit-action="cancel" disabled>Cancel</button>
        </div>
      </aside>

    </form>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
  <script src="../../assets/js/environment.js"></script>
  <script src="../../assets/js/auth/auth.config.js"></script>
  <script src="../../assets/js/auth/auth.service.js"></script>
  <script src="../../assets/js/app.js"></script>
  <script src="[page-name].js"></script>
</body>
</html>
```

---

## FORM FIELD PATTERNS

### Standard Text Input
```html
<div class="cbs-field">
  <label class="cbs-label" for="fieldId">Field Label</label>
  <input type="text" class="form-control" id="fieldId" name="fieldId" />
</div>
```

### Required Field
```html
<div class="cbs-field">
  <label class="cbs-label required" for="fieldId">Required Field</label>
  <input type="text" class="form-control" id="fieldId" name="fieldId" required />
</div>
```

### Select Dropdown
```html
<div class="cbs-field">
  <label class="cbs-label" for="fieldId">Select Field</label>
  <select class="form-select" id="fieldId" name="fieldId">
    <option value="">--Select--</option>
  </select>
</div>
```

### Input with Search Button
```html
<div class="cbs-field">
  <label class="cbs-label" for="fieldId">Searchable Field</label>
  <div class="input-group">
    <input type="text" class="form-control" id="fieldId" name="fieldId" />
    <button class="btn btn-outline-primary" type="button" aria-label="Search">
      <i class="bi bi-search"></i>
    </button>
  </div>
</div>
```

### Segmented ID + Name with Search (for ID lookups)
```html
<div class="cbs-field">
  <label class="cbs-label required" for="branchId">Branch ID</label>
  <div class="input-group">
    <input type="text" class="form-control" id="branchId" name="branchId" style="flex: 0 0 80px;" />
    <input type="text" class="form-control" id="branchName" name="branchName" readonly />
    <button class="btn btn-outline-primary" type="button" aria-label="Search">
      <i class="bi bi-search"></i>
    </button>
  </div>
</div>
```

### Date Input
```html
<div class="cbs-field">
  <label class="cbs-label" for="dateField">Date Field</label>
  <input type="date" class="form-control" id="dateField" name="dateField" />
</div>
```

### Checkbox/Switch
```html
<div class="cbs-field cbs-inline">
  <label class="cbs-label" for="checkField">Checkbox</label>
  <div class="form-check form-switch m-0">
    <input class="form-check-input" type="checkbox" role="switch" id="checkField" name="checkField" />
  </div>
</div>
```

### Readonly Field
```html
<div class="cbs-field">
  <label class="cbs-label" for="readonlyField">Readonly</label>
  <input type="text" class="form-control" id="readonlyField" name="readonlyField" readonly />
</div>
```

---

## GRID LAYOUTS

### Two-Column Grid (Most Common)
```html
<div class="cbs-grid cbs-grid--two cbs-grid--tight">
  <div class="cbs-field">...</div>
  <div class="cbs-field">...</div>
</div>
```

### Four-Column Grid (For Audit Fields)
```html
<div class="cbs-grid cbs-grid--four cbs-grid--tight">
  <div class="cbs-field">...</div>
  <div class="cbs-field">...</div>
  <div class="cbs-field">...</div>
  <div class="cbs-field">...</div>
</div>
```

### Full-Width Field (Spans All Columns)
```html
<div class="cbs-grid cbs-grid--two cbs-grid--tight">
  <div class="cbs-field cbs-full">
    <label class="cbs-label">Full Width Field</label>
    <textarea class="form-control" rows="3"></textarea>
  </div>
</div>
```

---

## SECTION CARDS

### Standard Card with Header
```html
<section class="card-surface">
  <header class="cm-step__header">
    <h3 class="section-title mb-0">Section Title</h3>
  </header>
  <div class="cbs-grid cbs-grid--two cbs-grid--tight">
    <!-- Form fields -->
  </div>
</section>
```

### Card with Inline Action Buttons
```html
<section class="card-surface">
  <header class="cm-step__header">
    <h3 class="section-title mb-0">Details</h3>
  </header>
  <div class="cbs-grid cbs-grid--two cbs-grid--tight">
    <!-- Form fields -->
  </div>
  <div class="d-flex gap-2 mt-3">
    <button type="button" class="btn btn-outline-secondary btn-sm">
      <i class="bi bi-arrow-repeat me-1"></i>Alter
    </button>
    <button type="button" class="btn btn-outline-primary btn-sm">
      <i class="bi bi-check-circle me-1"></i>Update
    </button>
    <button type="button" class="btn btn-outline-danger btn-sm">
      <i class="bi bi-x-circle me-1"></i>Clear
    </button>
  </div>
</section>
```

### Table Card
```html
<section class="card-surface">
  <header class="cm-step__header">
    <h3 class="section-title mb-0">Data Table</h3>
  </header>
  <div class="table-responsive">
    <table class="table table-sm table-hover mb-0">
      <thead class="table-light">
        <tr>
          <th>Column 1</th>
          <th>Column 2</th>
          <th>Column 3</th>
        </tr>
      </thead>
      <tbody id="tableBody">
        <tr>
          <td colspan="3" class="text-center text-muted py-3">No records to display.</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
```

---

## RIGHT PANEL PATTERNS

### Standard Mode Switch + Workflow
```html
<aside class="cm-legacy-actions card-surface">
  <div class="cm-legacy-actions__group">
    <p class="cm-legacy-actions__title">Mode switch</p>
    <button type="button" class="cm-shell__action cm-shell__action--primary" data-shell-mode="View">View</button>
    <button type="button" class="cm-shell__action" data-shell-mode="Add" disabled>Add</button>
    <button type="button" class="cm-shell__action" data-shell-mode="Update" disabled>Edit</button>
  </div>
  <div class="cm-legacy-actions__group">
    <p class="cm-legacy-actions__title">Workflow</p>
    <button type="button" class="cm-shell__action cm-shell__action--success" data-submit-action="save" disabled>Save</button>
    <button type="button" class="cm-shell__action cm-shell__action--danger" data-submit-action="cancel" disabled>Cancel</button>
  </div>
</aside>
```

### With Additional Info Buttons
```html
<aside class="cm-legacy-actions card-surface">
  <!-- Info Links -->
  <div class="cm-legacy-actions__group">
    <p class="cm-legacy-actions__title">Quick Links</p>
    <button type="button" class="cm-shell__action" data-action="group-detail">
      <i class="bi bi-people me-1"></i>Group Detail
    </button>
    <button type="button" class="cm-shell__action" data-action="image">
      <i class="bi bi-image me-1"></i>Image
    </button>
  </div>

  <!-- Mode Switch -->
  <div class="cm-legacy-actions__group">
    <p class="cm-legacy-actions__title">Mode switch</p>
    <button type="button" class="cm-shell__action cm-shell__action--primary" data-shell-mode="View">View</button>
    <button type="button" class="cm-shell__action" data-shell-mode="Add" disabled>Add</button>
    <button type="button" class="cm-shell__action" data-shell-mode="Update" disabled>Edit</button>
  </div>

  <!-- Workflow -->
  <div class="cm-legacy-actions__group">
    <p class="cm-legacy-actions__title">Workflow</p>
    <button type="button" class="cm-shell__action cm-shell__action--success" data-submit-action="save" disabled>Done</button>
    <button type="button" class="cm-shell__action cm-shell__action--danger" data-submit-action="cancel" disabled>Cancel</button>
  </div>
</aside>
```

---

## CSS CLASS REFERENCE

### Layout Classes
| Class | Purpose |
|-------|---------|
| `.cm-workspace` | Main wrapper for entire page |
| `.cm-shell-form` | Grid container (3-column) |
| `.cm-shell-form--two-panel` | Grid container (2-column, no left nav) |
| `.cm-legacy-nav` | Left navigation panel |
| `.cm-legacy-content` | Center content area |
| `.cm-legacy-content--full` | Center content spanning left+center |
| `.cm-legacy-actions` | Right action panel |
| `.cm-scroll-region` | Scrollable content area |
| `.cm-top-identifiers` | Top search/lookup bar |
| `.card-surface` | White card with shadow |

### Form Field Classes
| Class | Purpose |
|-------|---------|
| `.cbs-field` | Field wrapper (label + input) |
| `.cbs-label` | Field label (uppercase, small) |
| `.cbs-label.required` | Required field label (blue + *) |
| `.form-control` | Bootstrap text input |
| `.form-select` | Bootstrap select dropdown |
| `.input-group` | Input + button combo |
| `.cbs-inline` | Inline label+input |

### Grid Classes
| Class | Purpose |
|-------|---------|
| `.cbs-grid` | Base grid container |
| `.cbs-grid--two` | Two-column responsive grid |
| `.cbs-grid--four` | Four-column responsive grid |
| `.cbs-grid--tight` | Reduced gap spacing |
| `.cbs-full` | Full-width field (spans columns) |

### Button Classes
| Class | Purpose |
|-------|---------|
| `.btn.btn-outline-primary` | Search button (blue) |
| `.btn.btn-outline-secondary` | Action button (gray) |
| `.btn.btn-outline-danger` | Delete/Cancel button (red) |
| `.cm-shell__action` | Right panel button |
| `.cm-shell__action--primary` | Active/highlighted button |
| `.cm-shell__action--success` | Save button (green) |
| `.cm-shell__action--danger` | Cancel button (red) |

### Section Header
| Class | Purpose |
|-------|---------|
| `.cm-step__header` | Section header container |
| `.section-title` | Blue gradient title bar |

---

## CSS INTEGRATION: Adding Your Page

To make your page inherit Account Maintenance styling, add your page's `data-page` value to the CSS selectors in `styles.css`.

### Selector Groups to Update (Search for these in styles.css):

**1. Body palette (around line 8556):**
```css
body[data-page="client-maintenance"],
body[data-page="account-maintenance"],
body[data-page="your-page-name"],  /* ADD YOUR PAGE */
...
```

**2. cm-react-orbs (around line 8694):**
```css
body[data-page="client-maintenance"] .cm-react-orbs,
body[data-page="account-maintenance"] .cm-react-orbs,
body[data-page="your-page-name"] .cm-react-orbs,  /* ADD YOUR PAGE */
...
```

**3. cm-workspace (around line 8777):**
```css
body[data-page="client-maintenance"] .cm-workspace,
body[data-page="account-maintenance"] .cm-workspace,
body[data-page="your-page-name"] .cm-workspace,  /* ADD YOUR PAGE */
...
```

**4. cm-shell-form (around line 8972):**
```css
body[data-page="client-maintenance"] .cm-shell-form,
body[data-page="account-maintenance"] .cm-shell-form,
body[data-page="your-page-name"] .cm-shell-form,  /* ADD YOUR PAGE */
...
```

**5. card-surface (around line 8994):**
```css
body[data-page="client-maintenance"] .card-surface,
body[data-page="account-maintenance"] .card-surface,
body[data-page="your-page-name"] .card-surface,  /* ADD YOUR PAGE */
...
```

### For Two-Panel Layout, Add This CSS:
```css
/* Two-Panel Layout (No Left Nav) */
body[data-page="your-page-name"] .cm-shell-form--two-panel {
  grid-template-columns: minmax(0, 1fr) clamp(110px, 9vw, 150px);
}

body[data-page="your-page-name"] .cm-legacy-content--full {
  grid-column: 1;
}
```

---

## CONVERSION EXAMPLES

### Before (Old Style):
```html
<div class="form-group">
  <label for="branchId">Branch ID</label>
  <div class="segmented-input-group">
    <input type="text" id="branchId" class="form-control segmented-id">
    <div class="segmented-divider"></div>
    <input type="text" id="branchName" class="form-control segmented-name" readonly>
    <button class="btn-search">
      <i class="bi bi-search"></i>
    </button>
  </div>
</div>
```

### After (New Style):
```html
<div class="cbs-field">
  <label class="cbs-label required" for="branchId">Branch ID</label>
  <div class="input-group">
    <input type="text" class="form-control" id="branchId" name="branchId" style="flex: 0 0 80px;" />
    <input type="text" class="form-control" id="branchName" name="branchName" readonly />
    <button class="btn btn-outline-primary" type="button" aria-label="Search">
      <i class="bi bi-search"></i>
    </button>
  </div>
</div>
```

### Before (Old Select):
```html
<div class="form-group">
  <label for="loanPurpose">Loan Purpose</label>
  <select id="loanPurpose" class="form-control">
    <option value="">--Select--</option>
  </select>
</div>
```

### After (New Select):
```html
<div class="cbs-field">
  <label class="cbs-label" for="loanPurpose">Loan Purpose</label>
  <select class="form-select" id="loanPurpose" name="loanPurpose">
    <option value="">--Select--</option>
  </select>
</div>
```

---

## BATCH UPDATE INSTRUCTIONS

When updating multiple pages, follow this order:

### Step 1: Update styles.css
Add all page names to the selector groups at once.

### Step 2: For Each Page, Replace:
1. **Head section**: Remove custom CSS, add styles.css
2. **Body tag**: Add classes and data-page
3. **Add orbs**: After body opening tag
4. **Wrap in cm-workspace**: Main container
5. **Convert form fields**: Use cbs-field pattern
6. **Convert buttons**: Use cm-shell__action pattern
7. **Convert sections**: Use card-surface pattern
8. **Update scripts**: Add auth scripts

### Step 3: Delete Custom CSS Files
Remove any `page-name.css` files that are no longer needed.

---

## SCRIPTS ORDER (Bottom of Body)

```html
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="../../assets/js/environment.js"></script>
<script src="../../assets/js/auth/auth.config.js"></script>
<script src="../../assets/js/auth/auth.service.js"></script>
<script src="../../assets/js/app.js"></script>
<script src="[page-name].js"></script>
```

---

## VISUAL REFERENCE

### Three-Panel Layout:
```
┌──────────────────────────────────────────────────────────────────────────┐
│ ┌─────────────┐ ┌─────────────────────────────────────┐ ┌─────────────┐ │
│ │ 📁 Data...  │ │ ┌─────────────────────────────────┐ │ │ Mode switch │ │
│ │   └ View    │ │ │ 📋 IDENTIFICATION              │ │ │ ┌─────────┐ │ │
│ │ 👁 View     │ │ │   Branch  [0101|Head Office ]🔍│ │ │ │  View   │ │ │
│ │ 🕐 Recent.. │ │ │   Client  [    |           ]🔍│ │ │ │   Add   │ │ │
│ │             │ │ └─────────────────────────────────┘ │ │ │  Edit   │ │ │
│ │             │ │ ┌─────────────────────────────────┐ │ │ └─────────┘ │ │
│ │             │ │ │ 📋 DETAILS                      │ │ │ Workflow    │ │
│ │             │ │ │   Field 1  [              ]    │ │ │ ┌─────────┐ │ │
│ │             │ │ │   Field 2  [--Select--   ▾]    │ │ │ │  Save   │ │ │
│ │             │ │ └─────────────────────────────────┘ │ │ │ Cancel  │ │ │
│ └─────────────┘ └─────────────────────────────────────┘ └─────────────┘ │
└──────────────────────────────────────────────────────────────────────────┘
```

### Two-Panel Layout:
```
┌──────────────────────────────────────────────────────────────────────────┐
│ ┌───────────────────────────────────────────────────────┐ ┌───────────┐ │
│ │ ┌───────────────────────────────────────────────────┐ │ │Mode switch│ │
│ │ │ 📋 IDENTIFICATION                                 │ │ │ ┌───────┐ │ │
│ │ │   Branch  [0101|Head Office ]🔍  Center [   ]🔍  │ │ │ │ View  │ │ │
│ │ │   Group   [    |           ]🔍   Product [  ]🔍  │ │ │ │  Add  │ │ │
│ │ └───────────────────────────────────────────────────┘ │ │ │ Edit  │ │ │
│ │ ┌───────────────────────────────────────────────────┐ │ │ └───────┘ │ │
│ │ │ 📋 DETAILS                                        │ │ │ Workflow  │ │
│ │ │   Amount [        ]    Cycle [      ]            │ │ │ ┌───────┐ │ │
│ │ │   Term   [        ]    Rate  [      ]            │ │ │ │ Done  │ │ │
│ │ │   [Alter] [Update] [Clear]                       │ │ │ │Cancel │ │ │
│ │ └───────────────────────────────────────────────────┘ │ │ └───────┘ │ │
│ │ ┌───────────────────────────────────────────────────┐ │ │           │ │
│ │ │ 📋 APPLICATION TABLE                              │ │ │           │ │
│ │ │ | ID | Name | Amount | ... |                      │ │ │           │ │
│ │ └───────────────────────────────────────────────────┘ │ │           │ │
│ └───────────────────────────────────────────────────────┘ └───────────┘ │
└──────────────────────────────────────────────────────────────────────────┘
```

---

*Last Updated: February 2026*
*Reference: Account Maintenance (customer-management/account-maintenance.html)*
