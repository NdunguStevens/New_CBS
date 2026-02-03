/* Exit Process (remodeled to match legacy button layout)
   Note: This file is UI behavior only; data is stubbed in-memory. */

const EXIT_PROCESS_BRANCH_ID = '0603';
const DEBUG_EXIT_PROCESS = false;

const exitProcessData = [
	{
		centerId: 'C001',
		centerName: 'Center 04',
		groupId: 'G001',
		groupName: 'Group 01',
		clientId: 'CLI001',
		clientName: 'Client 01',
		exitReason: 'graduation',
		exitDate: '2025-01-15',
		totalRecoverable: 50000,
		totalPayable: 45000,
		forfeitSavings: 5000,
		forfeitCollateral: 2000,
		chargeOffLoss: 1000,
		chargeOffInsurance: 500,
		netPayable: 40000,
		netReceivable: 5000,
		accounts: [],
		forfeits: [],
		totalForfeitAmount: 0,
		portfolio: {
			primaryCollateral: 0,
			creditInterest: 0,
			tax: 0,
			secondaryCollateral: 0,
			additionalCollateral: 0,
			loanBalance: 0,
			debitInterest: 0,
			others: 0,
			netBalance: 0,
		},
	},
];

let currentData = null;
let editMode = false;

let _exitProcessServicePromise = null;
let _clientServicePromise = null;
let _searchServicePromise = null;

function $(id) {
	return document.getElementById(id);
}

function safeNumber(value) {
	const n = Number(value);
	return Number.isFinite(n) ? n : 0;
}

function showStatus(message, type = 'info') {
	const el = $('statusMsg');
	if (!el) return;

	const textEl = el.querySelector('.status-text');
	if (textEl) textEl.textContent = message;

	el.classList.remove('hidden', 'success', 'error', 'warning', 'info');
	el.classList.add(type);

	window.clearTimeout(showStatus._t);
	showStatus._t = window.setTimeout(() => {
		el.classList.add('hidden');
	}, 4000);
}

function getResultDetailsLength(result) {
	const root = result?.data ?? result;
	return Array.isArray(root?.Details) ? root.Details.length : -1;
}

async function callExitTrx(service, requestData) {
	return typeof service.getExitTrx === 'function'
		? await service.getExitTrx(requestData)
		: await service.getClientExitDetails(requestData);
}

function getOperatorId() {
	return (
		sessionStorage.getItem('operatorId') ||
		sessionStorage.getItem('operatorID') ||
		sessionStorage.getItem('operator') ||
		'web_portal'
	);
}

function getOurBranchId() {
	return (
		window.Environment?.OurBranchID ||
		window.Environment?.defaultOurBranchId ||
		sessionStorage.getItem('OurBranchID') ||
		sessionStorage.getItem('branchId') ||
		EXIT_PROCESS_BRANCH_ID
	);
}

async function ensureExitProcessServiceLoaded() {
	if (_exitProcessServicePromise) return _exitProcessServicePromise;

	_exitProcessServicePromise = (async () => {
		if (!window.ServiceLoader) {
			throw new Error('ServiceLoader not available (serviceLoader.js not loaded)');
		}
		await window.ServiceLoader.loadCore();
		await window.ServiceLoader.loadExitProcessService();
		if (!window.ExitProcessService) {
			throw new Error('ExitProcessService failed to load');
		}
		return window.ExitProcessService;
	})();

	return _exitProcessServicePromise;
}

async function ensureClientServiceLoaded() {
	if (_clientServicePromise) return _clientServicePromise;

	_clientServicePromise = (async () => {
		if (!window.ServiceLoader) {
			throw new Error('ServiceLoader not available (serviceLoader.js not loaded)');
		}
		await window.ServiceLoader.loadCore();
		await window.ServiceLoader.loadClientService();
		if (!window.ClientService) {
			throw new Error('ClientService failed to load');
		}
		return window.ClientService;
	})();

	return _clientServicePromise;
}

async function ensureSearchServiceLoaded() {
	if (_searchServicePromise) return _searchServicePromise;

	_searchServicePromise = (async () => {
		// Some shells load ServiceLoader slightly after DOMContentLoaded.
		const start = Date.now();
		while (!window.ServiceLoader) {
			if (Date.now() - start > 5000) {
				throw new Error('ServiceLoader not available (timeout waiting for serviceLoader.js)');
			}
			await new Promise((r) => setTimeout(r, 50));
		}
		await window.ServiceLoader.loadCore();
		await window.ServiceLoader.loadSearchService();
		if (!window.SearchService) {
			throw new Error('SearchService failed to load');
		}
		return window.SearchService;
	})();

	return _searchServicePromise;
}

function extractExitTypeRows(searchResult) {
	const root = searchResult?.data ?? searchResult;
	const rows = root?.Details;
	return Array.isArray(rows) ? rows : [];
}

