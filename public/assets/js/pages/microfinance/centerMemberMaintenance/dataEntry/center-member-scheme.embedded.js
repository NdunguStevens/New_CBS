(function () {
			const close = () => {
				// Primary: Send postMessage to parent
				window.parent?.postMessage?.({ type: 'kairo-dataentry-close' }, '*');
				
				// Fallback: If parent is a Bootstrap modal iframe, try to close the modal directly
				try {
					const modalEl = window.frameElement?.closest?.('.modal');
					if (modalEl) {
						const modal = window.parent?.bootstrap?.Modal.getInstance(modalEl);
						if (modal) {
							modal.hide();
							return;
						}
					}
				} catch (e) {
					// Silently fail if fallback doesn't work
				}
			};

			document.querySelectorAll('[data-dataentry-close]').forEach((btn) => {
				btn.addEventListener('click', (e) => {
					e.preventDefault();
					e.stopPropagation();
					close();
				});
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
