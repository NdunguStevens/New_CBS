(function (global) {
  if (global.__LoanRateChangeLoaded) {
    console.warn("loan-rate-change.js already loaded; skipping duplicate execution.");
    return;
  }
  global.__LoanRateChangeLoaded = true;

  const formatMoney = (value) => {
    const number = Number(value);
    if (Number.isNaN(number)) return "";
    return number.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  function initEmbeddedState() {
    try {
      if (global.self !== global.top) {
        document.body.classList.add("lrc-embedded");
      }
    } catch {
      document.body.classList.add("lrc-embedded");
    }
  }

  function initLoanRateChange() {
    const form = document.getElementById("loanRateChangeForm");
    if (!form) return;

    const panels = {
      current: form.querySelector('[data-tab-panel="current"]'),
      next: form.querySelector('[data-tab-panel="new"]')
    };

    const setTab = (tabKey) => {
      const isCurrent = tabKey === "current";

      form.querySelectorAll("[data-tab]").forEach((btn) => {
        const active = btn.getAttribute("data-tab") === tabKey;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      panels.current?.classList.toggle("d-none", !isCurrent);
      panels.next?.classList.toggle("d-none", isCurrent);
    };

    const seedBTS = () => {
      const bts = {
        BTSLoanAmount: 0,
        BTSProductID: "LN",
        BTSMaturityDate: "",
        BTSCurrentInterestRate: "",
        BTSOutstandingPrincipal: 0,
        BTSOverduePrincipal: 0,
        BTSOverdueInterest: 0,
        BTSCurrentInstallment: 0,
        BTSTotalTerm: "",
        BTSBalanceTerm: "",
        BTSStatus: ""
      };

      Object.entries(bts).forEach(([name, value]) => {
        const el = form.elements[name];
        if (!el) return;
        if (typeof value === "number") {
          el.value = value ? formatMoney(value) : "";
        } else {
          el.value = String(value ?? "");
        }
      });
    };

    const hookEvents = () => {
      form.querySelectorAll("[data-lookup]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const kind = btn.getAttribute("data-lookup");
          alert(`Lookup (${kind}) not wired yet.`);
        });
      });

      form.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => setTab(btn.getAttribute("data-tab")));
      });

      const viewBtn = form.querySelector("[data-action='view']");
      viewBtn?.addEventListener("click", () => {
        alert("View (prototype). Enter identifiers then hook API.");
      });
    };

    initEmbeddedState();
    hookEvents();
    seedBTS();
    setTab("current");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLoanRateChange);
  } else {
    initLoanRateChange();
  }
})(window);
