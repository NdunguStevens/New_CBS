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
            await ServiceLoader.loadScript('../../../../assets/js/services/microfinance/groupService.js');
            init();
        } catch (err) {
            console.error('Error loading services:', err);
        }
    })();

    function init() {
        console.log('Bank search init called');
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

        // Load all banks on init
        onSearch();
    }

    async function onSearch() {
        // Show searching message immediately
        if (tableBody) tableBody.innerHTML = '<tr><td colspan="3" class="text-center">Searching...</td></tr>';

        // Get search values
        const bankIdField = document.getElementById('BankID');
        const bankNameField = document.getElementById('BankName');
        const searchBankId = bankIdField ? bankIdField.value.trim() : '';
        const searchBankName = bankNameField ? bankNameField.value.trim() : '';

        const payload = {};

        console.log('Bank Search Payload:', payload);

        try {
            const result = await global.GroupService.searchClearingBanks(payload);
            console.log('Bank Search Result:', result);

            if (result.success) {
                // Extract banks from response
                let banks = Array.isArray(result.data) ? result.data : (result.Details || []);
                
                // Filter results by bank ID if provided
                if (searchBankId) {
                    const lowerSearchId = searchBankId.toLowerCase();
                    banks = banks.filter(b => 
                        (b.BankID || '').toLowerCase().includes(lowerSearchId)
                    );
                }
                
                // Filter results by bank name if provided
                if (searchBankName) {
                    const lowerSearchName = searchBankName.toLowerCase();
                    banks = banks.filter(b => 
                        (b.BankName || '').toLowerCase().includes(lowerSearchName)
                    );
                }
                
                renderResults(banks);
            } else {
                renderError(result.message || "Search failed.");
            }
        } catch (err) {
            console.error('Bank Search Error:', err);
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
                    <td>${row.BankID || ''}</td>
                    <td>${row.BankName || ''}</td>
                    <td>${row.SwiftCode || ''}</td>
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
            type: 'BANK_SELECTED',
            bankId: selectedData.BankID || '',
            bankName: selectedData.BankName || '',
            swiftCode: selectedData.SwiftCode || '',
            data: selectedData
        }, '*');

        // Close the dialog
        window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
    }

})(window);
