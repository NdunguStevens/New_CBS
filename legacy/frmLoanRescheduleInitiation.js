var EventID = "NONE";
var dtLoanInitiationDetail = null;
var dtLoanInitiationBHS = null;
var dtLoanInitiationValidation = null;
var dtLoanInitiationGridDetails = null;
var dsMain;
var dsCopy;
var grid = null;
//var popupElement;
var IsGridDataModified = 0;
var BRDialogCode = 1;

function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoanRescheduleInitiation.Data_Load(UrlQueryString, DataLoad_CallBack);
}

function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);
    //popupElement = fnCreateElements(true, true, "fnReAssign");
    dsCopy = DS_LoanInitiationDetailCancel.getDS_LoanInitiationDetailCancel();
    dsMain = DS_LoanInitiationDetail.getDS_LoanInitiationDetail();
    fnEnableFields("btnView");
    fnSelectCombo("cboRepaymentFrequency");
    fnDisableFields("chkChangeTerm", "ChkChangeRate", "chkPostponeOverdueInstallments", "chkWithBreakPeriod", "cboRepaymentFrequency", "chkCollectInterestduringBreakPeriod");
    fnSetValue(BRtxtBranchID, fnGetValue("_BranchID"), fnGetValue("_BranchName"));
}
function fnbtnViewClick() {
    fnClearToNormal(BRtxtBranchID, BRtxtAccountID);
    var Common = ([new br_ctl_val([BRtxtBranchID], "1501", "T"),
                   new br_ctl_val([BRtxtClientID], "1595", "F")]);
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
        frmLoanRescheduleInitiation.btnViewClick(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), "4400", "NONE", fnGetValue("txtLoanSeries"), fnbtnView_CallBack);
        return false;
    }
    return false;
}
function fnbtnView_CallBack(response) {
    var dsLoanInitiationDetail = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnEnableFields("btnView");
        return false;
    }
    if (response.value.bResponse) {
        eval(dsLoanInitiationDetail);
        dtLoanInitiationDetail = _getTable("dt_LoanInitiationDetail", dsLoanInitiationDetail[0]);
        dtLoanInitiationBHS = _getTable("dt_LoanInitiationBHS", dsLoanInitiationDetail[0]);
        dtLoanInitiationGridDetails = _getTable("dt_LoanInitiationGridDetails", dsLoanInitiationDetail[0]);
        dtLoanInitiationValidation = _getTable("dt_LoanInitiationValidation", dsLoanInitiationDetail[0]);
        fnBindData();
        BindGrid(dtLoanInitiationGridDetails);
        fnBindBHSData();
        if (dtLoanInitiationBHS == null) {
            fnDisableFields('btnView');
            fnEnableFields('btnCancel');
            BRtxtBranchID.setDisable();
            BRtxtAccountID.setDisable();
            BRtxtClientID.setDisable();
            fnSetFocus('btnCancel');
            fnShowMsg('1011', 'Red', false);
            return false;
        }
        if (dtLoanInitiationGridDetails != null) {
            dsMain.t_LoanInitiationGridDetails.Rows = dtLoanInitiationGridDetails.Rows;
            if (dtLoanInitiationDetail.Rows[0].RescheduleStatusID == "PS")
                fnEnableFields('btnSupervise');
            fnCopy();
            fnCalculateAmount();
            fnBindGrid();
            fnDisableFields('btnView');
            fnEnableFields('btnEdit', 'btnDelete', 'btnCancel', 'btnNewSchedule');
            fnSetFocus('btnEdit');
        }
        else {
            fnDisableFields('btnView');
            fnEnableFields('btnAdd', 'btnCancel');
            fnSetFocus('btnAdd');
            fnShowMsg('440001', 'red', false);
        }
        BRtxtBranchID.setDisable();
        BRtxtAccountID.setDisable();
        BRtxtClientID.setDisable();
        fnEnableFields("btnSchedule", "btnPayment");
    }
    else {
        fnSetErrorColor(BRtxtAccountID);
        BRtxtAccountID.setFocus();
        fnEnableFields("btnView");
    }
}

function fnCalculateAmount() {
    var TotalActualAmount = 0, TotalProposedAmount = 0;
    for (var k = 0; k < dsMain.t_LoanInitiationGridDetails.Rows.length; k++) {
        if (dsMain.t_LoanInitiationGridDetails.Rows[k].ActualAmount != null && dsMain.t_LoanInitiationGridDetails.Rows[k].ComponentID != "ADVINST_RCD")
            TotalActualAmount = TotalActualAmount + parseFloat(dsMain.t_LoanInitiationGridDetails.Rows[k].ActualAmount);
        else
            TotalActualAmount = TotalActualAmount - parseFloat(dsMain.t_LoanInitiationGridDetails.Rows[k].ActualAmount);
        if (dsMain.t_LoanInitiationGridDetails.Rows[k].ProposedAmount != null && dsMain.t_LoanInitiationGridDetails.Rows[k].ComponentID != "CLIENT_PAYMENT" && dsMain.t_LoanInitiationGridDetails.Rows[k].ComponentID != "ADVINST_RCD")
            TotalProposedAmount = TotalProposedAmount + parseFloat(dsMain.t_LoanInitiationGridDetails.Rows[k].ProposedAmount);
        else
            TotalProposedAmount = TotalProposedAmount - parseFloat(dsMain.t_LoanInitiationGridDetails.Rows[k].ProposedAmount);
    }
    fnSetValue('txtOutstandingAmount', TotalActualAmount);
    fnSetValue('txtOutstandingAmount1', TotalProposedAmount);
}

function fnbtnProceedClick() {
    fnBtnDisable("PROCEED");
    frmLoanRescheduleInitiation.btnProceedClick(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue('txtLoanSeries'), "4400", "ADD", fnbtnProceed_CallBack);
    return false;
}

function fnbtnProceed_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnEnableFields('btnAdd');
        return false;
    }
    if (response.value.bResponse) {
        eval(res);
        dtLoanInitiationGridDetails = _getTable("dt_LoanInitiationGridDetails", res[0]);
        if (dtLoanInitiationGridDetails != null)
            dsMain.t_LoanInitiationGridDetails.Rows = dtLoanInitiationGridDetails.Rows;
        if (dtLoanInitiationGridDetails != null) {
            fnCalculateAmount();
            fnBindGrid();
            fnDisableFields('btnView', 'btnEdit', 'btnDelete');
            fnEnableFields('btnAlter', 'btnCancel', 'btnNewSchedule');
            fnSetFocus('btnAlter');
        }
        else {
            fnDisableFields('btnSave');
            fnShowMsg('1011', 'RED', false);
            fnSetFocus('btnCancel');
        }
    }
    else {
        fnEnableFields('btnProceed');
        fnDisableFields('btnSave');
        fnSetFocus('btnProceed');
    }
}

