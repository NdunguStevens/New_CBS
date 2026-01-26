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
                } else if (action.includes('edit')) {
                    toggleFields(false);
                } else if (action.includes('back') || action.includes('cancel')) {
                    global.parent?.postMessage({ type: 'CLOSE_DATAENTRY' }, '*');
                }
            });
        });

        function toggleFields(disabled) {
            const container = document.querySelector('.section-body-bordered');
            if (!container) return;

            const controls = container.querySelectorAll('input, select');
            const buttons = container.querySelectorAll('.btn-lookup');

            controls.forEach(ctrl => {
                // If we are enabling fields (disabled is false), keep addressType disabled
                if (ctrl.id === 'addressType' && !disabled) {
                    ctrl.disabled = true;
                } else {
                    ctrl.disabled = disabled;
                }
            });

            buttons.forEach(btn => {
                btn.disabled = disabled;
                btn.style.opacity = disabled ? '0.5' : '1';
                btn.style.pointerEvents = disabled ? 'none' : 'auto';
            });
        }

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
                    const data = response.data.Details01
                    if (data) {
                        console.log('[ClientAddress] Mapping data from second dataset:', data);
                        populateFields(data);
                        toggleFields(true); // Disable fields after loading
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

            document.getElementById('address1').value = data[0].Address1 || '';
            document.getElementById('address2').value = data[0].Address2 || '';
            document.getElementById('landMark').value = data[0].LandMark || '';
            document.getElementById('country').value = data[0].CountryID || '';
            document.getElementById('city').value = data[0].CityID || '';
            document.getElementById('phoneHome').value = data[0].PhoneHome || '';
            document.getElementById('phoneWork').value = data[0].PhoneWork || '';
            document.getElementById('mobile').value = data[0].Mobile || '';
            document.getElementById('faxNo').value = data[0].FaxNo || '';
            document.getElementById('emailId').value = data[0].Email || '';
            document.getElementById('zipCode').value = data[0].ZipCode || '';
            document.getElementById('wereda').value = data[0].Wereda || '';
            document.getElementById('kebele').value = data[0].Kebele || '';
            document.getElementById('houseNumber').value = data[0].HouseNumber || '';
            document.getElementById('tinNumber').value = data[0].TINNumber || '';
            document.getElementById('communicationAddress').value = data[0].CommunicationAddress || '';

            document.getElementById('createdBy').value = data[0].CreatedBy || '';
            document.getElementById('createdOn').value = data[0].CreatedOn || '';
            document.getElementById('modifiedBy').value = data[0].ModifiedBy || '';
            document.getElementById('modifiedOn').value = data[0].ModifiedOn || '';
            document.getElementById('supervisedBy').value = data[0].ApprovedBy || '';
            document.getElementById('supervisedOn').value = data[0].ApprovedOn || '';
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
