// JScript File
var Direction = 0;
var DirectionType = 'A';
var EventID = "";
var dtLoan;
var dtBHSLoan;
var dtReminder;
var popupObject = null;
var ArrReminder = null;
var ArrColor = null;
var legalOfficerID = null;

var legalOfficer = null;
var strLoanStatus = null;

function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoanMaintenance.Data_Load(UrlQueryString, fnPageLoad_CallBack);
    return false;
}
function fnPageLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(res);
    fnDrawPanelBar("4300", true);
    // setHeight('MainDiv');
    gE('imgClosed').style.visibility = "hidden";
    //BRtxtAccountID.setMaxLength(fnGetValue("hdnAccountIDLength"));
    //BRtxtClientID.setMaxLength(fnGetValue("hdnClientIDLength"));
    //popupObject = fnCreateElements(true, true, "fnReAssign");
    fnEnableFields("btnView", "txtLoanSeries");
    fnDisableFields('btnPrevAccount', 'btnNextAccount', 'btnPrevRef', 'btnNextRef', "txtFileNumber", "txtRepaymentAccountID", "cboPurposeCodeID", "cboLineOfBusiness", "cboLegalStatusID", "cboHealthCodeID", "cboRepaymentMethodID", 'btnPrevSeries', 'btnNextSeries', "txtLoanRefNo", "chkStopInterestAccrual");
    fnSelectCombo("cboPurposeCodeID", "cboLineOfBusiness", "cboLegalStatusID", "cboRepaymentMethodID");
    if (BRtxtAccountID.getValue() != "")
        frmLoanMaintenance.btnViewClick(BRtxtOurBranchID.getValue(), BRtxtClientID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanRefNo"), Direction, DirectionType, fnbtnView_CallBack);
    SetInValid();
    BRtxtLegalOfficer.setDisable();
    return false;
}
function fnbtnPrevAccount() {
    Direction = -1;
    DirectionType = 'A';
    fnbtnViewClick();
    return false;
}

function fnbtnNextAccount() {
    Direction = 1;
    DirectionType = 'A';
    fnbtnViewClick();
    return false;
}

function fnbtnPrevRef() {
    Direction = -1;
    DirectionType = 'R';
    fnbtnViewClick();
    return false;
}

function fnbtnNextRef() {
    Direction = 1;
    DirectionType = 'R';
    fnbtnViewClick();
    return false;
}

function fnbtnPrevSeries() {
    Direction = -1;
    DirectionType = 'S';
    fnbtnViewClick();
    return false;
}

function fnbtnNextSeries() {
    Direction = 1;
    DirectionType = 'S';
    fnbtnViewClick();
    return false;
}

function fnbtnViewClick() {
    _GrouporIndividual = 0;
    fnClearToNormal(BRtxtOurBranchID, BRtxtClientID, BRtxtAccountID);
    var Common = [new br_ctl_val([BRtxtOurBranchID], "1501", "T"),
                  new br_ctl_val([BRtxtClientID], "000290", "F")];
    if (fnDoValidate(Common) == false)
        return false;
    if (fnTrim(BRtxtAccountID.getValue()) == "") {
        fnShowMsg('1520', 'red', false);
        fnSetErrorColor(BRtxtAccountID);
        BRtxtAccountID.setFocus();
        return false;
    }
    else {
        fnBtnDisable("VIEW");
        //format controlId:control value a comma is used to separate the pairs
        var recentActivities = 'BRtxtOurBranchID:' + BRtxtOurBranchID.getValue() + ',BRtxtAccountID:' + BRtxtAccountID.getValue() + ',txtLoanSeries:' + fnGetValue("txtLoanSeries");
        frmLoanMaintenance.btnViewClick(BRtxtOurBranchID.getValue(), BRtxtClientID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanSeries"), Direction, DirectionType, recentActivities, fnbtnView_CallBack);
        return false;
    }
    return false;
}

function fnbtnView_CallBack(response) {
    SetInValid();
    var dsLoan = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("VIEW");
        return false;
    }
    if (response.value.bResponse == true) {
        eval(dsLoan);
        fnUpdatePanelBar(dsLoan[5]);
        fnSetValue("hdnEventID", dsLoan[1]);
        legalOfficerID = dsLoan[6];
        legalOfficer = dsLoan[7];
        fnEnableFields('btnprintContract');

        fnSetValue("cboLegalStatusID", dsLoan[8]);
        //fnPopulateCondCombo("cboLegalStatusID", dsLoan[8], true, dsLoan[8], "");

        fnShowMsg(null, null, false);
        BRtxtLegalOfficer.setDisable();

        if (parseInt(fnGetValue("hdnEventID")) != 5) {
            fnSetValue("hdnSVUpdateCount", dsLoan[3]);
            fnSetValue("hdnEditOperatorID", dsLoan[2]);
            dtLoan = _getTable("dt_Loans", dsLoan[0]);
            dtBHSLoan = _getTable("dt_BHSLoans", dsLoan[0]);
            dtReminder = _getTable("dt_AccountReminder", dsLoan[0]);
            dtHealthCode = _getTable("dt_HealthCode", dsLoan[0]);
            if (dtHealthCode.Rows.length > 0)
                fnPopulateCondCombo("cboHealthCodeID", "t_HealthCode", true, dtHealthCode, "");
        }
        switch (parseInt(fnGetValue("hdnEventID"))) {
            case 0: SetValid();
                if (dtLoan.Rows.length == 0) {
                    SetInValid();
                    fnDisableFields('btnView', "txtLoanSeries");
                    BRtxtOurBranchID.setDisable();
                    BRtxtClientID.setDisable();
                    BRtxtAccountID.setDisable();
                    fnShowMsg('430001', 'red', false);
                    fnEnableFields("btnCancel");
                    fnSetFocus('btnCancel');
                    return false;
                }

                fnBindData();
                if (dtReminder != null) {
                    fnReminder("btnEdit");
                    //fnEnableFields("btnEdit");
                }
                break;
            case 3: SetValid();
                fnBindData();
                if (dtReminder != null)
                    fnReminder("btnEdit");
                if (fnGetValue("hdnEditOperatorID") != fnGetValue("_OperatorID")) {
                    fnShowMsg('1013', 'red', false);
                    fnDisableFields('btnEdit');
                    fnSetFocus('btnCancel');
                }
                break;
            case 5: SetValid();
                if (DirectionType == "A" && Direction == -1) {
                    fnDisableFields('btnPrevAccount');
                    fnShowMsg('1050', 'red', false);
                    fnSetFocusOnEOF();
                }
                else if (DirectionType == "A" && Direction == 1) {
                    fnDisableFields('btnNextAccount');
                    fnShowMsg('1051', 'red', false);
                    fnSetFocusOnEOF();
                }
                else if (DirectionType == "R" && Direction == -1) {
                    fnDisableFields('btnPrevRef');
                    fnShowMsg('1050', 'red', false);
                    fnSetFocusOnEOF();
                }
                else if (DirectionType == "R" && Direction == 1) {
                    fnDisableFields('btnNextRef');
                    fnShowMsg('1051', 'red', false);
                    fnSetFocusOnEOF();
                }
                else if (DirectionType == "S" && Direction == 1) {
                    fnDisableFields('btnNextSeries');
                    fnShowMsg('1051', 'red', false);
                    fnSetFocusOnEOF();
                }
                else {
                    fnDisableFields('btnPrevSeries');
                    fnShowMsg('1050', 'red', false);
                    fnSetFocusOnEOF();
                }
                break;
        }
    }
    else {
        // Any Error Focus to Serial ID
        if (response.value.ErrorCode == "51022") {
            if (response.value.ErrorMessage.indexOf('{0}') != -1) {
                response.value.ErrorMessage = response.value.ErrorMessage.replace('{0}', '');
                fnSetLabelMessage("lblMessage", response.value.ErrorMessage);
                fnBtnEnable("VIEW");
            }
        }
        else
            fnBtnEnable("VIEW");

        fnSetErrorColor(BRtxtAccountID);
        BRtxtAccountID.setFocus();
    }
    DirectionType = "A";
    Direction = 0;
    response = null;
    BRtxtLegalOfficer.setDisable();
}

