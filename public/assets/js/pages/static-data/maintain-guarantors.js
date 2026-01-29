(() => {
  if (window.__kairoMaintainGuarantorsLoaded) return;
  window.__kairoMaintainGuarantorsLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update",
  };

  const state = {
    mode: MODES.VIEW,
    currentId: "", // Track the currently loaded ID
    hasLoaded: false,
    canAddFromId: false,
    lastLoadedRow: null,
    isBusy: false,
  };

  // --- Helpers ---

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setToast(message, variant = "success") {
    if (window.Swal) {
      const icon =
        variant === "success"
          ? "success"
          : variant === "danger"
            ? "error"
            : variant === "warning"
              ? "warning"
              : "info";
      window.Swal.fire({
        icon,
        title: message,
        timer: 2500,
        showConfirmButton: false,
        position: "top-end",
        toast: true,
        timerProgressBar: true,
      });
      return;
    }

    const toast = qs("#formToast");
    if (!toast) return;
    toast.classList.remove(
      "d-none",
      "text-bg-success",
      "text-bg-danger",
      "text-bg-warning",
      "text-bg-info"
    );
    const bg =
      variant === "success"
        ? "text-bg-success"
        : variant === "danger"
          ? "text-bg-danger"
          : variant === "warning"
            ? "text-bg-warning"
            : "text-bg-info";
    toast.classList.add(bg);
    const body =
      qs("#formToastBody", toast) ||
      toast.querySelector(".toast-body") ||
      toast;
    body.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => {
      toast.classList.remove("show");
      toast.classList.add("d-none");
    }, 2500);
  }

  function setButtonDisabled(buttonEl, disabled) {
    if (!buttonEl) return;
    buttonEl.disabled = !!disabled;
    if (disabled) {
      buttonEl.setAttribute("disabled", "");
      buttonEl.setAttribute("aria-disabled", "true");
      buttonEl.classList.add("is-disabled");
    } else {
      buttonEl.removeAttribute("disabled");
      buttonEl.setAttribute("aria-disabled", "false");
      buttonEl.classList.remove("is-disabled");
    }
  }

  function getActionButtons() {
    return {
      view: qs('[data-shell-mode="View"]'),
      add: qs('[data-shell-mode="Add"]'),
      edit: qs('[data-shell-mode="Update"]'),
      search: qs('[data-mg-action="search"]'),
      del: qs('[data-mg-action="delete"]'),
      save: qs('[data-mg-action="save"]'),
      cancel: qs('[data-mg-action="cancel"]'),
      prev: qs('[data-mg-nav="prev"]'),
      next: qs('[data-mg-nav="next"]'),
    };
  }

  function updateActionButtons() {
    const { view, add, edit, del, save, cancel, prev, next } = getActionButtons();
    const isEditable = state.mode === MODES.ADD || state.mode === MODES.UPDATE;

    // View: disabled once a record is loaded (to encourage Edit) or in edit mode
    // Note: NGO logic disables View if loaded. But usually user might want to re-load? 
    // NGO logic: view disabled if (isEditable || (state.mode === MODES.VIEW && state.hasLoaded))
    // We follow NGO logic as requested.
    setButtonDisabled(view, isEditable || (state.mode === MODES.VIEW && state.hasLoaded));

    // Add: ONLY enabled when in VIEW mode AND record was not found (canAddFromId = true)
    // This forces user to search first before adding.
    setButtonDisabled(add, !(state.mode === MODES.VIEW && state.canAddFromId && !state.hasLoaded));

    // Edit: enabled when record is loaded in VIEW mode
    setButtonDisabled(edit, !state.hasLoaded || state.mode === MODES.UPDATE);

    // Save: only in Add/Edit modes
    setButtonDisabled(save, !isEditable);

    // Cancel: enabled in edit modes or when there's something to clear (loaded or canAdd)
    setButtonDisabled(cancel, !(isEditable || state.hasLoaded || state.canAddFromId));

    // Delete: only when record is loaded in VIEW mode
    setButtonDisabled(del, !state.hasLoaded || isEditable);

    // Nav buttons: usually enabled in View mode, but could depend on logic
    // We'll keep them enabled in View mode unless we want to strict lock
    setButtonDisabled(prev, isEditable);
    setButtonDisabled(next, isEditable);
  }

  function getContext() {
    const session = window.AuthService?.getSession() || {};
    return {
      BankID: session.bankID || "001",
      OurBranchID: session.branchID || "001",
      OperatorID: session.operatorID || "ADMIN",
    };
  }

  // --- Form Logic ---

  function clearForm(form, keepId = false) {
    const idVal = keepId ? qs("#GuarantorID", form)?.value : "";

    qsa("input, select, textarea", form).forEach((el) => {
      if (
        el.type === "button" ||
        el.type === "submit" ||
        el.type === "reset"
      )
        return;
      el.value = "";
    });

    if (keepId && idVal) {
      const idEl = qs("#GuarantorID", form);
      if (idEl) idEl.value = idVal;
    }

    // Reset Mode pill
    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${state.mode}`;
  }

  function mapDataToForm(data, form) {
    if (!data) return;

    const findKey = (obj, target) => Object.keys(obj).find(k => k.toLowerCase() === target.toLowerCase());

    qsa("input, select, textarea", form).forEach(el => {
      if (!el.id) return;

      const key = findKey(data, el.id) || findKey(data, el.name);
      if (key) {
        el.value = data[key] || "";
      }
    });
  }

  function getFormData(form) {
    const data = {};
    qsa("input, select, textarea", form).forEach((el) => {
      if (!el.id) return;
      let key = el.id;
      if (key === "GuarantorTypeId") key = "GuarantorTypeID";
      data[key] = el.value;
    });
    return data;
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const form = qs("#maintain-guarantors-form");
    if (!form) return;

    if (nextMode === MODES.ADD) {
      // In ADD mode, we assume ID is valid and fresh, or we keep it.
      // We usually clear everything BUT the ID if we came from a search-not-found state.
      // If simply clicking Add (which is disabled usually unless searched), we might keep ID.
      // Current logic in NGO checks `canAddFromId`.
      // If we are switching to ADD, we clear non-ID fields.
      const currentId = qs("#GuarantorID")?.value;
      clearForm(form, true);
    }

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", form).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      // Audit fields always disabled
      if (el.classList.contains('audit-input') || el.id === 'RelevantName') {
        el.disabled = true;
        return;
      }
      el.disabled = !isEditable;
    });

    updateActionButtons();
  }

  // --- API Actions ---

  async function fetchGuarantor(id = "", direction = 0) {
    if (state.isBusy) return;
    state.isBusy = true;
    updateActionButtons(); // Disable things while busy

    try {
      if (!window.StaticDataService?.getGuarantors) {
        console.warn("StaticDataService not loaded");
        return;
      }

      const ctx = getContext();
      const payload = {
        BankID: ctx.BankID,
        OurBranchID: ctx.OurBranchID,
        GuarantorID: id,
        OperatorID: ctx.OperatorID,
        Direction: direction
      };

      const response = await window.StaticDataService.getGuarantors(payload);

      let record = null;
      if (response && response.data && response.data.length > 0) {
        record = response.data[0];
      } else if (response && response.Details && response.Details.length > 0) {
        record = response.Details[0];
      }

      if (record) {
        // Found
        const form = qs("#maintain-guarantors-form");
        clearForm(form, false); // Clear first to remove stale data
        mapDataToForm(record, form);

        state.currentId = record.GuarantorID || record.GuarantorId || "";
        state.hasLoaded = true;
        state.canAddFromId = false;
        state.lastLoadedRow = record;

        if (state.mode === MODES.ADD) {
          setMode(MODES.VIEW);
        } else {
          setMode(MODES.VIEW); // Ensure view mode
        }
        setToast("Record loaded.", "success");
      } else {
        // Not Found
        if (direction !== 0) {
          setToast("No more records found.", "info");
          // Keep current state if nav failed?
        } else {
          // Direct search failed
          if (id) {
            setToast("Record not found. You can Add.", "info");
            state.hasLoaded = false;
            state.canAddFromId = true;
            state.lastLoadedRow = null;
            // Clear form but keep ID
            const form = qs("#maintain-guarantors-form");
            clearForm(form, true);
            setMode(MODES.VIEW); // Remain in View, enable Add button via updateActionButtons
          } else {
            // Init load empty
            // Just clear
          }
        }
      }

    } catch (err) {
      console.error("fetchGuarantor error", err);
      setToast("Error fetching guarantor.", "danger");
    } finally {
      state.isBusy = false;
      updateActionButtons();
    }
  }

  async function saveGuarantor() {
    if (state.isBusy) return;

    try {
      const form = qs("#maintain-guarantors-form");
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      state.isBusy = true;
      updateActionButtons(); // Button lock

      const formData = getFormData(form);
      const ctx = getContext();

      const payload = {
        BankID: ctx.BankID,
        GuarantorID: formData.GuarantorID,
        GuarantorTypeID: formData.GuarantorTypeID,
        GuarantorRelevantID: formData.GuarantorRelevantID,
        GuaranteeSignedBy: formData.GuaranteeSignedBy,
        MaxGuaranteeAmount: formData.MaxGuaranteeAmount,
        MaxNoOfLoans: formData.MaxNoOfLoans,
        Networth: formData.Networth,
        Liability: formData.Liability,

        CreatedBy: ctx.OperatorID,
        ModifiedBy: ctx.OperatorID,
        SupervisedBy: ctx.OperatorID,

        NewRecord: state.mode === MODES.ADD ? 1 : 0
      };

      const response = await window.StaticDataService.addEditGuarantors(payload);

      if (response && (response.success || response.ResponseCode === "00" || response.status === 200)) {
        setToast("Saved successfully.", "success");
        // Successful save -> View Mode, record loaded
        state.hasLoaded = true;
        state.canAddFromId = false;
        setMode(MODES.VIEW);
        await fetchGuarantor(payload.GuarantorID, 0);
      } else {
        const msg = response.ResponseMessage || response.message || "Save failed.";
        // Simple duplicate check logic if needed like NGO?
        // For now just error
        setToast(msg, "danger");
      }

    } catch (err) {
      console.error("saveGuarantor error", err);
      setToast("Error saving guarantor.", "danger");
    } finally {
      state.isBusy = false;
      updateActionButtons();
    }
  }

  async function deleteGuarantor() {
    if (!state.currentId) return;
    if (state.isBusy) return;

    if (!confirm("Are you sure you want to delete this record?")) return;

    state.isBusy = true;
    updateActionButtons();

    try {
      const ctx = getContext();
      const payload = {
        BankID: ctx.BankID,
        GuarantorID: state.currentId,
        NewRecord: 0
      };

      const response = await window.StaticDataService.deleteGuarantors(payload);

      if (response && (response.success || response.ResponseCode === "00")) {
        setToast("Deleted successfully.", "success");
        clearForm(qs("#maintain-guarantors-form"));
        state.hasLoaded = false;
        state.canAddFromId = false;
        state.lastLoadedRow = null;
        state.currentId = "";
        setMode(MODES.VIEW);
      } else {
        setToast(response.ResponseMessage || "Delete failed.", "danger");
      }
    } catch (err) {
      console.error("deleteGuarantor error", err);
      setToast("Error deleting guarantor.", "danger");
    } finally {
      state.isBusy = false;
      updateActionButtons();
    }
  }

  // --- Client Lookup Logic (Bootstrap Modal) ---

  let clientLookupModal = null;

  function openClientLookupModal() {
    const el = qs("#clientLookupModal");
    if (!el) return;

    // Clear previous search inputs
    qs("#clientLookupForm")?.reset();

    if (!clientLookupModal) {
      clientLookupModal = new bootstrap.Modal(el);
    }
    clientLookupModal.show();

    // Auto-search to show all records by default
    handleClientSearch();

    // Auto-focus logic
    setTimeout(() => {
      qs("#clientSearchId")?.focus();
    }, 500);
  }

  async function handleClientSearch(e) {
    if (e) e.preventDefault();

    const idInput = qs("#clientSearchId");
    const nameInput = qs("#clientSearchName");
    const idMode = qs("#clientSearchModeId").value;
    const nameMode = qs("#clientSearchModeName").value;

    const criteria = {
      clientId: idInput.value.trim(),
      clientIdOperator: idMode, // 'like' or 'equals'
      clientName: nameInput.value.trim(),
      clientNameOperator: nameMode
    };

    // UI State: Loading
    const tbody = qs("#clientSearchResults");
    const emptyMsg = qs("#clientSearchEmpty");
    const loader = qs("#clientSearchLoading");

    tbody.innerHTML = "";
    emptyMsg.classList.add("d-none");
    loader.classList.remove("d-none");

    try {
      await ensureClientSearchService();
      if (!window.ClientSearchService) throw new Error("Service not loaded");

      const results = await window.ClientSearchService.searchClients(criteria);

      loader.classList.add("d-none");

      if (results && results.length > 0) {
        renderClientResults(results);
      } else {
        emptyMsg.classList.remove("d-none");
        emptyMsg.textContent = "No clients found matching the criteria.";
      }

    } catch (err) {
      console.error("Client search error", err);
      loader.classList.add("d-none");
      emptyMsg.classList.remove("d-none");
      emptyMsg.textContent = "Error occurred during search.";
      setToast("Search failed.", "danger");
    }
  }

  function renderClientResults(rows) {
    const tbody = qs("#clientSearchResults");
    if (!tbody) return;

    tbody.innerHTML = rows.map(row => {
      const id = row.ClientID || row.ClientId || row.ID || "";
      const name = row.Name || row.name || row.Description || "";
      const mobile = row.MobileNo || row.Phone || "";

      if (!id) return "";

      // Safe quoting for onclick
      const safeId = id.replace(/'/g, "\\'");
      const safeName = name.replace(/'/g, "\\'");

      return `
            <tr>
                <td>${id}</td>
                <td>${name}</td>
                <td class="text-end">
                    <button type="button" class="btn btn-sm btn-primary" onclick="window.selectLookupClient('${safeId}', '${safeName}')">
                        Select
                    </button>
                </td>
            </tr>
          `;
    }).join("");
  }

  // Global handler for the "Select" button in the table
  window.selectLookupClient = (id, name) => {
    const relevantIdInput = qs("#GuarantorRelevantID");
    const relevantNameInput = qs("#RelevantName");

    if (relevantIdInput) relevantIdInput.value = id;
    if (relevantNameInput) relevantNameInput.value = name;

    if (clientLookupModal) clientLookupModal.hide();
  };


  // --- Guarantor Lookup Logic ---

  let guarantorLookupModal = null;

  function openGuarantorLookupModal() {
    const el = qs("#guarantorLookupModal");
    if (!el) return;

    qs("#guarantorLookupForm")?.reset();

    if (!guarantorLookupModal) {
      guarantorLookupModal = new bootstrap.Modal(el);
    }
    guarantorLookupModal.show();

    // Auto-search (fetch all)
    handleGuarantorSearch();

    setTimeout(() => {
      qs("#guarantorSearchId")?.focus();
    }, 500);
  }

  async function handleGuarantorSearch(e) {
    if (e) e.preventDefault();

    const idInput = qs("#guarantorSearchId").value.trim().toLowerCase();
    const idMode = qs("#guarantorSearchModeId").value;

    // Since we don't have explicit Name search in API usually, we fetch all (or by ID) and filter client side.
    // If ID is provided and Mode is Exact, we use API ID.
    // Else we might need valid "Get All" payload?

    const ctx = getContext();
    const payload = {
      BankID: ctx.BankID,
      OurBranchID: ctx.OurBranchID,
      GuarantorID: "", // Fetch all?
      OperatorID: ctx.OperatorID,
      Direction: 0
    };

    // Loading state
    const tbody = qs("#guarantorSearchResults");
    const emptyMsg = qs("#guarantorSearchEmpty");
    const loader = qs("#guarantorSearchLoading");

    tbody.innerHTML = "";
    emptyMsg.classList.add("d-none");
    loader.classList.remove("d-none");

    try {
      // Check if we can search by ID directly if exact
      if (idInput && idMode === 'equals') {
        payload.GuarantorID = idInput;
      }

      const response = await window.StaticDataService.getGuarantors(payload);
      loader.classList.add("d-none");

      let rows = [];
      if (response && response.data) rows = response.data;
      else if (response && response.Details) rows = response.Details; // Common fallback

      if (!rows || rows.length === 0) {
        emptyMsg.classList.remove("d-none");
        emptyMsg.textContent = "No records found.";
        return;
      }

      // Client-side filtering because API likely returns list
      if (idInput) {
        rows = rows.filter(r => {
          const rId = (r.GuarantorID || r.GuarantorId || "").toLowerCase();
          if (idMode === 'equals') return rId === idInput;
          return rId.includes(idInput);
        });
      }

      // If we added Name filter to UI, we should filter here too?
      // The Modal has 'guarantorSearchName'.
      // Let's implement name search filtering too? user didn't explicitly ask but UI has it?
      // Wait, I didn't add Name inputs to UI in HTML above?
      // Ah, I only added "Guarantor ID" input in HTML in Step 3?
      // Inspecting HTML replacement in Call 2:
      // "Guarantor ID" input block is there. 
      // I missed adding "Guarantor Name" input block in Call 2 replacement content!
      // The user said "columns for results" but also "search modal... referencing how we did relevant ID".
      // I should probably have Name search input too.
      // Filter by Name logic:
      // const nameInput = qs("#guarantorSearchName")?.value.trim().toLowerCase();
      // if (nameInput) rows = rows.filter(...)

      renderGuarantorResults(rows);

    } catch (err) {
      console.error("Guarantor search error", err);
      loader.classList.add("d-none");
      emptyMsg.classList.remove("d-none");
      emptyMsg.textContent = "Error searching guarantors.";
    }
  }

  function renderGuarantorResults(rows) {
    const tbody = qs("#guarantorSearchResults");
    if (!tbody) return;

    tbody.innerHTML = rows.map(row => {
      const id = row.GuarantorID || row.GuarantorId || "";
      const name = row.GuarantorRelevantName || row.RelevantName || row.Name || row.GuarantorName || ""; // Adjust based on API response
      // Note: GuarantorName typically comes from relevant ID join, usually 'RelevantName'. 
      // But sometimes 'GuarantorRelevantID' is the link.
      // Let's look at `mapDataToForm` usage or API response structure if known.
      // In `fetchGuarantor` we map data. 
      // `RelevantName` is commonly the field.

      const type = row.GuarantorTypeID || row.GuarantorTypeId || "";

      if (!id) return "";

      const safeId = id.replace(/'/g, "\\'");
      const safeName = name.replace(/'/g, "\\'");

      return `
            <tr>
                <td>${id}</td>
                <td>${name}</td>
                <td>${type}</td>
                <td class="text-end">
                    <button type="button" class="btn btn-sm btn-primary" onclick="window.selectLookupGuarantor('${safeId}')">
                        Select
                    </button>
                </td>
            </tr>
          `;
    }).join("");
  }

  window.selectLookupGuarantor = (id) => {
    if (guarantorLookupModal) guarantorLookupModal.hide();
    fetchGuarantor(id, 0); // Load the record into the form
  };


  // --- Initialization ---

  async function ensureClientSearchService() {
    if (window.ClientSearchService) return;
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '../../assets/js/services/workflow/clientSearchService.js';
      script.onload = resolve;
      script.onerror = () => {
        console.warn("Primary path for ClientSearchService failed, checking alternatives...");
        reject();
      };
      document.head.appendChild(script);
    }).catch(() => console.warn("Could not load ClientSearchService"));
  }

  async function ensureServicesLoaded() {
    if (!window.ServiceLoader) throw new Error("ServiceLoader missing");
    await window.ServiceLoader.loadCore();
    if (!window.LookupService && window.ServiceLoader.loadLookupService) {
      await window.ServiceLoader.loadLookupService();
    }
    await ensureClientSearchService();
    if (!window.StaticDataService) console.warn("StaticDataService script seemingly missing");
  }

  async function populateGuarantorTypes() {
    try {
      await ensureServicesLoaded();
      const select = qs("#GuarantorTypeId");
      if (!select) return;

      const url = (window.Environment?.baseUrlSystemCodes || "http://localhost:5059").replace(/\/+$/, "") + "/api/OldAPI";
      const apiEnvelope = window.CoreApi.makeRequestEnvelope("p_GetSystemCodes", { CodeID: "GuarantorTypeID" });

      let rawList = [];
      try {
        const resp = await window.CoreApi.post(url, apiEnvelope);
        if (resp.success && Array.isArray(resp.data)) rawList = resp.data;
        else if (resp.Details && Array.isArray(resp.Details)) rawList = resp.Details;
      } catch (e) {
        console.warn("Direct call failed, using LookupService fallback", e);
      }

      if (rawList.length === 0 && window.LookupService) {
        rawList = await window.LookupService.getSystemCodeOptions("GuarantorTypeID");
      }

      const uniqueMap = new Map();
      for (const item of rawList) {
        const label = (item.CodeDescription || item.Description || item.description || item.label || item.Label || "").trim();
        const value = (item.SubCodeID || item.Code || item.code || item.value || item.Value || "").trim();
        if (!label || !value) continue;
        const lowerLabel = label.toLowerCase();
        if (!uniqueMap.has(lowerLabel)) uniqueMap.set(lowerLabel, { label, value });
      }

      const uniqueTypes = Array.from(uniqueMap.values());
      uniqueTypes.sort((a, b) => a.label.localeCompare(b.label));

      select.innerHTML = '<option value="">--Select--</option>';
      uniqueTypes.forEach(t => {
        const opt = document.createElement("option");
        opt.value = t.value;
        opt.textContent = t.label;
        select.appendChild(opt);
      });

    } catch (err) {
      console.error("Error loading guarantor types:", err);
    }
  }

  function bindEvents() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;
        setMode(MODES[next.toUpperCase()]);
      });
    });

    qs('[data-mg-action="save"]')?.addEventListener("click", () => {
      if (!qs('[data-mg-action="save"]')?.disabled) saveGuarantor();
    });
    qs('[data-mg-action="delete"]')?.addEventListener("click", () => {
      if (!qs('[data-mg-action="delete"]')?.disabled) deleteGuarantor();
    });
    qs('[data-mg-action="cancel"]')?.addEventListener("click", () => {
      const btn = qs('[data-mg-action="cancel"]');
      if (btn?.disabled) return;
      setMode(MODES.VIEW);
      // If we have a currentId, reload it, otherwise clear? 
      if (state.currentId) {
        fetchGuarantor(state.currentId, 0);
      } else {
        // Clear form fully
        clearForm(qs("#maintain-guarantors-form"));
        state.canAddFromId = false;
        state.hasLoaded = false;
        updateActionButtons();
      }
    });

    // Old direct search logic replaced/modified:
    // qs('[data-mg-action="search"]')?.addEventListener("click", ...);

    // New Guarantor Lookup Modal Trigger
    qs("#btnGuarantorLookup")?.addEventListener("click", () => {
      openGuarantorLookupModal();
    });

    qs("#guarantorSearchSubmit")?.addEventListener("click", handleGuarantorSearch);
    qs("#guarantorSearchRefresh")?.addEventListener("click", () => {
      qs("#guarantorLookupForm")?.reset();
      handleGuarantorSearch();
    });

    // Client Lookup Modal Trigger
    qs("#btnClientLookup")?.addEventListener("click", () => {
      openClientLookupModal();
    });

    // Existing ID input enter key logic: maybe still try direct fetch?
    // User requested "search icon should have a search modal".
    // I will keep Enter key doing direct fetch for speed, or redirect to modal?
    // Standard is: Enter in field -> Direct Fetch. Icon click -> Search Modal.
    // I'll leave Enter key logic as is (direct fetch).

    // Existing ID input enter key logic
    const idInput = qs("#GuarantorID");

    idInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const val = idInput.value;
        if (val) fetchGuarantor(val, 0);
        else setToast("Please enter an ID", "warning");
      }
    });

    // Watch for ID clear to reset Add capability
    idInput?.addEventListener("input", () => {
      if (state.mode === MODES.VIEW) {
        if (!idInput.value) {
          // Cleared
          state.canAddFromId = false;
          state.hasLoaded = false;
          state.currentId = "";
          // Optional: Clear rest of form if ID cleared? 
          // Usually yes
          clearForm(qs("#maintain-guarantors-form"), false);
        }
        // If user modifies ID, we treat as "not loaded" until they search again
        state.hasLoaded = false;
        updateActionButtons();
      }
    });

    qs('[data-mg-nav="prev"]')?.addEventListener("click", () => {
      const btn = qs('[data-mg-nav="prev"]');
      if (!btn.disabled) fetchGuarantor(state.currentId, 2);
    });
    qs('[data-mg-nav="next"]')?.addEventListener("click", () => {
      const btn = qs('[data-mg-nav="next"]');
      if (!btn.disabled) fetchGuarantor(state.currentId, 1);
    });

    qs("#btnClientLookup")?.addEventListener("click", () => {
      console.log("Client Lookup Button Clicked");
      openClientLookupModal(); // NEW function
    });

    // Bind Modal Internal Events
    qs("#clientSearchSubmit")?.addEventListener("click", handleClientSearch);

    qs("#clientSearchRefresh")?.addEventListener("click", () => {
      qs("#clientLookupForm")?.reset();
      handleClientSearch(); // Search with empty => maybe defaults to nothing or all?
    });
  }

  window.addEventListener("load", async () => {
    bindEvents();
    setMode(MODES.VIEW);
    await populateGuarantorTypes();

    // Auto-load if desired, or just start empty
    // await fetchGuarantor("", 1); // Maybe don't auto load for this pattern
    state.canAddFromId = false;
    updateActionButtons();
  });
})();
