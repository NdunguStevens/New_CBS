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
            await ServiceLoader.loadCommonServices(); // Loads SearchService
            await ServiceLoader.loadScript('../../../assets/js/auth/auth.service.js');
            init();
        } catch (err) {
            console.error('Error loading services:', err);
        }
    })();

    function init() {
        // Add event listener to sidebar search button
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

        // Make header search icon clickable (card-header, not sidebar button)
        const headerSearchIcon = document.querySelector('.card-header .bi-search');
        if (headerSearchIcon) {
            headerSearchIcon.style.cursor = 'pointer';
            headerSearchIcon.addEventListener('click', onSearch);
        }
    }

    async function onSearch() {
        console.log('Search initiated');
        const conditions = [];
        searchFields.forEach(field => {
            const val = field.value.trim();
            if (val) {
                const fieldName = field.dataset.field;
                const select = field.previousElementSibling;
                const op = select ? select.value : 'Like';
                if (op === 'Like') {
                    conditions.push(`${fieldName} LIKE '%${val}%'`);
                } else {
                    conditions.push(`${fieldName} = '${val}'`);
                }
            }
        });
        const whereStmt = conditions.length > 0 ? conditions.join(' AND ') : "";
        // Get Session
        let operatorId = "CSADM";
        let branchId = "0101";
        try {
            const session = global.AuthService?.getSession?.();
            if (session) {
                operatorId = session.operatorId || operatorId;
                branchId = session.branchId || branchId;
            }
        } catch (e) { }
        const now = new Date();
        const pad = n => n.toString().padStart(2, '0');
        const requestTime = `${pad(now.getMonth()+1)}/${pad(now.getDate())}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
        const payload = {
            RequestID: "dbo.p_GetSearchResult",
            FormId: "dbo.p_GetSearchResult",
            RequestData: {
                TableID: "donorid",
                AdvFilterString: "",
                WhereStmt: whereStmt,
                PrevOrNext: false,
                RefID: "",
                OperatorID: operatorId,
                ModuleID: 0,
                OurBranchID: branchId,
                SearchKey: "",
                LanguageID: "ENG"
            },
            RequestTime: requestTime,
            AppName: "PROJECT_KAIRO",
            Checksum: ""
        };
        if (tableBody) tableBody.innerHTML = '<tr><td colspan="2" class="text-center">Searching...</td></tr>';
        try {
            const result = await global.SearchService.searchClients(payload.RequestData);
            if (result.success) {
                renderResults(result.data);
            } else {
                renderError(result.message || "Search failed.");
            }
        } catch (err) {
            console.error('Search Error:', err);
            renderError("Error occurred during search.");
        }
    }

    function renderResults(data) {
        if (!tableBody) return;
        const rows = Array.isArray(data) ? data : (data.Details || []);
        if (rows.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="2" class="text-center text-muted">No results found.</td></tr>';
            return;
        }
        tableBody.innerHTML = rows.map((row) => {
            const jsonData = JSON.stringify(row).replace(/"/g, '&quot;');
            return `
                <tr data-row="${jsonData}">
                    <td>${row.FunderID || row.DonorID || ''}</td>
                    <td>${row.FunderName || row.DonorName || ''}</td>
                </tr>
            `;
        }).join('');
    }

    function renderError(msg) {
        if (tableBody) tableBody.innerHTML = `<tr><td colspan="2" class="text-center" style="color:red">${msg}</td></tr>`;
    }

    function onConfirmSelection() {
        if (!selectedData) return;

        // Send message to parent
        window.parent.postMessage({
            type: 'FUNDER_SELECTED',
            funderId: selectedData.FunderID,
            data: selectedData
        }, '*');

        // Close the dialog
        window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
    }

})(window);
