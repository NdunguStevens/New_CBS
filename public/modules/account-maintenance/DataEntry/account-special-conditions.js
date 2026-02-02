(function () {
  var state = {
    rows: [],
    original: [],
    editing: false
  };

  function postClose() {
    try {
      window.parent.postMessage({ type: 'accountMaintenanceChildClose' }, '*');
    } catch (_) {
      // ignore
    }
  }

  function setMinimized(isMinimized) {
    var root = document.querySelector('[data-sc-window]');
    if (!root) return;
    root.classList.toggle('sc-window--minimized', Boolean(isMinimized));
  }

  function doRefresh() {
    loadConditions();
  }

  function showMessage(text) {
    var bar = document.getElementById('messageBar');
    if (!bar) return;
    var span = bar.querySelector('span');
    if (span) span.textContent = text;
    bar.classList.remove('hide');
    setTimeout(function () {
      bar.classList.add('hide');
    }, 3500);
  }

  function showLoader(show) {
    var overlay = document.getElementById('loadingOverlay');
    if (!overlay) return;
    overlay.hidden = !show;
  }

  function getContext() {
    var parentState = (window.parent && window.parent.AccountMaintenanceState) || {};
    return {
      AccountID: (parentState.AccountID || '').trim(),
      OurBranchID: (parentState.OurBranchID || '').trim(),
      OperatorID: (parentState.OperatorID || '').trim()
    };
  }

  function parseResponse(resp) {
    var candidates = [];
    if (resp && typeof resp === 'object') {
      if (Array.isArray(resp)) candidates.push(resp);
      if (resp.Data) candidates.push(resp.Data);
      ['Details', 'Conditions', 'Table', 'Result', 'rows', 'Rows', 'Details01'].forEach(function (key) {
        if (resp[key]) candidates.push(resp[key]);
        if (resp.Data && resp.Data[key]) candidates.push(resp.Data[key]);
      });
    }

    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (Array.isArray(c) && c.length) return c;
    }
    return [];
  }

  function normalizeRows(raw) {
    return (raw || []).map(function (row, idx) {
      var applyVal = row.Apply || row.apply || row.IsApplied || row.Flag;
      return {
        id: row.ConditionID || row.ID || row.Id || idx,
        apply: applyVal === true || applyVal === 'Y' || applyVal === 1 || applyVal === '1',
        description: row.Description || row.Desc || row.ConditionDescription || row.Condition || row.Title || '',
        setLabel: row.Set || row.SetLabel || row.Label || row.Code || '',
        value: row.Value || row.Amount || row.InputValue || row.Days || row.Rate || ''
      };
    });
  }

  function renderRows() {
    var tbody = document.querySelector('#conditionsGrid tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (!state.rows.length) {
      var empty = document.createElement('tr');
      empty.className = 'de-table__empty';
      empty.innerHTML = '<td colspan="4">No records to display.</td>';
      tbody.appendChild(empty);
      document.getElementById('recordCount').textContent = '0 records';
      return;
    }

    state.rows.forEach(function (row, idx) {
      var tr = document.createElement('tr');

      var tdApply = document.createElement('td');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!row.apply;
      cb.disabled = !state.editing;
      cb.className = 'am-checkbox';
      cb.addEventListener('change', function () {
        row.apply = cb.checked;
      });
      tdApply.appendChild(cb);
      tr.appendChild(tdApply);

      var tdDesc = document.createElement('td');
      tdDesc.textContent = row.description || '';
      tr.appendChild(tdDesc);

      var tdSet = document.createElement('td');
      tdSet.textContent = row.setLabel || '';
      tr.appendChild(tdSet);

      var tdValue = document.createElement('td');
      var hasInput = (row.setLabel || '').length > 0;
      if (hasInput) {
        var input = document.createElement('input');
        input.type = 'text';
        input.value = row.value || '';
        input.disabled = !state.editing;
        input.className = 'de-input am-input';
        input.addEventListener('input', function () {
          row.value = input.value;
        });
        tdValue.appendChild(input);
      } else {
        tdValue.textContent = row.value || '';
      }
      tr.appendChild(tdValue);

      tbody.appendChild(tr);
    });

    document.getElementById('recordCount').textContent = state.rows.length + ' record' + (state.rows.length === 1 ? '' : 's');
  }

  function setEditing(on) {
    state.editing = on;
    var btnEdit = document.querySelector('[data-sc-edit]');
    var btnSave = document.querySelector('[data-sc-save]');
    var btnCancel = document.querySelector('[data-sc-cancel]');
    if (btnEdit) btnEdit.disabled = on;
    if (btnSave) btnSave.disabled = !on;
    if (btnCancel) btnCancel.disabled = !on;
    renderRows();
  }

  function buildSavePayload() {
    var ctx = getContext();
    var detailRecords = state.rows.map(function (row) {
      return {
        ConditionID: row.id,
        Apply: row.apply ? 'Y' : 'N',
        Value: row.value || ''
      };
    });

    return {
      OurBranchID: ctx.OurBranchID,
      AccountID: ctx.AccountID,
      OperatorID: ctx.OperatorID,
      DetailRecords: detailRecords
    };
  }

  function wireTitleBar() {
    var btnClose = document.querySelector('[data-sc-close]');
    var btnRefresh = document.querySelector('[data-sc-refresh]');

    if (btnClose) btnClose.addEventListener('click', postClose);

    if (btnRefresh) btnRefresh.addEventListener('click', function (e) {
      e.preventDefault();
      doRefresh();
    });
  }

  function wireButtons() {
    var btnBack = document.querySelector('[data-sc-back]');
    if (btnBack) btnBack.addEventListener('click', postClose);

    var btnView = document.querySelector('[data-action="view"]');
    if (btnView) btnView.addEventListener('click', loadConditions);

    var btnEdit = document.querySelector('[data-sc-edit]');
    if (btnEdit) btnEdit.addEventListener('click', function () { setEditing(true); });

    var btnCancel = document.querySelector('[data-sc-cancel]');
    if (btnCancel) btnCancel.addEventListener('click', function () {
      state.rows = state.original.map(function (r) { return Object.assign({}, r); });
      setEditing(false);
      renderRows();
    });

    var btnSave = document.querySelector('[data-sc-save]');
    if (btnSave) btnSave.addEventListener('click', saveConditions);

    var btnClose = document.querySelector('[data-action="close"]');
    if (btnClose) btnClose.addEventListener('click', postClose);
  }

  async function loadConditions() {
    var ctx = getContext();
    if (!ctx.AccountID || !ctx.OurBranchID || !ctx.OperatorID) {
      showMessage('Load an account to view special conditions.');
      return;
    }

    var service = window.AccountService;
    if (!service || typeof service.getAccountSpecialConditions !== 'function') {
      showMessage('Account service not available.');
      return;
    }

    showLoader(true);
    var timeoutMs = 12000;
    var timeoutPromise = new Promise(function (_, reject) {
      setTimeout(function () { reject(new Error('timeout')); }, timeoutMs);
    });

    try {
      var payload = {
        OurBranchID: ctx.OurBranchID,
        AccountID: ctx.AccountID,
        OperatorID: ctx.OperatorID
      };

      var resp = await Promise.race([
        service.getAccountSpecialConditions(payload),
        timeoutPromise
      ]);

      var raw = parseResponse(resp);
      state.rows = normalizeRows(raw);
      state.original = state.rows.map(function (r) { return Object.assign({}, r); });
      setEditing(false);
      renderRows();

      if (resp && resp.MakerID) document.getElementById('MakerID').textContent = resp.MakerID;
      if (resp && resp.MakerDT) document.getElementById('MakerDT').textContent = resp.MakerDT;
      if (resp && resp.ModifierID) document.getElementById('ModifierID').textContent = resp.ModifierID;
      if (resp && resp.ModifierDT) document.getElementById('ModifierDT').textContent = resp.ModifierDT;
    } catch (err) {
      console.error('[SpecialConditions] load failed', err);
      showMessage(err && err.message === 'timeout' ? 'Request timed out. Please try again.' : 'Unable to load special conditions.');
    } finally {
      showLoader(false);
    }
  }

  async function saveConditions() {
    var ctx = getContext();
    if (!ctx.AccountID || !ctx.OurBranchID) {
      showMessage('Load an account before saving.');
      return;
    }

    var payload = buildSavePayload();
    showLoader(true);
    try {
      await AccountService.editAccountSpecialConditions(payload);
      showMessage('Special conditions saved.');
      state.original = state.rows.map(function (r) { return Object.assign({}, r); });
      setEditing(false);
    } catch (err) {
      console.error('[SpecialConditions] save failed', err);
      showMessage('Save failed.');
    } finally {
      showLoader(false);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireTitleBar();
    wireButtons();
    loadConditions();
  });
})();
