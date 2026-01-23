(function () {
  // Note: Dependencies loaded by loan-maintenance.js
  
  function initBehindTheSceneTabs() {
    const tabButtons = Array.from(document.querySelectorAll("[data-lm-tab]"));
    const panels = Array.from(document.querySelectorAll("[data-lm-tabpanel]"));
    if (tabButtons.length === 0 || panels.length === 0) return;

    const panelsContainer = document.querySelector(".lm-bts-panels");

    function computeStablePanelHeight() {
      if (!panelsContainer) return;

      // Temporarily show all panels to measure their natural heights.
      const prior = panels.map((p) => ({
        panel: p,
        hidden: p.hasAttribute("hidden"),
        style: p.getAttribute("style")
      }));

      panels.forEach((p) => p.removeAttribute("hidden"));

      // Force reflow before measuring.
      // eslint-disable-next-line no-unused-expressions
      panelsContainer.offsetHeight;

      const heights = panels.map((p) => p.scrollHeight);
      const maxHeight = Math.max(0, ...heights);

      if (maxHeight > 0) {
        panelsContainer.style.minHeight = `${maxHeight}px`;
      }

      // Restore original hidden states/styles.
      prior.forEach(({ panel, hidden, style }) => {
        if (hidden) panel.setAttribute("hidden", "");
        else panel.removeAttribute("hidden");

        if (style == null) panel.removeAttribute("style");
        else panel.setAttribute("style", style);
      });
    }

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
    computeStablePanelHeight();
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
