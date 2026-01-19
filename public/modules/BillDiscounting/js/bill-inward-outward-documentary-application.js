(function (global) {
  if (global.__BillInwardOutwardDocAppLoaded) {
    console.warn("bill-inward-outward-documentary-application.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__BillInwardOutwardDocAppLoaded = true;

  const PAGE_ATTR = "data-page";
  const SUPPORTED_PAGES = ["bill-inward-outward-documentary-application"];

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

    const saveBtn = form.querySelector('[data-biod-action="save"]');
    const cancelBtn = form.querySelector('[data-biod-action="cancel"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
    if (cancelBtn) cancelBtn.disabled = !isEditable;

    form.querySelectorAll('[data-biod-mode]').forEach((btn) => {
      const btnMode = (btn.getAttribute("data-biod-mode") || "").toLowerCase();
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

  const showTab = (tabTriggerSelector) => {
    if (!tabTriggerSelector) return false;
    const trigger = document.querySelector(tabTriggerSelector);
    if (!trigger) return false;
    const bootstrapLib = global.bootstrap;
    if (!bootstrapLib?.Tab) return false;
    const tab = bootstrapLib.Tab.getOrCreateInstance(trigger);
    tab.show();
    return true;
  };

  const init = () => {
    const pageId = document.body?.getAttribute(PAGE_ATTR) || "";
    if (!SUPPORTED_PAGES.includes(pageId)) return;

    const form = document.getElementById("bill-io-doc-app-form");
    if (!form) return;

    setMode(form, "view");

    form.addEventListener("click", (event) => {
      const scrollBtn = event.target.closest('[data-scroll-target]');
      if (scrollBtn) {
        scrollToTarget(scrollBtn.getAttribute("data-scroll-target"));
        return;
      }

      const navBtn = event.target.closest('[data-biod-nav]');
      if (navBtn) {
        const nav = (navBtn.getAttribute("data-biod-nav") || "").toLowerCase();
        hideToast();
        if (nav === "contract-approval") {
          setToast("Bill Contract Approval is not wired yet.", "info");
          return;
        }
        if (nav === "charge-waiver") {
          setToast("Bill Charge Waiver is not wired yet.", "info");
          return;
        }
        if (nav === "facility-audit") {
          setToast("Facility Audit Trail is not wired yet.", "info");
          return;
        }
      }

      const extraBtn = event.target.closest('[data-biod-extra]');
      if (extraBtn) {
        const action = (extraBtn.getAttribute("data-biod-extra") || "").toLowerCase();
        hideToast();
        if (action === "charges") {
          setToast("Charges is not wired yet.", "info");
          return;
        }
        if (action === "cancel-bill") {
          setToast("Cancel Bill is not wired yet.", "info");
          return;
        }
        if (action === "show-image") {
          setToast("ShowImage is not wired yet.", "info");
          return;
        }
      }

      const docAction = event.target.closest('[data-biod-doc-action]');
      if (docAction) {
        setToast("Document actions are not wired yet.", "info");
        return;
      }

      const partAction = event.target.closest('[data-biod-part-action]');
      if (partAction) {
        setToast("Participant actions are not wired yet.", "info");
        return;
      }

      const compAction = event.target.closest('[data-biod-comp-action]');
      if (compAction) {
        setToast("Component actions are not wired yet.", "info");
        return;
      }

      const lookupBtn = event.target.closest('[data-lookup]');
      if (lookupBtn) {
        setToast("Lookup is not wired yet.", "info");
        return;
      }

      const navArrow = event.target.closest('[data-nav-action]');
      if (navArrow) {
        setToast("Navigation is not wired yet.", "info");
        return;
      }

      const modeBtn = event.target.closest('[data-biod-mode]');
      if (modeBtn) {
        hideToast();
        setMode(form, modeBtn.getAttribute("data-biod-mode"));
        return;
      }

      const actionBtn = event.target.closest('[data-biod-action]');
      if (!actionBtn) return;

      const action = (actionBtn.getAttribute("data-biod-action") || "").toLowerCase();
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

    // Optional: support URL hash to open a tab.
    const hash = global.location?.hash;
    if (hash && hash.startsWith("#tab-")) {
      showTab(`button[data-bs-target='${hash}']`);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