function fnBindGrid() {
    //    grid = new BRTable("LoanReschedule");
    //    var gridView = [["Component","260"],["ActualAmount","260"],["ProposedAmount","255"]];
    //    grid.SetData(dsMain.t_LoanInitiationGridDetails,gridView);
    //    grid.EnableSelection(true);
    //    grid.CallOnSelection=fnSelectRecord;
    //    grid.RegisterControlIndex([["txtComponent","Component"],["txtActualAmount","ActualAmount"],["txtProposedAmount","ProposedAmount"],["hdnIsEditable","IsEditable"]]);   //
    //    gE("DivGrid").innerHTML=grid; 
    //    grid.SetSelection(0);
    //    fnSelectRecord();
    updateGrid(dtLoanInitiationGridDetails, "RadGrid1");
    if (dtLoanInitiationGridDetails.Rows.length > 0) {
        OnRowSelection(MasterTable._dataSource[0]);
        row = MasterTable.get_dataItems()[0];
        row.set_selected(true);
        SelectedRow = row._dataItem;
    }
}
function OnRowSelection(SelectedRow) {
    if (dtLoanInitiationGridDetails != null && dtLoanInitiationGridDetails.Rows.length > 0) {
        fnSetValue("igtxttxtActualAmount", SelectedRow.ActualAmount);
        fnSetValue("igtxttxtProposedAmount", SelectedRow.ProposedAmount);
        fnSetValue("txtComponent", fnCheckNull(SelectedRow.ComponentID));
        fnSetValue("hdnIsEditable", SelectedRow.IsEditable);
    }
}
function fnSelectRecord() {
    fnShowMsg("");
    if (EventID != "NONE") {
        fnEnableFields('btnAlter');
        fnSetFocus('btnAlter');
    }
}
function fnbtnAlterClick() {
    if (ParseToBool(fnGetValue('hdnIsEditable')))
    {
        fnShowMsg("");
        grid.EnableSelection(false);
        fnDisableFields('btnAlter', 'btnSave');
        fnEnableFields('txtProposedAmount', 'btnUpdate', 'btnClear');
        fnSetFocus('txtProposedAmount');
    }
    else
        fnShowMsg('454004', 'RED', false);
    return false;
}
function fnbtnUpdateClick() {
    if (parseFloat(fnGetValue('txtActualAmount')) >= 0) {
        if (dsMain.t_LoanInitiationGridDetails.Rows[grid.SelectedIndex].ComponentID != "CLIENT_PAYMENT") {
            if (parseFloat(fnGetValue('txtProposedAmount')) > parseFloat(fnGetValue('txtActualAmount'))) {
                fnSetErrorColor('txtProposedAmount');
                fnShowMsg("440004", 'RED', false);
                fnSetFocus('txtProposedAmount');
                return false;
            }
        }
    }

    fnClearToNormal('txtProposedAmount');
    fnDisableFields('txtProposedAmount', 'btnUpdate', 'btnClear');
    for (var introw = 0; introw < dtLoanInitiationGridDetails.Rows.length; introw++) {
        if (dtLoanInitiationGridDetails.Rows[introw].ComponentID == fnGetValue("txtComponent")) {
            dsMain.t_LoanInitiationGridDetails.Rows[introw].ProposedAmount = fnCheckNull(fnGetValue('txtProposedAmount')) == "" ? 0 : parseFloat(fnGetValue('txtProposedAmount'));
        }
    }
    fnEnableFields('btnSave');
    fnCalculateAmount();
    fnBindGrid();
    fnEnableFields('btnAlter');
    fnSetFocus('btnAlter');
    IsGridDataModified = 1;
    return false;

    //if (parseFloat(fnGetValue('txtActualAmount')) >= 0) {
    //    if (dsMain.t_LoanInitiationGridDetails.Rows[grid.SelectedIndex].ComponentID != "CLIENT_PAYMENT") {
    //        if (parseFloat(fnGetValue('txtProposedAmount')) > parseFloat(fnGetValue('txtActualAmount'))) {
    //            fnSetErrorColor('txtProposedAmount');
    //            fnShowMsg("440004", 'RED', false);
    //            fnSetFocus('txtProposedAmount');
    //            return false;
    //        }
    //    }
    //}
    //fnClearToNormal('txtProposedAmount');
    //fnDisableFields('txtProposedAmount', 'btnUpdate', 'btnClear');
    //dsMain.t_LoanInitiationGridDetails.Rows[grid.SelectedIndex].ProposedAmount = fnCheckNull(fnGetValue('txtProposedAmount')) == "" ? 0 : parseFloat(fnGetValue('txtProposedAmount'));
    //fnEnableFields('btnSave');
    //fnCalculateAmount();
    //fnBindGrid();
    //fnEnableFields('btnAlter');
    //fnSetFocus('btnAlter');
    //IsGridDataModified = 1;
    //return false;
}
function fnbtnClearClick() {
    if (EventID == "EDIT" || EventID == "ADD") {
        BRDialog(1, "1100", null, function (confirm) {
            if (confirm) {
                fnClearToNormal('txtProposedAmount');
                fnDisableFields('txtProposedAmount', 'btnUpdate', 'btnClear');
                grid.SetSelection(0);
                fnSelectRecord();
                grid.EnableSelection(true);
                fnEnableFields('btnAlter', 'btnSave');
                fnSetFocus('btnAlter');
            }
        });
        
    }
    return false;
}
function fnRecoverValue() {
    for (var i = 0; i < dsMain.t_LoanInitiationGridDetails.Rows.length; i++) {
        if (dsMain.t_LoanInitiationGridDetails.Rows[i].SLNo == dsCopy.t_LoanInitiationGridDetails.Rows[i].SLNo) {
            dsMain.t_LoanInitiationGridDetails.Rows[i].ActualAmount = dsCopy.t_LoanInitiationGridDetails.Rows[i].ActualAmount;
            dsMain.t_LoanInitiationGridDetails.Rows[i].ProposedAmount = dsCopy.t_LoanInitiationGridDetails.Rows[i].ProposedAmount;
        }
    }
}
function fnbtnCancelClick(choice) {
    BRDialogCode = 1;
    if (EventID.toUpperCase() == "EDIT") {
        if (BRDialogCode == 1) {
            if (typeof choice == 'undefined' || choice == null) {
                BRDialog(1, "1100", null, fnbtnCancelClick);
                BRDialogCode = 1;
                return;
            } else {
                choice = fnCheckNull(choice);
                if (choice != true) {
                    BRDialogCode = 1;
                    return false;
                }
            }
        }
                fnShowMsg(null, null, false);
                fnUserRights("NONE");
                fnClearToNormal("txtTerm", "txtTerm1", "txtProposedInterestRate", "txtProposedAmount", "txtRescheduleStartDate", "cboRescheduleTermType", "txtFromInstallmentNo", "cboRepaymentFrequency");
                fnDisableFields('btnSave', 'txtProposedAmount', 'btnAlter', 'btnUpdate', 'btnClear', 'btnProceed', 'chkChangeTerm', 'ChkChangeRate',
                'chkWithBreakPeriod', 'chkCollectInterestduringBreakPeriod', 'txtTerm', 'txtRescheduleStartDate', 'cboRescheduleTermType', 'cboRepaymentFrequency', 'txtTerm1', 'chkPostponeOverdueInstallments', 'txtFromInstallmentNo', 'txtProposedInterestRate');
                fnRecoverValue();
                //fnBindData();            
                BindGrid(dtLoanInitiationGridDetails);
                fnCalculateAmount();
                fnBindGrid();
                fnEnableFields('btnEdit', 'btnDelete', "btnPayment", "btnSchedule");
                fnSetFocus('btnEdit');
                IsGridDataModified = 0;
                if (dtLoanInitiationDetail.Rows[0].RescheduleStatusID == "PS")
                    fnEnableFields('btnSupervise');
                   
    }
    else {
        if (EventID.toUpperCase() == "ADD") {
            if (BRDialogCode == 1) {
                if (typeof choice == 'undefined' || choice == null) {
                    BRDialog(1, "1100", null, fnbtnCancelClick);
                    BRDialogCode = 1;
                    return;
                } else {
                    choice = fnCheckNull(choice);
                    if (choice != true) {
                        BRDialogCode = 1;
                        return false;
                    }
                }
            }
            
        }
        fnUserRights("NONE");
        IsGridDataModified = 0;
        fnClearControls();
        fnShowMsg(null, null, false);
    }
    return false;
}

