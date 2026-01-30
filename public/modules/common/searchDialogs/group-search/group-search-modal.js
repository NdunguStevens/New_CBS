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
        console.log('Group search init called');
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

        // Load all groups on init
        onSearch();
    }

    async function onSearch() {
        // Show searching message immediately
        if (tableBody) tableBody.innerHTML = '<tr><td colspan="3" class="text-center">Searching...</td></tr>';

        // Get search values
        const groupIdField = document.getElementById('GroupID');
        const groupNameField = document.getElementById('GroupName');
        const searchGroupId = groupIdField ? groupIdField.value.trim() : '';
        const searchGroupName = groupNameField ? groupNameField.value.trim() : '';

        // Get filter operators
        const groupIdOp = groupIdField ? groupIdField.closest('.form-control-group').querySelector('.filter-op').value : 'Like';
        const groupNameOp = groupNameField ? groupNameField.closest('.form-control-group').querySelector('.filter-op').value : 'Like';

        // Build WhereStmt based on search conditions
        const conditions = [];
        if (searchGroupId) {
            if (groupIdOp === 'Exactly') {
                conditions.push(`GroupID='${searchGroupId}'`);
            } else {
                conditions.push(`GroupID LIKE '%${searchGroupId}%'`);
            }
        }
        if (searchGroupName) {
            if (groupNameOp === 'Exactly') {
                conditions.push(`GroupName='${searchGroupName}'`);
            } else {
                conditions.push(`GroupName LIKE '%${searchGroupName}%'`);
            }
        }
        const whereStmt = conditions.length > 0 ? conditions.join(' AND ') : '';

        // Get branch ID from parent window (center maintenance form or other parent forms)
        let branchId = '';
        try {
            // Try different possible field IDs for branch (different forms use different IDs)
            const parentDoc = window.parent.document;
            branchId = parentDoc.getElementById('branchId')?.value 
                    || parentDoc.getElementById('BranchId')?.value 
                    || parentDoc.getElementById('OurBranchID')?.value
                    || '';
            
            // Also try to get from parent's parentContext if available
            if (!branchId && window.parent.parentContext) {
                branchId = window.parent.parentContext.branchId || '';
            }
            
            // Default fallback
            if (!branchId) branchId = '0603';
        } catch (e) {
            branchId = '0603'; // default
        }

        const payload = {
            TableID: 'GroupID',
            OurBranchID: branchId,
            WhereStmt: whereStmt,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: `OurBranchID='${branchId}'`,
            OperatorID: 'CSADM',
            ModuleID: 5060,
            SearchKey: null,
            LanguageID: 'en'
        };

        console.log('Group Search Payload:', payload);

        try {
            const result = await global.LookupService.getSearchResult(payload);
            console.log('Group Search Result:', result);

            if (result.success) {
                // Extract groups from response
                const groups = Array.isArray(result.data) ? result.data : (result.Details || []);
                renderResults(groups);
            } else {
                renderError(result.message || "Search failed.");
            }
        } catch (err) {
            console.error('Group Search Error:', err);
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
                    <td>${row.GroupID || ''}</td>
                    <td>${row.GroupName || ''}</td>
                    <td>${row.OurBranchID || ''}</td>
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
            type: 'GROUP_SELECTED',
            groupId: selectedData.GroupID || '',
            groupName: selectedData.GroupName || '',
            branchId: selectedData.OurBranchID || '',
            data: selectedData
        }, '*');

        // Close the dialog
        window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
    }

})(window);