function fnbtnSaveClick() {
    var strRemarks = null;
    if (fnIsValid() == false)
        return false;
    fnSetValue("hdnIsSupervised", 0)
    
    if (fnGetValue("hdnIsSupervised") == "1") {
        BRDialog(4, null, null, function (_strRemarks) {
            strRemarks = _strRemarks;
            if (strRemarks == null) return false;
        });
        fncallback(strRemarks);
    }
    else {
        fncallback(strRemarks);
        
    }
    return false;
}
function fncallback(strRemarks) {
    var dsLoan = DS_Loans.getDS_Loans();
    dsLoan.t_Loans.Rows[0] = new DS_Loans.DR_Loans();
    var drLoan = dsLoan.t_Loans.Rows[0];
    drLoan.OurBranchID = BRtxtOurBranchID.getValue();
    drLoan.AccountID = BRtxtAccountID.getValue();
    drLoan.AccountName = BRtxtAccountID.getDescription();
    drLoan.ClientID = BRtxtClientID.getValue();
    drLoan.ClientName = BRtxtClientID.getDescription();
    drLoan.LoanRefNo = fnGetValue("txtLoanRefNo");
    drLoan.LoanSeries = fnGetValue("txtLoanSeries");
    drLoan.FileNumber = fnGetValue("txtFileNumber");
    drLoan.RepaymentAccountID = fnGetValue("txtRepaymentAccountID");
    drLoan.PurposeCodeID = fnGetValue("cboPurposeCodeID");
    drLoan.BusinessLineID = fnGetValue("cboLineOfBusiness");
    drLoan.LegalStatusID = fnGetValue("cboLegalStatusID");
    if (fnGetControl("cboHealthCodeID").selectedIndex == 0)
        drLoan.HealthCodeID = null;
    else
        drLoan.HealthCodeID = fnGetValue("cboHealthCodeID");
    drLoan.CreditOfficerID = dtLoan.Rows[0].CreditOfficerID;
    drLoan.RepaymentMethodID = fnGetValue("cboRepaymentMethodID");
    drLoan.FundID = BRtxtFundID.getValue();
    drLoan.FundName = BRtxtFundID.getDescription();
    drLoan.CreatedBy = fnGetValue("txtCreatedBy");
    drLoan.CreatedOn = fnGetValue("txtCreatedOn");
    drLoan.ModifiedBy = fnGetValue("_OperatorID");
    drLoan.UpdateCount = fnGetValue("hdnUpdateCount");
    drLoan.legalOfficer = BRtxtLegalOfficer.getValue();
    fnBtnDisable("SAVE");
    frmLoanMaintenance.btnSaveClick(PassToAjax(dsLoan), EventID, strRemarks, fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnIsSupervised"), btnSave_CallBack);
}
function btnSave_CallBack(response) {
    var ds = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("SAVE");
        return false;
    }
    if (response.value.bResponse == true) {
        switch (EventID.toUpperCase()) {
            case "EDIT":
                if (fnGetValue("hdnIsSupervised") == "1")
                    fnShowMsg('1020', 'blue', false);
                else
                    fnShowMsg('1021', 'blue', false);
                break;
        }
        fnEnableDisable();
    }
    else
        fnBtnEnable("SAVE");
}

function fnbtnCancelClick() {
    Direction = 0;
    DirectionType = 'A';
    if (EventID.toUpperCase() == "EDIT") {
        BRDialog(1, "1100", null, function (confirm) {
            if (confirm == true)
                fnUserRights("NONE");
            return false;
        });

    }
    fnEnableDisable();
    BRtxtLegalOfficer.setDisable();
    fnShowMsg(null, null, false);
    if (BRtxtOurBranchID.getValue() != fnGetValue("_BranchID")) {
        var Branch = fnGetValue("_BranchID");
        var BranchName = fnGetValue("_BranchName");
        fnSetValue(BRtxtOurBranchID, Branch, BranchName);
    }
    BRtxtLegalOfficer.setDisable();
    return false;
}