async function loadExitTypesIntoExitReasonDropdown() {
	const select = $('exitReason');
	if (!select) return;
	if (select.dataset.exitTypesLoaded === '1') return;

	const previousValue = String(select.value ?? '').trim();

	// Preserve the first option (placeholder) if present.
	const placeholder = select.querySelector('option[value=""]');
	select.innerHTML = '';
	if (placeholder) {
		select.appendChild(placeholder);
	} else {
		const opt = document.createElement('option');
		opt.value = '';
		opt.textContent = 'Select Exit Type ID';
		select.appendChild(opt);
	}

	// Temporary loading state
	select.disabled = true;
	const loadingOpt = document.createElement('option');
	loadingOpt.value = '';
	loadingOpt.textContent = 'Loading Exit Types...';
	select.appendChild(loadingOpt);

	try {
		const searchService = await ensureSearchServiceLoaded();

		const buildPayload = (ourBranchId) => ({
			TableID: 'ExitTypeID',
			WhereStmt: '1=1',
			AdvFilterString: '',
			PrevOrNext: '1',
			RefID: '',
			OperatorID: getOperatorId(),
			ModuleID: 1000,
			OurBranchID: ourBranchId,
		});

		// Prefer current branch, but some environments keep master lists under 0101.
		const branchesToTry = [getOurBranchId(), EXIT_PROCESS_BRANCH_ID, '0101']
			.map((b) => String(b || '').trim())
			.filter(Boolean);

		let rows = [];
		let lastResponse = null;
		for (const b of branchesToTry) {
			const res = await searchService.searchClients(buildPayload(b));
			lastResponse = res;
			if (!res?.success) continue;
			rows = extractExitTypeRows(res);
			if (rows.length) break;
		}

		// Normalize + sort
		const normalized = rows
			.map((r) => {
				const id = (r.ExitTypeID || r.ID || r.Id || '').toString().trim();
				const desc = (r.Description || r.Name || r.ExitTypeName || '').toString().trim();
				return { id, desc };
			})
			.filter((x) => x.id);

		normalized.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true, sensitivity: 'base' }));

		if (normalized.length === 0) {
			// Don't block the page; leave placeholder and show a helpful message.
			console.warn('[Exit Process] No Exit Types returned for dropdown. Last response:', lastResponse);
			showStatus('No Exit Types found to populate Exit Reason. Check p_GetSearchResult (TableID ExitTypeID).', 'warning');
			return;
		}

		for (const x of normalized) {
			const opt = document.createElement('option');
			opt.value = x.id;
			opt.textContent = x.desc ? `${x.id} - ${x.desc}` : x.id;
			select.appendChild(opt);
		}

		if (previousValue && Array.from(select.options).some((o) => o.value === previousValue)) {
			select.value = previousValue;
		}

		select.dataset.exitTypesLoaded = '1';
	} catch (e) {
		console.warn('[Exit Process] Failed to load Exit Types for dropdown:', e);
		showStatus(`Failed to load Exit Types: ${e?.message || e}`, 'warning');
	} finally {
		// Remove loading option if still present
		Array.from(select.options)
			.filter((o) => o.textContent === 'Loading Exit Types...')
			.forEach((o) => o.remove());
		select.disabled = false;
	}
}

function normalizeRowKeyMap(obj) {
	const out = {};
	if (!obj || typeof obj !== 'object') return out;
	Object.keys(obj).forEach((k) => {
		out[String(k).toLowerCase()] = obj[k];
	});
	return out;
}

function pickValue(row, keys) {
	const map = normalizeRowKeyMap(row);
	for (const key of keys) {
		const v = map[String(key).toLowerCase()];
		if (v !== undefined && v !== null) return v;
	}
	return undefined;
}

function coerceString(v) {
	if (v === undefined || v === null) return '';
	return String(v);
}

function coerceNumberOrBlank(v) {
	if (v === undefined || v === null || v === '') return '';
	const n = Number(v);
	return Number.isFinite(n) ? String(n) : '';
}

function composeClientNameFromRows({ nameRow, personRow } = {}) {
	const direct = coerceString(pickValue(nameRow, ['ClientName', 'CustomerName', 'Name']));
	if (direct) return direct;

	const first = coerceString(pickValue(personRow, ['FirstName']));
	const middle = coerceString(pickValue(personRow, ['MiddleName']));
	const last = coerceString(pickValue(personRow, ['LastName']));
	const title = coerceString(pickValue(personRow, ['TitleID', 'Title']));
	const parts = [title, first, middle, last].map((s) => String(s || '').trim()).filter(Boolean);
	return parts.join(' ');
}

function findFirstRowWithKeys(root, candidateKeys = []) {
	const keysLower = candidateKeys.map((k) => String(k).toLowerCase());
	const datasets = collectDetailDatasets(root);
	for (const arr of datasets) {
		for (const row of arr) {
			if (!row || typeof row !== 'object') continue;
			const m = normalizeRowKeyMap(row);
			if (keysLower.some((k) => m[k] !== undefined && m[k] !== null && String(m[k]).trim() !== '')) {
				return row;
			}
		}
	}
	return null;
}

function collectDetailDatasets(root) {
	const datasets = [];
	const seen = new Set();
	const push = (arr) => {
		if (!Array.isArray(arr)) return;
		if (seen.has(arr)) return;
		seen.add(arr);
		datasets.push(arr);
	};

	const collectFromObject = (obj) => {
		if (!obj || typeof obj !== 'object') return;
		for (const k of Object.keys(obj)) {
			if (/^Details(\d+)?$/i.test(k)) push(obj[k]);
		}
	};

	push(Array.isArray(root) ? root : null);
	collectFromObject(root);

	// Common wrapper forms
	if (root && typeof root === 'object' && Array.isArray(root.Details) && root.Details.length === 1) {
		collectFromObject(root.Details[0]);
		if (Array.isArray(root.Details[0]?.Details)) push(root.Details[0].Details);
	}

	if (Array.isArray(root)) {
		root.forEach((item) => {
			collectFromObject(item);
			if (item && typeof item === 'object' && Array.isArray(item.Details) && item.Details.length === 1) {
				collectFromObject(item.Details[0]);
				if (Array.isArray(item.Details[0]?.Details)) push(item.Details[0].Details);
			}
		});
	}

	return datasets;
}

