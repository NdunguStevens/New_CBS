(function (global) {
    const btnSearch = document.getElementById('btnSearch');
    const tableBody = document.getElementById('resultsBody');
    const searchFields = document.querySelectorAll('.search-field');

    let selectedRow = null;
    let selectedData = null;

    // Load dependencies using ServiceLoader
    (async () => {
        const { ServiceLoader } = global;
        if (!ServiceLoader) return;
        try {
            await ServiceLoader.loadCore();
            await ServiceLoader.loadClientSearchService();
            init();
        } catch (err) {
            console.error('Error loading services:', err);
        }
    })();

    function init() {
        if (btnSearch) btnSearch.addEventListener('click', onSearch);

        // Allow Enter key to search
        searchFields.forEach(field => {
            field.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') onSearch();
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
    }

    async function onSearch() {
        const searchCriteria = {};

        searchFields.forEach(field => {
            const val = field.value.trim();
            if (val) {
                const fieldName = field.dataset.field;
                const select = field.previousElementSibling;
                const op = select ? select.value : 'Like';

                // Map field names to service parameter names
                const paramMap = {
                    'ClientID': 'clientId',
                    'ClientName': 'clientName',
                    'IDNumber': 'idNumber',
                    'MobileNo': 'mobileNo',
                    'ClientApplicationID': 'clientApplicationId',
                    'AccountID': 'accountId',
                    'MotherName': 'motherName'
                };

                const paramName = paramMap[fieldName];
                if (paramName) {
                    searchCriteria[paramName] = val;
                    searchCriteria[paramName + 'Operator'] = op === 'Like' ? 'like' : 'equals';
                }
            }
        });

        console.log('Search Criteria:', searchCriteria);

        if (tableBody) tableBody.innerHTML = '<tr><td colspan="5" class="text-center">Searching...</td></tr>';

        try {
            const result = await global.ClientSearchService.searchClients(searchCriteria);
            console.log('Search Result:', result);

            if (result && Array.isArray(result)) {
                renderResults(result);
            } else {
                renderError("Search failed.");
            }
        } catch (err) {
            console.error('Search Error:', err);
            renderError("Error occurred during search.");
        }
    }

    function renderResults(data) {
        if (!tableBody) return;

        const rows = Array.isArray(data) ? data : [];

        if (rows.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No results found.</td></tr>';
            return;
        }

        tableBody.innerHTML = rows.map((row) => {
            const jsonData = JSON.stringify(row).replace(/"/g, '&quot;');
            return `
                <tr data-row="${jsonData}">
                    <td>${row.ClientID || ''}</td>
                    <td>${row.Name || row.ClientName || ''}</td>
                    <td>${row.IDNumber || ''}</td>
                    <td>${row.ClientApplicationID || ''}</td>
                    <td>${row.AccountID || ''}</td>
                </tr>
            `;
        }).join('');
    }

    function renderError(msg) {
        if (tableBody) tableBody.innerHTML = `<tr><td colspan="5" class="text-center" style="color:red">${msg}</td></tr>`;
    }

    function onConfirmSelection() {
        if (!selectedData) return;

        // Send message to parent
        window.parent.postMessage({
            type: 'CLIENT_SELECTED',
            clientId: selectedData.ClientID,
            data: selectedData
        }, '*');

        // Close the dialog
        window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
    }

})(window);