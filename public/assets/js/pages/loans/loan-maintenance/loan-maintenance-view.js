(function () {
  // Note: Dependencies loaded by loan-maintenance.js
  
  function initBehindTheSceneTabs() {
    const tabButtons = Array.from(document.querySelectorAll("[data-lm-tab]"));
    const panels = Array.from(document.querySelectorAll("[data-lm-tabpanel]"));
    if (tabButtons.length === 0 || panels.length === 0) return;

    function showTab(key) {
      panels.forEach((panel) => {
        const isTarget = panel.getAttribute("data-lm-tabpanel") === key;
        panel.toggleAttribute("hidden", !isTarget);
      });

      tabButtons.forEach((button) => {
        const isActive = button.getAttribute("data-lm-tab") === key;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-selected", isActive ? "true" : "false");
      });
    }

    tabButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.getAttribute("data-lm-tab");
        if (!key) return;
        showTab(key);
      });
    });

    const active = tabButtons.find((b) => b.classList.contains("active"));
    showTab(active?.getAttribute("data-lm-tab") || "current-status");
  }

  function init() {
    initBehindTheSceneTabs();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
