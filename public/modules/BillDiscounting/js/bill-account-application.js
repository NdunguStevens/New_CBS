(function (global) {
  if (global.__BillAccountApplicationLoaded) {
    console.warn("bill-account-application.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__BillAccountApplicationLoaded = true;

  const PAGE_ATTR = "data-page";
  const SUPPORTED_PAGES = ["bill-account-application"];

  const setToast = (message, type = "success") => {
    const toast = document.getElementById("formToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${type}`);
    toast.textContent = message;
  };

  const hideToast = () => {
    const toast = document.getElementById("formToast");
    if (!toast) return;
    toast.classList.add("d-none");
    toast.textContent = "";
  };

  const setMode = (form, mode) => {
    const normalized = (mode || "view").toLowerCase();
    form.dataset.mode = normalized;

    const isEditable = normalized === "add" || normalized === "edit";
    form.querySelectorAll('[data-editable="true"]').forEach((el) => {
      el.disabled = !isEditable;
    });

    const saveBtn = form.querySelector('[data-baa-action="save"]');
    const cancelBtn = form.querySelector('[data-baa-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = !isEditable;

    form.querySelectorAll('[data-baa-mode]').forEach((btn) => {
      const btnMode = (btn.getAttribute("data-baa-mode") || "").toLowerCase();
      btn.classList.toggle("is-active", btnMode === normalized);
      btn.setAttribute("aria-pressed", btnMode === normalized ? "true" : "false");
    });
  };

  const scrollToTarget = (selector) => {
    if (!selector) return;
    const el = document.querySelector(selector);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const init = () => {
    const pageId = document.body?.getAttribute(PAGE_ATTR) || "";
    if (!SUPPORTED_PAGES.includes(pageId)) return;

    const form = document.getElementById("bill-account-application-form");
    if (!form) return;

    setMode(form, "view");

    form.addEventListener("click", (event) => {
      const scrollBtn = event.target.closest('[data-scroll-target]');
      if (scrollBtn) {
        scrollToTarget(scrollBtn.getAttribute("data-scroll-target"));
        return;
      }

      const navBtn = event.target.closest('[data-nav-action]');
      if (navBtn) {
        setToast("Navigation is not wired yet.", "info");
        return;
      }

      const lookupBtn = event.target.closest('[data-lookup]');
      if (lookupBtn) {
        setToast("Lookup is not wired yet.", "info");
        return;
      }

      const modeBtn = event.target.closest('[data-baa-mode]');
      if (modeBtn) {
        hideToast();
        setMode(form, modeBtn.getAttribute("data-baa-mode"));
        return;
      }

      const actionBtn = event.target.closest('[data-baa-action]');
      if (!actionBtn) return;

      const action = (actionBtn.getAttribute("data-baa-action") || "").toLowerCase();
      hideToast();

      if (action === "delete") {
        setToast("Delete is not available yet.", "warning");
        return;
      }

      if (action === "save") {
        setMode(form, "view");
        setToast("Saved.", "success");
        return;
      }

      if (action === "cancel") {
        form.reset();
        setMode(form, "view");
        setToast("Changes discarded.", "warning");
      }
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
