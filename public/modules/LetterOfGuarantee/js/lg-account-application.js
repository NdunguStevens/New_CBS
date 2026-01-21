(function (global) {
  'use strict';
  
  // Prevent duplicate loading
  if (global.__LGAccountApplicationModuleLoaded) return;
  global.__LGAccountApplicationModuleLoaded = true;

  console.log('[LGAccountApplication] Script loaded');

  let dependenciesReady = false;
  let LGService, LookupService, SearchService;
  let dependenciesPromise = null;
  let keepAliveInterval = null;
  let keepAliveStopTimeout = null;
  let listenersWired = false;
  let initRetryCount = 0;

  // Tracks whether the current form is showing a successfully-loaded record.
  let hasLoadedRecord = false;

  // Prevent mutation-observer feedback loops and excessive DOM churn.
  let isApplyingModeButtonState = false;
  let scheduledModeButtonStateTimer = null;
  let modeButtonsObserver = null;

  const LOOKUP_MODAL_ID = 'lookupModal';
  const LOOKUP_MODAL_LABEL_ID = 'lookupModalLabel';
  const LOOKUP_SEARCH_INPUT_ID = 'lookupSearchInput';
  const LOOKUP_SEARCH_BTN_ID = 'lookupSearchBtn';
  const LOOKUP_CLEAR_BTN_ID = 'lookupClearBtn';
  const LOOKUP_RESULTS_HEADER_ID = 'lookupResultsHeader';
  const LOOKUP_RESULTS_BODY_ID = 'lookupResultsBody';
  const LOOKUP_RESULTS_META_ID = 'lookupResultsMeta';

  let lookupModalInstance = null;
  let activeLookup = null;

  function getEl(id) {
    return document.getElementById(id);
  }

  function setFieldValue(id, value) {
    const el = getEl(id);
    if (!el) return;
    el.value = value ?? '';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function escapeSqlLikeTerm(term) {
    return String(term ?? '').trim().replaceAll("'", "''");
  }

  function ensureLookupModal() {
    const modalEl = getEl(LOOKUP_MODAL_ID);
    if (!modalEl) return null;
    if (!lookupModalInstance && global.bootstrap?.Modal) {
      lookupModalInstance = global.bootstrap.Modal.getOrCreateInstance(modalEl, { backdrop: 'static' });
    }
    return lookupModalInstance;
  }

  function clearLookupResults() {
    const headerEl = getEl(LOOKUP_RESULTS_HEADER_ID);
    const bodyEl = getEl(LOOKUP_RESULTS_BODY_ID);
    const metaEl = getEl(LOOKUP_RESULTS_META_ID);
    if (headerEl) headerEl.innerHTML = '';
    if (bodyEl) bodyEl.innerHTML = '';
    if (metaEl) metaEl.textContent = '';
  }

  function setLookupMeta(text) {
    const metaEl = getEl(LOOKUP_RESULTS_META_ID);
    if (metaEl) metaEl.textContent = text || '';
  }

  function renderLookupResults(rows, columns) {
    const headerEl = getEl(LOOKUP_RESULTS_HEADER_ID);
    const bodyEl = getEl(LOOKUP_RESULTS_BODY_ID);
    if (!headerEl || !bodyEl) return;

    headerEl.innerHTML = '';
    bodyEl.innerHTML = '';

    const headerCells = ['Select', ...columns];
    for (const col of headerCells) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = col;
      headerEl.appendChild(th);
    }

    for (const row of rows) {
      const tr = document.createElement('tr');

      const selectTd = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm btn-success';
      btn.textContent = 'Select';
      btn.addEventListener('click', () => {
        try {
          activeLookup?.onSelect?.(row);
        } finally {
          lookupModalInstance?.hide?.();
        }
      });
      selectTd.appendChild(btn);
      tr.appendChild(selectTd);

      for (const col of columns) {
        const td = document.createElement('td');
        const val = row?.[col];
        td.textContent = val === null || val === undefined ? '' : String(val);
        tr.appendChild(td);
      }

      bodyEl.appendChild(tr);
    }
  }

  // Immediately enable critical fields before anything else
  function forceEnableFields() {
    const fieldsToEnable = ['BranchID', 'ApplicationID'];
    fieldsToEnable.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.disabled = false;
        el.readOnly = false;
        el.removeAttribute('disabled');
        el.removeAttribute('readonly');
        el.removeAttribute('aria-disabled');
        if (el.style) {
          el.style.pointerEvents = '';
          el.style.userSelect = '';
        }
        // Also remove Bootstrap disabled classes if present
        el.classList.remove('disabled');

        // Some legacy controllers disable parent wrappers via classes / pointer-events.
        // Walk up a few levels (until the form) and clear common disabling signals.
        let node = el.parentElement;
        let guard = 0;
        while (node && guard < 6) {
          node.classList?.remove?.('disabled');
          node.removeAttribute?.('aria-disabled');
          if (node.style) {
            if (node.style.pointerEvents === 'none') node.style.pointerEvents = '';
            if (node.style.userSelect === 'none') node.style.userSelect = '';
            if (node.style.opacity) node.style.opacity = '';
          }
          if (node.id === 'lg-application-form') break;
          node = node.parentElement;
          guard += 1;
        }
      }
    });
  }

  function clearLegacyDisabledSignals(el) {
    if (!el) return;
    el.removeAttribute('aria-disabled');
    el.classList?.remove?.('disabled');
    if (el.style) {
      // Force enabled interaction (overrides any CSS that might set pointer-events:none)
      el.style.pointerEvents = 'auto';
      el.style.userSelect = '';
      el.style.opacity = '1';
    }
  }

  function clearDisabledSignalsUpTree(el, maxDepth = 6) {
    let node = el;
    let guard = 0;
    while (node && guard < maxDepth) {
      clearLegacyDisabledSignals(node);
      if (node.hasAttribute?.('disabled')) node.removeAttribute('disabled');
      // Some wrappers use inline styles to block interaction.
      if (node.style?.pointerEvents === 'none') node.style.pointerEvents = '';
      if (node.style?.userSelect === 'none') node.style.userSelect = '';
      node = node.parentElement;
      guard += 1;
    }
  }

  function applyModeButtonState() {
    if (isApplyingModeButtonState) return;
    isApplyingModeButtonState = true;

    const form = document.getElementById('lg-application-form');
    const mode = (form?.dataset?.mode || 'view').toLowerCase();

    const viewBtn = document.querySelector('[data-lg-mode="view"]');
    const addBtn = document.querySelector('[data-lg-mode="add"]');
    const editBtn = document.querySelector('[data-lg-mode="edit"]');
    const deleteBtn = document.querySelector('[data-lg-action="delete"]');
    console.log("view button disabled "+viewBtn.disabled);
    // Some legacy shells disable the whole action panel; clear that too.
    const actionPanel = viewBtn?.closest?.('.cm-legacy-actions') || addBtn?.closest?.('.cm-legacy-actions') || editBtn?.closest?.('.cm-legacy-actions');
    if (actionPanel) {
      clearDisabledSignalsUpTree(actionPanel, 4);
    }
    console.log("view button disabled "+document.querySelector('[data-lg-mode="view"]').disabled);
    try {
      // Always clear any legacy disabling signals first (some pages disable wrappers/pointer-events).
      [viewBtn, addBtn, editBtn, deleteBtn].forEach((btn) => {
        if (!btn) return;
        clearDisabledSignalsUpTree(btn, 4);
        // Some scripts set disabled attribute directly.
        if (btn.hasAttribute('disabled')) btn.removeAttribute('disabled');
        if (btn.disabled) btn.disabled = false;
        // Ensure the button is clickable even if CSS/inline styles were applied.
        if (btn.style) {
          if (btn.style.pointerEvents !== 'auto') btn.style.pointerEvents = 'auto';
          if (btn.style.opacity !== '1') btn.style.opacity = '1';
        }
      });

      // Now apply our intentional disabled states.
      // Requirement: View/Add must be enabled on page load (and remain usable).
      // Keep View/Add enabled even if a record is loaded or the mode is add/edit.
      if (addBtn) addBtn.disabled = false;
      if (viewBtn) viewBtn.disabled = false;

      // Edit/Delete enabled ONLY if a record is loaded (Viewed).
      // Edit can still be disabled while in edit mode (optional UX).
      if (editBtn) editBtn.disabled = !hasLoadedRecord || mode === 'edit';
      if (deleteBtn) deleteBtn.disabled = !hasLoadedRecord;

      // When intentionally disabled, let browser styling handle it.
      if (addBtn?.disabled && addBtn.style) addBtn.style.pointerEvents = '';
      if (editBtn?.disabled && editBtn.style) editBtn.style.pointerEvents = '';
      if (viewBtn?.disabled && viewBtn.style) viewBtn.style.pointerEvents = '';
      if (deleteBtn?.disabled && deleteBtn.style) deleteBtn.style.pointerEvents = '';
    } finally {
      isApplyingModeButtonState = false;
    }
    console.log("view button disabled "+document.querySelector('[data-lg-mode="view"]').disabled);
  }

  function scheduleApplyModeButtonState(delayMs = 0) {
    if (scheduledModeButtonStateTimer) return;
    scheduledModeButtonStateTimer = setTimeout(() => {
      scheduledModeButtonStateTimer = null;
      // Use rAF to batch with browser rendering.
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => applyModeButtonState());
      } else {
        applyModeButtonState();
      }
    }, Math.max(0, Number(delayMs) || 0));
  }

  function lockModeButtonsState() {
    if (modeButtonsObserver) return;

    const form = document.getElementById('lg-application-form');
    const viewBtn = document.querySelector('[data-lg-mode="view"]');
    const addBtn = document.querySelector('[data-lg-mode="add"]');
    const editBtn = document.querySelector('[data-lg-mode="edit"]');
    const deleteBtn = document.querySelector('[data-lg-action="delete"]');
    const actionPanel = viewBtn?.closest?.('.cm-legacy-actions') || addBtn?.closest?.('.cm-legacy-actions') || editBtn?.closest?.('.cm-legacy-actions');

    modeButtonsObserver = new MutationObserver(() => {
      // Avoid feedback loops: schedule a single re-apply after mutations settle.
      if (isApplyingModeButtonState) return;
      scheduleApplyModeButtonState(0);
    });

    [form, actionPanel, viewBtn, addBtn, editBtn, deleteBtn].forEach((el) => {
      if (!el) return;
      modeButtonsObserver.observe(el, {
        attributes: true,
        attributeFilter: ['disabled', 'class', 'style', 'aria-disabled', 'inert']
      });
    });

    // Auto-stop observing after stabilization to prevent long-running overhead.
    setTimeout(() => {
      try {
        modeButtonsObserver?.disconnect?.();
      } finally {
        modeButtonsObserver = null;
      }
    }, 30000);
  }

  function stopUiKeepAlive() {
    if (keepAliveInterval) {
      clearInterval(keepAliveInterval);
      keepAliveInterval = null;
    }
    if (keepAliveStopTimeout) {
      clearTimeout(keepAliveStopTimeout);
      keepAliveStopTimeout = null;
    }
  }

  function startUiKeepAlive(durationMs = 20000) {
    if (keepAliveInterval) return;
    // Keep this conservative: frequent DOM mutations can make the page feel hung.
    keepAliveInterval = setInterval(() => {
      forceEnableFields();
      scheduleApplyModeButtonState(0);
    }, 500);

    // Auto-stop after a short stabilization window.
    keepAliveStopTimeout = setTimeout(() => {
      stopUiKeepAlive();
    }, Math.max(0, Number(durationMs) || 0));
  }

  function lockCriticalFieldsEnabled() {
    const ids = ['BranchID', 'ApplicationID'];
    const observer = new MutationObserver((mutationList) => {
      for (const m of mutationList) {
        const t = m.target;
        if (!t || !ids.includes(t.id)) continue;
        if (m.type === 'attributes') {
          // Any time another script toggles these flags, undo it immediately.
          if (t.disabled || t.readOnly || t.hasAttribute('disabled') || t.hasAttribute('readonly')) {
            forceEnableFields();
          }
        }
      }
    });

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      observer.observe(el, { attributes: true, attributeFilter: ['disabled', 'readonly', 'aria-disabled', 'class', 'style'] });
    });

    // Extra hooks: before the user interacts, re-enable.
    document.addEventListener('pointerdown', forceEnableFields, true);
    document.addEventListener('keydown', forceEnableFields, true);
    window.addEventListener('focus', forceEnableFields, true);
  }

  // Run immediately
  forceEnableFields();
  applyModeButtonState();
  
  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      forceEnableFields();
      applyModeButtonState();
      startUiKeepAlive();
      lockModeButtonsState();

      // Catch any late framework toggles.
      setTimeout(applyModeButtonState, 0);
      setTimeout(applyModeButtonState, 50);
      setTimeout(applyModeButtonState, 250);
    });
  } else {
    forceEnableFields();
    applyModeButtonState();
    startUiKeepAlive();
    lockModeButtonsState();
    setTimeout(applyModeButtonState, 0);
    setTimeout(applyModeButtonState, 50);
    setTimeout(applyModeButtonState, 250);
  }

  // Also run after full load (some shells modify UI after load).
  window.addEventListener('load', () => {
    applyModeButtonState();
  });

  // Load dependencies
  function getAssetsJsBaseUrl() {
    // Resolve relative to the current page so this works under file:// and under
    // different hosting roots (not only at /).
    try {
      return new URL('../../../assets/js/', document.baseURI).toString();
    } catch {
      return '/assets/js/';
    }
  }

  async function ensureDependenciesLoaded() {
    if (dependenciesReady) return;
    if (dependenciesPromise) {
      await dependenciesPromise;
      return;
    }

    const { ServiceLoader } = global;
    if (!ServiceLoader) {
      throw new Error('ServiceLoader not found');
    }

    dependenciesPromise = (async () => {
      console.log('[LGAccountApplication] Loading dependencies...');

      const baseAssetsJs = getAssetsJsBaseUrl();
      const coreApiUrl = new URL('services/shared/coreApi.js', baseAssetsJs).toString();
      const lgServiceUrl = new URL('services/letterOfGuarantee/letterOfGuaranteeService.js', baseAssetsJs).toString();
      const lookupServiceUrl = new URL('services/shared/lookupService.js', baseAssetsJs).toString();
      const searchServiceUrl = new URL('services/shared/searchService.js', baseAssetsJs).toString();

      // Don't call ServiceLoader.loadCore() here because it hard-codes absolute
      // '/assets/js/...' paths. Load what we need relative to the page instead.
      await ServiceLoader.loadScript(coreApiUrl);
      await ServiceLoader.loadScript(lgServiceUrl);
      await ServiceLoader.loadScript(lookupServiceUrl);
      await ServiceLoader.loadScript(searchServiceUrl);

      LGService = await ServiceLoader.waitForService('LetterOfGuaranteeService', 8000);
      LookupService = await ServiceLoader.waitForService('LookupService', 8000);
      SearchService = await ServiceLoader.waitForService('SearchService', 8000);

      dependenciesReady = true;
      console.log('[LGAccountApplication] Dependencies loaded successfully');
    })();

    try {
      await dependenciesPromise;
    } finally {
      // Allow retry if something failed.
      if (!dependenciesReady) dependenciesPromise = null;
    }
  }

  (async () => {
    try {
      await ensureDependenciesLoaded();
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
      } else {
        init();
      }
    } catch (error) {
      console.error('[LGAccountApplication] Failed to load dependencies:', error);

      // Still set up the page shell so clicks respond with actionable messages.
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          try {
            setupEventListeners();
          } catch (e) {
            console.error('[LGAccountApplication] Failed to setup event listeners:', e);
          }
        });
      } else {
        try {
          setupEventListeners();
        } catch (e) {
          console.error('[LGAccountApplication] Failed to setup event listeners:', e);
        }
      }
    }
  })();

  function init() {
    if (!dependenciesReady) {
      initRetryCount += 1;
      if (initRetryCount <= 50) {
        setTimeout(init, 100);
        return;
      }

      console.error('[LGAccountApplication] Dependencies not ready after retries; aborting init.');
      try {
        showToast('Page services did not load. Please refresh and try again.', 'danger');
      } catch {
        // ignore
      }
      document.getElementById("viewBtn").disabled=false;
      return;
    }
    
    console.log('[LGAccountApplication] Initializing page...');
    
    // Force enable fields again
    forceEnableFields();
    lockCriticalFieldsEnabled();
    
    // Set form to view mode initially
    const form = document.getElementById('lg-application-form');
    if (form) {
      setMode(form, 'view');
    }
    
    setupEventListeners();
    loadPurposeDropdown();
    wireLookupModalEvents();

    // Optional: allow end-to-end testing via URL params
    // Example: ?ApplicationID=2024000008&OurBranchID=0104
    try {
      const params = new URLSearchParams(window.location.search || "");
      const applicationIDParam = params.get("ApplicationID") || params.get("applicationID");
      const branchIDParam = params.get("OurBranchID") || params.get("BranchID") || params.get("ourBranchID");

      const applicationEl = document.getElementById("ApplicationID");
      const branchEl = document.getElementById("BranchID");

      if (applicationEl && applicationIDParam && !applicationEl.value) {
        applicationEl.value = applicationIDParam;
      }
      if (branchEl && branchIDParam && !branchEl.value) {
        branchEl.value = branchIDParam;
      }

      // Re-force enable after any late mode toggles
      forceEnableFields();

      if (applicationIDParam && branchIDParam) {
        // Defer a tick so bindings are ready
        setTimeout(() => handleViewApplication(), 0);
      }
    } catch (e) {
      console.warn('[LGAccountApplication] URL param init skipped:', e);
    }
    
    // Keep fields/buttons enabled (interval is started on DOM ready)
    startUiKeepAlive();
    
    console.log('[LGAccountApplication] Page initialized');
  }

  function setupEventListeners() {
    if (listenersWired) return;
    listenersWired = true;

    const form = document.getElementById('lg-application-form');
    
    console.log('[LGAccountApplication] Setting up event listeners...');

    // Fallback: some shells/pages use legacy button ids.
    const legacyViewBtn = document.getElementById('viewBtn');
    if (legacyViewBtn) {
      legacyViewBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        handleViewApplication();
      });
    }

    const legacyAddBtn = document.getElementById('addBtn');
    if (legacyAddBtn) {
      legacyAddBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const form = document.getElementById('lg-application-form');
        hasLoadedRecord = false;
        setMode(form, 'add');
      });
    }
    
    // Intercept ALL clicks in capture phase (before any other handler)
    document.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : e.target?.parentElement;
      if (!target) return;

      const lookupBtn = target.closest('[data-lookup]');
      if (lookupBtn) {
        console.log('[LGAccountApplication] Lookup button clicked:', lookupBtn.getAttribute('data-lookup'));
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        
        const lookupType = lookupBtn.getAttribute('data-lookup');
        handleLookup(lookupType);
        return false;
      }
      
      const modeBtn = target.closest('[data-lg-mode]');
      if (modeBtn) {
        const mode = modeBtn.getAttribute('data-lg-mode');
        console.log('[LGAccountApplication] Mode button clicked:', mode);
        
        if (mode === 'view') {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          handleViewApplication();
          return false;
        } else if (mode === 'add' || mode === 'edit') {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          if (mode === 'add') {
            hasLoadedRecord = false;
          }
          setMode(form, mode);
          return false;
        }
      }
    }, true); // Capture phase - runs BEFORE any other click handlers
    
    console.log('[LGAccountApplication] Event listeners set up');
  }

  // Wire click handling early so the View button responds even if services are still loading.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupEventListeners);
  } else {
    setupEventListeners();
  }

  function setMode(form, mode) {
    if (!form) return;
    
    const normalized = (mode || 'view').toLowerCase();
    form.dataset.mode = normalized;

    const isEditable = normalized === 'add' || normalized === 'edit';
    form.querySelectorAll('[data-editable="true"]').forEach((el) => {
      // Skip BranchID and ApplicationID - keep them always enabled
      if (el.id === 'BranchID' || el.id === 'ApplicationID') {
        el.disabled = false;
      } else {
        el.disabled = !isEditable;
      }
    });

    const saveBtn = form.querySelector('[data-lg-action="save"]');
    const cancelBtn = form.querySelector('[data-lg-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = !isEditable;

    form.querySelectorAll('[data-lg-mode]').forEach((btn) => {
      const btnMode = (btn.getAttribute('data-lg-mode') || '').toLowerCase();
      btn.classList.toggle('is-active', btnMode === normalized);
      btn.setAttribute('aria-pressed', btnMode === normalized ? 'true' : 'false');
    });

    updateViewAddButtonState(form);
  }

  function updateViewAddButtonState(form) {
    // Keep for backward compatibility; implementation centralized.
    applyModeButtonState();
  }

  async function loadPurposeDropdown() {
    try {
      const options = await LookupService.getSystemCodeOptions('PurposeID');
      const select = document.getElementById('PurposeID');
      
      if (select) {
        // Preserve any previously-bound value (e.g., after View loads a record).
        const existingValue = select.value;
        select.innerHTML = '<option value="">--Select--</option>';
        options.forEach(opt => {
          select.innerHTML += `<option value="${opt.value}">${opt.label}</option>`;
        });

        if (existingValue) {
          select.value = existingValue;
        }
      }
    } catch (error) {
      console.error('[LGAccountApplication] Failed to load purpose dropdown:', error);
    }
  }

  function handleLookup(lookupType) {
    openLookup(lookupType);
  }

  function wireLookupModalEvents() {
    const inputEl = getEl(LOOKUP_SEARCH_INPUT_ID);
    const searchBtn = getEl(LOOKUP_SEARCH_BTN_ID);
    const clearBtn = getEl(LOOKUP_CLEAR_BTN_ID);
    if (!inputEl || !searchBtn || !clearBtn) return;

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doLookupSearch();
      }
    });

    searchBtn.addEventListener('click', () => doLookupSearch());
    clearBtn.addEventListener('click', () => {
      inputEl.value = '';
      inputEl.focus();
      clearLookupResults();
      setLookupMeta('');
    });

    const modalEl = getEl(LOOKUP_MODAL_ID);
    modalEl?.addEventListener('shown.bs.modal', () => {
      setTimeout(() => inputEl.focus(), 0);
    });
  }

  function openLookup(kind) {
    const modal = ensureLookupModal();
    if (!modal) {
      showToast('Lookup modal not available on page', 'warning');
      return;
    }

    const modalLabelEl = getEl(LOOKUP_MODAL_LABEL_ID);
    const inputEl = getEl(LOOKUP_SEARCH_INPUT_ID);

    const kindToConfig = {
      branch: {
        title: 'Branch Lookup',
        tableId: 'BranchID',
        whereColumn: 'OurBranchID',
        prefillFromFieldId: 'BranchID',
        onSelect: (row) => {
          setFieldValue('BranchID', row?.OurBranchID);
          setFieldValue('BranchName', row?.BranchName);
        }
      },
      application: {
        title: 'LG Application Lookup',
        tableId: 'LGApplicationID',
        whereColumn: 'ApplicationID',
        prefillFromFieldId: 'ApplicationID',
        onSelect: (row) => {
          setFieldValue('ApplicationID', row?.ApplicationID);
          if (row?.ClientID) setFieldValue('ClientID', row?.ClientID);
          if (row?.ClientName) setFieldValue('ClientName', row?.ClientName);
          if (row?.ProductID) setFieldValue('ProductID', row?.ProductID);
        }
      },
      client: {
        title: 'Client Lookup',
        tableId: 'ClientID',
        whereColumn: 'ClientID',
        prefillFromFieldId: 'ClientID',
        onSelect: (row) => {
          setFieldValue('ClientID', row?.ClientID);
          if (row?.ClientName) setFieldValue('ClientName', row?.ClientName);
          if (row?.FullName) setFieldValue('ClientName', row?.FullName);
          if (row?.Name) setFieldValue('ClientName', row?.Name);
        }
      },
      product: {
        title: 'Product Lookup',
        tableId: 'ProductID',
        whereColumn: 'ProductID',
        prefillFromFieldId: 'ProductID',
        onSelect: (row) => {
          setFieldValue('ProductID', row?.ProductID);
          setFieldValue(
            'ProductName',
            row?.ProductName || row?.ProductDescription || row?.Description || ''
          );
        }
      },
      account: {
        title: 'Account Lookup',
        tableId: 'AccountID',
        whereColumn: 'AccountID',
        prefillFromFieldId: 'AccountID',
        onSelect: (row) => {
          setFieldValue('AccountID', row?.AccountID);
          if (row?.AccountName) setFieldValue('AccountDescription', row?.AccountName);
          if (row?.Description) setFieldValue('AccountDescription', row?.Description);
        }
      }
    };

    const cfg = kindToConfig[kind];
    if (!cfg) {
      showToast('Lookup type not configured', 'warning');
      return;
    }

    activeLookup = cfg;
    if (modalLabelEl) modalLabelEl.textContent = cfg.title;
    clearLookupResults();
    setLookupMeta('');

    if (inputEl) {
      inputEl.value = getEl(cfg.prefillFromFieldId)?.value || '';
    }

    modal.show();
  }

  async function handleViewApplication() {
    console.log('[LGAccountApplication] View application requested');
    const applicationID = document.getElementById('ApplicationID')?.value?.trim?.();
    const branchID = document.getElementById('BranchID')?.value?.trim?.();

    if (!applicationID || !branchID) {
      showToast('Please enter both Branch ID and Application ID', 'warning');
      return;
    }

    try {
      if (!dependenciesReady || !LGService) {
        showToast('Loading services, please wait...', 'info');
        await ensureDependenciesLoaded();
      }

      const requestData = {
        ApplicationID: applicationID,
        OurBranchID: branchID,
        OperatorID: 'CSADM', // TODO: Get from session/auth
        Direction: '0',
        BankID: '12' // TODO: Get from config/session
      };

      const result = await LGService.getLGAccountApplication(requestData);

      if (result.success && result.data) {
        const bound = bindFormData(result.data);
        if (bound) {
          hasLoadedRecord = true;
          const form = document.getElementById('lg-application-form');
          if (form) setMode(form, 'view');
          else updateViewAddButtonState(form);

          // Share context for child LG forms opened from this application.
          // sessionStorage is shared across same-origin iframes within the tab.
          try {
            const ourBranchId = String(document.getElementById('BranchID')?.value || '').trim();
            const accountId = String(document.getElementById('AccountID')?.value || '').trim();
            if (ourBranchId && accountId) {
              sessionStorage.setItem('LG_ACCOUNT_CONTEXT', JSON.stringify({
                OurBranchID: ourBranchId,
                AccountID: accountId,
                AccountSeries: 0,
                ModuleID: 1000,
                OperatorID: 'CSADM',
                Direction: 0
              }));
            }
          } catch {
            // ignore
          }

          // Some environments do not return ProductName in the View response.
          // If it's missing, hydrate it from the product lookup table using ProductID.
          await ensureProductNameHydrated();

          showToast('Application loaded successfully', 'success');
        } else {
          hasLoadedRecord = false;
          const form = document.getElementById('lg-application-form');
          updateViewAddButtonState(form);
          showToast('No record found for the provided Branch ID and Application ID', 'warning');
        }
      } else {
        hasLoadedRecord = false;
        const form = document.getElementById('lg-application-form');
        updateViewAddButtonState(form);
        showToast(result.message || 'Failed to load application', 'danger');
      }
    } catch (error) {
      console.error('[LGAccountApplication] Error loading application:', error);
      hasLoadedRecord = false;
      const form = document.getElementById('lg-application-form');
      updateViewAddButtonState(form);
      showToast('An error occurred while loading the application', 'danger');
    }
  }

  async function ensureProductNameHydrated() {
    try {
      const currentName = String(getEl('ProductName')?.value || '').trim();
      const productId = String(getEl('ProductID')?.value || '').trim();
      if (currentName || !productId) return;
      if (!SearchService) return;

      const ourBranchId = String(getEl('BranchID')?.value || '').trim();
      const escapedId = escapeSqlLikeTerm(productId);
      const whereStmt = `ProductID = '${escapedId}'`;

      const result = await SearchService.search({
        TableID: 'ProductID',
        WhereStmt: whereStmt,
        PrevOrNext: '1',
        RefID: '',
        OperatorID: 'CSADM',
        ModuleID: 1000,
        OurBranchID: ourBranchId
      });

      const rows = result?.data?.Details || [];
      const exact = rows.find((r) => String(r?.ProductID || '').trim() === productId) || rows[0];
      const name = exact?.ProductName || exact?.ProductDescription || exact?.Description || '';
      if (String(name || '').trim()) {
        setFieldValue('ProductName', name);
      }
    } catch (error) {
      console.warn('[LGAccountApplication] Failed to hydrate ProductName:', error);
    }
  }

  function bindFormData(data) {
    // Get the main application data from Details01 array
    // Some backends return Details1 instead of Details01, or use different casing.
    const pickDetailsDataset = (payload) => {
      if (!payload || typeof payload !== 'object') return null;

      const direct = payload.Details01 || payload.Details1 || payload.details01 || payload.details1;
      if (Array.isArray(direct)) return direct;

      const key = Object.keys(payload).find((k) => /^details0?1$/i.test(k));
      const val = key ? payload[key] : null;
      return Array.isArray(val) ? val : null;
    };

    const dataset = pickDetailsDataset(data);
    const appData = dataset?.[0];
    
    if (!appData) {
      return false;
    }

    // Map from whatever the backend actually returns.
    // Many OldAPI payloads vary by column aliases (e.g., ReferenceNo vs ReferenceNumber).
    const firstNonEmpty = (...values) => {
      for (const v of values) {
        if (v === null || v === undefined) continue;
        if (typeof v === 'string') {
          const s = v.trim();
          if (s !== '') return s;
          continue;
        }
        return v;
      }
      return '';
    };

    const normalizeKey = (k) =>
      String(k || '')
        .trim()
        .toLowerCase()
        .replace(/[\s_\-]/g, '');

    const normalizedKeyIndex = (() => {
      const idx = Object.create(null);
      for (const realKey of Object.keys(appData || {})) {
        const nk = normalizeKey(realKey);
        if (nk && !idx[nk]) idx[nk] = realKey;
      }
      return idx;
    })();

    const pick = (obj, keys) => {
      if (!obj) return '';
      for (const k of keys) {
        if (!k) continue;

        // Exact match first
        if (Object.prototype.hasOwnProperty.call(obj, k)) {
          const chosen = firstNonEmpty(obj[k]);
          if (chosen !== '') return chosen;
          continue;
        }

        // Then normalized match (e.g., ProductName vs 'Product Name' / 'Product_Name')
        const realKey = normalizedKeyIndex[normalizeKey(k)];
        if (realKey && Object.prototype.hasOwnProperty.call(obj, realKey)) {
          const chosen = firstNonEmpty(obj[realKey]);
          if (chosen !== '') return chosen;
        }
      }
      return '';
    };

    const mapSpec = {
      BranchID: ['OurBranchID', 'BranchID'],
      BranchName: ['BranchName', 'OurBranchName'],
      ApplicationID: ['ApplicationID', 'LGApplicationID'],
      ApplicationDate: ['ApplicationDate', 'ApplnDate'],
      ClientID: ['ClientID', 'CustomerID'],
      ClientName: ['ClientName', 'CustomerName', 'FullName', 'Name'],
      AccountID: ['AccountID', 'LGAccountID'],
      AccountDescription: ['AccountName', 'AccountDescription', 'Description'],
      ProductID: ['ProductID'],
      ProductName: [
        'ProductName',
        'Product Name',
        'Product_Name',
        'ProdName',
        'ProductDesc',
        'ProductDescription',
        'Description'
      ],
      ReferenceNo: ['ReferenceNumber', 'ReferenceNo', 'Reference'],
      LimitAmount: ['LimitAmount', 'LimitAmt', 'Limit'],
      LocalAmount: ['LocalAmount', 'LocalAmt'],
      ExchangeRate: ['ExchangeRate', 'ExRate', 'Rate'],
      ExpiryDate: ['ExpiryDate', 'ExpirationDate', 'ExpiryOn'],
      Remarks: ['Remarks', 'Remark'],
      // Prefer a human-readable status name if present; otherwise fall back to ID/code.
      ApplicationStatus: ['LGApplnStatusName', 'LGApplnStatus', 'ApplicationStatus', 'LGApplnStatusID', 'Status', 'StatusName'],
      PurposeID: ['PurposeID', 'PurposeCode', 'Purpose'],
      RejectedBy: ['RejectedBy'],
      RejectedOn: ['RejectedOn'],
      RejectionReason: ['RejectedReason', 'RejectionReason'],
      CreatedBy: ['CreatedBy'],
      CreatedOn: ['CreatedOn', 'CreatedDate'],
      ModifiedBy: ['ModifiedBy'],
      ModifiedOn: ['ModifiedOn', 'ModifiedDate'],
      SupervisedBy: ['SupervisedBy', 'ApprovedBy', 'VerifiedBy'],
      SupervisedOn: ['SupervisedOn', 'ApprovedOn', 'VerifiedOn']
    };

    const dateOnlyFields = new Set(['ApplicationDate', 'ExpiryDate']);
    const dateTimeFields = new Set(['RejectedOn', 'CreatedOn', 'ModifiedOn', 'SupervisedOn']);

    Object.keys(mapSpec).forEach((fieldId) => {
      // As a last resort, try mapping by the form field ID directly.
      const raw = firstNonEmpty(
        pick(appData, mapSpec[fieldId]),
        appData?.[fieldId]
      );

      let value = raw;
      if (dateOnlyFields.has(fieldId)) value = formatDate(raw);
      if (dateTimeFields.has(fieldId)) value = formatDateTime(raw);

      setFieldValue(fieldId, value);
    });

    console.log('[LGAccountApplication] View response payload:', data);
    console.log('[LGAccountApplication] Bound row keys:', Object.keys(appData || {}));

    console.log('[LGAccountApplication] Form data bound successfully');
    return true;
  }

  async function doLookupSearch() {
    if (!activeLookup) return;

    const inputEl = getEl(LOOKUP_SEARCH_INPUT_ID);
    const term = escapeSqlLikeTerm(inputEl?.value);
    if (!term) {
      showToast('Enter a search term', 'warning');
      return;
    }

    clearLookupResults();
    setLookupMeta('Searching...');

    try {
      const ourBranchId = getEl('BranchID')?.value || '';
      const whereStmt = `${activeLookup.whereColumn} like '%${term}%'`;

      const result = await SearchService.search({
        TableID: activeLookup.tableId,
        WhereStmt: whereStmt,
        PrevOrNext: '1',
        RefID: '',
        OperatorID: 'CSADM',
        ModuleID: 1000,
        OurBranchID: ourBranchId
      });

      if (!result?.success) {
        setLookupMeta(result?.message || 'Search failed');
        showToast(result?.message || 'Search failed', 'danger');
        return;
      }

      const rows = result?.data?.Details || [];
      if (!rows.length) {
        setLookupMeta('No results');
        showToast('No results found', 'info');
        return;
      }

      const first = rows[0] || {};
      const preferredCols = [
        'OurBranchID',
        'BranchName',
        'ApplicationID',
        'ClientID',
        'ClientName',
        'ProductID',
        'Description',
        'AccountID',
        'AccountName',
        'CurrencyID'
      ];

      const cols = preferredCols.filter((c) => Object.prototype.hasOwnProperty.call(first, c));
      const fallbackCols = Object.keys(first).slice(0, 6);
      const columns = cols.length ? cols : fallbackCols;

      renderLookupResults(rows, columns);
      setLookupMeta(`${rows.length} result(s)`);
    } catch (error) {
      console.error('[LGAccountApplication] Lookup search failed:', error);
      setLookupMeta('Search failed');
      showToast('Search failed', 'danger');
    }
  }

  function showToast(message, type = 'info') {
    const toast = document.getElementById('formToast');
    if (toast) {
      toast.className = `alert alert-${type} mt-3`;
      toast.textContent = message;
      toast.classList.remove('d-none');

      try {
        toast.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch {
        // ignore
      }

      setTimeout(() => toast.classList.add('d-none'), 5000);
    } else {
      // Fallback if toast element doesn't exist
      alert(message);
    }
  }

  function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  }

  function formatDateTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString();
  }

})(window);