function fnbtnSaveClick() {
    if (EventID.toUpperCase() == "ADD" || EventID.toUpperCase() == "EDIT") {
        if (fnGetControl('btnProceed').disabled == false) {
            fnShowMsg("440005", "Red", false);
            return false;
        }
        if (fnIsValid() == false)
            return false;
        if (OnRescheduleTermBlur() == false)
            return false;
        if (OnBreakPeriodTermBlur() == false)
            return false;
        dsMain.t_LoanInitiationDetail = dtLoanInitiationDetail;
        dsMain.t_LoanInitiationDetail.Rows[0].IsChangeTerm = fnGetValue("chkChangeTerm");
        dsMain.t_LoanInitiationDetail.Rows[0].IsRateofIntChange = fnGetValue("ChkChangeRate");
        dsMain.t_LoanInitiationDetail.Rows[0].ProposedInterestRate = fnGetValue("txtProposedInterestRate");
        dsMain.t_LoanInitiationDetail.Rows[0].FromInstNo = fnGetValue("txtFromInstallmentNo");
        dsMain.t_LoanInitiationDetail.Rows[0].IsPostponeDueInst = fnGetValue("chkPostponeOverdueInstallments");
        dsMain.t_LoanInitiationDetail.Rows[0].IsBrokenPeriod = fnGetValue("chkWithBreakPeriod");
        dsMain.t_LoanInitiationDetail.Rows[0].CollectInterestduringBreakPeriod = fnGetValue("chkCollectInterestduringBreakPeriod");
        dsMain.t_LoanInitiationDetail.Rows[0].BrokenTerm = fnGetValue("txtTerm");
        dsMain.t_LoanInitiationDetail.Rows[0].RescheduleStartDate = fnGetUIDate("txtRescheduleStartDate");
        dsMain.t_LoanInitiationDetail.Rows[0].TermExtendReduceID = fnGetValue("cboRescheduleTermType");
        dsMain.t_LoanInitiationDetail.Rows[0].RepaymentFrequencyID = fnGetValue("cboRepaymentFrequency");
        dsMain.t_LoanInitiationDetail.Rows[0].ExtRedTerm = fnGetValue("txtTerm1");
        dsMain.t_LoanInitiationDetail.Rows[0].ProposedTerm = fnCheckNull(fnGetValue("txtProposedTerm")) == "" ? dtLoanInitiationBHS.Rows[0].BalanceTerm : fnGetValue("txtProposedTerm");
        dsMain.t_LoanInitiationDetail.Rows[0].PayInterest = fnGetValue("chkPayInterest");
        dsMain.t_LoanInitiationDetail.Rows[0].PayPenalty = fnGetValue("chkPayPenalty");
        //dsMain.t_LoanInitiationDetail.Rows[0].ProposedTerm = "";
        dsMain.t_LoanInitiationDetail.Rows[0].ModuleID = "4400";
        if (EventID.toUpperCase() == "ADD") {
            dsMain.t_LoanInitiationDetail.Rows[0].CreatedBy = fnGetValue("_OperatorID");
            dsMain.t_LoanInitiationDetail.Rows[0].UpdateCount = "1";
            //dsMain.t_LoanInitiationDetail.Rows[0].CreatedOn = formatDateString(WorkingDate);
        }
        if (EventID.toUpperCase() == "EDIT") {
            dsMain.t_LoanInitiationDetail.Rows[0].ModifiedBy = fnGetValue("_OperatorID");
            dsMain.t_LoanInitiationDetail.Rows[0].UpdateCount = fnGetValue("hdnUpdateCount");
            //dsMain.t_LoanInitiationDetail.Rows[0].ModifiedOn  = formatDateString(WorkingDate);
        }
        if (fnGetValue("hdnIsSupervision") == "1")
            dsMain.t_LoanInitiationDetail.Rows[0].RescheduleStatusID = "PS";
        else {
            if (IsGridDataModified == 1 && (EventID == "ADD" || EventID == "EDIT"))
                dsMain.t_LoanInitiationDetail.Rows[0].RescheduleStatusID = "PS";
            else {
                if (dtLoanInitiationBHS.Rows[0].LoanStatusID == "PS") {
                    dsMain.t_LoanInitiationDetail.Rows[0].RescheduleStatusID = "PS";
                }
                else {
                    dsMain.t_LoanInitiationDetail.Rows[0].RescheduleStatusID = "RP";
                }
            }
        }
    }
    fnBtnDisable("SAVE");
    frmLoanRescheduleInitiation.btnSaveClick(PassToAjax(dsMain), EventID, fnbtnSave_CallBack);
    return false;
}

function fnbtnSave_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        if (EventID.toUpperCase() == "DELETE")
            fnEnableFields('btnDelete');
        else
            fnEnableFields('btnSave');
        return false;
    }
    if (response.value.bResponse) {
        switch (EventID.toUpperCase()) {
            case "ADD":
                if (fnGetValue("hdnIsSupervision") == "1" || IsGridDataModified == 1) {
                    fnShowMsg('1020', 'blue', false);
                }
                if (fnGetValue("hdnIsSupervision") == "0" && IsGridDataModified == 0) {
                    fnShowMsg('1021', 'blue', false);
                }
                IsGridDataModified = 0;
                break;
            case "EDIT":
                if (fnGetValue("hdnIsSupervision") == "1" || IsGridDataModified == 1) {
                    fnShowMsg('1020', 'blue', false);
                }
                else {
                    if (dtLoanInitiationBHS.Rows[0].LoanStatusID == "FS") {
                        fnShowMsg('1020', 'blue', false);
                    }
                    else {
                        fnShowMsg('1021', 'blue', false);
                    }
                }
                IsGridDataModified = 0;
                break;
            case "DELETE": fnShowMsg('1031', 'blue', false);
                break;
            case "SUPERVISE": fnShowMsg('3300', 'blue', false);
                break;
        }
        fnClearControls();
        EventID = "NONE";
    }
    else {
        if (EventID.toUpperCase() == "DELETE")
            fnEnableFields('btnDelete');
        else
            fnEnableFields('btnSave');
    }
}

function fnbtnSuperviseClick() {
    fnUserRights("SUPERVISE");
    return false;
}

function fnSuperVise() {
    if (dtLoanInitiationDetail.Rows[0].CreatedBy.toUpperCase() == fnGetValue('_OperatorID').toUpperCase()) {
        fnShowMsg("454003", 'RED', false);
        fnBtnEnable("SUPERVISE");
        return false;
    }
    else {
        EventID = "SUPERVISE";
        fnbtnSaveClick();
    }
}

function fnBindData() {
    if (dtLoanInitiationDetail != null && dtLoanInitiationDetail.Rows.length > 0) {
        var dtLoanDetailBind = dtLoanInitiationDetail.Rows[0];
        fnSetValue(BRtxtBranchID, dtLoanDetailBind.OurBranchID, dtLoanDetailBind.BranchName);
        fnSetValue(BRtxtAccountID, dtLoanDetailBind.AccountID, dtLoanDetailBind.AccountName);
        fnSetValue(BRtxtClientID, dtLoanDetailBind.ClientID, dtLoanDetailBind.ClientName);
        fnSetValue("txtLoanSeries", dtLoanDetailBind.LoanSeries);
        fnSetValue("txtFromInstallmentNo", dtLoanDetailBind.FromInstNo);
        fnSetValue("chkChangeTerm", dtLoanDetailBind.IsChangeTerm);
        fnSetValue("ChkChangeRate", dtLoanDetailBind.IsRateofIntChange);
        if (dtLoanInitiationGridDetails != null) {
            fnSetValue("hdnUpdateCount", dtLoanDetailBind.UpdateCount);
            fnSetValue("chkChangeTerm", dtLoanDetailBind.IsChangeTerm);
            fnSetValue("ChkChangeRate", dtLoanDetailBind.IsRateofIntChange);
            fnSetValue("txtProposedInterestRate", dtLoanDetailBind.ProposedInterestRate);
            fnSetValue("chkPostponeOverdueInstallments", dtLoanDetailBind.IsPostponeDueInst);
            fnSetValue("chkWithBreakPeriod", dtLoanDetailBind.IsBrokenPeriod);
            fnSetValue("chkCollectInterestduringBreakPeriod", dtLoanDetailBind.CollectInterestduringBreakPeriod);
            fnSetValue("txtTerm", dtLoanDetailBind.BrokenTerm);
            fnSetUIDate("txtRescheduleStartDate", dtLoanDetailBind.RescheduleStartDate);
            fnSetValue("cboRescheduleTermType", dtLoanDetailBind.TermExtendReduceID);
            fnSetValue("cboRepaymentFrequency", dtLoanDetailBind.RepaymentFrequencyID);
            fnSetValue("txtTerm1", dtLoanDetailBind.ExtRedTerm);
            fnSetValue("txtProposedTerm", dtLoanDetailBind.ProposedTerm);
            fnSetValue("hdnUpdateCount", dtLoanDetailBind.UpdateCount);

            fnSetValue("chkPayInterest", dtLoanDetailBind.PayInterest);
            fnSetValue("chkPayPenalty", dtLoanDetailBind.PayPenalty);
        }
    }
}

