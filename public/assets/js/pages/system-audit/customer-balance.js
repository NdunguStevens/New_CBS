(async function () {
  const global = window;
  const { ServiceLoader } = global;

  if (!ServiceLoader) {
    console.error('[CustomerBalance] ServiceLoader missing. Did you include services/shared/serviceLoader.js?');
    return;
  }

  await ServiceLoader.loadCore();
  await ServiceLoader.loadCustomerBalanceService();
  await ServiceLoader.loadSystemBranchesService();

  const CustomerBalanceService = global.CustomerBalanceService;
  const SystemBranchesService = global.SystemBranchesService;

  const LOG_PREFIX = '[CustomerBalance]';

  // Global parameter (NOT the same as BranchID)
  const BANK_ID = '00';

  const gridState = {
    allRows: [],
    filteredRows: [],
    query: '',
    pageSize: 10,
    pageIndex: 0
  };

  const branchLookupState = {
    rows: null,
    loadingPromise: null
  };

  function getOperatorId() {
    try {
      const session = global.AuthService?.getSession?.();
      return session?.operatorId || session?.operatorID || session?.name || 'web_portal';
    } catch {
      return 'web_portal';
    }
  }

  function readValue(id) {
    const el = document.getElementById(id);
    return el?.value?.trim?.() || '';
  }

  function setValue(id, value) {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = value == null ? '' : String(value);
  }

  function setBranchName(value) {
    // Support both IDs: user asked branchNameid, HTML currently uses branchNameID.
    const el = document.getElementById('branchNameID') || document.getElementById('branchNameid');
    if (!el) return;
    el.value = value == null ? '' : String(value);
  }

  function setDisabled(selectorOrEl, disabled) {
    const el = typeof selectorOrEl === 'string' ? document.querySelector(selectorOrEl) : selectorOrEl;
    if (el) el.disabled = !!disabled;
  }

  function syncAllProductsUI() {
    const allProductsCheckbox = document.getElementById('allProducts');
    const productIdInput = document.getElementById('productId');
    const productSearchButton = document.querySelector('[data-role="product-search"]');
    if (!allProductsCheckbox || !productIdInput) return;

    const isAll = !!allProductsCheckbox.checked;
    productIdInput.disabled = isAll;
    if (productSearchButton) productSearchButton.disabled = isAll;
    if (isAll) productIdInput.value = '';
  }

  function parseYear(value) {
    // Accept "2025" or "2024,2025"; send first year for now.
    const token = String(value || '').split(',')[0].trim();
    if (!token) return '';
    const num = Number(token);
    return Number.isFinite(num) ? num : token;
  }

  function normalizeRows(result) {
    const data = result?.data;
    if (Array.isArray(data)) return data;

    // CoreApi.normalizeResponse can return full payload for multi-details responses.
    // For Customer Balance, Details01 contains the grid rows; Details is metadata.
    if (data && Array.isArray(data.Details01)) {
      console.log(`${LOG_PREFIX} Using data.Details01 for grid rows`);
      return data.Details01;
    }
    if (data && Array.isArray(data.Details02)) {
      console.log(`${LOG_PREFIX} Using data.Details02 for grid rows`);
      return data.Details02;
    }
    if (data && Array.isArray(data.Details)) {
      console.log(`${LOG_PREFIX} Using data.Details for grid rows (fallback)`);
      return data.Details;
    }

    if (Array.isArray(result?.Details01)) {
      console.log(`${LOG_PREFIX} Using result.Details01 for grid rows`);
      return result.Details01;
    }
    if (Array.isArray(result?.Details)) {
      console.log(`${LOG_PREFIX} Using result.Details for grid rows (fallback)`);
      return result.Details;
    }
    return [];
  }

  function renderTable(rows) {
    const tbody = document.querySelector('.data-table tbody');
    if (!tbody) return;

    if (!rows || rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="no-records">No records to display.</td></tr>';
      return;
    }

    const safe = (v) => (v == null ? '' : String(v));

    const pickByKey = (row, candidates = []) => {
      for (const key of candidates) {
        if (row && Object.prototype.hasOwnProperty.call(row, key) && row[key] != null && row[key] !== '') {
          return row[key];
        }
      }
      return '';
    };

    const pickByKeyRegex = (row, regex) => {
      if (!row) return '';
      for (const key of Object.keys(row)) {
        if (regex.test(key) && row[key] != null && row[key] !== '') return row[key];
      }
      return '';
    };

    tbody.innerHTML = rows
      .map((row) => {
        const accountId = safe(
          pickByKey(row, ['AccountID', 'AccountId', 'accountId', 'accountID', 'AcctID', 'AcctId', 'AccountNo', 'AccountNumber']) ||
          pickByKeyRegex(row, /(account).*id/i)
        );

        const name = safe(
          pickByKey(row, ['Name', 'CustomerName', 'Customer', 'AccountName', 'ClientName', 'Client']) ||
          pickByKeyRegex(row, /(name)$/i)
        );

        const prevBal = safe(
          pickByKey(row, ['PreviousBalance', 'PrevBalance', 'OldBalance', 'PrevBal', 'OpeningBalance', 'BalanceBefore']) ||
          pickByKeyRegex(row, /(prev|previous|old|opening).*bal/i)
        );

        const newBal = safe(
          pickByKey(row, ['NewBalance', 'CurrentBalance', 'Balance', 'NewBal', 'ClosingBalance', 'BalanceAfter']) ||
          pickByKeyRegex(row, /(new|current|closing).*bal/i)
        );

        const diff = safe(
          pickByKey(row, ['Differences', 'Difference', 'Diff', 'Variance']) ||
          pickByKeyRegex(row, /(diff|variance)/i)
        );

        const debugJson = (() => {
          try {
            return JSON.stringify(row);
          } catch {
            return '';
          }
        })();

        return `
          <tr>
            <td class="checkbox-col"><input type="checkbox"></td>
            <td title='${debugJson.replace(/'/g, '&apos;')}'>${accountId}</td>
            <td title='${debugJson.replace(/'/g, '&apos;')}'>${name}</td>
            <td title='${debugJson.replace(/'/g, '&apos;')}'>${prevBal}</td>
            <td title='${debugJson.replace(/'/g, '&apos;')}'>${newBal}</td>
            <td title='${debugJson.replace(/'/g, '&apos;')}'>${diff}</td>
          </tr>`;
      })
      .join('');
  }

  function getGridEls() {
    return {
      search: document.querySelector('[data-role="grid-search"]'),
      pageSize: document.querySelector('[data-role="page-size"]'),
      prev: document.querySelector('[data-role="page-prev"]'),
      next: document.querySelector('[data-role="page-next"]'),
      info: document.querySelector('[data-role="page-info"]')
    };
  }

  function rowToSearchText(row) {
    if (!row || typeof row !== 'object') return '';
    try {
      return Object.values(row)
        .map((v) => {
          if (v == null) return '';
          if (typeof v === 'string') return v;
          if (typeof v === 'number' || typeof v === 'boolean') return String(v);
          return '';
        })
        .join(' ')
        .toLowerCase();
    } catch {
      return '';
    }
  }

  function applyGridFilter() {
    const q = String(gridState.query || '').trim().toLowerCase();
    if (!q) {
      gridState.filteredRows = Array.isArray(gridState.allRows) ? gridState.allRows.slice() : [];
      return;
    }
    gridState.filteredRows = (gridState.allRows || []).filter((r) => rowToSearchText(r).includes(q));
  }

  function getTotalPages() {
    const size = Number(gridState.pageSize) || 10;
    const total = gridState.filteredRows?.length || 0;
    return Math.max(1, Math.ceil(total / size));
  }

  function renderGrid() {
    applyGridFilter();

    const total = gridState.filteredRows?.length || 0;
    const size = Number(gridState.pageSize) || 10;
    const pages = getTotalPages();
    const pageIndex = Math.min(Math.max(0, gridState.pageIndex), pages - 1);
    gridState.pageIndex = pageIndex;

    const start = pageIndex * size;
    const end = start + size;
    const pageRows = (gridState.filteredRows || []).slice(start, end);

    renderTable(pageRows);

    const els = getGridEls();
    if (els.info) els.info.textContent = `Page ${pageIndex + 1} of ${pages} (${total} rows)`;
    if (els.prev) els.prev.disabled = pageIndex <= 0;
    if (els.next) els.next.disabled = pageIndex >= pages - 1;
  }

  function setGridRows(rows) {
    gridState.allRows = Array.isArray(rows) ? rows : [];
    gridState.pageIndex = 0;
    renderGrid();
  }

  function renderLoading() {
    const tbody = document.querySelector('.data-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" class="no-records">Loading...</td></tr>';
  }

  function normalizeFirstRow(result) {
    const data = result?.data;
    const pick = (arr) => (Array.isArray(arr) && arr.length ? arr[0] : null);

    if (Array.isArray(data)) return pick(data);
    if (data && Array.isArray(data.Details01)) return pick(data.Details01);
    if (data && Array.isArray(data.Details)) return pick(data.Details);
    if (Array.isArray(result?.Details01)) return pick(result.Details01);
    if (Array.isArray(result?.Details)) return pick(result.Details);
    return null;
  }

  function normalizeBranchRows(result) {
    const data = result?.data;
    if (Array.isArray(data)) return data;

    // Prefer Details01 if present
    if (data && Array.isArray(data.Details01)) return data.Details01;
    if (data && Array.isArray(data.Details)) return data.Details;
    if (Array.isArray(result?.Details01)) return result.Details01;
    if (Array.isArray(result?.Details)) return result.Details;
    return [];
  }

  function findBranchRowById(rows, branchId) {
    const wanted = String(branchId || '').trim();
    if (!wanted) return null;
    const candidates = ['BranchID', 'BranchId', 'OurBranchID', 'OurBranchId', 'BranchCode', 'Code', 'ID', 'Id'];

    for (const row of rows || []) {
      for (const key of candidates) {
        if (row && row[key] != null && String(row[key]).trim() === wanted) return row;
      }
      // fallback: try any key matching branch.*id
      if (row) {
        for (const key of Object.keys(row)) {
          if (/(branch).*id/i.test(key) && row[key] != null && String(row[key]).trim() === wanted) return row;
        }
      }
    }
    return null;
  }

  function extractBranchName(row) {
    if (!row) return '';
    return (
      row.BranchName ??
      row.Branch ??
      row.BankName ??
      row.Name ??
      row.OurBranchName ??
      row.OurBranch ??
      ''
    );
  }

  async function fetchBranchName() {
    const branchId = readValue('branchId');
    if (!branchId) {
      setBranchName('');
      return;
    }
    if (!SystemBranchesService?.searchSystemBranches) {
      console.warn(`${LOG_PREFIX} SystemBranchesService not loaded; cannot lookup branch name.`);
      return;
    }

    // Load/cached branch list for the global BANK_ID, then map BranchID -> BranchName.
    if (!branchLookupState.rows) {
      if (!branchLookupState.loadingPromise) {
        console.groupCollapsed(`${LOG_PREFIX} Branch list -> dbo.pc_SearchSystemBranches`);
        console.log('BankID (global)', BANK_ID);
        branchLookupState.loadingPromise = SystemBranchesService
          .searchSystemBranches({ BankID: BANK_ID })
          .then((result) => {
            console.log('Raw result', result);
            if (!result?.success) {
              console.error(`${LOG_PREFIX} Branch list fetch failed`, result);
              return [];
            }
            const rows = normalizeBranchRows(result);
            console.log(`${LOG_PREFIX} Branch list rows`, rows?.length ?? 0);
            return rows;
          })
          .catch((err) => {
            console.error(`${LOG_PREFIX} Branch list fetch error`, err);
            return [];
          })
          .finally(() => {
            console.groupEnd();
          });
      }

      branchLookupState.rows = await branchLookupState.loadingPromise;
      branchLookupState.loadingPromise = null;
    }

    console.groupCollapsed(`${LOG_PREFIX} BranchID -> BranchName mapping`);
    console.log('BranchID (typed)', branchId);
    console.log('BankID (global)', BANK_ID);

    const row = findBranchRowById(branchLookupState.rows, branchId);
    const name = extractBranchName(row);
    console.log('Resolved BranchName', name || '(empty)', row);
    setBranchName(name);
    console.groupEnd();
  }

  async function fetchCustomerBalance() {
    if (!CustomerBalanceService?.getCustomerBalance) {
      console.error(`${LOG_PREFIX} CustomerBalanceService not loaded.`);
      return;
    }

    const requestData = {
        OurBranchID: readValue('branchId'),
        ProductID: document.getElementById('allProducts')?.checked ? null: readValue('productId'),
        Year: parseYear(readValue('years')), 
        Mode:'V',
        Status: '1',
        OperatorID: getOperatorId()
    };

    renderLoading();

    console.groupCollapsed(`${LOG_PREFIX} Process -> dbo.ch_AccountBalance`);
    console.log('RequestData', requestData);

    const result = await CustomerBalanceService.getCustomerBalance(requestData);

    console.log('Raw result', result);
    if (!result?.success) {
      console.error(`${LOG_PREFIX} Request failed`, result);
      console.groupEnd();
      renderTable([]);
      return;
    }

    const rows = normalizeRows(result);
    console.log('Rows length', rows?.length ?? 0);
    if (Array.isArray(rows) && rows.length) {
      try {
        console.table(rows.slice(0, 20));
      } catch {
        // ignore
      }
    }
    console.groupEnd();
    setGridRows(rows);
  }

  function bind() {
    // Grid controls
    const gridEls = getGridEls();
    if (gridEls.pageSize && gridEls.pageSize.dataset.cbBound !== '1') {
      gridEls.pageSize.dataset.cbBound = '1';
      gridEls.pageSize.addEventListener('change', () => {
        const value = Number(gridEls.pageSize.value) || 10;
        gridState.pageSize = value;
        gridState.pageIndex = 0;
        renderGrid();
      });
    }

    if (gridEls.search && gridEls.search.dataset.cbBound !== '1') {
      gridEls.search.dataset.cbBound = '1';
      gridEls.search.addEventListener('input', () => {
        gridState.query = gridEls.search.value || '';
        gridState.pageIndex = 0;
        renderGrid();
      });
    }

    if (gridEls.prev && gridEls.prev.dataset.cbBound !== '1') {
      gridEls.prev.dataset.cbBound = '1';
      gridEls.prev.addEventListener('click', (e) => {
        e.preventDefault();
        gridState.pageIndex = Math.max(0, gridState.pageIndex - 1);
        renderGrid();
      });
    }

    if (gridEls.next && gridEls.next.dataset.cbBound !== '1') {
      gridEls.next.dataset.cbBound = '1';
      gridEls.next.addEventListener('click', (e) => {
        e.preventDefault();
        gridState.pageIndex = gridState.pageIndex + 1;
        renderGrid();
      });
    }

    const branchIdInput = document.getElementById('branchId');
    if (branchIdInput && branchIdInput.dataset.cbBound !== '1') {
      // Note: this dataset flag is shared with other bindings; keep as-is.
      branchIdInput.dataset.cbBound = '1';
      branchIdInput.addEventListener('blur', () => {
        console.log(`${LOG_PREFIX} BranchID blur -> lookup`);
        fetchBranchName();
      });
    }

    const allProductsCheckbox = document.getElementById('allProducts');
    if (allProductsCheckbox && allProductsCheckbox.dataset.cbBound !== '1') {
      allProductsCheckbox.dataset.cbBound = '1';
      allProductsCheckbox.addEventListener('change', syncAllProductsUI);
    }

    // Sidebar Process button
    const processBtn = document.querySelector('[data-role="process"]');
    if (processBtn && processBtn.dataset.cbBound !== '1') {
      processBtn.dataset.cbBound = '1';
      processBtn.addEventListener('click', (e) => {
        e.preventDefault();
        console.log(`${LOG_PREFIX} Process clicked`);
        fetchCustomerBalance();
      });
    }

    // keep product controls in sync on load
    syncAllProductsUI();

    // initialize grid meta
    renderGrid();
  }

  bind();
})();
