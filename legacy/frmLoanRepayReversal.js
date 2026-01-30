// JScript File
var dtTransactions;
var dtBHSTransactions;
//var grid;
var Mode = "";
var MasterTable = null;
var row = null;
var cell = null;
var j = null;
var intRows = 0;
var WorkingDate;
var IsTrxAllow;
var BranchStatus;
var BranchStatusID;
var AccountID;
var isF2Clicked = true;
var dsTransactions = null;
var ActionStatus = 0;
var dsTransactionsLocal = null;


function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoanRepayReversal.Data_Load(UrlQueryString, DataLoad_CallBack);
    return false;
}
//fnSetUIDate("dtFromDate", FromDtTemp);
function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);
    fnEnableFields("btnView");
    fnSetValue("lblDayStatus1", BranchStatus);
    fnSetValue(BRtxtBranchID, fnGetValue("_BranchID"), fnGetValue("_BranchName"));
    fnSetValue("txtSystemDate", fnSetGridDate(WorkingDate));
    BRtxtAccountID.setValue(fnGetValue("hdnAccountID"));
    BRtxtClientID.setValue(fnGetValue("hdnClientID"));
    BRtxtAccountID.setDescription(fnGetValue("hdnAccountName"));
    BRtxtClientID.setDescription(fnGetValue("hdnClientName"));
    BRtxtClientID.setDisable();
    BRtxtAccountID.setDisable();
    fnClearDate("dtFromDate", "dtToDate");
    dsTransactions = DS_LoanRepayReversal.getDS_LoanRepayReversal();
    if (fnGetValue("lblDayStatus1") == "Closed") {
        fnShowMsg('311702', 'RED', false);
    }
}

function fnbtnViewClick() {
    fnShowMsg(null, null, false);
    var Common = [new br_ctl_val([BRtxtAccountID], "1520", "T"),
                  new br_ctl_val([BRtxtClientID], "1595", "F")];
    if (fnDoValidate(Common) == false)
        return false;

    if (fnGetUIDate("dtFromDate") == "") {
        fnSetErrorMsgColor();
        fnSetMessage(GetMessageById('862204'));
        fnSetFocus("dtFromDate");
        fnSetErrorColor("dtFromDate");
        return false;
    }
    if (fnGetUIDate("dtToDate") == "") {
        fnSetErrorMsgColor();
        fnSetMessage(GetMessageById('862205'));
        fnSetFocus("dtToDate");
        fnSetErrorColor("dtToDate");
        return false;
    }
    fnBtnDisable("VIEW");
    frmLoanRepayReversal.btnViewClick(BRtxtAccountID.getValue(), fnGetValue("dtFromDate"), fnGetValue("dtToDate"), fnbtnView_Callback);
    return false;
}

function fnbtnView_Callback(response) {
    fnShowMsg(null, null, false);
    var ds = GetAJAXRespVal(response);
    eval(ds);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("VIEW");
        return false;
    }
    if (response.value.bResponse == true) {
        dtTransactions = DS_LoanRepayReversal.getDS_LoanRepayReversal().t_LoanRepayReversal;
        dtBHSTransactions = DS_LoanRepayReversal.getDS_LoanRepayReversal().t_LoanRepayReversalBHS;

        if (dtTransactions == null || dtTransactions.Rows.length <= 0) {

            fnShowMsg("1011", "Red", false);
            fnEnableFields("btnCancel");
            fnSetFocus("btnCancel"); 
        }
        else {

            fnBindData(dtTransactions, false);
            fnEnableFields("btnReverseTransaction", "btnCancel");
            fnDisableFields("btnView");
            BRtxtClientID.setDisable();
            BRtxtAccountID.setDisable();
            fnSetFocus("btnReverseTransaction");
            if (BranchStatusID == "C") {
                fnEnableFields("btnCancel");
                fnDisableFields("btnView", "btnReverseTransaction");
                BRtxtClientID.setDisable();
                BRtxtAccountID.setDisable();
                fnSetFocus("btnCancel");
                fnShowMsg('311603', 'Red', false);
            }
        }

    }
    else {
        fnEnableFields("btnCancel");
        fnSetFocus("btnCancel");
        BRtxtClientID.setDisable();
        BRtxtAccountID.setDisable();
    }
}