function fnBindBHSData() {
    if (dtLoanInitiationBHS != null && dtLoanInitiationBHS.Rows.length > 0) {
        var dtBindBHS = dtLoanInitiationBHS.Rows[0];
        fnSetValue("txtLoanAmount", dtBindBHS.LoanAmount);
        fnSetValue("lblCurrency", dtBindBHS.CurrencyID);
        fnSetValue("txtOutstandingPrincipal", dtBindBHS.OutstandingPrincipal);
        fnSetValue("txtTotalTerm", dtBindBHS.TotalTerm);
        fnSetValue("lblTotalTermvalue", dtBindBHS.TermType);
        fnSetValue("txtProductID", dtBindBHS.ProductID);
        fnSetValue("txtOverduePrincipal", dtBindBHS.OverDuePrincipal);
        fnSetValue("txtBalanceTerm", dtBindBHS.BalanceTerm);
        fnSetValue("lblBalanceTermValue", dtBindBHS.TermType);
        fnSetValue("txtMaturityDate", fnSetGridDate(dtBindBHS.MaturityDate));
        fnSetValue("txtOverdueInterest", dtBindBHS.OverDueInterest);
        fnSetValue("txtStatus", dtBindBHS.LoanStatus);
    }
}
function fnCopy() {
    for (var i = 0; i < dsMain.t_LoanInitiationGridDetails.Rows.length; i++) {
        dsCopy.t_LoanInitiationGridDetails.Rows[i] = new DS_LoanInitiationDetailCancel.DR_LoanInitiationGridDetails();
        dsCopy.t_LoanInitiationGridDetails.Rows[i].SLNo = dsMain.t_LoanInitiationGridDetails.Rows[i].SLNo;
        dsCopy.t_LoanInitiationGridDetails.Rows[i].Component = dsMain.t_LoanInitiationGridDetails.Rows[i].Component;
        dsCopy.t_LoanInitiationGridDetails.Rows[i].ComponentID = dsMain.t_LoanInitiationGridDetails.Rows[i].ComponentID;
        dsCopy.t_LoanInitiationGridDetails.Rows[i].ActualAmount = dsMain.t_LoanInitiationGridDetails.Rows[i].ActualAmount;
        dsCopy.t_LoanInitiationGridDetails.Rows[i].ProposedAmount = dsMain.t_LoanInitiationGridDetails.Rows[i].ProposedAmount;
    }
}
function fnClearControls() {
    WorkingDate = GlobalWorkingDate;
    fnClearToNormal("txtTerm", "txtTerm1", "txtProposedInterestRate", "txtProposedAmount", "txtRescheduleStartDate", "cboRescheduleTermType", "txtFromInstallmentNo", "cboRepaymentFrequency");
    fnSetValue(BRtxtBranchID, fnGetValue("_BranchID"), fnGetValue("_BranchName"));
    BRtxtBranchID.setEnable();
    fnSetValue(BRtxtAccountID, "", "");
    BRtxtAccountID.setEnable();
    BRtxtAccountID.setFocus();
    fnSetValue(BRtxtClientID, "", "");
    BRtxtClientID.setEnable();
    fnSetFieldsToEmptyValue("txtStatus");
    fnClearTextBox("txtLoanSeries", "txtProposedInterestRate", "txtFromInstallmentNo", "txtTerm", "txtTerm1",
    "txtProposedTerm", "txtComponent", "txtActualAmount", "txtProposedAmount", "txtOutstandingAmount",
    "txtOutstandingAmount1", "txtLoanAmount", "txtOutstandingPrincipal", "txtTotalTerm", "txtProductID", "txtOverduePrincipal",
    "txtBalanceTerm", "txtMaturityDate", "txtOverdueInterest");
    fnClearDate("txtRescheduleStartDate");
    fnSelectCombo("cboRescheduleTermType");
    fnSelectCombo("cboRepaymentFrequency");
    //gE('DivGrid').innerHTML="";
    if (dtLoanInitiationGridDetails != null) {
        dtLoanInitiationGridDetails.Rows.length = 0;
        fnBindGrid();
    }
    gE('lblCurrency').innerHTML = "";
    gE('lblTotalTermvalue').innerHTML = "";
    gE('lblBalanceTermValue').innerHTML = "";
    fnSetValue("chkChangeTerm", false);
    fnSetValue("ChkChangeRate", false);
    fnSetValue("chkPostponeOverdueInstallments", false);
    fnSetValue("chkWithBreakPeriod", false);
    fnDisableFields("chkChangeTerm", "ChkChangeRate", "chkPostponeOverdueInstallments", 'chkWithBreakPeriod','chkCollectInterestduringBreakPeriod',
    'btnAdd', 'btnEdit', 'btnDelete', 'btnClear', 'btnSave', 'btnCancel', 'btnSchedule', 'btnNewSchedule', 'btnPayment',
    'btnSupervise', 'btnAlter', 'btnUpdate', 'btnProceed', 'cboRescheduleTermType', 'cboRepaymentFrequency', 'txtRescheduleStartDate');
    fnEnableFields("btnView");
}
function txtBranchID_KeyDown(oEdit, newText, oEvent) {
    if (BRtxtBranchID.IDControl_ID.Element.disabled == false) {
        BRtxtBranchID.setControlStatusToFalse();
        if (newText != 113)
            return;
        BRtxtBranchID.BrModule = "BranchID";
        BRtxtBranchID.F2KeyHelp();
        if (BRtxtBranchID.IsSearchCalled) {
            fnSetValue(BRtxtClientID, "", "");
            fnSetValue(BRtxtAccountID, "", "");
            return false;
        }
    }
}
function txtBranchID_GetDescription(oEdit, newText, oEvent) {
    if (BRtxtBranchID.getValue() == "") {
        BRtxtBranchID.setDescription("");
        fnSetValue(BRtxtClientID, "", "");
        fnSetValue(BRtxtAccountID, "", "");
        return false;
    }
    if (!BRtxtBranchID.checkValidControl()) {
        fnSetValue(BRtxtClientID, "", "");
        fnSetValue(BRtxtAccountID, "", "");
        gE('lblMessage').innerHTML = "";
        BRtxtBranchID.ControlType = "BranchID";
        var ret = BRtxtBranchID.GetDescription();
        if (gE('lblMessage').innerHTML != "") {
            fnSetErrorColor(BRtxtBranchID);
            BRtxtBranchID.setFocus();
            return false;
        }
        if (ret) {
            fnShowMsg(null, null, false);
            fnClearToNormal(BRtxtBranchID);
        }
        else {
            if (BRtxtBranchID.getValue() != "") {
                fnShowMsg("1501", "Red", false);
                fnSetErrorColor(BRtxtBranchID);
                BRtxtBranchID.setFocus();
                return false;
            }
        }
        gE('lblMessage').innerHTML = "";
        var response = frmLoanRescheduleInitiation.GetBranchDetails("L", BRtxtBranchID.getValue());
        var res = GetAJAXRespVal(response);
        if (response.value == null) {
            fnShowMsg("1305", 'Red', false);
            return false;
        }
        if (response.value.bResponse) {
            eval(res);
            if (!isValidBranch) {
                BRtxtBranchID.setDescription("");
                fnShowMsg("1501", "Red", false);
                fnSetErrorColor(BRtxtBranchID);
                BRtxtBranchID.setFocus();
                return false;
            }
            else {
                fnShowMsg("");
                fnClearToNormal(BRtxtBranchID);
                WorkingDate = LWorkingDate;
            }
        }
    }
}
function txtClientID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtClientID.IDControl_ID.Element.disabled == false) {
        BRtxtClientID.setControlStatusToFalse();
        if (oNewText == 113) {
            BRtxtClientID.BrModule = "ClientAccountID";
            if (BRtxtBranchID.getValue() == "") {
                fnShowMsg("1501", "Red", false);
                return false;
            }
            var advFilter = new Array();
            advFilter[0] = "ProductTypeID ='LN'";
            if (fnCheckNull(BRtxtBranchID.getDescription()) != "")
                advFilter[1] = "OurBranchID=\'" + BRtxtBranchID.getValue() + "\'";
            BRtxtClientID.F2KeyHelp(advFilter);
            return false;
        }
    }
}

