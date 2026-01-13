(function(){
  const id = (x)=>document.getElementById(x);
  const log = (m)=>console.log('[GL Budget]', m);

  id('printBtn')?.addEventListener('click', ()=>log('Print budget...'));
  id('browseBtn')?.addEventListener('click', ()=>log('Browse budgets...'));
  id('viewBtn')?.addEventListener('click', ()=>log('View budget...'));
  id('editBtn')?.addEventListener('click', ()=>log('Edit mode on'));
  id('saveBtn')?.addEventListener('click', ()=>log('Save budget'));
  id('cancelBtn')?.addEventListener('click', ()=>log('Cancel changes'));
})();
