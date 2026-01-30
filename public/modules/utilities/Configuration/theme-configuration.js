(function () {
  // ==================== DOM ELEMENT SELECTORS ====================
  const resetBtn = document.querySelector("[data-action='reset']");
  const cancelBtn = document.querySelector("[data-action='cancel']");
  const applyThemeBtn = document.querySelector("[data-action='apply-theme-model']");
  const sectionButtons = document.querySelectorAll("[data-section]");
  const sections = document.querySelectorAll(".theme-config-section");

  // Typography
  const fontFamilyEl = document.querySelector("[data-font-family]");
  const fontSizeEl = document.querySelector("[data-font-size]");
  const fontSizeDisplay = document.querySelector("[data-font-size-display]");
  const headingLgEl = document.querySelector("[data-heading-lg]");
  const headingLgDisplay = document.querySelector("[data-heading-lg-display]");
  const headingSmEl = document.querySelector("[data-heading-sm]");
  const headingSmDisplay = document.querySelector("[data-heading-sm-display]");

  // Colors
  const colorPrimaryEl = document.querySelector("[data-color-primary]");
  const colorSecondaryEl = document.querySelector("[data-color-secondary]");
  const colorAccentEl = document.querySelector("[data-color-accent]");
  const colorTextEl = document.querySelector("[data-color-text]");
  const colorPreviews = document.querySelectorAll("[data-color-preview]");

  // Dashboard Background
  const dashboardBgFileEl = document.querySelector("[data-dashboard-bg-file]");
  const dashboardBgPreviewEl = document.querySelector("[data-dashboard-bg-preview]");
  const dashboardBgColorEl = document.querySelector("[data-dashboard-bg-color]");
  const dashboardBgTileEl = document.querySelector("[data-dashboard-bg-tile]");
  const dashboardBgOpacityEl = document.querySelector("[data-dashboard-bg-opacity]");
  const dashboardBgOpacityDisplay = document.querySelector("[data-dashboard-bg-opacity-display]");

  // Client Icon
  const clientIconFileEl = document.querySelector("[data-client-icon-file]");
  const clientIconPreviewEl = document.querySelector("[data-client-icon-preview]");
  const clientIconRetinaEl = document.querySelector("[data-client-icon-retina]");

  // Label Alignment
  const labelPositionEls = document.querySelectorAll("[data-label-position]");

  // Background Image
  const bgImageUrlEl = document.querySelector("[data-bg-image-url]");
  const bgImageOpacityEl = document.querySelector("[data-bg-image-opacity]");
  const bgImageTileEl = document.querySelector("[data-bg-image-tile]");
  const opacityDisplay = document.querySelector("[data-opacity-display]");

  // General
  const unifiedCssEl = document.querySelector("[data-unified-css]");

  // ==================== UTILITY FUNCTIONS ====================

  function getThemeApi() {
    if (window.parent && window.parent !== window && window.parent.KairoTheme) {
      return window.parent.KairoTheme;
    }
    return window.KairoTheme;
  }

  function setCSSVariable(varName, value) {
    if (value) {
      document.documentElement.style.setProperty(varName, value);
    }
  }

  function getDefaultThemeModel() {
    return {
      fontFamily: "system-ui, -apple-system, sans-serif",
      fontSize: "14px",
      headingLg: "32px",
      headingSm: "20px",
      primaryColor: "#27ae60",
      secondaryColor: "#2980b9",
      accentColor: "#e74c3c",
      textColor: "#2c3e50",
      dashboardBgColor: "#ffffff",
      dashboardBgTile: false,
      dashboardBgOpacity: 100,
      clientIconRetina: false,
      labelPosition: "top",
      bgImageUrl: "",
      bgImageOpacity: 30,
      bgImageTile: false,
      unifiedCss: true
    };
  }

  // ==================== SECTION NAVIGATION ====================

  function showSection(sectionName) {
    // Hide all sections
    sections.forEach(section => {
      section.style.display = 'none';
      section.classList.remove('active');
    });

    // Show selected section
    const selected = document.querySelector(`[data-section="${sectionName}"][class*="theme-config-section"]`);
    if (selected) {
      selected.style.display = 'block';
      selected.classList.add('active');
    }

    // Update button styling
    sectionButtons.forEach(btn => {
      if (btn.dataset.section === sectionName && !btn.dataset.action) {
        btn.classList.add('active');
      } else if (!btn.dataset.action) {
        btn.classList.remove('active');
      }
    });
  }

  // ==================== FILE UPLOAD HANDLERS ====================

  function handleFileUpload(fileInput, previewEl) {
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const dataURL = event.target.result;
          previewEl.src = dataURL;
          previewEl.classList.add("show");
          sessionStorage.setItem(fileInput.dataset.clientIconFile || "bgFile", dataURL);
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // ==================== UPDATE DISPLAY VALUES ====================

  function updateDisplayValues() {
    if (fontSizeEl && fontSizeDisplay) {
      fontSizeDisplay.textContent = fontSizeEl.value;
    }
    if (headingLgEl && headingLgDisplay) {
      headingLgDisplay.textContent = headingLgEl.value;
    }
    if (headingSmEl && headingSmDisplay) {
      headingSmDisplay.textContent = headingSmEl.value;
    }
    if (dashboardBgOpacityEl && dashboardBgOpacityDisplay) {
      dashboardBgOpacityDisplay.textContent = dashboardBgOpacityEl.value;
    }
    if (bgImageOpacityEl && opacityDisplay) {
      opacityDisplay.textContent = bgImageOpacityEl.value;
    }
  }

  // ==================== SYNC UI TO MODEL ====================

  function syncUI(model) {
    if (!model) return;

    // Typography
    if (fontFamilyEl) fontFamilyEl.value = model.fontFamily || "system-ui, -apple-system, sans-serif";
    if (fontSizeEl) fontSizeEl.value = model.fontSize ? parseInt(model.fontSize) : 14;
    if (headingLgEl) headingLgEl.value = model.headingLg ? parseInt(model.headingLg) : 32;
    if (headingSmEl) headingSmEl.value = model.headingSm ? parseInt(model.headingSm) : 20;

    // Colors
    if (colorPrimaryEl) colorPrimaryEl.value = model.primaryColor || "#27ae60";
    if (colorSecondaryEl) colorSecondaryEl.value = model.secondaryColor || "#2980b9";
    if (colorAccentEl) colorAccentEl.value = model.accentColor || "#e74c3c";
    if (colorTextEl) colorTextEl.value = model.textColor || "#2c3e50";

    // Dashboard Background
    if (dashboardBgColorEl) dashboardBgColorEl.value = model.dashboardBgColor || "#ffffff";
    if (dashboardBgTileEl) dashboardBgTileEl.checked = model.dashboardBgTile || false;
    if (dashboardBgOpacityEl) dashboardBgOpacityEl.value = model.dashboardBgOpacity || 100;

    // Client Icon
    if (clientIconRetinaEl) clientIconRetinaEl.checked = model.clientIconRetina || false;

    // Label Position
    if (model.labelPosition && labelPositionEls.length > 0) {
      labelPositionEls.forEach(el => {
        el.checked = el.value === model.labelPosition;
      });
    }

    // Background Image
    if (bgImageUrlEl && model.bgImageUrl) bgImageUrlEl.value = model.bgImageUrl;
    if (bgImageOpacityEl && model.bgImageOpacity !== undefined) bgImageOpacityEl.value = model.bgImageOpacity;
    if (bgImageTileEl) bgImageTileEl.checked = model.bgImageTile || false;

    // General
    if (unifiedCssEl) unifiedCssEl.checked = model.unifiedCss !== false;

    updateDisplayValues();
  }

  // ==================== INITIALIZE ====================

  async function init() {
    const defaults = getDefaultThemeModel();
    const api = getThemeApi();

    // Load current theme if available
    let currentModel = defaults;
    if (api && typeof api.getThemeModel === "function") {
      const saved = api.getThemeModel();
      if (saved) {
        currentModel = { ...defaults, ...saved };
      }
    }

    // Sync UI to model
    syncUI(currentModel);

    // ==================== SIDEBAR NAVIGATION ====================
    sectionButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const section = btn.dataset.section;
        if (section && !btn.dataset.action) {
          showSection(section);
        }
      });
    });

    // ==================== FILE UPLOAD HANDLERS ====================
    if (dashboardBgFileEl) {
      handleFileUpload(dashboardBgFileEl, dashboardBgPreviewEl);
    }
    if (clientIconFileEl) {
      handleFileUpload(clientIconFileEl, clientIconPreviewEl);
    }

    // ==================== LIVE DISPLAY UPDATES ====================
    if (fontSizeEl) fontSizeEl.addEventListener("input", updateDisplayValues);
    if (headingLgEl) headingLgEl.addEventListener("input", updateDisplayValues);
    if (headingSmEl) headingSmEl.addEventListener("input", updateDisplayValues);
    if (dashboardBgOpacityEl) dashboardBgOpacityEl.addEventListener("input", updateDisplayValues);
    if (bgImageOpacityEl) bgImageOpacityEl.addEventListener("input", updateDisplayValues);

    // ==================== APPLY THEME BUTTON ====================
    if (applyThemeBtn) {
      applyThemeBtn.addEventListener("click", async () => {
        const themeApi = getThemeApi();
        if (!themeApi) {
          alert("Theme API not available");
          return;
        }

        const selectedLabel = Array.from(labelPositionEls).find(el => el.checked);

        const themeModel = {
          fontFamily: fontFamilyEl ? fontFamilyEl.value : undefined,
          fontSize: fontSizeEl ? (fontSizeEl.value + "px") : undefined,
          headingLg: headingLgEl ? (headingLgEl.value + "px") : undefined,
          headingSm: headingSmEl ? (headingSmEl.value + "px") : undefined,
          primaryColor: colorPrimaryEl ? colorPrimaryEl.value : undefined,
          secondaryColor: colorSecondaryEl ? colorSecondaryEl.value : undefined,
          accentColor: colorAccentEl ? colorAccentEl.value : undefined,
          textColor: colorTextEl ? colorTextEl.value : undefined,
          dashboardBgColor: dashboardBgColorEl ? dashboardBgColorEl.value : undefined,
          dashboardBgOpacity: dashboardBgOpacityEl ? parseInt(dashboardBgOpacityEl.value) : undefined,
          dashboardBgTile: dashboardBgTileEl ? dashboardBgTileEl.checked : undefined,
          clientIconRetina: clientIconRetinaEl ? clientIconRetinaEl.checked : undefined,
          labelPosition: selectedLabel ? selectedLabel.value : "top",
          bgImageUrl: bgImageUrlEl ? bgImageUrlEl.value : undefined,
          bgImageOpacity: bgImageOpacityEl ? parseInt(bgImageOpacityEl.value) : undefined,
          bgImageTile: bgImageTileEl ? bgImageTileEl.checked : undefined,
          unifiedCss: unifiedCssEl ? unifiedCssEl.checked : true
        };

        try {
          // Use local KairoTheme API
          if (typeof themeApi.setThemeModel === "function") {
            themeApi.setThemeModel(themeModel);
            alert("Theme settings applied successfully!");
            
            // Update CSS variables for immediate visual feedback
            setCSSVariable('--primary-color', themeModel.primaryColor);
            setCSSVariable('--secondary-color', themeModel.secondaryColor);
            setCSSVariable('--accent-color', themeModel.accentColor);
            setCSSVariable('--text-color', themeModel.textColor);
            setCSSVariable('--dashboard-bg', themeModel.dashboardBgColor);
          } else {
            alert("Theme API setThemeModel method not available");
          }
        } catch (error) {
          console.error("Theme apply error:", error);
          alert("Error applying theme: " + error.message);
        }
      });
    }

    // ==================== RESET BUTTON ====================
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        syncUI(defaults);
        const api = getThemeApi();
        if (api && typeof api.setThemeModel === "function") {
          api.setThemeModel(defaults);
        }
        alert("Theme reset to default");
      });
    }

    // ==================== CANCEL BUTTON ====================
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        if (window.parent && window.parent !== window) {
          const modal = window.parent.bootstrap?.Modal.getInstance(
            window.parent.document.getElementById("themeConfigurationModal")
          );
          if (modal) modal.hide();
        }
      });
    }

    // Show first section by default
    showSection('typography');
  }

  // Initialize on DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

