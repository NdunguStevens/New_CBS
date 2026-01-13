(() => {
  if (window.__billAccountApplicationLoaded) {
    // If the page is re-hydrated without a full reload, ensure nav remains clickable.
    document.querySelectorAll("[data-open-parent-modal], .cm-dataentry-toggle").forEach((button) => {
      button.removeAttribute?.("disabled");
      if ("disabled" in button) {
        button.disabled = false;
      }
    });
    return;
  }
  window.__billAccountApplicationLoaded = true;

  const supportedPages = ["bill-account-application"];
  const activePage = document.body?.dataset?.page;
  if (!supportedPages.includes(activePage)) {
    return;
  }

  const form = document.getElementById("bill-account-form");
  const toastEl = document.getElementById("billAccountToast");

  const MODES = {
    VIEW: "view",
    ADD: "add",
    UPDATE: "update"
  };

  let activeMode = MODES.VIEW;

  const setToast = (message, variant = "success") => {
    if (!toastEl) return;
    toastEl.classList.remove("d-none", "alert-success", "alert-info", "alert-warning", "alert-danger");
    toastEl.classList.add(`alert-${variant}`);
    toastEl.textContent = message;
  };

  const hideToast = () => {
    toastEl?.classList.add("d-none");
  };

  const normalizeMode = (value) => {
    const raw = (value || "").trim().toLowerCase();
    if (raw === "add") return MODES.ADD;
    if (raw === "update" || raw === "edit") return MODES.UPDATE;
    return MODES.VIEW;
  };

  const setFieldsDisabled = (shouldDisable) => {
    if (!form) return;
    const fields = Array.from(form.querySelectorAll("input, select, textarea"));
    fields.forEach((field) => {
      if (field.hasAttribute("readonly")) {
        return;
      }
      field.disabled = Boolean(shouldDisable);
    });

    // In View mode we still allow navigation (left menu) and lookups (search buttons).
    // Only form fields are locked; workflow buttons remain controlled elsewhere.
  };

  const applyVisibilityRules = () => {
    if (!form) return;
    form.querySelectorAll("[data-visible-when]").forEach((node) => {
      const when = (node.dataset.visibleWhen || "").trim().toLowerCase();
      node.hidden = when && when !== activeMode;
    });

    const deleteBtn = form.querySelector("[data-submit-action='delete']");
    if (deleteBtn) {
      deleteBtn.disabled = activeMode === MODES.ADD;
    }
  };

  const setMode = (mode) => {
    activeMode = normalizeMode(mode);
    hideToast();

    const isView = activeMode === MODES.VIEW;
    setFieldsDisabled(isView);
    applyVisibilityRules();

    // Never disable the left View submenu (pop-out launcher).
    document.querySelectorAll("[data-open-parent-modal], .cm-dataentry-toggle").forEach((button) => {
      button.removeAttribute?.("disabled");
      if ("disabled" in button) {
        button.disabled = false;
      }
    });

    document.querySelectorAll("[data-shell-mode]").forEach((btn) => {
      const btnMode = normalizeMode(btn.dataset.shellMode);
      btn.classList.toggle("is-active", btnMode === activeMode);
    });
  };

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  document.querySelectorAll("[data-dataentry-link]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const sectionId = button.dataset.dataentryLink;
      if (sectionId) {
        scrollToSection(sectionId);
      }
    });
  });

  const openParentModal = (modalId, fallbackUrl) => {
    if (!modalId) return false;

    try {
      const parent = window.parent;
      const parentBootstrap = parent?.bootstrap;
      const modalEl = parent?.document?.getElementById(modalId);
      if (parentBootstrap?.Modal && modalEl) {
        if (modalId === "billSanctionDetailsModal") {
          const sourceModal = parent?.document?.getElementById("billAccountApplicationModal");
          const sourceDialog = sourceModal?.querySelector?.(".modal-dialog");
          const targetDialog = modalEl?.querySelector?.(".modal-dialog");

          const sourceWidth = sourceDialog?.getBoundingClientRect?.().width;
          const viewportWidth = parent?.window?.innerWidth;

          if (targetDialog && sourceWidth && viewportWidth) {
            const desiredWidth = Math.round(sourceWidth * 0.9);
            const clampedWidth = Math.min(desiredWidth, Math.round(viewportWidth * 0.98));
            targetDialog.style.maxWidth = `${clampedWidth}px`;
            targetDialog.style.width = `${clampedWidth}px`;
          }
        }

        parentBootstrap.Modal.getOrCreateInstance(modalEl, {
          backdrop: false,
          focus: false,
          keyboard: true
        }).show();
        return true;
      }
    } catch {
      // Ignore cross-frame errors.
    }

    if (fallbackUrl) {
      window.open(fallbackUrl, "_blank", "noopener,noreferrer");
      return true;
    }
    return false;
  };

  const openSanctionDetails = (modalId) => {
    const fallbackUrl = "../form/bill-sanction-details.html";
    const opened = openParentModal(modalId, fallbackUrl);
    if (!opened) {
      setToast("Unable to open Account Sanction Details.", "warning");
    }
  };

  // Use capture-phase delegation so clicks still work even if other scripts
  // stop propagation in bubble phase.
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const opener = target.closest?.("[data-open-parent-modal]");
      if (!opener) return;
      if (("disabled" in opener && opener.disabled) || opener.getAttribute?.("aria-disabled") === "true") {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      openSanctionDetails(opener.dataset.openParentModal);
    },
    true
  );

  const sections = () => Array.from(document.querySelectorAll("[data-section]"));

  const getActiveSectionIndex = () => {
    const nodes = sections();
    if (!nodes.length) return -1;
    const top = (document.scrollingElement || document.documentElement).scrollTop;
    let bestIndex = 0;
    let bestDistance = Number.POSITIVE_INFINITY;

    nodes.forEach((node, index) => {
      const distance = Math.abs(node.getBoundingClientRect().top);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });

    return bestIndex;
  };

  const goPrevNext = (direction) => {
    const nodes = sections();
    if (!nodes.length) return;
    const index = getActiveSectionIndex();
    const nextIndex = Math.min(nodes.length - 1, Math.max(0, index + direction));
    const target = nodes[nextIndex];
    if (target?.id) {
      scrollToSection(target.id);
    }
  };

  document.querySelectorAll("[data-stepper-action]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const dir = (button.dataset.stepperAction || "").toLowerCase() === "next" ? 1 : -1;
      goPrevNext(dir);
    });
  });

  document.querySelectorAll("[data-shell-mode]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      setMode(button.dataset.shellMode);
    });
  });

  const lookupService = window.LookupService;
  const MIN_SEARCH_TERM_LENGTH = 3;

  const renderSearchFeedback = (message, variant = "info") => {
    setToast(message, variant);
  };

  const performLookupSearch = async ({ term, label, searchFnName }) => {
    const cleaned = (term || "").trim();
    if (!cleaned || cleaned.length < MIN_SEARCH_TERM_LENGTH) {
      renderSearchFeedback(`Provide ${MIN_SEARCH_TERM_LENGTH}+ characters to search ${label}.`, "warning");
      return;
    }
    if (!lookupService || typeof lookupService[searchFnName] !== "function") {
      renderSearchFeedback("LookupService is not ready yet.", "danger");
      return;
    }

    renderSearchFeedback(`Searching ${label}...`, "info");
    try {
      const results = await lookupService[searchFnName](cleaned);
      const count = Array.isArray(results) ? results.length : results ? 1 : 0;
      renderSearchFeedback(`${count} ${label} result(s) found (preview in console).`, "success");
      console.info(`Bill Account Application: ${label} search results`, results);
    } catch (error) {
      console.error(`${label} search failed`, error);
      renderSearchFeedback(error?.message || "Search failed", "danger");
    }
  };

  const attachSearchHandler = (selector, getTerm, searchFnName, label) => {
    const button = document.querySelector(selector);
    button?.addEventListener("click", async (event) => {
      event.preventDefault();
      hideToast();
      if (!searchFnName) {
        setToast(`${label} search is not wired yet.`, "info");
        return;
      }
      await performLookupSearch({ term: getTerm(), label, searchFnName });
    });
  };

  attachSearchHandler("[data-client-search]", () => form?.querySelector("[name=ClientID]")?.value, "searchClients", "Client");
  attachSearchHandler("[data-account-search]", () => form?.querySelector("[name=AccountID]")?.value, "searchAccounts", "Account");
  attachSearchHandler("[data-branch-search]", () => form?.querySelector("[name=BranchID]")?.value, null, "Branch");
  attachSearchHandler("[data-product-search]", () => form?.querySelector("[name=ProductID]")?.value, null, "Product");
  attachSearchHandler("[data-application-search]", () => form?.querySelector("[name=ApplicationID]")?.value, null, "Application");

  const clearForm = () => {
    form?.reset();
    hideToast();
  };

  const getFormPayload = () => {
    if (!form) return {};
    return Object.fromEntries(new FormData(form).entries());
  };

  const handleSave = () => {
    const payload = getFormPayload();
    console.info("Bill Account Application: Save clicked", payload);
    setToast("Saved (UI stub). Backend endpoint not wired yet.", "success");
  };

  const handleDelete = () => {
    if (activeMode === MODES.ADD) return;
    const ok = window.confirm("Delete this Bill Account Application record? (UI stub)");
    if (!ok) return;
    console.info("Bill Account Application: Delete clicked", getFormPayload());
    setToast("Deleted (UI stub).", "warning");
  };

  const handleCancel = () => {
    setMode(MODES.VIEW);
    setToast("Cancelled.", "info");
  };

  document.querySelector("[data-submit-action='save']")?.addEventListener("click", (event) => {
    event.preventDefault();
    handleSave();
  });

  document.querySelector("[data-submit-action='delete']")?.addEventListener("click", (event) => {
    event.preventDefault();
    handleDelete();
  });

  document.querySelector("[data-submit-action='clear']")?.addEventListener("click", (event) => {
    event.preventDefault();
    clearForm();
    setToast("Cleared.", "info");
  });

  document.querySelector("[data-submit-action='cancel']")?.addEventListener("click", (event) => {
    event.preventDefault();
    handleCancel();
  });

  setMode(MODES.VIEW);
})();