function looksLikeHeaderRow(row) {
	if (!row || typeof row !== 'object') return false;
	const m = normalizeRowKeyMap(row);
	return (
		m.clientid !== undefined ||
		m.centerid !== undefined ||
		m.groupid !== undefined ||
		m.exitdate !== undefined ||
		m.netpayable !== undefined ||
		m.forfeitsavingsamount !== undefined ||
		m.forfeitsavings !== undefined
	);
}

function tryApplyApiToFormPayload(payload) {
	if (!payload) return false;

	const root = payload.data ?? payload;
	const datasets = collectDetailDatasets(root);

	if (DEBUG_EXIT_PROCESS) {
		try {
			console.log('[Exit Process] datasets:', datasets.map((d) => ({ len: d.length, keys: d[0] && typeof d[0] === 'object' ? Object.keys(d[0]).slice(0, 20) : [] })));
		} catch {
			// ignore
		}
	}

	let headerRow = null;
	for (const d of datasets) {
		const row = d.find(looksLikeHeaderRow);
		if (row) {
			headerRow = row;
			break;
		}
	}

	// Some procedures (e.g., dbo.p_GetClient) return the client name and group info in
	// separate datasets (Details01/Details02/Details10). Use fallback rows to fill gaps.
	const fallbackNameRow = findFirstRowWithKeys(root, ['ClientName', 'CustomerName', 'Name']);
	const fallbackPersonRow = findFirstRowWithKeys(root, ['FirstName', 'MiddleName', 'LastName', 'TitleID']);
	const fallbackGroupRow = findFirstRowWithKeys(root, ['GroupID', 'GroupName', 'SubGroupID']);

	let didBindAny = false;
	if (headerRow) {
		didBindAny = true;
		$('centerId').value = coerceString(pickValue(headerRow, ['CenterID', 'CenterId', 'centerId']) ?? $('centerId').value);
		$('centerName').value = coerceString(pickValue(headerRow, ['CenterName', 'CenterDescription', 'centerName']) ?? $('centerName').value);
		$('groupId').value = coerceString(pickValue(headerRow, ['GroupID', 'GroupId', 'groupId']) ?? $('groupId').value);
		$('groupName').value = coerceString(pickValue(headerRow, ['GroupName', 'GroupDescription', 'groupName']) ?? $('groupName').value);
		$('clientId').value = coerceString(pickValue(headerRow, ['ClientID', 'ClientId', 'clientId']) ?? $('clientId').value);
		$('clientName').value = coerceString(pickValue(headerRow, ['ClientName', 'CustomerName', 'Name', 'clientName']) ?? $('clientName').value);

		// Exit-type/reason might come back as an ID or description.
		const exitType = pickValue(headerRow, ['ExitTypeID', 'ExitTypeId', 'ExitReason', 'ExitReasonID']);
		if (exitType !== undefined) $('exitReason').value = coerceString(exitType);
		const exitDate = pickValue(headerRow, ['ExitDate', 'ExitDateValue', 'DateOfExit']);
		if (exitDate !== undefined) $('exitDate').value = coerceString(exitDate).slice(0, 10);

		$('totalRecoverable').value = coerceNumberOrBlank(pickValue(headerRow, ['TotalRecoverable']));
		$('totalPayable').value = coerceNumberOrBlank(pickValue(headerRow, ['TotalPayable']));
		$('forfeitSavings').value = coerceNumberOrBlank(pickValue(headerRow, ['ForfeitSavingsAmount', 'ForfeitSavings']));
		$('forfeitCollateral').value = coerceNumberOrBlank(
			pickValue(headerRow, ['ForfeitCollateralsAmount', 'ForfeitCollateralAmount', 'ForfeitCollateral', 'ForfeitCollaterals'])
		);
		$('chargeOffLoss').value = coerceNumberOrBlank(pickValue(headerRow, ['ChargeOffLossAmount', 'ChargeOffLoss', 'ChargeOffLoan']));
		$('chargeOffInsurance').value = coerceNumberOrBlank(
			pickValue(headerRow, ['ChargeOffInsuranceAmount', 'ChargeOffInsurance'])
		);
		$('netPayable').value = coerceNumberOrBlank(pickValue(headerRow, ['NetPayable']));
		$('netReceivable').value = coerceNumberOrBlank(pickValue(headerRow, ['NetReceivable']));

		$('primaryCollateral').value = coerceNumberOrBlank(pickValue(headerRow, ['PrimaryCollateral', 'PrimaryCollateralAmount']));
		$('secondaryCollateral').value = coerceNumberOrBlank(pickValue(headerRow, ['SecondaryCollateral', 'SecondaryCollateralAmount']));
		$('additionalCollateral').value = coerceNumberOrBlank(pickValue(headerRow, ['AdditionalCollateral', 'AdditionalCollateralAmount']));
		$('creditInterest').value = coerceNumberOrBlank(pickValue(headerRow, ['CreditInterest', 'CreditInterestAmount']));
		$('tax').value = coerceNumberOrBlank(pickValue(headerRow, ['TaxOnCreditInterest', 'Tax', 'TaxAmount']));
		$('debitInterest').value = coerceNumberOrBlank(pickValue(headerRow, ['DebitInterest', 'DebitInterestAmount']));
		$('loanBalance').value = coerceNumberOrBlank(pickValue(headerRow, ['LoanBalance', 'DebitLoanBalance']));
	}

	// Fill missing identity fields from fallback datasets.
	if (!$('clientName').value.trim()) {
		const name = composeClientNameFromRows({ nameRow: fallbackNameRow, personRow: fallbackPersonRow });
		if (name) {
			$('clientName').value = name;
			didBindAny = true;
		}
	}
	if (fallbackGroupRow) {
		// Microfinance hierarchy typically: Center (GroupID/GroupName) -> Group/SubGroup (SubGroupID/SubGroupName).
		// dbo.p_GetClient commonly returns membership under Details10 with these fields.
		if (!$('centerId').value.trim()) {
			const centerId = coerceString(pickValue(fallbackGroupRow, ['GroupID', 'GroupId', 'CenterID', 'CenterId']));
			if (centerId) {
				$('centerId').value = centerId;
				didBindAny = true;
			}
		}
		if (!$('centerName').value.trim()) {
			const centerName = coerceString(pickValue(fallbackGroupRow, ['GroupName', 'GroupDescription', 'CenterName', 'CenterDescription']));
			if (centerName) {
				$('centerName').value = centerName;
				didBindAny = true;
			}
		}
		if (!$('groupId').value.trim()) {
			const groupId = coerceString(pickValue(fallbackGroupRow, ['SubGroupID', 'SubGroupId']));
			if (groupId) {
				$('groupId').value = groupId;
				didBindAny = true;
			}
		}
		if (!$('groupName').value.trim()) {
			const groupName = coerceString(pickValue(fallbackGroupRow, ['SubGroupName', 'SubGroupDescription']));
			if (groupName) {
				$('groupName').value = groupName;
				didBindAny = true;
			}
		}
	}

	// Best-effort: find datasets that look like accounts/forfeits.
	{
		const arrays = datasets;

		const looksLikeAccountsRow = (r) => {
			if (!r || typeof r !== 'object') return false;
			const m = normalizeRowKeyMap(r);
			return m.accountid !== undefined || m.accountname !== undefined || m.trxdescription !== undefined;
		};
		const looksLikeForfeitRow = (r) => {
			if (!r || typeof r !== 'object') return false;
			const m = normalizeRowKeyMap(r);
			return m.accounttype !== undefined || m.transactiontype !== undefined || m.amount !== undefined;
		};

		const accountsRows = arrays.find((arr) => arr.some(looksLikeAccountsRow));
		if (accountsRows) {
			didBindAny = true;
			const mapped = accountsRows.map((r) => {
				const m = normalizeRowKeyMap(r);
				return {
					accountId: m.accountid ?? m.acid ?? '',
					accountName: m.accountname ?? m.description ?? '',
					amount: m.amount ?? '',
					trxDescription: m.trxdescription ?? m.trxdesc ?? m.trxtype ?? '',
				};
			});
			renderAccounts(mapped);
		}

		const forfeitRows = arrays.find((arr) => arr.some(looksLikeForfeitRow));
		if (forfeitRows) {
			didBindAny = true;
			const mapped = forfeitRows.map((r) => {
				const m = normalizeRowKeyMap(r);
				return {
					accountType: m.accounttype ?? '',
					accountId: m.accountid ?? '',
					description: m.description ?? m.accountname ?? '',
					transactionType: m.transactiontype ?? '',
					amount: m.amount ?? '',
				};
			});
			renderForfeits(mapped);
		}
	}

	return didBindAny;
}