function fnReminder(ctrlToFocus) {
    ArrReminder = new Array();
    ArrColor = new Array();
    for (var i = 0; i < dtReminder.Rows.length; i++) {
        ArrReminder[i] = dtReminder.Rows[i].Reminder;
        switch (dtReminder.Rows[i].ColorID.toUpperCase()) {
            case "BLA": ArrColor[i] = "Black"; break;
            case "BLU": ArrColor[i] = "Blue"; break;
            case "BRO": ArrColor[i] = "Brown"; break;
            case "GRE": ArrColor[i] = "Green"; break;
            case "RED": ArrColor[i] = "Red"; break;
            case "YEL": ArrColor[i] = "Yellow"; break;
            default: ArrColor[i] = "Black"; break;
        }
    }
    if (ArrReminder != null && ArrColor != null) {
        if (ArrReminder.length > 0 && ArrColor.length > 0) {
            Telerik.Web.UI.RadWindowUtils.Localization = { "OK": "OK", "Cancel": "Cancel" };
            //var oPrompt = radprompt(strDialogArgs[1], callback_BRDialog, 400, 100, null, "remarks", "");
            var strDia = '../AccountCustomers/frmPopUpReminder.aspx?&SessionID=' + fnGetSessionID() + "&Reminder=" + ArrReminder + "&ColorID=" + ArrColor;
            var oWnd = window.radopen(strDia);
            //window.Argument = [iDialogCode, strDialogArgs[1], "415", "165", callback_BRDialog];
            oWnd.center();
            oWnd.setSize(300, 250);
            oWnd.center();
            oWnd.set_visibleStatusbar(false);
            oWnd.center();
        }
        //showPopWin("../AccountCustomers/frmPopUpReminder.aspx?SessionID=" + fnGetSessionID()+ "&Reminder="+ ArrReminder + "&ColorID="+ ArrColor, 500, 260, true, null,ctrlToFocus);
    }
}

function fnEnableDisable() {
    fnClearToNormal(BRtxtFundID, BRtxtOurBranchID, BRtxtClientID, BRtxtAccountID, "cboPurposeCodeID", "cboLineOfBusiness", "cboLegalStatusID", "cboRepaymentMethodID");
    fnClearTextBox("txtLoanRefNo", "txtLoanSeries", "txtFileNumber", "txtRepaymentAccountID", "txtCreatedBy", "txtModifiedBy", "txtSupervisedBy", "txtCreatedOn", "txtModifiedOn", "txtSupervisedOn");
    fnClearTextBox("txtOfficerID", "txtLoanType", "txtLoanBalance", "txtLoanAmount", "txtDisbursedAmount", "txtDisbursedDate",
    "txtUnearnedInterest", "txtOutstandingPrincipal", "txtOutstandingInterest", "txtInterestReceivable", "txtPenaltyReceivable",
    "txtIntOverdueReceivable", "txtSuspendedInterest", "txtLossProvisionAmount", "txtLastRescheduledOn", "txtNoofReschedule", "txtProductID", "txtInterestTypeID", "txtCurrencyID", "txtMarkingRate",
    "txtSanctionedAmount", "txtInterestRate", "txtPenaltyInterest", "txtSanctionDate", "txtInstallmentStartDate", "txtBookedAmount",
    "txtValueDate", "txtTerms", "txtMaturityDate", "txtRepaymentTerms", "txtInstallmentAmount",
    "txtRepaymentFrequencyID", "txtLastInstallmentAmount", "txtCalculationMethodID",
    "txtGraceDays", "txtNetCollateralValue", "txtGracePeriod", "txtArrearDays", "txtArrearAmount", "chkStopInterestAccrual");
    fnSetFieldsToEmptyValueLabel("tabLoan_ctl00_txtLoanStatus");
    fnSelectCombo("cboPurposeCodeID", "cboLineOfBusiness", "cboLegalStatusID", "cboHealthCodeID", "cboRepaymentMethodID");
    BRtxtOurBranchID.setEnable();
    BRtxtClientID.setEnable();
    fnSetValue("lblSpreadSign", "()");
    BRtxtClientID.setValue("");
    BRtxtClientID.setDescription("");
    BRtxtAccountID.setEnable();
    BRtxtAccountID.setValue("");
    BRtxtAccountID.setDescription("");
    BRtxtFundID.setDisable();
    BRtxtFundID.setValue("");
    BRtxtFundID.setDescription("");
    BRtxtClientID.setFocus();
    gE('imgClosed').style.visibility = "hidden";
    fnDisableFields('btnCancel', 'btnEdit', 'btnSave', 'btnPrevAccount', 'btnNextAccount', 'btnPrevRef', 'btnNextRef', "cboPurposeCodeID", "cboLegalStatusID", "cboLineOfBusiness", "cboHealthCodeID", "cboRepaymentMethodID", 'btnPrevSeries', 'btnNextSeries', "txtLoanRefNo");
    fnEnableFields('btnView', "txtLoanSeries");
    EventID = "NONE";
    SetInValid();
    BRtxtLegalOfficer.setValue("");
    BRtxtLegalOfficer.setDescription("");
    BRtxtLegalOfficer.setDisable();
    _GrouporIndividual=0;
}


