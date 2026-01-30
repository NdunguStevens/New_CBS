var EventID = "NONE";
var dtBHSRescheduleTrxPost = null;
var dtCurrecnyRates = null;
var MeanRate = 0;
var dtTransaction;
var dsTransaction = null;
var grid;
var dsRescheduleTrxPost = null;
var dsDenomination = null;
var denominationAmt = 0;
var dtBHSTransactions = null;
var isF2Clicked = true;
function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmRescheduleTrxPosting.Data_Load(UrlQueryString, DataLoad_CallBack);
}

function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);
    dsRescheduleTrxPost = DS_LoanPreClosureDetail.getDS_LoanPreClosureDetail();
    dsTransaction = DS_Transactions.getDS_Transactions();
    fnEnableFields("btnView");
    fnDisableFields("txtLoanSeries");
    BRtxtAccountID.setFocus();
    BRtxtBranchID.setDisable();
    fnSetValue(BRtxtBranchID, fnGetValue("_BranchID"), fnGetValue("_BranchName"));
}
function fnbtnDenominationClick() {
    fnShowMsg("");
    //To Check whether Trx Amount Is blank or not
    if (fnGetValue("txtClientContribution") == "") {
        fnShowMsg('200201', 'RED', false);
        return false;
    }
    // Open Denomination Window
    var ArrParameter = new Array();
    ArrParameter[0] = fnGetValue("_BranchID");
    ArrParameter[1] = dtBHSRescheduleTrxPost.Rows[0].CurrencyID;
    ArrParameter[2] = gOperatorTillID;
    ArrParameter[3] = fnGetValue("txtClientContribution");
    ArrParameter[4] = "CR";
    ArrParameter[5] = formatDateString(WorkingDate);
    ArrParameter[6] = null;
    ArrParameter[7] = "4404";
    ArrParameter[8] = EventID;
    if (EventID == "NONE")
        ArrParameter[9] = "";
    dsDenomination = window.showModalDialog("../Transaction/frmCashDenomination.aspx?^SessionID~" + fnGetSessionID() + "^Parameter~" + ArrParameter, "Title", "dialogHeight:480px;dialogWidth:750px;help:no;scroll:no;status:no");
    if (EventID != "NONE") {
        if (fnCheckNull(dsDenomination) == "") {
            fnShowMsg("311009", "red", false);
            denominationAmt = 0;
            return false;
        }
        denominationAmt = fnGetValue("txtClientContribution");
    }
    return false;
}
function fnbtnViewClick() {
    fnClearToNormal(BRtxtBranchID, BRtxtAccountID);
    var Common = [new br_ctl_val([BRtxtBranchID], "1501", "T"),
                  new br_ctl_val([BRtxtClientID], "1595", "F")];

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
        frmRescheduleTrxPosting.btnViewClick(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), "4404", fnbtnView_CallBack);
        return false;
    }
    return false;
}
function fnbtnView_CallBack(response) {
    var dsRescheduleTrxPost = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("VIEW");
        return false;
    }
    if (response.value.bResponse) {
        eval(dsRescheduleTrxPost);
        fnShowMsg(null, null, false);
        dtBHSRescheduleTrxPost = _getTable("dt_BHSLoanPreClosureDetail", dsRescheduleTrxPost[0]);
        if (dtBHSRescheduleTrxPost == null) {
            fnDisableFields('btnView');
            BRtxtBranchID.setDisable();
            BRtxtAccountID.setDisable();
            BRtxtClientID.setDisable();
            fnShowMsg('1011', 'red', false);
            fnEnableFields("btnCancel");
            fnSetFocus('btnCancel');
            return false;
        }
        fnBindData();
        BRtxtBranchID.setDisable();
        BRtxtAccountID.setDisable();
        BRtxtClientID.setDisable();
        fnGetCurrencyRate();
        fnDisableFields("btnView");
        fnEnableFields('btnAdd', 'btnCancel');
        fnSetFocus('btnAdd');
    }
    else {
        fnBtnEnable("VIEW");
        if (response.value.ErrorCode == "430002") {
            fnSetErrorColor(BRtxtAccountID);
            BRtxtAccountID.setFocus();
        }
    }
    response = null;
}
function fnbtnSaveClick() {
    if (fnGetValue("txtClientContribution") != 0) {
        if (fnGetValue('cboTransactionType') == "C" && IsDenominationReqd) {
            if (fnCheckNull(dsDenomination) == "")
                fnbtnDenominationClick();
            if (fnCheckNull(dsDenomination) == "") {
                fnShowMsg("311009", "red", false);
                denominationAmt = 0;
                return false;
            }
        } 
    }
    dsRescheduleTrxPost.t_BHSLoanPreClosureDetail = dtBHSRescheduleTrxPost;
    fnBtnDisable("SAVE");
    var strTrxType = "";
    dtBHSRescheduleTrxPost.Rows[0].LoanBalance = dtBHSRescheduleTrxPost.Rows[0].LoanBalance - (fnGetValue("txtClientContribution") == "" ? 0 : fnGetValue("txtClientContribution"));
    if (dtBHSRescheduleTrxPost.Rows[0].ClientContribution != 0)
        strTrxType = fnGetValue("cboTransactionType");

    //if (fnGetValue("txtClientContribution") != "" && BRtxtContraAccountID.getValue() != "") {
    //    dtTransaction.Rows[0].ClientContribution = fnGetValue("txtClientContribution") == "" ? 0 : fnGetValue("txtClientContribution");
    //    dtTransaction.Rows[0].ContraAccountID = BRtxtContraAccountID.getValue();
    //}

    frmRescheduleTrxPosting.btnSaveClick(PassToAjax(dsRescheduleTrxPost), PassToAjax(dsTransaction), dsDenomination, EventID, strTrxType, fnGetValue('txtLocalAmount') == "" ? 0 : fnGetValue('txtLocalAmount'), fnbtnSave_CallBack);
    return false;
}

