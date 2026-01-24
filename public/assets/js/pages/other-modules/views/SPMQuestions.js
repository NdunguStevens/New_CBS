(function () {
  if (window.__SPMQuestionsLoaded) {
    console.warn('[SPMQuestions] Script already loaded; skipping duplicate execution.');
    return;
  }
  window.__SPMQuestionsLoaded = true;

  console.log('[SPMQuestions] Script loaded');

  (async function initSPMQuestions() {
    const { ServiceLoader } = window;

    // Ensure dependencies are loaded

    const ensureDependencies = async () => {
      const needCore = !window.CoreApi;
      const needLookups = !window.LookupService;
      const needOtherModules = !window.OtherModulesService?.getQuestions;

      if (!needCore && !needLookups && !needOtherModules) return;

      if (!ServiceLoader) {
        console.error('[SPMQuestions] Missing dependencies and ServiceLoader is not available.');
        return;
      }

      try {
        if (needCore) await ServiceLoader.loadCore();
        if (needLookups && ServiceLoader.loadLookupService) {
          await ServiceLoader.loadLookupService();
        }
        if (needOtherModules && ServiceLoader.loadOtherModulesService) {
          await ServiceLoader.loadOtherModulesService();
        }
      } catch (error) {
        console.error('[SPMQuestions] ServiceLoader failed to load dependencies', error);
      }
    };

    await ensureDependencies();

    const byId = (id) => document.getElementById(id);

    // Form field references
    const fields = {
      questionId: byId('questionId'),
      sourceOfInformation: byId('sourceOfInformation'),
      questionTypeId: byId('questionTypeId'),
      functionName: byId('functionName'),
      answer: byId('answer'),
      weight: byId('weight'),
      
      createdBy: byId('createdBy'),
      createdOn: byId('createdOn'),
      modifiedBy: byId('modifiedBy'),
      modifiedOn: byId('modifiedOn'),
      supervisedBy: byId('supervisedBy'),
      supervisedOn: byId('supervisedOn')
    };


    // Add a test button for debugging (remove in production)
    let testBtn = document.getElementById('spmq-test-btn');
    if (!testBtn) {
      testBtn = document.createElement('button');
      testBtn.id = 'spmq-test-btn';
      testBtn.textContent = 'Test View (No QuestionType)';
      testBtn.style.margin = '8px';
      testBtn.style.background = '#ffc107';
      testBtn.style.color = '#222';
      testBtn.style.fontWeight = 'bold';
      testBtn.title = 'Send View request without QuestionType for debugging';
      document.body.appendChild(testBtn);
    }
    // Debug: Test View request without QuestionType
    testBtn.addEventListener('click', async function() {
      const questionId = (fields.questionId?.value || '').trim();
      if (!questionId) {
        alert('Please enter a Question ID to test.');
        return;
      }
      const payload = {
        QuestionID: questionId,
        Direction: 0
        // No QuestionType
      };
      console.log('[SPMQuestions][TEST] View payload (no QuestionType):', payload);
      setButtonDisabled(testBtn, true);
      try {
        if (!window.OtherModulesService?.getQuestions && ServiceLoader?.loadOtherModulesService) {
          await ServiceLoader.loadOtherModulesService();
        }
        const svc = window.OtherModulesService;
        if (!svc?.getQuestions) {
          alert('OtherModulesService.getQuestions is not available.');
          return;
        }
        const resp = await svc.getQuestions(payload);
        console.log('[SPMQuestions][TEST] Raw API response:', resp);
        if (window && window.localStorage) {
          localStorage.setItem('spmquestions_test_payload', JSON.stringify(payload));
          localStorage.setItem('spmquestions_test_response', JSON.stringify(resp));
        }
        if (resp && resp.success && resp.data && resp.data.length > 0) {
          bindResponseToForm({ Details: resp.data });
        } else if (resp && resp.success && resp.Details && resp.Details.length > 0) {
          bindResponseToForm({ Details: resp.Details });
        } else {
          alert('No records found for this Question ID (test, no QuestionType).');
          clearForm();
        }
      } catch (err) {
        alert('Error fetching question data (test, no QuestionType).');
        console.error('[SPMQuestions][TEST] Error:', err);
        clearForm();
      } finally {
        setButtonDisabled(testBtn, false);
      }
    });

    const viewBtn = getActionButton('View');
    const addBtn = getActionButton('Add');
    const editBtn = getActionButton('Edit');
    const deleteBtn = getActionButton('Delete');
    const saveBtn = getActionButton('Save');
    const cancelBtn = getActionButton('Cancel');

    // Get toolbar buttons
    const getToolbarButton = (label) => {
      const desired = String(label || '').trim().toLowerCase();
      return Array.from(document.querySelectorAll('.spmq__toolbar-btn')).find(
        (btn) => (btn.textContent || '').trim().toLowerCase() === desired
      );
    };

    const newBtn = getToolbarButton('New');
    const alterBtn = getToolbarButton('Alter');
    const removeBtn = getToolbarButton('Remove');
    const updateBtn = getToolbarButton('Update');
    const clearBtn = getToolbarButton('Clear');

    // Navigation buttons
    const prevBtn = document.querySelector('.spmq__arrow-btn[aria-label="Previous record"]');
    const nextBtn = document.querySelector('.spmq__arrow-btn[aria-label="Next record"]');

    // Grid table body
    const gridBody = document.querySelector('.spmq__grid tbody');

    // State management
    let mode = 'view'; // 'view' | 'add' | 'edit'
    let currentQuestion = null;
    let answersList = []; // List of answers for current question
    let rows = [];
    let rowIndex = 0;

    const setButtonDisabled = (btn, disabled) => {
      if (!btn) return;
      btn.disabled = Boolean(disabled);
    };

    const setFormDisabled = (disabled, { keepQuestionIdEnabled = false } = {}) => {
      const editableEls = [
        fields.questionId,
        fields.sourceOfInformation,
        fields.questionTypeId,
        fields.functionName,
        fields.answer,
        fields.weight
      ].filter(Boolean);

      for (const el of editableEls) {
        if (keepQuestionIdEnabled && el === fields.questionId) {
          el.disabled = false;
          continue;
        }
        el.disabled = Boolean(disabled);
      }
    };

    const updateActionState = () => {
      const hasRecord = Boolean(currentQuestion);

      if (mode === 'view') {
        setFormDisabled(true, { keepQuestionIdEnabled: true });
        setButtonDisabled(addBtn, false);
        setButtonDisabled(editBtn, !hasRecord);
        setButtonDisabled(deleteBtn, !hasRecord);
        setButtonDisabled(saveBtn, true);
        setButtonDisabled(cancelBtn, true);
        
        // Toolbar buttons
        setButtonDisabled(newBtn, false);
        setButtonDisabled(alterBtn, true);
        setButtonDisabled(removeBtn, true);
        setButtonDisabled(updateBtn, true);
        setButtonDisabled(clearBtn, true);
        return;
      }

      // Add/Edit mode
      setFormDisabled(false);
      if (fields.questionId) {
        fields.questionId.disabled = mode === 'edit';
      }
      
      setButtonDisabled(addBtn, true);
      setButtonDisabled(editBtn, true);
      setButtonDisabled(deleteBtn, true);
      setButtonDisabled(saveBtn, false);
      setButtonDisabled(cancelBtn, false);
      
      // Toolbar buttons in add/edit mode
      setButtonDisabled(newBtn, false);
      setButtonDisabled(alterBtn, false);
      setButtonDisabled(removeBtn, false);
      setButtonDisabled(updateBtn, false);
      setButtonDisabled(clearBtn, false);
    };

    const setValue = (el, value) => {
      if (!el) return;
      if (value === undefined || value === null) return;
      el.value = String(value);
    };

    const clearForm = () => {
      console.log('[SPMQuestions] Clearing form...');
      
      const inputFields = [
        fields.questionId, fields.functionName, fields.answer, fields.weight,
        fields.createdBy, fields.createdOn, fields.modifiedBy, fields.modifiedOn,
        fields.supervisedBy, fields.supervisedOn
      ];
      
      inputFields.forEach(field => {
        if (field) field.value = '';
      });
      
      const selectFields = [fields.sourceOfInformation, fields.questionTypeId];
      selectFields.forEach(select => {
        if (select && select.tagName === 'SELECT' && select.options.length > 0) {
          select.selectedIndex = 0;
        }
      });
      
      clearAnswerGrid();
      console.log('[SPMQuestions] Form cleared');
    };

    const clearAnswerGrid = () => {
      if (!gridBody) return;
      gridBody.innerHTML = '<tr><td colspan="2" class="text-muted">No records to display.</td></tr>';
      answersList = [];
    };

    const renderAnswerGrid = (answers = []) => {
      if (!gridBody) return;
      
      answersList = Array.isArray(answers) ? answers : [];
      
      if (answersList.length === 0) {
        clearAnswerGrid();
        return;
      }

      gridBody.innerHTML = answersList.map((ans, idx) => `
        <tr data-index="${idx}">
          <td>${ans.Answer || ans.answer || ''}</td>
          <td>${ans.Weight || ans.weight || ''}</td>
        </tr>
      `).join('');
    };

    const updateNavDisabled = () => {
      if (prevBtn) prevBtn.disabled = rows.length <= 1 || rowIndex <= 0;
      if (nextBtn) nextBtn.disabled = rows.length <= 1 || rowIndex >= rows.length - 1;
    };

    const clampIndex = () => {
      if (!rows.length) {
        rowIndex = 0;
        return;
      }
      if (rowIndex < 0) rowIndex = 0;
      if (rowIndex >= rows.length) rowIndex = rows.length - 1;
    };


    // Bind API response to form fields and answer grid
    function bindResponseToForm(response) {
      if (!response || !Array.isArray(response.Details) || response.Details.length === 0) {
        clearForm();
        return;
      }
      // Use the first item for main question fields
      const main = response.Details[0];
      setValue(fields.questionId, main.QuestionID || '');
      setValue(fields.functionName, main.FuncName || '');
      setValue(fields.sourceOfInformation, main.SrcOfInfo || '');
      setValue(fields.questionTypeId, main.QuestionTypeID || '');
      setValue(fields.createdBy, main.CreatedBy || '');
      setValue(fields.createdOn, main.CreatedOn || '');
      setValue(fields.modifiedBy, main.ModifiedBy || '');
      setValue(fields.modifiedOn, main.ModifiedOn || '');
      // Answers: all items in Details
      renderAnswerGrid(response.Details.map(d => ({
        Answer: d.Answer,
        Weight: d.Weight
      })));
      // Optionally set currentQuestion and rows for navigation
      currentQuestion = main;
      rows = [main];
      rowIndex = 0;
      updateActionState();
      updateNavDisabled();
    }

    // Example usage: bind the provided response (for demo/testing)
    // Remove or comment this block in production
    if (window.location.hash === '#demo-spm') {
      const demoResponse = {
        "Details": [
          {
            "QuestionID": "QUESTION3",
            "QuestionDescription": "Do you have a bussines?",
            "SrcOfInfo": "",
            "FuncName": "",
            "IsActive": true,
            "CreatedOn": "2015-04-13T09:50:00",
            "CreatedBy": "JBBADMIN",
            "ModifiedOn": null,
            "ModifiedBy": null,
            "QuestionTypeID": "",
            "EventID": "A",
            "Answer": "yes",
            "Weight": "10"
          },
          {
            "QuestionID": "QUESTION3",
            "QuestionDescription": "Do you have a bussines?",
            "SrcOfInfo": "",
            "FuncName": "",
            "IsActive": true,
            "CreatedOn": "2015-04-13T09:50:00",
            "CreatedBy": "JBBADMIN",
            "ModifiedOn": null,
            "ModifiedBy": null,
            "QuestionTypeID": "",
            "EventID": "A",
            "Answer": "starting one soon",
            "Weight": "5"
          },
          {
            "QuestionID": "QUESTION3",
            "QuestionDescription": "Do you have a bussines?",
            "SrcOfInfo": "",
            "FuncName": "",
            "IsActive": true,
            "CreatedOn": "2015-04-13T09:50:00",
            "CreatedBy": "JBBADMIN",
            "ModifiedOn": null,
            "ModifiedBy": null,
            "QuestionTypeID": "",
            "EventID": "A",
            "Answer": "no",
            "Weight": "2"
          }
        ]
      };
      bindResponseToForm(demoResponse);
    }

    // Navigation handlers
    prevBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      if (rows.length > 0 && rowIndex > 0) {
        rowIndex -= 1;
        clampIndex();
        renderQuestion(rows[rowIndex]);
        updateNavDisabled();
      }
    });

    nextBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      if (rows.length > 0 && rowIndex < rows.length - 1) {
        rowIndex += 1;
        clampIndex();
        renderQuestion(rows[rowIndex]);
        updateNavDisabled();
      }
    });

    const renderQuestion = (question) => {
      if (!question) return;
      
      currentQuestion = question;
      
      setValue(fields.questionId, question.QuestionID || question.questionId);
      setValue(fields.functionName, question.FunctionName || question.functionName);
      
      if (fields.sourceOfInformation && (question.SourceOfInformation || question.sourceOfInformation)) {
        fields.sourceOfInformation.value = question.SourceOfInformation || question.sourceOfInformation;
      }
      
      if (fields.questionTypeId && (question.QuestionTypeID || question.questionTypeId)) {
        fields.questionTypeId.value = question.QuestionTypeID || question.questionTypeId;
      }
      
      setValue(fields.createdBy, question.CreatedBy || question.createdBy);
      setValue(fields.createdOn, question.CreatedOn || question.createdOn);
      setValue(fields.modifiedBy, question.ModifiedBy || question.modifiedBy);
      setValue(fields.modifiedOn, question.ModifiedOn || question.modifiedOn);
      setValue(fields.supervisedBy, question.SupervisedBy || question.supervisedBy);
      setValue(fields.supervisedOn, question.SupervisedOn || question.supervisedOn);
      
      // Render answers if available
      const answers = question.Answers || question.answers || [];
      renderAnswerGrid(answers);
      
      updateActionState();
    };

    const isActionButton = (target) => {
      const btn = target?.closest?.('.cm-legacy-actions__group .cm-shell__action');
      if (!btn) return null;
      const text = (btn.textContent || '').trim().toLowerCase();
      return { btn, text };
    };

    const isToolbarButton = (target) => {
      const btn = target?.closest?.('.spmq__toolbar-btn');
      if (!btn) return null;
      const text = (btn.textContent || '').trim().toLowerCase();
      return { btn, text };
    };

    // Main event delegation
    document.addEventListener('click', async (e) => {
      // Handle action buttons
      const action = isActionButton(e.target);
      if (action) {
        if (action.btn.disabled) return;
        e.preventDefault();

        if (action.text === 'view') {
          console.log('[SPMQuestions] View clicked');
          const questionId = (fields.questionId?.value || '').trim();
          if (!questionId) {
            alert('Please enter a Question ID to view.');
            return;
          }
          const questionType = fields.questionTypeId?.value || '';
          const payload = {
            QuestionID: questionId,
            Direction: 0,
            QuestionType: questionType
          };
          console.log('[SPMQuestions] View payload:', payload);
          if (window && window.localStorage) {
            localStorage.setItem('spmquestions_last_payload', JSON.stringify(payload));
          }
          setButtonDisabled(viewBtn, true);
          try {
            // Ensure OtherModulesService is loaded if missing
            if (!window.OtherModulesService?.getQuestions && ServiceLoader?.loadOtherModulesService) {
              await ServiceLoader.loadOtherModulesService();
            }
            const svc = window.OtherModulesService;
            if (!svc?.getQuestions) {
              alert('OtherModulesService.getQuestions is not available.');
              return;
            }
            const resp = await svc.getQuestions(payload);
            console.log('[SPMQuestions] Raw API response:', resp);
            if (window && window.localStorage) {
              localStorage.setItem('spmquestions_last_response', JSON.stringify(resp));
            }
            if (!resp || resp.success === false) {
              alert(resp?.message || 'Failed to fetch question data.');
              clearForm();
              currentQuestion = null;
              rows = [];
              rowIndex = 0;
              updateActionState();
              updateNavDisabled();
              return;
            }
            let data = resp.data;
            if (!data) {
              alert('No data returned for this Question ID.');
              clearForm();
              currentQuestion = null;
              rows = [];
              rowIndex = 0;
              updateActionState();
              updateNavDisabled();
              return;
            }
            // Use the same logic as the demo/test: bindResponseToForm
            if (Array.isArray(data) && data.length > 0 && data[0].QuestionID) {
              // Flat array of answers (Details)
              bindResponseToForm({ Details: data });
            } else if (Array.isArray(data.Details)) {
              bindResponseToForm({ Details: data.Details });
            } else if (Array.isArray(data.Details01)) {
              bindResponseToForm({ Details: data.Details01 });
            } else if (typeof data === 'object' && data.QuestionID) {
              bindResponseToForm({ Details: [data] });
            } else {
              alert('No records found for this Question ID.');
              clearForm();
              currentQuestion = null;
              rowIndex = 0;
              updateActionState();
              updateNavDisabled();
              return;
            }
          } catch (err) {
            alert('Error fetching question data.');
            console.error('[SPMQuestions] Error in View:', err);
            clearForm();
            currentQuestion = null;
            rows = [];
            rowIndex = 0;
            updateActionState();
            updateNavDisabled();
          } finally {
            setButtonDisabled(viewBtn, false);
          }
          return;
        }

        if (action.text === 'add') {
          console.log('[SPMQuestions] Add clicked');
          mode = 'add';
          currentQuestion = null;
          clearForm();
          updateActionState();
          return;
        }

        if (action.text === 'edit') {
          console.log('[SPMQuestions] Edit clicked');
          if (!currentQuestion) {
            alert('Load a question first (click View), then Edit.');
            return;
          }
          mode = 'edit';
          updateActionState();
          return;
        }

        if (action.text === 'delete') {
          console.log('[SPMQuestions] Delete clicked');
          if (!currentQuestion) {
            alert('No question loaded to delete.');
            return;
          }
          
          const questionId = (fields.questionId?.value || '').trim();
          if (!questionId) {
            alert('No Question ID specified.');
            return;
          }

          const confirmed = confirm(`Are you sure you want to delete Question ID: ${questionId}?`);
          if (!confirmed) return;

          // TODO: Implement Delete API call
          alert('Delete functionality: Connect to API endpoint');
          return;
        }

        if (action.text === 'save') {
          console.log('[SPMQuestions] Save clicked');
          
          const questionId = (fields.questionId?.value || '').trim();
          if (!questionId) {
            alert('Question ID is required.');
            return;
          }

          // TODO: Build payload and call Save API
          alert('Save functionality: Connect to API endpoint to save question');
          return;
        }

        if (action.text === 'cancel') {
          console.log('[SPMQuestions] Cancel clicked');
          clearForm();
          currentQuestion = null;
          rows = [];
          rowIndex = 0;
          mode = 'view';
          updateActionState();
          updateNavDisabled();
          return;
        }
      }

      // Handle toolbar buttons
      const toolbar = isToolbarButton(e.target);
      if (toolbar) {
        if (toolbar.btn.disabled) return;
        e.preventDefault();

        if (toolbar.text === 'new') {
          console.log('[SPMQuestions] New answer clicked');
          const answer = (fields.answer?.value || '').trim();
          const weight = (fields.weight?.value || '').trim();
          
          if (!answer || !weight) {
            alert('Please enter both Answer and Weight.');
            return;
          }

          answersList.push({ answer, weight });
          renderAnswerGrid(answersList);
          
          // Clear answer fields for next entry
          if (fields.answer) fields.answer.value = '';
          if (fields.weight) fields.weight.value = '';
          return;
        }

        if (toolbar.text === 'alter') {
          console.log('[SPMQuestions] Alter answer clicked');
          alert('Alter: Select a row from the grid to edit');
          return;
        }

        if (toolbar.text === 'remove') {
          console.log('[SPMQuestions] Remove answer clicked');
          alert('Remove: Select a row from the grid to remove');
          return;
        }

        if (toolbar.text === 'update') {
          console.log('[SPMQuestions] Update answer clicked');
          alert('Update: Modify selected answer and click Update');
          return;
        }

        if (toolbar.text === 'clear') {
          console.log('[SPMQuestions] Clear clicked');
          if (fields.answer) fields.answer.value = '';
          if (fields.weight) fields.weight.value = '';
          return;
        }
      }
    });

    // Initialize
    updateNavDisabled();
    updateActionState();
    console.log('[SPMQuestions] Initialized');
  })();
})();
