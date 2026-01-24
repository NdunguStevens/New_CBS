(() => {
  if (window.__kairoFixedAssetSettingsLoaded) return;
  window.__kairoFixedAssetSettingsLoaded = true;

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
    const toast = qs("#fsToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#fa-settings-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    const saveBtn = qs('[data-fs-action="save"]');
    const cancelBtn = qs('[data-fs-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = false; // Always allow clearing
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;
        setMode(MODES[next.toUpperCase()]);
      });
    });
  }

  async function loadAndPopulateSettings() {
    if (typeof console !== 'undefined' && console.log) {
      console.log('[FixedAssets] loadAndPopulateSettings called');
    }
    setToast('Loading Fixed Asset Settings...', 'info');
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
        } else {
          alert('[FixedAssets] ServiceLoader or loadFixedAssetsService missing');
        }
        return;
      }
    }
    // Example: get values from form or use defaults
    const BankID = window.Environment?.defaultBankId || '00';
    const OurBranchID = window.Environment?.defaultOurBranchId || '0101';
    const OperatorID = 'CSADM';
    setToast("Requesting settings from API...", "info");
    if (typeof console !== 'undefined' && console.log) {
      console.log('[FixedAssets] Requesting settings', { BankID, OurBranchID, OperatorID });
    } else {
      alert('[FixedAssets] Requesting settings: ' + JSON.stringify({ BankID, OurBranchID, OperatorID }));
    }
    try {
      const resp = await window.FixedAssetsService.getFASettings({ BankID, OurBranchID, OperatorID });
      if (typeof console !== 'undefined' && console.log) {
        console.log('[FixedAssets] API response:', resp);
      } else {
        alert('[FixedAssets] API response: ' + JSON.stringify(resp));
      }
      if (resp && resp.success && resp.data) {
        // Prefer Details01 if present and non-empty, else Details
        let d = null;
        if (resp.data && Array.isArray(resp.data.Details01) && resp.data.Details01.length > 0) {
          d = resp.data.Details01[0];
        } else if (resp.data && Array.isArray(resp.data.Details) && resp.data.Details.length > 0) {
          d = resp.data.Details[0];
        } else if (Array.isArray(resp.Details) && resp.Details.length > 0) {
          d = resp.Details[0];
        }
        if (d) {
          bindFixedAssetSettingsToForm(d);
          setToast("Settings loaded.", "success");
          if (typeof console !== 'undefined' && console.log) {
            console.log('[FixedAssets] Settings loaded and form populated');
          } else {
            alert('[FixedAssets] Settings loaded and form populated');
          }
        } else {
          setToast("No settings found.", "warning");
          if (typeof console !== 'undefined' && console.warn) {
            console.warn('[FixedAssets] No settings found in response data');
          } else {
            alert('[FixedAssets] No settings found in response data');
          }
        }
      } else {
        setToast(resp?.message || "Failed to load settings.", "danger");
        if (typeof console !== 'undefined' && console.error) {
          console.error('[FixedAssets] API call failed or returned no data', resp);
        } else {
          alert('[FixedAssets] API call failed or returned no data: ' + JSON.stringify(resp));
        }
      }
    } catch (err) {
      setToast("Error loading settings.", "danger");
      if (typeof console !== 'undefined' && console.error) {
        console.error("[FixedAssets] View error", err);
      } else {
        alert('[FixedAssets] View error: ' + err);
      }
    }
  }

  function bindActions() {
    const saveBtn = qs('[data-fs-action="save"]');
    const cancelBtn = qs('[data-fs-action="cancel"]');
    const deleteBtn = qs('[data-fs-action="delete"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }
      setToast("Fixed Asset Settings saved.", "success");
      setMode(MODES.VIEW);
    });

    // Use a direct listener for clarity and reliability
    document.addEventListener("click", (e) => {
      const target = e.target.closest('[data-fs-action="cancel"]');
      if (!target) return;

      console.log("[FixedAssetSettings] Cancel clicked");
      e.preventDefault();

      const form = document.getElementById("fa-settings-form");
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
      setToast("Deleted (stub).", "danger");
      setMode(MODES.VIEW);
    });
  }

  // Helper: bind fixed asset settings response to form fields
  function bindFixedAssetSettingsToForm(data) {
    if (!data || typeof data !== 'object') return;
    // Map API keys to form field IDs
    const map = {
      AutoAssetID: 'AutoAssetId',
      AssetIDLength: 'AssetIdLength',
      YearStartMonth: 'FinancialYearStart',
      DepreciationPeriodID: 'DepreciationPeriod',
      EligibilityPeriod: 'EligibilityPeriod',
      CutOffDay: 'CutoffDate',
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

      let val = data[apiKey];

      if (el.type === 'checkbox') {
        el.checked = !!val;
      } else if (el.tagName === "SELECT") {
        if (val != null) {
          el.value = val;
          // Robust selection: if value doesn't match, try to match by option text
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

  window.addEventListener("load", () => {
    bindModeButtons();
    bindActions();
    setMode(MODES.VIEW);
    loadAndPopulateSettings();
  });
})();