function hideStatus() {
	const el = $('statusMsg');
	if (!el) return;
	el.classList.add('hidden');
}

function setEditMode(enabled) {
	editMode = Boolean(enabled);

	const editableIds = [
		'exitReason',
		'exitDate',
		'totalRecoverable',
		'totalPayable',
		'forfeitSavings',
		'forfeitCollateral',
		'chargeOffLoss',
		'chargeOffInsurance',
		'netPayable',
		'netReceivable',
		'primaryCollateral',
		'creditInterest',
		'tax',
		'secondaryCollateral',
		'additionalCollateral',
		'loanBalance',
		'debitInterest',
		'others',
		'netBalance',
	];

	editableIds.forEach((id) => {
		const el = $(id);
		if (el) el.disabled = !editMode;
	});

	const btnSave = $('btnSave');
	if (btnSave) btnSave.disabled = !editMode;
}

function clearForm({ keepClientId = false } = {}) {
	const keepId = keepClientId ? $('clientId')?.value ?? '' : '';

	[
		'centerId',
		'centerName',
		'groupId',
		'groupName',
		'clientId',
		'clientName',
		'exitReason',
		'exitDate',
		'totalRecoverable',
		'totalPayable',
		'forfeitSavings',
		'forfeitCollateral',
		'chargeOffLoss',
		'chargeOffInsurance',
		'netPayable',
		'netReceivable',
		'totalForfeitAmount',
		'primaryCollateral',
		'creditInterest',
		'tax',
		'secondaryCollateral',
		'additionalCollateral',
		'loanBalance',
		'debitInterest',
		'others',
		'netBalance',
	].forEach((id) => {
		const el = $(id);
		if (el) el.value = '';
	});

	if (keepClientId && $('clientId')) $('clientId').value = keepId;

	renderAccounts([]);
	renderForfeits([]);
}

