(function (global) {
  const root = document.querySelector('[data-lmgua-root]');
  if (!root) return;

  const $ = (sel) => root.querySelector(sel);

  function requestClose() {
    global.parent?.postMessage({ type: 'lm-subwindow-close' }, '*');
  }

  const buttons = {
    print: $('[data-action="print"]'),
    represent: $('[data-action="represent"]'),
    unpay: $('[data-action="unpay"]'),
    image: $('[data-action="image"]'),
    reverse: $('[data-action="reverse"]'),
    back: $('[data-action="back"]'),
  };

  buttons.print?.addEventListener('click', () => alert('Print (prototype).'));

  // These are disabled by default; handlers are here for completeness.
  buttons.represent?.addEventListener('click', () => alert('Represent Chq (prototype).'));
  buttons.unpay?.addEventListener('click', () => alert('Unpay Trx (prototype).'));
  buttons.image?.addEventListener('click', () => alert('Image (prototype).'));
  buttons.reverse?.addEventListener('click', () => alert('Reverse (prototype).'));

  buttons.back?.addEventListener('click', requestClose);

  // Seed filter selects (prototype)
  const sel1 = $('#Filter1');
  const sel2 = $('#Filter2');
  [sel1, sel2].forEach((sel) => {
    if (!sel) return;
    if (sel.options.length <= 1) {
      sel.add(new Option('--Select--', ''));
      sel.value = '';
    }
  });

  global.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') requestClose();
  });
})(window);
