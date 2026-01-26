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

  const clearForm = () => {
    getEditableControls().forEach((el) => (el.value = el.tagName === "SELECT" ? "" : ""));
    const auditFields = ["createdBy", "createdOn", "modifiedBy", "modifiedOn", "supervisedBy", "supervisedOn"];
    auditFields.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    state.documentData = null;
    state.documentClassData = [];
    state.imageID = 0;
  };

  const showMessage = (message, type = "info") => {
    console.log(`[AccountDocuments] ${type.toUpperCase()}: ${message}`);
    // TODO: Implement toast/alert notification if available
    if (type === "error" || type === "warning") {
      alert(message);
    }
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

    document.getElementById("createdBy") && (document.getElementById("createdBy").value = getValue(["CreatedBy"]));
    document.getElementById("createdOn") && (document.getElementById("createdOn").value = getValue(["CreatedOn"]));
    document.getElementById("modifiedBy") && (document.getElementById("modifiedBy").value = getValue(["ModifiedBy"]));
    document.getElementById("modifiedOn") && (document.getElementById("modifiedOn").value = getValue(["ModifiedOn"]));
    document.getElementById("supervisedBy") && (document.getElementById("supervisedBy").value = getValue(["SupervisedBy"]));
    document.getElementById("supervisedOn") && (document.getElementById("supervisedOn").value = getValue(["SupervisedOn"]));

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
    const documentId = document.getElementById("documentId")?.value?.trim();
    const documentType = document.getElementById("documentType")?.value?.trim();
    
    if (!documentId) {
      showMessage("Document ID is required.", "warning");
      return false;
    }
    
    if (!documentType) {
      showMessage("Document Type is required.", "warning");
      return false;
    }
    
    return true;
  };

  const showToast = (msg, type = "info") => {
    console.log(`[AccountDocuments] ${type.toUpperCase()}: ${msg}`);
    // TODO: Integrate with UI toast/notification if available.
  };

  const handleViewOrNavigate = async (direction = 0) => {
    if (!window.AccountService?.getAccountDocuments) {
      showMessage("AccountService not available.", "error");
      console.error("[AccountDocuments] AccountService.getAccountDocuments not found");
      return;
    }

    const documentId = document.getElementById("documentId")?.value?.trim() || "";
    if (!documentId) {
      showMessage("Enter Document ID to view.", "warning");
      document.getElementById("documentId")?.focus();
      return;
    }

    state.direction = direction;
    
    try {
      console.log("[AccountDocuments] Calling getAccountDocuments with:", { DocumentID: documentId, Direction: direction });
      
      const result = await window.AccountService.getAccountDocuments({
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

    if (!window.AccountService?.addEditAccountDocuments) {
      showMessage("AccountService not available.", "error");
      console.error("[AccountDocuments] AccountService.addEditAccountDocuments not found");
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
      
      const result = await window.AccountService.addEditAccountDocuments({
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
  console.log("[AccountDocuments] AccountService available:", !!window.AccountService);
  if (window.AccountService) {
    console.log("[AccountDocuments] Service methods:", {
      getAccountDocuments: !!window.AccountService.getAccountDocuments,
      addEditAccountDocuments: !!window.AccountService.addEditAccountDocuments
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
            const docInput = document.getElementById('documentId2');
            if (docInput) docInput.value = docId;
            closeDocumentSearchPanel();
          });
        });
        results.querySelectorAll('tr[data-result-index]').forEach(tr => {
          tr.addEventListener('dblclick', () => {
            const idx = Number(tr.getAttribute('data-result-index'));
            const row = rows[idx];
            const docId = row?.DocumentID || row?.DocID || row?.docId || '';
            const docInput = document.getElementById('documentId2');
            if (docInput) docInput.value = docId;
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
  document.querySelectorAll(".acd-btn-lookup").forEach((btn) => {
    btn.addEventListener("click", () => {
      openDocumentSearchPanel();
    });
  });

  wireDocumentSearchPanel();

  // Title bar buttons (refresh, minimize, close)
  document.querySelectorAll(".acd-title-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-action");
      if (action === "refresh") window.location.reload();
      if (action === "minimize") {
        windowEl?.classList.toggle("acd-window--minimized");
      }
      if (action === "close") {
        window.parent?.postMessage({ type: "accountMaintenanceChildClose" }, "*");
      }
    });
  });
})();
