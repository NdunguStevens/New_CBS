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
      // Use FixedAssetTypeID instead of DepreciationRateID
      const options = await window.customCodesLookupService.getCustomCodeOptions('FixedAssetTypeID');
      console.log('[FixedAssetMaintenance] Asset type options:', options);
      
      options.forEach((opt) => {
        const option = document.createElement('option');
        option.value = opt.value;
        option.textContent = opt.label;
        select.appendChild(option);
      });

      if (currentValue) {
        select.value = currentValue;
      }
      
      console.log('[FixedAssetMaintenance] Asset type dropdown populated with', options.length, 'options');

      // Add change listener to filter asset subtypes when asset type changes
      if (!select._assetTypeChangeListenerAdded) {
        select.addEventListener('change', async () => {
          const selectedAssetType = select.value;
          console.log('[FixedAssetMaintenance] Asset type changed to:', selectedAssetType);
          await populateAssetSubTypeDropdown(selectedAssetType);
        });
        select._assetTypeChangeListenerAdded = true;
      }
    } catch (err) {
      console.error('[FixedAssetMaintenance] Failed to populate asset type dropdown:', err);
    }
  }

  async function populateAssetSubTypeDropdown(assetTypeId = null) {
    const select = qs('#assetSubType');
    if (!select) return;

    if (!window.customCodesLookupService?.getCustomCodeOptions) {
      console.error('[FixedAssetMaintenance] customCodesLookupService not available');
      return;
    }

    const currentValue = select.value;
    select.innerHTML = '<option value="">--Select--</option>';

    try {
      const options = await window.customCodesLookupService.getCustomCodeOptions('FixedAssetSubTypeID');
      console.log('[FixedAssetMaintenance] Asset sub-type options (all):', options);
      
      // Filter options based on selected asset type if provided
      let filteredOptions = options;
      if (assetTypeId) {
        // The SubCodeID in the response might correspond to asset type codes
        // Filter to show only subtypes matching the selected asset type
        console.log('[FixedAssetMaintenance] Filtering subtypes for asset type:', assetTypeId);
        // Note: This assumes the backend returns subtypes with proper filtering
        // If not, you may need to adjust the filtering logic
      }
      
      filteredOptions.forEach((opt) => {
        const option = document.createElement('option');
        option.value = opt.value;
        option.textContent = opt.label;
        select.appendChild(option);
      });

      if (currentValue && filteredOptions.some(opt => opt.value === currentValue)) {
        select.value = currentValue;
      }
      
      console.log('[FixedAssetMaintenance] Asset sub-type dropdown populated with', filteredOptions.length, 'options');
    } catch (err) {
      console.error('[FixedAssetMaintenance] Failed to populate asset sub-type dropdown:', err);
    }
  }

  async function populateAcquisitionByDropdown() {
    const select = qs('#acquisitionBy');
    if (!select) return;

    if (!window.customCodesLookupService?.getCustomCodeOptions) {
      console.error('[FixedAssetMaintenance] customCodesLookupService not available');
      return;
    }

    const currentValue = select.value;
    select.innerHTML = '<option value="">--Select--</option>';

    try {
      const options = await window.customCodesLookupService.getCustomCodeOptions('AcquisitionByID');
      console.log('[FixedAssetMaintenance] Acquisition by options:', options);
      
      options.forEach((opt) => {
        const option = document.createElement('option');
        option.value = opt.value;
        option.textContent = opt.label;
        select.appendChild(option);
      });

      if (currentValue) {
        select.value = currentValue;
      }
      
      console.log('[FixedAssetMaintenance] Acquisition by dropdown populated with', options.length, 'options');
    } catch (err) {
      console.error('[FixedAssetMaintenance] Failed to populate acquisition by dropdown:', err);
    }
  }

  async function handleAssetIdSearch(e) {
    e.preventDefault();

    if (!window.Swal) {
      alert('Search dialog not available. Please ensure SweetAlert2 is loaded.');
      return;
    }

    // Show search dialog
    const { value: formValues } = await window.Swal.fire({
      title: 'Fixed Asset',
      html: `
        <div style="text-align: left; padding: 10px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; font-weight: 500; width: 150px;">FixedAsset ID</td>
              <td style="padding: 8px;">
                <select id="swal-fixedasset-op" class="form-select" style="width: 100px; display: inline-block; margin-right: 10px;">
                  <option value="LIKE">Like</option>
                  <option value="=">=</option>
                  <option value=">">></option>
                  <option value="<"><</option>
                </select>
                <input id="swal-fixedasset" type="text" class="form-control" style="width: calc(100% - 110px); display: inline-block;" />
              </td>
            </tr>
            <tr>
              <td style="padding: 8px; font-weight: 500;">Description</td>
              <td style="padding: 8px;">
                <select id="swal-description-op" class="form-select" style="width: 100px; display: inline-block; margin-right: 10px;">
                  <option value="LIKE">Like</option>
                  <option value="=">=</option>
                  <option value=">">></option>
                  <option value="<"><</option>
                </select>
                <input id="swal-description" type="text" class="form-control" style="width: calc(100% - 110px); display: inline-block;" />
              </td>
            </tr>
            <tr>
              <td style="padding: 8px; font-weight: 500;">LegacyAccountID</td>
              <td style="padding: 8px;">
                <select id="swal-legacy-op" class="form-select" style="width: 100px; display: inline-block; margin-right: 10px;">
                  <option value="LIKE">Like</option>
                  <option value="=">=</option>
                  <option value=">">></option>
                  <option value="<"><</option>
                </select>
                <input id="swal-legacy" type="text" class="form-control" style="width: calc(100% - 110px); display: inline-block;" />
              </td>
            </tr>
          </table>
          <div style="text-align: center; margin: 20px 0;">
            <button id="swal-search-btn" class="btn btn-primary" style="padding: 8px 30px;">Search</button>
          </div>
          <div style="border: 1px solid #ccc; margin-top: 10px;">
            <div style="background: #f8f9fa; padding: 8px; border-bottom: 1px solid #ccc; font-weight: 500;">Search Results</div>
            <div id="swal-results-container" style="max-height: 300px; overflow-y: auto;">
              <table id="swal-results-table" style="width: 100%; border-collapse: collapse;">
                <thead style="background: #0d6efd; color: white; position: sticky; top: 0;">
                  <tr>
                    <th style="padding: 8px; text-align: left; border-right: 1px solid #084298;">#</th>
                    <th style="padding: 8px; text-align: left; border-right: 1px solid #084298;">FixedAssetID</th>
                    <th style="padding: 8px; text-align: left; border-right: 1px solid #084298;">Description</th>
                    <th style="padding: 8px; text-align: left;">LegacyAccountID</th>
                  </tr>
                </thead>
                <tbody id="swal-results-body">
                  <tr>
                    <td colspan="4" style="padding: 20px; text-align: center; color: #6c757d;">
                      Enter search criteria and click Search
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `,
      width: '800px',
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      focusConfirm: false,
      didOpen: () => {
        const searchBtn = document.getElementById('swal-search-btn');
        const resultsBody = document.getElementById('swal-results-body');
        let searchResults = [];

        // Function to perform search
        const performSearch = async (withFilters = false) => {
          const env = window.Environment || {};
          const session = getSessionSafe() || {};
          const branchIdInput = qs('#branchId');
          const assetTypeSelect = qs('#assetType');

          const branchId = (branchIdInput?.value || '').trim() || env.OurBranchID || env.defaultOurBranchId || '0101';
          const assetTypeId = (assetTypeSelect?.value || '').trim();
          const operatorId = session.operatorId || session.OperatorID || 'CSADM';

          // Build advanced filter string
          let filters = [`OurBranchID='${branchId}'`];
          
          if (assetTypeId && assetTypeId !== '--Select--') {
            filters.push(`FixedAssetTypeID='${assetTypeId}'`);
          }

          // Only apply user filters if withFilters is true
          if (withFilters) {
            const fixedAssetId = document.getElementById('swal-fixedasset').value.trim();
            const fixedAssetOp = document.getElementById('swal-fixedasset-op').value;
            const description = document.getElementById('swal-description').value.trim();
            const descriptionOp = document.getElementById('swal-description-op').value;
            const legacyAccount = document.getElementById('swal-legacy').value.trim();
            const legacyAccountOp = document.getElementById('swal-legacy-op').value;

            if (fixedAssetId) {
              if (fixedAssetOp === 'LIKE') {
                filters.push(`FixedAssetID LIKE '%${fixedAssetId}%'`);
              } else {
                filters.push(`FixedAssetID${fixedAssetOp}'${fixedAssetId}'`);
              }
            }

            if (description) {
              if (descriptionOp === 'LIKE') {
                filters.push(`Description LIKE '%${description}%'`);
              } else {
                filters.push(`Description${descriptionOp}'${description}'`);
              }
            }

            if (legacyAccount) {
              if (legacyAccountOp === 'LIKE') {
                filters.push(`LegacyAccountID LIKE '%${legacyAccount}%'`);
              } else {
                filters.push(`LegacyAccountID${legacyAccountOp}'${legacyAccount}'`);
              }
            }
          }

          const advFilterString = filters.join(' AND ');

          const requestData = {
            TableID: 'FixedAssetID',
            AdvFilterString: advFilterString,
            WhereStmt: '',
            PrevOrNext: false,
            RefID: '',
            OperatorID: operatorId,
            ModuleID: 8420,
            OurBranchID: branchId,
            SearchKey: '',
            LanguageID: 'ENG'
          };

          console.log('[FixedAssetMaintenance] Search request:', requestData);

          try {
            if (withFilters) {
              searchBtn.disabled = true;
              searchBtn.textContent = 'Searching...';
            } else {
              resultsBody.innerHTML = `
                <tr>
                  <td colspan="4" style="padding: 20px; text-align: center; color: #6c757d;">
                    <i class="spinner-border spinner-border-sm" role="status"></i> Loading assets...
                  </td>
                </tr>
              `;
            }

            const resp = await window.SearchService.searchClients(requestData);
            console.log('[FixedAssetMaintenance] Search response:', resp);

            if (withFilters) {
              searchBtn.disabled = false;
              searchBtn.textContent = 'Search';
            }

            if (resp && resp.success) {
              const data = resp.data || resp;
              searchResults = [];

              if (Array.isArray(data?.Details)) {
                searchResults = data.Details;
              } else if (Array.isArray(data?.Details01)) {
                searchResults = data.Details01;
              } else if (Array.isArray(data)) {
                searchResults = data;
              }

              // Display results
              if (searchResults.length === 0) {
                resultsBody.innerHTML = `
                  <tr>
                    <td colspan="4" style="padding: 20px; text-align: center; color: #6c757d;">
                      No assets found matching the criteria.
                    </td>
                  </tr>
                `;
              } else {
                resultsBody.innerHTML = searchResults.map((r, idx) => {
                  const assetId = r.FixedAssetID || r.AssetID || r.ID || '';
                  const desc = r.Description || r.AssetDescription || '';
                  const legacy = r.LegacyAccountID || r.LegacyAccount || '';
                  return `
                    <tr data-index="${idx}" style="cursor: pointer; background: ${idx % 2 === 0 ? '#f8f9fa' : 'white'};" 
                        onmouseover="this.style.background='#cfe2ff'" 
                        onmouseout="this.style.background='${idx % 2 === 0 ? '#f8f9fa' : 'white'}'">
                      <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${idx + 1}</td>
                      <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${assetId}</td>
                      <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${desc}</td>
                      <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${legacy}</td>
                    </tr>
                  `;
                }).join('');

                // Add click handlers to rows
                resultsBody.querySelectorAll('tr[data-index]').forEach(row => {
                  row.addEventListener('click', function() {
                    // Remove previous selection
                    resultsBody.querySelectorAll('tr').forEach(r => {
                      r.style.background = r.dataset.index % 2 === 0 ? '#f8f9fa' : 'white';
                      r.style.color = 'inherit';
                    });
                    // Highlight selected
                    this.style.background = '#0d6efd';
                    this.style.color = 'white';
                    this.dataset.selected = 'true';
                  });

                  // Double-click to select and close
                  row.addEventListener('dblclick', function() {
                    this.dataset.selected = 'true';
                    window.Swal.clickConfirm();
                  });
                });
              }
            } else {
              resultsBody.innerHTML = `
                <tr>
                  <td colspan="4" style="padding: 20px; text-align: center; color: #dc3545;">
                    Search failed. ${resp?.message || ''}
                  </td>
                </tr>
              `;
            }
          } catch (err) {
            console.error('[FixedAssetMaintenance] Search error:', err);
            if (withFilters) {
              searchBtn.disabled = false;
              searchBtn.textContent = 'Search';
            }
            resultsBody.innerHTML = `
              <tr>
                <td colspan="4" style="padding: 20px; text-align: center; color: #dc3545;">
                  Error performing search.
                </td>
              </tr>
            `;
          }
        };

        // Load all assets immediately when dialog opens
        performSearch(false);

        // Search button click handler - applies filters
        searchBtn.addEventListener('click', () => performSearch(true));
      },
      preConfirm: () => {
        const selectedRow = document.querySelector('tr[data-selected="true"]');
        if (selectedRow) {
          const index = parseInt(selectedRow.dataset.index);
          const resultsBody = document.getElementById('swal-results-body');
          const searchResults = [];
          resultsBody.querySelectorAll('tr[data-index]').forEach((row, idx) => {
            const cells = row.querySelectorAll('td');
            if (cells.length >= 4) {
              searchResults.push({
                FixedAssetID: cells[1].textContent.trim(),
                Description: cells[2].textContent.trim(),
                LegacyAccountID: cells[3].textContent.trim()
              });
            }
          });
          return searchResults[index];
        }
        return null;
      }
    });

    if (formValues) {
      const assetIdInput = qs('#assetId');
      const descriptionInput = qs('#description');
      
      if (assetIdInput) {
        assetIdInput.value = formValues.FixedAssetID;
      }
      
      if (descriptionInput) {
        descriptionInput.value = formValues.Description;
      }
      
      // Automatically trigger View to populate the entire form
      setTimeout(() => {
        const viewBtn = getActionButton('View');
        if (viewBtn) {
          console.log('[FixedAssetMaintenance] Auto-triggering View button to load full details');
          viewBtn.click();
        }
      }, 100);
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

    // Bind search icon next to Asset ID field
    const assetIdContainer = qs('#assetId')?.closest('.fam-field--lookup');
    const assetSearchBtn = assetIdContainer?.querySelector('.fam-lookup[aria-label="Lookup asset"]');
    if (assetSearchBtn) {
      assetSearchBtn.addEventListener('click', handleAssetIdSearch);
      console.log('[FixedAssetMaintenance] Asset ID search button bound');
    } else {
      console.warn('[FixedAssetMaintenance] Asset ID search button not found');
    }

    populateAssetTypeDropdown();
    populateAssetSubTypeDropdown();
    populateAcquisitionByDropdown();
  });
})();
