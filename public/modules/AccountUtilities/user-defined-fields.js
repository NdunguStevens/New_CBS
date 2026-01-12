(() => {
  const rowsHost = document.querySelector(".udf-rows");
  if (!rowsHost) return;

  const titleLabel = document.getElementById("lbltitle");

  const actions = {
    edit: document.querySelector('[data-action="edit"]'),
    save: document.querySelector('[data-action="save"]'),
    cancel: document.querySelector('[data-action="cancel"]'),
    back: document.querySelector('[data-action="back"]')
  };

  const messageLabel = document.getElementById("lblMessage");

  const fieldCount = 30;

  const model = Array.from({ length: fieldCount }, (_, index) => ({
    index,
    caption: "",
    type: "text",
    value: ""
  }));

  const renderRowControl = (field) => {
    // Default to a text box (the ASPX dynamically injects different controls).
    const input = document.createElement("input");
    input.type = "text";
    input.className = "udf-input";
    input.id = `udfField${field.index}`;
    input.name = input.id;
    input.value = field.value;
    input.disabled = true;
    return input;
  };

  const render = () => {
    rowsHost.innerHTML = "";

    model.forEach((field) => {
      const row = document.createElement("div");
      row.className = "udf-row";

      const caption = document.createElement("div");
      caption.className = "udf-caption";

      const captionLabel = document.createElement("span");
      captionLabel.id = `lblFieldCaption${field.index}`;
      captionLabel.textContent = field.caption;
      caption.appendChild(captionLabel);

      const cell = document.createElement("div");
      cell.className = "udf-cell";

      const holder = document.createElement("div");
      holder.style.width = "100%";
      holder.id = `divRow${field.index}`;
      holder.appendChild(renderRowControl(field));

      cell.appendChild(holder);

      row.appendChild(caption);
      row.appendChild(cell);

      rowsHost.appendChild(row);
    });
  };

  const snapshot = new Map();

  const snapshotValues = () => {
    snapshot.clear();
    model.forEach((field) => {
      const el = document.getElementById(`udfField${field.index}`);
      if (el) snapshot.set(field.index, el.value);
    });
  };

  const restoreValues = () => {
    model.forEach((field) => {
      const el = document.getElementById(`udfField${field.index}`);
      if (!el) return;
      if (!snapshot.has(field.index)) return;
      el.value = String(snapshot.get(field.index) ?? "");
    });
  };

  const setEditMode = (isEditing) => {
    model.forEach((field) => {
      const el = document.getElementById(`udfField${field.index}`);
      if (el) el.disabled = !isEditing;
    });

    actions.edit && (actions.edit.disabled = isEditing);
    actions.save && (actions.save.disabled = !isEditing);
    actions.cancel && (actions.cancel.disabled = !isEditing);

    // Back remains disabled like the ASPX until wired to navigation.
    actions.back && (actions.back.disabled = true);
  };

  const setMessage = (text) => {
    if (!messageLabel) return;
    messageLabel.textContent = text;
  };

  // Initial render with empty captions like the ASPX (server fills these).
  render();

  // Enable Edit only when there is at least one caption/control in a real integration.
  // For the replica, keep Edit enabled so the form can be interacted with.
  actions.edit && (actions.edit.disabled = false);
  actions.back && (actions.back.disabled = true);

  snapshotValues();
  setEditMode(false);

  actions.edit?.addEventListener("click", () => {
    snapshotValues();
    setEditMode(true);
    document.getElementById("udfField0")?.focus();
    setMessage("");
  });

  actions.cancel?.addEventListener("click", () => {
    restoreValues();
    setEditMode(false);
    setMessage("");
  });

  actions.save?.addEventListener("click", () => {
    snapshotValues();
    setEditMode(false);
    setMessage("");
  });

  actions.back?.addEventListener("click", () => {
    // Placeholder: real navigation would be handled by host app.
  });

  document.querySelectorAll(".udf-title-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-action");
      if (action === "refresh") window.location.reload();
    });
  });

  // Allow host to set title/captions later if needed.
  window.UDF = {
    setTitle: (text) => {
      if (titleLabel) titleLabel.textContent = String(text ?? "");
    },
    setCaption: (index, text) => {
      const i = Number(index);
      if (!Number.isFinite(i) || i < 0 || i >= model.length) return;
      model[i].caption = String(text ?? "");
      const el = document.getElementById(`lblFieldCaption${i}`);
      if (el) el.textContent = model[i].caption;
    },
    setMessage
  };
})();
