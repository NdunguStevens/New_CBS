(function (global) {
  if (global.__ProductLgLcLoaded) {
    console.warn("product-lg-lc.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__ProductLgLcLoaded = true;

  const MODES = {
    VIEW: "view",
    ADD: "add",
    EDIT: "edit"
  };

  const setFeedback = (message, variant = "info") => {
    const node = document.getElementById("plglcFeedback");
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
    const label = document.querySelector("[data-plglc-mode-label]");
    if (!label) return;
    label.textContent = mode === MODES.ADD ? "Add" : mode === MODES.EDIT ? "Edit" : "View";
  };

  const setHeader = ({ title, subtitle }) => {
    const titleEl = document.querySelector("[data-plglc-title]");
    const subtitleEl = document.querySelector("[data-plglc-subtitle]");
    if (titleEl && typeof title === "string") titleEl.textContent = title;
    if (subtitleEl && typeof subtitle === "string") subtitleEl.textContent = subtitle;
  };

  const openDataEntryPage = ({ title, src }) => {
    const modalEl = document.getElementById("productDataEntryModal");
    const titleEl = document.getElementById("productDataEntryModalTitle");
    const iframeEl = document.getElementById("productDataEntryIframe");
    const bootstrapLib = window.bootstrap;

    if (!modalEl || !iframeEl || !bootstrapLib?.Modal) {
      setFeedback("Data Entry popup is unavailable on this page.", "warning");
      return null;
    }

    const instance = bootstrapLib.Modal.getOrCreateInstance(modalEl);
    if (titleEl) titleEl.textContent = title;
    iframeEl.title = title;
    iframeEl.src = src;
    instance.show();
    return instance;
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

  const setActionState = ({ canAdd, canEdit, canDelete, canSave, canCancel }) => {
    const addBtn = document.querySelector("[data-plglc-action='add']");
    const editBtn = document.querySelector("[data-plglc-action='edit']");
    const deleteBtn = document.querySelector("[data-plglc-action='delete']");
    const saveBtn = document.querySelector("[data-plglc-action='save']");
    const cancelBtn = document.querySelector("[data-plglc-action='cancel']");

    if (addBtn) addBtn.disabled = !canAdd;
    if (editBtn) editBtn.disabled = !canEdit;
    if (deleteBtn) deleteBtn.disabled = !canDelete;
    if (saveBtn) saveBtn.disabled = !canSave;
    if (cancelBtn) cancelBtn.disabled = !canCancel;
  };

  const init = () => {
    const form = document.getElementById("product-lg-lc-form");
    if (!form) return;

    // Match Deposit Maintenance: collapsible left nav sections.
    document.querySelectorAll(".cm-dataentry-toggle[aria-controls]").forEach((toggle) => {
      toggle.addEventListener("click", () => {
        const targetId = toggle.getAttribute("aria-controls");
        if (!targetId) return;

        const list = document.getElementById(targetId);
        if (!list) return;

        const isExpanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!isExpanded));
        list.classList.toggle("is-collapsed", isExpanded);
      });
    });

    // Match Deposit Maintenance: clear iframe when modal closes.
    const productDataEntryModalEl = document.getElementById("productDataEntryModal");
    const productDataEntryIframeEl = document.getElementById("productDataEntryIframe");
    productDataEntryModalEl?.addEventListener("hidden.bs.modal", () => {
      if (productDataEntryIframeEl) productDataEntryIframeEl.src = "about:blank";
    });

    const setActiveNav = (key) => {
      const items = Array.from(document.querySelectorAll(".cm-legacy-nav__item[data-plglc-dataentry]"));
      if (!items.length) return;
      items.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.plglcDataentry === key));
    };

    const applyMode = (mode) => {
      form.dataset.plglcMode = mode;
      setModeLabel(mode);
      setFeedback(null);

      if (mode === MODES.VIEW) {
        toggleFormEnabled(form, false);
        setActionState({ canAdd: false, canEdit: false, canDelete: false, canSave: false, canCancel: false });
        return;
      }

      toggleFormEnabled(form, true);
      setActionState({ canAdd: false, canEdit: false, canDelete: true, canSave: true, canCancel: true });
    };

    const viewBtn = document.querySelector("[data-plglc-action='view']");
    const addBtn = document.querySelector("[data-plglc-action='add']");
    const editBtn = document.querySelector("[data-plglc-action='edit']");
    const deleteBtn = document.querySelector("[data-plglc-action='delete']");
    const saveBtn = document.querySelector("[data-plglc-action='save']");
    const cancelBtn = document.querySelector("[data-plglc-action='cancel']");
    const prevBtn = document.querySelector("[data-plglc-action='prev']");
    const nextBtn = document.querySelector("[data-plglc-action='next']");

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

    prevBtn?.addEventListener("click", () => {
      setFeedback("Previous is not wired yet (UI only).", "warning");
    });

    nextBtn?.addEventListener("click", () => {
      setFeedback("Next is not wired yet (UI only).", "warning");
    });

    document.querySelectorAll("[data-plglc-search]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setFeedback("Search is not wired yet (UI only).", "warning");
      });
    });

    const dataEntryPages = {
      "gl-interface": {
        title: "Product GL Interface",
        src: "../data-entry/product-gl-interface.html"
      },
      documents: {
        title: "Product Documents",
        src: "../data-entry/product-documents.html"
      },
      udf: {
        title: "User Defined Fields",
        src: "../data-entry/product-udf.html"
      },
      charges: {
        title: "Product Charges",
        src: "../data-entry/product-charges.html"
      }
    };

    document.querySelectorAll(".cm-legacy-nav__item[data-plglc-dataentry]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.plglcDataentry;
        setActiveNav(key);

        const page = dataEntryPages[key];
        if (!page) {
          setFeedback("This submenu section is not wired yet (UI only).", "info");
          return;
        }

        setFeedback(null);
        openDataEntryPage(page);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
    });

    // Default state in legacy screenshot: View enabled, others disabled.
    applyMode(MODES.VIEW);
    setActiveNav("gl-interface");
    setHeader({ title: "Product (LG,LC)", subtitle: "Maintain LG/LC product parameters." });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
