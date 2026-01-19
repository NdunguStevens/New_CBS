(() => {
  const SUPPORTED_PAGE = "lcpo-account-application";

  function openPopout(popout) {
    const mapping = {
      "lc-banks": "lcBanksPopout",
      "lc-more-info": "lcMoreInfoPopout"
    };

    const modalId = mapping[popout];
    if (!modalId) return;

    const modalEl = document.getElementById(modalId);
    if (!modalEl) {
      toast("Popout window is missing on the page.", "danger");
      return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl, {
      backdrop: "static",
      keyboard: true,
      focus: true
    });

    modal.show();
  }

  function closePopout(popout) {
    const mapping = {
      "lc-banks": "lcBanksPopout",
      "lc-more-info": "lcMoreInfoPopout"
    };

    const modalId = mapping[popout];
    if (!modalId) return;
    const modalEl = document.getElementById(modalId);
    if (!modalEl) return;

    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  function getToastEl() {
    return document.getElementById("lcpoToast");
  }

  function toast(message, variant = "info") {
    const el = getToastEl();
    if (!el) return;

    el.classList.remove("d-none", "alert-info", "alert-success", "alert-danger", "alert-warning");
    el.classList.add(`alert-${variant}`);
    el.textContent = message;

    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(() => {
      el.classList.add("d-none");
    }, 3500);
  }

  function setEditable(enabled) {
    const editable = document.querySelectorAll('[data-editable="true"]');
    editable.forEach((node) => {
      if (node.tagName === "SELECT" || node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
        node.disabled = !enabled;
      }
    });

    // Always keep application ID editable for search/locate flows.
    const applicationId = document.getElementById("applicationId");
    if (applicationId) applicationId.disabled = false;
  }

  function setButtons(mode) {
    const buttons = {
      view: document.querySelector('[data-lcpo-action="view"]'),
      add: document.querySelector('[data-lcpo-action="add"]'),
      edit: document.querySelector('[data-lcpo-action="edit"]'),
      del: document.querySelector('[data-lcpo-action="delete"]'),
      save: document.querySelector('[data-lcpo-action="save"]'),
      cancel: document.querySelector('[data-lcpo-action="cancel"]')
    };

    const isEditLike = mode === "add" || mode === "edit";

    if (buttons.view) buttons.view.disabled = mode === "view";
    if (buttons.add) buttons.add.disabled = isEditLike;

    // Edit/Delete only make sense once an Application ID exists.
    const applicationId = (document.getElementById("applicationId")?.value || "").trim();
    const canEditDelete = mode === "view" && applicationId.length > 0;

    if (buttons.edit) buttons.edit.disabled = !canEditDelete;
    if (buttons.del) buttons.del.disabled = !canEditDelete;

    if (buttons.save) buttons.save.disabled = !isEditLike;
    if (buttons.cancel) buttons.cancel.disabled = !isEditLike;
  }

  function setMode(mode) {
    document.documentElement.dataset.lcpoMode = mode;
    setEditable(mode === "add" || mode === "edit");
    setButtons(mode);
  }

  function wireLookups() {
    document.querySelectorAll("[data-lookup]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toast("Lookup is not wired yet.");
      });
    });
  }

  function wireActions() {
    const form = document.getElementById("lcpo-form");
    const applicationId = document.getElementById("applicationId");

    const viewBtn = document.querySelector('[data-lcpo-action="view"]');
    const addBtn = document.querySelector('[data-lcpo-action="add"]');
    const editBtn = document.querySelector('[data-lcpo-action="edit"]');
    const deleteBtn = document.querySelector('[data-lcpo-action="delete"]');
    const saveBtn = document.querySelector('[data-lcpo-action="save"]');
    const cancelBtn = document.querySelector('[data-lcpo-action="cancel"]');

    if (viewBtn) viewBtn.addEventListener("click", () => setMode("view"));

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        if (form) form.classList.remove("was-validated");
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

        toast("Saved (prototype).", "success");
        setMode("view");
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        if (form) form.classList.remove("was-validated");
        toast("Cancelled.", "info");
        setMode("view");
      });
    }

    if (applicationId) {
      applicationId.addEventListener("input", () => {
        const currentMode = document.documentElement.dataset.lcpoMode || "view";
        setButtons(currentMode);
      });
    }

    document.querySelectorAll("[data-lcpo-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toast("Navigation is not wired yet.");
      });
    });
  }

  function wireDataEntry() {
    const items = Array.from(document.querySelectorAll("[data-lcpo-dataentry]"));
    if (!items.length) return;

    const setActive = (activeValue) => {
      items.forEach((item) => {
        const isActive = item.dataset.lcpoDataentry === activeValue;
        if (isActive) {
          item.setAttribute("aria-current", "true");
        } else {
          item.removeAttribute("aria-current");
        }
      });
    };

    // Default to first item (matches legacy feel).
    if (!items.some((item) => item.getAttribute("aria-current") === "true")) {
      setActive(items[0].dataset.lcpoDataentry);
    }

    items.forEach((item) => {
      item.addEventListener("click", () => {
        const value = item.dataset.lcpoDataentry;
        setActive(value);

        if (value === "lc-banks" || value === "lc-more-info") {
          openPopout(value);
          return;
        }

        toast(`${item.textContent.trim()} selected.`, "info");
      });
    });
  }

  function wirePopoutMessaging() {
    window.addEventListener("message", (event) => {
      const data = event?.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "tradefinance:close-popout") {
        closePopout(data.popout);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body?.dataset?.page;
    if (page !== SUPPORTED_PAGE) return;

    // Initialize with a sensible default date if empty (matches legacy feel).
    const dateEl = document.getElementById("applicationDate");
    if (dateEl && !dateEl.value) {
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const dd = String(now.getDate()).padStart(2, "0");
      dateEl.value = `${yyyy}-${mm}-${dd}`;
    }

    wireLookups();
    wireActions();
    wireDataEntry();
    wirePopoutMessaging();
    setMode("view");
  });
})();