function fnbtnReverseTransactionClick() {
    fnShowMsg(null, null, false);
    // dsTransactionsLocal = DS_LoanRepayReversalLocal.getDS_LoanRepayReversalLocal();
    dsTransactionsLocal = dsTransactions;
    var MyCount = 0;
    var dtLenght = dtTransactions.Rows.length;
    var i = 0;
    //dsTransactions.t_LoanRepayReversal.Rows[0] = new DS_LoanRepayReversal.DR_LoanRepayReversal();
    //var drTransactions = dsTransactions.t_LoanRepayReversal.Rows[0];
    //drTransactions.OurBranchID = fnGetValue('_BranchID');
    //drTransactions.LoanAccountID = BRtxtAccountID.getValue();
    //drTransactions.LoanSeries = fnGetValue("hdnLoanSeries");
    //drTransactions.CreatedBy = fnGetValue('_OperatorID');
    ////  drTransactions.ContraAccountID = BRtxtContraAccountID.getValue();
    //// drTransactions.cboAccountType = fnGetValue('cboAccountType');
    ////drTransactions.CreatedOn=fnGetValue('txtSystemDate');             
    //fnDisableFields("btnReverseTransaction");


    //if (dtTransactions != null) {
    //    //for (var i = 0; i < dtLenght; i++) {
    //    //    if (ParseToBool(dtTransactions.Rows[i]["IsSelected"]) != true) {
    //    //        //var Row_ = DS_LoanRepayReversalLocal.DR_LoanRepayReversal();
    //    //        //Row_ = dtTransactions.Rows[i];
    //    //        //dsTransactionsLocal.t_LoanRepayReversal.Rows[MyCount] = Row_;

    //    //        //dsTransactionsLocal.t_LoanRepayReversal.Rows.splice(MyCount, 1);
    //    //        dtTransactions.Rows.splice(i, 1);
    //    //        //dtClientLocal = dsLocal.t_LoanRepayReversal;
    //    //        MyCount++;



    //    //    }
    //    //}
    //    while (i < dtLenght) {
    //        if (dtTransactions.Rows[i]["Selected"] != "Yes") {
    //            dsTransactionsLocal.t_LoanRepayReversal.Rows.splice(i, 1);
    //            //var Row_ = DS_LoanRepayReversalLocal.DR_LoanRepayReversal();
    //            //Row_ = dtTransactions.Rows[i];
    //            //dsTransactionsLocal.t_LoanRepayReversal.Rows[MyCount] = Row_;
    //            //MyCount++;
    //        }
    //        i++;
    //    }
    //}




    if (BRtxtAccountID.getValue() != "") {
        dtTransactions.Rows[0].LoanAccountID = BRtxtAccountID.getValue();;
        dtTransactions.Rows[0].LoanSeries = fnGetValue("hdnLoanSeries");;
    }

    //if (dsTransactionsLocal.t_LoanRepayReversal.Rows == 0) {
    //    fnShowMsg("444006", "Red", false);
    //    fnDisableFields("btnReverseTransaction");
    //    return false;
    //}

    //if (BRDialog(1, '311701') == true)
    BRDialog(1, '311701', null, function (confirm) {
        if (confirm) {
            frmLoanRepayReversal.fnbtnReverseTransactionClick(PassToAjax(dsTransactionsLocal), BRtxtBranchID.getValue(), fnbtnReverseTransactionClick_CallBack);
        } else {
            fnBtnEnable("ReverseTransaction");
        }
    });
    return false;

}
function fnbtnReverseTransactionClick_CallBack(response) {
    var ds = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("Done");
        return false;
    }
    if (response.value.bResponse == true) {
        fnEnableFields("btnView");
        fnDisableFields("btnReverseTransaction", "btnCancel");
        fnAllClearFields();
        BRtxtAccountID.setEnable();
        BRtxtClientID.setEnable();
        BRtxtAccountID.setFocus();
        fnShowMsg("1021", "Blue", false);
    }
    else
        fnBtnEnable("Done");
}