function fnIsValid() {
    fnShowMsg(null, null, false);
    fnClearToNormal("cboPurposeCodeID", "cboLineOfBusiness", "cboLegalStatusID", BRtxtFundID, "cboHealthCodeID", "cboRepaymentMethodID");
    var common = [new br_ctl_val("cboPurposeCodeID", "400003", "T"),
                  new br_ctl_val("cboHealthCodeID", "430004", "T"),
                  new br_ctl_val("cboRepaymentMethodID", "430005", "T")];

    if (fnDoValidate(common) == false)
        return false;

    if (fnTrim(BRtxtFundID.getValue()) != "") {
        var valid = [new br_ctl_val([BRtxtFundID], "504003", "T")];

        if (fnDoValidate(valid) == false)
            return false;
    }
    return true;
}
var _GrouporIndividual = 0;
var _GroupID = '';
function fnBindData() {
    if (dtLoan.Rows.length > 0) {
        var dtLoanValue = dtLoan.Rows[0];
        var dtBHSLoanValue = dtBHSLoan.Rows[0];

        BRtxtClientID.setValue(dtLoanValue.ClientID);
        BRtxtClientID.setDescription(dtLoanValue.ClientName);
        BRtxtAccountID.setValue(dtLoanValue.AccountID);
        BRtxtAccountID.setDescription(dtLoanValue.AccountName);

        fnSetValue("txtLoanRefNo", dtLoanValue.LoanRefNo);
        fnSetValue("txtLoanSeries", dtLoanValue.LoanSeries);
        fnSetValue("txtFileNumber", dtLoanValue.FileNumber);
        fnSetValue("txtRepaymentAccountID", dtLoanValue.RepaymentAccountID);
        fnSetValue("cboPurposeCodeID", dtLoanValue.PurposeCodeID);
        fnSetValue("cboLineOfBusiness", dtLoanValue.BusinessLineID);
        //fnSetValue("cboLegalStatusID", dtLoanValue.LegalStatusID);
        fnSetValue("cboHealthCodeID", dtLoanValue.HealthCodeID);
        fnSetValue("txtOfficerID", dtLoanValue.CreditOfficer);
        fnSetValue("txtLoanType", dtLoanValue.LoanType);
        fnSetValue("cboRepaymentMethodID", dtLoanValue.RepaymentMethodID);
        BRtxtFundID.setValue(dtLoanValue.FundID);
        BRtxtFundID.setDescription(dtLoanValue.FundName);
        fnSetValue('txtCreatedBy', dtLoanValue.CreatedBy);
        fnSetValue('txtModifiedBy', dtLoanValue.ModifiedBy);
        fnSetValue('txtSupervisedBy', dtLoanValue.SupervisedBy);
        fnSetValue('txtCreatedOn', fnSetGridDate(dtLoanValue.CreatedOn));
        fnSetValue('txtModifiedOn', fnSetGridDate(dtLoanValue.ModifiedOn));
        fnSetValue('txtSupervisedOn', fnSetGridDate(dtLoanValue.SupervisedOn));
        fnSetValue("hdnUpdateCount", dtLoanValue.UpdateCount);

        fnSetValue("chkStopInterestAccrual", dtLoanValue.StopInterestAccrual);

        fnSetValue("txtLoanBalance", dtBHSLoanValue.LoanBalance);
        fnSetValue("txtLoanAmount", dtBHSLoanValue.LoanAmount);
        fnSetValue("txtDisbursedAmount", dtBHSLoanValue.DisbursedAmount);
        fnSetValue("txtDisbursedDate", fnSetGridDate(dtBHSLoanValue.FirstDisbursementDate));
        fnSetValue("txtUnearnedInterest", dtBHSLoanValue.UnearnedInterest);
        fnSetValue("txtOutstandingPrincipal", dtBHSLoanValue.OutstandingPrincipal);
        fnSetValue("txtOutstandingInterest", dtBHSLoanValue.OutstandingInterest);

        fnSetValue("txtInterestReceivable", dtBHSLoanValue.InterestReceivable);
        fnSetValue("txtPenaltyReceivable", dtBHSLoanValue.PenaltyReceivable);
        fnSetValue("txtIntOverdueReceivable", dtBHSLoanValue.ODueInterestReceivable);
        fnSetValue("txtArrearDays", dtBHSLoanValue.ArrearDays);
        fnSetValue("txtArrearAmount", dtBHSLoanValue.ArrearAmount);
        fnSetValue("txtSuspendedInterest", dtBHSLoanValue.InterestSuspended == null ? 0 : dtBHSLoanValue.InterestSuspended);
        fnSetValue("txtLossProvisionAmount", dtBHSLoanValue.LossProvisionAmount == null ? 0 : dtBHSLoanValue.LossProvisionAmount);

        fnSetValue("tabLoan_ctl00_txtLoanStatus", fnCheckNull(dtBHSLoanValue.LoanStatus));
        fnSetValue("hdnStatusID", dtBHSLoanValue.LoanStatusID);
        fnSetValue("txtNoofReschedule", dtBHSLoanValue.NoOfReschedule);
        fnSetValue("txtLastRescheduledOn", fnSetGridDate(dtBHSLoanValue.LastRescheduleDate));

        fnSetValue("txtProductID", dtBHSLoanValue.ProductID);
        fnSetValue("txtInterestTypeID", dtBHSLoanValue.InterestType);
        fnSetValue("txtCurrencyID", dtBHSLoanValue.CurrencyID);
        fnSetValue("txtMarkingRate", dtBHSLoanValue.MarkingRate);
        fnSetValue("lblSpreadSign", '(' + dtBHSLoanValue.MarkingRateSign + ')');
        fnSetValue("txtSanctionedAmount", dtBHSLoanValue.SanctionedAmount);
        fnSetValue("txtInterestRate", dtBHSLoanValue.InterestRate);
        fnSetValue("txtPenaltyInterest", dtBHSLoanValue.PenaltyRate);
        fnSetValue("txtSanctionDate", fnSetGridDate(dtBHSLoanValue.SanctionedDate));
        fnSetValue("txtInstallmentStartDate", fnSetGridDate(dtBHSLoanValue.InstallmentStartDate));
        fnSetValue("txtTerms", dtBHSLoanValue.Term);
        fnSetValue("txtMaturityDate", fnSetGridDate(dtBHSLoanValue.MaturityDate));
        fnSetValue("txtRepaymentTerms", dtBHSLoanValue.RepaymentTerm);
        fnSetValue("txtInstallmentAmount", dtBHSLoanValue.InstallmentAmount);
        fnSetValue("txtRepaymentFrequencyID", dtBHSLoanValue.RepaymentFrequency);
        fnSetValue("txtLastInstallmentAmount", dtBHSLoanValue.LastInstallmentAmount);
        fnSetValue("txtCalculationMethodID", dtBHSLoanValue.CalculationMethod);
        fnSetValue("txtValueDate", fnSetGridDate(dtBHSLoanValue.ValueDate));
        fnSetValue("txtSpreadingTypeID", dtBHSLoanValue.SpreadingType);
        fnSetValue("txtInterestStartDate", fnSetGridDate(dtBHSLoanValue.InterestStartDate));
        fnSetValue("txtReducingFrequencyID", dtBHSLoanValue.ReducingFrequency);
        fnSetValue("txtGracePeriod", dtBHSLoanValue.GracePeriod);
        fnSetValue("txtNetCollateralValue", dtBHSLoanValue.NetCollateralValue);
        fnSetValue("txtBookedAmount", dtBHSLoanValue.BookedAmount);
        fnSetValue("txtGraceDays", dtBHSLoanValue.AdjustedGraceDays);
        _GrouporIndividual = dtLoanValue.WFAdvTypeID;
        _GroupID = dtLoanValue.WFAdvTypeName;
        BRtxtLegalOfficer.setValue(legalOfficerID);
        BRtxtLegalOfficer.setDescription(legalOfficer);

        fnSetValue("txtClearBalance", dtBHSLoanValue.ClearBalance);
        fnSetValue("txtUnadjustedInterest", dtBHSLoanValue.UnAdjustedInterest);
        fnSetValue("txtFeesAndCharges", dtBHSLoanValue.FeesAndCharges);
        if (dtLoanValue.ApplicationID) {
            fnSetValue("hdnApplicationID", dtLoanValue.ApplicationID);
        }
        // Get WFApplicationStatusID

        var advFilter = new Array();   //Added by Rani for #10506
        if (fnTrim(BRtxtOurBranchID.getValue()) != "")
            advFilter[0] = " OurBranchID=\'" + fnTrim(BRtxtOurBranchID.getValue()) + "\'";
        var strAdvFilter = advFilter[0];
        var response = BRIDDescription.GetDescription(fnGetValue("hdnApplicationID"), "", fnTrim(fnGetValue('_BranchID')), fnTrim(fnGetValue('_BankID')), "WFAppStatusID", strAdvFilter);
        if (response.value.ResponseValue != "" || response.value.ResponseValue != null)
            fnSetValue("hdnApplicationStatusID", response.value.ResponseValue);

        BRtxtAccountID.setDisable();
        BRtxtOurBranchID.setDisable();
        BRtxtClientID.setDisable();
        BRtxtFundID.setDisable();
        BRtxtLegalOfficer.setDisable();

        fnEnableFields("btnEdit", "btnCancel", 'btnPrevAccount', 'btnNextAccount', 'btnPrevRef', 'btnNextRef', 'btnPrevSeries', 'btnNextSeries',"btnprintContract");
        fnDisableFields("txtLoanRefNo", "txtLoanSeries", "txtFileNumber", "txtRepaymentAccountID", "btnView", "btnSave", "cboPurposeCodeID", "cboLineOfBusiness", "cboLegalStatusID", "cboHealthCodeID", "cboRepaymentMethodID","btnprintContract");
        fnSetFocus("btnEdit");
        gE('imgClosed').style.visibility = "hidden";
        LoanInsurance = 0;
        igtab_getTabById("tabLoan").setSelectedIndex(0);
        var LoanStatusID = dtBHSLoanValue.LoanStatusID.toUpperCase();
        strLoanStatus = LoanStatusID;
        if (LoanStatusID != "A") {
            LoanInsurance = 1;

            if (dtBHSLoanValue.LoanStatusID.toUpperCase() != "A" && dtBHSLoanValue.LoanStatusID.toUpperCase() != "N" && dtBHSLoanValue.LoanStatusID.toUpperCase() != "D" && dtBHSLoanValue.LoanStatusID.toUpperCase() != "B" && dtBHSLoanValue.LoanStatusID.toUpperCase() != "C3") {
                gE('imgClosed').style.visibility = "visible";
                gE('imgClosed').src = "../Images/ButtonIcons/CS-Cancel.gif";
            }
            fnEnableFields("btnCancel");
            fnSetFocus("btnCancel");
            fnDisableFields("btnEdit", "btnView", "btnSave", "btnprintContract");

            if (LoanStatusID == "N") {
                fnDisableFields('btnPrevAccount', 'btnNextAccount', 'btnPrevRef', 'btnNextRef', "txtFileNumber", "txtRepaymentAccountID", "cboPurposeCodeID",
                    "cboLineOfBusiness", "cboLegalStatusID", "cboHealthCodeID", "cboRepaymentMethodID", 'btnPrevSeries', 'btnNextSeries', "txtLoanRefNo", "chkStopInterestAccrual");
                fnEnableFields("btnEdit", "txtLegalOfficer");
                BRtxtLegalOfficer.setEnable();
            }
            // fnShowMsg('430002','red',false); (nirmal sir told to remove the msg cause we r showing x mark)
            return false;
        }
        if (BRtxtOurBranchID.getValue() != fnGetValue("_BranchID")) {
            fnDisableFields("btnEdit", "btnView", "btnSave", "btnprintContract");
            fnSetFocus("btnCancel");
        }
        if (fnGetValue("hdnSVUpdateCount") != "0")
            fnShowMsg("1010", 'red', false);
    }
}

