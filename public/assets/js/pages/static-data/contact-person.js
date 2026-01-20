(function (global) {
  if (global.__ContactPersonLoaded) {
    console.warn("contact-person.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__ContactPersonLoaded = true;

  const MODE = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update"
  };

  const ALWAYS_ENABLED_SELECTOR = "[data-always-enabled]";

  const setDisabled = (node, disabled) => {
    if (!node) return;
    node.disabled = disabled;
  };

  const getFormFields = (form) => {
    if (!form) return [];
    return Array.from(form.querySelectorAll("input, select, textarea"));
  };

  const showToast = (toast, message, variant = "success") => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-info");
    toast.classList.add(`alert-${variant}`);
    window.setTimeout(() => toast.classList.add("d-none"), 2300);
  };

  const applyModeToForm = (form, mode) => {
    const fields = getFormFields(form);
    const alwaysEnabled = new Set(Array.from(form.querySelectorAll(ALWAYS_ENABLED_SELECTOR)));

    const readOnly = mode === MODE.VIEW;

    fields.forEach((field) => {
      if (alwaysEnabled.has(field)) {
        field.disabled = false;
        return;
      }
      field.disabled = readOnly;
    });

    const modePill = document.querySelector("[data-page-function-pill]");
    if (modePill) modePill.textContent = `Mode · ${mode}`;

    const saveButton = document.querySelector("[data-contact-action='save']");
    const cancelButton = document.querySelector("[data-contact-action='cancel']");
    const deleteButton = document.querySelector("[data-contact-action='delete']");

    setDisabled(saveButton, readOnly);
    setDisabled(cancelButton, readOnly);
    setDisabled(deleteButton, !readOnly);

    document.body.dataset.contactMode = mode;
  };

  const wireModeButtons = (form) => {
    document.querySelectorAll("[data-shell-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        const mode = button.dataset.shellMode || MODE.VIEW;
        applyModeToForm(form, mode);
      });
    });
  };

  const wireActionButtons = (form) => {
    const toast = document.querySelector("#formToast");

    const saveButton = document.querySelector("[data-contact-action='save']");
    const cancelButton = document.querySelector("[data-contact-action='cancel']");
    const deleteButton = document.querySelector("[data-contact-action='delete']");

    saveButton?.addEventListener("click", () => {
      const mode = document.body.dataset.contactMode || MODE.VIEW;
      if (mode === MODE.VIEW) return;
      showToast(toast, "Saved (demo).", "success");
      applyModeToForm(form, MODE.VIEW);
    });

    cancelButton?.addEventListener("click", () => {
      const mode = document.body.dataset.contactMode || MODE.VIEW;
      if (mode === MODE.VIEW) return;
      form.reset();
      showToast(toast, "Changes cancelled (demo).", "info");
      applyModeToForm(form, MODE.VIEW);
    });

    deleteButton?.addEventListener("click", () => {
      // Demo behavior: clear fields and return to view.
      form.reset();
      showToast(toast, "Deleted (demo).", "danger");
      applyModeToForm(form, MODE.VIEW);
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#contact-person-form");
    if (!form) return;

    wireModeButtons(form);
    wireActionButtons(form);

    applyModeToForm(form, MODE.VIEW);
  });
})(window);
