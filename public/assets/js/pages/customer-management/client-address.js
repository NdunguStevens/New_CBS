(function (global) {
    // Global services
    let ClientService;
    let LookupService;

    const initClientAddressPage = async function () {
        const { ServiceLoader } = global;

        // Load services using ServiceLoader
        if (ServiceLoader) {
            const basePath = '../../../assets/js/';
            try {
                await ServiceLoader.loadScripts([
                    `${basePath}services/shared/lookupService.js`,
                    `${basePath}services/client/clientService.js`
                ]);
                ClientService = global.ClientService;
                LookupService = global.LookupService;
                console.log('[ClientAddress] Services loaded successfully');

                // Populate Address Types if lookup available
                if (LookupService) {
                    const types = await LookupService.getAddressTypes();
                    const select = document.getElementById('addressType');
                    if (types && types.length > 0) {
                        select.innerHTML = '';
                        types.forEach(t => {
                            const opt = document.createElement('option');
                            opt.value = t.value;
                            opt.textContent = t.label;
                            select.appendChild(opt);
                        });
                    }
                }
            } catch (error) {
                console.error('[ClientAddress] Failed to load services:', error);
            }
        }

        // Wire up lookup buttons
        document.querySelectorAll('.btn-lookup').forEach(button => {
            button.addEventListener('click', function () {
                const inputField = this.parentElement.querySelector('input');
                console.log('[ClientAddress] Lookup clicked for:', inputField.id);
            });
        });

        // Wire up action buttons
        document.querySelectorAll('.btn-action').forEach(button => {
            button.addEventListener('click', function () {
                const action = this.textContent.trim().toLowerCase();
                console.log('[ClientAddress] Action clicked:', action);

                if (action.includes('view')) {
                    onView();
                } else if (action.includes('back') || action.includes('cancel')) {
                    global.parent?.postMessage({ type: 'CLOSE_DATAENTRY' }, '*');
                }
            });
        });

        // Wire up navigation arrows
        document.querySelectorAll('.btn-nav').forEach(button => {
            button.addEventListener('click', function () {
                const label = this.getAttribute('aria-label');
                const direction = label.toLowerCase().includes('next') ? 1 : -1;
                onView(direction);
            });
        });

        async function onView(direction = 0) {
            if (!ClientService) {
                alert('Client Service not loaded');
                return;
            }

            // Ensure we have access to the parent maintenance window
            const parentWindow = global.parent;
            if (!parentWindow || parentWindow === global) {
                console.warn('[ClientAddress] Parent window not accessible.');
            }

            // Get Client ID directly from the maintenance form input
            const parentDoc = parentWindow.document;
            const clientId = parentDoc.getElementById('ClientID')?.value?.trim();

            if (!clientId) {
                alert('Please load or select a Client in the main Maintenance form first.');
                return;
            }

            // Get session info for Branch and Operator from parent if available
            const session = parentWindow.getAuthSession?.() || {};
            const parentEnv = parentWindow.Environment || {};

            const envBranchId = parentEnv.OurBranchID || parentEnv.ourBranchId || "";
            const branchId = session.branchID || session.branchId || session.BranchID || envBranchId || "0101";

            const operatorId = session.operatorId || session.operatorID || session.name || parentEnv.OperatorID || 'SYSTEM';

            const selectedType = document.getElementById('addressType').value;
            let apiAddressType = 'O'; // Default to 'O' (Other/Others)

            // Map standard labels/codes to the expected API characters
            const lowerType = selectedType.toLowerCase();
            if (lowerType.includes('residential') || selectedType === 'R') {
                apiAddressType = 'R';
            } else if (lowerType.includes('business') || selectedType === 'B') {
                apiAddressType = 'B';
            } else {
                apiAddressType = 'O';
            }

            const payload = {
                ClientID: clientId,
                OurBranchID: branchId,
                AddressTypeID: apiAddressType,
                OperatorID: operatorId,
                Direction: direction
            };

            console.log('[ClientAddress] Fetching address with payload:', payload);

            try {
                const response = await ClientService.getClientAddressDetails(payload);
                console.log('[ClientAddress] API Response:', response);
                if (response.success) {
                    const data = response.Details1?.[0] || response.data?.[1]?.[0] || response.Details?.[0];
                    if (data) {
                        console.log('[ClientAddress] Mapping data from second dataset:', data);
                        populateFields(data);
                    } else {
                        console.warn('[ClientAddress] No address data found in the expected dataset.');
                    }
                } else {
                    console.error('[ClientAddress] API Error:', response.message);
                }
            } catch (error) {
                console.error('[ClientAddress] Request failed:', error);
            }
        }

        function populateFields(data) {
            if (!data) return;

            document.getElementById('address1').value = data.Address1 || '';
            document.getElementById('address2').value = data.Address2 || '';
            document.getElementById('landMark').value = data.LandMark || '';
            document.getElementById('country').value = data.CountryID || '';
            document.getElementById('city').value = data.CityID || '';
            document.getElementById('phoneHome').value = data.PhoneHome || '';
            document.getElementById('phoneWork').value = data.PhoneWork || '';
            document.getElementById('mobile').value = data.Mobile || '';
            document.getElementById('faxNo').value = data.FaxNo || '';
            document.getElementById('emailId').value = data.Email || '';
            document.getElementById('zipCode').value = data.ZipCode || '';
            document.getElementById('wereda').value = data.Wereda || '';
            document.getElementById('kebele').value = data.Kebele || '';
            document.getElementById('houseNumber').value = data.HouseNumber || '';
            document.getElementById('tinNumber').value = data.TINNumber || '';
            document.getElementById('communicationAddress').value = data.CommunicationAddress || '';

            document.getElementById('createdBy').value = data.CreatedBy || '';
            document.getElementById('createdOn').value = data.CreatedOn || '';
            document.getElementById('modifiedBy').value = data.ModifiedBy || '';
            document.getElementById('modifiedOn').value = data.ModifiedOn || '';
            document.getElementById('supervisedBy').value = data.ApprovedBy || '';
            document.getElementById('supervisedOn').value = data.ApprovedOn || '';
        }

        // Populate initial metadata
        const now = new Date().toLocaleString();
        const operator = 'SYSTEM';

        document.getElementById('createdBy').value = operator;
        document.getElementById('createdOn').value = now;
        document.getElementById('modifiedBy').value = operator;
        document.getElementById('modifiedOn').value = now;
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initClientAddressPage);
    } else {
        initClientAddressPage();
    }
})(window);
