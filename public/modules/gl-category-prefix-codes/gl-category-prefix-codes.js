(function(){
  'use strict';

  function qs(sel, ctx){ return (ctx||document).querySelector(sel); }
  function qsa(sel, ctx){ return Array.from((ctx||document).querySelectorAll(sel)); }

  function toast(msg){
    if(window.parent && window.parent.bootstrap){
      try {
        const toastEl = window.parent.document.getElementById('globalToast');
        if (toastEl) {
          toastEl.querySelector('.toast-body').textContent = msg;
          const t = new window.parent.bootstrap.Toast(toastEl);
          t.show();
          return;
        }
      } catch(e){}
    }
    console.log('[GCPC]', msg);
  }

  function initToolbar(){
    const root = document;
    const on = (sel, evt, fn) => qsa(sel, root).forEach(el => el.addEventListener(evt, fn));

    on('[data-action="alter"]', 'click', () => toast('Alter mode enabled'));
    on('[data-action="update"]', 'click', () => toast('Update saved'));
    on('[data-action="clear"]', 'click', () => {
      qsa('input[type="text"], input[type="search"], textarea').forEach(i => i.value = '');
      toast('Cleared');
    });

    on('[data-action="view"]', 'click', () => toast('Viewing record'));
    on('[data-action="edit"]', 'click', () => toast('Edit mode enabled'));
    on('[data-action="save"]', 'click', () => toast('Saved'));
    on('[data-action="cancel"]', 'click', () => toast('Canceled'));
  }

  window.addEventListener('DOMContentLoaded', initToolbar);
})();
