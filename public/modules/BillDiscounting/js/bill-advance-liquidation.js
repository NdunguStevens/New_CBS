(() => {
    if (window.__billAdvanceLiquidationLoaded) {
        return;
    }
    window.__billAdvanceLiquidationLoaded = true;

    const supportedPages = ["bill-advance-liquidation"];
    const activePage = document.body?.dataset?.page;
    if (!supportedPages.includes(activePage)) {
        return;
    }

    document.addEventListener("click", (event) => {
        const button = event.target.closest("[data-advance-liquidation-action]");
        if (!button) return;

        const action = (button.dataset.advanceLiquidationAction || "").trim().toLowerCase();
        if (action !== "cancel" && action !== "back") return;

        // Close the parent dashboard modal
        try {
            const parent = window.parent;
            const modalId = "billAdvanceLiquidationModal";
            const modalEl = parent?.document?.getElementById(modalId);

            if (modalEl) {
                const bootstrapLib = parent?.bootstrap || window.bootstrap;
                if (bootstrapLib?.Modal) {
                    const instance = bootstrapLib.Modal.getInstance(modalEl) || bootstrapLib.Modal.getOrCreateInstance(modalEl);
                    if (instance) {
                        instance.hide();
                        return;
                    }
                }
            }
        } catch (e) {
            console.error("Failed to close parent modal", e);
        }

        window.history.back();
    });
})();
