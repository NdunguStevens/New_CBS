(() => {
  if (window.__kairoFixedAssetDepRatesLoaded) return;
  window.__kairoFixedAssetDepRatesLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
    currentRecord: null,
    currentUpdateCount: 0, // Track UpdateCount from fetched record for add/edit/delete operations
    isSearching: false // Like FundSourceMaintenance: View attempted but no record loaded
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "info") {
    const toast = qs("#faToast");
    if (!toast) {
      console.log(`[FixedAssetDepRates] Toast (${variant}): ${message}`);
      return;
    }
    toast.textContent = message;
    toast.className = `fa-alert show ${variant}`;
    window.setTimeout(() => toast.classList.remove("show"), 5000);
  }

  function getSessionSafe() {
    try {
      return window.AuthService?.getSession?.() || null;
    } catch {
      return null;
    }
  }

  async function ensureSearchService() {
    if (window.SearchService) return window.SearchService;
    if (window.ServiceLoader?.loadSearchService) {
      await window.ServiceLoader.loadSearchService();
      return window.SearchService;
    }
    return null;
  }

  function ensureRateSearchModal() {
    const existing = qs('#faDepRateSearchModal');
    if (existing) return existing;

    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'faDepRateSearchModal';
    modal.tabIndex = -1;
    modal.setAttribute('aria-hidden', 'true');

    modal.innerHTML = `
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title mb-0">FADepreciationRateID</h6>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="row g-2 align-items-center">
              <div class="col-12 col-lg-5 text-lg-end"><label class="form-label mb-0" for="faDepRateSearchId">Rate ID</label></div>
              <div class="col-12 col-lg-2">
                <select class="form-select form-select-sm" id="faDepRateSearchIdOp">
                  <option value="Like" selected>Like</option>
                  <option value="Exact">Exact</option>
                </select>
              </div>
              <div class="col-12 col-lg-5">
                <input type="text" class="form-control form-control-sm" id="faDepRateSearchId" />
              </div>

              <div class="col-12 col-lg-5 text-lg-end"><label class="form-label mb-0" for="faDepRateSearchDesc">Description</label></div>
              <div class="col-12 col-lg-2">
                <select class="form-select form-select-sm" id="faDepRateSearchDescOp">
                  <option value="Like" selected>Like</option>
                  <option value="Exact">Exact</option>
                </select>
              </div>
              <div class="col-12 col-lg-5">
                <input type="text" class="form-control form-control-sm" id="faDepRateSearchDesc" />
              </div>

              <div class="col-12 text-center mt-2">
                <button type="button" class="btn btn-sm btn-primary px-4" id="faDepRateSearchGo">
                  Search
                </button>
              </div>
            </div>

            <div class="mt-3">
              <div class="small text-muted mb-2" id="faDepRateSearchStatus">&nbsp;</div>
              <div class="table-responsive" style="max-height: 320px;">
                <table class="table table-sm table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th style="width: 44px;">#</th>
                      <th style="width: 220px;">DepreciationRateID</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody id="faDepRateSearchResults">
                    <tr><td colspan="3" class="text-muted">Click Search to load results.</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div class="modal-footer justify-content-between py-2">
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-sm btn-outline-secondary" id="faDepRateSearchPrev" aria-label="Previous">
                <i class="bi bi-arrow-left"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-secondary" id="faDepRateSearchNext" aria-label="Next">
                <i class="bi bi-arrow-right"></i>
              </button>
            </div>
            <button type="button" class="btn btn-sm btn-primary" id="faDepRateSearchOk">OK</button>
          </div>
        </div>
      </div>`;

    document.body.appendChild(modal);
    return modal;
  }

  function setSelectedSearchIndex(modalEl, idx) {
    if (!modalEl) return;
    const tbody = qs('#faDepRateSearchResults');
    if (!tbody) return;

    const rows = Array.from(tbody.querySelectorAll('tr[data-idx]'));
    rows.forEach((tr) => tr.classList.remove('table-active'));

    const target = rows.find((tr) => Number(tr.getAttribute('data-idx')) === Number(idx));
    if (target) {
      target.classList.add('table-active');
      target.scrollIntoView({ block: 'nearest' });
      modalEl.__selectedIdx = Number(idx);
      modalEl.__selectedRow = JSON.parse(target.getAttribute('data-row') || '{}');
    }
  }

  async function confirmSelectedRate(modalEl) {
    const row = modalEl?.__selectedRow;
    const rateId = String(pickRateId(row) || '').trim();
    if (!rateId) {
      setToast('Please select a row first.', 'warning');
      return;
    }

    const rateIdInput = qs('#RateId');
    if (rateIdInput) rateIdInput.value = rateId;
    const desc = pickRateDescription(row);
    if (desc && qs('#Description')) qs('#Description').value = desc;

    if (window.bootstrap?.Modal) {
      const instance = window.bootstrap.Modal.getInstance(modalEl);
      instance?.hide();
    }

    await loadAndPopulateDepreciationRates(0);
  }

  function pickRateId(row) {
    return (
      row?.DepreciationRateID ??
      row?.RateID ??
      row?.FADepreciationRateID ??
      row?.FADepreciationRateIDID ??
      row?.ID ??
      row?.Id ??
      ''
    );
  }

  function pickRateDescription(row) {
    return (row?.Description ?? row?.Name ?? row?.RateName ?? row?.DepreciationRateName ?? '');
  }

  function normalizeSearchRows(resultData) {
    if (!resultData) return [];
    if (Array.isArray(resultData)) return resultData;
    if (Array.isArray(resultData.Details01) && resultData.Details01.length) return resultData.Details01;

    // Most OldAPI search results come back as { Details: [...] }
    if (Array.isArray(resultData.Details) && resultData.Details.length) return resultData.Details;

    // Some wrappers nest the real rows inside the first Details row
    // e.g. { Details: [ { Details: [...] } ] }
    if (Array.isArray(resultData.Details) && resultData.Details[0]?.Details && Array.isArray(resultData.Details[0].Details)) {
      return resultData.Details[0].Details;
    }

    // Fallbacks
    if (Array.isArray(resultData.Details01)) return resultData.Details01;
    if (Array.isArray(resultData.Details)) return resultData.Details;
    return [];
  }

  function renderRateSearchRows(rows) {
    const tbody = qs('#faDepRateSearchResults');
    const status = qs('#faDepRateSearchStatus');
    if (!tbody) return;

    if (!rows.length) {
      if (status) status.textContent = 'No results found.';
      tbody.innerHTML = '<tr><td colspan="3" class="text-muted">No results found.</td></tr>';
      return;
    }

    if (status) status.textContent = `${rows.length} result(s). Click a row to select.`;

    tbody.innerHTML = rows
      .map((row, idx) => {
        const rateId = String(pickRateId(row) || '');
        const desc = String(pickRateDescription(row) || '');
        const json = JSON.stringify(row).replace(/"/g, '&quot;');
        return `
          <tr style="cursor:pointer;" data-idx="${idx}" data-row="${json}">
            <td>${idx + 1}</td>
            <td>${rateId}</td>
            <td>${desc}</td>
          </tr>`;
      })
      .join('');
  }

  async function runRateIdSearch() {
    const service = await ensureSearchService();
    if (!service) {
      setToast('SearchService not available.', 'danger');
      return;
    }

    const session = getSessionSafe();
    const operatorId = session?.operatorId || 'CSADM';
    const branchId = session?.branchId || window.Environment?.defaultOurBranchId || '0101';
    const bankId = window.Environment?.defaultBankId || '00';

    const modalEl = qs('#faDepRateSearchModal');

    const searchId = (qs('#faDepRateSearchId')?.value || '').trim();
    const searchDesc = (qs('#faDepRateSearchDesc')?.value || '').trim();
    const idOp = (qs('#faDepRateSearchIdOp')?.value || 'Like').trim();
    const descOp = (qs('#faDepRateSearchDescOp')?.value || 'Like').trim();

    const esc = (s) => String(s).replace(/'/g, "''");

    const conditions = [];
    if (searchId) {
      if (idOp === 'Exact') conditions.push(`DepreciationRateID='${esc(searchId)}'`);
      else conditions.push(`DepreciationRateID LIKE '%${esc(searchId)}%'`);
    }
    if (searchDesc) {
      if (descOp === 'Exact') conditions.push(`Description='${esc(searchDesc)}'`);
      else conditions.push(`Description LIKE '%${esc(searchDesc)}%'`);
    }
    const whereStmt = conditions.join(' AND ');

    const requestData = {
      WhereStmt: '',
      TableID: 'FADepreciationRateID',
      AdvFilterString: `BankID='${bankId}'`,
      PrevOrNext: 0,
      RefID: '',
      OurBranchID: branchId,
      OperatorID: operatorId,
      ModuleID: 8405,
      SearchKey: searchId || '',
      LanguageID: 'en'
    };

    requestData.WhereStmt = whereStmt;

    const status = qs('#faDepRateSearchStatus');
    const tbody = qs('#faDepRateSearchResults');
    if (status) status.textContent = 'Searching...';
    if (tbody) tbody.innerHTML = '<tr><td colspan="2" class="text-muted">Searching...</td></tr>';

    try {
      const resp = await service.searchClients(requestData);
      if (!resp?.success) {
        if (status) status.textContent = resp?.message || 'Search failed.';
        if (tbody) tbody.innerHTML = `<tr><td colspan="2" class="text-danger">${resp?.message || 'Search failed.'}</td></tr>`;
        return;
      }

      let rows = normalizeSearchRows(resp.data);
      // Enforce the legacy expectation: if Rate ID is provided and Exact is selected,
      // show only that record (client-side safety, even if backend ignores WhereStmt).
      if (searchId && idOp === 'Exact') {
        const key = searchId.toLowerCase();
        rows = rows.filter((r) => String(pickRateId(r) || '').trim().toLowerCase() === key);
      }
      renderRateSearchRows(rows);

      // Store and preselect first row
      if (modalEl) {
        modalEl.__rows = rows;
        modalEl.__selectedRow = null;
        modalEl.__selectedIdx = -1;
        if (rows.length) setSelectedSearchIndex(modalEl, 0);
      }
    } catch (err) {
      if (status) status.textContent = err?.message || 'Search error.';
      if (tbody) tbody.innerHTML = `<tr><td colspan="3" class="text-danger">${err?.message || 'Search error.'}</td></tr>`;
    }
  }

  function goTo(target) {
    if (target === "data-entry") {
      // Stay on this page.
      return;
    }
    if (target === "rate-details") {
      const rateId = (qs("#RateId")?.value || "").trim();
      if (!rateId) {
        setToast("Please select or view a Depreciation Rate first.", "warning");
        return;
      }
      sessionStorage.setItem("kairo_fa_selected_rate_id", rateId);
      openChildOverlay("fixed-asset-depreciation-rate-details.html");
    }
  }

  // --- Child Overlay Management ---
  function openChildOverlay(url) {
    const overlay = qs('[data-child-overlay]');
    const iframe = qs('[data-child-iframe]');
    if (!overlay || !iframe) {
      console.warn('[FixedAssetDepRates] Child overlay elements not found');
      return;
    }
    
    iframe.src = url;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    
    // Listen for close message from child
    window.addEventListener('message', handleChildMessage);
  }

  function closeChildOverlay() {
    const overlay = qs('[data-child-overlay]');
    const iframe = qs('[data-child-iframe]');
    if (!overlay) return;
    
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    if (iframe) iframe.src = 'about:blank';
    
    window.removeEventListener('message', handleChildMessage);
  }

  function handleChildMessage(event) {
    if (event.data === 'closeChildOverlay' || event.data?.action === 'close') {
      closeChildOverlay();
    }
  }

  // Expose for use by child iframe
  window.closeChildOverlay = closeChildOverlay;

  // --- Button logic refactor to match standardized UI ---
  const isActionButton = (target) => {
    const btn = target?.closest('.btn-action');
    if (!btn) return null;
    // First check data-action attribute (standardized pattern)
    const action = btn.getAttribute('data-action');
    if (action) return { btn, text: action.toLowerCase() };
    // Fallback to class-based detection
    if (btn.classList.contains('btn-view')) return { btn, text: 'view' };
    if (btn.classList.contains('btn-add')) return { btn, text: 'add' };
    if (btn.classList.contains('btn-edit')) return { btn, text: 'edit' };
    if (btn.classList.contains('btn-delete')) return { btn, text: 'delete' };
    if (btn.classList.contains('btn-save')) return { btn, text: 'save' };
    if (btn.classList.contains('btn-cancel')) return { btn, text: 'cancel' };
    const text = (btn.textContent || '').trim().toLowerCase();
    return { btn, text };
  };

  function setButtonDisabled(btn, disabled) {
    if (!btn) return;
    btn.disabled = Boolean(disabled);
  }

  function setFormDisabled(disabled, { keepRateIdEnabled = true } = {}) {
    const form = qs('#fa-depreciation-form');
    if (!form) return;
    qsa('input, select, textarea', form).forEach((el) => {
      if (keepRateIdEnabled && el.id === 'RateId') {
        el.disabled = false;
      } else if (el.hasAttribute('data-always-enabled')) {
        el.disabled = false;
      } else {
        el.disabled = Boolean(disabled);
      }
    });
    // Keep search buttons enabled
    qsa('button[data-always-enabled]', form).forEach((btn) => {
      btn.disabled = false;
    });
  }

  function clearDepRateForm({ keepRateId = true } = {}) {
    const form = qs('#fa-depreciation-form');
    const preservedRateId = keepRateId ? (qs('#RateId')?.value || '') : '';
    if (form) form.reset();
    if (keepRateId && qs('#RateId')) qs('#RateId').value = preservedRateId;
  }

  function updateActionState() {
    const hasRecord = !!state.currentRecord;

    const viewBtn = qs('.btn-view');
    const addBtn = qs('.btn-add');
    const editBtn = qs('.btn-edit');
    const deleteBtn = qs('.btn-delete');
    const saveBtn = qs('.btn-save');
    const cancelBtn = qs('.btn-cancel');

    // Add Mode
    if (state.mode === MODES.ADD) {
      setFormDisabled(false, { keepRateIdEnabled: true });
      setButtonDisabled(viewBtn, true);
      setButtonDisabled(addBtn, true);
      setButtonDisabled(editBtn, true);
      setButtonDisabled(deleteBtn, true);
      setButtonDisabled(saveBtn, false);
      setButtonDisabled(cancelBtn, false);
      return;
    }

    // Edit Mode
    if (state.mode === MODES.UPDATE) {
      setFormDisabled(false, { keepRateIdEnabled: false });
      const rateIdInput = qs('#RateId');
      if (rateIdInput) rateIdInput.disabled = true;
      setButtonDisabled(viewBtn, true);
      setButtonDisabled(addBtn, true);
      setButtonDisabled(editBtn, true);
      setButtonDisabled(deleteBtn, true);
      setButtonDisabled(saveBtn, false);
      setButtonDisabled(cancelBtn, false);
      return;
    }

    // View Mode
    setFormDisabled(true, { keepRateIdEnabled: true });
    setButtonDisabled(cancelBtn, false); // cancel always active
    setButtonDisabled(saveBtn, true);

    if (hasRecord) {
      // Record Found
      setButtonDisabled(viewBtn, false);
      setButtonDisabled(addBtn, true);
      setButtonDisabled(editBtn, false);
      setButtonDisabled(deleteBtn, false);
      return;
    }

    if (state.isSearching) {
      // Record Not Found
      setButtonDisabled(viewBtn, false);
      setButtonDisabled(addBtn, false);
      setButtonDisabled(editBtn, true);
      setButtonDisabled(deleteBtn, true);
      return;
    }

    // Default State (Page Load)
    setButtonDisabled(viewBtn, false);
    setButtonDisabled(addBtn, true);
    setButtonDisabled(editBtn, true);
    setButtonDisabled(deleteBtn, true);
  }

  function setMode(nextMode) {
    state.mode = nextMode;
    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;
    updateActionState();
  }

  function bindNav() {
    qsa("[data-fa-nav-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-fa-nav-target");
        if (!target) return;
        goTo(target);
      });
    });

    qsa("[data-fa-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = btn.getAttribute("data-fa-nav") || "";
        if (dir === "prev") {
          loadAndPopulateDepreciationRates(-1); // Previous record
        } else if (dir === "next") {
          loadAndPopulateDepreciationRates(1); // Next record
        }
      });
    });
  }

  // Remove bindModeButtons, use event delegation below

  async function loadAndPopulateDepreciationRates(direction = 0) {
    if (typeof console !== 'undefined' && console.log) {
      console.log('[FixedAssets] loadAndPopulateDepreciationRates called with direction:', direction);
    }
    setToast('Loading Depreciation Rates...', 'info');

    // Load service if needed
    if (!window.FixedAssetsService) {
      if (typeof console !== 'undefined' && console.log) {
        console.log('[FixedAssets] FixedAssetsService not found on window. Attempting to load...');
      }
      if (window.ServiceLoader?.loadFixedAssetsService) {
        await window.ServiceLoader.loadFixedAssetsService();
        setToast('FixedAssetsService loaded.', 'info');
        if (typeof console !== 'undefined' && console.log) {
          console.log('[FixedAssets] FixedAssetsService loaded');
        }
      } else {
        setToast("FixedAssetsService not available.", "danger");
        if (typeof console !== 'undefined' && console.error) {
          console.error('[FixedAssets] ServiceLoader or loadFixedAssetsService missing');
        }
        return;
      }
    }

    setToast("Requesting depreciation rates from API...", "info");
    if (typeof console !== 'undefined' && console.log) {
      console.log('[FixedAssets] Requesting depreciation rates');
    }

    // Prepare request data with required parameters
    const DepreciationRateID = (qs('#RateId')?.value || '').trim();
    const searchingById = Boolean(DepreciationRateID);

    // Match FundSourceMaintenance: only enter the "record not found" state
    // when the user actually searched by key.
    state.isSearching = searchingById;

    // Clear stale state before viewing a new key
    if (searchingById) {
      state.currentRecord = null;
      state.currentUpdateCount = 0;
      clearDepRateForm({ keepRateId: true });
    }
    const requestData = {
      BankID: window.Environment?.defaultBankId || '00',
      OurBranchID: window.Environment?.defaultOurBranchId || '0101',
      DepreciationRateID: DepreciationRateID,
      OperatorID: 'CSADM',
      Direction: direction // Use the direction parameter: 0=current, 1=next, -1=previous
    };

    if (typeof console !== 'undefined' && console.log) {
      console.log('[FixedAssets] Request data:', requestData);
    }
    try {
      const resp = await window.FixedAssetsService.getFADepreciationRates(requestData);
      if (typeof console !== 'undefined' && console.log) {
        console.log('[FixedAssets] API response:', resp);
        console.log('[FixedAssets] Full response JSON:', JSON.stringify(resp, null, 2));
        console.log('[FixedAssets] Response structure:', {
          success: resp?.success,
          hasData: !!resp?.data,
          hasDetails: !!resp?.Details,
          hasDataDetails: !!resp?.data?.Details,
          hasDataDetails01: !!resp?.data?.Details01,
          dataKeys: resp?.data ? Object.keys(resp.data) : [],
          topLevelKeys: resp ? Object.keys(resp) : []
        });
      }

      if (resp && resp.success) {
        // Try multiple possible data locations
        let d = null;
        let dataArray = null;

        // Check various possible locations for the data array
        if (resp.data && Array.isArray(resp.data.Details01) && resp.data.Details01.length > 0) {
          dataArray = resp.data.Details01;
          console.log('[FixedAssets] Found data in resp.data.Details01');
        } else if (resp.data && Array.isArray(resp.data.Details) && resp.data.Details.length > 0) {
          dataArray = resp.data.Details;
          console.log('[FixedAssets] Found data in resp.data.Details');
        } else if (Array.isArray(resp.Details) && resp.Details.length > 0) {
          dataArray = resp.Details;
          console.log('[FixedAssets] Found data in resp.Details');
        } else if (resp.data && Array.isArray(resp.data) && resp.data.length > 0) {
          dataArray = resp.data;
          console.log('[FixedAssets] Found data in resp.data (array)');
        } else if (resp.data && typeof resp.data === 'object' && !Array.isArray(resp.data)) {
          // Data might be a single object, not an array
          d = resp.data;
          console.log('[FixedAssets] Found data as single object in resp.data');
        }

        if (dataArray && dataArray.length > 0) {
          d = dataArray[0];
        }

        if (d) {
          console.log('[FixedAssets] Data to bind:', d);
          bindDepreciationRatesToForm(d);
          state.isSearching = false;
          // Only show success if we actually loaded data
          if (typeof console !== 'undefined' && console.log) {
            console.log('[FixedAssets] Depreciation rates loaded and form populated');
          }
        } else {
          // No data found - show appropriate message
          if (searchingById) {
            // Required UX: after View-by-key with no record, enable Add and guide user to add.
            setToast("Record does not exist, proceed to add a new record", "warning");
          } else {
            setToast("No result found", "warning");
          }
          state.currentRecord = null;
          state.currentUpdateCount = 0;
          // Keep RateId entered, clear the rest so the UI doesn't look like it found a record.
          clearDepRateForm({ keepRateId: true });
          // Stay in View mode with isSearching=true so Add is enabled (FundSourceMaintenance pattern)
          // User must click Add to enter Add mode.
          if (typeof console !== 'undefined' && console.warn) {
            console.warn('[FixedAssets] No depreciation rates found in response data');
            console.warn('[FixedAssets] Full response:', JSON.stringify(resp, null, 2));
          }
        }
      } else {
        if (searchingById) {
          setToast("Record does not exist, proceed to add a new record", "warning");
        } else {
          setToast(resp?.message || "Failed to load depreciation rates.", "danger");
        }
        state.currentRecord = null;
        state.currentUpdateCount = 0;
        if (searchingById) clearDepRateForm({ keepRateId: true });
        // Stay in View mode with isSearching=true so Add is enabled (FundSourceMaintenance pattern)
        if (typeof console !== 'undefined' && console.error) {
          console.error('[FixedAssets] API call failed or returned no data', resp);
        }
      }
    } catch (err) {
      setToast("Error loading depreciation rates.", "danger");
      state.currentRecord = null;
      state.currentUpdateCount = 0;
      if (searchingById) clearDepRateForm({ keepRateId: true });
      if (typeof console !== 'undefined' && console.error) {
        console.error("[FixedAssets] View error", err);
      }
    } finally {
      updateActionState();
    }
  }

  // Helper: bind depreciation rates response to form fields
  function bindDepreciationRatesToForm(data) {
    if (!data || typeof data !== 'object') return;

    state.currentRecord = data;
    // Store UpdateCount from fetched record for use in add/edit/delete operations
    state.currentUpdateCount = data.UpdateCount ?? 0;
    console.log('[FixedAssets] UpdateCount from fetched record:', state.currentUpdateCount);

    // Map API keys to form field IDs
    const map = {
      RateID: 'RateId',
      Description: 'Description',
      DepreciationMethod: 'DepreciationMethod',
      DepreciationMethodID: 'DepreciationMethod', // API might use ID suffix
      RateType: 'RateType',
      DepreciationRateTypeID: 'RateType', // API might use ID suffix
      CreatedBy: 'CreatedBy',
      CreatedOn: 'CreatedOn',
      ModifiedBy: 'ModifiedBy',
      ModifiedOn: 'ModifiedOn',
      SupervisedBy: 'SupervisedBy',
      SupervisedOn: 'SupervisedOn',
      // Add more mappings as needed
    };

    Object.keys(map).forEach(function (apiKey) {
      const fieldId = map[apiKey];
      const el = qs(`#${fieldId}`);
      if (!el) return;

      // Do not overwrite RateId if it's already populated and the new value is missing
      if (fieldId === 'RateId' && el.value && (data[apiKey] == null || data[apiKey] === '')) {
        return;
      }

      let val = data[apiKey];

      if (el.type === 'checkbox') {
        el.checked = !!val;
      } else if (el.tagName === "SELECT") {
        if (val != null) {
          el.value = val;
          // Robust selection: if ID doesn't match, try to match by option text
          if (el.selectedIndex === -1 || el.value !== String(val)) {
            const options = Array.from(el.options);
            const match = options.find(opt => opt.text.trim().toLowerCase() === String(val).trim().toLowerCase());
            if (match) el.value = match.value;
          }
        }
      } else {
        el.value = val == null ? '' : val;
      }
    });
  }

  // Remove bindActions, use event delegation below

  // Populate dropdown options from system codes
  async function populateDropdowns() {
    try {
      // Load LookupService if needed
      if (!window.LookupService) {
        if (window.ServiceLoader?.loadLookupService) {
          await window.ServiceLoader.loadLookupService();
        } else {
          console.error('[FixedAssets] LookupService not available');
          return;
        }
      }

      // Populate Depreciation Method dropdown
      const depMethodSelect = qs('#DepreciationMethod');
      if (depMethodSelect) {
        const methods = await window.LookupService.getDepreciationMethods();
        // Clear existing options except the first one (--Select--)
        depMethodSelect.innerHTML = '<option value="">--Select--</option>';
        methods.forEach(method => {
          const option = document.createElement('option');
          option.value = method.value;
          option.textContent = method.label;
          depMethodSelect.appendChild(option);
        });
        console.log('[FixedAssets] Depreciation methods loaded:', methods);
      }

      // Populate Rate Type dropdown
      const rateTypeSelect = qs('#RateType');
      if (rateTypeSelect) {
        const rateTypes = await window.LookupService.getDepreciationRateTypes();
        // Clear existing options except the first one (--Select--)
        rateTypeSelect.innerHTML = '<option value="">--Select--</option>';
        rateTypes.forEach(type => {
          const option = document.createElement('option');
          option.value = type.value;
          option.textContent = type.label;
          rateTypeSelect.appendChild(option);
        });
        console.log('[FixedAssets] Rate types loaded:', rateTypes);
      }
    } catch (err) {
      console.error('[FixedAssets] Error populating dropdowns:', err);
    }
  }

  // --- Event delegation for action buttons (like FundSourceMaintenance) ---
  document.addEventListener('click', async (e) => {
    // Rate ID search button
    const rateSearchBtn = e.target.closest('button[aria-label="Search Rate ID"]');
    if (rateSearchBtn) {
      e.preventDefault();
      const modalEl = ensureRateSearchModal();
      const idInput = qs('#faDepRateSearchId');
      if (idInput) idInput.value = (qs('#RateId')?.value || '').trim();
      const descInput = qs('#faDepRateSearchDesc');
      if (descInput) descInput.value = '';

      if (window.bootstrap?.Modal) {
        const instance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
        instance.show();
      }

      // Bind modal events once
      if (!modalEl.__kairoBound) {
        modalEl.__kairoBound = true;
        modalEl.addEventListener('shown.bs.modal', () => {
          qs('#faDepRateSearchId')?.focus();
        });

        qs('#faDepRateSearchGo')?.addEventListener('click', runRateIdSearch);
        const enterToSearch = (evt) => {
          if (evt.key === 'Enter') {
            evt.preventDefault();
            runRateIdSearch();
          }
        };
        qs('#faDepRateSearchId')?.addEventListener('keydown', enterToSearch);
        qs('#faDepRateSearchDesc')?.addEventListener('keydown', enterToSearch);

        qs('#faDepRateSearchOk')?.addEventListener('click', async () => {
          await confirmSelectedRate(modalEl);
        });

        qs('#faDepRateSearchPrev')?.addEventListener('click', () => {
          const idx = Number(modalEl.__selectedIdx ?? -1);
          if (!Number.isFinite(idx) || idx <= 0) return;
          setSelectedSearchIndex(modalEl, idx - 1);
        });
        qs('#faDepRateSearchNext')?.addEventListener('click', () => {
          const idx = Number(modalEl.__selectedIdx ?? -1);
          const max = Array.isArray(modalEl.__rows) ? modalEl.__rows.length - 1 : -1;
          if (!Number.isFinite(idx) || idx >= max) return;
          setSelectedSearchIndex(modalEl, idx + 1);
        });

        qs('#faDepRateSearchResults')?.addEventListener('click', (evt) => {
          const tr = evt.target.closest('tr[data-idx]');
          if (!tr) return;
          setSelectedSearchIndex(modalEl, Number(tr.getAttribute('data-idx')));
        });

        qs('#faDepRateSearchResults')?.addEventListener('dblclick', async (evt) => {
          const tr = evt.target.closest('tr[data-idx]');
          if (!tr) return;
          setSelectedSearchIndex(modalEl, Number(tr.getAttribute('data-idx')));
          await confirmSelectedRate(modalEl);
        });
      }

      // Match legacy behavior: open with existing list after clicking Search,
      // but if an ID is prefilled, auto-search for convenience.
      const initialKey = (qs('#faDepRateSearchId')?.value || '').trim();
      if (initialKey) await runRateIdSearch();
      return;
    }

    const action = isActionButton(e.target);
    if (!action) return;
    if (action.btn.disabled) return;
    e.preventDefault();

    if (action.text === 'add') {
      // Preserve RateId
      const preservedRateId = qs('#RateId')?.value || '';
      setMode(MODES.ADD);
      state.currentRecord = null;
      state.currentUpdateCount = 0; // Reset for new record
      state.isSearching = false;
      const form = qs('#fa-depreciation-form');
      if (form) form.reset();
      if (qs('#RateId') && preservedRateId) qs('#RateId').value = preservedRateId;
      setToast('Add mode active', 'info');
      return;
    }
    if (action.text === 'edit' || action.text === 'update') {
      if (!state.currentRecord) {
        setToast('Load a record first (click View), then Edit.', 'warning');
        return;
      }
      setMode(MODES.UPDATE);
      setToast('Edit mode active', 'info');
      return;
    }
    if (action.text === 'cancel') {
      // If editing, revert to last loaded data
      if (state.mode === MODES.UPDATE && state.currentRecord) {
        bindDepreciationRatesToForm(state.currentRecord);
        setMode(MODES.VIEW);
        setToast('Edit cancelled. Record restored.', 'info');
        return;
      }
      // Otherwise, clear form
      const form = qs('#fa-depreciation-form');
      if (form) form.reset();
      state.currentRecord = null;
      state.currentUpdateCount = 0;
      state.isSearching = false;
      setMode(MODES.VIEW);
      setToast('Screen cleared', 'success');
      return;
    }
    if (action.text === 'save') {
      if (state.mode === MODES.VIEW) {
        setToast('Switch to Add/Edit before saving.', 'warning');
        return;
      }
      const rateId = (qs('#RateId')?.value || '').trim();
      if (!rateId) {
        setToast('Rate ID is required.', 'warning');
        return;
      }
      const now = new Date().toISOString();
      const requestData = {
        BankID: window.Environment?.defaultBankId || '00',
        DepreciationRateID: rateId,
        Description: qs('#Description').value,
        DepreciationMethodID: qs('#DepreciationMethod').value,
        DepreciationRateTypeID: qs('#RateType').value,
        OperatedBy: 'CSADM',
        OperatedOn: now,
        SupervisedBy: qs('#SupervisedBy').value || 'CSADM',
        UpdateCount: state.mode === MODES.ADD ? 1 : state.currentUpdateCount // Use 1 for new records, UpdateCount for edits
      };
      try {
        if (!window.FixedAssetsService) {
          if (window.ServiceLoader?.loadFixedAssetsService) {
            await window.ServiceLoader.loadFixedAssetsService();
          } else {
            setToast('FixedAssetsService not available.', 'danger');
            return;
          }
        }
        const resp = await window.FixedAssetsService.addEditFADepRates(requestData);
        if (resp && resp.success) {
          setToast('Depreciation Rate saved.', 'success');
          state.currentRecord = null;
          state.currentUpdateCount = 0;
          state.isSearching = false;
          const form = qs('#fa-depreciation-form');
          if (form) form.reset();
          setMode(MODES.VIEW);
        } else {
          setToast(resp?.message || 'Failed to save.', 'danger');
        }
      } catch (err) {
        setToast('Error saving depreciation rate.', 'danger');
        if (typeof console !== 'undefined' && console.error) {
          console.error('[FixedAssetDepRates] Save error', err);
        }
      }
      return;
    }
    if (action.text === 'delete') {
      const rateId = (qs('#RateId')?.value || '').trim();
      if (!rateId) {
        setToast('No record selected to delete.', 'warning');
        return;
      }
      if (!confirm('Are you sure you want to delete this Depreciation Rate?')) {
        return;
      }
      const requestData = {
        BankID: window.Environment?.defaultBankId || '00',
        DepreciationRateID: rateId,
        UpdateCount: state.currentUpdateCount // Use UpdateCount from fetched record
      };
      try {
        if (!window.FixedAssetsService) {
          if (window.ServiceLoader?.loadFixedAssetsService) {
            await window.ServiceLoader.loadFixedAssetsService();
          } else {
            setToast('FixedAssetsService not available.', 'danger');
            return;
          }
        }
        setToast('Deleting...', 'info');
        const resp = await window.FixedAssetsService.deleteFADepRates(requestData);
        if (resp && resp.success) {
          setToast('Depreciation Rate deleted successfully.', 'success');
          const form = qs('#fa-depreciation-form');
          if (form) form.reset();
          state.currentRecord = null;
          state.currentUpdateCount = 0;
          state.isSearching = false;
          setMode(MODES.VIEW);
        } else {
          setToast(resp?.message || 'Failed to delete.', 'danger');
        }
      } catch (err) {
        setToast('Error deleting depreciation rate.', 'danger');
        if (typeof console !== 'undefined' && console.error) {
          console.error('[FixedAssetDepRates] Delete error', err);
        }
      }
      return;
    }
    if (action.text === 'view') {
      await loadAndPopulateDepreciationRates();
      setMode(MODES.VIEW);
      return;
    }
  });

  window.addEventListener('load', () => {
    bindNav();
    setMode(MODES.VIEW);
    populateDropdowns();
  });
})();