function fnbtnCancelClick(oButton, oEvent) {
    fnEnableFields("btnView");
    fnDisableFields("btnReverseTransaction", "btnCancel");
    fnAllClearFields();
    fnShowMsg("");
    if (dtTransactions != undefined && dtTransactions != null) {
        dtTransactions.Rows.length = 0;
        fnBindGrid(dtTransactions);
    }
    return false;
}

function fnBindData(dtTransactions, val) {
    fnBindGrid(dtTransactions);
    if (dtBHSTransactions.Rows.length > 0) {
        intRows = dtBHSTransactions.Rows.length;

        fnSetValue("txtCurrencyID", dtBHSTransactions.Rows[0].CurrencyID);
        fnSetValue("txtSystemDate", fnSetGridDate(WorkingDate));
        fnSetValue("txtProductID", dtBHSTransactions.Rows[0].ProductID);
        fnSetValue("lblDayStatus1", BranchStatus);
        BRtxtClientID.setValue(dtBHSTransactions.Rows[0].ClientID);
        BRtxtClientID.setDescription(dtBHSTransactions.Rows[0].ClientName);
    }
}

function fnBindGrid(dt) {
    updateGrid(dt, "RadGrid1");
}

function txtClientID_KeyDown(oEdit, newText, oEvent) {
    if (BRtxtClientID.getValue() != "")
        fnShowMsg("");
    if (BRtxtClientID.IDControl_ID.Element.disabled == false) {
        BRtxtClientID.setControlStatusToFalse(newText);
        var advFilterArr = new Array();
        if (newText != 113)
            return;
        BRtxtClientID.BrModule = "ClientActiveID";
        BRtxtClientID.F2KeyHelp(advFilterArr);
    }
}

function txtClientID_GetDescription(oEdit, newText, oEvent) {
    if (BRtxtClientID.getValue() == "") {
        BRtxtClientID.setDescription('');
        return false;
    }
    else
        if (!BRtxtClientID.checkValidControl()) {
            BRtxtClientID.ControlType = "ClientActiveID";
            gE('lblMessage').innerHTML = "";
            var ret = BRtxtClientID.GetDescription();
            if (gE('lblMessage').innerHTML != "") {
                fnSetErrorColor(BRtxtClientID);
                BRtxtClientID.setFocus();
                fnClearImage();
                return false;
            }
            if (ret) {
                fnShowMsg("");
            }
            else {
                if (BRtxtClientID.getValue() != "" && BRtxtClientID.IsValid == 0) {
                    fnShowMsg("1595", "Red", false);
                    fnSetErrorColor(BRtxtClientID);
                    BRtxtClientID.setFocus();
                    return false;
                }
            }
        }
}

function txtAccountID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtAccountID.IDControl_ID.Element.disabled == false) {
        BRtxtAccountID.setControlStatusToFalse(oNewText);
        if (oNewText == 113) {
            fnShowMsg("");
            var advFilter = new Array();
            advFilter[0] = "OurBranchID=\'" + BRtxtBranchID.getValue() + "\'";
            advFilter[1] = "LoanStatusID IN ('A' ,'N')";
            if (BRtxtClientID.getValue() != "")
                advFilter[2] = "ClientID=\'" + BRtxtClientID.getValue() + "\'";
            BRtxtAccountID.BrModule = "LoanID";
            BRtxtAccountID.F2KeyHelp(advFilter);
            return false;
        }
    }
}

