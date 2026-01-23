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
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "info") {
    const toast = qs("#fatToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function setMode(nextMode, { source } = {}) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#fa-type-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    const saveBtn = qs('[data-fa-type-action="save"]');
    const cancelBtn = qs('[data-fa-type-action="cancel"]');
    const deleteBtn = qs('[data-fa-type-action="delete"]');

    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = false; // Always allow clearing the screen
    if (deleteBtn) deleteBtn.disabled = (nextMode === MODES.ADD); // Disable delete only in Add mode
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;
        setMode(MODES[next.toUpperCase()], { source: "buttons" });

        if (MODES[next.toUpperCase()] === MODES.VIEW) {
          loadAndPopulateFATypes();
        }
      });
    });
  }

  function bindLeftNav() {
    qsa("[data-fa-type-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-fa-type-nav") || "";
        const label = btn.textContent?.trim() || target;
        if (target === "gl-interface") {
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

  function bindActions() {
    const saveBtn = qs('[data-fa-type-action="save"]');
    const cancelBtn = qs('[data-fa-type-action="cancel"]');
    const deleteBtn = qs('[data-fa-type-action="delete"]');

    saveBtn?.addEventListener("click", () => {
      if (state.mode === MODES.VIEW) {
        setToast("Switch to Add/Edit before saving.", "warning");
        return;
      }
      setToast("Fixed Asset Type saved.", "success");
      setMode(MODES.VIEW);
    });

    // Use a direct listener for clarity
    document.addEventListener("click", (e) => {
      const target = e.target.closest('[data-fa-type-action="cancel"]');
      if (!target) return;

      console.log("[FixedAssetType] Global Cancel handler triggered");
      e.preventDefault();

      const form = document.getElementById("fa-type-form");
      if (form) {
        console.log("[FixedAssetType] Robustly clearing every field...");
        form.reset();
        const allElements = form.querySelectorAll("input, select, textarea");
        allElements.forEach(el => {
          if (el.type === 'checkbox' || el.type === 'radio') {
            el.checked = false;
          } else {
            el.value = "";
          }
        });

        // Handle select2 or other dynamic selects if they exist
        qsa("select", form).forEach(s => { s.selectedIndex = -1; });
      }

      setToast("Screen cleared", "success");
      setMode(MODES.VIEW);
    });

    deleteBtn?.addEventListener("click", () => {
      setToast("Deleted (stub).", "danger");
      setMode(MODES.VIEW);
    });

    const searchBtn = qs('button[aria-label="Search Fixed Asset Type"]');
    searchBtn?.addEventListener("click", () => loadAndPopulateFATypes());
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
      if (!window.LookupService && window.ServiceLoader?.loadLookupService) {
        await window.ServiceLoader.loadLookupService();
      }

      if (window.LookupService) {
        // Populate Revaluation Type
        const revalSelect = qs("#RevaluationType");
        if (revalSelect) {
          const revalOptions = await window.LookupService.getRevaluationTypes();
          revalSelect.innerHTML = '<option value="">--Select--</option>';
          revalOptions.forEach(opt => {
            const option = document.createElement("option");
            option.value = opt.value;
            option.textContent = opt.label;
            revalSelect.appendChild(option);
          });
        }

        // Populate Depreciation Frequency
        const freqSelect = qs("#DepreciationFrequency");
        if (freqSelect) {
          const freqOptions = await window.LookupService.getDepreciationFrequencies();
          freqSelect.innerHTML = '<option value="">--Select--</option>';
          freqOptions.forEach(opt => {
            const option = document.createElement("option");
            option.value = opt.value;
            option.textContent = opt.label;
            freqSelect.appendChild(option);
          });
        }

        // Populate Depreciation Method (already exists in some screens, adding here for consistency)
        const methodSelect = qs("#DepreciationMethod");
        if (methodSelect) {
          const methodOptions = await window.LookupService.getDepreciationMethods();
          methodSelect.innerHTML = '<option value="">--Select--</option>';
          methodOptions.forEach(opt => {
            const option = document.createElement("option");
            option.value = opt.value;
            option.textContent = opt.label;
            methodSelect.appendChild(option);
          });
        }

        // Populate Depreciation Rate Type
        const rateTypeSelect = qs("#DepreciationRateType");
        if (rateTypeSelect) {
          const rateTypeOptions = await window.LookupService.getDepreciationRateTypes();
          rateTypeSelect.innerHTML = '<option value="">--Select--</option>';
          rateTypeOptions.forEach(opt => {
            const option = document.createElement("option");
            option.value = opt.value;
            option.textContent = opt.label;
            rateTypeSelect.appendChild(option);
          });
        }
      }
    } catch (err) {
      console.error("[FixedAssetType] Error populating dropdowns:", err);
    }
  }

  function bindFATypesToForm(data) {
    if (!data) return;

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
      SupervisedOn: "SupervisedOn"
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

  window.addEventListener("load", () => {
    bindModeButtons();
    bindLeftNav();
    bindActions();
    setMode(MODES.VIEW);
    populateDropdowns();
  });
})();
