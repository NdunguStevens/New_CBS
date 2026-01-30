// Collateral Search Modal - Kairo Banking Application

// ========== STATE MANAGEMENT ==========
let collateralSearchResults = [];
let selectedCollateralRow = null;
let currentCollateralPage = 1;
const collateralPageSize = 10;
let collateralModalInitialized = false;

// ========== INITIALIZATION ==========
// Note: setupCollateralSearchModal is called from collateral-maintenance.html after modal HTML is loaded

function setupCollateralSearchModal() {
    // Prevent double initialization
    if (collateralModalInitialized) {
        console.log('Collateral search modal already initialized');
        return;
    }
    
    // Check if modal elements exist
    const searchButton = document.getElementById('btnSearchCollaterals');
    if (!searchButton) {
        console.log('Collateral search modal elements not yet loaded');
        return;
    }
    
    console.log('Initializing collateral search modal...');
    
    // Search button
    searchButton.addEventListener('click', performCollateralSearch);
    
    // Clear button
    document.getElementById('btnClearCollateralSearch')?.addEventListener('click', clearCollateralSearch);
    
    // Select button
    document.getElementById('btnSelectCollateral')?.addEventListener('click', selectCollateral);
    
    // Pagination buttons
    document.getElementById('btnPrevCollateralPage')?.addEventListener('click', () => {
        if (currentCollateralPage > 1) {
            currentCollateralPage--;
            renderCollateralResults();
        }
    });
    
    document.getElementById('btnNextCollateralPage')?.addEventListener('click', () => {
        const totalPages = Math.ceil(collateralSearchResults.length / collateralPageSize);
        if (currentCollateralPage < totalPages) {
            currentCollateralPage++;
            renderCollateralResults();
        }
    });
    
    // Enter key to search
    const searchInputs = [
        document.getElementById('searchCollateralIdFilter'),
        document.getElementById('searchDescriptionFilter')
    ];
    
    searchInputs.forEach(input => {
        input?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performCollateralSearch();
            }
        });
    });
    
    // Reset modal on close
    const modal = document.getElementById('collateralSearchModal');
    if (modal) {
        modal.addEventListener('hidden.bs.modal', function() {
            // Keep the search results when modal is closed
            // clearCollateralSearch();
        });
        
        modal.addEventListener('shown.bs.modal', function() {
            document.getElementById('searchCollateralIdFilter')?.focus();
        });
    }
    
    collateralModalInitialized = true;
    console.log('Collateral search modal initialized successfully');
}

// ========== SEARCH FUNCTIONS ==========
async function performCollateralSearch() {
    const collateralIdFilter = document.getElementById('searchCollateralIdFilter').value.trim();
    const collateralIdOperator = document.getElementById('searchCollateralIdOperator').value;
    const descriptionFilter = document.getElementById('searchDescriptionFilter').value.trim();
    const descriptionOperator = document.getElementById('searchDescriptionOperator').value;
    
    // Get branch ID from main form - REQUIRED
    const branchId = document.getElementById('branchId')?.value.trim();
    
    if (!branchId) {
        showCollateralSearchMessage('Please enter Branch ID in the main form first', 'warning');
        // Close modal and focus on branch ID
        const modal = bootstrap.Modal.getInstance(document.getElementById('collateralSearchModal'));
        if (modal) modal.hide();
        document.getElementById('branchId')?.focus();
        return;
    }
    
    // Build search parameters
    const searchParams = {
        branchId: branchId,
        collateralId: collateralIdFilter,
        collateralIdOperator: collateralIdOperator,
        description: descriptionFilter,
        descriptionOperator: descriptionOperator,
        direction: 0 // 0 for search, 1 for next, -1 for previous
    };
    
    try {
        showCollateralSearchLoading();
        
        // Call the stored procedure via API
        const results = await searchCollaterals(searchParams);
        
        collateralSearchResults = results;
        currentCollateralPage = 1;
        selectedCollateralRow = null;
        
        renderCollateralResults();
        
        if (results.length === 0) {
            showCollateralSearchMessage('No collaterals found matching your criteria.', 'info');
        }
    } catch (error) {
        console.error('Collateral search error:', error);
        showCollateralSearchMessage('Error searching collaterals. Please try again.', 'error');
    }
}