function fnbtnSave_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("SAVE");
        return false;
    }
    if (response.value.bResponse) {
        switch (EventID.toUpperCase()) {
            case "ADD":
                if (res[0] == "") {
                    fnShowMsg("1021", "Blue", false);
                }
                else
                    fnShowMsg("300013", "Blue", false, res[0]);
                break;
        }
        fnClearControls();
    }
    else
        fnBtnEnable("SAVE");
}

function fnbtnCancelClick() {
    if (EventID.toUpperCase() == "ADD") {
        BRDialog(1, "1100", null, function (confirm) {
            if (confirm) {
                fnShowMsg(null, null, false);
                fnUserRights("NONE");
                fnClearControls();
                fnShowMsg(null, null, false);
            }
        });
       
    }
    else {
        fnClearControls();
        fnShowMsg(null, null, false);
        fnUserRights("NONE");
    }
    return false;
}
function fnClearControls() {
    dsDenomination = null;
    EventID = "NONE";
    fnClearToNormal("cboTransactionType", "cboAccountType", "txtValueDate", BRtxtContraAccountID);
    fnSelectCombo("cboTransactionType", "cboAccountType");
    fnDisableFields('btnDenomination', 'btnProceed', 'btnAdd', 'btnSave', 'btnCancel', "cboTransactionType", "cboAccountType", "txtValueDate");
    fnSetValue(BRtxtContraAccountID, "", "");
    fnSetValue(BRtxtClientID, "", "");
    BRtxtContraAccountID.setDisable();
    fnSetValue(BRtxtBranchID, "", "");
    fnSetValue(BRtxtAccountID, "", "");
    fnSetValue("chkCloseAccount", false);
    fnClearDate("txtValueDate");
    fnClearTextBox("txtClientContribution", "txtRef", 'txtNarration', 'txtTill', "txtBHSNetAmount", 'txtLocalAmount', "txtLoanSeries", "txtLoanAmount", "txtLoanBalance", "txtProductID", "txtForexGainLoss", "txtCreatedBy", "txtCreatedOn", "txtModifiedBy", "txtModifiedOn", "txtSupervisedBy", "txtSupervisedOn", "txtExchangeRate", "txtProposedAmount");
    fnSetFieldsToEmptyValue("txtStatus");
    //gE("DivGrid").innerHTML=""; 
    fnEnableFields('btnView');
    fnSetValue(BRtxtBranchID, fnGetValue('_BranchID'), fnGetValue('_BranchName'));
    BRtxtBranchID.setDisable();
    BRtxtAccountID.setEnable();
    BRtxtClientID.setEnable();
    BRtxtAccountID.setFocus();
    clearGrid('RadGrid1');
}
function fnbtnProceedClick() {
    fnClearToNormal('cboTransactionType', 'cboAccountType', BRtxtContraAccountID, "txtValueDate");
    fnShowMsg(null, null, false);
    var AccountID = "";
    //if (dtBHSRescheduleTrxPost.Rows[0].ClientContribution != 0) {
    if (fnGetValue("txtClientContribution") != "") {
        if (IsValid() == false)
            return false;
        AccountID = fnGetValue('cboTransactionType') == "C" ? gCashierAccount : BRtxtContraAccountID.getValue();
    }
    else
        AccountID = BRtxtContraAccountID.getValue();
    fnBtnDisable("PROCEED");


    //fnGetValue("txtLocalAmount")==""?0:fnGetValue("txtLocalAmount")

    frmRescheduleTrxPosting.btnProceedClick(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanSeries"),
    fnGetValue('cboTransactionType') == null ? "" : fnGetValue('cboTransactionType'), fnGetValue("cboAccountType") == null ? "" : fnGetValue("cboAccountType"), AccountID, fnSetGridDate(WorkingDate),
    fnGetUIDate("txtValueDate"), fnGetValue("txtRef"), dtBHSRescheduleTrxPost.Rows[0].CurrencyID,
    fnGetValue("txtClientContribution") == "" ? 0 : fnGetValue("txtClientContribution"), fnGetValue("txtLocalAmount") == "" ? 0 : fnGetValue("txtLocalAmount"), fnGetValue("txtExchangeRate") == "" ? 0 : fnGetValue("txtExchangeRate"),
    MeanRate, fnGetValue("txtForexGainLoss") == "" ? 0 : fnGetValue("txtForexGainLoss"), fnGetValue("txtNarration"), "4404", fnbtnProceed_CallBack);
    return false;
}
function fnbtnProceed_CallBack(response) {
    var ds = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("PROCEED");
        return false;
    }
    if (response.value.bResponse) {
        dtTransaction = _getTable("dt_Transactions", ds[0]);
        if (dtTransaction != null)
            dsTransaction.t_Transactions.Rows = dtTransaction.Rows;
        fnBindGrid();
        fnDisableFields("txtRef", 'btnProceed', 'cboTransactionType', 'cboAccountType', 'txtLocalAmount', 'txtExchangeRate', "txtValueDate", 'txtNarration');
        BRtxtContraAccountID.setDisable();
        fnEnableFields('btnSave', 'btnCancel');
        fnSetFocus('btnSave');
    }
    else
        fnBtnEnable("PROCEED");
}
var row;
var SelectedRow;
var grid;
var MasterTable;
function fnBindGrid() {
    /*grid = new BRTable("LoanPreClosurePost");
    var gridView = [["AccountType","100"],["AccountID","115"],["Name","215"],["TrxDescription","120"],["TrxType","65"],["Amount","140"]];
    grid.SetData(dsTransaction.t_Transactions,gridView);
    grid.EnableSelection(true);
    //gE("DivGrid").innerHTML=grid; 
    grid.SetSelection(0);*/
    if (dtTransaction != undefined && dtTransaction != null)
        updateGrid(dtTransaction, "RadGrid1");

    /* if (dtTransaction.Rows.length > 0) {
     OnRowSelection(MasterTable._dataSource[0]);
     row = MasterTable.get_dataItems()[0];
     row.set_selected(true);
     SelectedRow = row._dataItem;
 }
*/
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
function OnRowSelection(SelectedRow) {
}
function RowSelected(sender, eventArgs) {
    grid = sender;
    MasterTable = grid.get_masterTableView();
    row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
    //cell = MasterTable.getCellByColumnUniqueName(row, "ClientID");
    SelectedRow = row._dataItem;
    OnRowSelection(SelectedRow);

}
function IsValid() {
    fnClearToNormal("cboTransactionType", "txtValueDate", "cboAccountType", BRtxtContraAccountID);
    if (gE("cboAccountType").disabled == true && fnGetValue("cboAccountType") == null) {
        var Common = [new br_ctl_val("cboTransactionType", "1645", "T"),
                  new br_ctl_val("txtValueDate", ["1620", "304010"], "T", "D", 3, WorkingDate)];
    }
    else {
        var Common = [new br_ctl_val("cboTransactionType", "1645", "T"),
                      new br_ctl_val("cboAccountType", "1655", "T"),
                      new br_ctl_val("txtValueDate", ["1620", "304010"], "T", "D", 3, WorkingDate)];
    }
    if (fnGetValue('cboTransactionType') == "T") { // && fnGetFloat(fnGetValue("txtLocalAmount")) != 0
        var Acc = [new br_ctl_val([BRtxtContraAccountID], "801051", "T")];
        Common = Common.concat(Acc);
    }
    if (fnDoValidate(Common) == false)
        return false;
    return true;
}
function txtBranchID_KeyDown(oEdit, newText, oEvent) {
    if (BRtxtBranchID.IDControl_ID.Element.disabled == false) {
        BRtxtBranchID.setControlStatusToFalse();
        if (newText != 113)
            return false;
        BRtxtBranchID.BrModule = "BranchID";
        BRtxtBranchID.F2KeyHelp();
    }
}
function txtBranchID_GetDescription(oEdit, newText, oEvent) {
    if (!BRtxtBranchID.checkValidControl()) {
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
    }
}
function txtClientID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtClientID.IDControl_ID.Element.disabled == false) {
        if (BRtxtClientID.getValue() != "")
            fnShowMsg("");
        BRtxtClientID.setControlStatusToFalse();
        if (oNewText == 113) {
            BRtxtClientID.BrModule = "ClientAccountID";
            var advFilter = new Array();
            advFilter[0] = "ProductTypeID ='LN'";
            advFilter[1] = "OurBranchID=\'" + fnTrim(BRtxtBranchID.getValue()) + "\'";
            BRtxtClientID.F2KeyHelp(advFilter);
            return false;
        }
    }
}

