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
        console.log('Active Officer search init called');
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

        // Load all active officers on init
        onSearch();
    }

    async function onSearch() {
        // Show searching message immediately
        if (tableBody) tableBody.innerHTML = '<tr><td colspan="3" class="text-center">Searching...</td></tr>';

        // Get search values
        const officerIdField = document.getElementById('OfficerID');
        const officerNameField = document.getElementById('OfficerName');
        const searchOfficerId = officerIdField ? officerIdField.value.trim() : '';
        const searchOfficerName = officerNameField ? officerNameField.value.trim() : '';

        // Get filter operators
        const officerIdOp = officerIdField ? officerIdField.closest('.form-control-group').querySelector('.filter-op').value : 'Like';
        const officerNameOp = officerNameField ? officerNameField.closest('.form-control-group').querySelector('.filter-op').value : 'Like';

        // Build WhereStmt based on search conditions
        const conditions = [];
        if (searchOfficerId) {
            if (officerIdOp === 'Exactly') {
                conditions.push(`OfficerID='${searchOfficerId}'`);
            } else {
                conditions.push(`OfficerID LIKE '%${searchOfficerId}%'`);
            }
        }
        if (searchOfficerName) {
            if (officerNameOp === 'Exactly') {
                conditions.push(`OfficerName='${searchOfficerName}'`);
            } else {
                conditions.push(`OfficerName LIKE '%${searchOfficerName}%'`);
            }
        }
        const whereStmt = conditions.length > 0 ? conditions.join(' AND ') : '';

        // Get branch ID from parent window (center maintenance form)
        let branchId = '';
        try {
            branchId = window.parent.document.getElementById('branchId').value || '0603';
        } catch (e) {
            branchId = '0603'; // default
        }

        const payload = {
            TableID: 'ActiveOfficerID',
            WhereStmt: whereStmt,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: `BankID='00' AND OfficerTypeID in ('CO','AO') AND ReportingBranchID='${branchId}'`,
            OperatorID: 'CSADM',
            ModuleID: 5060,
            OurBranchID: branchId,
            SearchKey: null,
            LanguageID: 'en'
        };

        console.log('Active Officer Search Payload:', payload);

        try {
            const result = await global.LookupService.getSearchResult(payload);
            console.log('Active Officer Search Result:', result);

            if (result.success) {
                // Extract officers from response - check multiple possible locations
                let officers = [];
                if (result.data && result.data.Details) {
                    officers = result.data.Details;
                } else if (result.Details) {
                    officers = result.Details;
                } else if (Array.isArray(result.data)) {
                    officers = result.data;
                }
                renderResults(officers);
            } else {
                renderError(result.message || "Search failed.");
            }
        } catch (err) {
            console.error('Active Officer Search Error:', err);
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
                    <td>${row.OfficerID || ''}</td>
                    <td>${row.Name || ''}</td>
                    <td>${row.ReportingBranchID || ''}</td>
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
            type: 'ACTIVE_OFFICER_SELECTED',
            officerId: selectedData.OfficerID || '',
            officerName: selectedData.Name || '',
            branchId: selectedData.ReportingBranchID || '',
            data: selectedData
        }, '*');

        // Close the dialog
        window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
    }

})(window);
