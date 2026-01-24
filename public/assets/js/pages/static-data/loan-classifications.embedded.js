document.addEventListener('DOMContentLoaded', function() {
          const detailBtn = document.getElementById('btnLoanClassDetail');
          const detailModalEl = document.getElementById('detailModal');

          if(detailBtn && detailModalEl) {
              const detailModal = new bootstrap.Modal(detailModalEl);

              detailBtn.addEventListener('click', function(e) {
                  e.preventDefault();
                  detailModal.show();
              });
          }
      });
