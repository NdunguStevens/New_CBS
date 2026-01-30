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
var dtCurrentSchedule = null;
var dtNewSchedule = null;

function fnPageLoad() {
    var UrlQueryString = this.location.search;
    Charges_frmLoanRateChange.Data_Load(UrlQueryString, DataLoad_CallBack);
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
   // fnDisableFields("chkChangeTerm", "ChkChangeRate");
    fnSetValue(BRtxtBranchID, fnGetValue("_BranchID"), fnGetValue("_BranchName"));
   // document.getElementById ("txtProposedInterestRate").addEventListener("blur",fnpopulatenewschedule,false);
}
function fnpopulatenewschedule()
{
    
    Charges_frmLoanRateChange.PopulateNewSchedule(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(),fnGetValue("txtLoanSeries"),fnGetValue("txtProposedInterestRate"),fnpopulatenewschedule_Callback)
}
function fnpopulatenewschedule_Callback(response)
{
    var dsNewSchedule = GetAJAXRespVal(response);
    
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnEnableFields("btnView");
        return false;
    }
    if (response.value.bResponse) {
        eval(dsNewSchedule);
        dtNewSchedule = _getTable("BrNames", dsNewSchedule[0]);
        fnFillNewScheduleGrid(dtNewSchedule);
    }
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
        Charges_frmLoanRateChange.btnViewClick(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), "4400", "NONE", fnGetValue("txtLoanSeries"), fnbtnView_CallBack);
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
        var dscurrentschedule = dsLoanInitiationDetail[1];
        dtCurrentSchedule = _getTable("BrNames", dsLoanInitiationDetail[1]);
        fnBindData();
       // BindGrid(dtLoanInitiationGridDetails);
        fnBindBHSData();
        fnFillcurrentScheduleGrid(dtCurrentSchedule);
        if (dtLoanInitiationBHS == null) {
            fnDisableFields('btnView');
            fnEnableFields('btnCancel');
            BRtxtBranchID.setDisable();
            BRtxtAccountID.setDisable();
            BRtxtClientID.setDisable();
            fnSetFocus('btnCancel');
          //  fnShowMsg('1011', 'Red', false);
            return false;
        }
        //if (dtLoanInitiationGridDetails != null) {
        //    dsMain.t_LoanInitiationGridDetails.Rows = dtLoanInitiationGridDetails.Rows;
        //    if (dtLoanInitiationDetail.Rows[0].RescheduleStatusID == "PS")
        //        fnEnableFields('btnSupervise');
        //    fnCopy();
        //    fnCalculateAmount();
        //    fnBindGrid();
        //    fnDisableFields('btnView');
        //    fnEnableFields('btnEdit', 'btnDelete', 'btnCancel', 'btnNewSchedule');
        //    fnSetFocus('btnEdit');
        //}
        else {
            fnDisableFields('btnView');
            fnEnableFields('btnAdd', 'btnCancel');
            fnSetFocus('btnAdd');
           // fnShowMsg('440001', 'red', false);
        }
        BRtxtBranchID.setDisable();
        BRtxtAccountID.setDisable();
        BRtxtClientID.setDisable();
       // fnEnableFields("btnSchedule", "btnPayment");
    }
    else {
        fnSetErrorColor(BRtxtAccountID);
        BRtxtAccountID.setFocus();
        fnEnableFields("btnView");
    }
}
function fnFillcurrentScheduleGrid(dtcurrentSchedule)
{
    updateGrid(dtcurrentSchedule, "RadGrid2");
    //    grid = new BRTable("hgrid");
    //    var gridView = [["InstNo","85"],["PrnBalance","172"],["InstAmount","172"],["PrnAmount","172"],["IntAmount","172"]]; 
    //    grid.SetData(dtLoanCalcGrid,gridView);
    //    gE("divLoanCalculator").innerHTML=grid; 
    //    resetVariable(); 
    
}  