function txtClientID_GetDescription(oEdit, oNewText, oEvent) {
    if (BRtxtClientID.getValue() == "") {
        BRtxtClientID.setDescription("");
        fnClearToNormal(BRtxtClientID);
        return false;
    }
    if (BRtxtBranchID.getValue() == "") {
        fnShowMsg("1501", "Red", false);
        return false;
    }

    if (!BRtxtClientID.checkValidControl()) {
        BRtxtClientID.BranchID = fnTrim(BRtxtBranchID.getValue());
        BRtxtClientID.ControlType = "ClientAccountID";
        var advFilter = new Array();
        advFilter[0] = "ProductTypeID ='LN'";
        if (fnCheckNull(BRtxtBranchID.getDescription()) != "")
            advFilter[1] = "OurBranchID=\'" + BRtxtBranchID.getValue() + "\'";
        gE('lblMessage').innerHTML = "";
        var ret = BRtxtClientID.GetDescription(advFilter);
        if (gE('lblMessage').innerHTML != "") {
            fnSetErrorColor(BRtxtClientID);
            BRtxtClientID.setFocus();
            fnClearImage();
            return false;
        }
        if (ret) {
            fnClearToNormal(BRtxtClientID);
            fnShowMsg(null, null, false);
        }
        else {
            fnSetErrorColor(BRtxtClientID);
            fnShowMsg('1595', 'red', false);
            BRtxtClientID.setFocus();
        }
    }
}
function txtAccountID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtAccountID.IDControl_ID.Element.disabled == false) {
        if (BRtxtAccountID.getValue() == "") {
            BRtxtAccountID.setDescription("");
        }
        BRtxtAccountID.setControlStatusToFalse();
        if (oNewText == 113) {
            fnShowMsg(null, null, false);
            var Common = [new br_ctl_val([BRtxtBranchID], "1501", "T")];
            if (fnDoValidate(Common) == false)
                return false;
            var advFilter = new Array();
            advFilter[0] = "OurBranchID=\'" + fnTrim(BRtxtBranchID.getValue()) + "\'";
            advFilter[1] = "LoanStatusID IN('A','N')";
            //advFilter[1]=  "ProductTypeID ='LN'";  
            // advFilter[2]=  "AccountStatusID='AA'";      
            if (BRtxtClientID.getDescription() != "")
                advFilter[2] = "ClientID=\'" + fnTrim(BRtxtClientID.getValue()) + "\'";
            BRtxtAccountID.BrModule = "LoanID";
            BRtxtAccountID.F2KeyHelp(advFilter);
            return false;
        }
    }
}
function fnUserRights(strEvent) {
    EventID = strEvent;
    fnBtnDisable(EventID);
    frmLoanRescheduleInitiation.UserRights(EventID, BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanSeries"), fnRights_CallBack);
    return false;
}
function fnRights_CallBack(response) {
    
    var choice;
    var res = GetAJAXRespVal(response);

    if (response == null || response == false || response == true) {
        choice = response;
        response = callBackResponse;
    }
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable(EventID);
        EventID = "NONE";
        return false;
    }
    if (response.value.bResponse) {
        switch (EventID.toUpperCase()) {
            case "ADD":
                fnDisableFields('btnSupervise', "btnAdd", "btnEdit", "btnDelete", "btnNewSchedule");
                fnEnableFields("btnSave", "btnCancel", "ChkChangeRate", "chkChangeTerm", "btnProceed", "btnPayment", "btnSchedule", "txtRescheduleStartDate");
                fnChkChangeRate();
                fnChkChangeTerm();
                fnGetControl("ChkChangeRate").focus();
                // gE("chkChangeTerm").focus();
                EventID = "ADD";
                break;
            case "EDIT":
                fnDisableFields('btnSupervise', 'btnView', 'btnAdd', 'btnEdit', 'btnUpdate', "btnClear", "btnDelete");
                fnEnableFields('btnAlter', 'btnSave', 'btnCancel', "ChkChangeRate", "btnPayment", "btnSchedule", "btnNewSchedule", "txtRescheduleStartDate");
                fnChkChangeRate();
                fnChkChangeTerm();
                fnOnComboChange();
                //fnSetFocus("chkChangeTerm");
                EventID = "EDIT";
                break;
            case "DELETE":
                EventID = "DELETE";
                if (BRDialogCode == 1) {
                    if (typeof choice == 'undefined' || choice == null) {
                        BRDialog(1, "1110", null, fnRights_CallBack);
                        BRDialogCode = 1;
                        return;
                    } else {
                        choice = fnCheckNull(choice);
                        if (choice != true) {
                            BRDialogCode = 1;
                            fnBtnEnable("DELETE");
                            choice = null;
                            return false;
                        }
                    }
                }
                //BRDialog(1, "1100", null, function (confirm) {

                //    if (BRDialog(1, '1110') == true)
                //        fnbtnSaveClick();
                //    else
                //        fnBtnEnable("DELETE");
                //});
                fnbtnSaveClick();
                break;
            case "SUPERVISE":
                fnSuperVise();
                EventID = "SUPERVISE";
                break;
            case "NONE":
                EventID = "NONE";
                break;
        }
    }
    else {
        fnBtnEnable(EventID);
        EventID = "NONE";
    }
}
function fnIsValid() {
    var Common = [new br_ctl_val("txtRescheduleStartDate", ["440011", "440002"], "T", "D", 1, WorkingDate)];
    if (fnDoValidate(Common) == false)
        return false;
    if (EventID == "ADD") {
        if (fnCheckNull(dtLoanInitiationDetail.Rows[0].FromInstNo) != "") {
            if (fnGetValue("txtFromInstallmentNo") < dtLoanInitiationDetail.Rows[0].FromInstNo) {
                fnShowMsg("440010", "Red", false, dtLoanInitiationDetail.Rows[0].FromInstNo);
                fnSetErrorColor("txtFromInstallmentNo");
                fnSetFocus("txtFromInstallmentNo");
                return false;
            }
        }
        else {
            if (fnGetValue("txtFromInstallmentNo") == 0) {
                fnShowMsg("440010", "Red", false, 0);
                fnSetErrorColor("txtFromInstallmentNo");
                fnSetFocus("txtFromInstallmentNo");
                return false;
            }
        }
    }
    if (fnGetValue("ChkChangeRate") == true) {
        if (fnCheckNull(fnGetValue("txtProposedInterestRate")) == "" || parseFloat(fnGetValue("txtProposedInterestRate")) == "0") {
            fnShowMsg("440209", "Red", false);
            fnSetErrorColor("txtProposedInterestRate");
            fnSetFocus("txtProposedInterestRate");
            return false;
        }
    }
    if (parseFloat(fnGetValue("txtProposedInterestRate")) > 100) {
        fnShowMsg("440009", "Red", false);
        fnSetErrorColor("txtProposedInterestRate");
        fnSetFocus("txtProposedInterestRate");
        return false;
    }
    if (fnGetNum(fnGetValue("txtTerm")) != parseFloat(dtLoanInitiationValidation.Rows[0].MaxBreakPeriod) && fnGetNum(fnGetValue("txtTerm")) != 0) {
        if (fnGetDateObject('txtRescheduleStartDate') - fnGetDateObject("WebGridDate") > 0) {
            fnShowMsg("440012", "Red", false, fnSetGridDate(fnGetDateObject("WebGridDate")));
            fnSetErrorColor("txtRescheduleStartDate");
            fnSetFocus("txtRescheduleStartDate");
            return false;
        }
    }
    else {
        if (fnGetDateObject('txtRescheduleStartDate') - fnGetJSDateObject(dtLoanInitiationValidation.Rows[0].BreakPeriod) > 0) {
            fnShowMsg("440012", "Red", false, fnSetGridDate(fnGetJSDateObject(dtLoanInitiationValidation.Rows[0].BreakPeriod)));
            fnSetErrorColor("txtRescheduleStartDate");
            fnSetFocus("txtRescheduleStartDate");
            return false;
        }
    }
    return true;
}
function fnGetNum(ctrlValue) {
    return parseFloat(fnCheckNull(ctrlValue) == "" ? 0 : fnCheckNull(ctrlValue));
}
function fnOnComboChange() {
    fnSetFieldsToEmptyValue("txtTerm1");
    fnClearToNormal("txtTerm1");
    if (fnGetValue("cboRescheduleTermType") == "EXT") {
        // fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm")));
        if (!ParseToBool(dtLoanInitiationValidation.Rows[0].CanExtTermOnReschedule)) {
            fnSelectCombo("cboRescheduleTermType");
            fnShowMsg("440003", "Red", false);
            fnDisableFields("txtTerm1");
            return false;
        }
        else {
            fnShowMsg("");
            fnEnableFields("txtTerm1");
        }
    }
    else if (fnGetValue("cboRescheduleTermType") == "RED") {
        fnEnableFields("txtTerm1");
        fnShowMsg("");
        //fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm")));
    }
    else {
        fnClearTextBox("txtTerm1");
        //fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm")));
    }
    if (EventID == "EDIT")
        fnSetValue("txtTerm1", dtLoanInitiationDetail.Rows[0].ExtRedTerm);
    if (dtLoanInitiationValidation.Rows[0].MaxBreakPeriod == 0) {
        fnClearTextBox("txtTerm");
        fnEnableFields("txtTerm");
    }
    if (dtLoanInitiationValidation.Rows[0].MaxExtendableTerm == 0) {
        fnClearTextBox("txtTerm1");
        fnEnableFields("txtTerm1");
    }
}
function OnBreakPeriodTermBlur() {
    fnShowMsg("");
    fnClearToNormal("txtTerm");
    if (fnGetValue("txtTerm") != "") {
        if (dtLoanInitiationValidation.Rows[0].MaxBreakPeriod != 0) {
            if (parseFloat(fnGetValue("txtTerm")) != 0) {
                if (parseFloat(fnGetValue("txtTerm")) > parseFloat(dtLoanInitiationValidation.Rows[0].MaxBreakPeriod)) {
                    fnShowMsg("440006", "Red", false, dtLoanInitiationValidation.Rows[0].MaxBreakPeriod);
                    fnSetErrorColor("txtTerm");
                    fnSetFocus("txtTerm");
                    return false;
                }
                else {
                    if (parseFloat(fnGetValue("txtTerm")) != parseFloat(dtLoanInitiationValidation.Rows[0].MaxBreakPeriod)) {
                        frmLoanRescheduleInitiation.CalculateRescheduleDate(dtLoanInitiationValidation.Rows[0].BreakPeriod, parseFloat(fnGetValue("txtTerm")), dtLoanInitiationBHS.Rows[0].PeriodTypeID, AddDate_CallBack);
                    }
                }
            }
            else {
                fnShowMsg("660008", "Red", false);
                fnSetErrorColor("txtTerm");
                fnSetFocus("txtTerm");
                return false;
            }
        }
        else
            fnClearTextBox("txtTerm");
    }
    if (fnGetValue("cboRescheduleTermType") != null) {
        switch (fnGetValue("cboRescheduleTermType").toUpperCase()) {
            case "EXT":
                //fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm"))+ fnCheckNum(fnGetValue("txtTerm1")));
                break;
            case "RED":
                //fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm"))- fnCheckNum(fnGetValue("txtTerm1")));
                break;
        }
    }
    //else
    //fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm")));                
}
function OnRescheduleTermBlur() {
    fnShowMsg("");
    fnClearToNormal("txtTerm1");
    if (fnGetValue("txtTerm1") != "") {
        if (dtLoanInitiationValidation.Rows[0].MaxExtendableTerm != 0) {
            if (parseFloat(fnGetValue("txtTerm1")) != 0) {
                if (parseFloat(fnGetValue("txtTerm1")) > parseFloat(dtLoanInitiationValidation.Rows[0].MaxExtendableTerm)) {
                    fnShowMsg("440006", "Red", false, dtLoanInitiationValidation.Rows[0].MaxExtendableTerm);
                    fnSetErrorColor("txtTerm1");
                    fnSetFocus("txtTerm1");
                    return false;
                }
            }
            else {
                fnShowMsg("660008", "Red", false);
                fnSetErrorColor("txtTerm1");
                fnSetFocus("txtTerm1");
                return false;
            }
        }
        else
            fnClearTextBox("txtTerm1");
    }
    if (fnGetValue("cboRescheduleTermType") != null) {
        switch (fnGetValue("cboRescheduleTermType").toUpperCase()) {
            case "EXT":
                //fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm"))+ fnCheckNum(fnGetValue("txtTerm1")));
                break;
            case "RED":
                //fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm"))- fnCheckNum(fnGetValue("txtTerm1")));
                break;
        }
    }
    else
        // fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm")));        

        return true;
}