function txtClientID_GetDescription(oEdit, oNewText, oEvent) {
    if (BRtxtClientID.getValue() == "") {
        BRtxtClientID.setDescription("");
        return false;
    }
    if (BRtxtClientID.getValue() != "")
        fnClearToNormal(BRtxtClientID);
    if (!BRtxtClientID.checkValidControl()) {
        BRtxtClientID.ControlType = "ClientAccountID";
        var advFilter = new Array();
        advFilter[0] = "ProductTypeID ='LN'";
        advFilter[1] = "OurBranchID=\'" + fnTrim(BRtxtBranchID.getValue()) + "\'";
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
            //            advFilter[1]=  "ProductTypeID ='LN'";  
            //            advFilter[2]=  "AccountStatusID='AA'";   
            if (BRtxtClientID.getDescription() != "")
                advFilter[1] = "ClientID=\'" + fnTrim(BRtxtClientID.getValue()) + "\'";
            BRtxtAccountID.BrModule = "RescheduleIniAccount";
            BRtxtAccountID.F2KeyHelp(advFilter);
            return false;
        }
    }
}
function txtContraAccountID_KeyDown(oEdit, oNewText, oEvent) {
    isF2Clicked = false;
    fnClearToNormal("cboAccountType");
    var Common = [new br_ctl_val("cboAccountType", "1655", "T")];
    if (fnDoValidate(Common) == false)
        return false;
    if (BRtxtContraAccountID.IDControl_ID.Element.disabled == false) {

        BRtxtContraAccountID.setControlStatusToFalse(oNewText);
        if (oNewText != 113)
            return false;
        isF2Clicked = true;
        var advFilter = new Array();
        advFilter[0] = "OurBranchID=\'" + fnTrim(BRtxtBranchID.getValue()) + "\'";
        advFilter[1] = "CurrencyID=\'" + dtBHSRescheduleTrxPost.Rows[0].CurrencyID + "\'";
        advFilter[2] = "ClientID=\'" + fnTrim(BRtxtClientID.getValue()) + "\'";

        if (fnGetValue('cboAccountType').toUpperCase() == "G")
            BRtxtContraAccountID.BrModule = "GLCrTrxAllowID ";
        else
            BRtxtContraAccountID.BrModule = "AccountCrTrxAllowID";
        if (BRtxtContraAccountID.F2KeyHelp(advFilter))
            isF2Clicked = false;
        BRtxtContraAccountID.setControlStatusToFalse(oNewText);
        fnShowMsg(null, null, false);
    }
}
function txtContraAccountID_GetDescription(oEdit, oNewText, oEvent) {
    fnClearToNormal("cboAccountType");
    var Common = [new br_ctl_val("cboAccountType", "1655", "T")];
    if (fnDoValidate(Common) == false)
        return false;

    if (!BRtxtContraAccountID.checkValidControl()) {
        if (isF2Clicked || BRtxtContraAccountID.getValue() == "") {
            //                fnShowMsg("");
            //                fnClearToNormal(BRtxtContraAccountID);
            BRtxtContraAccountID.setDescription("");
            return false;
        }
        isF2Clicked = true;
        fnShowMsg("");
        var response = frmRescheduleTrxPosting.GetAccountDetails(fnTrim(BRtxtContraAccountID.getValue()), fnGetValue("cboTransactionType"), fnGetValue("cboAccountType"), BRtxtBranchID.getValue(), dtBHSRescheduleTrxPost.Rows[0].CurrencyID);
        //Fill the Data in behined the scene 
        var res = GetAJAXRespVal(response);
        if (response.value == null) {
            fnShowMsg("1305", 'Red', false);
            return false;
        }
        if (response.value.bResponse) {
            fnShowMsg(null, null, false);
            fnClearToNormal(BRtxtContraAccountID);
            dtBHSTransactions = _getTable("dt_BHSTransactions", res[0]);
            var dtReminder = _getTable("dt_TrxReminder", res[0]);
            BRtxtContraAccountID.setDescription(dtBHSTransactions.Rows[0].AccountName);
        }
        else {
            if (!BRtxtContraAccountID.IsValid && BRtxtContraAccountID.getValue() != "") {
                if (response.value.ErrorCode == "")
                    fnShowMsg('801051', 'Red', false);
                BRtxtContraAccountID.setDescription('');
                fnSetErrorColor(BRtxtContraAccountID);
                BRtxtContraAccountID.setFocus();
                return false;
            }
            BRtxtContraAccountID.setDescription('');
            fnSetErrorColor(BRtxtContraAccountID);
            BRtxtContraAccountID.setFocus();
        }
    }
}
function fncboTransactionTypeClick() {
    if (fnGetValue('cboTransactionType') != null) {
        if (!fnGetCurrencyRate())
            return false;
        fnSetValue('txtTill', "");
        fnEnableFields('btnProceed');
        fnShowMsg(null, null, false);
        if (EventID == "ADD") {
            switch (fnGetValue('cboTransactionType').toUpperCase()) {
                case "C": if (isCashier == false) {
                    fnDisableFields('btnProceed');
                    fnShowMsg("313019", "Red", false, fnGetValue('_OperatorID'));
                    fnSetFocus("cboTransactionType");
                    return false;
                }
                    if (IsDenominationReqd)
                        fnEnableFields('btnDenomination');
                    fnSetUIDate("txtValueDate", WorkingDate);
                    fnDisableFields("txtValueDate");
                    fnSetValue('txtTill', TillName);
                    fnSetValue("cboAccountType", "G");
                    BRtxtContraAccountID.setValue("");
                    BRtxtContraAccountID.setDescription("");
                    fnClearToNormal(BRtxtContraAccountID, "cboAccountType");
                    fnDisableFields("cboAccountType");
                    BRtxtContraAccountID.setDisable();
                    fnEnableFields('txtRef');
                    fnSetFocus('txtRef');
                    break;
                case "T": if (IsDenominationReqd)
                    fnDisableFields('btnDenomination');
                    fnEnableFields("cboAccountType", "txtValueDate");
                    BRtxtContraAccountID.setEnable();
                    fnSetFocus("cboAccountType");
                    break;

            }
            fnSetFocus("cboTransactionType");
            return true;
        }
    }
    else {
        fnShowMsg(null, null, false);
        fnClearToNormal(BRtxtContraAccountID, "cboAccountType");
        BRtxtContraAccountID.setValue("");
        BRtxtContraAccountID.setDescription("");
        BRtxtContraAccountID.setDisable();
        fnSetUIDate("txtValueDate", WorkingDate);
        fnSelectCombo("cboAccountType");
        fnDisableFields("cboAccountType", "txtValueDate");
        return true;
    }
}
function fnAcComboChange() {
    fnShowMsg("");
    fnSetValue(BRtxtContraAccountID, "", "");
}
function fnGetCurrencyRate() {
    var response;
    // IF product Currency is equal to local currency then send productID for validation 
    // otherwise allow trx currency validation is not required.
    if (fnCheckNull(dtBHSRescheduleTrxPost.Rows[0].CurrencyID).toUpperCase() != LocalCurrency.toUpperCase()) {
        response = frmRescheduleTrxPosting.GetCurrencyDetails(dtBHSRescheduleTrxPost.Rows[0].CurrencyID, fnGetValue('cboTransactionType') == "C" ? "CSH" : "REV", LocalCurrency, dtBHSRescheduleTrxPost.Rows[0].ProductID);
        var res = GetAJAXRespVal(response);
        if (response.value == null) {
            fnShowMsg("1305", 'Red', false);
            return false;
        }
        if (response.value.bResponse) {
            dtCurrecnyRates = _getTable("dt_CurrencyRates", res[1]);
            if (fnCheckNull(dtBHSRescheduleTrxPost.Rows[0].CurrencyID).toUpperCase() == LocalCurrency.toUpperCase()) {
                if (fnGetValue("txtClientContribution") != "") {
                    fnSetValue("txtExchangeRate", 1);
                    fnDisableFields("txtExchangeRate");
                }
            }
            else {
                // IF account Currency is not local fill the currency details with Account Currency
                if (fnGetValue("txtClientContribution") != "") {
                    fnEnableFields("txtExchangeRate");
                    fnSetValue("txtExchangeRate", dtCurrecnyRates.Rows[0].BuyingRate);  // Calculate the Local Amt
                    MeanRate = dtCurrecnyRates.Rows[0].MeanRate;
                    fnCalProfitLoss();
                    fnLocalAmt();
                }
            }
        }
    }
    else {
        if (fnGetValue("txtClientContribution") != "") {
            fnSetValue("txtExchangeRate", 1);
            fnDisableFields("txtExchangeRate");
            fnSetValue("txtLocalAmount", fnGetValue("txtClientContribution"));
            fnSetValue("txtForexGainLoss", 0);
        }

    }
    return true;
}