function fnFillNewScheduleGrid(dtNewSchedule)
{
    updateGrid(dtNewSchedule, "RadGrid1");
    //    grid = new BRTable("hgrid");
    //    var gridView = [["InstNo","85"],["PrnBalance","172"],["InstAmount","172"],["PrnAmount","172"],["IntAmount","172"]]; 
    //    grid.SetData(dtLoanCalcGrid,gridView);
    //    gE("divLoanCalculator").innerHTML=grid; 
    //    resetVariable(); 
    
}  

function fnbtnCancelClick(choice) {
    BRDialogCode = 1;
    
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
    
    return false;
}

function fnbtnSaveClick() {
    if (EventID.toUpperCase() == "ADD" || EventID.toUpperCase() == "EDIT") {
        if (fnCheckNull(fnGetValue("txtProposedInterestRate")) == "" || parseFloat(fnGetValue("txtProposedInterestRate")) == "0") {
            fnShowMsg("440209", "Red", false);
            fnSetErrorColor("txtProposedInterestRate");
            fnSetFocus("txtProposedInterestRate");
            return false;
        }
    
    if (parseFloat(fnGetValue("txtProposedInterestRate")) > 100) {
        fnShowMsg("440009", "Red", false);
        fnSetErrorColor("txtProposedInterestRate");
        fnSetFocus("txtProposedInterestRate");
        return false;
    }
           
        dsMain.t_LoanInitiationDetail = dtLoanInitiationDetail;
        dsMain.t_LoanInitiationDetail.Rows[0].IsChangeTerm = true;
        dsMain.t_LoanInitiationDetail.Rows[0].IsRateofIntChange = true;
       // dsMain.t_LoanInitiationDetail.Rows[0].ProposedInterestRate = fnGetValue("txtProposedInterestRate");
        //dsMain.t_LoanInitiationDetail.Rows[0].FromInstNo = fnGetValue("txtFromInstallmentNo");
        //dsMain.t_LoanInitiationDetail.Rows[0].IsPostponeDueInst = fnGetValue("chkPostponeOverdueInstallments");
        //dsMain.t_LoanInitiationDetail.Rows[0].IsBrokenPeriod = fnGetValue("chkWithBreakPeriod");
        //dsMain.t_LoanInitiationDetail.Rows[0].BrokenTerm = fnGetValue("txtTerm");
        //dsMain.t_LoanInitiationDetail.Rows[0].RescheduleStartDate = fnGetUIDate("txtRescheduleStartDate");
        //dsMain.t_LoanInitiationDetail.Rows[0].TermExtendReduceID = fnGetValue("cboRescheduleTermType");
        //dsMain.t_LoanInitiationDetail.Rows[0].ExtRedTerm = fnGetValue("txtTerm1");
        //dsMain.t_LoanInitiationDetail.Rows[0].ProposedTerm = fnCheckNull(fnGetValue("txtProposedTerm"))==""?dtLoanInitiationBHS.Rows[0].BalanceTerm:fnGetValue("txtProposedTerm");
        ////dsMain.t_LoanInitiationDetail.Rows[0].ProposedTerm = "";
        dsMain.t_LoanInitiationDetail.Rows[0].ModuleID = "4400";
        var loanseries = fnGetValue("txtLoanSeries");
        var txtpraposedintRate = parseFloat(fnGetValue("txtProposedInterestRate"));
        var ourbranchid = BRtxtBranchID.getValue();
        var accountid = BRtxtAccountID.getValue();
        if (EventID.toUpperCase() == "ADD") {
            dsMain.t_LoanInitiationDetail.Rows[0].CreatedBy = fnGetValue("_OperatorID");
            dsMain.t_LoanInitiationDetail.Rows[0].UpdateCount = "1";
            //dsMain.t_LoanInitiationDetail.Rows[0].CreatedOn = formatDateString(WorkingDate);
        }
        
    }
    fnBtnDisable("SAVE"); 
    var strRemarks = null;
    if (fnGetValue("hdnIsSupervision") == "1") {
        BRDialog(4, null, null, function (_strRemarks)  {
            strRemarks = _strRemarks;
            if (strRemarks == null) {
                return false;
            }
            else
            {
                fnSavesuperiviondata(strRemarks, EventID,ourbranchid,accountid,loanseries,txtpraposedintRate);
            }
        });

    }
    else
    {
        strRemarks = " ";
        fnSavesuperiviondata(strRemarks, EventID,ourbranchid,accountid,loanseries,txtpraposedintRate);
        return false;
    }



    //Charges_frmLoanRateChange.btnSaveClick(PassToAjax(dsMain), EventID,ourbranchid,accountid,loanseries,txtpraposedintRate," ", fnbtnSave_CallBack);
    return false;
}