function AddDate_CallBack(response) {
    var ResDate = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        return false;
    }
    if (response.value.bResponse) {
        eval(ResDate);
        fnSetUIDate("WebGridDate", RescheduleStartDate);
    }

}

function fnCheckNum(ctrlValue) {
    return parseFloat(fnCheckNull(ctrlValue) == "" ? 0 : fnCheckNull(ctrlValue));
}
function fnChkBreakPeriod() {
    if (fnGetValue('chkWithBreakPeriod') == true)
        fnEnableFields("txtTerm", "chkCollectInterestduringBreakPeriod");
    else {
        //fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) - fnCheckNum(fnGetValue("txtTerm1")));
        fnClearTextBox("txtTerm","chkCollectInterestduringBreakPeriod");
        fnSetValue("chkCollectInterestduringBreakPeriod", false);
    }
}
function fnChkChangeTerm() {
    if (fnGetValue('chkChangeTerm') == true) {
        fnEnableFields("txtFromInstallmentNo", "chkPostponeOverdueInstallments", "chkWithBreakPeriod", "txtTerm",
        "cboRescheduleTermType", "txtTerm1", "cboRepaymentFrequency", "chkCollectInterestduringBreakPeriod");
        if (!ParseToBool(dtLoanInitiationValidation.Rows[0].AllowInstPostpone)) {
            fnSetValue("chkPostponeOverdueInstallments", false);
            fnDisableFields("chkPostponeOverdueInstallments");
        }
        fnChkBreakPeriod();
        if (dtLoanInitiationValidation.Rows[0].MaxBreakPeriod == 0) {
            fnDisableFields("chkWithBreakPeriod", "txtTerm", "chkCollectInterestduringBreakPeriod");
        }
    }
    else {
        fnClearTextBox("txtTerm", "txtTerm1", "txtProposedTerm");
        if (EventID == "ADD")
            fnClearDate("txtRescheduleStartDate");
        fnSelectCombo("cboRescheduleTermType");
        fnSelectCombo("cboRepaymentFrequency");
        fnSetValue("chkPostponeOverdueInstallments", false);
        fnSetValue("chkWithBreakPeriod", false);
        fnSetValue("chkCollectInterestduringBreakPeriod", false);
        fnDisableFields("txtFromInstallmentNo", "chkPostponeOverdueInstallments", "chkWithBreakPeriod", "chkCollectInterestduringBreakPeriod", "cboRescheduleTermType", "cboRepaymentFrequency");
    }
}
function fnChkChangeRate() {
    if (fnGetValue('ChkChangeRate') == true)
        fnEnableFields("txtProposedInterestRate");
    else {
        fnClearTextBox("txtProposedInterestRate");
        fnClearToNormal("txtProposedInterestRate");
    }
}
function fnTerm1Blur() {
    if (fnGetValue("txtTerm1") == "") {
        fnShowMsg("502004", "Red", false);
        fnClearToNormal("txtProposedTerm");
        fnSetErrorColor("txtTerm1");
        fnSetFocus("txtTerm1");
        return false;
    }
    else if (fnGetValue("txtTerm1") == 0) {
        fnShowMsg("660008", "Red", false);
        fnClearToNormal("txtProposedTerm");
        fnSetErrorColor("txtTerm1");
        fnSetFocus("txtTerm1");
        return false;
    }
    if (fnGetValue("cboRescheduleTermType") == "EXT") {
         fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) + fnCheckNum(fnGetValue("txtTerm1")));
    }
    else if (fnGetValue("cboRescheduleTermType") == "RED") {
        if (fnCheckNum(fnGetValue("txtTerm1")) >= parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm)) {
            fnShowMsg("440013", "Red", false);
            fnClearToNormal("txtProposedTerm");
            fnSetErrorColor("txtTerm1");
            fnSetFocus("txtTerm1");
            return false;
        }
         fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) - fnCheckNum(fnGetValue("txtTerm1")));
    }
    fnClearToNormal("txtTerm1");
    if (fnGetValue('ChkChangeRate') == true)
        fnEnableFields("txtProposedInterestRate");
    else {
        fnClearTextBox("txtProposedInterestRate");
        fnClearToNormal("txtProposedInterestRate");
    }
}
function fnbtnPaymentClick(e) {
    fnDisableFields("btnPayment");
    //var ArrParameter = new Array();
    //var TagClicked = "PAYMENTCLICK";

    var ArrParameter = new Array();
    var TagClicked = "PAYMENTCLICK";
    ArrParameter[0] = BRtxtAccountID.getValue();
    ArrParameter[1] = BRtxtBranchID.getValue();
    ArrParameter[2] = fnGetValue("txtLoanSeries");
    ArrParameter[3] = TagClicked;
    var strDialog = "../Loans/frmLoanInitiationPopup.aspx?^SessionID" + fnGetSessionID() + "^Parameter~" + ArrParameter + "^ItemClicked~" + TagClicked + "^X'" + e.clientX + "^Y~" + e.clientY;
    var manager = $find("RadWindowManager1");
    var oWnd = window.radopen(strDialog);
    oWnd.setSize(800.00, 450.00);
    oWnd.center();
    oWnd.set_visibleStatusbar(false);
    //ArrParameter[0] = BRtxtAccountID.getValue();
    //ArrParameter[1] = BRtxtBranchID.getValue();
    //ArrParameter[2] = fnGetValue("txtLoanSeries");
    //if (document.all) {
    //    window.showModalDialog("../Loans/frmLoanInitiationPopup.aspx?&SessionID=" + fnGetSessionID() + "&Parameter=" + ArrParameter + "&ItemClicked=" + TagClicked + "&X'" + event.clientX + "&Y=" + event.clientY, "Title", "dialogHeight:450px;dialogWidth:800px;help:no;scroll:no;status:no");
    //}
    //else {
    //    window.showModalDialog("../Loans/frmLoanInitiationPopup.aspx?&SessionID=" + fnGetSessionID() + "&Parameter=" + ArrParameter + "&ItemClicked=" + TagClicked + "&X'" + e.clientX + "&Y=" + e.clientY, "Title", "dialogHeight:450px;dialogWidth:800px;help:no;scroll:no;status:no");
    //}
    fnEnableFields("btnPayment");
    fnSetFocus("btnPayment");
    return false;
}
function fnbtnScheduleClick(e) {
    fnDisableFields("btnSchedule");
    var ArrParameter = new Array();
    var TagClicked = "SCHEDULECLICK";

    ArrParameter[0] = BRtxtAccountID.getValue();
    ArrParameter[1] = BRtxtBranchID.getValue();
    ArrParameter[2] = fnGetValue("txtLoanSeries");
    ArrParameter[3] = TagClicked;
    var strDialog = "../Loans/frmLoanInitiationPopup.aspx?^SessionID" + fnGetSessionID() + "^Parameter~" + ArrParameter + "^ItemClicked~" + TagClicked + "^X'" + e.clientX + "^Y~" + e.clientY;
    var manager = $find("RadWindowManager1");
    var oWnd = window.radopen(strDialog);
    oWnd.setSize(800.00, 450.00);
    oWnd.center();
    oWnd.set_visibleStatusbar(false);

    //var ArrParameter = new Array();
    //var TagClicked = "SCHEDULECLICK";
    //ArrParameter[0] = BRtxtAccountID.getValue();
    //ArrParameter[1] = BRtxtBranchID.getValue();
    //ArrParameter[2] = fnGetValue("txtLoanSeries");
    //if (document.all) {
    //    window.showModalDialog("../Loans/frmLoanInitiationPopup.aspx?&SessionID=" + fnGetSessionID() + "&Parameter=" + ArrParameter + "&ItemClicked=" + TagClicked + "&X'" + event.clientX + "&Y=" + event.clientY, "Title", "dialogHeight:450px;dialogWidth:800px;help:no;scroll:no;status:no");
    //}
    //else {
    //    window.showModalDialog("../Loans/frmLoanInitiationPopup.aspx?&SessionID=" + fnGetSessionID() + "&Parameter=" + ArrParameter + "&ItemClicked=" + TagClicked + "&X'" + e.clientX + "&Y=" + e.clientY, "Title", "dialogHeight:450px;dialogWidth:800px;help:no;scroll:no;status:no");
    //}
    fnEnableFields("btnSchedule");
    fnSetFocus("btnSchedule");
    return false;
}

