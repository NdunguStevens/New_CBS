(() => {
  if (window.__kairoOfficersMaintenanceLoaded) return;
  window.__kairoOfficersMaintenanceLoaded = true;

  const MODES = {
    VIEW: "View",
    ADD: "Add",
    UPDATE: "Update"
  };

  const VIEWS = {
    OFFICER: "officer",
    BRANCH_ASSIGNED: "branch-assigned"
  };

  const state = {
    view: VIEWS.OFFICER,
    officerMode: MODES.VIEW,
    branchMode: MODES.VIEW
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setOfficerMode(nextMode) {
    state.officerMode = nextMode;

    const pill = qs("[data-page-function-pill]");
    if (pill) pill.textContent = `Mode · ${nextMode}`;

    const officerRoot = qs('[data-om-view="officer"]');
    if (!officerRoot) return;

    const isEditable = nextMode === MODES.ADD || nextMode === MODES.UPDATE;

    qsa("input, select, textarea", officerRoot).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    qsa("[data-always-enabled]", officerRoot).forEach((el) => {
      el.disabled = false;
    });

    const saveBtn = qs('[data-om-action="save"]');
    if (saveBtn) saveBtn.disabled = !isEditable;

    const deleteBtn = qs('[data-om-action="delete"]');
    if (deleteBtn) deleteBtn.disabled = !isEditable;

    const resignBtn = qs('[data-om-action="resign"]');
    if (resignBtn) resignBtn.disabled = nextMode !== MODES.UPDATE;
  }

  function setBranchMode(nextMode) {
    state.branchMode = nextMode;

    const branchRoot = qs('[data-om-view="branch-assigned"]');
    if (!branchRoot) return;

    const isEditable = nextMode === MODES.UPDATE;

    qsa("input, select, textarea", branchRoot).forEach((el) => {
      if (el.hasAttribute("data-always-enabled")) {
        el.disabled = false;
        return;
      }
      el.disabled = !isEditable;
    });

    qsa("[data-always-enabled]", branchRoot).forEach((el) => {
      el.disabled = false;
    });

    qsa("[data-om-ba-grid]", branchRoot).forEach((btn) => {
      btn.disabled = !isEditable;
    });

    const saveBtn = qs('[data-om-ba-action="save"]');
    if (saveBtn) saveBtn.disabled = !isEditable;
  }

  function setView(nextView) {
    state.view = nextView;

    const officerView = qs('[data-om-view="officer"]');
    const branchView = qs('[data-om-view="branch-assigned"]');
    if (officerView) officerView.hidden = nextView !== VIEWS.OFFICER;
    if (branchView) branchView.hidden = nextView !== VIEWS.BRANCH_ASSIGNED;

    const officerActions = qs('[data-om-actions-view="officer"]');
    const branchActions = qs('[data-om-actions-view="branch-assigned"]');
    if (officerActions) officerActions.hidden = nextView !== VIEWS.OFFICER;
    if (branchActions) branchActions.hidden = nextView !== VIEWS.BRANCH_ASSIGNED;

    qsa("[data-om-view-trigger]").forEach((btn) => {
      const view = btn.getAttribute("data-om-view-trigger");
      const isCurrent = view === nextView;
      btn.classList.toggle("is-active", isCurrent);
      if (isCurrent) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    if (nextView === VIEWS.OFFICER) {
      setOfficerMode(MODES.VIEW);
    }

    if (nextView === VIEWS.BRANCH_ASSIGNED) {
      setBranchMode(MODES.VIEW);
    }
  }

  function bindModeButtons() {
    qsa("[data-shell-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-shell-mode");
        if (!next || !MODES[next.toUpperCase()]) return;
        setOfficerMode(MODES[next.toUpperCase()]);
      });
    });
  }

  function bindViewButtons() {
    qsa("[data-om-view-trigger]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.getAttribute("data-om-view-trigger");
        if (view === VIEWS.BRANCH_ASSIGNED) setView(VIEWS.BRANCH_ASSIGNED);
      });
    });
  }

  function bindActions() {
    const saveBtn = qs('[data-om-action="save"]');
    const cancelBtn = qs('[data-om-action="cancel"]');
    const deleteBtn = qs('[data-om-action="delete"]');
    const resignBtn = qs('[data-om-action="resign"]');

    const baEditBtn = qs('[data-om-ba-action="edit"]');
    const baSaveBtn = qs('[data-om-ba-action="save"]');
    const baCancelBtn = qs('[data-om-ba-action="cancel"]');
    const baBackBtn = qs('[data-om-ba-action="back"]');

    saveBtn?.addEventListener("click", () => {
      if (state.officerMode === MODES.VIEW) return;
      setOfficerMode(MODES.VIEW);
    });

    cancelBtn?.addEventListener("click", () => {
      setOfficerMode(MODES.VIEW);
    });

    deleteBtn?.addEventListener("click", () => {
      if (state.officerMode === MODES.VIEW) return;
      setOfficerMode(MODES.VIEW);
    });

    resignBtn?.addEventListener("click", () => {
      if (state.officerMode !== MODES.UPDATE) return;
      setOfficerMode(MODES.VIEW);
    });

    baEditBtn?.addEventListener("click", () => {
      setBranchMode(MODES.UPDATE);
    });

    baSaveBtn?.addEventListener("click", () => {
      if (state.branchMode === MODES.VIEW) return;
      setBranchMode(MODES.VIEW);
    });

    baCancelBtn?.addEventListener("click", () => {
      setBranchMode(MODES.VIEW);
    });

    baBackBtn?.addEventListener("click", () => {
      setView(VIEWS.OFFICER);
    });
  }

  window.addEventListener("load", () => {
    bindModeButtons();
    bindViewButtons();
    bindActions();
    setView(VIEWS.OFFICER);
    setOfficerMode(MODES.VIEW);
  });
})();