function txtClientID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtClientID.getValue() != "")
        fnShowMsg(null, null, false);
    if (BRtxtClientID.IDControl_ID.Element.disabled == false) {
        BRtxtClientID.setControlStatusToFalse(oNewText);
        if (oNewText == 113) {
            if (BRtxtOurBranchID.getDescription() == "") {
                fnSetErrorColor(BRtxtOurBranchID);
                fnShowMsg('1501', 'red', false);
                BRtxtClientID.setValue("");
                BRtxtOurBranchID.setFocus();
                return false;
            }
            BRtxtClientID.BrModule = "ClientAccountID";
            var AdvFilterArr = new Array();
            AdvFilterArr[0] = " ProductTypeID = \'LN\'";
            AdvFilterArr[1] = "OurBranchID=\'" + BRtxtOurBranchID.getValue() + "\'";
            BRtxtClientID.F2KeyHelp(AdvFilterArr);
            return false;
        }
    }
}

function txtClientID_GetDescription(oEdit, oNewText, oEvent) {
    if (fnTrim(BRtxtClientID.getValue()) != "")
        fnClearToNormal(BRtxtClientID);
    else {
        BRtxtClientID.setDescription("");
        return false;
    }
    if (!BRtxtClientID.checkValidControl()) {
        BRtxtClientID.BranchID = fnTrim(BRtxtOurBranchID.getValue());
        BRtxtClientID.ControlType = "ClientAccountID";
        var AdvFilterArr = new Array();
        AdvFilterArr[0] = " ProductTypeID = \'LN\'";
        gE('lblMessage').innerHTML = "";
        var ret = BRtxtClientID.GetDescription(AdvFilterArr);
        if (gE('lblMessage').innerHTML != "") {
            fnSetErrorColor(BRtxtClientID);
            BRtxtClientID.setFocus();
            fnClearImage();
            return false;
        }
        if (ret) {
            fnShowMsg("");
            fnClearToNormal(BRtxtClientID);
        }
        else {
            if (BRtxtClientID.getValue() != "") {
                fnSetErrorColor(BRtxtClientID);
                fnShowMsg('000290', 'red', false);
                BRtxtClientID.setFocus();
            }
        }
    }
}

function txtOurBranchID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtOurBranchID.IDControl_ID.Element.disabled == false) {
        BRtxtOurBranchID.setControlStatusToFalse(oNewText);
        if (oNewText == 13) {
            BRtxtOurBranchID.BranchID = fnTrim(BRtxtOurBranchID.getValue());
            BRtxtOurBranchID.ControlType = "BranchID";
            gE('lblMessage').innerHTML = "";
            var ret = BRtxtOurBranchID.GetDescription();
            if (gE('lblMessage').innerHTML != "") {
                fnSetErrorColor(BRtxtOurBranchID);
                BRtxtOurBranchID.setFocus();
                fnClearImage();
                return false;
            }
            if (BRtxtOurBranchID.getDescription() == "") {
                fnShowMsg('1501', 'red', false);
                BRtxtOurBranchID.setFocus();
                return false;
            }
            BRtxtClientID.setFocus();
            return false;
        }
        if (oNewText == 113) {
            fnShowMsg(null, null, false);
            BRtxtOurBranchID.BrModule = "BranchID";
            BRtxtOurBranchID.F2KeyHelp();
            return false;
        }
    }
}

