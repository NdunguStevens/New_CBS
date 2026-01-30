(() => {
  const windowEl = document.querySelector(".acd-window");
  const form = document.querySelector(".acd-form");
  if (!form) return;

  const actionButtons = {
    view: document.querySelector('[data-action="view"]'),
    add: document.querySelector('[data-action="add"]'),
    edit: document.querySelector('[data-action="edit"]'),
    delete: document.querySelector('[data-action="delete"]'),
    save: document.querySelector('[data-action="save"]'),
    cancel: document.querySelector('[data-action="cancel"]'),
    back: document.querySelector('[data-action="back"]'),
    showImage: document.querySelector('[data-action="showImage"]'),
    browse: document.querySelector('[data-action="browse"]')
  };

  const navButtons = {
    prev: document.querySelector('[data-nav="prev"]'),
    next: document.querySelector('[data-nav="next"]')
  };

    // ==================== THEME INITIALIZATION ====================
    function loadTheme() {
      // Get KairoTheme API from parent window or current window
      const themeApi = (window.parent && window.parent !== window && window.parent.KairoTheme) 
        ? window.parent.KairoTheme 
        : window.KairoTheme;
    
      if (themeApi && typeof themeApi.getThemeModel === 'function') {
        try {
          const themeModel = themeApi.getThemeModel();
          console.log('[AccountDocuments] Theme model loaded:', themeModel);
        } catch (err) {
          console.warn('[AccountDocuments] Failed to load theme model:', err);
        }
      }
    }

    function setupThemeListener() {
      // Listen for theme changes and reload theme
      window.addEventListener('kairo-theme-model-changed', (event) => {
        console.log('[AccountDocuments] Theme changed, reloading...', event.detail);
        loadTheme();
      });
    
      window.addEventListener('kairo-typography-changed', (event) => {
        console.log('[AccountDocuments] Typography changed:', event.detail);
        loadTheme();
      });
    }

    // Initialize theme on module load
    loadTheme();
    setupThemeListener();

  // State variables
  const state = {
    editMode: "NONE", // NONE, ADD, EDIT, DELETE
    direction: 0, // -1 (prev), 0 (view), 1 (next)
    documentData: null,
    documentClassData: [],
    isSupervised: false,
    updateCount: 0,
    svUpdateCount: 0,
    operatorID: null,
    eventID: null,
    imageID: 0,
    modifyCount: 0
  };

  const editableSelector = ".acd-input:not([readonly]):not([disabled]), .acd-select";
  const getEditableControls = () => Array.from(form.querySelectorAll(editableSelector));

  const snapshot = new Map();

  const snapshotValues = () => {
    snapshot.clear();
    getEditableControls().forEach((el) => {
      snapshot.set(el.name || el.id, el.value);
    });
  };

  const restoreValues = () => {
    getEditableControls().forEach((el) => {
      const key = el.name || el.id;
      if (!snapshot.has(key)) return;
      el.value = String(snapshot.get(key) ?? "");
    });
  };

  const setEditMode = (mode) => {
    state.editMode = mode;
    const isEditing = mode !== "NONE";
    
    getEditableControls().forEach((el) => {
      // Keep DocumentID fields always active for navigation/search
      if (el.id === "documentId" || el.id === "documentId2") {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditing;
    });

    // Update button states based on edit mode
    const isNone = mode === "NONE";
    const isAdding = mode === "ADD";
    const isEditing_flag = mode === "EDIT" || mode === "DELETE";
    const isDeleting = mode === "DELETE";

    actionButtons.view && (actionButtons.view.disabled = !isNone);
    actionButtons.add && (actionButtons.add.disabled = !isNone);
    actionButtons.edit && (actionButtons.edit.disabled = !isNone || !state.documentData);
    actionButtons.delete && (actionButtons.delete.disabled = !isNone || !state.documentData);
    actionButtons.save && (actionButtons.save.disabled = isNone);
    actionButtons.cancel && (actionButtons.cancel.disabled = isNone);
    actionButtons.showImage && (actionButtons.showImage.disabled = isEditing_flag || !state.imageID);

    navButtons.prev && (navButtons.prev.disabled = !isNone);
    navButtons.next && (navButtons.next.disabled = !isNone);
  };

  // ============================================================================
  // INLINE VALIDATION FUNCTIONS (Enterprise-grade)
  // ============================================================================

  /** Clear all inline field errors and validation summary */
  const clearAllFieldErrors = () => {
    form.querySelectorAll('.acd-field-invalid').forEach(el => {
      el.classList.remove('acd-field-invalid');
    });
    form.querySelectorAll('.acd-field-error').forEach(el => el.remove());
    const summary = form.querySelector('.acd-validation-summary');
    if (summary) summary.classList.remove('is-visible');
  };

  /** Mark a single field as invalid with inline error message */
  const showFieldError = (el, message) => {
    if (!el) return;
    el.classList.add('acd-field-invalid');
    
    // Remove existing error message if any
    const existingError = el.parentElement?.querySelector('.acd-field-error');
    if (existingError) existingError.remove();
    
    // Create inline error message
    const errorSpan = document.createElement('span');
    errorSpan.className = 'acd-field-error';
    errorSpan.textContent = message;
    
    // Insert after the input element
    el.parentElement?.appendChild(errorSpan);
  };

  /** Clear error state from a single field */
  const clearFieldError = (el) => {
    if (!el) return;
    el.classList.remove('acd-field-invalid');
    const errorMsg = el.parentElement?.querySelector('.acd-field-error');
    if (errorMsg) errorMsg.remove();
    
    // Hide summary if no more errors
    const remainingErrors = form.querySelectorAll('.acd-field-invalid');
    if (remainingErrors.length === 0) {
      const summary = form.querySelector('.acd-validation-summary');
      if (summary) summary.classList.remove('is-visible');
    }
  };

  /** Show validation summary banner */
  const showValidationSummary = (message) => {
    let summary = form.querySelector('.acd-validation-summary');
    if (!summary) {
      summary = document.createElement('div');
      summary.className = 'acd-validation-summary';
      // Insert at top of form after section header
      const sectionHeader = form.querySelector('.acd-section-header');
      if (sectionHeader && sectionHeader.nextSibling) {
        sectionHeader.parentNode.insertBefore(summary, sectionHeader.nextSibling);
      } else {
        form.prepend(summary);
      }
    }
    summary.innerHTML = `<i class="bi bi-exclamation-circle"></i><span>${message}</span>`;
    summary.classList.add('is-visible');
  };

  /** Display validation errors with inline field messages */
  const displayValidationErrors = (errors) => {
    clearAllFieldErrors();
    if (!errors || errors.length === 0) return;
    
    errors.forEach(({ el, message }) => {
      showFieldError(el, message);
    });
    
    const summaryMsg = errors.length === 1
      ? 'Please complete the required field highlighted below.'
      : `Please complete the ${errors.length} required fields highlighted below.`;
    showValidationSummary(summaryMsg);
    
    // Focus first invalid field
    if (errors[0]?.el?.focus) errors[0].el.focus();
  };

  const clearForm = () => {
    getEditableControls().forEach((el) => (el.value = el.tagName === "SELECT" ? "" : ""));
    // Clear audit fields - use textContent since they're now spans
    const auditFields = ["createdBy", "createdOn", "modifiedBy", "modifiedOn", "supervisedBy", "supervisedOn"];
    auditFields.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = "—";
    });
    state.documentData = null;
    state.documentClassData = [];
    state.imageID = 0;
    
    // Clear all validation errors on form clear/refresh
    clearAllFieldErrors();
  };

  /** Show system toast (for non-validation messages only) */
  const showSystemToast = (message, type = "info") => {
    console.log(`[AccountDocuments] ${type.toUpperCase()}: ${message}`);
    
    // Create toast container if it doesn't exist
    let toastContainer = document.querySelector(".acd-toast-container");
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.className = "acd-toast-container";
      document.body.appendChild(toastContainer);
    }
    
    // Remove existing toasts to avoid stacking
    toastContainer.querySelectorAll('.acd-toast').forEach(t => t.remove());
    
    // Create toast element
    const toast = document.createElement("div");
    toast.className = `acd-toast acd-toast--${type}`;
    
    // Icon based on type
    const icons = {
      success: "bi-check-circle-fill",
      warning: "bi-exclamation-triangle-fill",
      error: "bi-x-circle-fill",
      info: "bi-info-circle-fill"
    };
    
    toast.innerHTML = `
      <i class="bi ${icons[type] || icons.info} acd-toast__icon"></i>
      <span class="acd-toast__message">${message}</span>
      <button class="acd-toast__close" aria-label="Close"><i class="bi bi-x"></i></button>
    `;
    
    // Add close functionality
    toast.querySelector(".acd-toast__close").addEventListener("click", () => {
      toast.classList.add("acd-toast--hiding");
      setTimeout(() => toast.remove(), 300);
    });
    
    // Add to container
    toastContainer.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add("acd-toast--visible");
    });
    
    // Auto-remove after delay (shorter for success)
    const delay = type === "success" ? 3000 : type === "error" ? 6000 : 4000;
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add("acd-toast--hiding");
        setTimeout(() => toast.remove(), 300);
      }
    }, delay);
  };

  // Keep legacy showMessage for backward compatibility, route validation to inline
  const showMessage = (message, type = "info") => {
    // For validation warnings, use inline display instead of toast
    // This is a fallback - prefer using displayValidationErrors directly
    showSystemToast(message, type);
  };

  const bindFormData = (data) => {
    if (!data || typeof data !== "object") return;
    
    state.documentData = data;
    
    const getValue = (keys) => {
      for (const k of keys) {
        if (data[k] !== undefined && data[k] !== null) return String(data[k]);
      }
      return "";
    };

    document.getElementById("documentId") && (document.getElementById("documentId").value = getValue(["DocumentID", "DocumentId"]));
    document.getElementById("documentId2") && (document.getElementById("documentId2").value = getValue(["DocumentID2", "DocumentId2"]));
    document.getElementById("documentType") && (document.getElementById("documentType").value = getValue(["DocumentTypeID", "DocumentType"]));
    document.getElementById("documentClass") && (document.getElementById("documentClass").value = getValue(["DocumentClassID", "DocumentClass"]));
    document.getElementById("receivedBy") && (document.getElementById("receivedBy").value = getValue(["ReceivedBy"]));
    document.getElementById("receivedDate") && (document.getElementById("receivedDate").value = getValue(["ReceivedDate"]));
    document.getElementById("location") && (document.getElementById("location").value = getValue(["LocationID", "Location"]));
    document.getElementById("documentImage") && (document.getElementById("documentImage").value = getValue(["DocumentImage", "ImagePath"]));
    document.getElementById("remarks") && (document.getElementById("remarks").value = getValue(["Remarks"]));

    // Audit fields - use textContent since they're now spans
    document.getElementById("createdBy") && (document.getElementById("createdBy").textContent = getValue(["CreatedBy"]) || "—");
    document.getElementById("createdOn") && (document.getElementById("createdOn").textContent = getValue(["CreatedOn"]) || "—");
    document.getElementById("modifiedBy") && (document.getElementById("modifiedBy").textContent = getValue(["ModifiedBy"]) || "—");
    document.getElementById("modifiedOn") && (document.getElementById("modifiedOn").textContent = getValue(["ModifiedOn"]) || "—");
    document.getElementById("supervisedBy") && (document.getElementById("supervisedBy").textContent = getValue(["SupervisedBy"]) || "—");
    document.getElementById("supervisedOn") && (document.getElementById("supervisedOn").textContent = getValue(["SupervisedOn"]) || "—");

    // Store metadata
    state.imageID = parseInt(getValue(["ImageID", "ImageId"])) || 0;
    state.updateCount = parseInt(getValue(["UpdateCount"])) || 0;
    state.eventID = parseInt(getValue(["EventID", "EventId"])) || 0;
    state.operatorID = getValue(["OperatorID", "OperatorId"]);
  };

  const getFormData = () => {
    const get = (id) => {
      const el = document.getElementById(id);
      return el ? el.value : "";
    };

    return {
      DocumentID: get("documentId"),
      DocumentTypeID: get("documentType"),
      DocumentClassID: get("documentClass"),
      ReceivedBy: get("receivedBy"),
      ReceivedDate: get("receivedDate"),
      LocationID: get("location"),
      ImageID: state.imageID,
      Remarks: get("remarks"),
      UpdateCount: state.updateCount,
      SVUpdateCount: state.svUpdateCount,
      EventID: state.eventID,
      OperatorID: state.operatorID
    };
  };

  const isFormValid = () => {
    const documentIdEl = document.getElementById("documentId");
    const documentTypeEl = document.getElementById("documentType");
    const documentId = documentIdEl?.value?.trim();
    const documentType = documentTypeEl?.value?.trim();
    
    const errors = [];
    
    if (!documentId) {
      errors.push({ el: documentIdEl, message: 'Document ID is required' });
    }
    
    if (!documentType) {
      errors.push({ el: documentTypeEl, message: 'Document Type is required' });
    }
    
    if (errors.length > 0) {
      displayValidationErrors(errors);
      return false;
    }
    
    clearAllFieldErrors();
    return true;
  };

  const showToast = (msg, type = "info") => {
    console.log(`[AccountDocuments] ${type.toUpperCase()}: ${msg}`);
    // TODO: Integrate with UI toast/notification if available.
  };

  const handleViewOrNavigate = async (direction = 0) => {
    const svc = window.accountservice || window.parent?.accountservice;

    if (!svc?.getAccountDocuments) {
      showSystemToast("accountservice not available.", "error");
      console.error("[AccountDocuments] accountservice.getAccountDocuments not found");
      return;
    }

    const documentIdEl = document.getElementById("documentId");
    const documentId = documentIdEl?.value?.trim() || "";
    if (!documentId) {
      displayValidationErrors([{ el: documentIdEl, message: 'Enter Document ID to view' }]);
      return;
    }
    
    // Clear validation errors before proceeding
    clearAllFieldErrors();

    state.direction = direction;
    
    try {
      console.log("[AccountDocuments] Calling getAccountDocuments with:", { DocumentID: documentId, Direction: direction });
      
      const result = await svc.getAccountDocuments({
        DocumentID: documentId,
        Direction: direction
      });

      console.log("[AccountDocuments] Response:", result);

      if (!result?.success) {
        showMessage(result?.message || "Record not found.", "warning");
        
        // If no record found and trying to view
        if (direction === 0) {
          clearForm();
          setEditMode("NONE");
        }
        return;
      }

      // Extract row data from various possible response structures
      let row = null;
      
      // Try Details02 first (Overdraft API style)
      if (result.data?.Details02 && Array.isArray(result.data.Details02) && result.data.Details02.length > 0) {
        row = result.data.Details02[0];
      }
      // Try Details array
      else if (result.data?.Details && Array.isArray(result.data.Details) && result.data.Details.length > 0) {
        row = result.data.Details[0];
      }
      // Try direct array
      else if (Array.isArray(result.data) && result.data.length > 0) {
        row = result.data[0];
      }
      // Try direct object
      else if (typeof result.data === "object" && result.data !== null && result.data.DocumentID) {
        row = result.data;
      }

      if (!row) {
        console.warn("[AccountDocuments] No row data found in response:", result);
        showMessage("Record not found.", "warning");
        clearForm();
        setEditMode("NONE");
        return;
      }

      console.log("[AccountDocuments] Binding data to form:", row);
      bindFormData(row);
      snapshotValues();
      setEditMode("NONE");
      showMessage("Record loaded successfully.", "success");
    } catch (err) {
      console.error("[AccountDocuments] View/Navigate error:", err);
      showMessage(err?.message || "Failed to load document.", "error");
      clearForm();
      setEditMode("NONE");
    }
  };

  const handleSave = async () => {
    if (!isFormValid()) {
      return;
    }

    const svc = window.accountservice || window.parent?.accountservice;

    if (!svc?.addEditAccountDocuments) {
      showMessage("accountservice not available.", "error");
      console.error("[AccountDocuments] accountservice.addEditAccountDocuments not found");
      return;
    }

    try {
      const formData = getFormData();
      
      // Check if supervision is required
      if (state.isSupervised) {
        // Prompt for remarks if supervised
        const remarks = prompt("Please enter remarks for supervision:", "");
        if (remarks === null) {
          showMessage("Operation cancelled.", "info");
          return;
        }
        formData.Remarks = remarks;
      }

      actionButtons.save && (actionButtons.save.disabled = true);

      console.log("[AccountDocuments] Saving with mode:", state.editMode, "Data:", formData);
      
      const result = await svc.addEditAccountDocuments({
        ...formData,
        Mode: state.editMode
      });

      console.log("[AccountDocuments] Save response:", result);

      if (!result?.success) {
        showMessage(result?.message || "Failed to save document.", "error");
        actionButtons.save && (actionButtons.save.disabled = false);
        return;
      }

      // Success - show appropriate message
      const successMsg = state.editMode === "DELETE" 
        ? "Document deleted successfully." 
        : `Document ${state.editMode === "ADD" ? "added" : "updated"} successfully.`;
      
      showMessage(successMsg, "success");
      
      // Reset form
      setEditMode("NONE");
      snapshotValues();
      
      // Clear if deleted
      if (state.editMode === "DELETE") {
        clearForm();
      }
      
    } catch (err) {
      console.error("[AccountDocuments] Save error:", err);
      showMessage(err?.message || "Failed to save document.", "error");
      actionButtons.save && (actionButtons.save.disabled = false);
    }
  };

  snapshotValues();
  setEditMode("NONE");

  // Log initialization
  console.log("[AccountDocuments] Initialized with state:", state);
  console.log("[AccountDocuments] accountservice available:", !!window.accountservice);
  if (window.accountservice) {
    console.log("[AccountDocuments] Service methods:", {
      getAccountDocuments: !!window.accountservice.getAccountDocuments,
      addEditAccountDocuments: !!window.accountservice.addEditAccountDocuments
    });
  }

  // View button - load/view record
  actionButtons.view?.addEventListener("click", () => void handleViewOrNavigate(0));

  // Add button - create new record
  actionButtons.add?.addEventListener("click", () => {
    if (!isFormValid()) return;
    snapshotValues();
    clearForm();
    setEditMode("ADD");
    document.getElementById("documentType")?.focus();
  });

  // Edit button - edit existing record
  actionButtons.edit?.addEventListener("click", () => {
    if (!state.documentData) {
      showMessage("Load a record before editing.", "warning");
      return;
    }
    snapshotValues();
    setEditMode("EDIT");
    document.getElementById("documentType")?.focus();
  });

  // Delete button - delete record
  actionButtons.delete?.addEventListener("click", () => {
    if (!state.documentData) {
      showMessage("Load a record before deleting.", "warning");
      return;
    }
    
    if (confirm("Are you sure you want to delete this document?")) {
      snapshotValues();
      setEditMode("DELETE");
      handleSave();
    }
  });

  // Save button - save changes
  actionButtons.save?.addEventListener("click", () => void handleSave());

  // Cancel button - cancel editing
  actionButtons.cancel?.addEventListener("click", () => {
    if (confirm("Discard changes?")) {
      restoreValues();
      setEditMode("NONE");
      state.editMode = "NONE";
    }
  });

  // Show Image button
  actionButtons.showImage?.addEventListener("click", () => {
    if (!state.imageID || state.imageID === 0) {
      showMessage("No image available for this document.", "warning");
      return;
    }
    
    // TODO: Open image dialog
    showMessage("Show Image functionality - to be implemented with image viewer", "info");
  });

  // Browse button - file browser
  actionButtons.browse?.addEventListener("click", () => {
    // TODO: Open file browser dialog
    showMessage("Browse functionality - to be implemented with file picker", "info");
  });

  // Navigation buttons
  navButtons.prev?.addEventListener("click", () => void handleViewOrNavigate(-1));
  navButtons.next?.addEventListener("click", () => void handleViewOrNavigate(1));

  // ============================================================================
  // DOCUMENT SEARCH MODAL
  // ============================================================================

  function openDocumentSearchPanel() {
    const modalElement = document.getElementById('documentLookupModal');
    if (!modalElement) return;
    
    const ModalCtor = window.bootstrap?.Modal;
    if (!ModalCtor) {
      console.error('[AccountDocuments] Bootstrap Modal not available');
      return;
    }
    
    const modalInstance = ModalCtor.getOrCreateInstance(modalElement);
    modalInstance.show();
    
    const idInput = document.getElementById('documentSearchId');
    if (idInput) {
      setTimeout(() => idInput.focus(), 300);
    }
    resetDocumentSearchPanel();
  }

  function closeDocumentSearchPanel() {
    const modalElement = document.getElementById('documentLookupModal');
    if (!modalElement) return;
    
    const ModalCtor = window.bootstrap?.Modal;
    if (ModalCtor) {
      const modalInstance = ModalCtor.getInstance(modalElement);
      if (modalInstance) modalInstance.hide();
    }
  }

  function resetDocumentSearchPanel() {
    const form = document.getElementById('documentLookupForm');
    const results = document.getElementById('documentSearchResults');
    const empty = document.getElementById('documentSearchEmpty');
    const loading = document.getElementById('documentSearchLoading');
    if (form) form.reset();
    if (results) results.innerHTML = '';
    if (empty) {
      empty.style.display = 'block';
      empty.textContent = 'Enter a document ID and click Search to query documents.';
    }
    if (loading) loading.classList.add('d-none');
  }

  async function performDocumentSearch(event) {
    if (event) event.preventDefault();
    const idValue = (document.getElementById('documentSearchId')?.value || '').trim();
    const idMode = document.getElementById('documentSearchModeId')?.value || 'Like';
    const results = document.getElementById('documentSearchResults');
    const empty = document.getElementById('documentSearchEmpty');
    const loading = document.getElementById('documentSearchLoading');

    if (results) results.innerHTML = '';
    if (empty) empty.style.display = 'none';
    if (loading) loading.classList.remove('d-none');

    if (!idValue) {
      if (loading) loading.classList.add('d-none');
      if (empty) {
        empty.textContent = 'Enter a document ID and click Search.';
        empty.style.display = 'block';
      }
      return;
    }

    const buildClause = (col, mode, val) => {
      if (!val) return null;
      const safe = val.replace(/'/g, "''");
      return mode === 'Exact' ? `${col} = '${safe}'` : `${col} like '%${safe}%'`;
    };
    const idClause = buildClause('DocumentID', idMode, idValue);

    const payload = {
      TableID: 'DocumentID',
      WhereStmt: idClause || '',
      AdvFilterString: '',
      PrevOrNext: '1',
      RefID: '',
      OperatorID: 'web_portal',
      ModuleID: 1000
    };

    try {
      const service = window.DocumentService;
      if (!service || typeof service.searchDocuments !== 'function') {
        throw new Error('DocumentService not available');
      }

      const response = await service.searchDocuments(payload);
      let rows = response?.Details?.SearchResults || response?.Details || response?.SearchResults || [];
      if (!Array.isArray(rows)) rows = rows ? [rows] : [];
      if (!rows.length) {
        if (empty) {
          empty.textContent = 'No documents matched the search criteria.';
          empty.style.display = 'block';
        }
        return;
      }
      if (results) {
        results.innerHTML = rows.map((r, idx) => {
          const docId = r.DocumentID || r.DocID || r.docId || '';
          const docType = r.DocumentType || r.DocType || 'Original';
          return `<tr data-result-index="${idx}" style="cursor: pointer;">
              <td>${docId}</td>
              <td>${docType}</td>
              <td class="text-end">
                <button type="button" class="btn btn-sm btn-primary" data-result-index="${idx}">Select</button>
              </td>
            </tr>`;
        }).join('');
        results.querySelectorAll('button[data-result-index]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-result-index'));
            const row = rows[idx];
            const docId = row?.DocumentID || row?.DocID || row?.docId || '';
            const docIdInput = document.getElementById('documentId');
            if (docIdInput) docIdInput.value = docId;
            closeDocumentSearchPanel();
          });
        });
        results.querySelectorAll('tr[data-result-index]').forEach(tr => {
          tr.addEventListener('dblclick', () => {
            const idx = Number(tr.getAttribute('data-result-index'));
            const row = rows[idx];
            const docId = row?.DocumentID || row?.DocID || row?.docId || '';
            const docIdInput = document.getElementById('documentId');
            if (docIdInput) docIdInput.value = docId;
            closeDocumentSearchPanel();
          });
        });
      }
    } catch (err) {
      console.error('[AccountDocuments] Document search failed:', err);
      if (empty) {
        empty.textContent = err?.message || 'Search failed';
        empty.style.display = 'block';
      }
    } finally {
      if (loading) loading.classList.add('d-none');
    }
  }

  function wireDocumentSearchPanel() {
    const form = document.getElementById('documentLookupForm');
    const submitBtn = document.getElementById('documentSearchSubmit');
    const resetBtn = document.getElementById('documentSearchReset');
    const refreshBtn = document.getElementById('documentSearchRefresh');
    
    if (form) form.addEventListener('submit', performDocumentSearch);
    if (submitBtn) submitBtn.addEventListener('click', performDocumentSearch);
    if (resetBtn) resetBtn.addEventListener('click', (e) => { e.preventDefault(); resetDocumentSearchPanel(); });
    if (refreshBtn) refreshBtn.addEventListener('click', (e) => { e.preventDefault(); resetDocumentSearchPanel(); });
    
    document.addEventListener('keydown', (e) => {
      const modalElement = document.getElementById('documentLookupModal');
      if (!modalElement) return;
      const ModalCtor = window.bootstrap?.Modal;
      if (!ModalCtor) return;
      const instance = ModalCtor.getInstance(modalElement);
      if (!instance) return;
      if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) {
        const activeEl = document.activeElement;
        if (activeEl && activeEl.id === 'documentSearchId') {
          e.preventDefault();
          performDocumentSearch(e);
        }
      }
    });
  }

  // Lookup buttons
  const lookupButtons = [
    ...document.querySelectorAll(".acd-btn-lookup"),
    ...document.querySelectorAll('[data-kairo-document-control] .btn-lookup'),
    ...document.querySelectorAll('[data-kairo-document-control] [data-lookup]')
  ];
  [...new Set(lookupButtons)].forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openDocumentSearchPanel();
    });
  });

  wireDocumentSearchPanel();

  // Real-time validation clearing - when user types in a validated field, clear its error
  const validatedFieldIds = ['documentId', 'documentType'];
  validatedFieldIds.forEach((fieldId) => {
    const el = document.getElementById(fieldId);
    if (!el) return;
    
    const handleClear = () => clearFieldError(el);
    el.addEventListener('input', handleClear);
    el.addEventListener('change', handleClear);
  });

  // Title bar buttons (refresh, maximize, close)
  document.querySelectorAll(".de-title-btn[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-action");
      const deWindow = document.querySelector('.de-window');
      
      switch(action) {
        case "refresh":
          // Clear all validation errors before refresh
          clearAllFieldErrors();
          window.location.reload();
          break;
        case "maximize":
          const isMaximized = deWindow?.classList.toggle("de-window--maximized");
          // Toggle icon between square and restore
          const maxIcon = btn.querySelector('i');
          if (maxIcon) {
            maxIcon.className = isMaximized ? 'bi bi-fullscreen-exit' : 'bi bi-square';
          }
          btn.title = isMaximized ? 'Restore' : 'Maximize';
          btn.setAttribute('aria-label', isMaximized ? 'Restore window' : 'Maximize window');
          break;
        case "close":
          window.parent?.postMessage({ type: "accountMaintenanceChildClose" }, "*");
          break;
      }
    });
  });
})();
