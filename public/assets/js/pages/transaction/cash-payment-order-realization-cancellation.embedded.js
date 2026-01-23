(function () {
			function clamp(value, min, max) {
				return Math.max(min, Math.min(max, value));
			}

			function syncActionsGroup2ToThirdCard() {
				var actions = document.querySelector('.cm-legacy-actions');
				var group2 = document.querySelector('.cpo-actions-group-2');
				var thirdCard = document.querySelector('#payment-details');
				if (!actions || !group2 || !thirdCard) return;

				var desiredTop = thirdCard.getBoundingClientRect().top;
				var currentTop = group2.getBoundingClientRect().top;
				var delta = desiredTop - currentTop;

				// Keep a reasonable minimum so the groups don't touch, and cap to avoid huge gaps.
				var spacer = clamp(Math.round(delta), 16, 800);
				actions.style.setProperty('--cpo-actions-spacer', spacer + 'px');
			}

			function scheduleSync() {
				window.requestAnimationFrame(function () {
					syncActionsGroup2ToThirdCard();
					// A second pass after layout settles (fonts/iframes)
					setTimeout(syncActionsGroup2ToThirdCard, 50);
				});
			}

			window.addEventListener('load', scheduleSync);
			window.addEventListener('resize', scheduleSync);
			scheduleSync();
		})();
