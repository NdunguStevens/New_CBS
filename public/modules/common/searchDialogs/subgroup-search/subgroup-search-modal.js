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
            await ServiceLoader.loadScript('../../../../assets/js/services/shared/searchService.js');
            init();
        } catch (err) {
            console.error('Error loading services:', err);
        }
    })();

    function init() {
        console.log('SubGroup search init called');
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

        // Load sub groups on init
        onSearch();
    }

    /**
     * Get parent context (Branch ID and Center ID) from parent window
     */
    function getParentContext() {
        try {
            // This search dialog is in an iframe which can be in various parent contexts:
            // 1. group-details.html (inside center-maintenance-new.html)
            // 2. change-center-group.html (direct modal)
            // 3. change-center-group.html (new group section - uses newGroupContext)
            
            let targetWindow = window.parent;
            
            // Try to get from immediate parent (group-details or change-center-group)
            if (targetWindow && targetWindow !== window) {
                // First check for newGroupContext (for new group section in change-center-group)
                try {
                    if (targetWindow.isNextStepActive && targetWindow.newGroupContext && targetWindow.newGroupContext.centerId) {
                        console.log('[SubGroup Search] Got context from newGroupContext:', targetWindow.newGroupContext);
                        return { 
                            branchId: targetWindow.newGroupContext.branchId || '0603', 
                            centerId: targetWindow.newGroupContext.centerId 
                        };
                    }
                } catch (e) {
                    console.warn('[SubGroup Search] Could not access newGroupContext:', e);
                }

                // Check for parentContext (regular scenario)
                try {
                    const parentCtx = targetWindow.parentContext;
                    if (parentCtx && parentCtx.centerId) {
                        console.log('[SubGroup Search] Got context from parent iframe:', parentCtx);
                        return { 
                            branchId: parentCtx.branchId || '0603', 
                            centerId: parentCtx.centerId 
                        };
                    }
                } catch (e) {
                    console.warn('[SubGroup Search] Could not access parent context variable:', e);
                }

                // Try to get from parent document directly (change-center-group scenario)
                try {
                    const parentDoc = targetWindow.document;
                    
                    // Check NewCenterId first if in new group section
                    if (targetWindow.isNextStepActive) {
                        const newCenterId = parentDoc.getElementById('NewCenterId')?.value?.trim() || '';
                        const branchId = parentDoc.getElementById('branchId')?.value?.trim() || '0603';
                        if (newCenterId) {
                            console.log('[SubGroup Search] Got new center context from parent document - BranchId:', branchId, 'NewCenterId:', newCenterId);
                            return { branchId, centerId: newCenterId };
                        }
                    }
                    
                    const centerId = parentDoc.getElementById('CenterId')?.value?.trim() || 
                                     parentDoc.getElementById('centerId')?.value?.trim() || '';
                    const branchId = parentDoc.getElementById('branchId')?.value?.trim() || '0603';
                    
                    if (centerId) {
                        console.log('[SubGroup Search] Got context from parent document - BranchId:', branchId, 'CenterId:', centerId);
                        return { branchId, centerId };
                    }
                } catch (e) {
                    console.warn('[SubGroup Search] Could not access parent document:', e);
                }
                
                // Try to get from parent's parent (center-maintenance scenario)
                if (targetWindow.parent && targetWindow.parent !== targetWindow) {
                    try {
                        const grandParentDoc = targetWindow.parent.document;
                        const branchId = grandParentDoc.getElementById('branchId')?.value?.trim() || '';
                        const centerId = grandParentDoc.getElementById('centerId')?.value?.trim() || '';
                        
                        if (branchId && centerId) {
                            console.log('[SubGroup Search] Got context from grandparent - BranchId:', branchId, 'CenterId:', centerId);
                            return { branchId, centerId };
                        }
                    } catch (e) {
                        console.warn('[SubGroup Search] Could not access grandparent document:', e);
                    }
                }
            }
        } catch (error) {
            console.warn('[SubGroup Search] Could not get parent context:', error);
        }
        console.warn('[SubGroup Search] Failed to get parent context, returning empty');
        return { branchId: '', centerId: '' };
    }

    async function onSearch() {
        // Show searching message immediately
        if (tableBody) tableBody.innerHTML = '<tr><td colspan="2" class="text-center">Searching...</td></tr>';

        // Get parent context
        const parentContext = getParentContext();
        
        if (!parentContext.branchId || !parentContext.centerId) {
            renderError('Branch ID and Center ID are required. Please select them in Center Maintenance first.');
            return;
        }

        // Get search values and filter operations
        const subGroupIdField = document.getElementById('SubGroupID');
        const descriptionField = document.getElementById('Description');
        const subGroupIdOp = subGroupIdField?.parentElement.querySelector('.filter-op')?.value || 'Like';
        const descriptionOp = descriptionField?.parentElement.querySelector('.filter-op')?.value || 'Like';
        const searchSubGroupId = subGroupIdField ? subGroupIdField.value.trim() : '';
        const searchDescription = descriptionField ? descriptionField.value.trim() : '';

        // Build WhereStmt dynamically based on selected conditions
        const whereConditions = [];
        
        if (searchSubGroupId) {
            if (subGroupIdOp === 'Exactly') {
                whereConditions.push(`SubGroupID = '${searchSubGroupId}'`);
            } else {
                whereConditions.push(`SubGroupID LIKE '%${searchSubGroupId}%'`);
            }
        }
        
        if (searchDescription) {
            if (descriptionOp === 'Exactly') {
                whereConditions.push(`Description = '${searchDescription}'`);
            } else {
                whereConditions.push(`Description LIKE '%${searchDescription}%'`);
            }
        }
        
        const whereStmt = whereConditions.length > 0 ? whereConditions.join(' AND ') : '';

        // Build AdvFilterString based on parent context
        // Format: OurBranchID='0603' AND GroupID='060300003'
        const advFilterString = `OurBranchID='${parentContext.branchId}' AND GroupID='${parentContext.centerId}'`;

        // Build the payload matching the expected exec format
        const payload = {
            WhereStmt: whereStmt,
            TableID: 'SubGroupID',
            RefID: null,
            PrevOrNext: 0,
            AdvFilterString: advFilterString,
            OperatorID: 'CSADM', // TODO: Get from session/user context
            ModuleID: 5067,
            OurBranchID: parentContext.branchId,
            SearchKey: null,
            LanguageID: 'en'
        };

        console.log('[SubGroup Search] Payload:', payload);

        try {
            const result = await global.SearchService.searchSubGroups(payload);
            console.log('[SubGroup Search] Result:', result);

            if (result.success) {
                // Extract sub groups from response
                let subGroups = Array.isArray(result.data) ? result.data : (result.Details || result.data?.Details || []);
                
                renderResults(subGroups);
            } else {
                renderError(result.message || "Search failed.");
            }
        } catch (err) {
            console.error('[SubGroup Search] Error:', err);
            renderError("Error occurred during search: " + (err.message || 'Unknown error'));
        }
    }

    function renderResults(data) {
        if (!tableBody) return;

        const rows = Array.isArray(data) ? data : [];

        if (rows.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="2" class="text-center text-muted">No results found.</td></tr>';
            return;
        }

        tableBody.innerHTML = rows.map((row) => {
            const jsonData = JSON.stringify(row).replace(/"/g, '&quot;');
            // Handle field names from API response
            const subGroupId = row.SubGroupID || '';
            const subGroupName = row.SubGroupName || '';
            
            return `
                <tr data-row="${jsonData}">
                    <td>${subGroupId}</td>
                    <td>${subGroupName}</td>
                </tr>
            `;
        }).join('');
    }

    function renderError(msg) {
        if (tableBody) tableBody.innerHTML = `<tr><td colspan="2" class="text-center" style="color:red">${msg}</td></tr>`;
    }

    function onConfirmSelection() {
        if (!selectedData) return;

        // Send message to parent with selected sub group data
        window.parent.postMessage({
            type: 'SUBGROUP_SELECTED',
            subGroupId: selectedData.SubGroupID || '',
            subGroupName: selectedData.SubGroupName || '',
            data: selectedData
        }, '*');

        // Close the dialog
        window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
    }

})(window);
