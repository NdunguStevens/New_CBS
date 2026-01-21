(function (global) {
  'use strict';

  const CTX_KEYS = ['LG_ACCOUNT_CONTEXT', 'LG_ACCOUNT_APP_CONTEXT'];

  const getEl = (id) => document.getElementById(id);

  const setToast = (message, type = 'info') => {
    const toast = getEl('formToast');
    if (!toast) return;
    toast.classList.remove('d-none', 'alert-success', 'alert-danger', 'alert-warning', 'alert-info');
    toast.classList.add(`alert-${type}`);
    toast.textContent = message;
  };

  const hideToast = () => {
    const toast = getEl('formToast');
    if (!toast) return;
    toast.classList.add('d-none');
    toast.textContent = '';
  };

  const safeJsonParse = (s) => {
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  };

  const readParentValue = (id) => {
    try {
      const pd = global.parent?.document;
      const el = pd?.getElementById?.(id);
      return el && el.value != null ? String(el.value).trim() : '';
    } catch {
      return '';
    }
  };

  const getMasterBranchAndAccount = () => {
    // Prefer parent DOM (LG Account Application master screen)
    const branch = readParentValue('BranchID') || readParentValue('OurBranchID');
    const account = readParentValue('AccountID');
    if (branch && account) return { branch, account };

    // Fallback to session context published by the master screen
    for (const k of CTX_KEYS) {
      const ctx = safeJsonParse(sessionStorage.getItem(k) || '');
      const b = String(ctx?.OurBranchID || ctx?.BranchID || '').trim();
      const a = String(ctx?.AccountID || '').trim();
      if (b && a) return { branch: b, account: a };
    }

    return null;
  };

  const buildSearchId = (branchId, accountId) => `[${branchId}:${accountId}]`;

  const setIfExists = (id, value) => {
    const el = getEl(id);
    if (!el) return;
    if ('value' in el) el.value = value == null ? '' : String(value);
    else el.textContent = value == null ? '' : String(value);
  };

  const getAssetsJsBaseUrl = () => {
    try {
      return new URL('../../../assets/js/', document.baseURI).toString();
    } catch {
      return '/assets/js/';
    }
  };

  const ensureDependenciesLoaded = async () => {
    const { ServiceLoader } = global;
    if (!ServiceLoader) throw new Error('ServiceLoader not found');

    const baseAssetsJs = getAssetsJsBaseUrl();
    await ServiceLoader.loadScript(new URL('services/shared/coreApi.js', baseAssetsJs).toString());
    await ServiceLoader.loadScript(new URL('services/letterOfGuarantee/letterOfGuaranteeService.js', baseAssetsJs).toString());

    await ServiceLoader.waitForService('CoreApi', 8000);
    await ServiceLoader.waitForService('LetterOfGuaranteeService', 8000);
  };

  const loadNotesOnFormLoad = async () => {
    const master = getMasterBranchAndAccount();
    if (!master) {
      setToast('No BranchID/AccountID context found. View an LG Account Application first.', 'warning');
      return;
    }

    const svc = global.LetterOfGuaranteeService;
    if (!svc?.getNotes) {
      setToast('LG service not available', 'danger');
      return;
    }

    const requestData = {
      ourbranchID: master.branch,
      ModuleID: '1305',
      SearchID: buildSearchId(master.branch, master.account)
    };

    const result = await svc.getNotes(requestData);
    if (!result?.success) {
      setToast(result?.message || 'Failed to load notes', 'danger');
      return;
    }

    // CoreApi.normalizeResponse() returns `data = Details` (array) when the payload only has `Details`.
    // Some other endpoints return `data` as the full payload object.
    const payload = result.data;
    const row = Array.isArray(payload)
      ? payload[0]
      : (Array.isArray(payload?.Details) ? payload.Details[0] : null);

    console.log('[LGNotes] getNotes result', { requestData, result, row });
    if (!row) {
      setIfExists('Notes', '');
      setToast('No notes found.', 'info');
      return;
    }

    setIfExists('Notes', row.Notes);
    hideToast();

    console.log('[LGNotes] Loaded', { requestData, row });
  };

  const init = async () => {
    try {
      await ensureDependenciesLoaded();
      await loadNotesOnFormLoad();
    } catch (error) {
      console.error('[LGNotes] Init failed:', error);
      setToast('Failed to initialize notes screen', 'danger');
    }

    // UI actions (kept in this controller for consistency)
    document.addEventListener(
      'click',
      (event) => {
        const closeBtn = event.target.closest('[data-lg-notes-action="close"]');
        if (closeBtn) {
          event.preventDefault();
          hideToast();
          try {
            const modalEl = global.parent?.document?.getElementById('lgNotesModal');
            const parentBootstrap = global.parent?.bootstrap;
            if (modalEl && parentBootstrap?.Modal) {
              parentBootstrap.Modal.getOrCreateInstance(modalEl).hide();
              return;
            }
          } catch {
            // ignore
          }
          global.close?.();
          return;
        }

        const saveBtn = event.target.closest('[data-lg-notes-action="save"]');
        if (saveBtn) {
          event.preventDefault();
          setToast('Save not implemented yet (UI only).', 'info');
        }
      },
      true
    );
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // If parent screen later updates context, reload.
  global.addEventListener('LG:AccountContextChanged', () => {
    loadNotesOnFormLoad();
  });
})(window);
