(() => {
  const SUPPORTED_PAGE = "lc-more-info";

  function toast(message, variant = "info") {
    const el = document.getElementById("lcMoreInfoToast");
    if (!el) return;

    el.classList.remove("alert-info", "alert-success", "alert-danger", "alert-warning", "is-visible");
    el.classList.add(`alert-${variant}`, "is-visible");
    el.textContent = message;

    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(() => el.classList.remove("is-visible"), 3500);
  }

  function postToParent(type, payload = {}) {
    try {
      window.parent?.postMessage({ type, ...payload }, "*");
    } catch {
      // ignore
    }
  }

  function setEditable(enabled) {
    document.querySelectorAll('[data-editable="true"]').forEach((node) => {
      if (node instanceof HTMLInputElement || node instanceof HTMLSelectElement || node instanceof HTMLTextAreaElement) {
        node.disabled = !enabled;
      }
    });

    // Keep identifiers editable for locate flows.
    const applicationId = document.getElementById("ApplicationID");
    if (applicationId) applicationId.disabled = false;
    const branchId = document.getElementById("BranchID");
    if (branchId) branchId.disabled = false;
  }

  function hasRecord() {
    return document.documentElement.dataset.lcMoreInfoHasRecord === "true";
  }

  function setHasRecord(value) {
    document.documentElement.dataset.lcMoreInfoHasRecord = value ? "true" : "false";
  }

  function setButtons(mode) {
    const buttons = {
      add: document.querySelector('[data-action="add"]'),
      edit: document.querySelector('[data-action="edit"]'),
      del: document.querySelector('[data-action="delete"]'),
      save: document.querySelector('[data-action="save"]'),
      cancel: document.querySelector('[data-action="cancel"]')
    };

    const isEditLike = mode === "add" || mode === "edit";

    if (buttons.add) buttons.add.disabled = isEditLike;
    if (buttons.save) buttons.save.disabled = !isEditLike;
    if (buttons.cancel) buttons.cancel.disabled = !isEditLike;

    const canEdit = mode === "view" && hasRecord();
    if (buttons.edit) buttons.edit.disabled = !canEdit;
    if (buttons.del) buttons.del.disabled = !canEdit;
  }

  function setMode(mode) {
    document.documentElement.dataset.lcMoreInfoMode = mode;
    setEditable(mode === "add" || mode === "edit");
    setButtons(mode);
  }

  function wireLookups() {
    document.querySelectorAll("[data-lookup]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toast("Lookup is not wired yet.", "warning");
      });
    });
  }

  function wireActions() {
    const form = document.getElementById("lcMoreInfoForm");

    const addBtn = document.querySelector('[data-action="add"]');
    const editBtn = document.querySelector('[data-action="edit"]');
    const deleteBtn = document.querySelector('[data-action="delete"]');
    const saveBtn = document.querySelector('[data-action="save"]');
    const cancelBtn = document.querySelector('[data-action="cancel"]');
    const backBtn = document.querySelector('[data-action="back"]');

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        form?.classList.remove("was-validated");
        toast("Add mode.", "info");
        setMode("add");
      });
    }

    if (editBtn) {
      editBtn.addEventListener("click", () => {
        toast("Edit mode.", "info");
        setMode("edit");
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener("click", () => {
        toast("Delete is not enabled in this prototype.", "warning");
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        if (!form) return;

        form.classList.add("was-validated");
        if (!form.checkValidity()) {
          toast("Please fill the required fields.", "danger");
          return;
        }

        setHasRecord(true);
        toast("Saved (prototype).", "success");
        setMode("view");
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        form?.classList.remove("was-validated");
        toast("Cancelled.", "info");
        setMode("view");
      });
    }

    const close = () => postToParent("tradefinance:close-popout", { popout: "lc-more-info" });

    if (backBtn) backBtn.addEventListener("click", close);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body?.dataset?.page;
    if (page !== SUPPORTED_PAGE) return;

    setHasRecord(false);
    wireLookups();
    wireActions();
    setMode("view");
  });
})();
