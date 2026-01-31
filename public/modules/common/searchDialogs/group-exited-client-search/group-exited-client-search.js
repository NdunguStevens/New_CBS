(function (global) {
    const btnSearch = document.getElementById('btnSearch');
    const tableBody = document.getElementById('resultsBody');
    const searchFields = document.querySelectorAll('.search-field');

    let selectedRow = null;
    let selectedData = null;
    let parentContext = null;

    // Get context from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const branchFromUrl = urlParams.get('branch') || '0603';
    const centerFromUrl = urlParams.get('centerId') || '';
    const groupFromUrl = urlParams.get('groupId') || '';

    // Load dependencies using ServiceLoader
    (async () => {
        const { ServiceLoader } = global;
        if (!ServiceLoader) return;
        try {
            await ServiceLoader.loadCore();
            await ServiceLoader.loadScript('../../../../assets/js/services/shared/lookupService.js');
            init();
        } catch (err) {
            console.error('Error loading services:', err);
        }
    })();

    function init() {
        console.log('[Exited Client Search] Dialog initialized');

        // Get parent context or use URL parameters
        if (window.parent && window.parent.parentContext) {
            parentContext = window.parent.parentContext;
            console.log('[Exited Client Search] Parent context:', parentContext);
        } else {
            // Fallback to URL parameters
            parentContext = {
                branchId: branchFromUrl,
                centerId: centerFromUrl,
                groupId: groupFromUrl
            };
            console.log('[Exited Client Search] Using URL parameters as context:', parentContext);
        }

        if (btnSearch) {
            btnSearch.addEventListener('click', function(e) {
                e.preventDefault();
                onSearch();
            });
        }

        // Allow Enter key to search
        searchFields.forEach(field => {
            field.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    onSearch();
                }
            });
        });

        // Handle table row clicks for selection and confirmation
        if (tableBody) {
            tableBody.addEventListener('click', (e) => {
                const tr = e.target.closest('tr');
                if (!tr || !tr.dataset.row) return;

                // Highlight logic
                if (selectedRow) selectedRow.classList.remove('selected');
                selectedRow = tr;
                selectedRow.classList.add('selected');

                selectedData = JSON.parse(tr.dataset.row);

                // Single click selects and confirms (closes dialog)
                onConfirmSelection();
            });
        }

        // Load all exited clients on init
        onSearch();
    }

    async function onSearch() {
        // Show searching message immediately
        if (tableBody) tableBody.innerHTML = '<tr><td colspan="4" class="text-center">Searching...</td></tr>';

        // Validate parent context
        if (!parentContext || !parentContext.branchId) {
            renderError('Branch context is required');
            return;
        }

        if (!parentContext.centerId) {
            renderError('Please select a Center first');
            return;
        }

        if (!parentContext.groupId) {
            renderError('Please select a Group first');
            return;
        }

        // Get search values
        const clientIdField = document.getElementById('ClientID');
        const clientNameField = document.getElementById('ClientName');
        const searchClientId = clientIdField ? clientIdField.value.trim() : '';
        const searchClientName = clientNameField ? clientNameField.value.trim() : '';

        // Get filter operators
        const clientIdOp = clientIdField ? clientIdField.closest('.form-control-group').querySelector('.filter-op').value : 'Like';
        const clientNameOp = clientNameField ? clientNameField.closest('.form-control-group').querySelector('.filter-op').value : 'Like';

        // Build WhereStmt based on search conditions
        const conditions = [];
        if (searchClientId) {
            if (clientIdOp === 'Exactly') {
                conditions.push(`GroupExitedClientID='${searchClientId}'`);
            } else {
                conditions.push(`GroupExitedClientID LIKE '%${searchClientId}%'`);
            }
        }
        if (searchClientName) {
            if (clientNameOp === 'Exactly') {
                conditions.push(`GroupExitedClientName='${searchClientName}'`);
            } else {
                conditions.push(`GroupExitedClientName LIKE '%${searchClientName}%'`);
            }
        }
        const whereStmt = conditions.length > 0 ? conditions.join(' AND ') : '';

        // Build AdvFilterString with parent context
        const advFilterString = `OurBranchID='${parentContext.branchId}' AND GroupID='${parentContext.centerId}' AND SubGroupID='${parentContext.groupId}'`;

        const payload = {
            TableID: 'GroupExitedClientID',
            OurBranchID: parentContext.branchId,
            WhereStmt: whereStmt,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: advFilterString,
            OperatorID: 'CSADM',
            ModuleID: 5170,
            SearchKey: null,
            LanguageID: 'en'
        };

        console.log('[Exited Client Search] Search payload:', payload);

        try {
            const result = await global.LookupService.getSearchResult(payload);
            console.log('[Exited Client Search] Search result:', result);

            if (result.success) {
                const clients = Array.isArray(result.data) ? result.data : (result.data?.Table || []);
                renderResults(clients);
            } else {
                renderError(result.message || "Search failed.");
            }
        } catch (err) {
            console.error('[Exited Client Search] Search error:', err);
            renderError("Error occurred during search.");
        }
    }

    function renderResults(data) {
        if (!tableBody) return;

        const rows = Array.isArray(data) ? data : [];

        if (rows.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No results found.</td></tr>';
            return;
        }

        tableBody.innerHTML = rows.map((row) => {
            const jsonData = JSON.stringify(row).replace(/"/g, '&quot;');
            return `
                <tr data-row="${jsonData}">
                    <td>${row.GroupExitedClientID || row.ClientID || ''}</td>
                    <td>${row.GroupExitedClientName || row.ClientName || ''}</td>
                    <td>${row.ExitDate || ''}</td>
                    <td>${row.ExitReason || ''}</td>
                </tr>
            `;
        }).join('');
    }

    function renderError(msg) {
        if (tableBody) tableBody.innerHTML = `<tr><td colspan="4" class="text-center" style="color:red">${msg}</td></tr>`;
    }

    function onConfirmSelection() {
        if (!selectedData) return;

        const clientData = {
            type: 'EXITED_CLIENT_SELECTED',
            clientId: selectedData.GroupExitedClientID || selectedData.ClientID || '',
            clientName: selectedData.GroupExitedClientName || selectedData.ClientName || '',
            mobile: selectedData.MobileNo || '',
            exitDate: selectedData.ExitDate || '',
            exitReason: selectedData.ExitReason || '',
            nextOfKin: selectedData.NextOfKin || '',
            unclaimedAmount: selectedData.UnclaimedAmount || 0,
            osUnclaimed: selectedData.OSUnclaimed || 0,
            data: selectedData
        };

        console.log('[Exited Client Search] Sending selection to parent:', clientData);

        // Send to parent window
        if (window.parent) {
            window.parent.postMessage(clientData, '*');
        }

        // Close the dialog
        window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
    }

})(window);