function txtOurBranchID_GetDescription(oEdit, oNewText, oEvent) {
    if (fnTrim(BRtxtOurBranchID.getValue()) != "")
        fnClearToNormal(BRtxtOurBranchID);
    else
        BRtxtOurBranchID.setDescription("");
    if (!BRtxtOurBranchID.checkValidControl()) {
        BRtxtOurBranchID.BranchID = fnTrim(BRtxtOurBranchID.getValue());
        BRtxtOurBranchID.ControlType = "BranchID";
        gE('lblMessage').innerHTML = "";
        var ret = BRtxtOurBranchID.GetDescription();
        if (gE('lblMessage').innerHTML != "") {
            fnSetErrorColor(BRtxtOurBranchID);
            BRtxtOurBranchID.setFocus();
            fnClearImage();
            return false;
        }
        if (ret) {
            fnShowMsg(null, null, false);
            fnClearToNormal(BRtxtOurBranchID);
        }
        else {
            if (BRtxtOurBranchID.getValue() != "") {
                fnSetErrorColor(BRtxtOurBranchID);
                fnShowMsg('1501', 'red', false);
                BRtxtOurBranchID.setFocus();
                return false;
            }
        }
    }
}

function txtAccountID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtAccountID.IDControl_ID.Element.disabled == false) {
        BRtxtAccountID.setControlStatusToFalse(oNewText);
        if (oNewText == 13) {
            Direction = 0;
            DirectionType = 'A';
            fnbtnViewClick();
        }
        if (oNewText == 113) {
            Direction = 0;
            DirectionType = 'A';
            fnShowMsg(null, null, false);
            var Common = [new br_ctl_val([BRtxtOurBranchID], "1501", "T")];
            if (fnDoValidate(Common) == false)
                return false;
            var advFilter = new Array();
            advFilter[0] = "OurBranchID=\'" + fnTrim(BRtxtOurBranchID.getValue()) + "\'";
            if (BRtxtClientID.getDescription() != "")
                advFilter[1] = "ClientID=\'" + fnTrim(BRtxtClientID.getValue()) + "\'";
            BRtxtAccountID.BrModule = "LoanID";
            BRtxtAccountID.F2KeyHelp(advFilter);
            return false;
        }
    }
}

function txtAccountID_GetDescription(oEdit, oNewText, oEvent) {
    return false;
}
function txtFundID_KeyDown(oEdit, oNewText, oEvent) {
    if (fnTrim(BRtxtFundID.getValue()) != "")
        fnShowMsg("");
    if (BRtxtFundID.IDControl_ID.Element.disabled == false)
        //if(txtFundID_img_Disabled==false)
    {
        BRtxtFundID.setControlStatusToFalse(oNewText);
        if (oNewText == 113) {
            var advFilter = new Array();
            advFilter[0] = "BankID=\'" + fnGetValue("_BankID") + "\'";
            BRtxtFundID.BrModule = "FundID";
            BRtxtFundID.F2KeyHelp(advFilter);
            return false;
        }
    }
}

function txtFundID_GetDescription(oEdit, oNewText, oEvent) {
    if (fnTrim(BRtxtFundID.getValue()) == "") {
        BRtxtFundID.setDescription("");
        return false;
    }
    if (!BRtxtFundID.checkValidControl()) {
        BRtxtFundID.BranchID = fnTrim(BRtxtFundID.getValue());
        BRtxtFundID.ControlType = "FundID";
        gE('lblMessage').innerHTML = "";
        var ret = BRtxtFundID.GetDescription();
        if (gE('lblMessage').innerHTML != "") {
            fnSetErrorColor(BRtxtFundID);
            BRtxtFundID.setFocus();
            fnClearImage();
            return false;
        }
        if (ret) {
            BRtxtFundID.IDControl_ID.Element.style.backgroundColor = "white";
        }
        else {
            fnSetErrorColor(BRtxtFundID);
            fnShowMsg('504003', 'red', false);
            BRtxtFundID.setFocus();
            return false;
        }
    }
}


function fnPopulateCondCombo(cboList, tableName, selectText, dt, trxType) {
    try {
        var cboID = gE(brGetControlId(cboList));
        var iCboIndex = 0;
        cboID.options.innerHTML = "";
        if (selectText) {
            iCboIndex = 1;
            cboID.options[0] = new Option(INIGetMessageById("1403"));
            cboID.options[0].value = 'CBOSELECT'; //Combo Text -- Select -- then Value CBOSELECT
        }
        for (var i = 0; i < dt.Rows.length; i++) {
            cboID.options[iCboIndex] = new Option(dt.Rows[i]["Description"]);
            cboID.options[iCboIndex].value = dt.Rows[i]["SubCodeID"];
            iCboIndex++;
        }
    }
    catch (ex) {
        return false;
    }
}
function txtLoanSeries_KeyPress(oEdit, keyCode, oEvent, obj) {
    if ((keyCode >= 48 && keyCode <= 57) || keyCode == 8 || keyCode == 9)
        gE('txtLoanSeries').value += oEvent.keyCode;
    else
        oEvent.cancel = true;
}
function f2Search(e) {
    if (BRtxtAccountID.getValue() == "") {
        fnSetErrorColor(BRtxtAccountID);
        fnShowMsg('1520', 'red', false);
        BRtxtAccountID.setFocus();
        return false;
    }
    if (fnGetControl("txtLoanSeries").disabled == false) {
        if (isIE6)
            fntxtLoanSeries_KeyDown("", "113", e.KeyDown, null);
        else
            fntxtLoanSeries_KeyDown("", "113", "", null);
    }
}

function fntxtLoanSeries_KeyDown(oEdit, oNewText, oEvent, obj) {
    if (oNewText != 113)
        return false;
    if (oNewText == 13) {
        fnbtnViewClick();
        return false;
    }
    fnShowMsg(null, null, false);
    var Common = [new br_ctl_val([BRtxtOurBranchID], "1501", "T")];
    if (fnDoValidate(Common) == false)
        return false;
    if (oNewText == 113) {
        if (BRtxtAccountID.getValue() == "") {
            fnSetErrorColor(BRtxtAccountID);
            fnShowMsg('1520', 'red', false);
            BRtxtAccountID.setFocus();
            return false;
        }
        var advFilter = new Array();
        advFilter[0] = "AccountID =\'" + fnTrim(BRtxtAccountID.getValue()) + "\'";
        advFilter[1] = "OurBranchID =\'" + fnTrim(BRtxtOurBranchID.getValue()) + "\'";
        var ParameterArray = new Array();
        if (fnGetValue("txtLoanSeries") != "")
            ParameterArray[0] = fnGetValue("txtLoanSeries");
        else
            ParameterArray[0] = "";
        var search = new BRSearch(INIGetCaption("432007"), "LoanSeriesID", ParameterArray, advFilter);
        var ret = search.Search();
        functionCallBack.ret_func = function (ret) {
            if (ret) {
                fnSetValue("txtLoanSeries", ret[0]);
                fnSetValue("txtLoanRefNo", ret[1]);
                fnbtnViewClick();
            }
            else
                fnSetFocus("txtLoanSeries");
        }

    }
}


