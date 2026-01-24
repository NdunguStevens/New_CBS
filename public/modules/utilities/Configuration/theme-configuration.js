(function () {
  const resetBtn = document.querySelector("[data-action='reset']");
  const fontFamilyEl = document.querySelector("[data-font-family]");
  const fontSizeEl = document.querySelector("[data-font-size]");
  const unifiedCssEl = document.querySelector("[data-unified-css]");
  const applyThemeBtn = document.querySelector("[data-action='apply-theme-model']");

  const formCanvasBgEl = document.querySelector("[data-color-form-canvas]");
<<<<<<< HEAD
=======
  const pageBgEl = document.querySelector("[data-color-page-bg]");
  const primaryColorEl = document.querySelector("[data-color-primary]");
  const previewEl = document.getElementById("themePreview");
>>>>>>> d5a041ff34cb0b1512ae1104e1ef03a5405924c0

  function getThemeApi() {
    // Prefer the dashboard (parent) theme engine so changes apply system-wide.
    if (window.parent && window.parent !== window && window.parent.KairoTheme) return window.parent.KairoTheme;
    return window.KairoTheme;
  }

  function getThemeEventTarget() {
    return window.parent && window.parent !== window ? window.parent : window;
  }

  function syncTypography(fontFamily, fontSize) {
    if (fontFamilyEl) fontFamilyEl.value = fontFamily;
    if (fontSizeEl) fontSizeEl.value = fontSize;
  }

  function syncAccountMaintenance(model) {
    if (!model) return;
    if (formCanvasBgEl) {
      const raw = model.formCanvasBg || "#f4f5f7";
      formCanvasBgEl.value = String(raw).trim().toLowerCase();
    }
<<<<<<< HEAD
=======
    if (pageBgEl) {
      const raw = model.bgStart || "#ffffff";
      pageBgEl.value = String(raw).trim().toLowerCase();
    }
    if (primaryColorEl) {
      const raw = model.primary || "#27ae60";
      primaryColorEl.value = String(raw).trim().toLowerCase();
    }
>>>>>>> d5a041ff34cb0b1512ae1104e1ef03a5405924c0
  }

  function getDefaultThemeModel() {
    const core = window.KairoThemeCore || (window.parent && window.parent.KairoThemeCore);
    if (!core || typeof core.normalizeThemeModel !== "function") {
      return { formCanvasBg: "#f4f5f7", fontFamily: "Montserrat, sans-serif", fontSize: "14px" };
    }

    return core.normalizeThemeModel({}, { presetId: "nimble" });
  }

  function syncUnifiedCss(enabled) {
    if (unifiedCssEl) unifiedCssEl.checked = !!enabled;
  }

  async function init() {
    const api = getThemeApi();

    const defaults = getDefaultThemeModel();

    if (api && typeof api.getTypography === "function") {
      const t = api.getTypography();
      syncTypography(t.fontFamily || defaults.fontFamily || "Montserrat, sans-serif", t.fontSize || defaults.fontSize || "14px");
    } else {
      syncTypography(defaults.fontFamily || "Montserrat, sans-serif", defaults.fontSize || "14px");
    }

    if (api && typeof api.getThemeModel === "function") {
      const model = api.getThemeModel();
      syncAccountMaintenance(model || defaults);
    } else {
      syncAccountMaintenance(defaults);
    }

    if (api && typeof api.getUnifiedCssEnabled === "function") {
      syncUnifiedCss(api.getUnifiedCssEnabled());
    }

    if (applyThemeBtn) {
      applyThemeBtn.addEventListener("click", () => {
        const themeApi = getThemeApi();
        if (!themeApi) return;

        if (typeof themeApi.setUnifiedCssEnabled === "function") {
          themeApi.setUnifiedCssEnabled(unifiedCssEl ? unifiedCssEl.checked : true);
        }

        if (typeof themeApi.setThemeModel === "function") {
          const next = themeApi.setThemeModel({
            fontFamily: fontFamilyEl ? fontFamilyEl.value : undefined,
            fontSize: fontSizeEl ? fontSizeEl.value : undefined,

            // Account Maintenance + embedded Data Entry/View
<<<<<<< HEAD
            formCanvasBg: formCanvasBgEl ? formCanvasBgEl.value : undefined
=======
            formCanvasBg: formCanvasBgEl ? formCanvasBgEl.value : undefined,
            // Map page background to bg stops for gradient
            bgStart: pageBgEl ? pageBgEl.value : undefined,
            bgMid: pageBgEl ? pageBgEl.value : undefined,
            bgEnd: pageBgEl ? pageBgEl.value : undefined,
            // Primary button color
            primary: primaryColorEl ? primaryColorEl.value : undefined
>>>>>>> d5a041ff34cb0b1512ae1104e1ef03a5405924c0
          });
          syncTypography(next.fontFamily || "Montserrat, sans-serif", next.fontSize || "14px");
          syncAccountMaintenance(next);
        } else if (typeof themeApi.setTypography === "function") {
          // Backward compatible fallback
          themeApi.setTypography({
            fontFamily: fontFamilyEl ? fontFamilyEl.value : undefined,
            fontSize: fontSizeEl ? fontSizeEl.value : undefined
          });
        }
      });
    }
<<<<<<< HEAD
=======
    // Live preview updates
    const applyPreview = () => {
      if (!previewEl) return;
      const fontFamily = fontFamilyEl ? fontFamilyEl.value : undefined;
      const fontSize = fontSizeEl ? fontSizeEl.value : undefined;
      const pageBg = pageBgEl ? pageBgEl.value : undefined;
      const primary = primaryColorEl ? primaryColorEl.value : undefined;
      if (fontFamily) previewEl.style.fontFamily = fontFamily;
      if (fontSize) previewEl.style.fontSize = fontSize;
      if (pageBg) previewEl.style.background = pageBg;
      if (primary) {
        // Update primary button color within preview
        previewEl.querySelectorAll('.btn-primary').forEach(btn => {
          btn.style.backgroundColor = primary;
          btn.style.borderColor = primary;
          btn.style.color = '#ffffff';
        });
      }
    };
    [fontFamilyEl, fontSizeEl, pageBgEl, primaryColorEl, formCanvasBgEl].forEach(el => {
      if (!el) return;
      el.addEventListener('input', applyPreview);
      el.addEventListener('change', applyPreview);
    });
    applyPreview();
>>>>>>> d5a041ff34cb0b1512ae1104e1ef03a5405924c0

    resetBtn.addEventListener("click", () => {
      if (api && typeof api.setTypography === "function") {
        api.setTypography({
          fontFamily: api.DEFAULT_FONT_FAMILY || "Montserrat, sans-serif",
          fontSize: api.DEFAULT_FONT_SIZE || "14px"
        });
      }

      if (api && typeof api.setThemeModel === "function") {
        // Reset colors to the default model
        const next = api.setThemeModel({});
        syncAccountMaintenance(next);
      } else {
        syncAccountMaintenance(defaults);
      }

      if (api && typeof api.setUnifiedCssEnabled === "function") {
        api.setUnifiedCssEnabled(api.DEFAULT_UNIFIED_CSS !== undefined ? api.DEFAULT_UNIFIED_CSS : true);
      }

      syncTypography(api && api.DEFAULT_FONT_FAMILY ? api.DEFAULT_FONT_FAMILY : "Montserrat, sans-serif", api && api.DEFAULT_FONT_SIZE ? api.DEFAULT_FONT_SIZE : "14px");
      syncUnifiedCss(api && api.DEFAULT_UNIFIED_CSS !== undefined ? api.DEFAULT_UNIFIED_CSS : true);
    });

    const evtTarget = getThemeEventTarget();

    evtTarget.addEventListener("kairo-typography-changed", (event) => {
      if (event && event.detail) {
        syncTypography(event.detail.fontFamily || "Montserrat, sans-serif", event.detail.fontSize || "14px");
      }
    });

    evtTarget.addEventListener("kairo-unified-css-changed", (event) => {
      if (event && event.detail) {
        syncUnifiedCss(event.detail.enabled);
      }
    });

    evtTarget.addEventListener("kairo-theme-model-changed", (event) => {
      if (event && event.detail && event.detail.model) {
        syncTypography(event.detail.model.fontFamily || "Montserrat, sans-serif", event.detail.model.fontSize || "14px");
        syncAccountMaintenance(event.detail.model);
      }
    });
  }

  init();
})();