function loadForm(data) {
	$('centerId').value = data.centerId ?? '';
	$('centerName').value = data.centerName ?? '';
	$('groupId').value = data.groupId ?? '';
	$('groupName').value = data.groupName ?? '';
	$('clientId').value = data.clientId ?? '';
	$('clientName').value = data.clientName ?? '';
	$('exitReason').value = data.exitReason ?? '';
	$('exitDate').value = data.exitDate ?? '';
	$('totalRecoverable').value = data.totalRecoverable ?? '';
	$('totalPayable').value = data.totalPayable ?? '';
	$('forfeitSavings').value = data.forfeitSavings ?? '';
	$('forfeitCollateral').value = data.forfeitCollateral ?? '';
	$('chargeOffLoss').value = data.chargeOffLoss ?? '';
	$('chargeOffInsurance').value = data.chargeOffInsurance ?? '';
	$('netPayable').value = data.netPayable ?? '';
	$('netReceivable').value = data.netReceivable ?? '';
	$('totalForfeitAmount').value = data.totalForfeitAmount ?? '';

	const p = data.portfolio ?? {};
	$('primaryCollateral').value = p.primaryCollateral ?? '';
	$('creditInterest').value = p.creditInterest ?? '';
	$('tax').value = p.tax ?? '';
	$('secondaryCollateral').value = p.secondaryCollateral ?? '';
	$('additionalCollateral').value = p.additionalCollateral ?? '';
	$('loanBalance').value = p.loanBalance ?? '';
	$('debitInterest').value = p.debitInterest ?? '';
	$('others').value = p.others ?? '';
	$('netBalance').value = p.netBalance ?? '';

	renderAccounts(data.accounts ?? []);
	renderForfeits(data.forfeits ?? []);
}

function getFormData() {
	return {
		centerId: $('centerId').value.trim(),
		centerName: $('centerName').value.trim(),
		groupId: $('groupId').value.trim(),
		groupName: $('groupName').value.trim(),
		clientId: $('clientId').value.trim(),
		clientName: $('clientName').value.trim(),
		exitReason: $('exitReason').value,
		exitDate: $('exitDate').value,
		totalRecoverable: safeNumber($('totalRecoverable').value),
		totalPayable: safeNumber($('totalPayable').value),
		forfeitSavings: safeNumber($('forfeitSavings').value),
		forfeitCollateral: safeNumber($('forfeitCollateral').value),
		chargeOffLoss: safeNumber($('chargeOffLoss').value),
		chargeOffInsurance: safeNumber($('chargeOffInsurance').value),
		netPayable: safeNumber($('netPayable').value),
		netReceivable: safeNumber($('netReceivable').value),
		accounts: currentData?.accounts ?? [],
		forfeits: currentData?.forfeits ?? [],
		totalForfeitAmount: safeNumber($('totalForfeitAmount')?.value),
		portfolio: {
			primaryCollateral: safeNumber($('primaryCollateral').value),
			creditInterest: safeNumber($('creditInterest').value),
			tax: safeNumber($('tax').value),
			secondaryCollateral: safeNumber($('secondaryCollateral').value),
			additionalCollateral: safeNumber($('additionalCollateral').value),
			loanBalance: safeNumber($('loanBalance').value),
			debitInterest: safeNumber($('debitInterest').value),
			others: safeNumber($('others').value),
			netBalance: safeNumber($('netBalance').value),
		},
	};
}

function renderAccounts(rows) {
	const body = $('accountsBody');
	if (!body) return;

	const items = Array.isArray(rows) ? rows : [];
	body.innerHTML = '';

	if (items.length === 0) {
		const tr = document.createElement('tr');
		const td = document.createElement('td');
		td.colSpan = 4;
		td.className = 'empty-row';
		td.textContent = 'No records to display.';
		tr.appendChild(td);
		body.appendChild(tr);
		return;
	}

	items.forEach((r) => {
		const tr = document.createElement('tr');
		['accountId', 'accountName', 'amount', 'trxDescription'].forEach((k) => {
			const td = document.createElement('td');
			td.textContent = r?.[k] ?? '';
			tr.appendChild(td);
		});
		body.appendChild(tr);
	});
}

function renderForfeits(rows) {
	const body = $('forfeitBody');
	if (!body) return;

	const items = Array.isArray(rows) ? rows : [];
	body.innerHTML = '';

	if (items.length === 0) {
		const tr = document.createElement('tr');
		const td = document.createElement('td');
		td.colSpan = 5;
		td.className = 'empty-row';
		td.textContent = 'No records to display.';
		tr.appendChild(td);
		body.appendChild(tr);
		$('totalForfeitAmount').value = '';
		return;
	}

	let total = 0;
	items.forEach((r) => {
		const tr = document.createElement('tr');
		['accountType', 'accountId', 'description', 'transactionType', 'amount'].forEach((k) => {
			const td = document.createElement('td');
			td.textContent = r?.[k] ?? '';
			tr.appendChild(td);
		});
		body.appendChild(tr);
		total += safeNumber(r?.amount);
	});

	$('totalForfeitAmount').value = String(total);
}

// ---------------------------------------------------------------------------
// Center lookup (SearchService TableID = GroupID)
// ---------------------------------------------------------------------------

let _centerLookupModalInstance = null;

function getCenterLookupModalInstance() {
	const modalEl = document.getElementById('centerLookupModal');
	if (!modalEl) return null;
	if (!_centerLookupModalInstance) {
		_centerLookupModalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
	}
	return _centerLookupModalInstance;
}

function sanitizeLookupInput(value, maxLen = 80) {
	return String(value ?? '')
		.trim()
		.replace(/\s+/g, ' ')
		.replace(/[;\r\n]/g, '')
		.slice(0, maxLen);
}