function RepaymentAccountf2Search(e) {


    if (BRtxtClientID.getValue() == "") {
        fnSetErrorColor(BRtxtClientID);
        fnShowMsg(null, null, false);
        BRtxtClientID.setFocus();
        return false;
    }
    if (fnGetControl("txtRepaymentAccountID").disabled == false) {
        if (isIE6)
            RepaymentAccount_KeyDown("", "113", e.KeyDown, null);
        else
            RepaymentAccount_KeyDown("", "113", "", null);
    }
}

function RepaymentAccount_KeyDown(oEdit, oNewText, oEvent, obj) {

    if (oNewText != 113)
        return false;

    fnShowMsg(null, null, false);
    var Common = [new br_ctl_val([BRtxtOurBranchID], "1501", "T")];
    if (fnDoValidate(Common) == false)
        return false;
    if (oNewText == 113) {
        if (BRtxtAccountID.getValue() == "") {
            fnSetErrorColor(BRtxtClientID);
            fnShowMsg(null, null, false);
            BRtxtClientID.setFocus();
            return false;
        }
        var advFilter = new Array();
        advFilter[0] = "ClientID =\'" + fnTrim(BRtxtClientID.getValue()) + "\'";
        //advFilter[1] = "OurBranchID =\'" + fnTrim(BRtxtOurBranchID.getValue()) + "\'";
        advFilter[1] = "ProductTypeID in (\'SB\',\'CA\')";
        var ParameterArray = new Array();
        if (fnGetValue("txtRepaymentAccountID") != "")
            ParameterArray[0] = fnGetValue("txtRepaymentAccountID");
        else
            ParameterArray[0] = "";
        var search = new BRSearch(INIGetCaption("432007"), "RepaymentAccountID", ParameterArray, advFilter);
        var ret = search.Search();
        functionCallBack.ret_func = function (ret) {
            if (ret) {
                fnSetValue("txtRepaymentAccountID", ret[0]);
                //fnSetValue("txtLoanRefNo", ret[1]);
                // fnbtnViewClick();
            }
            else
                fnSetFocus("txtRepaymentAccountID");
        }

    }
}


function fnUserRights(strEvent) {
    EventID = strEvent;
    fnBtnDisable(EventID);
    frmLoanMaintenance.UserRights(EventID, fnTrim(BRtxtOurBranchID.getValue()), BRtxtAccountID.getValue(), fnGetValue("txtLoanRefNo"), fnGetValue("hdnSVUpdateCount"), fnRights_CallBack);
    return false;
}

function fnRights_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable(EventID);
        EventID = "NONE";
        return false;
    }
    if (response.value.bResponse == true) {
        fnSetValue("hdnIsSupervised", res);
        fnShowMsg(null, null, false);
        switch (EventID.toUpperCase()) {
            case "EDIT":
                if (fnGetValue("hdnEditOperatorID") != fnGetValue("_OperatorID") && fnGetValue("hdnEditOperatorID") != "") {
                    fnShowMsg('1013', 'red', false);
                    fnBtnEnable(EventID);
                    return false;
                }
                EventID = "EDIT";
                fnDisableFields('btnEdit', 'btnView', 'btnPrevAccount', 'btnNextAccount', 'btnPrevRef', 'btnNextRef', 'txtLoanRefNo', 'txtLoanSeries', 'txtFileNumber', 'txtRepaymentAccountID', 'btnPrevSeries', 'btnNextSeries', "btnprintContract");
                fnEnableFields('btnSave', 'btnCancel','btnprintContract');

                fnEnableFields('cboPurposeCodeID', "cboLineOfBusiness", "cboLegalStatusID", "cboHealthCodeID", "cboRepaymentMethodID", 'txtRepaymentAccountID', "chkStopInterestAccrual");
                if (fnGetValue("chkStopInterestAccrual") == true)//ngugi
                    fnDisableFields("chkStopInterestAccrual");
                BRtxtAccountID.setDisable();

                BRtxtClientID.setDisable();
                BRtxtFundID.setEnable();
                BRtxtLegalOfficer.setEnable();
                fnSetFocus('cboPurposeCodeID');
                SetInValid();

                //if its NPA you can only change Legal Officer
                if (strLoanStatus == "N") {
                    fnDisableFields('btnEdit', 'btnView', 'btnPrevAccount', 'btnNextAccount', 'btnPrevRef', 'btnNextRef', 'txtLoanRefNo', 'txtLoanSeries', 'txtFileNumber', 'btnPrevSeries', 'btnNextSeries','btnprintContract');
                    BRtxtFundID.setEnable();
                    fnDisableFields('cboPurposeCodeID', "cboLineOfBusiness", "cboLegalStatusID", "cboHealthCodeID", "cboRepaymentMethodID", "chkStopInterestAccrual");
                    BRtxtOurBranchID.setEnable();
                }
                break;
            case "NONE":
                fnBindData();
                fnDisableFields("cboPurposeCodeID", "cboLineOfBusiness", "cboLegalStatusID", "cboHealthCodeID", "cboRepaymentMethodID");
                fnClearToNormal(BRtxtFundID, BRtxtAccountID, BRtxtOurBranchID, BRtxtClientID, "cboPurposeCodeID", "cboLineOfBusiness", "cboLegalStatusID", "cboHealthCodeID", "cboRepaymentMethodID");
                BRtxtFundID.setDisable();
                BRtxtLegalOfficer.setDisable();
                SetValid();
                fnClearImage();
                EventID = "NONE";
                break;
        }
    }
    else {
        fnBtnEnable(EventID);
        EventID = "NONE";
    }
}

