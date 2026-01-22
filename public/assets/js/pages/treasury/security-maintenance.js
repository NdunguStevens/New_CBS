document.addEventListener("DOMContentLoaded", () => {
  // Coupon Schedule Popup
  const couponBtn = document.getElementById("smCouponScheduleBtn");
  const modalEl = document.getElementById("smCouponScheduleModal");
  const frameEl = document.getElementById("smCouponScheduleFrame");

  if (couponBtn && modalEl && frameEl) {
    const modal = new bootstrap.Modal(modalEl, {
      backdrop: "static",
      keyboard: true
    });

    couponBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (!frameEl.getAttribute("src")) {
        frameEl.setAttribute("src", "../data-entry/security-maintenance-coupon-schedule.html");
      }
      modal.show();
    });

    modalEl.addEventListener("hidden.bs.modal", () => {
      frameEl.removeAttribute("src");
    });
  }

  // View binding (Security Master Custom)
  const form = document.getElementById("security-maintenance-form");
  const viewBtn = document.querySelector('[data-sm-action="view"]');
  const addBtn = document.querySelector('[data-sm-action="add"]');
  const editBtn = document.querySelector('[data-sm-action="edit"]');
  const deleteBtn = document.querySelector('[data-sm-action="delete"]');
  const saveBtn = document.querySelector('[data-sm-action="save"]');
  const cancelBtn = document.querySelector('[data-sm-action="cancel"]');
  
  if (!form || !viewBtn) return;

  // State tracking
  let currentRecord = null;      // Holds the currently loaded record data
  let isEditMode = false;        // Tracks if in Add or Edit mode
  let recordNotFound = false;    // Tracks if last search returned no data
  let mode = 'default';          // 'default' | 'notFound' | 'found' | 'add' | 'edit'

  const normalizeKey = (value) => {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  };

  const buildRecordIndex = (record) => {
    const index = new Map();
    if (!record || typeof record !== "object") return index;
    Object.keys(record).forEach((key) => index.set(normalizeKey(key), key));
    return index;
  };

  const coerceBoolean = (value) => {
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value === 1;
    const text = String(value ?? "").trim().toLowerCase();
    return text === "y" || text === "yes" || text === "true" || text === "1";
  };

  const formatDateISO = (value) => {
    if (!value) return "";
    const text = String(value);
    const match = text.match(/^\d{4}-\d{2}-\d{2}/);
    return match ? match[0] : text;
  };

  const formatDateDisplay = (value) => {
    const iso = formatDateISO(value);
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    const [yyyy, mm, dd] = iso.split("-");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthIdx = Math.max(0, Math.min(11, Number(mm) - 1));
    return `${dd}/${months[monthIdx]}/${yyyy}`;
  };

  const addSelectOptionIfMissing = (selectEl, value) => {
    if (!selectEl || selectEl.tagName !== "SELECT") return;
    const v = value == null ? "" : String(value);
    if (v === "") return;
    const exists = Array.from(selectEl.options).some((o) => o.value === v);
    if (exists) return;
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = /^\d{4}-\d{2}-\d{2}/.test(v) ? formatDateDisplay(v) : v;
    selectEl.appendChild(opt);
  };

  const getMappedKeyCandidates = (keyMapValue) => {
    if (!keyMapValue) return [];
    if (Array.isArray(keyMapValue)) return keyMapValue;
    return [keyMapValue];
  };

  const extractMergedRecord = (response) => {
    // For dbo.p_getSecurityMasterCustom: response.data.Details01 contains the security master record
    if (Array.isArray(response?.data?.Details01) && response.data.Details01.length) {
      return response.data.Details01[0];
    }

    if (Array.isArray(response?.data) && response.data.length) return response.data[0];
    if (Array.isArray(response?.Details) && response.Details.length) return response.Details[0];

    const payload = response?.data && typeof response.data === "object" ? response.data : response;
    const merged = {};
    const detailKeys = Object.keys(payload || {}).filter((k) => /^Details\d*$/i.test(k));
    detailKeys.sort((a, b) => {
      const an = a.toLowerCase() === "details" ? 0 : Number(a.replace(/\D/g, "") || "0");
      const bn = b.toLowerCase() === "details" ? 0 : Number(b.replace(/\D/g, "") || "0");
      return an - bn;
    });

    const isNonEmpty = (v) => {
      if (v == null) return false;
      if (typeof v === "string") return v.trim() !== "";
      return true;
    };

    const mergeRecord = (record) => {
      if (!record || typeof record !== "object") return;
      for (const [k, v] of Object.entries(record)) {
        if (!k) continue;
        if (!isNonEmpty(merged[k]) && isNonEmpty(v)) merged[k] = v;
        if (merged[k] === undefined) merged[k] = v;
      }
    };

    for (const key of detailKeys) {
      const value = payload[key];
      if (Array.isArray(value)) value.forEach((row) => mergeRecord(row));
      else mergeRecord(value);
    }

    if (!Object.keys(merged).length && payload && typeof payload === "object") {
      Object.assign(merged, payload);
    }

    return Object.keys(merged).length ? merged : null;
  };

  const bindRecordToForm = (formEl, record, keyMap = {}) => {
    if (!formEl || !record || typeof record !== "object") return;

    const recordIndex = buildRecordIndex(record);
    const fields = Array.from(formEl.querySelectorAll("input, select, textarea"));

    fields.forEach((field) => {
      const rawKey = field.id || field.name;
      if (!rawKey) return;

      const mapped = keyMap[rawKey] || keyMap[field.id] || keyMap[field.name] || null;
      let recordKey = null;

      for (const candidate of getMappedKeyCandidates(mapped)) {
        const k = recordIndex.get(normalizeKey(candidate));
        if (k) {
          recordKey = k;
          break;
        }
      }

      if (!recordKey) recordKey = recordIndex.get(normalizeKey(rawKey)) || null;
      if (!recordKey) return;

      const value = record[recordKey];
      if (field.type === "checkbox") {
        field.checked = coerceBoolean(value);
        return;
      }
      if (field.tagName === "SELECT") {
        const nextValue = value == null ? "" : String(value);
        addSelectOptionIfMissing(field, nextValue);
        field.value = nextValue;
        return;
      }

      const stringValue = value == null ? "" : String(value);
      const shouldFormatDate =
        /^\d{4}-\d{2}-\d{2}/.test(stringValue) && /(date|from|to|upto|tender|maturity|value)/i.test(rawKey);
      field.value = shouldFormatDate ? formatDateDisplay(stringValue) : stringValue;
    });
  };

  const getSession = () => window.AuthService?.getSession?.() || null;

  // Populate lookup dropdowns on page load
  const populateLookupDropdowns = async () => {
    if (!window.ServiceLoader?.loadLookupService) {
      console.warn("[SecurityMaintenance] ServiceLoader.loadLookupService not available.");
      return;
    }

    await window.ServiceLoader.loadLookupService();
    if (!window.LookupService) {
      console.warn("[SecurityMaintenance] LookupService not available.");
      return;
    }

    const lookupFields = form.querySelectorAll("[data-lookup]");
    const lookupPromises = [];

    lookupFields.forEach((field) => {
      const lookupKey = field.getAttribute("data-lookup");
      if (!lookupKey) return;

      const methodName = `get${lookupKey.charAt(0).toUpperCase()}${lookupKey.slice(1)}`;
      const lookupMethod = window.LookupService[methodName];

      if (typeof lookupMethod !== "function") {
        console.warn(`[SecurityMaintenance] LookupService.${methodName} not found for ${lookupKey}`);
        return;
      }

      const promise = lookupMethod.call(window.LookupService).then((options) => {
        if (!Array.isArray(options)) return;
        options.forEach((opt) => {
          const option = document.createElement("option");
          option.value = opt.value;
          option.textContent = opt.label;
          field.appendChild(option);
        });
      }).catch((err) => {
        console.error(`[SecurityMaintenance] Failed to load ${lookupKey}:`, err);
      });

      lookupPromises.push(promise);
    });

    await Promise.all(lookupPromises);
    console.info("[SecurityMaintenance] Lookup dropdowns populated.");
  };

  // Populate dropdowns on page load
  populateLookupDropdowns();

  // Button state management
  const setButtonState = (button, enabled) => {
    if (!button) return;
    button.style.opacity = enabled ? '1' : '0.5';
    button.disabled = !enabled;
  };

  const updateButtonStates = () => {
    switch (mode) {
      case 'default':
        // Default State (Page Load): View ✅, Cancel ✅
        setButtonState(viewBtn, true);
        setButtonState(addBtn, false);
        setButtonState(editBtn, false);
        setButtonState(deleteBtn, false);
        setButtonState(saveBtn, false);
        setButtonState(cancelBtn, true);
        break;

      case 'notFound':
        // Record Not Found State: View ✅, Add ✅, Cancel ✅
        setButtonState(viewBtn, true);
        setButtonState(addBtn, true);
        setButtonState(editBtn, false);
        setButtonState(deleteBtn, false);
        setButtonState(saveBtn, false);
        setButtonState(cancelBtn, true);
        break;

      case 'found':
        // Record Found State: View ✅, Edit ✅, Delete ✅, Cancel ✅
        setButtonState(viewBtn, true);
        setButtonState(addBtn, false);
        setButtonState(editBtn, true);
        setButtonState(deleteBtn, true);
        setButtonState(saveBtn, false);
        setButtonState(cancelBtn, true);
        break;

      case 'add':
        // Add Mode State: Save ✅, Cancel ✅
        setButtonState(viewBtn, false);
        setButtonState(addBtn, false);
        setButtonState(editBtn, false);
        setButtonState(deleteBtn, false);
        setButtonState(saveBtn, true);
        setButtonState(cancelBtn, true);
        break;

      case 'edit':
        // Edit Mode State: Save ✅, Cancel ✅
        setButtonState(viewBtn, false);
        setButtonState(addBtn, false);
        setButtonState(editBtn, false);
        setButtonState(deleteBtn, false);
        setButtonState(saveBtn, true);
        setButtonState(cancelBtn, true);
        break;
    }

    isEditMode = (mode === 'add' || mode === 'edit');
    recordNotFound = (mode === 'notFound');
  };

  const setFormFieldsReadonly = (readonly) => {
    // Select all input, select, textarea elements (not just those without readonly)
    const fields = form.querySelectorAll('input, select, textarea');
    fields.forEach(field => {
      // Skip the IssueNo field and Behind The Scene fields
      if (field.id === 'IssueNo' || 
          field.id === 'CreatedBy' || field.id === 'CreatedOn' ||
          field.id === 'ModifiedBy' || field.id === 'ModifiedOn' ||
          field.id === 'SupervisedBy' || field.id === 'SupervisedOn') {
        return;
      }
      if (readonly) {
        field.setAttribute('readonly', 'readonly');
        if (field.tagName === 'SELECT') {
          field.disabled = true;
        }
      } else {
        field.removeAttribute('readonly');
        if (field.tagName === 'SELECT') {
          field.disabled = false;
        }
      }
    });
  };

  const clearFormFields = (preserveIssueNo = false) => {
    const issueNoValue = preserveIssueNo ? document.getElementById('IssueNo')?.value : '';
    
    const fields = form.querySelectorAll('input, select, textarea');
    fields.forEach(field => {
      if (field.type === 'checkbox') {
        field.checked = false;
      } else if (field.tagName === 'SELECT') {
        field.selectedIndex = 0;
      } else if (!field.hasAttribute('readonly')) {
        field.value = '';
      }
    });

    if (preserveIssueNo && issueNoValue) {
      document.getElementById('IssueNo').value = issueNoValue;
    }
  };

  // Initialize to default state
  updateButtonStates();

  viewBtn.addEventListener("click", async () => {
    if (!window.ServiceLoader?.loadTreasuryService) {
      console.error("[SecurityMaintenance] ServiceLoader.loadTreasuryService is not available.");
      return;
    }

    await window.ServiceLoader.loadTreasuryService();
    if (!window.TreasuryService?.getSecurityMasterCustom) {
      console.error("[SecurityMaintenance] TreasuryService.getSecurityMasterCustom is not available.");
      return;
    }

    const session = getSession();
    const operatorId = session?.operatorID || session?.OperatorID || session?.operatorId || "";
    const bankId = session?.bankID || session?.BankID || window.Environment?.BankID || window.Environment?.bankID || "00";
    const ourBranchId =
      session?.ourBranchID ||
      session?.OurBranchID ||
      session?.branchID ||
      session?.BranchID ||
      window.Environment?.OurBranchID ||
      window.Environment?.ourBranchID ||
      "";

    const issueNumber = String(document.getElementById("IssueNo")?.value || "").trim();

    if (!issueNumber) {
      console.warn("[SecurityMaintenance] Enter Issue No. first.");
      return;
    }

    if (!ourBranchId) {
      console.warn(
        "[SecurityMaintenance] OurBranchID is empty. Set it in environment/session; the SP may return no data without it."
      );
    }

    if (!operatorId) {
      console.warn(
        "[SecurityMaintenance] OperatorID is empty (Auth session missing). The SP may return no data without it."
      );
    }

    const numericSerialId = /^\d+$/.test(issueNumber) ? Number(issueNumber) : 0;

    const requestData = {
      BankID: '00',
      OurBranchID: '1201',
      IssueNumber: issueNumber,
      OperatorID: 'JOY_WANJA',
      Direction: 0
    };

    window.__smLastGetSecurityMasterCustomRequestData = requestData;
    console.log("[SecurityMaintenance] GetSecurityMasterCustom requestData:", requestData);

    const response = await window.TreasuryService.getSecurityMasterCustom(requestData);
    window.__smLastGetSecurityMasterCustomResponse = response;
    console.log("[SecurityMaintenance] GetSecurityMasterCustom response:", response);

    if (!response?.success) {
      console.error("[SecurityMaintenance] GetSecurityMasterCustom failed:", response);
      return;
    }

    const record = extractMergedRecord(response);
    window.__smLastSecurityMasterCustomRecord = record;
    
    // Check if record has meaningful data (API returns empty object for non-existing records)
    const hasData = record && (
      record.IssueNumber || 
      record.Name || 
      record.SecurityType || 
      record.TenderDate ||
      record.CreatedBy
    );
    
    if (!record || !hasData) {
      console.warn("[SecurityMaintenance] No record found or record is empty.");
      currentRecord = null;
      mode = 'notFound';
      clearFormFields(true); // Preserve Issue Number
      updateButtonStates();
      alert('Security not found. You can click Add to create a new security with this Issue Number.');
      return;
    }

    // Record found successfully
    currentRecord = record;
    mode = 'found';
    setFormFieldsReadonly(true);

    const keyMap = {
      IssueNo: ["IssueNumber", "IssueNo", "IssueNo.", "IssueNo", "Issue"],
      TenderDate: ["TenderDate", "TenderDt"],
      SecurityType: ["SecurityType", "SecurityTypeID", "SecType", "SecTypeID"],
      ValueDate: ["ValueDate", "ValueDt"],
      SecurityCategory: ["SecurityCategory", "SecurityCategoryID", "SecCategory", "SecCategoryID"],
      TenorDays: ["TenorDays", "Tenor", "TenorDay"],
      Name: ["Name", "SecurityName", "SecurityDesc", "SecurityDescription"],
      CurrencyId: ["CurrencyID", "CurrencyId", "CurrencyCode"],
      MinAmount: ["MinAmount", "MinimumAmount", "MinAmt"],
      Rate: ["Rate", "InterestRate", "IntRate"],
      MaxAmount: ["MaxAmount", "MaximumAmount", "MaxAmt"],
      TaxRate: ["TaxRate", "Tax", "WithholdingTaxRate"],
      IsSuspended: ["IsSuspended", "Suspended", "IsSuspend"],
      MaturityDate: ["MaturityDate", "MaturityDt"],
      Remarks: ["Remarks", "Remark"],
      RedemptionType: ["ReedemptionType", "RedeemptionType", "RedemptionType", "RedemptionMode"],
      CreatedBy: ["CreatedBy", "CreatedByID"],
      CreatedOn: ["CreatedOn", "CreatedDate"],
      ModifiedBy: ["ModifiedBy", "ModifiedByID"],
      ModifiedOn: ["ModifiedOn", "ModifiedDate"],
      SupervisedBy: ["SupervisedBy", "SupervisedByID"],
      SupervisedOn: ["SupervisedOn", "SupervisedDate"]
    };

    bindRecordToForm(form, record, keyMap);
    updateButtonStates();
    console.info("[SecurityMaintenance] Security master details loaded.");
  });

  // Add button handler
  addBtn?.addEventListener('click', () => {
    currentRecord = null;
    mode = 'add';
    clearFormFields(true); // Preserve IssueNo when coming from notFound state
    setFormFieldsReadonly(false);
    updateButtonStates();
    console.info('[SecurityMaintenance] Add mode activated.');
  });

  // Edit button handler
  editBtn?.addEventListener('click', () => {
    if (!currentRecord) {
      alert('No record loaded to edit.');
      return;
    }
    mode = 'edit';
    setFormFieldsReadonly(false);
    updateButtonStates();
    console.info('[SecurityMaintenance] Edit mode activated.');
  });

  // Delete button handler
  deleteBtn?.addEventListener('click', async () => {
    if (!currentRecord) {
      alert('No record loaded to delete.');
      return;
    }
    
    const issueNo = document.getElementById('IssueNo')?.value || 'this security';
    const confirmed = confirm(`Are you sure you want to delete security ${issueNo}?`);
    
    if (!confirmed) return;

    if (!window.ServiceLoader?.loadTreasuryService) {
      console.error("[SecurityMaintenance] ServiceLoader.loadTreasuryService is not available.");
      return;
    }

    await window.ServiceLoader.loadTreasuryService();
    if (!window.TreasuryService?.deleteSecurityMasterCustom) {
      console.error("[SecurityMaintenance] TreasuryService.deleteSecurityMasterCustom is not available.");
      return;
    }

    const session = getSession();
    const bankId = window.Environment?.BankID || window.Environment?.bankID || "00";
    const ourBranchId =
      session?.ourBranchID ||
      session?.OurBranchID ||
      session?.branchID ||
      session?.BranchID ||
      window.Environment?.OurBranchID ||
      window.Environment?.ourBranchID ||
      "";

    const requestData = {
      BankID: '00',
      OurBranchID: '1201',
      IssueNumber: issueNo,
      UpdateCount: currentRecord?.UpdateCount || 0
    };

    console.log('[SecurityMaintenance] DeleteSecurityMasterCustom requestData:', requestData);

    try {
      const response = await window.TreasuryService.deleteSecurityMasterCustom(requestData);
      console.log('[SecurityMaintenance] DeleteSecurityMasterCustom response:', response);

      if (response?.Details) {
        console.log('[SecurityMaintenance] Delete Details:', JSON.stringify(response.Details, null, 2));
      }
      if (response?.data) {
        console.log('[SecurityMaintenance] Delete data:', JSON.stringify(response.data, null, 2));
      }

      const status = response?.Details?.Status || response?.data?.Status || response?.code;
      const apiMessage = response?.Details?.Message || response?.data?.Message || response?.message;
      
      const isSuccess = response?.success === true || 
                       response?.success === 'true' ||
                       response?.code === '00' ||
                       response?.code === 0 ||
                       status === '00' ||
                       status === '0' ||
                       status === 0;

      if (!isSuccess) {
        console.error('[SecurityMaintenance] DeleteSecurityMasterCustom failed:', response);
        const errorMsg = apiMessage || response?.message || response?.Message || response?.error || 'Unknown error';
        alert(`Failed to delete security: ${errorMsg}`);
        return;
      }

      alert(`Security ${issueNo} deleted successfully!`);
      console.info('[SecurityMaintenance] Security deleted successfully.');

      // Clear form and return to default state
      clearFormFields(false);
      currentRecord = null;
      mode = 'default';
      setFormFieldsReadonly(true);
      updateButtonStates();
    } catch (error) {
      console.error('[SecurityMaintenance] Delete error:', error);
      alert(`Error deleting security: ${error.message || error}`);
    }
  });

  // Helper to parse display date to API format (yyyy-MM-dd)
  const parseDateForAPI = (displayDate) => {
    if (!displayDate) return '';
    const text = String(displayDate).trim();
    
    // Already in ISO format
    if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
      return text.substring(0, 10);
    }
    
    // Parse dd/MMM/yyyy format
    const match = text.match(/^(\d{1,2})\/(\w{3})\/(\d{4})/);
    if (!match) return '';
    
    const [, day, monthName, year] = match;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthIdx = months.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
    
    if (monthIdx === -1) return '';
    
    const mm = String(monthIdx + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  };

  // Helper to get current datetime for SQL Server
  const getCurrentDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  // Save button handler
  saveBtn?.addEventListener('click', async () => {
    if (mode !== 'add' && mode !== 'edit') return;

    const issueNo = document.getElementById('IssueNo')?.value?.trim();
    if (!issueNo) {
      alert('Please enter an Issue Number.');
      return;
    }

    if (!window.ServiceLoader?.loadTreasuryService) {
      console.error("[SecurityMaintenance] ServiceLoader.loadTreasuryService is not available.");
      return;
    }

    await window.ServiceLoader.loadTreasuryService();
    if (!window.TreasuryService?.addEditSecurityMasterCustom) {
      console.error("[SecurityMaintenance] TreasuryService.addEditSecurityMasterCustom is not available.");
      return;
    }

    const session = getSession();
    const operatorId = session?.operatorID || session?.OperatorID || session?.operatorId || "";
    const ourBranchId =
      session?.ourBranchID ||
      session?.OurBranchID ||
      session?.branchID ||
      session?.BranchID ||
      window.Environment?.OurBranchID ||
      window.Environment?.ourBranchID ||
      "";

    const getFieldValue = (id) => {
      const field = document.getElementById(id);
      if (!field) return null;
      
      if (field.type === 'checkbox') {
        return field.checked ? 1 : 0;
      }
      
      const value = field.value?.trim();
      return value || null;
    };

    

    const currentDateTime = getCurrentDateTime();
    const requestData = {
      OurBranchID: '1201',
      IssueNumber: getFieldValue('IssueNo') || '',
      TenderDate: parseDateForAPI(getFieldValue('TenderDateTime')),
      SecurityType: getFieldValue('SecurityType') || '',
      SecurityCategory: getFieldValue('SecurityCategory') || '',
      Name: getFieldValue('Name') || '',
      ReedemptionType: getFieldValue('RedemptionType') || '',
      ValueDate: parseDateForAPI(getFieldValue('ValueDate')),
      Tenor: getFieldValue('TenorDays') ? parseInt(getFieldValue('TenorDays'), 10) : 0,
      MaturityDate: parseDateForAPI(getFieldValue('MaturityDateTime')),
      Rate: getFieldValue('Rate') ? parseFloat(getFieldValue('Rate')) : 0,
      CurrencyID: getFieldValue('CurrencyId') || '',
      MaxAmount: getFieldValue('MaxAmount') ? parseFloat(getFieldValue('MaxAmount')) : 0,
      MinAmount: getFieldValue('MinAmount') ? parseFloat(getFieldValue('MinAmount')) : 0,
      TaxRate: getFieldValue('TaxRate') ? parseFloat(getFieldValue('TaxRate')) : 0,
      IsSuspended: getFieldValue('IsSuspended'),
      Remarks: getFieldValue('Remarks') || '',
      CreatedBy:'JOY_WANJA',
      CreatedOn: mode === 'add' ? currentDateTime : (currentRecord?.CreatedOn || currentDateTime),
      ModifiedBy: 'JOY_WANJA',
      ModifiedOn: currentDateTime,
      SupervisedBy: currentRecord?.SupervisedBy || '',
      SupervisedOn: currentRecord?.SupervisedOn || '',
      UpdateCount: currentRecord?.UpdateCount || 1,
      DetailRecord: ''
    };

    console.log(`[SecurityMaintenance] Mode: ${mode}`);
    console.log(`[SecurityMaintenance] CurrentRecord:`, currentRecord);
    console.log(`[SecurityMaintenance] AddEditSecurityMasterCustom requestData (${mode} mode):`, requestData);

    try {
      const response = await window.TreasuryService.addEditSecurityMasterCustom(requestData);
      console.log('[SecurityMaintenance] AddEditSecurityMasterCustom response:', response);
      
      // Log the full Details and data to see what the API actually returned
      if (response?.Details) {
        console.log('[SecurityMaintenance] Details:', JSON.stringify(response.Details, null, 2));
      }
      if (response?.data) {
        console.log('[SecurityMaintenance] data:', JSON.stringify(response.data, null, 2));
      }

      const status = response?.Details?.Status || response?.data?.Status || response?.code;
      const apiMessage = response?.Details?.Message || response?.data?.Message || response?.message;
      
      const isSuccess = response?.success === true || 
                       response?.success === 'true' ||
                       response?.code === '00' ||
                       response?.code === 0 ||
                       status === '00' ||
                       status === '0' ||
                       status === 0;

      if (!isSuccess) {
        console.error('[SecurityMaintenance] AddEditSecurityMasterCustom failed:', response);
        const errorMsg = apiMessage || response?.message || response?.Message || response?.error || 'Unknown error';
        alert(`Failed to ${mode === 'add' ? 'create' : 'update'} security: ${errorMsg}`);
        return;
      }

      alert(`Security ${mode === 'add' ? 'created' : 'updated'} successfully!`);
      console.info(`[SecurityMaintenance] Security ${mode === 'add' ? 'created' : 'updated'} successfully.`);

      currentRecord = requestData;
      mode = 'found';
      setFormFieldsReadonly(true);
      updateButtonStates();
    } catch (error) {
      console.error('[SecurityMaintenance] Save error:', error);
      alert(`Error saving security: ${error.message || error}`);
    }
  });

  // Cancel button handler
  cancelBtn?.addEventListener('click', () => {
    if (mode === 'edit') {
      // Revert to last loaded record
      if (currentRecord) {
        const keyMap = {
          IssueNo: ["IssueNumber", "IssueNo", "IssueNo.", "IssueNo", "Issue"],
          TenderDate: ["TenderDate", "TenderDt"],
          SecurityType: ["SecurityType", "SecurityTypeID", "SecType", "SecTypeID"],
          ValueDate: ["ValueDate", "ValueDt"],
          SecurityCategory: ["SecurityCategory", "SecurityCategoryID", "SecCategory", "SecCategoryID"],
          TenorDays: ["TenorDays", "Tenor", "TenorDay"],
          Name: ["Name", "SecurityName", "SecurityDesc", "SecurityDescription"],
          CurrencyId: ["CurrencyID", "CurrencyId", "CurrencyCode"],
          MinAmount: ["MinAmount", "MinimumAmount", "MinAmt"],
          Rate: ["Rate", "InterestRate", "IntRate"],
          MaxAmount: ["MaxAmount", "MaximumAmount", "MaxAmt"],
          TaxRate: ["TaxRate", "Tax", "WithholdingTaxRate"],
          IsSuspended: ["IsSuspended", "Suspended", "IsSuspend"],
          MaturityDate: ["MaturityDate", "MaturityDt"],
          Remarks: ["Remarks", "Remark"],
          RedemptionType: ["ReedemptionType", "RedeemptionType", "RedemptionType", "RedemptionMode"],
          CreatedBy: ["CreatedBy", "CreatedByID"],
          CreatedOn: ["CreatedOn", "CreatedDate"],
          ModifiedBy: ["ModifiedBy", "ModifiedByID"],
          ModifiedOn: ["ModifiedOn", "ModifiedDate"],
          SupervisedBy: ["SupervisedBy", "SupervisedByID"],
          SupervisedOn: ["SupervisedOn", "SupervisedDate"]
        };
        bindRecordToForm(form, currentRecord, keyMap);
        mode = 'found';
        setFormFieldsReadonly(true);
      }
    } else {
      // Clear form and return to default state
      clearFormFields(false);
      currentRecord = null;
      mode = 'default';
      setFormFieldsReadonly(true);
    }
    updateButtonStates();
    console.info('[SecurityMaintenance] Cancelled, returned to:', mode);
  });
});