async function searchCollaterals(params) {
    // Call the OldAPI endpoint that executes: exec p_GetCollaterals @OurBranchID, @CollateralID, @OperatorID, @Direction
    
    const apiUrl = 'http://172.16.2.31:3306/api/OldAPI';
    const operatorId = sessionStorage.getItem('operatorId') || sessionStorage.getItem('username') || 'ADMIN';
    
    const requestBody = {
        RequestID: "dbo.p_GetCollaterals",
        FormId: "dbo.p_GetCollaterals",
        RequestData: {
            OurBranchID: params.branchId,
            CollateralID: params.collateralId || '',
            OperatorID: operatorId,
            Direction: params.direction.toString()
        },
        RequestTime: new Date().toLocaleString('en-US', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit', 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit',
            hour12: false 
        }).replace(',', ''),
        AppName: "PROJECT_KAIRO",
        Checksum: ""
    };
    
    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'accept': '*/*'
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            console.warn('API not available, using mock data');
            return getMockCollateralData(params);
        }
        
        const data = await response.json();
        
        // The API returns data in Details02 array
        if (data.Details02 && Array.isArray(data.Details02)) {
            return data.Details02.map(item => ({
                collateralID: item.CollateralID,
                description: item.Description,
                ownerClientID: item.OwnerClientID,
                collateralTypeID: item.CollateralTypeID,
                _fullDetails: item,
                _details01: data.Details01 && data.Details01[0]
            }));
        }
        
        return [];
    } catch (error) {
        console.warn('API call failed, using mock data:', error);
        return getMockCollateralData(params);
    }
}

function getMockCollateralData(params) {
    // Mock data for testing
    const mockData = [
        {
            collateralID: '0000000228001',
            description: 'LAND 1 ACRE : Place identification number (RT56960465)',
            ownerClientID: '0000000228',
            collateralTypeID: '01'
        },
        {
            collateralID: '0000000229002',
            description: 'VEHICLE Toyota Hilux KCB 123X',
            ownerClientID: '0000000229',
            collateralTypeID: '02'
        },
        {
            collateralID: '0000000230003',
            description: 'BUILDING Commercial Property - Westlands',
            ownerClientID: '0000000230',
            collateralTypeID: '01'
        }
    ];
    
    // Filter by search criteria
    let filtered = mockData;
    
    if (params.collateralId) {
        filtered = filtered.filter(item => {
            const value = item.collateralID.toLowerCase();
            const search = params.collateralId.toLowerCase();
            
            switch (params.collateralIdOperator) {
                case 'equals':
                    return value === search;
                case 'startswith':
                    return value.startsWith(search);
                case 'like':
                default:
                    return value.includes(search);
            }
        });
    }
    
    if (params.description) {
        filtered = filtered.filter(item => {
            const value = item.description.toLowerCase();
            const search = params.description.toLowerCase();
            
            switch (params.descriptionOperator) {
                case 'equals':
                    return value === search;
                case 'startswith':
                    return value.startsWith(search);
                case 'like':
                default:
                    return value.includes(search);
            }
        });
    }
    
    return filtered;
}

function clearCollateralSearch() {
    document.getElementById('searchCollateralIdFilter').value = '';
    document.getElementById('searchCollateralIdOperator').value = 'like';
    document.getElementById('searchDescriptionFilter').value = '';
    document.getElementById('searchDescriptionOperator').value = 'like';
    
    collateralSearchResults = [];
    currentCollateralPage = 1;
    selectedCollateralRow = null;
    
    renderCollateralResults();
}

// ========== RENDERING ==========
function renderCollateralResults() {
    const tbody = document.getElementById('collateralSearchResults');
    const selectBtn = document.getElementById('btnSelectCollateral');
    
    if (!tbody) return;
    
    // Clear previous results
    tbody.innerHTML = '';
    
    if (collateralSearchResults.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="no-results">
                    <i class="bi bi-search"></i> No results. Click Search to find collaterals.
                </td>
            </tr>
        `;
        selectBtn.disabled = true;
        updateCollateralPagination();
        return;
    }
    
    // Calculate pagination
    const start = (currentCollateralPage - 1) * collateralPageSize;
    const end = start + collateralPageSize;
    const pageResults = collateralSearchResults.slice(start, end);
    
    // Render rows
    pageResults.forEach((collateral, index) => {
        const globalIndex = start + index + 1;
        const row = document.createElement('tr');
        row.dataset.index = start + index;
        
        row.innerHTML = `
            <td>${globalIndex}</td>
            <td>${collateral.collateralID}</td>
            <td>${collateral.description}</td>
            <td>${collateral.ownerClientID}</td>
            <td>${collateral.collateralTypeID}</td>
        `;
        
        row.addEventListener('click', () => {
            // Remove previous selection
            tbody.querySelectorAll('tr').forEach(r => r.classList.remove('selected'));
            
            // Add selection to clicked row
            row.classList.add('selected');
            selectedCollateralRow = collateral;
            selectBtn.disabled = false;
        });
        
        // Double-click to select
        row.addEventListener('dblclick', () => {
            selectedCollateralRow = collateral;
            selectCollateral();
        });
        
        tbody.appendChild(row);
    });
    
    updateCollateralPagination();
}

function updateCollateralPagination() {
    const totalResults = collateralSearchResults.length;
    const totalPages = Math.ceil(totalResults / collateralPageSize);
    
    const pageInfo = document.getElementById('collateralPageInfo');
    const prevBtn = document.getElementById('btnPrevCollateralPage');
    const nextBtn = document.getElementById('btnNextCollateralPage');
    
    if (pageInfo) {
        pageInfo.textContent = `Page ${currentCollateralPage} of ${totalPages} (${totalResults} results)`;
    }
    
    if (prevBtn) {
        prevBtn.disabled = currentCollateralPage <= 1;
    }
    
    if (nextBtn) {
        nextBtn.disabled = currentCollateralPage >= totalPages;
    }
}

function showCollateralSearchLoading() {
    const tbody = document.getElementById('collateralSearchResults');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="no-results">
                    <i class="bi bi-hourglass-split"></i> Searching...
                </td>
            </tr>
        `;
    }
}

