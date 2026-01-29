(() => {
  if (window.__kairoFixedAssetRateDetailsLoaded) return;
  window.__kairoFixedAssetRateDetailsLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "info") {
    const toast = qs("#faRdToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function goTo(target) {
    if (target === "data-entry") {
      window.location.href = "fixed-asset-depreciation-rates.html";
      return;
    }
    if (target === "rate-details") {
      window.location.href = "fixed-asset-depreciation-rate-details.html";
    }
  }

  function setMode(nextMode) {
    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#fa-rate-details-form");
    if (!form) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    qsa("button[data-always-enabled]", form).forEach((btn) => {
      btn.disabled = false;
    });
  }

  function bindLeftNav() {
    qsa("[data-fa-nav-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-fa-nav-target");
        if (!target) return;
        goTo(target);
      });
    });
  }

  function bindActions() {
    qsa("[data-rd-grid-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-rd-grid-action") || "";
        setToast(`${action.toUpperCase()} clicked.`, "info");
      });
    });

    const backBtn = qs('[data-fa-action="back"]');
    backBtn?.addEventListener("click", () => goTo("data-entry"));

    // Use a direct listener for clarity and reliability
    document.addEventListener("click", (e) => {
      const target = e.target.closest('[data-fa-action="cancel"]');
      if (!target) return;

      console.log("[FixedAssetRateDetails] Cancel clicked");
      e.preventDefault();

      const form = document.getElementById("fa-rate-details-form");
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
        // Clear grid manually
        const tbody = form.querySelector("table tbody");
        if (tbody) tbody.innerHTML = '<tr><td colspan="3" class="text-muted py-2">No records to display.</td></tr>';
      }

      setToast("Screen cleared", "success");
      setMode(MODES.VIEW);
    });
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

  async function loadFixedAssetsService() {
    if (window.FixedAssetsService) return window.FixedAssetsService;
    if (window.ServiceLoader?.loadFixedAssetsService) {
      await window.ServiceLoader.loadFixedAssetsService();
      return window.FixedAssetsService;
    }
    return null;
  }

  async function loadAndPopulateRateDetails() {
    const rateId = sessionStorage.getItem("kairo_fa_selected_rate_id");
    if (!rateId) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn('[FixedAssets] No rate ID selected.');
      }
      return;
    }

    setToast(`Loading details for ${rateId}...`, 'info');

    const service = await loadFixedAssetsService();
    if (!service) {
      setToast("Service not available.", "danger");
      return;
    }

    const effectiveDate = qs("#EffectiveDate")?.value || "";

    const requestData = {
      BankID: window.Environment?.defaultBankId || '00',
      OurBranchID: window.Environment?.defaultOurBranchId || '0101',
      DepreciationRateID: rateId,
      EffectiveDate: undefined,
      OperatorID: 'CSADM'
    };

    try {
      const resp = await service.getFADepRateDetails(requestData);
      if (typeof console !== 'undefined' && console.log) {
        console.log('[FixedAssets] Rate Details Response:', resp);
      }

      if (resp && resp.success) {
        // Extract Details01 from resp.data structure
        const details = resp.data && Array.isArray(resp.data.Details01) ? resp.data.Details01 : [];

        if (details.length > 0) {
          populateRateDetailsGrid(details);
          // Bind the first record to the audit/header fields
          bindRateDetailsToForm(details[0]);
          setToast("Details loaded.", "success");
        } else {
          setToast("Record doesn't exist", "warning");
          const tbody = qs("table tbody");
          if (tbody) tbody.innerHTML = '<tr><td colspan="3" class="text-muted py-2">No records to display.</td></tr>';
        }
      } else {
        setToast(resp?.message || "Failed to load details.", "danger");
      }
    } catch (err) {
      setToast("Error loading details.", "danger");
      if (typeof console !== 'undefined' && console.error) {
        console.error("[FixedAssets] Details error", err);
      }
    }
  }

  function bindRateDetailsToForm(data) {
    if (!data || typeof data !== 'object') return;

    const map = {
      BankID: 'BankID',
      BankName: 'BankName',
      DepreciationRateID: 'DepreciationRateID',
      EffectiveDate: 'EffectiveDate',
      SlabSlNo: 'SlabSlNo',
      FromYear: 'FromYear',
      ToYear: 'ToYear',
      DepreciationRate: 'DepreciationRate',
      CreatedBy: 'CreatedBy',
      CreatedOn: 'CreatedOn',
      SupervisedBy: 'SupervisedBy',
      SupervisedOn: 'SupervisedOn'
    };

    Object.keys(map).forEach(apiKey => {
      const fieldId = map[apiKey];
      const el = qs(`#${fieldId}`);
      if (!el) return;

      let val = data[apiKey];

      if (el.tagName === "SELECT") {
        if (val != null) {
          el.value = val;
          if (el.selectedIndex === -1 || el.value !== String(val)) {
            const options = Array.from(el.options);
            const match = options.find(opt => opt.text.trim().toLowerCase() === String(val).trim().toLowerCase());
            if (match) el.value = match.value;
          }
        }
      } else {
        // Special handling for date-like fields to show only the date part if they are text inputs
        if (['EffectiveDate', 'CreatedOn', 'SupervisedOn'].includes(apiKey) && typeof val === 'string' && val.includes('T')) {
          val = val.split('T')[0];
        }
        if (el.type === 'checkbox') {
          el.checked = !!val;
        } else {
          el.value = val == null ? '' : val;
        }
      }
    });

    // Also populate Rate field with DepreciationRate value
    const rateEl = qs('#Rate');
    if (rateEl && data.DepreciationRate != null) {
      rateEl.value = data.DepreciationRate;
    }
  }

  function populateRateDetailsGrid(records) {
    const tbody = qs("table tbody");
    if (!tbody) return;

    if (!records || records.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="text-muted py-2">No records to display.</td></tr>';
      return;
    }

    tbody.innerHTML = records.map(rec => `
      <tr>
        <td>${rec.FromYear == null ? '' : rec.FromYear}</td>
        <td>${rec.ToYear == null ? '' : rec.ToYear}</td>
        <td>${rec.DepreciationRate == null ? '' : rec.DepreciationRate}</td>
      </tr>
    `).join('');
  }

  window.addEventListener("load", async () => {
    if (!window.FixedAssetsService && window.ServiceLoader?.loadFixedAssetsService) {
      await window.ServiceLoader.loadFixedAssetsService();
    }
    bindLeftNav();
    bindActions();
    bindModeButtons();
    setMode(MODES.VIEW);

    // Initial load based on what was selected in the main page
    loadAndPopulateRateDetails();

    // Bind search/load button for specific EffectiveDate if needed
    const searchBtn = qs('button[aria-label="Search Effective Date"]');
    searchBtn?.addEventListener("click", () => loadAndPopulateRateDetails());
  });
})();
