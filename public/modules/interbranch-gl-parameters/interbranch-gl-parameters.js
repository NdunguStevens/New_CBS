(function(){
  const id=(x)=>document.getElementById(x);
  const info=(m)=>console.log('[InterBranch GL Params]', m);

  id('newBtn')?.addEventListener('click', ()=>info('New record'));
  id('alterBtn')?.addEventListener('click', ()=>info('Alter record'));
  id('removeBtn')?.addEventListener('click', ()=>info('Remove record'));
  id('updateBtn')?.addEventListener('click', ()=>info('Update record'));
  id('clearBtn')?.addEventListener('click', ()=>info('Clear fields'));

  id('arrowLeftBtn')?.addEventListener('click', ()=>info('Arrow Left'));
  id('arrowRightBtn')?.addEventListener('click', ()=>info('Arrow Right'));

  id('viewBtn')?.addEventListener('click', ()=>info('View'));
  id('addBtn')?.addEventListener('click', ()=>info('Add'));
  id('editBtn')?.addEventListener('click', ()=>info('Edit'));
  id('saveBtn')?.addEventListener('click', ()=>info('Save'));
  id('cancelBtn')?.addEventListener('click', ()=>info('Cancel'));
})();
