(function () {
    'use strict';

    let currentCenterData = null;

    // Get center data from parent window
    const getCenterData = () => {
        try {
            // Try to get center data from parent window's center maintenance
            if (window.parent && window.parent.currentCenter) {
                return window.parent.currentCenter;
            }
        } catch (e) {
            console.warn('Could not access parent window center data:', e);
        }
        return null;
    };

    // Fetch subgroup details for the current center
    const fetchSubGroupDetails = async () => {
        const centerData = getCenterData();
        if (!centerData) {
            console.warn('No center data available for fetching subgroups');
            return;
        }

        try {
            const requestData = {
                OurBranchID: centerData.OurBranchID || '0603',
                GroupID: centerData.GroupID || centerData.ID,
                OperatorID: 'CSADM'
            };

            console.log('Fetching subgroup details with request data:', requestData);

            // Check if parent GroupService is available
            if (!window.parent.GroupService) {
                console.error('GroupService not available in parent window');
                return;
            }

            // Use parent window's GroupService
            const result = await window.parent.GroupService.getSubGroupDetails(requestData);
            console.log('Get subgroup details result:', result);

            if (result.success && result.data) {
                populateSubGroupsTable(result.data);
                updateTotalMembers(result.data);
            } else {
                console.warn('Failed to fetch subgroup details:', result?.message);
                clearSubGroupsTable();
            }
        } catch (error) {
            console.error('Error fetching subgroup details:', error);
            clearSubGroupsTable();
        }
    };

    // Populate the subgroups table with data
    const populateSubGroupsTable = (data) => {
        const tbody = document.querySelector('.table tbody');
        if (!tbody) return;

        // Extract subgroups array from different possible locations
        let subgroups = [];
        if (data.data && data.data.Details) {
            subgroups = Array.isArray(data.data.Details) ? data.data.Details : [];
        } else if (data.Details) {
            subgroups = Array.isArray(data.Details) ? data.Details : [];
        } else if (Array.isArray(data)) {
            subgroups = data;
        }

        if (subgroups.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-start">No records to display.</td></tr>';
            return;
        }

        // Build table rows
        let html = '';
        subgroups.forEach(group => {
            html += `
                <tr>
                    <td>${group.SubGroupID || group.GroupID || ''}</td>
                    <td>${group.SubGroupName || group.GroupName || ''}</td>
                    <td>${group.TotalMembersInSubGroup || group.TotalMembers || '0'}</td>
                    <td>${group.IsStaggered || group.Staggered ? 'Yes' : 'No'}</td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
        console.log(`Populated ${subgroups.length} subgroups in table`);
    };

    // Update total members count
    const updateTotalMembers = (data) => {
        const totalMembersInput = document.getElementById('TotalMembers');
        if (!totalMembersInput) return;

        let totalMembers = 0;
        
        // Check for TotMembsInGroup in Details01
        if (data.data && data.data.Details01 && Array.isArray(data.data.Details01) && data.data.Details01.length > 0) {
            totalMembers = parseInt(data.data.Details01[0].TotMembsInGroup || 0);
        } else {
            // Fallback: Try to calculate total from subgroups
            let subgroups = [];
            if (data.data && data.data.Details) {
                subgroups = Array.isArray(data.data.Details) ? data.data.Details : [];
            } else if (data.Details) {
                subgroups = Array.isArray(data.Details) ? data.Details : [];
            }

            // Sum up all members from subgroups
            subgroups.forEach(group => {
                const members = parseInt(group.TotalMembersInSubGroup || group.TotalMembers || 0);
                totalMembers += members;
            });
        }

        totalMembersInput.value = totalMembers;
        console.log(`Total members in group: ${totalMembers}`);
    };

    // Clear the subgroups table
    const clearSubGroupsTable = () => {
        const tbody = document.querySelector('.table tbody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-start">No records to display.</td></tr>';
        }
        
        const totalMembersInput = document.getElementById('TotalMembers');
        if (totalMembersInput) {
            totalMembersInput.value = '0';
        }
    };

    // Initialize the groups view
    const initializeGroupsView = () => {
        currentCenterData = getCenterData();
        console.log('Groups view initialized with center data:', currentCenterData);

        // Fetch subgroup details when component loads
        if (currentCenterData) {
            fetchSubGroupDetails();
        } else {
            console.warn('No center data available to fetch subgroups');
            clearSubGroupsTable();
        }
    };

    // Initialize when DOM is loaded
    document.addEventListener('DOMContentLoaded', initializeGroupsView);

    // Expose functions for external use if needed
    window.groupsView = {
        fetchSubGroupDetails,
        getCenterData,
        initializeGroupsView
    };

})();
