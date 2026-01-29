(() => {
  if (window.__kairoFixedAssetMaintenanceLoaded) return;
  window.__kairoFixedAssetMaintenanceLoaded = true;

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function getSessionSafe() {
    try {
      return window.AuthService?.getSession?.() || null;
    } catch {
      return null;
    }
  }

  function formatSmallDateTime(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(date.getMonth() + 1)}/${pad(date.getDate())}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function getActionButton(label) {
    const desired = String(label || '').trim().toLowerCase();
    return qsa('.cm-legacy-actions .cm-shell__action').find(
      (btn) => (btn.textContent || '').trim().toLowerCase() === desired
    );
  }

  function normalizeDateInput(value) {
    if (!value) return '';
    if (typeof value === 'string' && value.includes('T')) {
      return value.split('T')[0];
    }
    return String(value);
  }

  function setInputValue(id, value) {
    const el = qs('#' + id);
    if (!el) return;
    const v = value == null || value === 'null' ? '' : value;
    if (el.type === 'date' || id.toLowerCase().includes('date') || id.toLowerCase().includes('on')) {
      el.value = normalizeDateInput(v);
    } else {
      el.value = String(v);
    }
  }

  function bindAssetResponseToForm({ assetRow, metricsRow }) {
    if (!assetRow && !metricsRow) return;

    if (assetRow) {
      setInputValue('branchId', assetRow.OurBranchID);
      setInputValue('branchName', assetRow.BranchName);
      setInputValue('assetId', assetRow.FixedAssetID);
      setInputValue('description', assetRow.Description);

      const assetTypeSelect = qs('#assetType');
      if (assetTypeSelect && assetRow.FixedAssetTypeID) {
        assetTypeSelect.value = assetRow.FixedAssetTypeID;
      }

      const assetSubTypeSelect = qs('#assetSubType');
      if (assetSubTypeSelect && assetRow.FixedAssetSubTypeID) {
        assetSubTypeSelect.value = assetRow.FixedAssetSubTypeID;
      }

      const acquisitionBySelect = qs('#acquisitionBy');
      if (acquisitionBySelect && assetRow.AcquisitionByID) {
        acquisitionBySelect.value = assetRow.AcquisitionByID;
      }

      setInputValue('acquisitionDate', assetRow.PurchaseDate || assetRow.BookDate);
      setInputValue('acquisitionNo', assetRow.AquisitionNo);
      setInputValue('fromBranchId', assetRow.FromBranchID);
      setInputValue('vendorId', assetRow.VendorID);
      setInputValue('assetLocationId', assetRow.AssetLocationID);
      setInputValue('location', assetRow.AssetLocation || assetRow.Location);
      setInputValue('label', assetRow.Label);
      setInputValue('brandName', assetRow.BrandName);
      setInputValue('noOfItems', assetRow.NoOfItems);
      setInputValue('model', assetRow.Model);
      setInputValue('assetValue', assetRow.AssetValue);
      setInputValue('expectedAssetLife', assetRow.ExpectedAssetLife);
      setInputValue('apprDeprStartDate', assetRow.DepreciationStartDate);
      setInputValue('salvageValue', assetRow.SalvageValue);
      setInputValue('remarks', assetRow.Remarks);

      setInputValue('createdBy', assetRow.CreatedBy);
      setInputValue('createdOn', assetRow.CreatedOn);
      setInputValue('modifiedBy', assetRow.ModifiedBy);
      setInputValue('modifiedOn', assetRow.ModifiedOn);
      setInputValue('supervisedBy', assetRow.SupervisedBy);
      setInputValue('supervisedOn', assetRow.SupervisedOn);
    }

    if (metricsRow) {
      setInputValue('accDep', metricsRow.AccumulatedDepAmount);
      setInputValue('depRate', metricsRow.DepreciationRate);
      setInputValue('disposedValue', metricsRow.DisposedAmount);
      setInputValue('depAppliedUpto', metricsRow.DepreciationAppliedUpto);
      setInputValue('bookValue', metricsRow.BookValue);
      setInputValue('nextDepDate', metricsRow.NextDepreciationDate);
      setInputValue('status', metricsRow.Status || metricsRow.StatusID);
      setInputValue('itemsOnHand', metricsRow.NoOfItemsOnHand);
    }
  }

  async function populateAssetTypeDropdown() {
    const select = qs('#assetType');
    if (!select) return;

    if (!window.customCodesLookupService?.getCustomCodeOptions) {
      console.error('[FixedAssetMaintenance] customCodesLookupService not available');
      return;
    }

    const currentValue = select.value;
    select.innerHTML = '<option value="">--Select--</option>';

    try {
      const options = await window.customCodesLookupService.getCustomCodeOptions('DepreciationRateID');
      options.forEach((opt) => {
        const option = document.createElement('option');
        option.value = opt.value;
        option.textContent = opt.label;
        select.appendChild(option);
      });

      if (currentValue) {
        select.value = currentValue;
      }
    } catch (err) {
      console.error('[FixedAssetMaintenance] Failed to populate asset type dropdown:', err);
    }
  }

  async function handleViewClick(e) {
    e.preventDefault();

    const assetIdInput = qs('#assetId');
    const branchIdInput = qs('#branchId');

    const fixedAssetId = (assetIdInput?.value || '').trim();
    if (!fixedAssetId) {
      alert('Please enter an Asset ID before viewing.');
      return;
    }

    const env = window.Environment || {};
    const session = getSessionSafe() || {};

    const bankId = env.defaultBankId || env.BankID || '00';
    const branchId = (branchIdInput?.value || '').trim() || env.OurBranchID || env.defaultOurBranchId || '0101';
    const operatorId = session.operatorId || session.OperatorID || 'CSADM';
    const workingDate = formatSmallDateTime(new Date());

    const requestData = {
      BankID: bankId,
      OurBranchID: branchId,
      FixedAssetID: fixedAssetId,
      OperatorID: operatorId,
      WorkingDate: workingDate,
    };

    if (!window.FixedAssetsService?.getFA) {
      console.error('[FixedAssetMaintenance] FixedAssetsService.getFA is not available');
      alert('Fixed Asset service is not available.');
      return;
    }

    console.log('[FixedAssetMaintenance] Requesting asset:', requestData);

    try {
      const resp = await window.FixedAssetsService.getFA(requestData);
      console.log('[FixedAssetMaintenance] Service response:', resp);

      if (resp && resp.success) {
        const data = resp.data || resp;

        // Details02: primary asset record
        let assetRow = null;
        if (Array.isArray(data?.Details02) && data.Details02.length > 0) {
          assetRow = data.Details02[0];
        } else if (Array.isArray(data?.Details) && data.Details.length > 0) {
          assetRow = data.Details[0];
        }

        // Details01: metrics/behind-the-scenes
        let metricsRow = null;
        if (Array.isArray(data?.Details01) && data.Details01.length > 0) {
          metricsRow = data.Details01[0];
        }

        if (!assetRow && !metricsRow) {
          alert('No asset record found for the given Asset ID.');
          return;
        }

        console.log('[FixedAssetMaintenance] Asset row:', assetRow);
        console.log('[FixedAssetMaintenance] Metrics row:', metricsRow);
        bindAssetResponseToForm({ assetRow, metricsRow });
        alert('Asset record loaded successfully.');
      } else {
        const message = resp?.message || 'Failed to load asset record.';
        alert(message);
      }
    } catch (err) {
      console.error('[FixedAssetMaintenance] View error:', err);
      alert('Error loading asset record.');
    }
  }

  window.addEventListener('load', () => {
    const viewBtn = getActionButton('View');
    if (viewBtn) {
      viewBtn.addEventListener('click', handleViewClick);
    }

    populateAssetTypeDropdown();
  });
})();