var isValidTerm = function(term, divisor) {
    return (term) % divisor === 0;
};

function fnbtnNewScheduleClick(e) {
    var Common = [new br_ctl_val("txtRescheduleStartDate", ["440011", "440002"], "T", "D", 1, WorkingDate)];
    if (fnDoValidate(Common) == false)
        return false;
    if (fnGetValue('ChkChangeRate') == true) {
        if (fnGetValue('txtProposedInterestRate') == "") {
            fnShowMsg("440209", "Red", false);
            fnSetErrorColor("txtProposedInterestRate");
            fnSetFocus("txtProposedInterestRate");
            return false;
        }
    }
    var proposedterm;
    if (fnGetValue('chkChangeTerm') == true) {
        if (fnGetValue('cboRepaymentFrequency') != "") {
            var Pterm = parseInt(fnGetValue('txtProposedTerm'));
            var Rfrequency = fnGetValue('cboRepaymentFrequency');
            switch (Rfrequency) {
                case "M":
                    {
                        if (!isValidTerm(Pterm, 1)) {
                            fnShowMsg("660521", "Red", false);
                            fnSetErrorColor("txtProposedTerm");
                            fnSetFocus("txtProposedTerm");
                            return false;
                        }
                        //fnSetValue("txtProposedTerm", Pterm * 1);

                        proposedterm = Pterm * 1;
                        break;
                    }
                case "W":
                case "D":
                case "Y":
                    {
                        if (!isValidTerm(Pterm, 12)) {
                            fnShowMsg("660521", "Red", false);
                            fnSetErrorColor("txtProposedTerm");
                            fnSetFocus("txtProposedTerm");
                            return false;
                        }
                        //fnSetValue("txtProposedTerm", Pterm / 12);
                        proposedterm = Pterm / 12;
                        break;
                    }
                case "B":
                case "F":
                    {

                        if (!isValidTerm(Pterm, 2)) {
                            fnShowMsg("660521", "Red", false);
                            fnSetErrorColor("txtProposedTerm");
                            fnSetFocus("txtProposedTerm");
                            return false;
                        }
                        //fnSetValue("txtProposedTerm", Pterm / 2);
                        proposedterm = Pterm / 2;
                        break;
                    }
                case "H":
                    {

                        if (!isValidTerm(Pterm, 6)) {
                            fnShowMsg("660521", "Red", false);
                            fnSetErrorColor("txtProposedTerm");
                            fnSetFocus("txtProposedTerm");
                            return false;
                        }
                        //fnSetValue("txtProposedTerm", Pterm / 6);
                        proposedterm = Pterm / 6;
                        break;
                    }
                case "T":
                    {

                        if (!isValidTerm(Pterm, 4)) {
                            fnShowMsg("660521", "Red", false);
                            fnSetErrorColor("txtProposedTerm");
                            fnSetFocus("txtProposedTerm");
                            return false;
                        }
                        //fnSetValue("txtProposedTerm", Pterm / 4);
                        proposedterm = Pterm / 4;
                        break;

                    }
                case "Q":
                    {

                        if (!isValidTerm(Pterm, 3)) {
                            fnShowMsg("660521", "Red", false);
                            fnSetErrorColor("txtProposedTerm");
                            fnSetFocus("txtProposedTerm");
                            return false;
                        }
                        //fnSetValue("txtProposedTerm", Pterm / 3);
                        proposedterm = Pterm /3;
                        break;
                    }
            }
        }
        

    }

    fnDisableFields("btnNewSchedule");
    var ArrParameter = new Array();
    var TagClicked = "NEWSCHEDULECLICK";
    ArrParameter[0] = BRtxtAccountID.getValue();
    ArrParameter[1] = BRtxtBranchID.getValue();
    ArrParameter[2] = fnGetValue("txtLoanSeries");
    //ArrParameter[3] = dtLoanInitiationBHS.Rows[0].LoanAmount;  
    ArrParameter[3] = dtLoanInitiationBHS.Rows[0].OutstandingPrincipal;
    if (fnGetValue('ChkChangeRate') == true) {
        ArrParameter[4] = fnGetValue('txtProposedInterestRate');
    }
    else {
        ArrParameter[4] = dtLoanInitiationBHS.Rows[0].InterestRate;
    }
    //ArrParameter[4] = fnCheckNull(fnGetValue('txtProposedInterestRate'))==""?dtLoanInitiationBHS.Rows[0].InterestRate:fnGetValue('txtProposedInterestRate');   
    ArrParameter[5] = dtLoanInitiationBHS.Rows[0].PeriodTypeID;
    //ArrParameter[6] = dtLoanInitiationBHS.Rows[0].RepaymentFrequencyID;
    ArrParameter[6] = fnCheckNull(fnGetValue('cboRepaymentFrequency')) == "" ? dtLoanInitiationBHS.Rows[0].RepaymentFrequencyID : (fnGetValue('cboRepaymentFrequency'));
    //    ArrParameter[7] = fnCheckNull(fnGetValue('txtProposedTerm'))==""?dtLoanInitiationBHS.Rows[0].TotalTerm:parseInt(fnGetValue('txtProposedTerm'));     
    if (fnGetValue('chkChangeTerm') == true) {
        //ArrParameter[7] = fnGetValue('txtTerm1');
        //ArrParameter[7] = fnCheckNull(fnGetValue('txtProposedTerm')) == "" ? dtLoanInitiationBHS.Rows[0].TotalTerm : parseInt(fnGetValue('txtProposedTerm'));
        ArrParameter[7] = proposedterm;
    }
    else {
        ArrParameter[7] = dtLoanInitiationBHS.Rows[0].TotalTerm;
    }
    
    ArrParameter[8] = fnGetUIDate("txtRescheduleStartDate");
    ArrParameter[9] = formatDateString(WorkingDate);
    ArrParameter[10] = dtLoanInitiationBHS.Rows[0].RepaymentTerm;

    if (fnGetValue('chkWithBreakPeriod') == true)//txtTerm
        ArrParameter[11] = fnCheckNull(fnGetValue('txtTerm')) == "" ? dtLoanInitiationBHS.Rows[0].GracePeriod : parseInt(fnGetValue('txtTerm'));
    else {
        ArrParameter[11] = dtLoanInitiationBHS.Rows[0].GracePeriod;
    }
    //ArrParameter[11] = dtLoanInitiationBHS.Rows[0].GracePeriod;
    ArrParameter[12] = "4500";
    ArrParameter[13] = "R";
    ArrParameter[14] = 0;
    ArrParameter[15] = fnGetValue('txtFromInstallmentNo');
    var collectInterestduringBreakPeriod;
    if (fnGetValue("chkCollectInterestduringBreakPeriod")==true) {
        collectInterestduringBreakPeriod = true;
    } else {
        collectInterestduringBreakPeriod = false;
    }
    ArrParameter[16] = collectInterestduringBreakPeriod;

    var strDialog = "../Loans/frmLoanInitiationPopup.aspx?^SessionID" + fnGetSessionID() + "^Parameter~" + ArrParameter + "^ItemClicked~" + TagClicked + "^X'" + e.clientX + "^Y~" + e.clientY;
    var manager = $find("RadWindowManager1");
    var oWnd = window.radopen(strDialog);
    oWnd.setSize(800.00, 450.00);
    oWnd.center();
    oWnd.set_visibleStatusbar(false);

    //if (document.all) {
    //    window.showModalDialog("../Loans/frmLoanInitiationPopup.aspx?&SessionID=" + fnGetSessionID() + "&Parameter=" + ArrParameter + "&ItemClicked=" + TagClicked + "&X'" + event.clientX + "&Y=" + event.clientY, "Title", "dialogHeight:450px;dialogWidth:800px;help:no;scroll:no;status:no");
    //}
    //else {
    //    window.showModalDialog("../Loans/frmLoanInitiationPopup.aspx?&SessionID=" + fnGetSessionID() + "&Parameter=" + ArrParameter + "&ItemClicked=" + TagClicked + "&X'" + e.clientX + "&Y=" + e.clientY, "Title", "dialogHeight:450px;dialogWidth:800px;help:no;scroll:no;status:no");
    //}
    fnEnableFields("btnNewSchedule");
    fnSetFocus("btnNewSchedule");
    return false;
}

