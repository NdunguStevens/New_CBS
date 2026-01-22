(function (global) {
	const CoreApi = global.CoreApi;
	const Environment = global.Environment || {};
	const CONFIG = global.CoreBankingConfig || {};

	if (!CoreApi) {
		console.error('CoreApi is not loaded. Ensure services/shared/coreApi.js is included before otherModulesService.js.');
		return;
	}

	const OLD_API_PATH = '/api/OldAPI';

	const getSession = () => {
		try {
			const key = CONFIG.auth?.storageKey || 'nimble_auth_session';
			const raw = global.localStorage?.getItem(key);
			return raw ? JSON.parse(raw) : null;
		} catch {
			return null;
		}
	};

	const CONTEXT_KEY = 'kairo_other_modules_context';
	const getCachedContext = () => {
		try {
			const raw = global.localStorage?.getItem(CONTEXT_KEY);
			return raw ? JSON.parse(raw) : {};
		} catch {
			return {};
		}
	};

	const getBankId = () => {
		const session = getSession() || {};
		const cached = getCachedContext();
		return (
			session.BankID ||
			session.BankId ||
			session.bankID ||
			session.bankId ||
			Environment.bankId ||
			Environment.bankID ||
			cached.BankID ||
			''
		);
	};

	// const getOperatorId = () => {
	// 	const session = getSession() || {};
	// 	const cached = getCachedContext();
	// 	return (
	// 		session.OperatorID ||
	// 		session.OperatorId ||
	// 		session.operatorID ||
	// 		session.operatorId ||
	// 		cached.OperatorID ||
	// 		''
	// 	);
	// };
function getOperatorId() {
        try {
            const session = global.AuthService?.getSession?.();
            return session?.operatorId || session?.operatorID || "CSADM"; // Default to CSADM for testing as requested previously
        } catch {
            return "CSADM";
        }
    }
	// const getBranchId = () => {
	// 	const session = getSession() || {};
	// 	const cached = getCachedContext();
	// 	return (
	// 		session.OurBranchID ||
	// 		session.OurBranchId ||
	// 		session.BranchID ||
	// 		session.BranchId ||
	// 		session.branchID ||
	// 		session.branchId ||
	// 		cached.OurBranchID ||
	// 		''
	// 	);
	// };

	const getBaseUrl = () => {
		const raw = Environment.baseUrlCommon || Environment.baseUrlSystemCodes || CONFIG.apiHostUrl || '';
		return String(raw).replace(/\/+$/, '');
	};

	class OtherModulesService {
		static async getDonors(requestData = {}) {
			const baseUrl = getBaseUrl();
			if (!baseUrl) {
				return {
					success: false,
					code: 'CONFIG_ERROR',
					message: 'Missing Environment.baseUrlCommon (or equivalent).',
					data: null
				};
			}

			const formId = 'dbo.p_GetDonors';

			const normalizedRequestData = {
				BankID: requestData.BankID ?? requestData.BankId ?? getBankId(),
				// OurBranchID: requestData.OurBranchID ?? requestData.OurBranchId ?? requestData.BranchID ?? requestData.BranchId ?? getBranchId(),
				OurBranchID: "0101",
				DonorID: requestData.DonorID ?? requestData.DonorId ?? requestData.FunderID ?? requestData.FunderId ?? '',
				OperatorID: requestData.OperatorID ?? requestData.OperatorId ?? requestData.operatorID ?? getOperatorId(),
				Direction: requestData.Direction ?? 0
			};

			const envelope = CoreApi.makeRequestEnvelope(formId, normalizedRequestData);
			return CoreApi.post(`${baseUrl}${OLD_API_PATH}`, envelope);
		}

		static async addEditDonors(requestData = {}) {
			const baseUrl = getBaseUrl();
			if (!baseUrl) {
				return {
					success: false,
					code: 'CONFIG_ERROR',
					message: 'Missing Environment.baseUrlCommon (or equivalent).',
					data: null
				};
			}

			const formId = 'dbo.p_AddEditDonors';
			const normalizedRequestData = {
				BankID: requestData.BankID ?? requestData.BankId ?? getBankId(),
				DonorID: requestData.DonorID ?? requestData.DonorId ?? requestData.FunderID ?? requestData.FunderId ?? '',
				DonorName: requestData.DonorName ?? requestData.FunderName ?? '',
				ContactPerson: requestData.ContactPerson ?? '',
				Address1: requestData.Address1 ?? '',
				Address2: requestData.Address2 ?? '',
				CityID: requestData.CityID ?? requestData.CityId ?? '',
				CountryID: requestData.CountryID ?? requestData.CountryId ?? '',
				ZipCode: requestData.ZipCode ?? requestData.ZIPCODE ?? '',
				Phone1: requestData.Phone1 ?? '',
				Phone2: requestData.Phone2 ?? '',
				Mobile: requestData.Mobile ?? '',
				Email: requestData.Email ?? requestData.EmailID ?? requestData.EmailId ?? '',
				Fax: requestData.Fax ?? requestData.FaxNo ?? '',
				Remarks: requestData.Remarks ?? '',
				CreatedBy: requestData.CreatedBy ?? requestData.OperatorID ?? requestData.OperatorId ?? getOperatorId(),
				CreatedOn: requestData.CreatedOn ?? '',
				ModifiedBy: requestData.ModifiedBy ?? '',
				ModifiedOn: requestData.ModifiedOn ?? '',
				SupervisedBy: requestData.SupervisedBy ?? '',
				NewRecord: requestData.NewRecord ?? 0
			};

			const envelope = CoreApi.makeRequestEnvelope(formId, normalizedRequestData);
			return CoreApi.post(`${baseUrl}${OLD_API_PATH}`, envelope);
		}

		static async deleteDonors(requestData = {}) {
			const baseUrl = getBaseUrl();
			if (!baseUrl) {
				return {
					success: false,
					code: 'CONFIG_ERROR',
					message: 'Missing Environment.baseUrlCommon (or equivalent).',
					data: null
				};
			}

			const formId = 'dbo.p_DeleteDonors';
			const normalizedRequestData = {
				BankID: requestData.BankID ?? requestData.BankId ?? getBankId(),
				DonorID: requestData.DonorID ?? requestData.DonorId ?? requestData.FunderID ?? requestData.FunderId ?? '',
				NewRecord: requestData.NewRecord ?? 0
			};

			const envelope = CoreApi.makeRequestEnvelope(formId, normalizedRequestData);
			return CoreApi.post(`${baseUrl}${OLD_API_PATH}`, envelope);
		}

		/**
		 * Fetch SPM/Credit Scoring Questions for the View button.
		 * @param {Object} requestData - { QuestionID, Direction, QuestionType }
		 * @returns {Promise<Object>} API response
		 */
		static async getQuestions(requestData = {}) {
			const baseUrl = getBaseUrl();
			if (!baseUrl) {
				return {
					success: false,
					code: 'CONFIG_ERROR',
					message: 'Missing Environment.baseUrlCommon (or equivalent).',
					data: null
				};
			}

			const formId = 'dbo.p_GetQuestions';
			const normalizedRequestData = {
				QuestionID: requestData.QuestionID ?? requestData.questionId ?? '',
				Direction: requestData.Direction ?? 0,
				QuestionType: requestData.QuestionType ?? requestData.questionType ?? ''
			};

			const envelope = CoreApi.makeRequestEnvelope(formId, normalizedRequestData);
			return CoreApi.post(`${baseUrl}${OLD_API_PATH}`, envelope);
		}
	}

	global.OtherModulesService = OtherModulesService;
})(window);

