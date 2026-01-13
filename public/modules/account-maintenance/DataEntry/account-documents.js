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

  snapshotValues();
  setEditMode(false);

  actionButtons.view?.addEventListener("click", () => {
    restoreValues();
    setEditMode(false);
  });

  actionButtons.add?.addEventListener("click", () => {
    snapshotValues();
    getEditableControls().forEach((el) => (el.value = el.tagName === "SELECT" ? "" : ""));
    setEditMode(true);
    document.getElementById("documentId")?.focus();
  });

  actionButtons.edit?.addEventListener("click", () => {
    snapshotValues();
    setEditMode(true);
    document.getElementById("documentType")?.focus();
  });

  actionButtons.cancel?.addEventListener("click", () => {
    restoreValues();
    setEditMode(false);
  });

  actionButtons.save?.addEventListener("click", () => {
    snapshotValues();
    setEditMode(false);
  });

  actionButtons.delete?.addEventListener("click", () => {
    snapshotValues();
    getEditableControls().forEach((el) => (el.value = el.tagName === "SELECT" ? "" : ""));
    setEditMode(false);
  });

  actionButtons.showImage?.addEventListener("click", () => {
    // Placeholder.
  });

  actionButtons.browse?.addEventListener("click", () => {
    // Placeholder.
  });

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
    // Close the host child window (Account Maintenance).
    window.parent?.postMessage({ type: "accountMaintenanceChildClose" }, "*");
  });
})();