function escapeSqlLiteral(value) {
	return String(value ?? '').replace(/'/g, "''");
}

function buildCenterLookupWhereStmt({ centerId, centerName }) {
	const buildClause = (col, mode, rawValue) => {
		const value = sanitizeLookupInput(rawValue, col === 'GroupName' ? 120 : 80);
		if (!value) return '';
		const escaped = escapeSqlLiteral(value);
		if (String(mode || 'Like') === 'Exact') return `${col} = '${escaped}'`;
		return `${col} LIKE '%${escaped}%'`;
	};

	const clauses = [];
	const idClause = buildClause('GroupID', centerId?.mode, centerId?.value);
	const nameClause = buildClause('GroupName', centerName?.mode, centerName?.value);
	[idClause, nameClause].forEach((c) => c && clauses.push(c));

	return clauses.join(' AND ');
}

function extractCenterLookupRows(searchResult) {
	const root = searchResult?.data ?? searchResult;
	const rows = root?.Details;
	return Array.isArray(rows) ? rows : [];
}

function normalizeCenterLookupRow(row) {
	const centerId = coerceString(pickValue(row, ['GroupID', 'GroupId', 'CenterID', 'CenterId', 'ID']));
	const centerName = coerceString(
		pickValue(row, ['GroupName', 'GroupDescription', 'CenterName', 'CenterDescription', 'Name'])
	);
	return { centerId, centerName };
}

function closeCenterLookupModal() {
	getCenterLookupModalInstance()?.hide();
}

function resetCenterLookupPanel() {
	const idEl = document.getElementById('centerSearchId');
	const nameEl = document.getElementById('centerSearchName');
	const modeIdEl = document.getElementById('centerSearchModeId');
	const modeNameEl = document.getElementById('centerSearchModeName');
	const resultsEl = document.getElementById('centerSearchResults');
	const emptyEl = document.getElementById('centerSearchEmpty');
	const loadingEl = document.getElementById('centerSearchLoading');

	if (idEl) idEl.value = '';
	if (nameEl) nameEl.value = '';
	if (modeIdEl) modeIdEl.value = 'Like';
	if (modeNameEl) modeNameEl.value = 'Like';
	if (resultsEl) resultsEl.innerHTML = '';
	if (emptyEl) {
		emptyEl.textContent = 'Enter a filter and click Search to query centers.';
		emptyEl.classList.remove('d-none');
	}
	if (loadingEl) loadingEl.classList.add('d-none');
}

function renderCenterLookupResults(rows) {
	const resultsEl = document.getElementById('centerSearchResults');
	const emptyEl = document.getElementById('centerSearchEmpty');
	if (!resultsEl || !emptyEl) return;

	resultsEl.innerHTML = '';

	if (!rows.length) {
		emptyEl.textContent = 'No records to display.';
		emptyEl.classList.remove('d-none');
		return;
	}

	emptyEl.classList.add('d-none');

	rows.forEach((r) => {
		const tr = document.createElement('tr');
		tr.tabIndex = 0;

		const tdId = document.createElement('td');
		tdId.textContent = r.centerId;
		const tdName = document.createElement('td');
		tdName.textContent = r.centerName;
		const tdAction = document.createElement('td');
		tdAction.className = 'text-end';

		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'btn btn-sm';
		btn.setAttribute(
			'style',
			'background: var(--primary); border: 1px solid var(--primary); color: white; font-size: 11px; height: 22px; padding: 0 8px;'
		);
		btn.textContent = 'Select';
		tdAction.appendChild(btn);

		tr.appendChild(tdId);
		tr.appendChild(tdName);
		tr.appendChild(tdAction);

		const select = () => {
			if (r.centerId) $('centerId').value = r.centerId;
			$('centerName').value = r.centerName || '';
			closeCenterLookupModal();
		};

		btn.addEventListener('click', (e) => {
			e.preventDefault();
			select();
		});
		tr.addEventListener('dblclick', select);
		tr.addEventListener('keydown', (e) => {
			if (e.key === 'Enter') select();
		});
		resultsEl.appendChild(tr);
	});
}

async function performCenterLookupSearch(event, forceLoadAll = false) {
	if (event) event.preventDefault();

	const idValue = (document.getElementById('centerSearchId')?.value || '').trim();
	const nameValue = (document.getElementById('centerSearchName')?.value || '').trim();
	const idMode = document.getElementById('centerSearchModeId')?.value || 'Like';
	const nameMode = document.getElementById('centerSearchModeName')?.value || 'Like';
	const resultsEl = document.getElementById('centerSearchResults');
	const emptyEl = document.getElementById('centerSearchEmpty');
	const loadingEl = document.getElementById('centerSearchLoading');

	if (!resultsEl || !emptyEl || !loadingEl) {
		showStatus('Center lookup UI is missing in HTML', 'error');
		return;
	}

	resultsEl.innerHTML = '';
	emptyEl.classList.add('d-none');
	loadingEl.classList.remove('d-none');

	const whereStmt = buildCenterLookupWhereStmt({
		centerId: { mode: idMode, value: idValue },
		centerName: { mode: nameMode, value: nameValue },
	});

	if (!whereStmt && !forceLoadAll) {
		loadingEl.classList.add('d-none');
		emptyEl.textContent = 'Enter a filter and click Search to query centers.';
		emptyEl.classList.remove('d-none');
		return;
	}

	const finalWhereStmt = forceLoadAll && !whereStmt ? '1=1' : whereStmt;

	try {
		const searchService = await ensureSearchServiceLoaded();
		const basePayload = {
			TableID: 'GroupID',
			WhereStmt: finalWhereStmt,
			AdvFilterString: '',
			PrevOrNext: '1',
			RefID: '',
			OperatorID: getOperatorId(),
			ModuleID: 1000,
		};

		const branchesToTry = [getOurBranchId(), EXIT_PROCESS_BRANCH_ID, '0101']
			.map((b) => String(b || '').trim())
			.filter(Boolean);

		let res = null;
		let lastErrorMsg = '';
		let normalized = [];
		for (const b of branchesToTry) {
			res = await searchService.searchClients({ ...basePayload, OurBranchID: b });
			if (!res?.success) {
				lastErrorMsg = res?.message || 'Search failed';
				continue;
			}
			normalized = extractCenterLookupRows(res)
				.map(normalizeCenterLookupRow)
				.filter((r) => r.centerId || r.centerName);
			if (normalized.length) break;
		}

		loadingEl.classList.add('d-none');

		if (!res?.success) {
			const msg = lastErrorMsg || res?.message || 'Search failed';
			showStatus(msg, 'warning');
			emptyEl.textContent = msg;
			emptyEl.classList.remove('d-none');
			return;
		}

		renderCenterLookupResults(normalized);
	} catch (e) {
		loadingEl.classList.add('d-none');
		const msg = e?.message || 'Center lookup failed';
		showStatus(msg, 'error');
		emptyEl.textContent = msg;
		emptyEl.classList.remove('d-none');
	}
}

function openCenterLookupModal() {
	const modal = getCenterLookupModalInstance();
	if (!modal) {
		showStatus('Center lookup modal not found', 'error');
		return;
	}

	const idEl = document.getElementById('centerSearchId');
	const nameEl = document.getElementById('centerSearchName');
	if (idEl) idEl.value = ($('centerId')?.value ?? '').trim();
	if (nameEl) nameEl.value = ($('centerName')?.value ?? '').trim();
	resetCenterLookupPanel();
	// Restore prefill after reset
	if (idEl) idEl.value = ($('centerId')?.value ?? '').trim();
	if (nameEl) nameEl.value = ($('centerName')?.value ?? '').trim();
	modal.show();

	// Display data on open (same behavior as clicking Refresh).
	// Uses first page from p_GetSearchResult; avoids forcing users to click Search.
	window.setTimeout(() => {
		performCenterLookupSearch(null, true);
	}, 50);

	window.setTimeout(() => {
		idEl?.focus();
		idEl?.select();
	}, 200);
}

function handleCenterSearch() {
	openCenterLookupModal();
}

function handleGroupSearch() {
	showStatus('Lookup (Group) is a UI stub', 'info');
}

async function handleClientSearch() {
	const clientId = $('clientId').value.trim();
	if (!clientId) {
		showStatus('Enter Client ID', 'error');
		return;
	}

	// Force Exit Process to use branch 0603 regardless of Environment/session branch.
	const branchId = EXIT_PROCESS_BRANCH_ID;
	showStatus(`Loading exit details (Branch ${branchId})...`, 'info');

	try {
		const service = await ensureExitProcessServiceLoaded();
		const getValue = (id) => ($(`${id}`)?.value ?? '').toString().trim();
		const getAmount = (id) => {
			const raw = getValue(id);
			if (raw === '') return 0;
			const n = Number(raw);
			return Number.isFinite(n) ? n : 0;
		};

		// If Group/Center/Client names are missing, fetch client master info to enrich request.
		// This helps because dbo.p_GetExitTrx commonly returns empty Details when GroupID is blank.
		let resolvedCenterId = getValue('centerId');
		let resolvedSubGroupId = getValue('groupId');
		try {
			const clientService = await ensureClientServiceLoaded();
			const clientResult = await clientService.getClient({
				OurBranchID: branchId,
				ClientID: clientId,
				OperatorID: getOperatorId(),
				Direction: 0,
			});
			if (clientResult?.success) {
				const root = clientResult.data ?? clientResult;
				const groupRow = findFirstRowWithKeys(root, ['GroupID']);
				const nameRow = findFirstRowWithKeys(root, ['ClientName', 'CustomerName', 'Name']);
				const personRow = findFirstRowWithKeys(root, ['FirstName', 'MiddleName', 'LastName', 'TitleID']);

				const centerIdFromApi = coerceString(pickValue(groupRow, ['GroupID', 'GroupId', 'CenterID', 'CenterId']));
				const centerNameFromApi = coerceString(pickValue(groupRow, ['GroupName', 'GroupDescription', 'CenterName', 'CenterDescription']));
				const subGroupIdFromApi = coerceString(pickValue(groupRow, ['SubGroupID', 'SubGroupId']));
				const subGroupNameFromApi = coerceString(pickValue(groupRow, ['SubGroupName', 'SubGroupDescription']));
				const clientNameFromApi = composeClientNameFromRows({ nameRow, personRow });

				if (!resolvedCenterId && centerIdFromApi) {
					$('centerId').value = centerIdFromApi;
					resolvedCenterId = centerIdFromApi;
				}
				if (!$('centerName').value.trim() && centerNameFromApi) $('centerName').value = centerNameFromApi;
				if (!resolvedSubGroupId && subGroupIdFromApi) {
					$('groupId').value = subGroupIdFromApi;
					resolvedSubGroupId = subGroupIdFromApi;
				}
				if (!$('groupName').value.trim() && subGroupNameFromApi) $('groupName').value = subGroupNameFromApi;
				if (!$('clientName').value.trim() && clientNameFromApi) $('clientName').value = clientNameFromApi;
			}
		} catch (e) {
			if (DEBUG_EXIT_PROCESS) console.warn('[Exit Process] ClientService enrichment failed:', e);
		}

		const requestData = {
			OurBranchID: branchId,
			GroupID: resolvedCenterId,
			SubGroupID: resolvedSubGroupId,
			ClientID: clientId,
			RefID: 0,
			ExitTypeID: getValue('exitReason'),
			ForfeitSavingsAmount: getAmount('forfeitSavings'),
			ForfeitCollateralsAmount: getAmount('forfeitCollateral'),
			SecondaryCollateral: getAmount('secondaryCollateral'),
			AdditionalCollateral: getAmount('additionalCollateral'),
			CreditInterest: getAmount('creditInterest'),
			TaxOnCreditInterest: getAmount('tax'),
			DebitInterest: getAmount('debitInterest'),
			NetPayable: getAmount('netPayable'),
			ChargeOffLossAmount: getAmount('chargeOffLoss'),
			ChargeOffInsuranceAmount: getAmount('chargeOffInsurance')
		};

		let result = await callExitTrx(service, requestData);
		// If the API returns success but no rows, retry without ExitTypeID (it often acts as a filter).
		if (result?.success && getResultDetailsLength(result) === 0 && requestData.ExitTypeID) {
			const retryData = { ...requestData, ExitTypeID: '' };
			const retry = await callExitTrx(service, retryData);
			if (retry?.success && getResultDetailsLength(retry) > 0) {
				result = retry;
			}
		}
		if (!result?.success) {
			const msg = result?.message || 'Request failed';
			const code = String(result?.code ?? '').trim();
			showStatus(code ? `${msg} (Code ${code})` : msg, 'warning');
			const btnPrint = $('btnPrint');
			if (btnPrint) btnPrint.disabled = true;
			return;
		}

		// Best-effort bind; still allow the page to function even if the response shape changes.
		const didBind = tryApplyApiToFormPayload(result);
		currentData = { clientId, api: result };
		setEditMode(false);

		const btnPrint = $('btnPrint');
		if (btnPrint) btnPrint.disabled = false;

		if (didBind) {
			showStatus(`Loaded exit process for client '${clientId}'`, 'success');
		} else {
			const sentExitType = String(requestData.ExitTypeID || '').trim();
			showStatus(
				`No exit trx rows for Client '${clientId}' (Branch ${branchId}). Sent Center(GroupID)='${requestData.GroupID || ''}' SubGroupID='${requestData.SubGroupID || ''}' ExitTypeID='${sentExitType}'. Response Details=[] means the backend returned no records for these parameters.`,
				'warning'
			);
		}
	} catch (e) {
		console.error('[Exit Process] View failed:', e);
		showStatus(`Failed to load: ${e?.message || e}`, 'error');
	}
}

async function handleView() {
	// View in legacy UX is effectively "load/display".
	await handleClientSearch();
}

function handleAdd() {
	currentData = null;
	clearForm({ keepClientId: false });
	setEditMode(true);

	const btnPrint = $('btnPrint');
	if (btnPrint) btnPrint.disabled = true;

	showStatus('Add mode: enter details then Save', 'info');
}

function handleSave() {
	const formData = getFormData();
	if (!formData.clientId) {
		showStatus('Client ID required', 'error');
		return;
	}

	const idx = exitProcessData.findIndex((e) => e.clientId === formData.clientId);
	if (idx >= 0) {
		exitProcessData[idx] = { ...exitProcessData[idx], ...formData };
	} else {
		exitProcessData.push(formData);
	}

	currentData = JSON.parse(JSON.stringify(formData));
	setEditMode(false);

	const btnPrint = $('btnPrint');
	if (btnPrint) btnPrint.disabled = false;

	showStatus('Exit process saved (stub)', 'success');
}

function handlePrint() {
	if (!currentData) {
		showStatus('Load a record first', 'error');
		return;
	}
	window.print();
}

function switchTab(index) {
	document.querySelectorAll('.tab-button').forEach((btn, i) => {
		btn.classList.toggle('active', i === index);
	});
	document.querySelectorAll('.tab-content').forEach((content, i) => {
		content.classList.toggle('active', i === index);
	});

	// Legacy layout behavior: accounts grid is visible on Exit Details, hidden on Forfeit Details.
	const accountsSection = document.getElementById('accountsSection');
	if (accountsSection) {
		accountsSection.style.display = index === 0 ? '' : 'none';
	}
}

window.switchTab = switchTab;

document.addEventListener('DOMContentLoaded', () => {
	// Wire status close
	const closeBtn = document.querySelector('#statusMsg .status-close');
	if (closeBtn) closeBtn.addEventListener('click', hideStatus);

	// Wire search buttons via aria-label (no IDs in markup)
	document
		.querySelector('button.search-btn[aria-label="Search Center"]')
		?.addEventListener('click', handleCenterSearch);
	document
		.querySelector('button.search-btn[aria-label="Search Group"]')
		?.addEventListener('click', handleGroupSearch);
	document
		.querySelector('button.search-btn[aria-label="Search Client"]')
		?.addEventListener('click', handleClientSearch);

	// Wire action buttons
	$('btnView')?.addEventListener('click', handleView);
	$('btnAdd')?.addEventListener('click', handleAdd);
	$('btnSave')?.addEventListener('click', handleSave);
	$('btnPrint')?.addEventListener('click', handlePrint);

	// Enter key on client id triggers view/load
	$('clientId')?.addEventListener('keydown', (e) => {
		if (e.key === 'Enter') handleView();
	});

	// Initial state
	setEditMode(false);
	renderAccounts([]);
	renderForfeits([]);
	switchTab(0);

	// Populate Exit Reason dropdown from Exit Types (ExitTypeID)
	loadExitTypesIntoExitReasonDropdown();
	$('exitReason')?.addEventListener('focus', loadExitTypesIntoExitReasonDropdown);
	$('exitReason')?.addEventListener('click', loadExitTypesIntoExitReasonDropdown);

	// Center lookup modal wiring
	document.getElementById('centerLookupForm')?.addEventListener('submit', performCenterLookupSearch);
	document.getElementById('centerSearchReset')?.addEventListener('click', resetCenterLookupPanel);
	document.getElementById('centerSearchRefresh')?.addEventListener('click', () => performCenterLookupSearch(null, true));
	document.getElementById('centerSearchCancel')?.addEventListener('click', closeCenterLookupModal);
});
