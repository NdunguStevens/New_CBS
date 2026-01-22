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
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "info") {
    const toast = qs("#faToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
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
      window.location.href = "fixed-asset-depreciation-rate-details.html";
    }
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#fa-depreciation-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    // Keep search buttons enabled.
    qsa("button[data-always-enabled]", form).forEach((btn) => {
      btn.disabled = false;
    });

    const saveBtn = qs('[data-fa-action="save"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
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

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;
        setMode(MODES[next.toUpperCase()]);

        // Load data when View mode is clicked
        if (MODES[next.toUpperCase()] === MODES.VIEW) {
          loadAndPopulateDepreciationRates();
        }
      });
    });
  }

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
    const DepreciationRateID = qs('#RateId')?.value || '';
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
          setToast("Depreciation rates loaded.", "success");
          if (typeof console !== 'undefined' && console.log) {
            console.log('[FixedAssets] Depreciation rates loaded and form populated');
          }
        } else {
          setToast("No depreciation rates found.", "warning");
          if (typeof console !== 'undefined' && console.warn) {
            console.warn('[FixedAssets] No depreciation rates found in response data');
            console.warn('[FixedAssets] Full response:', JSON.stringify(resp, null, 2));
          }
        }
      } else {
        setToast(resp?.message || "Failed to load depreciation rates.", "danger");
        if (typeof console !== 'undefined' && console.error) {
          console.error('[FixedAssets] API call failed or returned no data', resp);
        }
      }
    } catch (err) {
      setToast("Error loading depreciation rates.", "danger");
      if (typeof console !== 'undefined' && console.error) {
        console.error("[FixedAssets] View error", err);
      }
    }
  }

  // Helper: bind depreciation rates response to form fields
  function bindDepreciationRatesToForm(data) {
    if (!data || typeof data !== 'object') return;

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

  function bindActions() {
    const saveBtn = qs('[data-fa-action="save"]');
    const cancelBtn = qs('[data-fa-action="cancel"]');
    const deleteBtn = qs('[data-fa-action="delete"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }

      const rateId = (qs("#RateId")?.value || "").trim();
      if (!rateId) {
        setToast("Rate ID is required.", "warning");
        return;
      }

      setToast("Depreciation Rate saved.", "success");
      setMode(MODES.VIEW);
    });

    // Use a direct listener for clarity and reliability
    document.addEventListener("click", (e) => {
      const target = e.target.closest('[data-fa-action="cancel"]');
      if (!target) return;

      console.log("[FixedAssetDepRates] Cancel clicked");
      e.preventDefault();

      const form = document.getElementById("fa-depreciation-form");
      if (form) {
        form.reset();
        const allElements = form.querySelectorAll("input, select, textarea");
        allElements.forEach(el => {
          if (el.type === 'checkbox' || el.type === 'radio') {
            el.checked = false;
          } else {
            el.value = "";
          }
        });
        qsa("select", form).forEach(s => { s.selectedIndex = -1; });
      }

      setToast("Screen cleared", "success");
      setMode(MODES.VIEW);
    });

    deleteBtn?.addEventListener("click", () => {
      setToast("Deleted.", "danger");
      setMode(MODES.VIEW);
    });
  }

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

  window.addEventListener("load", () => {
    bindNav();
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);
    populateDropdowns(); // Load dropdown options from system codes
  });
})();
