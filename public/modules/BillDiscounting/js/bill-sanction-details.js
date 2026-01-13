(() => {
  if (window.__billSanctionDetailsLoaded) {
    console.warn("bill-sanction-details.js already loaded; skipping duplicate execution.");
    return;
  }
  window.__billSanctionDetailsLoaded = true;

  const supportedPages = ["bill-sanction-details"];
  const activePage = document.body?.dataset?.page;
  if (!supportedPages.includes(activePage)) {
    return;
  }

  const toast = document.getElementById("formToast");

  const showToast = (message, variant = "success") => {
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-info", "alert-warning");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 1500);
  };

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-bill-sanction-action]");
    if (!button) return;

    const action = (button.dataset.billSanctionAction || "").trim().toLowerCase();
    if (action !== "back") return;

    // Prefer closing the parent dashboard modal if this page is hosted in one.
    try {
      const parent = window.parent;
      const parentBootstrap = parent?.bootstrap;
      const modalEl = parent?.document?.getElementById("billSanctionDetailsModal");
      if (parentBootstrap?.Modal && modalEl) {
        parentBootstrap.Modal.getOrCreateInstance(modalEl).hide();
        return;
      }
    } catch {
      // Ignore cross-frame errors.
    }

    // Fallback if opened directly.
    showToast("Back clicked.", "info");
    window.history.back();
  });
})();