function fnPageUnload() {
    if (EventID == "EDIT" || EventID == "ADD")
        frmLoanRescheduleInitiation.UserRights("NONE", BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanSeries"));
    EventID = "NONE";
    dtLoanInitiationBHS = null;
    dtLoanInitiationDetail = null;
    dtLoanInitiationGridDetails = null;
    dtLoanInitiationValidation = null;
    dsMain = null;
    dsCopy = null;
    grid = null;
    IsGridDataModified = 0;
}

function TopRowSelected(sender, eventArgs) {
    grid = sender;
    MasterTable = grid.get_masterTableView();

    if (eventArgs._itemIndexHierarchical == 0) {
        OnRowSelection(MasterTable._dataSource[0]);
        //row = MasterTable.get_dataItems()[0];
        //row.set_selected(true);
    }
    else {
        OnRowSelection(MasterTable._dataSource[0]);
        row = MasterTable.get_dataItems()[0];
        row.set_selected(true);
    }
}

function RowSelected(sender, eventArgs) {
    grid = sender;
    MasterTable = grid.get_masterTableView();
    row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
    cell = MasterTable.getCellByColumnUniqueName(row, "ClientID");
    SelectedRow = row._dataItem;
    OnRowSelection(SelectedRow);

}

//function onRowClick(sender, eventArgs) {
//    grid = sender;
//    if (grid) {
//        var item = grid.get_masterTableView().get_dataItems()[eventArgs.get_itemIndexHierarchical()];
//        if (item.get_selected()) {
//            item.set_selected(false);
//        }
//    }
//}


//function OnRowSelection(SelectedRow) {
//    if (dtLoanInitiationGridDetails != null && dtLoanInitiationGridDetails.Rows.length > 0) {
//        fnSetValue("hdnUpdateCount", SelectedRow.UpdateCount);
//        fnSetValue("txtModifiedBy", SelectedRow.ModifiedBy);
//        fnSetValue("txtModifiedOn", fnSetGridDate(SelectedRow.ModifiedOn));
//        fnSetValue("txtSupervisedBy", fnCheckNull(SelectedRow.SupervisedBy));
//        fnSetValue("txtSupervisedOn", fnSetGridDate(SelectedRow.SupervisedOn));
//        fnSetValue("txtCreatedOn", fnSetGridDate(SelectedRow.CreatedOn));
//        fnSetValue("txtCreatedBy", fnCheckNull(SelectedRow.CreatedBy));
//        fnSetValue("txtBankID", fnCheckNull(SelectedRow.BankID));
//        fnSetValue("txtBranchID", fnCheckNull(SelectedRow.BranchID));
//        fnSetValue("txtAccountID", fnCheckNull(SelectedRow.AccountID));
//        fnSetValue("txtInstitutionName", fnCheckNull(SelectedRow.InstitutionName));
//        fnSetValue("txtBranchName", fnCheckNull(SelectedRow.BranchName));
//        fnSetValue("txtAdvanceBalance", fnCheckNull(SelectedRow.Balance));
//        fnSetValue("txtTerms", fnCheckNull(SelectedRow.Term));
//        //fnSetValue(BRtxtClientID, SelectedRow.ClientID, SelectedRow.Name);
//        rowInd = SelectedRow.Index;

//        if (gE('btnAlter').isDisabled == false) {
//            fnSetFocus("btnAlter");
//        }
//        for (var k = 0; k < dtLoanInitiationGridDetails.Rows.length; k++) {
//            index = 0;
//            if (dtClientBank.Rows[k] || dtLoanInitiationGridDetails.Rows[k]) {
//                if (SelectedRow.ClientID == dtLoanInitiationGridDetails.Rows[k].ClientID) {
//                    index = k;
//                    return false;
//                }
//            }
//        }
//    }
//}
function BindGrid(dtLoanInitiationGridDetails) {
    if (dtLoanInitiationGridDetails != null) {
        updateGrid(dtLoanInitiationGridDetails, "RadGrid1");
        //OnRowSelection(MasterTable._dataSource[0]);
        //if (row != 0)
        //    row = MasterTable.get_dataItems()[0];
        //row.set_selected(true);
       // SelectedRow = row._dataItem;
    }
}
function OnSelection() {

}