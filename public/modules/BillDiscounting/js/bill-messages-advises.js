(() => {
    if (window.__billMessagesAdvisesLoaded) {
        return;
    }
    window.__billMessagesAdvisesLoaded = true;

    const supportedPages = ["bill-messages-advises"];
    const activePage = document.body?.dataset?.page;
    if (!supportedPages.includes(activePage)) {
        return;
    }

    document.addEventListener("click", (event) => {
        const button = event.target.closest("[data-messages-action]");
        if (!button) return;

        const action = (button.dataset.messagesAction || "").trim().toLowerCase();
        if (action !== "cancel" && action !== "back") return;

        // Close the parent dashboard modal
        try {
            const parent = window.parent;
            const modalId = "billMessagesModal";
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