function fnSavesuperiviondata(strRemarks, EventID,ourbranchid,accountid,loanseries,txtpraposedintRate)
{
    Charges_frmLoanRateChange.btnSaveClick(PassToAjax(dsMain), EventID,ourbranchid,accountid,loanseries,txtpraposedintRate,strRemarks, fnbtnSave_CallBack);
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



function fnBindData() {
    if (dtLoanInitiationDetail != null && dtLoanInitiationDetail.Rows.length > 0) {
        var dtLoanDetailBind = dtLoanInitiationDetail.Rows[0];
        fnSetValue(BRtxtBranchID, dtLoanDetailBind.OurBranchID, dtLoanDetailBind.BranchName);
        fnSetValue(BRtxtAccountID, dtLoanDetailBind.AccountID, dtLoanDetailBind.AccountName);
        fnSetValue(BRtxtClientID, dtLoanDetailBind.ClientID, dtLoanDetailBind.ClientName);
        fnSetValue("txtLoanSeries", dtLoanDetailBind.LoanSeries);
        fnSetValue("txtFromInstallmentNo", dtLoanDetailBind.FromInstNo);
       // fnSetValue("chkChangeTerm", dtLoanDetailBind.IsChangeTerm);
       // fnSetValue("ChkChangeRate", dtLoanDetailBind.IsRateofIntChange);
        //if (dtLoanInitiationGridDetails != null) {
        //    fnSetValue("hdnUpdateCount", dtLoanDetailBind.UpdateCount);
        //    fnSetValue("chkChangeTerm", dtLoanDetailBind.IsChangeTerm);
        //    fnSetValue("ChkChangeRate", dtLoanDetailBind.IsRateofIntChange);
        //    fnSetValue("txtProposedInterestRate", dtLoanDetailBind.ProposedInterestRate);
        //    fnSetValue("chkPostponeOverdueInstallments", dtLoanDetailBind.IsPostponeDueInst);
        //    fnSetValue("chkWithBreakPeriod", dtLoanDetailBind.IsBrokenPeriod);
        //    fnSetValue("txtTerm", dtLoanDetailBind.BrokenTerm);
        //    fnSetUIDate("txtRescheduleStartDate", dtLoanDetailBind.RescheduleStartDate);
        //    fnSetValue("cboRescheduleTermType", dtLoanDetailBind.TermExtendReduceID);
        //    fnSetValue("txtTerm1", dtLoanDetailBind.ExtRedTerm);
        //    fnSetValue("txtProposedTerm", dtLoanDetailBind.ProposedTerm);
        //    fnSetValue("hdnUpdateCount", dtLoanDetailBind.UpdateCount);
        //}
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
        fnSetValue("txtStatus", dtBindBHS.LoanStatus1);
        fnSetValue("txtCurrentintrate", dtBindBHS.InterestRate);
        fnSetValue("txtCurrentInstallment", dtBindBHS.installmentamount);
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
    fnClearToNormal("txtProposedInterestRate");
    fnSetValue(BRtxtBranchID, fnGetValue("_BranchID"), fnGetValue("_BranchName"));
    BRtxtBranchID.setEnable();
    fnSetValue(BRtxtAccountID, "", "");
    BRtxtAccountID.setEnable();
    BRtxtAccountID.setFocus();
    fnSetValue(BRtxtClientID, "", "");
    BRtxtClientID.setEnable();
    fnSetFieldsToEmptyValue("txtStatus");
    fnClearTextBox("txtLoanSeries", "txtProposedInterestRate","txtLoanSeries","txtTotalTerm","txtProductID","txtBalanceTerm","txtMaturityDate","txtStatus","txtCurrentintrate","txtCurrentInstallment");
    fnClearTextBox("txtLoanAmount","txtOutstandingPrincipal","txtOverduePrincipal","txtOverdueInterest");
    
   // fnClearDate("txtRescheduleStartDate");
    //fnSelectCombo("cboRescheduleTermType");
    //gE('DivGrid').innerHTML="";
    
    gE('lblCurrency').innerHTML = "";
    gE('lblTotalTermvalue').innerHTML = "";
    gE('lblBalanceTermValue').innerHTML = "";
    fnSetValue("chkChangeTerm", true);
    fnSetValue("ChkChangeRate", true);
    //fnSetValue("chkPostponeOverdueInstallments", false);
    //fnSetValue("chkWithBreakPeriod", false);
    fnDisableFields('btnAdd', 'btnSave', 'btnCancel');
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
        var response = Charges_frmLoanRateChange.GetBranchDetails("L", BRtxtBranchID.getValue());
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
    Charges_frmLoanRateChange.UserRights(EventID, BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanSeries"), fnRights_CallBack);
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
                fnDisableFields( "btnAdd", );
                fnEnableFields("btnSave", "btnCancel");
                fnChkChangeRate();
              //  fnChkChangeTerm();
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
//function fnIsValid() {
//    var Common = [new br_ctl_val("txtRescheduleStartDate", ["440011", "440002"], "T", "D", 1, WorkingDate)];
//    if (fnDoValidate(Common) == false)
//        return false;
//    if (EventID == "ADD") {
//        if (fnCheckNull(dtLoanInitiationDetail.Rows[0].FromInstNo) != "") {
//            if (fnGetValue("txtFromInstallmentNo") < dtLoanInitiationDetail.Rows[0].FromInstNo) {
//                fnShowMsg("440010", "Red", false, dtLoanInitiationDetail.Rows[0].FromInstNo);
//                fnSetErrorColor("txtFromInstallmentNo");
//                fnSetFocus("txtFromInstallmentNo");
//                return false;
//            }
//        }
//        else {
//            if (fnGetValue("txtFromInstallmentNo") == 0) {
//                fnShowMsg("440010", "Red", false, 0);
//                fnSetErrorColor("txtFromInstallmentNo");
//                fnSetFocus("txtFromInstallmentNo");
//                return false;
//            }
//        }
//    }
//    if (fnGetValue("ChkChangeRate") == true) {
//        if (fnCheckNull(fnGetValue("txtProposedInterestRate")) == "" || parseFloat(fnGetValue("txtProposedInterestRate")) == "0") {
//            fnShowMsg("440209", "Red", false);
//            fnSetErrorColor("txtProposedInterestRate");
//            fnSetFocus("txtProposedInterestRate");
//            return false;
//        }
//    }
//    if (parseFloat(fnGetValue("txtProposedInterestRate")) > 100) {
//        fnShowMsg("440009", "Red", false);
//        fnSetErrorColor("txtProposedInterestRate");
//        fnSetFocus("txtProposedInterestRate");
//        return false;
//    }
//    if (fnGetNum(fnGetValue("txtTerm")) != 163Float(dtLoanInitiationValidation.Rows[0].MaxBreakPeriod) && fnGetNum(fnGetValue("txtTerm")) != 0) {
//        if (fnGetDateObject('txtRescheduleStartDate') - fnGetDateObject("WebGridDate") > 0) {
//            fnShowMsg("440012", "Red", false, fnSetGridDate(fnGetDateObject("WebGridDate")));
//            fnSetErrorColor("txtRescheduleStartDate");
//            fnSetFocus("txtRescheduleStartDate");
//            return false;
//        }
//    }
//    else {
//        if (fnGetDateObject('txtRescheduleStartDate') - fnGetJSDateObject(dtLoanInitiationValidation.Rows[0].BreakPeriod) > 0) {
//            fnShowMsg("440012", "Red", false, fnSetGridDate(fnGetJSDateObject(dtLoanInitiationValidation.Rows[0].BreakPeriod)));
//            fnSetErrorColor("txtRescheduleStartDate");
//            fnSetFocus("txtRescheduleStartDate");
//            return false;
//        }
//    }
//    return true;
//}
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
                        Charges_frmLoanRateChange.CalculateRescheduleDate(dtLoanInitiationValidation.Rows[0].BreakPeriod, parseFloat(fnGetValue("txtTerm")), dtLoanInitiationBHS.Rows[0].PeriodTypeID, AddDate_CallBack);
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
        fnEnableFields("txtTerm");
    else {
        //fnSetValue("txtProposedTerm",parseFloat(dtLoanInitiationBHS.Rows[0].BalanceTerm) - fnCheckNum(fnGetValue("txtTerm1")));
        fnClearTextBox("txtTerm");
    }
}
function fnChkChangeTerm() {
    if (fnGetValue('chkChangeTerm') == true) {
        fnEnableFields("txtFromInstallmentNo", "chkPostponeOverdueInstallments", "chkWithBreakPeriod", "txtTerm",
        "cboRescheduleTermType", "txtTerm1");
        if (!ParseToBool(dtLoanInitiationValidation.Rows[0].AllowInstPostpone)) {
            fnSetValue("chkPostponeOverdueInstallments", false);
            fnDisableFields("chkPostponeOverdueInstallments");
        }
        fnChkBreakPeriod();
        if (dtLoanInitiationValidation.Rows[0].MaxBreakPeriod == 0) {
            fnDisableFields("chkWithBreakPeriod", "txtTerm");
        }
    }
    else {
        fnClearTextBox("txtTerm", "txtTerm1", "txtProposedTerm");
        if (EventID == "ADD")
            fnClearDate("txtRescheduleStartDate");
        fnSelectCombo("cboRescheduleTermType");
        fnSetValue("chkPostponeOverdueInstallments", false);
        fnSetValue("chkWithBreakPeriod", false);
        fnDisableFields("txtFromInstallmentNo", "chkPostponeOverdueInstallments", "chkWithBreakPeriod", "cboRescheduleTermType");
    }
}
function fnChkChangeRate() {
    //if (fnGetValue('ChkChangeRate') == true)
        fnEnableFields("txtProposedInterestRate");
    //else {
    //    fnClearTextBox("txtProposedInterestRate");
    //    fnClearToNormal("txtProposedInterestRate");
    //}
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
    ArrParameter[6] = dtLoanInitiationBHS.Rows[0].RepaymentFrequencyID;
    //    ArrParameter[7] = fnCheckNull(fnGetValue('txtProposedTerm'))==""?dtLoanInitiationBHS.Rows[0].TotalTerm:parseInt(fnGetValue('txtProposedTerm'));     
    if (fnGetValue('chkChangeTerm') == true) {
        //ArrParameter[7] = fnGetValue('txtTerm1');
        ArrParameter[7] = fnCheckNull(fnGetValue('txtProposedTerm')) == "" ? dtLoanInitiationBHS.Rows[0].TotalTerm : parseInt(fnGetValue('txtProposedTerm'));
    }
    else {
        ArrParameter[7] = dtLoanInitiationBHS.Rows[0].TotalTerm;
    }
    
    ArrParameter[8] = fnGetUIDate("txtRescheduleStartDate");
    ArrParameter[9] = formatDateString(WorkingDate);
    ArrParameter[10] = dtLoanInitiationBHS.Rows[0].RepaymentTerm;
    ArrParameter[11] = dtLoanInitiationBHS.Rows[0].GracePeriod;
    ArrParameter[12] = "4500";
    ArrParameter[13] = "R";
    ArrParameter[14] = 0;
    ArrParameter[15] = fnGetValue('txtFromInstallmentNo');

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
        Charges_frmLoanRateChange.UserRights("NONE", BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanSeries"));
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