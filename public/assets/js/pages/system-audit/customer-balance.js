(function (global) {
    if (global.__CustomerBalanceLoaded) {
        return;
    }
    global.__CustomerBalanceLoaded = true;

    // DOM Elements
    const txtBranchId = document.querySelector('input[name="branchId"]');
    const txtYear = document.getElementById("years");
    const chkAllProducts = document.getElementById("allProducts");
    const txtProductId = document.getElementById("productId");
    const btnProcess = document.querySelector('.sidebar-btn:nth-child(3)'); // "Process" is the 3rd button (Print, Spacer, Process)
    // Actually in my HTML structure it uses 'sidebar-btn' class.
    // Let's rely on text content for safety in identifying buttons or add IDs later if robusticity is needed.

    // Find "Process" button safely
    const buttons = Array.from(document.querySelectorAll('.sidebar-btn'));
    const processBtn = buttons.find(b => b.textContent.trim() === 'Process');

    // Table Body
    const tableBody = document.querySelector('.data-table tbody');

    let dependenciesReady = false;

    // Load dependencies using ServiceLoader
    (async () => {
        const { ServiceLoader } = global;
        if (!ServiceLoader) {
            console.error("ServiceLoader not found!");
            return;
        }

        try {
            await ServiceLoader.loadCore();
            await ServiceLoader.loadSystemAuditService();
            await ServiceLoader.loadCommonServices(); // for Lookup/Auth if needed later

            dependenciesReady = true;
            console.log('[CustomerBalance] Dependencies loaded');

            init();
        } catch (error) {
            console.error('[CustomerBalance] Failed to load dependencies:', error);
        }
    })();

    function init() {
        if (processBtn) {
            processBtn.addEventListener('click', onProcess); // Changed from btnProcess to processBtn as defined above
        }

        // Add Branch Blur Listener
        if (txtBranchId) {
            txtBranchId.addEventListener('blur', onBranchIdBlur);
        }
    }

    async function onBranchIdBlur(e) {
        const branchId = e.target.value.trim();
        // Use more specific selection or ID if possible. Falling back to traversal if ID not present.
        // But better to add ID in HTML for robustness especially if layout changes.
        // Given current HTML structure: input#txtBranchId -> div -> div (flex parent) -> input (read-only)

        let txtBranchDescription = document.getElementById('txtBranchDescription');

        // Fallback if ID wasn't added yet, use traversal
        if (!txtBranchDescription) {
            const wrapper = document.getElementById('txtBranchId').closest('.form-group');
            if (wrapper) {
                const inputs = wrapper.querySelectorAll('input');
                if (inputs.length >= 2) {
                    txtBranchDescription = inputs[1]; // The second input in the group
                }
            }
        }

        if (!txtBranchDescription) return;

        if (!branchId) {
            txtBranchDescription.value = '';
            return;
        }

        txtBranchDescription.value = 'Loading...';

        const SystemAuditService = global.SystemAuditService;
        if (!SystemAuditService) return;

        const payload = {
            BankID: '00'
        };

        try {
            const result = await SystemAuditService.getSystemBranches(payload);
            console.log('[CustomerBalance] Branch Search Result:', result);

            if (result.success && result.data) {
                const data = Array.isArray(result.data) ? result.data : (result.data.Details || []);
                const branchInfo = data[0];

                if (branchInfo) {
                    const branchName = branchInfo.BranchName || branchInfo.Description || branchInfo.Name || "";
                    txtBranchDescription.value = branchName;
                } else {
                    txtBranchDescription.value = 'Branch not found'; // Placeholder-like behavior as requested
                }
            } else {
                txtBranchDescription.value = '';
            }
        } catch (error) {
            console.error('[CustomerBalance] Branch search error:', error);
            txtBranchDescription.value = 'Error';
        }
    }

    function getOperatorId() {
        try {
            const session = global.AuthService?.getSession?.();
            return session?.operatorId || session?.operatorID || "CSADM";
        } catch {
            return "CSADM";
        }
    }

    async function onProcess(e) {
        e.preventDefault();

        if (!dependenciesReady) {
            alert("System is still loading dependencies. Please wait.");
            return;
        }

        const SystemAuditService = global.SystemAuditService;
        if (!SystemAuditService) {
            console.error("SystemAuditService not available");
            return;
        }

        // Gather inputs
        // Stored Procedure expects:
        // OurBranchID, ProductID, Year, Mode, Status, OperatorID

        const payload = {
            OurBranchID: '0101',
            ProductID: txtProductId ? txtProductId.value : "",
            Year: txtYear ? parseInt(txtYear.value, 10) || 0 : 0,
            // Mode: "Q", // Assuming 'Q' for Query/View
            // Status: true,
            OperatorID: "CSADM" // Hardcoded for testing as per SQL example
        };

        console.log('[CustomerBalance] Processing request:', payload);

        // Show loading state
        if (tableBody) {
            tableBody.innerHTML = '<tr><td colspan="6" class="no-records">Loading...</td></tr>';
        }

        try {
            const result = await SystemAuditService.getCustomerBalance(payload);
            console.log('[CustomerBalance] API Full Result:', result);

            if (result.success) {
                renderTable(result.data);
            } else {
                console.error('[CustomerBalance] API Error:', result.message);
                if (tableBody) {
                    tableBody.innerHTML = `<tr><td colspan="6" class="no-records text-danger">${result.message || "Error fetching data"}</td></tr>`;
                }
            }
        } catch (err) {
            console.error('[CustomerBalance] Catch Error:', err);
            if (tableBody) {
                tableBody.innerHTML = `<tr><td colspan="6" class="no-records text-danger">Unexpected Error</td></tr>`;
            }
        }
    }

    function renderTable(data) {
        console.log('[CustomerBalance] RenderTable received:', data);
        if (!tableBody) return;

        let rows = [];

        // Check if data is wrapped in another data object (sometimes happens with axios/fetch wrappers)
        const payload = data && data.Details ? data : (data && data.data ? data.data : data);

        console.log('[CustomerBalance] Normalized Payload:', payload);

        // Kairo/OldApi convention: 
        // Details: First dataset
        // Details01: Second dataset
        // Details02: Third dataset 
        // User stated: "Select AccountID..." is the second one returned by SP.
        // In dot net DataSet serialization:
        // Table 0 -> Details
        // Table 1 -> Details01

        // Generic parsing similar to Loan Maintenance approach
        // Look for the first valid dataset that looks like a list of records

        const candidates = [
            payload?.Details01,
            payload?.Details02,
            payload?.Details
        ];

        // Find the first array that has items
        // If all are empty, fallback to the first array that exists even if empty (to show 0 records)
        let bestMatch = candidates.find(arr => Array.isArray(arr) && arr.length > 0);

        if (!bestMatch) {
            // specific check for Details01 priority even if empty if users said "second dataset"
            if (Array.isArray(payload?.Details01)) bestMatch = payload.Details01;
            else if (Array.isArray(payload?.Details02)) bestMatch = payload.Details02;
            else if (Array.isArray(payload?.Details)) bestMatch = payload.Details;
            else if (Array.isArray(payload)) bestMatch = payload;
        }

        if (bestMatch) {
            rows = bestMatch;
            console.log('[CustomerBalance] Selected dataset length:', rows.length);
        }

        if (rows.length === 0) {
            console.warn('[CustomerBalance] No rows found after parsing.');
            tableBody.innerHTML = '<tr><td colspan="6" class="no-records">No records to display.</td></tr>';
            return;
        }

        tableBody.innerHTML = rows.map((row, idx) => {
            if (idx === 0) console.log('[CustomerBalance] First Row Sample:', row);

            return `
            <tr>
                <td style="text-align: center;"><input type="checkbox" ${row.Select == 1 ? 'checked' : ''}></td>
                <td>${row.AccountID || ''}</td>
                <td>${row.Name || row.AccountName || ''}</td>
                <td>${formatMoney(row.PrevBalance || row.PreviousBalance)}</td>
                <td>${formatMoney(row.NewBalance)}</td>
                <td>${formatMoney(row.Differences || row.Difference)}</td>
            </tr>
            `;
        }).join('');
    }

    function formatMoney(amount) {
        if (amount == null || amount === '') return '';
        return Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

})(window);

