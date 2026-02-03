(function (global) {
    const btnSearch = document.getElementById('btnSearch');
    const tableBody = document.getElementById('resultsBody');
    const searchFields = document.querySelectorAll('.search-field');

    let selectedRow = null;
    let selectedData = null;
    let searchContext = 'group'; // default to group search

    // Get context from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    searchContext = urlParams.get('context') || 'group';
    let branchId = urlParams.get('branch') || '0603'; // Get branch from URL or default

    // Update UI based on context
    function updateUIForContext() {
        const titleElement = document.querySelector('.dataentry-title');
        if (titleElement) {
            titleElement.innerHTML = `
                <i class="bi bi-${searchContext === 'center' ? 'building' : 'people'}"></i>
                ${searchContext === 'center' ? 'Center' : 'Group'} Search
            `;
        }

        // Update form labels
        const groupIdLabel = document.querySelector('label[for="GroupID"] span');
        const groupNameLabel = document.querySelector('label[for="GroupName"] span');
        if (groupIdLabel) groupIdLabel.textContent = `${searchContext === 'center' ? 'Center' : 'Group'} ID`;
        if (groupNameLabel) groupNameLabel.textContent = `${searchContext === 'center' ? 'Center' : 'Group'} Name`;

        // Update placeholders
        const groupIdInput = document.getElementById('GroupID');
        const groupNameInput = document.getElementById('GroupName');
        if (groupIdInput) groupIdInput.placeholder = `Enter ${searchContext} ID`;
        if (groupNameInput) groupNameInput.placeholder = `Enter ${searchContext} name`;

        // Update table headers
        const tableHeaders = document.querySelectorAll('thead th');
        if (tableHeaders.length >= 2) {
            tableHeaders[0].textContent = `${searchContext === 'center' ? 'Center' : 'Group'} ID`;
            tableHeaders[1].textContent = `${searchContext === 'center' ? 'Center' : 'Group'} Name`;
        }
    }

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
        console.log('Group search init called with context:', searchContext);
        updateUIForContext();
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

        // Get branch ID from URL parameter or parent window (center maintenance form or other parent forms)
        let currentBranchId = branchId; // Use the branchId from URL params
        if (!currentBranchId) {
            try {
                // Fallback: Try different possible field IDs for branch (different forms use different IDs)
                const parentDoc = window.parent.document;
                currentBranchId = parentDoc.getElementById('branchId')?.value 
                        || parentDoc.getElementById('BranchId')?.value 
                        || parentDoc.getElementById('OurBranchID')?.value
                        || '0603';
                
                // Also try to get from parent's parentContext if available
                if (!currentBranchId && window.parent.parentContext) {
                    currentBranchId = window.parent.parentContext.branchId || '0603';
                }
                
                // Default fallback
                if (!currentBranchId) currentBranchId = '0603';
            } catch (e) {
                currentBranchId = '0603'; // default
            }
        }

        // Build AdvFilterString - use the input field value for GroupID filter when searching groups
        let advFilterString = `OurBranchID='${currentBranchId}'`;
        if (searchContext === 'group' && searchGroupId) {
            advFilterString += ` AND GroupID='${searchGroupId}'`;
        }

        const payload = {
            TableID: 'GroupID',
            OurBranchID: currentBranchId,
            WhereStmt: whereStmt,
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: advFilterString,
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

        // Both centers and groups use GroupID/GroupName fields since they're in the same table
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

        // Both centers and groups use GroupID/GroupName fields since they're in the same table
        // Send message to parent
        window.parent.postMessage({
            type: 'GROUP_SELECTED',
            groupId: selectedData.GroupID || '',
            groupName: selectedData.GroupName || '',
            branchId: selectedData.OurBranchID || '',
            context: searchContext,
            data: selectedData
        }, '*');

        // Close the dialog
        window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
    }

})(window);