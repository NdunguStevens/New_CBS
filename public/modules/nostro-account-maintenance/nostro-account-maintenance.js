(function(){
  const byId = (x)=>document.getElementById(x);
  const log = (m)=>console.log('[Nostro]', m);
  byId('viewBtn')?.addEventListener('click', ()=>log('View record'));
  byId('addBtn')?.addEventListener('click', ()=>log('Add new record'));
  byId('editBtn')?.addEventListener('click', ()=>log('Edit current record'));
  byId('deleteBtn')?.addEventListener('click', ()=>log('Delete record'));
  byId('saveBtn')?.addEventListener('click', ()=>log('Save record'));
  byId('cancelBtn')?.addEventListener('click', ()=>log('Cancel'));
})();
