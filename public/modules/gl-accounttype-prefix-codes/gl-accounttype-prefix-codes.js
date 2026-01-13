(function(){
  const id=(x)=>document.getElementById(x);
  const log=(m)=>console.log('[GL AccountType Prefix Codes]', m);
  id('alterBtn')?.addEventListener('click', ()=>log('Alter record'));
  id('updateBtn')?.addEventListener('click', ()=>log('Update record'));
  id('clearBtn')?.addEventListener('click', ()=>{
    id('description') && (id('description').value='');
    id('code') && (id('code').value='');
    log('Cleared');
  });

  id('viewBtn')?.addEventListener('click', ()=>log('View'));
  id('editBtn')?.addEventListener('click', ()=>log('Edit'));
  id('saveBtn')?.addEventListener('click', ()=>log('Save'));
  id('cancelBtn')?.addEventListener('click', ()=>log('Cancel'));
})();
