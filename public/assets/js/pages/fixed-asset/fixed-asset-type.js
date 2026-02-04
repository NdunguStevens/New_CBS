function qs(sel, root = document) {
  return root.querySelector(sel);
}

function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

// --- Account ID Search Modal Logic ---
function openAccountIdSearchModal() {
  // Create modal HTML if not present
  let modal = document.getElementById('fa-type-accountid-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'fa-type-accountid-modal';
    modal.innerHTML = `
        <style>
          @media (max-width: 700px) {
            #fa-type-accountid-modal .modal-dialog {
              min-width: 95vw !important;
              padding: 0.5rem !important;
            }
            #fa-type-accountid-modal .modal-dialog form > div {
              flex-direction: column !important;
              gap: 0.5rem !important;
              align-items: stretch !important;
            }
          }
        </style>
        <div class="modal-backdrop" style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.2);z-index:10000;"></div>
        <div class="modal-dialog" style="position:fixed;top:10vh;left:50%;transform:translateX(-50%);z-index:10001;background:#fff;padding:1.5rem;border-radius:8px;min-width:600px;max-width:98vw;box-shadow:0 2px 16px #0002;">
          <h5>GL Active</h5>
          <form id="fa-type-search-form" autocomplete="off" style="margin-bottom:1rem;">
            <div style="display:flex;flex-wrap:wrap;gap:1rem;align-items:center;">
              <label style="min-width:110px;">Account ID <select id="fa-type-search-accountid-op"><option value="Like">Like</option></select></label>
              <input type="text" id="fa-type-search-accountid" style="width:120px;max-width:100%;" />
              <label style="min-width:110px;">Description <select id="fa-type-search-desc-op"><option value="Like">Like</option></select></label>
              <input type="text" id="fa-type-search-desc" style="width:180px;max-width:100%;" />
              <label style="min-width:130px;">GL Account Type <select id="fa-type-search-type-op"><option value="Like">Like</option></select></label>
              <input type="text" id="fa-type-search-type" style="width:120px;max-width:100%;" />
              <button type="submit" id="fa-type-search-btn">Search</button>
            </div>
          </form>
          <div id="fa-type-search-results" style="max-height:250px;overflow:auto;border:1px solid #eee;"></div>
          <div style="text-align:right;margin-top:1rem;">
            <button id="fa-type-search-ok" disabled>OK</button>
            <button id="fa-type-search-cancel">Cancel</button>
          </div>
        </div>
      `;
    document.body.appendChild(modal);

  } else {
    modal.style.display = '';
  }

  // Ensure all modal input fields and the search button are enabled (in case global logic disables them)
  const modalInputs = modal.querySelectorAll('input, select, textarea, button');
  modalInputs.forEach(input => { input.disabled = false; });
  // Specifically ensure the search button is enabled
  const searchBtn = modal.querySelector('#fa-type-search-btn');
  if (searchBtn) searchBtn.disabled = false;

  // Cancel button closes modal
  modal.querySelector('#fa-type-search-cancel').onclick = () => { modal.style.display = 'none'; };

  // Search logic
  const form = modal.querySelector('#fa-type-search-form');
  const resultsDiv = modal.querySelector('#fa-type-search-results');
  let selectedRow = null;
  form.onsubmit = async (e) => {
    e.preventDefault();
    resultsDiv.innerHTML = 'Searching...';
    const accountId = modal.querySelector('#fa-type-search-accountid').value.trim();
    const desc = modal.querySelector('#fa-type-search-desc').value.trim();
    const type = modal.querySelector('#fa-type-search-type').value.trim();
    // Build AdvFilterString as per sample
    let advFilter = `BankID='00' AND GLCategoryID<>''Main'' AND GLCategoryID='CONT'`;
    if (accountId) advFilter += ` AND AccountID LIKE '%${accountId}%'`;
    if (desc) advFilter += ` AND Description LIKE '%${desc}%'`;
    if (type) advFilter += ` AND GLAccountTypeID LIKE '%${type}%'`;

    const request = {
      RequestID: "dbo.p_GetSearchResult",
      FormId: "dbo.p_GetSearchResult",
      RequestData: {
        TableID: "GLActiveID",
        AdvFilterString: advFilter,
        WhereStmt: '',
        PrevOrNext: 0,
        RefID: null,
        OperatorID: window.AuthService?.getSession?.().operatorId || 'TERESA_NYAATA',
        ModuleID: 8155,
        OurBranchID: window.Environment?.defaultOurBranchId || '0101',
        SearchKey: '',
        LanguageID: 'en'
      },
      RequestTime: new Date().toLocaleString("en-GB", { hour12: false }),
      AppName: "PROJECT_KAIRO",
      Checksum: ''
    };

    try {
      if (!window.SearchService) {
        resultsDiv.innerHTML = '<span style="color:red">SearchService not loaded</span>';
        return;
      }
      const resp = await window.SearchService.search(request.RequestData);
      if (resp && resp.success && resp.data && Array.isArray(resp.data.Details)) {
        const rows = resp.data.Details;
        if (rows.length === 0) {
          resultsDiv.innerHTML = '<div style="padding:1rem;color:#888;">No results found.</div>';
        } else {
          let html = `<table style="width:100%;border-collapse:collapse;">`;
          html += `<thead><tr style="background:#f5f5f5;"><th>AccountID</th><th>Description</th><th>GLAccountTypeID</th></tr></thead><tbody>`;
          rows.forEach((row, idx) => {
            html += `<tr data-row="${idx}" tabindex="0" style="cursor:pointer;">
                <td>${row.AccountID || ''}</td>
                <td>${row.Description || ''}</td>
                <td>${row.GLAccountTypeID || ''}</td>
              </tr>`;
          });
          html += `</tbody></table>`;
          resultsDiv.innerHTML = html;
          // Row selection
          resultsDiv.querySelectorAll('tr[data-row]').forEach(tr => {
            tr.onclick = () => {
              if (selectedRow) selectedRow.classList.remove('selected');
              selectedRow = tr;
              selectedRow.classList.add('selected');
              modal.querySelector('#fa-type-search-ok').disabled = false;
            };
          });
        }
      } else {
        resultsDiv.innerHTML = '<span style="color:red">No results or error in response</span>';
      }
    } catch (err) {
      resultsDiv.innerHTML = `<span style="color:red">Error: ${err.message}</span>`;
    }
  };

  // OK button populates Account ID and Account Name fields on the main form
  modal.querySelector('#fa-type-search-ok').onclick = () => {
    if (!selectedRow) return;
    const tds = selectedRow.querySelectorAll('td');

    const pickedAccountId = tds[0] ? tds[0].textContent.trim() : '';
    const pickedDescription = tds[1] ? tds[1].textContent.trim() : '';

    const accountIdInput = qs('#AccountId');
    if (accountIdInput) {
      accountIdInput.value = pickedAccountId;
      accountIdInput.dispatchEvent(new Event('input', { bubbles: true }));
      accountIdInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    const accountNameInput = qs('#AccountName');
    if (accountNameInput) {
      accountNameInput.value = pickedDescription;
      accountNameInput.dispatchEvent(new Event('input', { bubbles: true }));
      accountNameInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    modal.style.display = 'none';
  };
}
// Bind Account ID search button if present
window.addEventListener("load", () => {
  const accountIdSearchBtn = qs('.fa-gl-search');
  if (accountIdSearchBtn) {
    accountIdSearchBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openAccountIdSearchModal();
    });
  }
});
(() => {
  if (window.__kairoFixedAssetTypeLoaded) return;
  window.__kairoFixedAssetTypeLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
    currentUpdateCount: 0,
    currentRecord: null,
  };

  function getOperatorId() {
    try {
      const session = window.AuthService?.getSession?.();
      return session?.operatorId || session?.operatorID || session?.OperatorID || 'CSADM';
    } catch {
      return 'CSADM';
    }
  }

  function formatSmallDateTime(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(date.getMonth() + 1)}/${pad(date.getDate())}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function setToast(message, variant = "info") {
    const toast = qs("#fatToast");
    if (!toast) {
      console.log(`[FixedAssetType] Toast (${variant}): ${message}`);
      return;
    }
    toast.textContent = message;
    toast.className = `fa-alert show ${variant}`;
    window.setTimeout(() => toast.classList.remove("show"), 5000);
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#fa-type-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
      } else if (nextMode === MODES.UPDATE && el.id === "FixedAssetType") {
        el.disabled = true;
      } else {
        el.disabled = !isEditable;
      }
    });

    // Action buttons
    const viewBtn = qs('.btn-view');
    const addBtn = qs('.btn-add');
    const editBtn = qs('.btn-edit');
    const deleteBtn = qs('.btn-delete');
    const saveBtn = qs('.btn-save');
    const cancelBtn = qs('.btn-cancel');

    const hasRecord = !!state.currentRecord;

    setButtonDisabled(viewBtn, isEditable);
    setButtonDisabled(addBtn, isEditable);
    setButtonDisabled(editBtn, isEditable || !hasRecord);
    setButtonDisabled(deleteBtn, isEditable || !hasRecord);
    setButtonDisabled(saveBtn, !isEditable);
    setButtonDisabled(cancelBtn, false);
  }

  function setButtonDisabled(btn, disabled) {
    if (btn) btn.disabled = Boolean(disabled);
  }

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

  function clearForm() {
    const form = qs("#fa-type-form");
    if (form) {
      form.reset();
      qsa("select", form).forEach(s => { s.selectedIndex = -1; });
      qsa("input[type='checkbox']", form).forEach(cb => { cb.checked = false; });
    }
    state.currentUpdateCount = 0;
    state.currentRecord = null;
  }

  async function handleSave() {
    if (state.mode === MODES.VIEW) {
      setToast("Switch to Add/Edit before saving.", "warning");
      return;
    }

    const typeId = qs("#FixedAssetType")?.value;
    if (!typeId) {
      setToast("Fixed Asset Type ID is required.", "warning");
      return;
    }

    setToast("Saving...", "info");

    const service = await loadFixedAssetsService();
    if (!service) {
      setToast("Service not available.", "danger");
      return;
    }

    const operatorId = getOperatorId();
    const nowSmall = formatSmallDateTime(new Date());
    const bankId = window.Environment?.defaultBankId || window.Environment?.bankId || '00';

    const createdByFromUi = (qs('#CreatedBy')?.value || '').trim();
    const createdOnFromUi = (qs('#CreatedOn')?.value || '').trim();

    const requestData = {
      BankID: bankId,
      FixedAssetTypeID: typeId,
      Description: qs('#Description')?.value || '',
      RevaluationTypeID: qs('#RevaluationType')?.value || '',
      AssetPrefix: qs('#AssetIdPrefix')?.value || '',
      DepreciationMethodID: qs('#DepreciationMethod')?.value || '',
      DepreciationFrequencyID: qs('#DepreciationFrequency')?.value || '',
      DepreciationRateTypeID: qs('#DepreciationRateType')?.value || '',
      DepreciationRateID: qs('#RateMenu')?.value || '',
      DepreciationRate: qs('#DepreciationRate')?.value || 0,
      MaxExpectedAssetLife: qs('#MaxExpectedLife')?.value || 0,
      GenerateSchedule: qs('#GenerateSchedule')?.checked ? 1 : 0,
      SalvageRate: qs('#SalvageRate')?.value || 0,
      CreatedBy: state.mode === MODES.ADD ? operatorId : (createdByFromUi || operatorId),
      NewRecord: state.mode === MODES.ADD ? 1 : (state.currentUpdateCount || 0),
    };

    try {
      const resp = await service.addEditFATypes(requestData);
      if (resp && resp.success) {
        setToast("Fixed Asset Type saved successfully.", "success");
        clearForm();
        setMode(MODES.VIEW);
        loadAndPopulateFATypes();
      } else {
        if (resp?.Status === '091' && resp?.Message?.includes('Edit already done by another User')) {
          setToast("Edit failed: record was updated by another user. Please reload and try again.", "danger");
        } else {
          setToast(resp?.message || "Failed to save.", "danger");
        }
      }
    } catch (err) {
      console.error("Save error:", err);
      setToast("An error occurred while saving.", "danger");
    }
  }

  async function handleDelete() {
    const typeId = qs("#FixedAssetType")?.value;
    if (!typeId) {
      setToast("Please select a record to delete.", "warning");
      return;
    }

    const confirmed = confirm(`Are you sure you want to delete Fixed Asset Type: ${typeId}?`);
    if (!confirmed) return;

    setToast("Deleting...", "info");

    const service = await loadFixedAssetsService();
    if (!service) {
      setToast("Service not available.", "danger");
      return;
    }

    const requestData = {
      BankID: window.Environment?.defaultBankId || window.Environment?.bankId || "00",
      FixedAssetTypeID: typeId,
      // NewRecord is a concurrency token (UpdateCount) for deletes.
      NewRecord: state.currentUpdateCount || 0
    };

    try {
      const resp = await service.deleteFATypes(requestData);
      if (resp && resp.success) {
        setToast("Fixed Asset Type deleted successfully.", "success");
        clearForm();
        setMode(MODES.VIEW);
      } else {
        setToast(resp?.message || "Failed to delete.", "danger");
      }
    } catch (err) {
      console.error("Delete error:", err);
      setToast("An error occurred while deleting.", "danger");
    }
  }

  function bindLeftNav() {
    qsa("[data-fa-type-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-fa-type-nav") || "";
        const label = btn.textContent?.trim() || target;
        if (target === "gl-interface") {
          const typeId = (qs("#FixedAssetType")?.value || "").trim();
          if (typeId) {
            sessionStorage.setItem("kairo_fa_gl_relevant_id", typeId);
          } else {
            sessionStorage.removeItem("kairo_fa_gl_relevant_id");
          }
          window.location.href = "fixed-asset-gl-interface.html";
          return;
        }
        if (target === "accounting-rule") {
          window.location.href = "fixed-asset-accounting-rule.html";
          return;
        }
        if (target === "asset-rate-history") {
          window.location.href = "fixed-asset-asset-rate-history.html";
          return;
        }
        setToast(`${label} opened (stub).`, "info");
      });
    });
  }



  async function loadFixedAssetsService() {
    if (window.FixedAssetsService) return window.FixedAssetsService;
    if (window.ServiceLoader?.loadFixedAssetsService) {
      await window.ServiceLoader.loadFixedAssetsService();
      return window.FixedAssetsService;
    }
    return null;
  }

  async function loadAndPopulateFATypes() {
    const typeId = (qs("#FixedAssetType")?.value || "").trim();
    if (!typeId) {
      if (state.mode === MODES.VIEW) {
        setToast("Please enter a Fixed Asset Type ID to view.", "info");
      }
      return;
    }

    setToast(`Loading ${typeId}...`, "info");

    const service = await loadFixedAssetsService();
    if (!service) {
      setToast("Service not available.", "danger");
      return;
    }

    const requestData = {
      BankID: window.Environment?.defaultBankId || "00",
      OurBranchID: window.Environment?.defaultOurBranchId || "0101",
      FixedAssetTypeID: typeId,
      OperatorID: "CSADM"
    };

    try {
      const resp = await service.getFATypes(requestData);
      console.log("[FixedAssets] Type Response:", resp);

      if (resp && resp.success) {
        // The response might contain data across multiple Details sections (Details01, Details02, etc.)
        // We look for these sections in the response object itself.
        const raw = resp.data || resp;
        let aggregatedData = {};

        // Helper to find all DetailsXX sections and merge their first records
        Object.keys(raw).forEach(key => {
          if (/^Details\d+$/i.test(key) && Array.isArray(raw[key]) && raw[key].length > 0) {
            Object.assign(aggregatedData, raw[key][0]);
          }
        });

        // Also check the main "Details" section for metadata or additional info
        if (raw.Details && Array.isArray(raw.Details) && raw.Details.length > 0) {
          // Merge this first so that more specific Details01/02 can overwrite generic metadata if needed
          aggregatedData = Object.assign({}, raw.Details[0], aggregatedData);
        }

        // Fallback for simple responses or if aggregatedData is still empty
        if (Object.keys(aggregatedData).length === 0) {
          const d = Array.isArray(resp.data) ? resp.data[0] : (resp.data && typeof resp.data === 'object' ? resp.data : null);
          if (d) aggregatedData = d;
        }

        if (Object.keys(aggregatedData).length > 0) {
          bindFATypesToForm(aggregatedData);
          setMode(MODES.VIEW);
          setToast("Fixed Asset Type loaded.", "success");
        } else {
          setToast("No details found for this type.", "warning");
        }
      } else {
        setToast(resp?.message || "Failed to load type details.", "danger");
      }
    } catch (err) {
      console.error("[FixedAssets] Load error:", err);
      setToast("Error loading type details.", "danger");
    }
  }

  async function populateDropdowns() {
    try {
      if (window.ServiceLoader) {
        if (!window.LookupService && window.ServiceLoader.loadLookupService) {
          await window.ServiceLoader.loadLookupService();
        }
        if (!window.customCodesLookupService && window.ServiceLoader.loadCustomCodesLookupService) {
          await window.ServiceLoader.loadCustomCodesLookupService();
        }
      }

      if (window.LookupService) {
        // Populate Revaluation Type
        const revalSelect = qs("#RevaluationType");
        if (revalSelect) {
          const revalOptions = await window.LookupService.getRevaluationTypes();
          if (revalOptions && revalOptions.length > 0) {
            revalSelect.innerHTML = '<option value="">--Select--</option>';
            revalOptions.forEach(opt => {
              const option = document.createElement("option");
              option.value = opt.value;
              option.textContent = opt.label;
              revalSelect.appendChild(option);
            });
          }
        }

        // Populate Depreciation Frequency
        const freqSelect = qs("#DepreciationFrequency");
        if (freqSelect) {
          const freqOptions = await window.LookupService.getDepreciationFrequencies();
          if (freqOptions && freqOptions.length > 0) {
            freqSelect.innerHTML = '<option value="">--Select--</option>';
            freqOptions.forEach(opt => {
              const option = document.createElement("option");
              option.value = opt.value;
              option.textContent = opt.label;
              freqSelect.appendChild(option);
            });
          }
        }

        // Populate Depreciation Method
        const methodSelect = qs("#DepreciationMethod");
        if (methodSelect) {
          const methodOptions = await window.LookupService.getDepreciationMethods();
          if (methodOptions && methodOptions.length > 0) {
            methodSelect.innerHTML = '<option value="">--Select--</option>';
            methodOptions.forEach(opt => {
              const option = document.createElement("option");
              option.value = opt.value;
              option.textContent = opt.label;
              methodSelect.appendChild(option);
            });
          }
        }

        // Populate Depreciation Rate Type
        const rateTypeSelect = qs("#DepreciationRateType");
        if (rateTypeSelect) {
          const rateTypeOptions = await window.LookupService.getDepreciationRateTypes();
          if (rateTypeOptions && rateTypeOptions.length > 0) {
            rateTypeSelect.innerHTML = '<option value="">--Select--</option>';
            rateTypeOptions.forEach(opt => {
              const option = document.createElement("option");
              option.value = opt.value;
              option.textContent = opt.label;
              rateTypeSelect.appendChild(option);
            });
          }
        }
      }

      // Populate Rate Menu using CustomCodesLookupService
      if (window.customCodesLookupService) {
        const rateMenuSelect = qs("#RateMenu");
        if (rateMenuSelect) {
          const rateOptions = await window.customCodesLookupService.getCustomCodeOptions("DepreciationRateID");
          rateMenuSelect.innerHTML = '<option value="">--Select--</option>';
          rateOptions.forEach(opt => {
            const option = document.createElement("option");
            option.value = opt.value;
            option.textContent = opt.label;
            rateMenuSelect.appendChild(option);
          });
        }
      }
    } catch (err) {
      console.error("[FixedAssetType] Error populating dropdowns:", err);
    }
  }

  function bindFATypesToForm(data) {
    if (!data) return;

    state.currentRecord = data;
    // Track UpdateCount (used as NewRecord for edits)
    state.currentUpdateCount = data.UpdateCount ?? data.updateCount ?? 0;

    const map = {
      FixedAssetTypeID: "FixedAssetType",
      Description: "Description",
      RevaluationTypeID: "RevaluationType",
      AssetPrefix: "AssetIdPrefix",
      AssetIdPrefix: "AssetIdPrefix",
      AutoAssetID: "AutoId",
      AutoId: "AutoId",
      AssetIDLength: "AssetIdLength",
      AssetIdLength: "AssetIdLength",
      DepreciationMethodID: "DepreciationMethod",
      DepreciationMethod: "DepreciationMethod",
      DepreciationFrequencyID: "DepreciationFrequency",
      DepreciationFrequency: "DepreciationFrequency",
      DepreciationRateTypeID: "DepreciationRateType",
      DepreciationRateType: "DepreciationRateType",
      DepreciationRateID: "RateMenu",
      RateMenu: "RateMenu",
      DepreciationRate: "DepreciationRate",
      MaxExpectedAssetLife: "MaxExpectedLife",
      MaxExpectedLife: "MaxExpectedLife",
      SalvageRate: "SalvageRate",
      GenerateSchedule: "GenerateSchedule",
      CreatedBy: "CreatedBy",
      CreatedOn: "CreatedOn",
      ModifiedBy: "ModifiedBy",
      ModifiedOn: "ModifiedOn",
      SupervisedBy: "SupervisedBy",
      SupervisedOn: "SupervisedOn",
      // UpdateCount removed from data binding map
    };

    Object.keys(map).forEach(key => {
      const fieldId = map[key];
      const el = qs(`#${fieldId}`);
      if (!el) return;

      let val = data[key];

      if (el.type === "checkbox") {
        el.checked = !!val;
      } else if (el.tagName === "SELECT") {
        // For selects, try to set the value. If it's invalid, try to find by text.
        if (val != null) {
          el.value = val;
          // If value didn't match an option, try to match by text (common if API returns label instead of ID)
          if (el.selectedIndex === -1 || el.value !== String(val)) {
            const options = Array.from(el.options);
            const match = options.find(opt => opt.text.trim().toLowerCase() === String(val).trim().toLowerCase());
            if (match) el.value = match.value;
          }
        }
      } else {
        // Handle dates
        if (typeof val === 'string' && val.includes('T')) {
          val = val.split('T')[0];
        }
        el.value = (val == null || val === 'null') ? '' : val;
      }
    });
  }

  let dropdownsLoadedRegex = false;
  let dropdownsPromise = null;

  window.addEventListener("load", () => {
    bindLeftNav();
    setMode(MODES.VIEW);
    dropdownsPromise = populateDropdowns().then(() => {
      dropdownsLoadedRegex = true;
    });

    // Centralized Click Handler
    document.addEventListener('click', async (e) => {
      const action = isActionButton(e.target);
      if (!action) return;
      if (action.btn.disabled) return;
      e.preventDefault();

      if (action.text === 'view') {
        loadAndPopulateFATypes();
        setMode(MODES.VIEW);
        return;
      }
      if (action.text === 'add') {
        const preservedId = (qs("#FixedAssetType")?.value || "").trim();
        clearForm();
        if (preservedId) qs("#FixedAssetType").value = preservedId;
        setMode(MODES.ADD);
        setToast("Add mode active", "info");
        return;
      }
      if (action.text === 'edit' || action.text === 'update') {
        setMode(MODES.UPDATE);
        setToast("Edit mode active", "info");
        return;
      }
      if (action.text === 'save') {
        handleSave();
        return;
      }
      if (action.text === 'cancel') {
        if (state.mode === MODES.UPDATE && state.currentRecord) {
          bindFATypesToForm(state.currentRecord);
          setMode(MODES.VIEW);
          setToast("Edit cancelled. Record restored.", "info");
          return;
        }
        clearForm();
        setToast("Screen cleared", "success");
        setMode(MODES.VIEW);
        return;
      }
      if (action.text === 'delete') {
        handleDelete();
        return;
      }
    });

    const searchBtn = qs('button[aria-label="Search Fixed Asset Type"]');
    searchBtn?.addEventListener("click", () => loadAndPopulateFATypes());
  });

  // Ensure loadAndPopulateFATypes waits for dropdowns
  const originalLoadAndPopulate = loadAndPopulateFATypes;
  loadAndPopulateFATypes = async function () {
    if (dropdownsPromise) await dropdownsPromise;
    return originalLoadAndPopulate.apply(this, arguments);
  };
})();
