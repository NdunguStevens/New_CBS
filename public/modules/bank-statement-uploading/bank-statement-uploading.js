/* Bank Statement Uploading Module */

(function () {
  'use strict';

  const form = document.getElementById('bank-statement-uploading-form');
  const buttons = {
    viewError: document.getElementById('viewErrorBtn'),
    showStatement: document.getElementById('showStatementBtn'),
    upload: document.getElementById('uploadBtn'),
    view: document.getElementById('viewBtn'),
    add: document.getElementById('addBtn'),
    edit: document.getElementById('editBtn'),
    delete: document.getElementById('deleteBtn'),
    save: document.getElementById('saveBtn'),
    cancel: document.getElementById('cancelBtn')
  };

  // Initialize event listeners
  if (buttons.viewError) {
    buttons.viewError.addEventListener('click', function() {
      console.log('View Error clicked');
    });
  }

  if (buttons.showStatement) {
    buttons.showStatement.addEventListener('click', function() {
      console.log('Show Statement clicked');
    });
  }

  if (buttons.upload) {
    buttons.upload.addEventListener('click', function() {
      console.log('Upload clicked');
    });
  }

  if (buttons.view) {
    buttons.view.addEventListener('click', function() {
      console.log('View clicked');
    });
  }

  if (buttons.add) {
    buttons.add.addEventListener('click', function() {
      console.log('Add clicked');
    });
  }

  if (buttons.edit) {
    buttons.edit.addEventListener('click', function() {
      console.log('Edit clicked');
    });
  }

  if (buttons.delete) {
    buttons.delete.addEventListener('click', function() {
      console.log('Delete clicked');
    });
  }

  if (buttons.save) {
    buttons.save.addEventListener('click', function(e) {
      e.preventDefault();
      console.log('Save clicked');
    });
  }

  if (buttons.cancel) {
    buttons.cancel.addEventListener('click', function() {
      console.log('Cancel clicked');
    });
  }

})();