function showCollateralSearchMessage(message, type = 'info') {
    // Use the main form's status message if available
    if (typeof showStatusMessage === 'function') {
        showStatusMessage(message, type);
    } else {
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
}

// ========== SELECTION ==========
function selectCollateral() {
    if (!selectedCollateralRow) {
        showCollateralSearchMessage('Please select a collateral from the list', 'warning');
        return;
    }
    
    // If we have full details from the API, use them
    if (selectedCollateralRow._fullDetails) {
        populateCollateralForm(selectedCollateralRow._fullDetails, selectedCollateralRow._details01);
    } else {
        // Otherwise populate basic fields
        const collateralIdInput = document.getElementById('collateralId');
        const descriptionInput = document.getElementById('description');
        const ownerIdInput = document.getElementById('ownerId');
        
        if (collateralIdInput) {
            collateralIdInput.value = selectedCollateralRow.collateralID;
        }
        
        if (descriptionInput) {
            descriptionInput.value = selectedCollateralRow.description;
        }
        
        if (ownerIdInput) {
            ownerIdInput.value = selectedCollateralRow.ownerClientID;
        }
    }
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('collateralSearchModal'));
    if (modal) {
        modal.hide();
    }
    
    showCollateralSearchMessage('Collateral selected successfully', 'success');
}

function populateCollateralForm(details02, details01) {
    // Populate from Details02
    if (details02.CollateralID) {
        document.getElementById('collateralId').value = details02.CollateralID;
    }
    
    if (details02.Description) {
        document.getElementById('description').value = details02.Description;
    }
    
    if (details02.CollateralTypeID) {
        document.getElementById('collateralType').value = details02.CollateralTypeID;
    }
    
    if (details02.OwnerClientID) {
        document.getElementById('ownerId').value = details02.OwnerClientID;
    }
    
    if (details02.LodgedDate) {
        const date = new Date(details02.LodgedDate);
        document.getElementById('lodgedDate').value = date.toISOString().split('T')[0];
    }
    
    if (details02.IsInsured !== undefined) {
        document.getElementById('insured').checked = details02.IsInsured;
    }
    
    if (details02.NatureOfChargeID) {
        document.getElementById('natureOfCharge').value = details02.NatureOfChargeID;
    }
    
    if (details02.Remarks) {
        document.getElementById('remarks').value = details02.Remarks;
    }
    
    // Audit fields
    if (details02.CreatedBy) {
        document.getElementById('createdBy').value = details02.CreatedBy;
    }
    
    if (details02.CreatedOn) {
        document.getElementById('createdOn').value = new Date(details02.CreatedOn).toLocaleString();
    }
    
    if (details02.ModifiedBy) {
        document.getElementById('modifiedBy').value = details02.ModifiedBy;
    }
    
    if (details02.ModifiedOn) {
        document.getElementById('modifiedOn').value = new Date(details02.ModifiedOn).toLocaleString();
    }
    
    if (details02.SupervisedBy) {
        document.getElementById('supervisedBy').value = details02.SupervisedBy;
    }
    
    if (details02.SupervisedOn) {
        document.getElementById('supervisedOn').value = new Date(details02.SupervisedOn).toLocaleString();
    }
    
    // Populate from Details01 (financial)
    if (details01) {
        if (details01.CollateralValue !== undefined) {
            document.getElementById('collateralValue').value = details01.CollateralValue;
        }
        
        if (details01.CurrencyID) {
            document.getElementById('currencyId').value = details01.CurrencyID;
        }
        
        if (details01.CollateralValueUsed !== undefined) {
            document.getElementById('usedCollateralValue').value = details01.CollateralValueUsed;
        }
        
        if (details01.CollateralValueTypeID) {
            document.getElementById('valueType').value = details01.CollateralValueTypeID;
        }
        
        if (details01.CollateralStatus) {
            document.getElementById('status').value = details01.CollateralStatus;
        }
        
        if (details01.WithdrawnDate) {
            const date = new Date(details01.WithdrawnDate);
            document.getElementById('withdrawnDate').value = date.toISOString().split('T')[0];
        }
        
        if (details01.WithdrawnReason) {
            document.getElementById('withdrawnReason').value = details01.WithdrawnReason;
        }
    }
}

// Make functions globally available
window.performCollateralSearch = performCollateralSearch;
window.clearCollateralSearch = clearCollateralSearch;
window.selectCollateral = selectCollateral;