function txtLegalOfficer_KeyDown(oEdit, newText, oEvent) {
    if (BRtxtLegalOfficer.IDControl_ID.Element.disabled == false) {
        BRtxtLegalOfficer.setControlStatusToFalse(newText);
        var advFilter = new Array();
        advFilter[0] = "BankID=\'" + fnGetValue('_BankID') + "\'";
        advFilter[1] = "ReportingBranchID=\'" + BRtxtOurBranchID.getValue() + "\'";
        advFilter[2] = "OfficerTypeID='CO'";
        if (newText != 113)
            return false;
        BRtxtLegalOfficer.BrModule = "ActiveOfficerID";
        BRtxtLegalOfficer.F2KeyHelp(advFilter);
    }
}

function txtLegalOfficer_GetDescription(oEdit, newText, oEvent) {
    if (BRtxtLegalOfficer.getValue() == "") {
        BRtxtLegalOfficer.setDescription("");
        return false;
    }
    if (!BRtxtLegalOfficer.checkValidControl()) {
        var advFilter = new Array();
        BRtxtLegalOfficer.ControlType = "ActiveOfficerID";
        advFilter[0] = "BankID=\'" + fnGetValue('_BankID') + "\'";
        advFilter[1] = "ReportingBranchID=\'" + BRtxtOurBranchID.getValue() + "\'";
        advFilter[2] = "OfficerTypeID='CO'";
        gE('lblMessage').innerHTML = "";
        var ret = BRtxtLegalOfficer.GetDescription(advFilter);
        if (gE('lblMessage').innerHTML != "") {
            fnSetErrorColor(BRtxtLegalOfficer);
            BRtxtLegalOfficer.setFocus();
            return false;
        }
        if (ret) {
            fnShowMsg("");
            fnClearToNormal(BRtxtLegalOfficer);
        }
        else {
            fnShowMsg("509006", "Red", false);
            fnSetErrorColor(BRtxtLegalOfficer);
            BRtxtLegalOfficer.setFocus();
            return false;
        }

    }
}

function fnPageUnLoad() {
    if (EventID == "EDIT")
        frmLoanMaintenance.UserRights("NONE", fnTrim(BRtxtOurBranchID.getValue()), BRtxtAccountID.getValue(), fnGetValue("txtLoanRefNo"), fnGetValue("hdnSVUpdateCount"));
    dtLoan = null;
    dtBHSLoan = null;
    dtReminder = null;
    popupObject = null;
    ArrReminder = null;
    ArrColor = null;
    ProductID = null;
}

function fnbtnprintClick(e) {
    if (_GrouporIndividual == 1 || _GrouporIndividual == null) {
        fnShowMsg("");
        var ArrParameter = new Array();
        //var TagClicked = "SCHEDULECLICK";
        ArrParameter[0] = fnGetValue("_BranchID");
        ArrParameter[1] = BRtxtAccountID.getValue();
        ArrParameter[2] = fnGetValue('txtLoanSeries');
        //ArrParameter[3] = fnGetValue('strModuleID');
        strModuleID = "70900";

        var strReportName = "GetIndividualContract";
        var strReportPath = "../RptFiles/SSRS/rdl_GetIndividualContract.rdl"; // define the report path on the local server        
        var strReportDatasetName = "GetIndividualContract"; // define the report dataset name
        var strStoredProcedure = "p_GetIndividualContract"; // define the parameter for the report
        var strParamName = "OurBranchID|AccountID|LoanSeries"; // Parameter name for the report
        var strParamValue = ArrParameter[0] + "|" + ArrParameter[1] + "|" + ArrParameter[2]; // Parameter name for the report
        var strDialog = fnCheckNull(parentPage) + "../general/frmReportViewer.aspx?ReportModuleID=" + strModuleID + "&ReportPath=" + strReportPath + "&ReportName =" + strReportName + "&ReportDatasetName=" + strReportDatasetName + "&strStoredProcedure=" + strStoredProcedure + "&paramName=" + strParamName + "&paramValue=" + strParamValue;

        ReportRadWindow(strDialog);
        return false;

    }
    if (_GrouporIndividual == 2) {
        fnShowMsg("");
        var ArrParameter = new Array();
        //var TagClicked = "SCHEDULECLICK";
        ArrParameter[0] = fnGetValue("_BranchID");
        ArrParameter[1] = _GroupID;
        ArrParameter[2] = fnGetValue('txtLoanSeries');
        //ArrParameter[3] = fnGetValue('strModuleID');
        strModuleID = "4501";

        var strReportName = "GetGroupContract";
        var strReportPath = "../RptFiles/SSRS/rdl_GetGroupContract.rdl"; // define the report path on the local server        
        var strReportDatasetName = "GetGroupContract"; // define the report dataset name
        var strStoredProcedure = "p_GetGroupContract"; // define the parameter for the report
        var strParamName = "OurBranchID|GroupID|LoanSeries"; // Parameter name for the report
        var strParamValue = ArrParameter[0] + "|" + ArrParameter[1] + "|" + ArrParameter[2]; // Parameter name for the report
        var strDialog = fnCheckNull(parentPage) + "../general/frmReportViewer.aspx?ReportModuleID=" + strModuleID + "&ReportPath=" + strReportPath + "&ReportName =" + strReportName + "&ReportDatasetName=" + strReportDatasetName + "&strStoredProcedure=" + strStoredProcedure + "&paramName=" + strParamName + "&paramValue=" + strParamValue;
        ReportRadWindow(strDialog);
        return false;
    }
    
}
function ReportRadWindow(strDialog) {
    var oWnd = window.radopen(strDialog);

    var browserWidth = $telerik.$(window).width();
    var browserHeight = $telerik.$(window).height();
    //oWnd.setSize(500, 700);
    //var _width = browserWidth * 0.47;


    // alert(browserWidth);

    var _width = 900;//browserWidth *  0.5;
    // alert(_width);
    var _height = browserHeight * 0.98;

    //if (_width > 500.00)
    // _width = 500.00;
    if (_height > 650.00)
        _height = 650.00;

    oWnd.setSize(_width, _height);
    oWnd._maxHeight = _height;
    oWnd._maxWidth = _width;
    oWnd._minHeight = _height;
    oWnd._minWidth = _width;
    oWnd._height = _height;
    oWnd._width = _width;
    oWnd._windowManager._maxHeight = _height;
    oWnd._windowManager._maxWidth = _width;
    oWnd._windowManager._minHeight = _height;
    oWnd._windowManager._minWidth = _width;
    oWnd._windowManager._height = _height;
    oWnd._windowManager._width = _width;

    oWnd.restore();
    oWnd.center();
    oWnd.set_visibleStatusbar(false);
    oWnd.close();
}
