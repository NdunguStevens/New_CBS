(function (global) {
  if (global.__ProductBranchDetailsLoaded) {
    console.warn("product-branch-details.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__ProductBranchDetailsLoaded = true;

  const MODES = {
    VIEW: "view",
    ADD: "add",
    EDIT: "edit"
  };

  const setFeedback = (message, variant = "info") => {
    const node = document.getElementById("pbdFeedback");
    if (!node) return;
    if (!message) {
      node.className = "alert d-none mb-2";
      node.textContent = "";
      return;
    }
    node.className = `alert alert-${variant} mb-2`;
    node.textContent = message;
  };

  const setModeLabel = (mode) => {
    const label = document.querySelector("[data-pbd-mode-label]");
    if (!label) return;
    const text = mode === MODES.ADD ? "Add" : mode === MODES.EDIT ? "Edit" : "View";
    label.textContent = text;
  };

  const toggleFormEnabled = (form, enabled) => {
    if (!form) return;
    const fields = Array.from(form.querySelectorAll("input, select, textarea"));
    fields.forEach((field) => {
      if (field.readOnly) return;
      if (field.closest("[data-always-enabled]")) return;
      field.disabled = !enabled;
    });
  };

  const setActionState = ({ canEdit, canDelete, canSave, canCancel }) => {
    const editBtn = document.querySelector("[data-pbd-action='edit']");
    const deleteBtn = document.querySelector("[data-pbd-action='delete']");
    const saveBtn = document.querySelector("[data-pbd-action='save']");
    const cancelBtn = document.querySelector("[data-pbd-action='cancel']");

    if (editBtn) editBtn.disabled = !canEdit;
    if (deleteBtn) deleteBtn.disabled = !canDelete;
    if (saveBtn) saveBtn.disabled = !canSave;
    if (cancelBtn) cancelBtn.disabled = !canCancel;
  };

  const init = () => {
    const form = document.getElementById("product-branch-details-form");
    if (!form) return;

    const applyMode = (mode) => {
      form.dataset.pbdMode = mode;
      setModeLabel(mode);
      setFeedback(null);

      if (mode === MODES.VIEW) {
        toggleFormEnabled(form, false);
        setActionState({ canEdit: true, canDelete: true, canSave: false, canCancel: false });
        return;
      }

      toggleFormEnabled(form, true);
      setActionState({ canEdit: false, canDelete: false, canSave: true, canCancel: true });
    };

    const viewBtn = document.querySelector("[data-pbd-action='view']");
    const addBtn = document.querySelector("[data-pbd-action='add']");
    const editBtn = document.querySelector("[data-pbd-action='edit']");
    const deleteBtn = document.querySelector("[data-pbd-action='delete']");
    const saveBtn = document.querySelector("[data-pbd-action='save']");
    const cancelBtn = document.querySelector("[data-pbd-action='cancel']");
    const viewAllBtn = document.querySelector("[data-pbd-action='viewAll']");
    const backBtn = document.querySelector("[data-pbd-action='back']");

    viewBtn?.addEventListener("click", () => applyMode(MODES.VIEW));
    addBtn?.addEventListener("click", () => applyMode(MODES.ADD));
    editBtn?.addEventListener("click", () => applyMode(MODES.EDIT));

    deleteBtn?.addEventListener("click", () => {
      setFeedback("Delete is not wired yet (UI only).", "warning");
    });

    saveBtn?.addEventListener("click", () => {
      setFeedback("Saved (UI stub). Hook this to your API when ready.", "success");
      applyMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setFeedback("Cancelled (UI stub).", "info");
      applyMode(MODES.VIEW);
    });

    viewAllBtn?.addEventListener("click", () => {
      setFeedback("View All is not wired yet (UI only).", "warning");
    });

    backBtn?.addEventListener("click", () => {
      setFeedback("Back is not wired yet (UI only).", "warning");
    });

    document.querySelectorAll("[data-pbd-search]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setFeedback("Search is not wired yet (UI only).", "warning");
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
    });

    applyMode(MODES.VIEW);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
