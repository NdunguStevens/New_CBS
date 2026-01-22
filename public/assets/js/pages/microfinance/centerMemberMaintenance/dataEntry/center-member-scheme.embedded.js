(function () {
			const close = () => window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');

			document.querySelectorAll('[data-dataentry-close]').forEach((btn) => {
				btn.addEventListener('click', () => close());
			});

			document.querySelectorAll('[data-cms-lookup]').forEach((btn) => {
				btn.addEventListener('click', () => {
					const which = btn.getAttribute('data-cms-lookup');
					window.alert('Lookup (' + which + ') is a UI stub in this prototype.');
				});
			});

			document.querySelectorAll('[data-cms-de-action]').forEach((btn) => {
				btn.addEventListener('click', () => {
					const type = btn.getAttribute('data-cms-de-action');
					if (type === 'cancel' || type === 'back') {
						close();
						return;
					}

					if (type === 'add') {
						window.alert('Add is a UI stub in this prototype.');
						return;
					}

					window.alert(type + ' is disabled in this prototype.');
				});
			});

			document.querySelectorAll('[data-cms-inline]').forEach((btn) => {
				btn.addEventListener('click', () => {
					const type = btn.getAttribute('data-cms-inline');
					window.alert(type + ' is disabled in this prototype.');
				});
			});
		})();
