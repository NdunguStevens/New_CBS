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

  const editableSelector = ".acd-input:not([readonly]):not([disabled]), .acd-select";
  const getEditableControls = () => Array.from(form.querySelectorAll(editableSelector));

  const snapshot = new Map();
  let isAddMode = false;
  let hasLoadedData = false;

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

  const setEditMode = (isEditing) => {
    getEditableControls().forEach((el) => {
      // Keep DocumentID fields always active for navigation/search
      if (el.id === "documentId" || el.id === "documentId2") {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditing;
    });

    actionButtons.view && (actionButtons.view.disabled = isEditing);
    actionButtons.add && (actionButtons.add.disabled = isEditing);
    actionButtons.edit && (actionButtons.edit.disabled = isEditing);
    actionButtons.delete && (actionButtons.delete.disabled = isEditing);
    actionButtons.save && (actionButtons.save.disabled = !isEditing);
    actionButtons.cancel && (actionButtons.cancel.disabled = !isEditing);

    actionButtons.showImage && (actionButtons.showImage.disabled = isEditing);

    navButtons.prev && (navButtons.prev.disabled = isEditing);
    navButtons.next && (navButtons.next.disabled = isEditing);
  };

  const clearForm = () => {
    getEditableControls().forEach((el) => (el.value = el.tagName === "SELECT" ? "" : ""));
    const auditFields = ["createdBy", "createdOn", "modifiedBy", "modifiedOn", "supervisedBy", "supervisedOn"];
    auditFields.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    hasLoadedData = false;
  };

  const bindFormData = (data) => {
    if (!data || typeof data !== "object") return;
    
    const getValue = (keys) => {
      for (const k of keys) {
        if (data[k] !== undefined && data[k] !== null) return String(data[k]);
      }
      return "";
    };

    document.getElementById("documentId") && (document.getElementById("documentId").value = getValue(["DocumentID", "DocumentId"]));
    document.getElementById("documentId2") && (document.getElementById("documentId2").value = getValue(["DocumentID2", "DocumentId2"]));
    document.getElementById("documentType") && (document.getElementById("documentType").value = getValue(["DocumentType", "Type"]));
    document.getElementById("documentClass") && (document.getElementById("documentClass").value = getValue(["DocumentClass", "Class"]));
    document.getElementById("receivedBy") && (document.getElementById("receivedBy").value = getValue(["ReceivedBy"]));
    document.getElementById("receivedDate") && (document.getElementById("receivedDate").value = getValue(["ReceivedDate"]));
    document.getElementById("location") && (document.getElementById("location").value = getValue(["Location"]));
    document.getElementById("documentImage") && (document.getElementById("documentImage").value = getValue(["DocumentImage", "ImagePath"]));
    document.getElementById("remarks") && (document.getElementById("remarks").value = getValue(["Remarks"]));

    document.getElementById("createdBy") && (document.getElementById("createdBy").value = getValue(["CreatedBy"]));
    document.getElementById("createdOn") && (document.getElementById("createdOn").value = getValue(["CreatedOn"]));
    document.getElementById("modifiedBy") && (document.getElementById("modifiedBy").value = getValue(["ModifiedBy"]));
    document.getElementById("modifiedOn") && (document.getElementById("modifiedOn").value = getValue(["ModifiedOn"]));
    document.getElementById("supervisedBy") && (document.getElementById("supervisedBy").value = getValue(["SupervisedBy"]));
    document.getElementById("supervisedOn") && (document.getElementById("supervisedOn").value = getValue(["SupervisedOn"]));

    hasLoadedData = true;
  };

  const getFormData = () => {
    const get = (id) => {
      const el = document.getElementById(id);
      return el ? el.value : "";
    };

    return {
      DocumentID: get("documentId"),
      DocumentID2: get("documentId2"),
      DocumentType: get("documentType"),
      DocumentClass: get("documentClass"),
      ReceivedBy: get("receivedBy"),
      ReceivedDate: get("receivedDate"),
      Location: get("location"),
      DocumentImage: get("documentImage"),
      Remarks: get("remarks")
    };
  };

  const showToast = (msg, type = "info") => {
    console.log(`[AccountDocuments] ${type.toUpperCase()}: ${msg}`);
    // TODO: Integrate with UI toast/notification if available.
  };

  const handleViewOrNavigate = async (direction = 0) => {
    if (!window.AccountService?.getAccountDocuments) {
      showToast("AccountService not available.", "error");
      return;
    }

    const documentId = document.getElementById("documentId")?.value?.trim() || "";
    if (!documentId && direction === 0) {
      showToast("Enter Document ID to view.", "warning");
      return;
    }

    const requestData = {
      DocumentID: documentId,
      Direction: direction
    };

    try {
      const result = await window.AccountService.getAccountDocuments(requestData);
      if (!result?.success) {
        showToast(result?.message || "Record not found.", "warning");
        clearForm();
        setEditMode(false);
        return;
      }

      const row = Array.isArray(result.data) && result.data.length > 0 ? result.data[0] :
                  (result.Details && Array.isArray(result.Details) && result.Details.length > 0) ? result.Details[0] :
                  (typeof result.data === "object") ? result.data : null;

      if (!row) {
        showToast("No data returned.", "warning");
        clearForm();
        setEditMode(false);
        return;
      }

      bindFormData(row);
      snapshotValues();
      setEditMode(false);
      isAddMode = false;
      showToast("Loaded successfully.", "success");
    } catch (err) {
      console.error("[AccountDocuments] View/Navigate error:", err);
      showToast(err?.message || "Failed to load document.", "error");
      clearForm();
      setEditMode(false);
    }
  };

  const handleSave = async () => {
    if (!window.AccountService?.addEditAccountDocuments) {
      showToast("AccountService not available.", "error");
      return;
    }

    const formData = getFormData();
    if (!formData.DocumentID) {
      showToast("Document ID is required.", "warning");
      return;
    }

    const requestData = {
      ...formData,
      Mode: isAddMode ? "Add" : "Edit"
    };

    try {
      const result = await window.AccountService.addEditAccountDocuments(requestData);
      if (!result?.success) {
        showToast(result?.message || "Failed to save document.", "error");
        return;
      }

      showToast("Saved successfully.", "success");
      snapshotValues();
      setEditMode(false);
      isAddMode = false;
    } catch (err) {
      console.error("[AccountDocuments] Save error:", err);
      showToast(err?.message || "Failed to save document.", "error");
    }
  };

  snapshotValues();
  setEditMode(false);

  actionButtons.view?.addEventListener("click", () => void handleViewOrNavigate(0));

  actionButtons.add?.addEventListener("click", () => {
    snapshotValues();
    clearForm();
    setEditMode(true);
    isAddMode = true;
    document.getElementById("documentId")?.focus();
  });

  actionButtons.edit?.addEventListener("click", () => {
    if (!hasLoadedData) {
      showToast("Load a record before editing.", "warning");
      return;
    }
    snapshotValues();
    setEditMode(true);
    isAddMode = false;
    document.getElementById("documentType")?.focus();
  });

  actionButtons.cancel?.addEventListener("click", () => {
    restoreValues();
    setEditMode(false);
    isAddMode = false;
  });

  actionButtons.save?.addEventListener("click", () => void handleSave());

  actionButtons.delete?.addEventListener("click", () => {
    showToast("Delete not yet implemented.", "info");
  });

  actionButtons.showImage?.addEventListener("click", () => {
    showToast("Show Image not yet implemented.", "info");
  });

  actionButtons.browse?.addEventListener("click", () => {
    showToast("Browse not yet implemented.", "info");
  });

  navButtons.prev?.addEventListener("click", () => void handleViewOrNavigate(-1));
  navButtons.next?.addEventListener("click", () => void handleViewOrNavigate(1));

  document.querySelectorAll(".acd-btn-lookup").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-lookup") || "";
      document.getElementById(targetId)?.focus();
    });
  });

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

  actionButtons.back?.addEventListener("click", () => {
    window.parent?.postMessage({ type: "accountMaintenanceChildClose" }, "*");
  });
})();
