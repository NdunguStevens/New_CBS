/* global bootstrap */

(() => {
  const form = document.getElementById('scr-form');
  if (!form) return;

  const toastEl = document.getElementById('scrToast');

  const state = {
    mode: 'view', // view | add | edit
    dirty: false,
    hasData: false,
    docMode: 'view'
  };

  function showToast(message, type = 'info') {
    if (!toastEl) return;
    toastEl.classList.remove('d-none', 'alert-info', 'alert-success', 'alert-warning', 'alert-danger');
    toastEl.classList.add(`alert-${type}`);
    toastEl.textContent = message;

    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => {
      toastEl.classList.add('d-none');
    }, 2500);
  }

  function setEditable(enabled) {
    const editable = form.querySelectorAll('[data-editable="true"]');
    editable.forEach((el) => {
      if (el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
        el.disabled = !enabled;
        el.readOnly = !enabled && el.tagName === 'INPUT' && el.type !== 'checkbox' && el.type !== 'radio';
      }
    });

    const docActions = form.querySelectorAll('[data-scr-doc-action]');
    docActions.forEach((btn) => {
      btn.disabled = !enabled;
    });

    const lookups = form.querySelectorAll('[data-lookup]');
    lookups.forEach((btn) => {
      btn.disabled = !enabled;
    });

    const browse = form.querySelector('[data-scr-browse-image]');
    if (browse) browse.disabled = !enabled;
  }

  function setButtons() {
    const q = (sel) => form.querySelector(sel);

    const btnView = q('[data-scr-action="view"]');
    const btnAdd = q('[data-scr-action="add"]');
    const btnEdit = q('[data-scr-action="edit"]');
    const btnDelete = q('[data-scr-action="delete"]');
    const btnSave = q('[data-scr-action="save"]');
    const btnCancel = q('[data-scr-action="cancel"]');
    const btnShowImage = q('[data-scr-action="show-image"]');

    const approve = q('[data-scr-workflow="approve"]');
    const reject = q('[data-scr-workflow="reject"]');

    const docNew = q('[data-scr-doc-action="new"]');
    const docAlter = q('[data-scr-doc-action="alter"]');
    const docRemove = q('[data-scr-doc-action="remove"]');
    const docUpdate = q('[data-scr-doc-action="update"]');
    const docClear = q('[data-scr-doc-action="clear"]');

    // Disable everything by default (LC-Banks style)
    [
      btnView,
      btnAdd,
      btnEdit,
      btnDelete,
      btnSave,
      btnCancel,
      btnShowImage,
      approve,
      reject,
      docNew,
      docAlter,
      docRemove,
      docUpdate,
      docClear
    ].forEach((btn) => {
      if (btn) btn.disabled = true;
    });

    const editing = state.mode === 'edit' || state.mode === 'add';

    if (state.mode === 'view') {
      // View mode: if data is loaded, enable workflow + edit/delete/cancel; otherwise allow view/add/cancel to start.
      if (state.hasData) {
        if (btnEdit) btnEdit.disabled = false;
        if (btnDelete) btnDelete.disabled = false;
        if (btnCancel) btnCancel.disabled = false;
        if (approve) approve.disabled = false;
        if (reject) reject.disabled = false;
      } else {
        if (btnView) btnView.disabled = false;
        if (btnAdd) btnAdd.disabled = false;
        if (btnCancel) btnCancel.disabled = false;
      }
      return;
    }

    // Add/Edit: lock to Save/Cancel only
    if (btnSave) btnSave.disabled = !editing;
    if (btnCancel) btnCancel.disabled = !editing;

    // Documents toolbar follows LC-Banks mini-state
    setDocButtons(docNew, docAlter, docRemove, docUpdate, docClear, editing);
  }

  function docTableHasRecords() {
    const tbody = form.querySelector('[data-scr-doc-table] tbody');
    if (!tbody) return false;
    const firstRow = tbody.querySelector('tr');
    if (!firstRow) return false;
    const firstCell = firstRow.querySelector('td');
    // If the first row is the placeholder with colspan, treat as no data
    return !(firstCell && firstCell.hasAttribute('colspan'));
  }

  function setDocButtons(docNew, docAlter, docRemove, docUpdate, docClear, editing) {
    const hasRows = docTableHasRecords();
    const mode = state.docMode;

    // Default all disabled
    [docNew, docAlter, docRemove, docUpdate, docClear].forEach((btn) => {
      if (btn) btn.disabled = true;
    });

    if (editing) {
      // While main form is in add/edit, allow new/update/clear similar to LC add mode
      if (docNew) docNew.disabled = false;
      if (docUpdate) docUpdate.disabled = false;
      if (docClear) docClear.disabled = false;
      return;
    }

    if (mode === 'alter') {
      if (docUpdate) docUpdate.disabled = false;
      if (docClear) docClear.disabled = false;
      if (docRemove) docRemove.disabled = false;
      return;
    }

    // View mode: enable based on whether rows exist
    if (hasRows) {
      if (docNew) docNew.disabled = false;
      if (docAlter) docAlter.disabled = false;
      if (docRemove) docRemove.disabled = false;
      if (docClear) docClear.disabled = false;
    } else {
      if (docNew) docNew.disabled = false;
      if (docClear) docClear.disabled = false;
    }
  }

  function setMode(mode) {
    state.mode = mode;
    state.dirty = false;
    if (mode === 'add') state.hasData = false;
    setEditable(mode === 'add' || mode === 'edit');
    setButtons();

    if (mode === 'view') showToast('View mode.', 'info');
    if (mode === 'add') showToast('Add mode: enter details then Save.', 'success');
    if (mode === 'edit') showToast('Edit mode: update details then Save.', 'warning');
  }

  function validateRequired() {
    const required = form.querySelectorAll('[required]');
    let ok = true;

    required.forEach((el) => {
      const value = (el.value || '').trim();
      const valid = value.length > 0;

      el.classList.toggle('is-invalid', !valid);
      el.classList.toggle('is-valid', valid);

      if (!valid) ok = false;
    });

    return ok;
  }

  function clearValidation() {
    const fields = form.querySelectorAll('.is-valid, .is-invalid');
    fields.forEach((el) => {
      el.classList.remove('is-valid', 'is-invalid');
    });
  }

  function handleAction(action) {
    switch (action) {
      case 'view': {
        clearValidation();
        setMode('view');
        fetchContractRegistration();
        break;
      }
      case 'add':
        clearValidation();
        setMode('add');
        break;
      case 'edit':
        clearValidation();
        setMode('edit');
        break;
      case 'delete':
        showToast('Delete not wired in prototype.', 'warning');
        break;
      case 'save': {
        const ok = validateRequired();
        if (!ok) {
          showToast('Please fill required fields.', 'danger');
          return;
        }
        if (state.mode !== 'add' && state.mode !== 'edit') {
          showToast('Nothing to save in view mode. Use Add/Edit first.', 'warning');
          return;
        }
        saveContractRegistration();
        break;
      }
      case 'cancel':
        clearValidation();
        try {
          form.reset();
        } catch {
          // ignore
        }
        state.hasData = false;
        setMode('view');
        break;
      case 'show-image':
        showToast('No image configured.', 'info');
        break;
      default:
        break;
    }
  }

  function wireDocToolbar() {
    const docNew = form.querySelector('[data-scr-doc-action="new"]');
    const docAlter = form.querySelector('[data-scr-doc-action="alter"]');
    const docRemove = form.querySelector('[data-scr-doc-action="remove"]');
    const docUpdate = form.querySelector('[data-scr-doc-action="update"]');
    const docClear = form.querySelector('[data-scr-doc-action="clear"]');

    const tbody = form.querySelector('[data-scr-doc-table] tbody');

    const clearDocForm = () => {
      ['DocumentID', 'DocumentName', 'NoOfOriginal', 'NoOfCopy', 'DocumentAmount', 'DocumentCurrencyID', 'DocumentCurrencyName', 'DocumentLocalAmount', 'Remarks', 'RequestedBy', 'RequestedByName', 'RequestedDate', 'DocumentImage', 'Location'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      if (tbody) tbody.querySelectorAll('tr').forEach((r) => r.classList.remove('table-active'));
      state.docMode = 'view';
      setButtons();
    };

    if (tbody) {
      tbody.addEventListener('click', (e) => {
        const row = e.target?.closest('tr');
        if (!row) return;
        tbody.querySelectorAll('tr').forEach((r) => r.classList.remove('table-active'));
        row.classList.add('table-active');
        state.docMode = 'view';
        setButtons();
      });
    }

    if (docNew) {
      docNew.addEventListener('click', () => {
        clearDocForm();
        state.docMode = 'add';
        setButtons();
        showToast('Document: add mode. Enter details then Update.', 'info');
      });
    }

    if (docAlter) {
      docAlter.addEventListener('click', () => {
        const selected = tbody?.querySelector('tr.table-active');
        if (!selected) {
          showToast('Select a document row to alter.', 'warning');
          return;
        }
        state.docMode = 'alter';
        setButtons();
        showToast('Document: alter mode. Edit fields then Update.', 'info');
      });
    }

    if (docRemove) {
      docRemove.addEventListener('click', () => {
        const selected = tbody?.querySelector('tr.table-active');
        if (!selected) {
          showToast('Select a document row to remove.', 'warning');
          return;
        }
        selected.remove();
        state.docMode = 'view';
        setButtons();
        showToast('Document row removed (not yet persisted).', 'info');
      });
    }

    if (docUpdate) {
      docUpdate.addEventListener('click', () => {
        // Placeholder: actual update/add to table should serialize doc fields.
        showToast('Document Update: implement persistence/row update wiring.', 'warning');
        state.docMode = 'view';
        setButtons();
      });
    }

    if (docClear) {
      docClear.addEventListener('click', () => {
        clearDocForm();
        showToast('Document form cleared.', 'info');
      });
    }
  }

  function formatDate(dateString) {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    } catch {
      return '';
    }
  }

  function formatLegacyRequestTime(d = new Date()) {
    const pad2 = (n) => String(n).padStart(2, '0');
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    const yyyy = d.getFullYear();
    const hh = pad2(d.getHours());
    const mi = pad2(d.getMinutes());
    const ss = pad2(d.getSeconds());
    return `${mm}/${dd}/${yyyy} ${hh}:${mi}:${ss}`;
  }

  function xmlEscape(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function buildRegistrationDtlsXml() {
    // Build an XML fragment similar to LC Banks "DetailRecords" pattern.
    // If the backend expects a different tag name, adjust dt_ContractRegistration accordingly.
    const includeNames = new Set([
      // Identifiers
      'ContractNumber',
      'ContractDate',
      'FXPermitNumber',
      'ClientID',
      'BranchID',

      // Register tab
      'Price',
      'ModeOfPayment',
      'CurrencyID',
      'CurrencyName',
      'ContractValue',
      'QuantityOfGoods',
      'GoodsDescription',
      'ShipmentDate',
      'Destination',
      'ExporterName',
      'ImporterName',
      'Drawer',
      'Drawee',
      'CollectingBank1',
      'CourierAWBBLNumber1',
      'CollectingBank2',
      'CourierAWBBLNumber2',

      // Documents tab
      'DocumentID',
      'DocumentName',
      'NoOfOriginal',
      'NoOfCopy',
      'DocumentAmount',
      'DocumentCurrencyID',
      'DocumentCurrencyName',
      'Location',
      'DocumentLocalAmount',
      'DocumentImage',
      'Remarks',
      'RequestedBy',
      'RequestedByName',
      'RequestedDate',

      // BTS fields
      'Status'
    ]);

    const values = {};

    form.querySelectorAll('input[name], select[name], textarea[name]').forEach((el) => {
      const name = el.getAttribute('name');
      if (!name || !includeNames.has(name)) return;

      if (el instanceof HTMLInputElement) {
        if (el.type === 'checkbox') {
          values[name] = el.checked ? '1' : '0';
          return;
        }
        values[name] = (el.value || '').trim();
        return;
      }

      values[name] = (el.value || '').trim();
    });

    let xml = '<dt_ContractRegistration>';
    Object.keys(values).forEach((k) => {
      xml += `<${k}>${xmlEscape(values[k])}</${k}>`;
    });
    xml += '</dt_ContractRegistration>';
    return xml;
  }

  async function saveContractRegistration() {
    const branchId = (document.getElementById('BranchID')?.value || '').trim();
    const clientId = (document.getElementById('ClientID')?.value || '').trim();
    const operatorId = window.sessionStorage?.getItem?.('operatorId') || 'SYSTEM';

    if (!branchId) {
      showToast('Branch ID is required to save.', 'danger');
      return;
    }

    if (!clientId) {
      showToast('Client ID is required to save.', 'danger');
      return;
    }

    if (!window.tradeFinanceService?.addContractRegistration) {
      showToast('Service not available. Please check configuration.', 'danger');
      return;
    }

    const registrationDtls = buildRegistrationDtlsXml();

    const requestData = {
      OurBranchID: branchId,
      ClientID: clientId,
      OperatorID: operatorId,
      RegistrationDtls: registrationDtls
    };

    try {
      showToast('Saving contract registration...', 'info');

      // Optional debug parity with LC Banks
      try {
        const debug = window.__CORE_API_DEBUG__ === true || window.localStorage?.getItem?.('coreApiDebug') === '1';
        if (debug) {
          const formId = 'dbo.p_AddContractRegistration';
          const now = new Date();
          const envelope = window.CoreApi?.makeRequestEnvelope
            ? window.CoreApi.makeRequestEnvelope(formId, requestData, 'PROJECT_KAIRO')
            : {
                RequestID: formId,
                FormID: formId,
                FormId: formId,
                RequestData: requestData,
                RequestTime: formatLegacyRequestTime(now),
                AppName: 'PROJECT_KAIRO',
                Checksum: ''
              };
          envelope.RequestID = formId;
          envelope.FormID = formId;
          envelope.FormId = formId;
          envelope.RequestTime = formatLegacyRequestTime(now);
          console.log('[SCR] --- FULL SAVE ENVELOPE ---', JSON.stringify(envelope, null, 2));
          console.log('[SCR] --- RegistrationDtls XML ---', registrationDtls);
        }
      } catch {
        // ignore debug logging errors
      }

      const response = await window.tradeFinanceService.addContractRegistration(requestData);

      if (!response) {
        showToast('No response from server.', 'danger');
        return;
      }

      if (response.IsError || response.ErrorMessage) {
        showToast(response.ErrorMessage || 'Failed to save contract.', 'danger');
        return;
      }

      const status = response?.Details?.Status || response?.data?.Status || response?.Status || null;
      const message = response?.Details?.Message || response?.data?.Message || response?.Message || response?.message || null;
      if (status && status !== '00' && status !== '000') {
        showToast(message || `Failed to save contract. (${status})`, 'danger');
        return;
      }

      const pickContractNo = (obj) => {
        if (!obj) return null;
        if (Array.isArray(obj.Details01) && obj.Details01[0]?.ContractNumber) return obj.Details01[0].ContractNumber;
        if (Array.isArray(obj.Details) && obj.Details[0]?.ContractNumber) return obj.Details[0].ContractNumber;
        if (obj.ContractNumber) return obj.ContractNumber;
        return null;
      };

      const savedContractNumber = pickContractNo(response?.data) || pickContractNo(response);
      if (savedContractNumber) {
        const el = document.getElementById('ContractNumber');
        if (el) el.value = savedContractNumber;
      }

      showToast('Contract saved successfully.', 'success');
      state.hasData = true;
      setMode('view');

      // Refresh from backend to align with canonical values if we have identifiers
      const contractNoNow = (document.getElementById('ContractNumber')?.value || '').trim();
      if (branchId && contractNoNow) {
        setTimeout(() => {
          try {
            fetchContractRegistration();
          } catch {
            // ignore
          }
        }, 300);
      }
    } catch (error) {
      console.error('[SCR] Save error:', error);
      showToast(`Error: ${error.message || 'Failed to save contract.'}`, 'danger');
    }
  }

  function populateForm(data) {
    if (!data) return;

    // Map API response fields to form fields
    const fieldMap = {
      BranchID: data.OurBranchID || data.BranchID || '',
      ContractNumber: data.ContractNumber || '',
      ContractDate: formatDate(data.ContractDate),
      ClientID: data.ClientID || '',
      ClientName: data.ClientName || data.Name || '',
      CurrencyID: data.CurrencyID || '',
      ContractValue: data.ContractValue || '',
      ModeOfPayment: data.ModeOfPayment || '',
      Location: data.Location || '',
      FXPermitNumber: data.FXPermitNumber || data.PermitNumber || '',
      RequestedBy: data.RequestedBy || data.OperatorID || '',
      RequestedByName: data.RequestedByName || data.OperatorName || '',
      Remarks: data.Remarks || ''
    };

    // Populate all form fields
    Object.keys(fieldMap).forEach((fieldId) => {
      const el = document.getElementById(fieldId);
      if (el) {
        el.value = fieldMap[fieldId];
      }
    });
  }

  async function fetchContractRegistration() {
    const branchId = (document.getElementById('BranchID')?.value || '').trim();
    const contractNumber = (document.getElementById('ContractNumber')?.value || '').trim();

    if (!branchId) {
      showToast('Branch ID is required to view contract.', 'danger');
      return;
    }

    if (!contractNumber) {
      showToast('Contract Number is required to view contract.', 'danger');
      return;
    }

    const requestData = {
      OurBranchID: branchId,
      ContractNumber: contractNumber
    };

    try {
      showToast('Fetching contract data...', 'info');

      // Reset to "no-data" view state while fetching.
      state.hasData = false;
      setButtons();

      if (!window.tradeFinanceService?.getContractRegistration) {
        showToast('Service not available. Please check configuration.', 'danger');
        return;
      }

      const response = await window.tradeFinanceService.getContractRegistration(requestData);

      if (!response) {
        showToast('No response from server.', 'danger');
        return;
      }

      // Check for error response
      if (response.IsError || response.ErrorMessage) {
        showToast(response.ErrorMessage || 'Failed to fetch contract.', 'danger');
        return;
      }

      // Extract contract data from response
      let contractData = null;

      if (response.data?.Details01 && response.data.Details01.length > 0) {
        contractData = response.data.Details01[0];
      } else if (response.Details01 && response.Details01.length > 0) {
        contractData = response.Details01[0];
      } else if (response.data?.Details && response.data.Details.length > 0) {
        contractData = response.data.Details[0];
      } else if (response.Details && response.Details.length > 0) {
        contractData = response.Details[0];
      }

      if (contractData) {
        populateForm(contractData);
        showToast('Contract loaded successfully.', 'success');

        state.hasData = true;
        setButtons();
      } else {
        showToast('No contract data found.', 'warning');
        state.hasData = false;
        setButtons();
      }
    } catch (error) {
      console.error('Error fetching contract:', error);
      showToast(`Error: ${error.message || 'Failed to fetch contract.'}`, 'danger');
      state.hasData = false;
      setButtons();
    }
  }

  function handleLookup(kind) {
    if (kind === 'document') {
      searchDocument();
    } else if (kind === 'currency') {
      searchCurrency();
    } else if (kind === 'branch') {
      searchBranch();
    } else if (kind === 'client') {
      searchClient();
    } else if (kind === 'requestedBy') {
      searchRequestedBy();
    } else if (kind === 'fxPermit') {
      searchFXPermit();
    } else if (kind === 'contract') {
      searchContract();
    } else {
      showToast(`Lookup: ${kind} - Please implement search functionality.`, 'info');
    }
  }

  async function searchCurrency() {
    try {
      showToast('Searching for currencies...', 'info');

      if (!window.tradeFinanceService) {
        showToast('Service not available. Please check configuration.', 'danger');
        return;
      }

      // Empty request data - the service will fetch all currencies
      const requestData = {};

      const response = await window.tradeFinanceService.searchCurrencies(requestData);
      
      let results = [];
      if (response?.data?.Details && Array.isArray(response.data.Details)) {
        results = response.data.Details;
      } else if (response?.Details && Array.isArray(response.Details)) {
        results = response.Details;
      } else if (response?.data && Array.isArray(response.data)) {
        results = response.data;
      }

      if (results.length === 0) {
        showToast('No currencies found.', 'warning');
        return;
      }

      showCurrencySearchResults(results);
    } catch (error) {
      console.error('Error searching currencies:', error);
      showToast(`Error: ${error.message || 'Search failed.'}`, 'danger');
    }
  }

  async function searchBranch() {
    try {
      showToast('Searching for branches...', 'info');

      if (!window.tradeFinanceService) {
        showToast('Service not available. Please check configuration.', 'danger');
        return;
      }

      // Request data with BankID to fetch all branches
      const requestData = {
        BankID: '00'
      };

      const response = await window.tradeFinanceService.searchBranches(requestData);
      
      let results = [];
      if (response?.data?.Details && Array.isArray(response.data.Details)) {
        results = response.data.Details;
      } else if (response?.Details && Array.isArray(response.Details)) {
        results = response.Details;
      } else if (response?.data && Array.isArray(response.data)) {
        results = response.data;
      }

      if (results.length === 0) {
        showToast('No branches found.', 'warning');
        return;
      }

      showBranchSearchResults(results);
    } catch (error) {
      console.error('Error searching branches:', error);
      showToast(`Error: ${error.message || 'Search failed.'}`, 'danger');
    }
  }

  async function searchClient() {
    try {
      showToast('Searching for clients...', 'info');

      if (!window.tradeFinanceService) {
        showToast('Service not available. Please check configuration.', 'danger');
        return;
      }

      const branchId = document.getElementById('BranchID')?.value || '002';
      const operatorId = window.sessionStorage?.getItem?.('operatorId') || 'web_portal';

      const requestData = {
        TableID: 'Client',
        AdvFilterString: "CloseDate Is NULL AND ClientStatusID='A'",
        WhereStmt: '',
        PrevOrNext: '1',
        RefID: '',
        OperatorID: operatorId,
        ModuleID: 1821,
        OurBranchID: branchId,
        SearchKey: '',
        LanguageID: 'en'
      };

      const response = await window.tradeFinanceService.search(requestData);
      
      let results = [];
      if (response?.data?.Details && Array.isArray(response.data.Details)) {
        results = response.data.Details;
      } else if (response?.Details && Array.isArray(response.Details)) {
        results = response.Details;
      } else if (response?.data && Array.isArray(response.data)) {
        results = response.data;
      }

      if (results.length === 0) {
        showToast('No clients found.', 'warning');
        return;
      }

      showClientSearchResults(results);
    } catch (error) {
      console.error('Error searching clients:', error);
      showToast(`Error: ${error.message || 'Search failed.'}`, 'danger');
    }
  }

  async function searchRequestedBy() {
    try {
      showToast('Searching for operators...', 'info');

      if (!window.tradeFinanceService) {
        showToast('Service not available. Please check configuration.', 'danger');
        return;
      }

      const branchId = document.getElementById('BranchID')?.value || '002';
      const operatorId = window.sessionStorage?.getItem?.('operatorId') || 'web_portal';

      const requestData = {
        TableID: 'OperatorID',
        AdvFilterString: '',
        WhereStmt: '',
        PrevOrNext: '1',
        RefID: '',
        OperatorID: operatorId,
        ModuleID: 1837,
        OurBranchID: branchId,
        SearchKey: '',
        LanguageID: 'en'
      };

      const response = await window.tradeFinanceService.search(requestData);

      const results = response?.data?.Details || response?.Details || [];
      showRequestedBySearchResults(results);
    } catch (error) {
      console.error('Error searching operators:', error);
      showToast(`Error: ${error.message || 'Failed to search operators.'}`, 'danger');
    }
  }

  async function searchFXPermit() {
    try {
      showToast('Searching for FX permits...', 'info');

      if (!window.tradeFinanceService) {
        showToast('Service not available. Please check configuration.', 'danger');
        return;
      }

      const branchId = document.getElementById('BranchID')?.value || '002';
      const clientId = document.getElementById('ClientID')?.value || '';
      const operatorId = window.sessionStorage?.getItem?.('operatorId') || 'web_portal';

      // Build dynamic AdvFilterString with OurBranchID and ClientID
      const advFilterString = `OurBranchID='${branchId}' AND ClientID='${clientId}'`;

      const requestData = {
        TableID: 'PermitNo',
        AdvFilterString: advFilterString,
        WhereStmt: '',
        PrevOrNext: '1',
        RefID: '',
        OperatorID: operatorId,
        ModuleID: 1837,
        OurBranchID: branchId,
        SearchKey: '',
        LanguageID: 'en'
      };

      const response = await window.tradeFinanceService.search(requestData);
      
      const results = response?.data?.Details || response?.Details || [];
      showFXPermitSearchResults(results);
    } catch (error) {
      console.error('Error searching FX permits:', error);
      showToast(`Error: ${error.message || 'Failed to search FX permits.'}`, 'danger');
    }
  }

  async function searchContract() {
    try {
      showToast('Searching for contracts...', 'info');

      if (!window.tradeFinanceService?.search) {
        showToast('Service not available. Please check configuration.', 'danger');
        return;
      }

      const branchId = document.getElementById('BranchID')?.value || '002';
      const operatorId = window.sessionStorage?.getItem?.('operatorId') || 'web_portal';

      const requestData = {
        TableID: 'ContractNumber',
        AdvFilterString: '',
        WhereStmt: '',
        PrevOrNext: '1',
        RefID: '',
        OperatorID: operatorId,
        ModuleID: 1837,
        OurBranchID: branchId,
        SearchKey: '',
        LanguageID: 'en'
      };

      const response = await window.tradeFinanceService.search(requestData);
      
      let results = [];
      if (response?.data?.Details && Array.isArray(response.data.Details)) {
        results = response.data.Details;
      } else if (response?.Details && Array.isArray(response.Details)) {
        results = response.Details;
      } else if (response?.data && Array.isArray(response.data)) {
        results = response.data;
      }

      if (results.length === 0) {
        showToast('No contracts found.', 'warning');
        return;
      }

      showContractSearchResults(results);
    } catch (error) {
      console.error('Error searching contracts:', error);
      showToast(`Error: ${error.message || 'Failed to search contracts.'}`, 'danger');
    }
  }

  async function searchDocument() {
    try {
      showToast('Searching for documents...', 'info');

      if (!window.tradeFinanceService) {
        showToast('Service not available. Please check configuration.', 'danger');
        return;
      }

      const operatorId = window.sessionStorage?.getItem?.('operatorId') || 'web_portal';
      const branchId = document.getElementById('BranchID')?.value || '002';
      
      const requestData = {
        TableID: 'DocumentID',
        AdvFilterString: "BankID='00'",
        WhereStmt: '',
        PrevOrNext: '1',
        RefID: '',
        OperatorID: operatorId,
        ModuleID: 1837,
        OurBranchID: branchId,
        SearchKey: '',
        LanguageID: 'en'
      };

      const response = await window.tradeFinanceService.search(requestData);
      
      let results = [];
      if (response?.data?.Details && Array.isArray(response.data.Details)) {
        results = response.data.Details;
      } else if (response?.Details && Array.isArray(response.Details)) {
        results = response.Details;
      }

      if (results.length === 0) {
        showToast('No documents found.', 'warning');
        return;
      }

      showDocumentSearchResults(results);
    } catch (error) {
      console.error('Error searching documents:', error);
      showToast(`Error: ${error.message || 'Search failed.'}`, 'danger');
    }
  }

  function showCurrencySearchResults(results) {
    const modalEl = document.getElementById('searchResultsModal');
    if (!modalEl) {
      showToast('Search results modal not found.', 'danger');
      return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const titleEl = document.getElementById('searchResultsTitle');
    const searchFiltersContainer = document.getElementById('searchFiltersContainer');
    const searchButton = document.getElementById('searchButton');

    // Store all results and config
    modalEl._allResults = results;
    modalEl._lookupType = 'currency';
    modalEl._currentFilters = {};
    modalEl._pageIndex = 0;
    modalEl._pageSize = 10;

    // Set modal title
    if (titleEl) {
      titleEl.textContent = 'Currency';
    }

    // Generate dynamic search filters
    generateSearchFilters('currency', searchFiltersContainer);

    // Render initial results
    renderFilteredResults(results, 'currency');

    // Wire search button
    if (searchButton) {
      searchButton.onclick = function () {
        performFilteredSearch(modalEl);
      };
    }

    modal.show();

    // Focus first filter input when modal is shown
    modalEl.addEventListener('shown.bs.modal', function () {
      const firstInput = searchFiltersContainer.querySelector('input');
      if (firstInput) firstInput.focus();
    }, { once: true });
  }

  function showBranchSearchResults(results) {
    const modalEl = document.getElementById('searchResultsModal');
    if (!modalEl) {
      showToast('Search results modal not found.', 'danger');
      return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const titleEl = document.getElementById('searchResultsTitle');
    const searchFiltersContainer = document.getElementById('searchFiltersContainer');
    const searchButton = document.getElementById('searchButton');

    // Store all results and config
    modalEl._allResults = results;
    modalEl._lookupType = 'branch';
    modalEl._currentFilters = {};
    modalEl._pageIndex = 0;
    modalEl._pageSize = 10;

    // Set modal title
    if (titleEl) {
      titleEl.textContent = 'Branch';
    }

    // Generate dynamic search filters
    generateSearchFilters('branch', searchFiltersContainer);

    // Render initial results
    renderFilteredResults(results, 'branch');

    // Wire search button
    if (searchButton) {
      searchButton.onclick = function () {
        performFilteredSearch(modalEl);
      };
    }

    modal.show();

    // Focus first filter input when modal is shown
    modalEl.addEventListener('shown.bs.modal', function () {
      const firstInput = searchFiltersContainer.querySelector('input');
      if (firstInput) firstInput.focus();
    }, { once: true });
  }

  function showClientSearchResults(results) {
    const modalEl = document.getElementById('searchResultsModal');
    if (!modalEl) {
      showToast('Search results modal not found.', 'danger');
      return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const titleEl = document.getElementById('searchResultsTitle');
    const searchFiltersContainer = document.getElementById('searchFiltersContainer');
    const searchButton = document.getElementById('searchButton');

    // Store all results and config
    modalEl._allResults = results;
    modalEl._lookupType = 'client';
    modalEl._currentFilters = {};
    modalEl._pageIndex = 0;
    modalEl._pageSize = 10;

    // Set modal title
    if (titleEl) {
      titleEl.textContent = 'Client';
    }

    // Generate dynamic search filters
    generateSearchFilters('client', searchFiltersContainer);

    // Render initial results
    renderFilteredResults(results, 'client');

    // Wire search button
    if (searchButton) {
      searchButton.onclick = function () {
        performFilteredSearch(modalEl);
      };
    }

    modal.show();

    // Focus first filter input when modal is shown
    modalEl.addEventListener('shown.bs.modal', function () {
      const firstInput = searchFiltersContainer.querySelector('input');
      if (firstInput) firstInput.focus();
    }, { once: true });
  }

  function showRequestedBySearchResults(results) {
    const modalEl = document.getElementById('searchResultsModal');
    if (!modalEl) {
      showToast('Search results modal not found.', 'danger');
      return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const titleEl = document.getElementById('searchResultsTitle');
    const searchFiltersContainer = document.getElementById('searchFiltersContainer');
    const searchButton = document.getElementById('searchButton');

    // Store all results and config
    modalEl._allResults = results;
    modalEl._lookupType = 'requestedBy';
    modalEl._currentFilters = {};
    modalEl._pageIndex = 0;
    modalEl._pageSize = 10;

    // Set modal title
    if (titleEl) {
      titleEl.textContent = 'Requested By';
    }

    // Generate dynamic search filters
    generateSearchFilters('requestedBy', searchFiltersContainer);

    // Render initial results
    renderFilteredResults(results, 'requestedBy');

    // Wire search button
    if (searchButton) {
      searchButton.onclick = function () {
        performFilteredSearch(modalEl);
      };
    }

    modal.show();

    // Focus first filter input when modal is shown
    modalEl.addEventListener('shown.bs.modal', function () {
      const firstInput = searchFiltersContainer.querySelector('input');
      if (firstInput) firstInput.focus();
    }, { once: true });
  }

  function showFXPermitSearchResults(results) {
    const modalEl = document.getElementById('searchResultsModal');
    if (!modalEl) {
      showToast('Search results modal not found.', 'danger');
      return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const titleEl = document.getElementById('searchResultsTitle');
    const searchFiltersContainer = document.getElementById('searchFiltersContainer');
    const searchButton = document.getElementById('searchButton');

    // Store all results and config
    modalEl._allResults = results;
    modalEl._lookupType = 'fxPermit';
    modalEl._currentFilters = {};
    modalEl._pageIndex = 0;
    modalEl._pageSize = 10;

    // Set modal title
    if (titleEl) {
      titleEl.textContent = 'FX Permits';
    }

    // Generate dynamic search filters
    generateSearchFilters('fxPermit', searchFiltersContainer);

    // Render initial results
    renderFilteredResults(results, 'fxPermit');

    // Wire search button
    if (searchButton) {
      searchButton.onclick = function () {
        performFilteredSearch(modalEl);
      };
    }

    modal.show();

    // Focus first filter input when modal is shown
    modalEl.addEventListener('shown.bs.modal', function () {
      const firstInput = searchFiltersContainer.querySelector('input');
      if (firstInput) firstInput.focus();
    }, { once: true });
  }

  function showContractSearchResults(results) {
    const modalEl = document.getElementById('searchResultsModal');
    if (!modalEl) {
      showToast('Search results modal not found.', 'danger');
      return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const titleEl = document.getElementById('searchResultsTitle');
    const searchFiltersContainer = document.getElementById('searchFiltersContainer');
    const searchButton = document.getElementById('searchButton');

    // Store all results and config
    modalEl._allResults = results;
    modalEl._lookupType = 'contract';
    modalEl._currentFilters = {};
    modalEl._pageIndex = 0;
    modalEl._pageSize = 10;

    // Set modal title
    if (titleEl) {
      titleEl.textContent = 'Contracts';
    }

    // Generate dynamic search filters
    generateSearchFilters('contract', searchFiltersContainer);

    // Render initial results
    renderFilteredResults(results, 'contract');

    // Wire search button
    if (searchButton) {
      searchButton.onclick = function () {
        performFilteredSearch(modalEl);
      };
    }

    modal.show();

    // Focus first filter input when modal is shown
    modalEl.addEventListener('shown.bs.modal', function () {
      const firstInput = searchFiltersContainer.querySelector('input');
      if (firstInput) firstInput.focus();
    }, { once: true });
  }

  function showDocumentSearchResults(results) {
    const modalEl = document.getElementById('searchResultsModal');
    if (!modalEl) {
      showToast('Search results modal not found.', 'danger');
      return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const titleEl = document.getElementById('searchResultsTitle');
    const searchFiltersContainer = document.getElementById('searchFiltersContainer');
    const searchButton = document.getElementById('searchButton');

    // Store all results and config
    modalEl._allResults = results;
    modalEl._lookupType = 'document';
    modalEl._currentFilters = {};
    modalEl._pageIndex = 0;
    modalEl._pageSize = 10;

    // Set modal title
    if (titleEl) {
      titleEl.textContent = 'Document';
    }

    // Generate dynamic search filters
    generateSearchFilters('document', searchFiltersContainer);

    // Render initial results
    renderFilteredResults(results, 'document');

    // Wire search button
    if (searchButton) {
      searchButton.onclick = function () {
        performFilteredSearch(modalEl);
      };
    }

    modal.show();

    // Focus first filter input when modal is shown
    modalEl.addEventListener('shown.bs.modal', function () {
      const firstInput = searchFiltersContainer.querySelector('input');
      if (firstInput) firstInput.focus();
    }, { once: true });
  }

  function generateSearchFilters(lookupType, container) {
    if (!container) return;

    // Define filter fields based on lookup type
    const filterConfigs = {
      document: [
        { label: 'Document ID', field: 'DocumentID', type: 'text' },
        { label: 'Description', field: 'Description', type: 'text' }
      ],
      currency: [
        { label: 'Currency ID', field: 'CurrencyID', type: 'text' },
        { label: 'Currency Name', field: 'CurrencyName', type: 'text' }
      ],
      branch: [
        { label: 'Branch ID', field: 'OurBranchID', type: 'text' },
        { label: 'Branch Name', field: 'BranchName', type: 'text' }      ],
      client: [
        { label: 'Client ID', field: 'ClientID', type: 'text' },
        { label: 'Client Name', field: 'Name', type: 'text' }
      ],
      requestedBy: [
        { label: 'Operator ID', field: 'OperatorID', type: 'text' },
        { label: 'Operator Name', field: 'OperatorName', type: 'text' }
      ],
      fxPermit: [
        { label: 'Permit Number', field: 'PermitNo', type: 'text' },
        { label: 'Client ID', field: 'ClientID', type: 'text' }
      ],
      contract: [
        { label: 'Contract Number', field: 'ContractNumber', type: 'text' },
        { label: 'Client ID', field: 'ClientID', type: 'text' }
      ]
    };

    const operators = ['Like', 'Equal', 'Starts With', 'Ends With'];
    const fields = filterConfigs[lookupType] || [];

    let filtersHtml = '';
    fields.forEach(fieldConfig => {
      filtersHtml += `
        <div class="row mb-2">
          <div class="col-md-3">
            <label class="form-label small mb-1">${fieldConfig.label}</label>
          </div>
          <div class="col-md-3">
            <select class="form-select form-select-sm" data-filter-operator="${fieldConfig.field}">
              ${operators.map(op => `<option value="${op}">${op}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-6">
            <input type="${fieldConfig.type}" class="form-control form-control-sm" 
                   data-filter-field="${fieldConfig.field}" 
                   placeholder="Enter ${fieldConfig.label.toLowerCase()}">
          </div>
        </div>
      `;
    });

    container.innerHTML = filtersHtml;
  }

  function performFilteredSearch(modalEl) {
    const allResults = modalEl._allResults;
    const searchFiltersContainer = document.getElementById('searchFiltersContainer');

    if (!allResults || !searchFiltersContainer) return;

    // Collect filter values
    const filters = [];
    const filterInputs = searchFiltersContainer.querySelectorAll('[data-filter-field]');

    filterInputs.forEach(input => {
      const field = input.getAttribute('data-filter-field');
      const value = input.value.trim();
      const operatorSelect = searchFiltersContainer.querySelector(`[data-filter-operator="${field}"]`);
      const operator = operatorSelect ? operatorSelect.value : 'Like';

      if (value) {
        filters.push({ field, value, operator });
      }
    });

    // Apply filters
    let filtered = allResults;

    if (filters.length > 0) {
      filtered = allResults.filter(result => {
        return filters.every(filter => {
          const fieldValue = result[filter.field];
          if (fieldValue === null || fieldValue === undefined) return false;

          const resultStr = String(fieldValue).toLowerCase();
          const filterStr = filter.value.toLowerCase();

          switch (filter.operator) {
            case 'Equal':
              return resultStr === filterStr;
            case 'Like':
              return resultStr.includes(filterStr);
            case 'Starts With':
              return resultStr.startsWith(filterStr);
            case 'Ends With':
              return resultStr.endsWith(filterStr);
            default:
              return resultStr.includes(filterStr);
          }
        });
      });
    }

    renderFilteredResults(filtered, modalEl._lookupType);
  }

  function renderFilteredResults(results, lookupType) {
    const modalEl = document.getElementById('searchResultsModal');
    const headerEl = document.getElementById('searchResultsHeader');
    const bodyEl = document.getElementById('searchResultsBody');
    const emptyEl = document.getElementById('searchResultsEmpty');
    const containerEl = document.getElementById('searchResultsContainer');
    const countLabel = document.getElementById('searchResultsCountLabel');
    const totalResults = modalEl._allResults ? modalEl._allResults.length : results.length;

    // Update results count label
    if (countLabel) {
      if (modalEl._allResults && results.length < totalResults) {
        countLabel.textContent = `Search Results (${results.length} of ${totalResults})`;
      } else {
        countLabel.textContent = `Search Results (${results.length})`;
      }
    }

    if (results.length === 0) {
      if (containerEl) containerEl.style.display = 'none';
      if (emptyEl) emptyEl.style.display = 'block';
      return;
    }

    if (containerEl) containerEl.style.display = 'block';
    if (emptyEl) emptyEl.style.display = 'none';

    // Paging logic
    const pageSize = modalEl._pageSize || 10;
    const pageIndex = modalEl._pageIndex || 0;
    const totalPages = Math.ceil(results.length / pageSize);
    const pagedResults = results.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

    // Build table header dynamically from first result
    const firstResult = pagedResults[0];
    const columns = firstResult ? Object.keys(firstResult) : [];

    let headerHtml = '<tr>';
    columns.forEach(col => {
      headerHtml += `<th>${col}</th>`;
    });
    headerHtml += '</tr>';
    if (headerEl) headerEl.innerHTML = headerHtml;

    // Build table body with double-click support
    let bodyHtml = '';
    pagedResults.forEach((result, index) => {
      bodyHtml += `<tr style="cursor: pointer;" data-select-index="${index}">`;
      columns.forEach(col => {
        const value = result[col] !== null && result[col] !== undefined ? result[col] : '';
        bodyHtml += `<td>${value}</td>`;
      });
      bodyHtml += '</tr>';
    });
    if (bodyEl) bodyEl.innerHTML = bodyHtml;

    // Store filtered results for selection (paged)
    modalEl._filteredResults = pagedResults;
    modalEl._filteredResultsAll = results;

    // Update next/prev button state
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    if (prevBtn) prevBtn.disabled = pageIndex <= 0;
    if (nextBtn) nextBtn.disabled = pageIndex >= totalPages - 1;

    // Wire up double-click and single-click row selection
    bodyEl.querySelectorAll('tr[data-select-index]').forEach(row => {
      // Single click for highlighting
      row.addEventListener('click', function () {
        bodyEl.querySelectorAll('tr').forEach(r => r.classList.remove('table-active'));
        this.classList.add('table-active');
      });

      // Double click for selection
      row.addEventListener('dblclick', function () {
        const index = parseInt(this.getAttribute('data-select-index'));
        if (lookupType === 'document') {
          selectDocument(results[index]);
        } else if (lookupType === 'currency') {
          selectCurrency(results[index]);
        } else if (lookupType === 'branch') {
          selectBranch(results[index]);
        } else if (lookupType === 'client') {
          selectClient(results[index]);
        } else if (lookupType === 'requestedBy') {
          selectRequestedBy(results[index]);
        } else if (lookupType === 'fxPermit') {
          selectFXPermit(results[index]);
        } else if (lookupType === 'contract') {
          selectContract(results[index]);
        }
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
        showToast('Record selected.', 'success');
      });
    });
  }

  function wireSearchModalButtons() {
    const modalEl = document.getElementById('searchResultsModal');
    const okBtn = modalEl?.querySelector('.modal-footer button:nth-child(2)'); // OK button
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');

    // Wire OK button to select currently highlighted row
    if (okBtn) {
      okBtn.addEventListener('click', () => {
        const bodyEl = document.getElementById('searchResultsBody');
        const selectedRow = bodyEl?.querySelector('tr.table-active');

        if (selectedRow) {
          const index = parseInt(selectedRow.getAttribute('data-select-index'));
          const results = modalEl._filteredResults || modalEl._allResults || [];
          const lookupType = modalEl._lookupType;

          if (results[index] && lookupType) {
            if (lookupType === 'document') {
              selectDocument(results[index]);
            } else if (lookupType === 'currency') {
              selectCurrency(results[index]);
            } else if (lookupType === 'branch') {
              selectBranch(results[index]);
            } else if (lookupType === 'client') {
              selectClient(results[index]);
            } else if (lookupType === 'requestedBy') {
              selectRequestedBy(results[index]);
            } else if (lookupType === 'fxPermit') {
              selectFXPermit(results[index]);
            } else if (lookupType === 'contract') {
              selectContract(results[index]);
            }
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
            showToast('Record selected.', 'success');
          }
        } else {
          showToast('Please select a row first.', 'warning');
        }
      });
    }

    // Pagination support
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const modalEl = document.getElementById('searchResultsModal');
        if (modalEl._pageIndex > 0) {
          modalEl._pageIndex--;
          renderFilteredResults(modalEl._filteredResultsAll || modalEl._allResults, modalEl._lookupType);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const modalEl = document.getElementById('searchResultsModal');
        const totalPages = Math.ceil((modalEl._filteredResultsAll?.length || modalEl._allResults?.length || 0) / (modalEl._pageSize || 10));
        if (modalEl._pageIndex < totalPages - 1) {
          modalEl._pageIndex++;
          renderFilteredResults(modalEl._filteredResultsAll || modalEl._allResults, modalEl._lookupType);
        }
      });
    }
  }

  function selectDocument(data) {
    const documentIdField = document.getElementById('DocumentID');
    const documentNameField = document.getElementById('DocumentName');

    if (documentIdField && data.DocumentID) {
      documentIdField.value = data.DocumentID;
    }

    if (documentNameField && data.DocumentName) {
      documentNameField.value = data.DocumentName;
    } else if (documentNameField && data.Description) {
      documentNameField.value = data.Description;
    } else if (documentNameField && data.Name) {
      documentNameField.value = data.Name;
    }

    showToast('Document selected.', 'success');
  }

  function selectCurrency(data) {
    const currencyIdField = document.getElementById('CurrencyID');
    const currencyNameField = document.getElementById('CurrencyName');

    if (currencyIdField && data.CurrencyID) {
      currencyIdField.value = data.CurrencyID;
    }

    if (currencyNameField && data.CurrencyName) {
      currencyNameField.value = data.CurrencyName;
    } else if (currencyNameField && data.Description) {
      currencyNameField.value = data.Description;
    } else if (currencyNameField && data.Name) {
      currencyNameField.value = data.Name;
    }

    showToast('Currency selected.', 'success');
  }

  function selectBranch(data) {
    const branchIdField = document.getElementById('BranchID');
    const branchNameField = document.getElementById('BranchName');

    if (branchIdField && data.OurBranchID) {
      branchIdField.value = data.OurBranchID;
    }

    if (branchNameField && data.BranchName) {
      branchNameField.value = data.BranchName;
    } else if (branchNameField && data.Description) {
      branchNameField.value = data.Description;
    } else if (branchNameField && data.Name) {
      branchNameField.value = data.Name;
    }

    showToast('Branch selected.', 'success');
  }

  function selectClient(data) {
    const clientIdField = document.getElementById('ClientID');
    const clientNameField = document.getElementById('ClientName');

    if (clientIdField && data.ClientID) {
      clientIdField.value = data.ClientID;
    }

    if (clientNameField && data.Name) {
      clientNameField.value = data.Name;
    } else if (clientNameField && data.ClientName) {
      clientNameField.value = data.ClientName;
    } else if (clientNameField && data.Description) {
      clientNameField.value = data.Description;
    }

    showToast('Client selected.', 'success');
  }

  function selectRequestedBy(data) {
    const requestedByField = document.getElementById('RequestedBy');
    const requestedByNameField = document.getElementById('RequestedByName');

    if (requestedByField && data.OperatorID) {
      requestedByField.value = data.OperatorID;
    }

    if (requestedByNameField && data.OperatorName) {
      requestedByNameField.value = data.OperatorName;
    } else if (requestedByNameField && data.Name) {
      requestedByNameField.value = data.Name;
    } else if (requestedByNameField && data.Description) {
      requestedByNameField.value = data.Description;
    }

    showToast('Operator selected.', 'success');
  }

  function selectFXPermit(data) {
    const fxPermitField = document.getElementById('FXPermitNumber');

    if (fxPermitField && data.PermitNo) {
      fxPermitField.value = data.PermitNo;
    } else if (fxPermitField && data.PermitNumber) {
      fxPermitField.value = data.PermitNumber;
    }

    showToast('FX Permit selected.', 'success');
  }

  function selectContract(data) {
    const contractNumberField = document.getElementById('ContractNumber');

    if (contractNumberField && data.ContractNumber) {
      contractNumberField.value = data.ContractNumber;
    }

    showToast('Contract selected.', 'success');
    
    // Auto-fetch contract data after selection
    setTimeout(() => {
      fetchContractRegistration();
    }, 100);
  }

  // Wire actions
  form.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-scr-action]');
    if (actionBtn) {
      e.preventDefault();
      handleAction(actionBtn.getAttribute('data-scr-action'));
      return;
    }

    const wfBtn = e.target.closest('[data-scr-workflow]');
    if (wfBtn) {
      e.preventDefault();
      showToast('Workflow not wired in prototype.', 'warning');
      return;
    }

    const lookupBtn = e.target.closest('[data-lookup]');
    if (lookupBtn && !lookupBtn.disabled) {
      e.preventDefault();
      handleLookup(lookupBtn.getAttribute('data-lookup'));
      return;
    }

    const browseImageBtn = e.target.closest('[data-scr-browse-image]');
    if (browseImageBtn && !browseImageBtn.disabled) {
      e.preventDefault();
      const docImage = document.getElementById('DocumentImage');
      if (docImage) docImage.value = 'N/A (prototype)';
      showToast('Browse image (placeholder).', 'info');
    }
  });

  // Auto-fetch contract when user enters Contract Number and presses Tab or leaves field
  const contractNumberInput = document.getElementById('ContractNumber');
  if (contractNumberInput) {
    contractNumberInput.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' || e.keyCode === 9) {
        const mode = state.mode;
        if (mode === 'add') {
          return; // Don't fetch in add mode
        }
        // Defer so the field value is updated after the key event
        setTimeout(() => {
          const val = (contractNumberInput.value || '').trim();
          const branchId = (document.getElementById('BranchID')?.value || '').trim();
          if (val && branchId) {
            try {
              fetchContractRegistration();
            } catch (err) {
              console.error('Error fetching contract on Tab:', err);
            }
          }
        }, 0);
      }
    });

    contractNumberInput.addEventListener('blur', () => {
      const mode = state.mode;
      if (mode === 'add') {
        return; // Don't fetch in add mode
      }
      const val = (contractNumberInput.value || '').trim();
      const branchId = (document.getElementById('BranchID')?.value || '').trim();
      if (val && branchId) {
        try {
          fetchContractRegistration();
        } catch (err) {
          console.error('Error fetching contract on blur:', err);
        }
      }
    });
  }

  // Populate simple dropdowns (kept light and safe)
  const mode = document.getElementById('ModeOfPayment');
  if (mode && mode.options.length <= 1) {
    ['CASH', 'TRANSFER', 'LC', 'DA', 'DP'].forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      mode.appendChild(opt);
    });
  }

  const location = document.getElementById('Location');
  if (location && location.options.length <= 1) {
    ['BRANCH', 'CUSTOMER', 'VAULT', 'ARCHIVE'].forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      location.appendChild(opt);
    });
  }

  // Start in view mode; fields non-editable until Add/Edit
  setMode('view');

  // Wire search modal buttons
  wireSearchModalButtons();

  // Wire document toolbar interactions (LC-Banks style mini-state)
  wireDocToolbar();

  // Ensure bootstrap tabs are initialized for older browsers
  const tabTriggers = [].slice.call(document.querySelectorAll('button[data-bs-toggle="tab"]'));
  tabTriggers.forEach((triggerEl) => {
    try {
      bootstrap.Tab.getOrCreateInstance(triggerEl);
    } catch {
      // ignore
    }
  });
})();