function txtAccountID_GetDescription(oEdit, oNewText, oEvent) {
    if (BRtxtAccountID.getValue() == "") {
        BRtxtAccountID.setDescription();
        return false;
    }
    else
        if (!BRtxtAccountID.checkValidControl()) {
            BRtxtAccountID.BranchID = fnTrim(BRtxtBranchID.getValue());
            var advFilter = new Array();
            advFilter[0] = "OurBranchID=\'" + BRtxtBranchID.getValue() + "\'";
            advFilter[1] = "LoanStatusID IN ('A' ,'N')";
            if (BRtxtClientID.getValue() != "")
                advFilter[2] = "ClientID=\'" + BRtxtClientID.getValue() + "\'";
            BRtxtAccountID.ControlType = "LoanID";
            gE('lblMessage').innerHTML = "";
            var ret = BRtxtAccountID.GetDescription(advFilter);
            if (gE('lblMessage').innerHTML != "") {
                fnSetErrorColor(BRtxtAccountID);
                BRtxtAccountID.setFocus();
                fnClearImage();
                return false;
            }
            if (!ret && fnTrim(oNewText) != "") {
                fnSetErrorColor(BRtxtAccountID);
                fnShowMsg('1520', 'red', false);
                BRtxtAccountID.setFocus();
                return false;
            }
            else {
                fnShowMsg(null, null, false);
                BRtxtAccountID.IDControl_ID.Element.style.backgroundColor = "white";
            }
        }
}

function fnAllClearFields() {
    fnClearTextBox("txtCurrencyID", "txtSystemDate", "txtProductID");
    fnSetValue("lblDayStatus1", "");
}

function fnPageUnLoad() {
    dtTransactions = null;
    dtBHSTransactions = null;
}

function DataBound(sender, eventArgs) {
    for (var intR = 0; intR < intRows; intR++) {
        var boundRow = sender.get_masterTableView()._dataSource[intR];
        gE("RadGrid1_ctl00__" + intR + "_SelectCheckBox").disabled = false;
        if (boundRow.Select == true || boundRow.Select == 1) {
            gE("RadGrid1_ctl00__" + intR + "_SelectCheckBox").checked = true;
            sender.get_masterTableView().get_dataItems()[intR].set_selected(true);
        }
        else {
            gE("RadGrid1_ctl00__" + intR + "_SelectCheckBox").checked = false;
            sender.get_masterTableView().get_dataItems()[intR].set_selected(false);
        }
    }
}

function RowSelected(sender, eventArgs) {
    fnShowMsg(null, null, false);
    var grid = sender;
    var MasterTable = grid.get_masterTableView();
    var row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
    SelectedRow = row._dataItem;
    //    fnEditedRecords(eventArgs.get_itemIndexHierarchical());
    //    fnSelection();
    rowIndex = eventArgs.get_itemIndexHierarchical();
    dtTransactions.Rows[parseInt(rowIndex)].Selected = "Yes";
    dsTransactions.t_LoanRepayReversal.Rows = dtTransactions.Rows;
    dsTransactions.t_LoanRepayReversal.Rows[parseInt(rowIndex)].Selected = "Yes";
}

function RowDeselected(sender, eventArgs) {
    var grid = sender;
    MasterTable = grid.get_masterTableView();
    row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
    SelectedRow = row._dataItem;
    //    fnEditedRecords(eventArgs.get_itemIndexHierarchical());
    //    fnSelection();
    rowIndex = eventArgs.get_itemIndexHierarchical();
    dtTransactions.Rows[parseInt(rowIndex)].Selected = "No";
    dsTransactions.t_LoanRepayReversal.Rows = dtTransactions.Rows;
    dsTransactions.t_LoanRepayReversal.Rows[parseInt(rowIndex)].Selected = "No";

}

function GetSelectedIndex() {
    if (row == null) {
        if (MasterTable != null)
            row = MasterTable.get_dataItems()[0];
    }
    j = row != undefined && row != null ? row._itemIndexHierarchical : 0;
    return j;
}