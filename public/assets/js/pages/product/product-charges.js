(() => {
  if (window.__kairoProductChargesLoaded) return;
  window.__kairoProductChargesLoaded = true;

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function setToast(message, variant = "info") {
    const toast = qs("#pcToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function bindActions() {
    qs('[data-pc-action="back"]')?.addEventListener("click", () => {
      window.location.href = "product-maintenance-treasury.html";
    });

    // Buttons are intentionally disabled in this screenshot state.
    qs('[data-pc-action="edit"]')?.addEventListener("click", () => {
      setToast("No records to edit.", "warning");
    });
  }

  window.addEventListener("load", () => {
    bindActions();
  });
})();