function fnLocalAmt() {
    fnShowMsg("");
    var response = frmRescheduleTrxPosting.CalcLocalAmt(fnGetValue("txtNetAmount"), fnGetValue("txtExchangeRate"));
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        return false;
    }
    if (response.value.bResponse)
        eval(res);
}

function fnCalProfitLoss() {
    fnShowMsg("");
    var response = frmRescheduleTrxPosting.CalcProfitLoss(fnGetValue("txtNetAmount"), fnGetValue("txtExchangeRate"), MeanRate);
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        return false;
    }
    if (response.value.bResponse) {
        eval(res);
        fnCalcProfitLoss("txtForexGainLoss", res, "CR");
    }
}
function fnCalcProfitLoss(profitCtrlName, gainloss, TranType) {
    if (gainloss < 0) {
        gE(brGetControlId(profitCtrlName)).style.color = "red";
        fnSetValue(profitCtrlName, gainloss * -1);
    }
    else {
        gE(brGetControlId(profitCtrlName)).style.color = "black";
        fnSetValue(profitCtrlName, gainloss);
    }
    return false;
}
function fnOnExchangeRate() {
    fnClearToNormal("txtExchangeRate");
    fnEnableFields('btnProceed');
    var response = frmRescheduleTrxPosting.ValidateExRate(LocalCurrency, fnGetValue("txtExchangeRate"), fnGetValue('cboTransactionType') == "C" ? "CSH" : "REV", dtBHSRescheduleTrxPost.Rows[0].CurrencyID, BRtxtBranchID.getValue());
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        return false;
    }
    if (response.value.bResponse) {
        eval(res);
        fnCalProfitLoss();
        fnLocalAmt();
    }
    else {
        fnSetFieldsToEmptyValue("txtForexGainLoss");
        fnClearTextBox("txtLocalAmount");
        fnDisableFields('btnProceed');
        fnSetErrorColor("txtExchangeRate");
        fnSetFocus("txtExchangeRate");
    }
}
function fnUserRights(strEvent) {
    EventID = strEvent;
    fnBtnDisable(EventID);
    frmRescheduleTrxPosting.UserRights(EventID, BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanSeries"), fnRights_CallBack);
    return false;
}
function fnRights_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable(EventID);
        return false;
    }
    if (response.value.bResponse) {
        if (!IsTrxAllow) {
            fnShowMsg("314017", 'Red', false);
            fnBtnEnable(EventID);
            EventID = "NONE";
            return false;
        }
        switch (EventID.toUpperCase()) {
            case "ADD":
                if (dtBHSRescheduleTrxPost.Rows[0].StatusID == "FP") {
                    if (dtBHSRescheduleTrxPost.Rows[0].WFAdvStageID == "40BOOK" && dtBHSRescheduleTrxPost.Rows[0].WFAppstatusID == "PEN") {

                    }
                    else {
                        fnShowMsg('440401', 'Red', false);
                        fnBtnEnable(EventID);
                        EventID = "NONE";
                        return false;
                    }
                }//dtBHSRescheduleTrxPost
                //  if (dtBHSRescheduleTrxPost.Rows[0].ClientContribution == 0) {
                if (fnGetValue('cboTransactionType') == "C" && IsDenominationReqd)
                    fnEnableFields('btnDenomination', 'txtClientContribution');
                fnSetUIDate("txtValueDate", WorkingDate);
                fnDisableFields("btnAdd", "btnSave", "txtValueDate");
                fnEnableFields("btnProceed", "btnCancel", "cboTransactionType", "cboAccountType", "txtRef", "txtNarration");
                BRtxtContraAccountID.setEnable();
                if (fnGetValue('cboTransactionType') == "C")
                    BRtxtContraAccountID.setDisable();
                fncboTransactionTypeClick();
                fnEnableFields('txtClientContribution');
                fnSetFocus("txtClientContribution");
                //}
                //else {
                //    fnEnableFields('btnProceed');
                //    fnDisableFields('btnSave');
                //    fnSetUIDate("txtValueDate", WorkingDate);
                //    fnSetFocus('btnSave');
                //}
                EventID = "ADD";
                break;
            case "NONE":
                EventID = "NONE";
                break;
        }
    }
    else
        fnBtnEnable(EventID);
}
function fnBindData() {
    fnSetValue("txtClientContribution", dtBHSRescheduleTrxPost.Rows[0].ClientContribution);
    fnSetValue(BRtxtClientID, dtBHSRescheduleTrxPost.Rows[0].ClientID, dtBHSRescheduleTrxPost.Rows[0].ClientName);
    BRtxtAccountID.setDescription(dtBHSRescheduleTrxPost.Rows[0].AccountName);
    fnSetValue("txtLoanSeries", dtBHSRescheduleTrxPost.Rows[0].LoanSeries);
    fnSetValue("txtLoanAmount", dtBHSRescheduleTrxPost.Rows[0].LoanAmount);
    fnSetValue("txtLoanBalance", dtBHSRescheduleTrxPost.Rows[0].LoanBalance);
    fnSetValue("txtProposedAmount", dtBHSRescheduleTrxPost.Rows[0].ProposedAmount);
    fnSetValue("txtStatus", dtBHSRescheduleTrxPost.Rows[0].Status);
    fnSetValue("txtCreatedBy", dtBHSRescheduleTrxPost.Rows[0].CreatedBy);
    fnSetValue("txtCreatedOn", fnSetGridDate(dtBHSRescheduleTrxPost.Rows[0].CreatedOn));
    fnSetValue("txtModifiedBy", dtBHSRescheduleTrxPost.Rows[0].ModifiedBy);
    fnSetValue("txtModifiedOn", fnSetGridDate(dtBHSRescheduleTrxPost.Rows[0].ModifiedOn));
    fnSetValue("txtSupervisedBy", dtBHSRescheduleTrxPost.Rows[0].SupervisedBy);
    fnSetValue("txtSupervisedOn", fnSetGridDate(dtBHSRescheduleTrxPost.Rows[0].SupervisedOn));
    fnSetValue("txtBHSNetAmount", "0");
    fnSetValue("txtProductID", dtBHSRescheduleTrxPost.Rows[0].ProductID);
}

