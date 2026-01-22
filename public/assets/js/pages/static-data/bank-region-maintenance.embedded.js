document.addEventListener('DOMContentLoaded', function() {
      const regionSelect = document.getElementById('Region');
      const branchesTbody = document.getElementById('branches-tbody');
      const saveBtn = document.getElementById('saveBtn');
      const cancelBtn = document.getElementById('cancelBtn');
      const editBtn = document.getElementById('editBtn');
      const viewBtn = document.getElementById('viewBtn');

      // Sample data
      const regionData = {
        '1': [
          { id: '001', name: 'Head Office - Addis Ababa' },
          { id: '002', name: 'Main Branch - Addis Ababa' },
          { id: '003', name: 'Piazza Branch' }
        ],
        '2': [
          { id: '010', name: 'Dire Dawa Branch' },
          { id: '011', name: 'Harar Branch' }
        ],
        '3': [
          { id: '020', name: 'Bahir Dar Branch' },
          { id: '021', name: 'Gondar Branch' }
        ],
        '4': [
          { id: '030', name: 'Mekelle Branch' },
          { id: '031', name: 'Axum Branch' }
        ],
        '5': [
          { id: '040', name: 'Hawassa Branch' },
          { id: '041', name: 'Arba Minch Branch' }
        ]
      };

      regionSelect.addEventListener('change', function() {
        const selectedRegion = this.value;
        branchesTbody.innerHTML = '';

        if (!selectedRegion || !regionData[selectedRegion]) {
          branchesTbody.innerHTML = '<tr><td colspan="2" class="no-records">No records to display.</td></tr>';
          return;
        }

        const branches = regionData[selectedRegion];
        branches.forEach(branch => {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td>${branch.id}</td>
            <td>${branch.name}</td>
          `;
          branchesTbody.appendChild(row);
        });

        // Update behind the scene fields
        document.getElementById('CreatedBy').value = 'CSADM';
        document.getElementById('CreatedOn').value = new Date().toLocaleDateString();
        document.getElementById('SupervisedBy').value = '';
        document.getElementById('SupervisedOn').value = '';
      });

      saveBtn.addEventListener('click', function() {
        if (!regionSelect.value) {
          alert('Please select a region first.');
          return;
        }
        alert('Region data saved successfully!');
      });

      cancelBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
          document.getElementById('region-form').reset();
          branchesTbody.innerHTML = '<tr><td colspan="2" class="no-records">No records to display.</td></tr>';
        }
      });

      editBtn.addEventListener('click', function() {
        if (!regionSelect.value) {
          alert('Please select a region first.');
          return;
        }
        alert('Edit mode enabled. You can now modify the region data.');
      });

      viewBtn.addEventListener('click', function() {
        if (!regionSelect.value) {
          alert('Please select a region first.');
          return;
        }
        alert('Viewing region details...');
      });
    });
