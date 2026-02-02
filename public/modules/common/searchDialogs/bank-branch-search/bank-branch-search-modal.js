(function (global) {
    const btnSearch = document.getElementById('btnSearch');
    const tableBody = document.getElementById('resultsBody');
    const searchFields = document.querySelectorAll('.search-field');
    const bankIdField = document.getElementById('BankID');

    let selectedRow = null;
    let selectedData = null;
    let bankId = '';

    // Load dependencies using ServiceLoader
    (async () => {
        const { ServiceLoader } = global;
        if (!ServiceLoader) return;
        try {
            await ServiceLoader.loadCore();
            await ServiceLoader.loadScript('../../../../assets/js/services/microfinance/groupService.js');
            init();
        } catch (err) {
            console.error('Error loading services:', err);
        }
    })();

    function init() {
        console.log('Bank Branch search init called');
        
        // Get bankId from parent context or URL params
        getBankIdFromParent();
        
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

        // Load all branches on init if we have a bankId
        if (bankId) {
            onSearch();
        }
    }

    function getBankIdFromParent() {
        try {
            if (window.parent && window.parent !== window) {
                const parentDoc = window.parent.document;
                const bankIdInput = parentDoc.getElementById('BankId');
                if (bankIdInput && bankIdInput.value) {
                    bankId = bankIdInput.value.trim();
                    if (bankIdField) {
                        bankIdField.value = bankId;
                    }
                    console.log('[Bank Branch Search] Got Bank ID from parent:', bankId);
                }
            }
        } catch (error) {
            console.warn('[Bank Branch Search] Could not get bank ID from parent:', error);
        }
    }

    async function onSearch() {
        if (!bankId) {
            renderError('Bank ID is required. Please select a bank first.');
            return;
        }

        // Show searching message immediately
        if (tableBody) tableBody.innerHTML = '<tr><td colspan="4" class="text-center">Searching...</td></tr>';

        // Get search values
        const branchIdField = document.getElementById('BranchID');
        const branchNameField = document.getElementById('BranchName');
        const searchBranchId = branchIdField ? branchIdField.value.trim() : '';
        const searchBranchName = branchNameField ? branchNameField.value.trim() : '';

        const payload = {
            BankID: bankId
        };

        console.log('Bank Branch Search Payload:', payload);

        try {
            const result = await global.GroupService.getBankBranches(payload);
            console.log('Bank Branch Search Result:', result);

            if (result.success) {
                // Extract branches from response
                let branches = Array.isArray(result.data) ? result.data : (result.Details || []);
                
                // Filter results by branch ID if provided
                if (searchBranchId) {
                    const lowerSearchId = searchBranchId.toLowerCase();
                    branches = branches.filter(b => 
                        (b.BranchID || '').toLowerCase().includes(lowerSearchId)
                    );
                }
                
                // Filter results by branch name if provided
                if (searchBranchName) {
                    const lowerSearchName = searchBranchName.toLowerCase();
                    branches = branches.filter(b => 
                        (b.BranchName || '').toLowerCase().includes(lowerSearchName)
                    );
                }
                
                renderResults(branches);
            } else {
                renderError(result.message || "Search failed.");
            }
        } catch (err) {
            console.error('Bank Branch Search Error:', err);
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
                    <td>${row.BranchID || ''}</td>
                    <td>${row.BranchName || ''}</td>
                    <td>${row.SwiftCode || ''}</td>
                    <td>${row.Address || ''}</td>
                </tr>
            `;
        }).join('');
    }

    function renderError(msg) {
        if (tableBody) tableBody.innerHTML = `<tr><td colspan="4" class="text-center" style="color:red">${msg}</td></tr>`;
    }

    function onConfirmSelection() {
        if (!selectedData) return;

        // Send message to parent
        window.parent.postMessage({
            type: 'BANK_BRANCH_SELECTED',
            branchId: selectedData.BranchID || '',
            branchName: selectedData.BranchName || '',
            swiftCode: selectedData.SwiftCode || '',
            address: selectedData.Address || '',
            data: selectedData
        }, '*');

        // Close the dialog
        window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
    }

})(window);