// Preserve parent-modal opener behavior (used elsewhere in the module)
(function () {
  'use strict';

  const openParentModal = (modalId, fallbackUrl) => {
    if (!modalId) return false;

    try {
      const parentWin = window.parent;
      const parentBootstrap = parentWin?.bootstrap;
      const modalEl = parentWin?.document?.getElementById(modalId);
      if (parentBootstrap?.Modal && modalEl) {
        parentBootstrap.Modal.getOrCreateInstance(modalEl, {
          backdrop: false,
          focus: false,
          keyboard: true
        }).show();
        return true;
      }
    } catch {
      // Ignore cross-frame errors.
    }

    if (fallbackUrl) {
      window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
      return true;
    }

    return false;
  };

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      const modalOpener = target?.closest?.('[data-open-parent-modal]');
      if (!modalOpener) return;

      event.preventDefault();
      event.stopPropagation();

      const modalId = modalOpener.getAttribute('data-open-parent-modal');
      const fallbackUrl = modalId === 'lgDocumentsModal'
        ? 'lg-documents.html'
        : modalId === 'lgGuarantorsModal'
          ? 'lg-guarantors.html'
          : modalId === 'lgNotesModal'
            ? 'lg-notes.html'
            : undefined;
      openParentModal(modalId, fallbackUrl);
    },
    true
  );
})();