function fnPageUnload() {
    if (EventID == "EDIT")
        fnUserRights("NONE");
    EventID = "NONE";
    dtBHSRescheduleTrxPost = null;
    dtCurrecnyRates = null;
    MeanRate = 0;
    dtTransaction = null;
    dsTransaction = null;
    grid = null;
    dsRescheduleTrxPost = null;
    dsDenomination = null;
    denominationAmt = 0;
    dtBHSTransactions = null;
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
    OnRowSelection1(SelectedRow);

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


function OnRowSelection(SelectedRow) {
    if (dtTransactionLocal != null && dtTransactionLocal.Rows.length > 0) {
        fnSetValue("hdnUpdateCount", SelectedRow.UpdateCount);
        fnSetValue("txtModifiedBy", SelectedRow.ModifiedBy);
        fnSetValue("txtModifiedOn", fnSetGridDate(SelectedRow.ModifiedOn));
        fnSetValue("txtSupervisedBy", fnCheckNull(SelectedRow.SupervisedBy));
        fnSetValue("txtSupervisedOn", fnSetGridDate(SelectedRow.SupervisedOn));
        fnSetValue("txtCreatedOn", fnSetGridDate(SelectedRow.CreatedOn));
        fnSetValue("txtCreatedBy", fnCheckNull(SelectedRow.CreatedBy));
        fnSetValue("txtBankID", fnCheckNull(SelectedRow.BankID));
        fnSetValue("txtBranchID", fnCheckNull(SelectedRow.BranchID));
        fnSetValue("txtAccountID", fnCheckNull(SelectedRow.AccountID));
        fnSetValue("txtInstitutionName", fnCheckNull(SelectedRow.InstitutionName));
        fnSetValue("txtBranchName", fnCheckNull(SelectedRow.BranchName));
        fnSetValue("txtAdvanceBalance", fnCheckNull(SelectedRow.Balance));
        fnSetValue("txtTerms", fnCheckNull(SelectedRow.Term));
        //fnSetValue(BRtxtClientID, SelectedRow.ClientID, SelectedRow.Name);
        rowInd = SelectedRow.Index;

        if (gE('btnAlter').isDisabled == false) {
            fnSetFocus("btnAlter");
        }
        for (var k = 0; k < dtTransactionLocal.Rows.length; k++) {
            index = 0;
            if (dtClientBank.Rows[k] || dtTransactionLocal.Rows[k]) {
                if (SelectedRow.ClientID == dtTransactionLocal.Rows[k].ClientID) {
                    index = k;
                    return false;
                }
            }
        }
    }
}
function BindGrid(dtTransactionLocal) {
    updateGrid(dtTransactionLocal, "RadGrid1");
    OnRowSelection(MasterTable._dataSource[0]);
    if (row != 0)
        row = MasterTable.get_dataItems()[0];
    row.set_selected(true);
    SelectedRow = row._dataItem;
}
function OnSelection() {

}