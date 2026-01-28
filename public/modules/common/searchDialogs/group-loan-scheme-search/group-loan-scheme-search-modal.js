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
            await ServiceLoader.loadScript('../../../../assets/js/services/shared/lookupService.js');
            init();
        } catch (err) {
            console.error('Error loading services:', err);
        }
    })();

    function init() {
        console.log('Group Loan Scheme search init called');
        console.log('Search button found:', btnSearch);
        
        if (btnSearch) {
            btnSearch.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Search button clicked');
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

        // Load all loan schemes on init
        onSearch();
    }

    async function onSearch() {
        // Show searching message immediately
        if (tableBody) tableBody.innerHTML = '<tr><td colspan="3" class="text-center">Searching...</td></tr>';

        // Get search values
        const schemeIdField = document.getElementById('LoanSchemeID');
        const schemeNameField = document.getElementById('LoanSchemeName');
        const searchSchemeId = schemeIdField ? schemeIdField.value.trim() : '';
        const searchSchemeName = schemeNameField ? schemeNameField.value.trim() : '';

        // Get filter operators
        const schemeIdOp = schemeIdField ? schemeIdField.closest('.form-control-group').querySelector('.filter-op').value : 'Like';
        const schemeNameOp = schemeNameField ? schemeNameField.closest('.form-control-group').querySelector('.filter-op').value : 'Like';

        // Build WhereStmt based on search conditions
        const conditions = [];
        if (searchSchemeId) {
            if (schemeIdOp === 'Exactly') {
                conditions.push(`LoanSchemeID='${searchSchemeId}'`);
            } else {
                conditions.push(`LoanSchemeID LIKE '%${searchSchemeId}%'`);
            }
        }
        if (searchSchemeName) {
            if (schemeNameOp === 'Exactly') {
                conditions.push(`LoanSchemeName='${searchSchemeName}'`);
            } else {
                conditions.push(`LoanSchemeName LIKE '%${searchSchemeName}%'`);
            }
        }
        const whereStmt = conditions.length > 0 ? conditions.join(' AND ') : '';

        // Get group product ID from parent window (center maintenance form)
        let groupProductId = '';
        try {
            groupProductId = window.parent.document.getElementById('centerProductId').value || 'GRP01';
        } catch (e) {
            groupProductId = 'GRP01'; // default
        }

        // Get branch ID from parent window
        let branchId = '';
        try {
            branchId = window.parent.document.getElementById('branchId').value || '0603';
        } catch (e) {
            branchId = '0603'; // default
        }

        const payload = {
            TableID: 'GroupDefaultSchemeID',
            WhereStmt: whereStmt,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: `GroupProductID ='${groupProductId}' AND SchemeTypeID = 'P'`,
            OperatorID: 'CSADM',
            ModuleID: 5060,
            OurBranchID: branchId,
            SearchKey: null,
            LanguageID: 'en'
        };

        console.log('Group Loan Scheme Search Payload:', payload);

        try {
            const result = await global.LookupService.getSearchResult(payload);
            console.log('Group Loan Scheme Search Result:', result);

            if (result.success) {
                // Extract schemes from response - data is in result.data.Details or result.Details
                const schemes = result.data?.Details || result.Details || [];
                renderResults(schemes);
                
                // Send search results to parent for caching (for blur lookup)
                window.parent.postMessage({
                    type: 'GROUP_LOAN_SCHEME_SEARCH_RESULTS',
                    schemes: schemes
                }, '*');
            } else {
                renderError(result.message || "Search failed.");
            }
        } catch (err) {
            console.error('Group Loan Scheme Search Error:', err);
            renderError("Error occurred during search.");
        }
    }

    function renderResults(data) {
        if (!tableBody) return;

        const rows = Array.isArray(data) ? data : [];

        if (rows.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No results found.</td></tr>';
            return;
        }

        tableBody.innerHTML = rows.map((row) => {
            const jsonData = JSON.stringify(row).replace(/"/g, '&quot;');
            return `
                <tr data-row="${jsonData}">
                    <td>${row.LoanSchemeID || ''}</td>
                    <td>${row.Description || ''}</td>
                    <td>${row.GroupProductID || ''}</td>
                </tr>
            `;
        }).join('');
    }

    function renderError(msg) {
        if (tableBody) tableBody.innerHTML = `<tr><td colspan="3" class="text-center" style="color:red">${msg}</td></tr>`;
    }

    function onConfirmSelection() {
        if (!selectedData) return;

        // Send message to parent
        window.parent.postMessage({
            type: 'GROUP_LOAN_SCHEME_SELECTED',
            schemeId: selectedData.LoanSchemeID || '',
            schemeName: selectedData.Description || '',
            groupProductId: selectedData.GroupProductID || '',
            data: selectedData
        }, '*');

        // Close the search dialog (not the child form)
        window.parent?.postMessage?.({ type: 'kairo-search-close' }, '*');
    }

})(window);
