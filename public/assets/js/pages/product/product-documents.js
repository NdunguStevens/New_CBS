(() => {
  if (window.__kairoProductDocumentsLoaded) return;
  window.__kairoProductDocumentsLoaded = true;

  const state = {
    mode: "view",
    snapshot: null,
  };

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function getGridBody() {
    return qs("[data-pd-grid-body]");
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function getCheckboxState() {
    const body = getGridBody();
    if (!body) return [];
    return qsa("tr", body).map((row) => {
      const applicable = row.querySelector('[data-pd-cell="applicable"] input[type="checkbox"]');
      const mandatory = row.querySelector('[data-pd-cell="mandatory"] input[type="checkbox"]');
      return {
        applicable: Boolean(applicable?.checked),
        mandatory: Boolean(mandatory?.checked),
      };
    });
  }

  function restoreCheckboxState(snapshot) {
    const body = getGridBody();
    if (!body || !Array.isArray(snapshot)) return;

    qsa("tr", body).forEach((row, idx) => {
      const next = snapshot[idx];
      const applicable = row.querySelector('[data-pd-cell="applicable"] input[type="checkbox"]');
      const mandatory = row.querySelector('[data-pd-cell="mandatory"] input[type="checkbox"]');
      if (applicable && next) applicable.checked = Boolean(next.applicable);
      if (mandatory && next) mandatory.checked = Boolean(next.mandatory);
    });
  }

  function renderRows(rows) {
    const body = getGridBody();
    if (!body) return;

    body.innerHTML = rows
      .map((row, idx) => {
        const rowNum = idx + 1;
        const description = row?.description ? escapeHtml(row.description) : "";
        const isApplicable = Boolean(row?.isApplicable);
        const isMandatory = Boolean(row?.isMandatory);

        return `
          <tr>
            <td class="pd-rownum" data-pd-cell="rownum">${rowNum}</td>
            <td data-pd-cell="description">${description || "&nbsp;"}</td>
            <td class="pd-flag" data-pd-cell="applicable">
              <input type="checkbox" ${isApplicable ? "checked" : ""} disabled aria-label="IsApplicable row ${rowNum}" />
            </td>
            <td class="pd-flag" data-pd-cell="mandatory">
              <input type="checkbox" ${isMandatory ? "checked" : ""} disabled aria-label="Is Mandatory row ${rowNum}" />
            </td>
          </tr>`;
      })
      .join("");
  }

  function ensureBlankRows(count = 10) {
    const body = getGridBody();
    if (!body) return;
    if (body.children.length) return;
    renderRows(Array.from({ length: count }, () => ({ description: "", isApplicable: false, isMandatory: false })));
  }

  function setToast(message, variant = "info") {
    const toast = qs("#pdToast");
    if (!toast) return;
    toast.classList.remove("d-none", "alert-success", "alert-danger", "alert-warning", "alert-info");
    toast.classList.add(`alert-${variant}`);
    toast.textContent = message;
    window.setTimeout(() => toast.classList.add("d-none"), 2200);
  }

  function setMode(nextMode) {
    state.mode = nextMode;

    const isEdit = nextMode === "edit";
    const editBtn = qs('[data-pd-action="edit"]');
    const saveBtn = qs('[data-pd-action="save"]');
    const cancelBtn = qs('[data-pd-action="cancel"]');

    if (editBtn) editBtn.disabled = isEdit;
    if (saveBtn) saveBtn.disabled = !isEdit;
    if (cancelBtn) cancelBtn.disabled = !isEdit;

    // No prefilled records: if grid is empty, there is nothing to toggle.
    // If rows are added later, keep checkboxes locked until Edit.
    qsa('input[type="checkbox"]', getGridBody() || document).forEach((cb) => {
      cb.disabled = !isEdit;
    });
  }

  function bindActions() {
    qs('[data-pd-action="edit"]')?.addEventListener("click", () => {
      state.snapshot = getCheckboxState();
      setMode("edit");
      setToast("Edit enabled.", "info");
    });

    qs('[data-pd-action="save"]')?.addEventListener("click", () => {
      if (state.mode !== "edit") return;

      const rows = qsa("tr", getGridBody() || document);
      if (!rows.length) {
        setToast("No records to save.", "warning");
        setMode("view");
        return;
      }

      setToast("Product documents saved.", "success");
      setMode("view");
    });

    qs('[data-pd-action="cancel"]')?.addEventListener("click", () => {
      if (state.mode !== "edit") return;
      restoreCheckboxState(state.snapshot);
      state.snapshot = null;
      setToast("Cancelled.", "info");
      setMode("view");
    });

    qs('[data-pd-action="back"]')?.addEventListener("click", () => {
      window.location.href = "product-maintenance-treasury.html";
    });
  }

  window.addEventListener("load", () => {
    ensureBlankRows(4);
    bindActions();
    setMode("view");
  });
})();
