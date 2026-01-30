// JScript File
var dtAccountGuarantor = null;
var dtBHS;
var EventID = "";
var Direction = 0;
var popupElement = null;
var F2Flag = 0;
var GFlag = 0;
var GuarantorID = "";
var Temp_dtAccountGuarantor = null;

function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmAccountGuarantor.Data_Load(UrlQueryString, DataLoad_CallBack);
}

function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);
    fnSetValue("hdnEditMode", "NONE");
    popupElement = fnCreateElements(true, true, "fnReAssign");
    fnCommonDiablefields();
    fnEnableFields('cboGuarantorTypeID');
    fnSelectCombo("cboGuarantorTypeID");
    if (fnGetValue("hdnBRModule") == 4030) {
        if (fnGetValue("hdnODstautsID").toUpperCase() != 'A' || fnGetValue("hdnAccountStatusID").toUpperCase() != 'AA')
            fnEnableFields("txtGuarantorID", "btnBack");
        else
            fnEnableFields("txtGuarantorID",  "btnBack", "btnAdd");
    }
    else {
        if (fnGetValue("hdnloanAccountStatusID").toUpperCase() != 'A')
            fnEnableFields("txtGuarantorID", "btnBack");
        else
            fnEnableFields("txtGuarantorID", "btnBack", "btnAdd");
    }
    fnClearToNormal("txtGuarantorID", "txtGuaranteeAmount");
    fnSetFocus("txtGuarantorID");
    frmAccountGuarantor.btnViewClick(fnGetValue("txtGuarantorID"), fnGetValue("hdnAccountID"), fnGetValue("hdnOurBranchID"), Direction, fnGetValue("hdnAccountSeries"), fnbtnView_CallBack);//place it for hard code "strAccountID"
}

function fnReAssign() {
    return false;
}


function fnbtnView_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("VIEW");
        return false;
    }
    if (response.value.bResponse == true) {
        eval(res);
        if (res[2] != 5) {
            fnSetValue("hdnSVUpdateCount", res[1]);
            fnSetValue("hdnEventID", res[2]);
            fnSetValue("hdnEditOperator", res[3]);
        }
        fnShowMsg("");

        // Added by Rani--
        //getGridData();
        //Added by RANI --ENDS--
        if (res[4]) {

            dtAccountGuarantorLoadData = _getTable("dt_AccountGuarantors", res[0]);
            dtBHSLoadData = _getTable("dt_BHSAccountGuarantors", res[0]);
            for (var selected = 0; selected < dtAccountGuarantor.Rows.length; selected++) {
             
                if (fnGetValue("txtGuarantorID") == dtAccountGuarantor.Rows[selected].GuarantorID) {
                    fnShowMsg("403004", "Red", false);
                    fnEnableFields("btnAdd", "btnBack");
                    fnDisableFields("btnCancel", "btnSave", "txtGuaranteeAmount", "txtRemarks");
                    return false
                }
            }

            fnFillData(dtAccountGuarantorLoadData, dtBHSLoadData, 0)
            fnDisableFields("btnEdit", "btnAdd", "btnBack");
            fnEnableFields("btnCancel", "btnSave", "txtGuaranteeAmount", "txtRemarks");
            fnSetFocus("txtGuaranteeAmount");
        }
        else{
            switch (res[2]) {
                case "0":
                    dtAccountGuarantor = _getTable("dt_AccountGuarantors", res[0]);
                    dtBHS = _getTable("dt_BHSAccountGuarantors", res[0]);
                    if (dtAccountGuarantor == null && dtBHS == null) {
                        if (GFlag == 0) {
                            fnDisableFields("btnCancel", "btnEdit", "btnSave");
                            fnEnableFields("btnAdd", "btnBack", "txtGuarantorID");
                        }
                        else {
                            fnDisableFields("btnEdit", "btnAdd", "btnBack", "btnSave");
                            fnEnableFields("btnSave", "btnCancel", "txtGuarantorID");
                        }
                        fnShowMsg("403005", "Red", false);
                        fnDisableFields("txtGuaranteeAmount", "txtRemarks");
                        fnSetErrorColor("txtGuarantorID");
                        fnSetFocus("txtGuarantorID");
                        fnBindGrid(dtAccountGuarantor)
                        if (fnGetValue('lblMessage') != "") {
                            fnDisableFields("btnAdd");
                            fnSetFocus("btnCancel");
                        }
                        return false;
                    }


                    if (Direction == 1 || Direction === -1) {
                        var drAccountGuarantor = dtAccountGuarantor.Rows[0];
                        fnSetValue("txtGuarantorID", fnCheckNull(drAccountGuarantor.GuarantorID));
                    }
                    if (dtAccountGuarantor == null || dtAccountGuarantor.Rows.length <= 0) {
                        fnDisableFields("btnEdit", "btnAdd", "btnBack");
                        fnEnableFields("btnCancel", "btnSave", "txtGuaranteeAmount", "txtRemarks");
                        fnSetFocus("txtGuaranteeAmount");
                    }
                    fnBindGrid(dtAccountGuarantor)
                    break;
                case "2":
                    if (fnGetValue("hdnEditOperator") == fnGetValue("_OperatorID")) {
                        dtAccountGuarantor = _getTable("dt_AccountGuarantors", res[0]);
                        if (dtAccountGuarantor == null) {
                            fnShowMsg("1012", 'Red', false);
                            return false;
                        }
                        dtBHS = _getTable("dt_BHSAccountGuarantors", res[0]);

                        fnBindGrid(dtAccountGuarantor)
                        fnSetValue("txtGuarantorReleventID", fnCheckNull(dtAccountGuarantor.Rows[0].GuarantorReleventID));
                        fnSetValue("txtGuarantorReleventIDDesc", fnCheckNull(dtAccountGuarantor.Rows[0].GuarantorName));
                        fnShowMsg('1010', 'red', false);
                        fnDisableFields('btnAdd', 'btnSave');
                        fnEnableFields('btnEdit', 'btnCancel');
                    }
                    else {
                        fnShowMsg('1012', 'red', false);
                        fnCommonDiablefields();
                        fnDisableFields('btnAdd', 'btnSave', 'btnEdit');
                        fnEnableFields('btnCancel');
                        fnSetFocus('btnCancel');
                    }
                    break;
                case "3":
                    dtAccountGuarantor = _getTable("dt_AccountGuarantors", res[0]);
                    dtBHS = _getTable("dt_BHSAccountGuarantors", res[0]);
                    fnBindGrid(dtAccountGuarantor)
                    if (!(fnGetValue("hdnEditOperator") == fnGetValue("_OperatorID"))) {
                        fnShowMsg("1013", 'Red', false);
                        fnCommonDiablefields();
                        fnDisableFields("txtGuarantorID", "btnEdit");
                        fnEnableFields("btnCancel", "btnBack");
                        fnSetFocus('btnCancel');
                    }
                    else {
                        fnSetValue("txtGuarantorReleventID", dtAccountGuarantor.Rows[0].GuarantorReleventID);
                        fnSetValue("txtGuarantorReleventIDDesc", dtAccountGuarantor.Rows[0].GuarantorName);
                        fnShowMsg('1010', 'red', false);

                    }
                    break;

            }
        }
        Direction = 0;
    }
    else
        fnBtnEnable("VIEW");
}


function fnbtnSaveClick() {
    fnShowMsg("");
    fnClearToNormal("txtGuaranteeAmount");
    if (fnIsValid() == false)
        return false;
    var strRemarks = null;
    //if (fnGetValue("hdnIsSupervised") == "1") {
    //    strRemarks = BRDialog(4);
    //    if (strRemarks == null) return false;
    //}

    fnDisableFields('btnSave');

    frmAccountGuarantor_btnSaveClick = function () {
        fnSetValue("hdnRemarks", strRemarks);
        var ds = DS_AccountGuarantorsNew.getDS_AccountGuarantorsNew();
        var newRow = new DS_AccountGuarantorsNew.DR_AccountGuarantors;
        ds.t_AccountGuarantors.Rows[0] = newRow;
        newRow.OurBranchID = fnGetValue("hdnOurBranchID");
        newRow.AccountID = fnGetValue("hdnAccountID");
        newRow.AccountSeries = fnGetValue("hdnAccountSeries");
        newRow.GuarantorID = fnGetValue("txtGuarantorID");
        newRow.GuarantorReleventID = fnGetValue("txtGuarantorReleventID");
        newRow.GuarantorName = fnGetValue("txtGuarantorReleventIDDesc");
        newRow.GuaranteeAmount = fnGetValue("txtGuaranteeAmount") == "" ? 0 : fnGetValue("txtGuaranteeAmount");
        newRow.Remarks = fnGetValue("txtRemarks");
        if (EventID.toUpperCase() == "ADD") {
            newRow.UpdateCount = "2";
            newRow.CreatedBy = fnGetValue("_OperatorID");
        }
        else if (EventID.toUpperCase() == "EDIT" && fnGetValue("hdnEventID") == "2") {
            newRow.UpdateCount = "2";
            //newRow.CreatedBy=fnGetValue("_OperatorID");
            newRow.ModifiedBy = fnGetValue("_OperatorID");
            newRow.CreatedBy = fnGetValue("txtCreatedBy");
            newRow.CreatedOn = fnGetValue("txtCreatedOn");
        }
        else {
            newRow.UpdateCount = fnGetValue("hdnUpdateCount");
            newRow.ModifiedBy = fnGetValue("_OperatorID");
            newRow.CreatedBy = fnGetValue("txtCreatedBy");
            newRow.CreatedOn = fnGetValue("txtCreatedOn");
        }
        frmAccountGuarantor.btnSaveClick(PassToAjax(ds), fnGetValue("hdnEditMode"), strRemarks, fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnAccountSeries"), fnGetValue("hdnIsSupervised"), fnbtnSave_CallBack);
    }

    if (fnGetValue("hdnIsSupervised") == "1") {
        //strRemarks = BRDialog(4);
        strRemarks_callback = function (_remark) {
            if (_remark == null) return false;
            else {
                strRemarks = _remark;
                frmAccountGuarantor_btnSaveClick();
            }
        }

        BRDialog(4, "", null, strRemarks_callback);
    }
    else {
        frmAccountGuarantor_btnSaveClick();
    }

    return false;
}

function fnbtnSave_CallBack(response) {
    var ds = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("SAVE");
        return false;
    }
    if (response.value.bResponse) {
        if (EventID.toUpperCase() == "ADD" || EventID.toUpperCase() == "EDIT") {
            if (fnGetValue("hdnIsSupervised") == "1")
                fnShowMsg('1020', 'blue', false);
            else
                fnShowMsg('1021', 'blue', false);
        }
        fnSetValue("hdnEditMode", "NONE");
        fnDisableFields("btnEdit", "btnSave", "btnCancel", 'cboGuarantorTypeID');
        fnSelectCombo('cboGuarantorTypeID');
        fnEnableFields("btnAdd", "btnBack");
        fnClearToNormal("txtGuaranteeAmount", "cboGuarantorTypeID");
        fnClearCtrls();
        fnClearTextBox("txtGuarantorID");
        fnEnableFields("txtGuarantorID", "cboGuarantorTypeID");
        fnSetFocus("txtGuarantorID");
        EventID = "NONE";
        //SetValid();
    }
    else
        fnBtnEnable('SAVE');
}

function fnbtnCancelClick() {
    if (fnGetValue("hdnEditMode").toUpperCase() == "EDIT") {
        //if (!BRDialog(1, "1100"))
        //    return false;
        fnbtnCancelClickEDIT_Confirm = function (Confirm) {
            if (Confirm) {
                fnUserRights("NONE");
                fnClearToNormal("txtGuaranteeAmount");
                dtAccountGuarantor = DS_AccountGuarantorsNew.getDS_AccountGuarantorsNew.t_AccountGuarantors;
                dtBHS = DS_AccountGuarantorsNew.getDS_AccountGuarantorsNew.t_BHSAccountGuarantors;
                fnFillData(dtAccountGuarantor, dtBHS, 0);
                //SetValid();
            }
            else
                return false;
        }
        BRDialog(1, "1100", null, fnbtnCancelClickEDIT_Confirm);
    }
    else if (fnGetValue("hdnEditMode").toUpperCase() == "ADD") {
        //if (!BRDialog(1, "1100"))
        //    return false;

        fnbtnCancelClickADD_Confirm = function (Confirm) {
            if (Confirm) {
                fnSetValue("hdnEditMode", "NONE");
                fnClearCtrls();
                fnClearTextBox("txtGuarantorID");
                fnEnableFields("txtGuarantorID");
                fnSelectCombo('cboGuarantorTypeID');
                fnClearToNormal("txtGuarantorID", "cboGuarantorTypeID");
                fnDisableFields("btnEdit", "btnSave", "btnCancel", "cboGuarantorTypeID");
                fnEnableFields("btnAdd", "btnBack", "cboGuarantorTypeID");
                fnSetFocus("cboGuarantorTypeID");
                EventID = "NONE";
                GFlag = 0;

                //SetValid();
            }
            else
                return false;
        }
        BRDialog(1, "1100", null, fnbtnCancelClickADD_Confirm);
    }
    else {
        fnClearCtrls();
        fnDisableFields("btnEdit", "btnSave", "btnCancel", "btnAdd");
        fnSetValue("hdnEditMode", "NONE");
        fnClearToNormal("txtGuarantorID");
        fnClearTextBox("txtGuarantorID");
        fnEnableFields("txtGuarantorID");
        fnPageLoad();
        dtAccountGuarantor = null;
        dtBHS = null;
        //SetValid();
    }
    fnShowMsg("");
    return false;
}


function f2Search(e) {
    if (fnGetControl("txtGuarantorID").disabled == false) {

        if (document.all)
            fntxtGuarantorID_KeyDown("", "113", e.KeyDown, null);
        else
            fntxtGuarantorID_KeyDown("", "113", e, null);
    }
    else
        return false;
}

function fntxtGuarantorID_KeyDown(oEdit, keycode, oEvent, obj) {
    F2Flag = 0;
    fnSetNoPostback(oEvent);
    if (keycode == 113) {
        var strArrParam = new Array();
        var AdvFilterArr = new Array();
        var search;
        F2Flag = 1;
        strArrParam[0] = fnGetValue("txtGuarantorID");
        var UnsuperviseKey = "[OurBranchID:" + fnGetValue('hdnOurBranchID') + "][AccountID:" + fnGetValue('hdnAccountID') + "][GuarantorID:" + fnGetValue('txtGuarantorID') + "]";
        if (fnGetValue("hdnEditMode").toUpperCase() == "NONE") {
            fnSetValue("hdnBRModule", "LoanCollateral");
            AdvFilterArr[0] = "OurBranchID=\'" + fnGetValue("hdnOurBranchID") + "\'";
            AdvFilterArr[1] = "AccountID =\'" + fnGetValue("hdnAccountID") + "\'";
            if (fnGetValue("hdnAccountSeries") == 0)
                AdvFilterArr[2] = "AccountSeries=0";
            else
                AdvFilterArr[2] = "AccountSeries =\'" + fnGetValue("hdnAccountSeries") + "\'";
            search = new BRSearch(INIGetCaption("403016"), "AccountGuarantorID", strArrParam, AdvFilterArr, UnsuperviseKey);
        }
        else if (EventID.toUpperCase() == "ADD") {
            if (fnGetControl('cboGuarantorTypeID').selectedIndex == 0) {
                fnShowMsg('403014', 'Red', false);
                fnSetErrorColor('cboGuarantorTypeID');
                fnSetFocus('cboGuarantorTypeID');
                return false;
            }
            fnSetValue("hdnBRModule", "LoanCollateral");
            AdvFilterArr[0] = "BankID=\'" + fnGetValue("_BankID") + "\'";
            AdvFilterArr[1] = "GuarantorRelevantID <> \'" + fnGetValue("hdnClientID") + "\'";
            AdvFilterArr[2] = "GuarantorTypeID=\'" + fnGetValue('cboGuarantorTypeID') + "\'";
            fnShowMsg("");
            fnClearToNormal("txtGuarantorID");
            search = new BRSearch(INIGetCaption("403013"), "GuarantorID", strArrParam, AdvFilterArr);
        }
        var ret = search.Search();
        functionCallBack.ret_func = function (ret) {
            if (ret != null) {
                fnSetValue("txtGuarantorID", ret[0]);
                frmAccountGuarantor.btnViewClick(fnGetValue("txtGuarantorID"), fnGetValue("hdnAccountID"), fnGetValue("hdnOurBranchID"), Direction, fnGetValue("hdnAccountSeries"), fnbtnView_CallBack);//place it for hard code "strAccountID"
            }
        }

        return false;
    }
    if (keycode == 9 || (keycode > 31 && keycode < 41) || (keycode > 44 && keycode < 47) || (keycode == 8 || keycode == 13) || (keycode > 64 && keycode < 91))
        oEvent.cancel = false;
    if ((oEvent.event.shiftKey == false && (keycode > 47 && keycode < 58)) || (keycode > 95 && keycode < 106))
        oEvent.cancel = false;
    if (keycode == 13) {
        //frmAccountGuarantor.btnViewClick(fnGetValue("txtGuarantorID"), fnGetValue("hdnAccountID"), fnGetValue("hdnOurBranchID"), Direction, fnGetValue("hdnAccountSeries"), fnbtnView_CallBack);//place it for hard code "strAccountID"
    }
}

function fnGuarantorKeyPress(oEdit, keyCode, oEvent, obj) {
    if (keyCode >= 97 && keyCode <= 122) {
        oEvent.keyCode = keyCode - 32;
        gE('txtGuarantorID').value += oEvent.keyCode;
    }
    else if ((keyCode >= 65 && keyCode <= 91) || (keyCode >= 48 && keyCode <= 57))
        gE('txtGuarantorID').value += oEvent.keyCode;
    else
        oEvent.cancel = true;
}

function fnChkReasonLength(event) {
    var strReason = fnGetValue('txtRemarks');
    if (strReason.length >= 255) {
        if (isIE6)
            window.event.returnValue = false;
        else {
            oEvent.preventDefault();
            return false;
        }
    }
    //    var strReason=fnGetValue('txtRemarks');
    //    if(strReason.length >= 255)
    //        event.keyCode="";
    //    return ;
}

function fnIsValid() {
    var Common = [new br_ctl_val("cboGuarantorTypeID", "403014", "T"),
                  new br_ctl_val("txtGuarantorID", "403005", "T")];
    if (fnDoValidate(Common) == false)
        return false;
    if (parseFloat(fnGetValue("txtGuaranteeAmount")) > (parseFloat(fnGetValue("txtMaxGuaranteeAmount")) - parseFloat(fnGetValue("txtAlreadyGuaranteedAmount")))) {
        fnShowMsg("403009", 'Red', false);
        fnSetFocus("txtGuaranteeAmount");
        fnSetErrorColor("txtGuaranteeAmount");
        return false;
    }
    if (EventID == "ADD" && (parseInt(fnGetValue("txtNoOfLoansAlreadyGuaranteed")) >= parseInt(fnGetValue("txtMaxNoOfLoans")))) {
        fnShowMsg("403010", 'Red', false);
        fnSetFocus("txtNoOfLoansAlreadyGuaranteed");
        return false;
    }
    if ((fnGetValue("hdnEditMode") == "ADD") && dtAccountGuarantor == null && dtBHS == null) {
        return false;
    }
    if (fnGetValue("txtGuaranteeAmount") == "" || parseFloat(fnGetValue("txtGuaranteeAmount")) == 0) {
        fnShowMsg("403015", 'Red', false);
        fnSetFocus("txtGuaranteeAmount");
        fnSetErrorColor("txtGuaranteeAmount");
        return false;
    }
    return true;
}

function fnFillData(dtAccountGuarantorData, dtBHSData, SelectRow) {
    SelectRow=SelectRow =='undefined' ? 0 : SelectRow;
    if (dtBHSData != null && dtBHSData.Rows.length > 0) {
        fnSetValue("txtGuarantorReleventID", dtBHSData.Rows[SelectRow].GuarantorRelevantID);
        fnSetValue("txtGuarantorReleventIDDesc", dtBHSData.Rows[SelectRow].GuarantorName);
        fnSetValue("cboGuarantorTypeID", fnCheckNull(dtBHSData.Rows[SelectRow].GuarantorTypeID));
        fnSetValue("txtGuaranteeSignedBy", fnCheckNull(dtBHSData.Rows[SelectRow].GuaranteeSignedBy));
        fnSetValue("txtMaxGuaranteeAmount", fnCheckNull(dtBHSData.Rows[SelectRow].MaxGuaranteeAmount));
        fnSetValue("txtAlreadyGuaranteedAmount", fnCheckNull(dtBHSData.Rows[SelectRow].AlreadyGuarantedAmount));
        fnSetValue("txtMaxNoOfLoans", fnCheckNull(dtBHSData.Rows[SelectRow].MaxNoOfLoans));
        fnSetValue("txtNoOfLoansAlreadyGuaranteed", fnCheckNull(dtBHSData.Rows[SelectRow].NoOfLoansAlreadyGuaranted));
        fnSetValue("txtNetworth", fnCheckNull(dtBHSData.Rows[SelectRow].NetWorth));
        fnSetValue("txtLiability", fnCheckNull(dtBHSData.Rows[SelectRow].Liability));
    }

    if (dtAccountGuarantorData != null && dtAccountGuarantorData.Rows.length > 0) {
        var drAccountGuarantorData = dtAccountGuarantorData.Rows[SelectRow];
        fnSetValue("txtGuarantorID", fnCheckNull(drAccountGuarantorData.GuarantorID));
        fnSetValue("txtGuaranteeAmount", fnCheckNull(drAccountGuarantorData.GuaranteeAmount));
        fnSetValue("txtRemarks", fnCheckNull(drAccountGuarantorData.Remarks));
        fnSetValue("txtCreatedBy", fnCheckNull(drAccountGuarantorData.CreatedBy));
        fnSetValue("txtCreatedOn", fnSetGridDate(fnCheckNull(drAccountGuarantorData.CreatedOn)));
        fnSetValue("txtModifiedBy", fnCheckNull(drAccountGuarantorData.ModifiedBy));
        fnSetValue("txtModifiedOn", fnSetGridDate(fnCheckNull(drAccountGuarantorData.ModifiedOn)));
        fnSetValue("txtSupervisedBy", fnCheckNull(drAccountGuarantorData.SupervisedBy));
        fnSetValue("txtSupervisedOn", fnSetGridDate(fnCheckNull(drAccountGuarantorData.SupervisedOn)));
        fnSetValue("hdnUpdateCount", dtAccountGuarantorData.Rows[SelectRow].UpdateCount);
    }

    
    fnCommonDiablefields();
    fnClearToNormal('cboGuarantorTypeID');
    fnDisableFields("btnSave");
    fnEnableFields("btnEdit", "btnCancel", "btnBack", "btnAdd");

    if (!fnGetValue("txtGuaranteeAmount") == "") {
        fnSetFocus("btnEdit");
    }
    if (fnGetValue("txtGuaranteeAmount") == "") {
        fnDisableFields("btnEdit");
        fnEnableFields("btnAdd");
        fnSetFocus("btnAdd");
    }
    if (fnGetValue("hdnBRModule") == 4030) {
        if (fnGetValue("hdnODstautsID").toUpperCase() != 'A' || fnGetValue("hdnAccountStatusID").toUpperCase() != 'AA') {
            fnDisableFields("btnSave", "btnAdd", "btnEdit", "btnCancel", "btnBack");
            fnEnableFields("btnCancel", "btnBack");
            fnShowMsg('400004', 'red', false);
        }
    }
    else {
        if (fnGetValue("hdnloanAccountStatusID").toUpperCase() != 'A') {
            fnDisableFields("btnSave", "btnAdd", "btnEdit", "btnCancel", "btnBack");
            fnEnableFields("btnCancel", "btnBack");
            fnShowMsg('430002', 'red', false);
        }
    }
}

function fnCommonDiablefields() {
    fnDisableFields("txtGuarantorID", "txtGuarantorReleventID", "cboGuarantorTypeID", "txtGuarantorReleventIDDesc", "txtGuaranteeAmount", "txtRemarks");
}

function fnClearCtrls() {
    fnClearToNormal("txtGuaranteeAmount");
    fnClearTextBox("txtGuaranteeSignedBy", "txtMaxGuaranteeAmount", "txtAlreadyGuaranteedAmount", "txtMaxNoOfLoans", "txtNoOfLoansAlreadyGuaranteed",
    "txtNetworth", "txtLiability", "txtGuarantorReleventID", "txtGuarantorReleventIDDesc",
    "txtGuaranteeAmount", "txtRemarks", "txtCreatedBy", "txtCreatedOn", "txtModifiedBy",
    "txtModifiedOn", "txtSupervisedBy", "txtSupervisedOn");
}

function fnbuttonClick() {
    var strDialog = "../Overdraft/popGuarantorDetail.aspx?&SessionID=" + fnGetSessionID() + "&BranchID=" + fnGetValue('hdnOurBranchID') + "&GuarantorID=" + fnGetValue("txtGuarantorID");
    showPopWin(strDialog, 500, 260, null, null);
}

function fnUserRights(strEvent) {
    EventID = strEvent;
    fnBtnDisable(EventID);
    frmAccountGuarantor.UserRights(EventID, fnGetValue("hdnOurBranchID"), fnGetValue("hdnAccountID"), EventID == "ADD" ? "0" : fnGetValue("txtGuarantorID"), fnGetValue("hdnSVUpdateCount") == "" ? "0" : fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnAccountSeries"), fnRights_CallBack);
    return false;
}

function fnRights_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable(EventID);
        return false;
    }
    if (response.value.bResponse == true) {
        fnSetValue('hdnIsSupervised', res);
        switch (EventID.toUpperCase()) {
            case "ADD":
                fnShowMsg("");
                fnSetValue("hdnEditMode", "ADD");
                fnClearCtrls();
                fnClearToNormal("txtGuarantorID");
                fnClearTextBox("txtGuarantorID");
                fnDisableFields("txtGuaranteeAmount", "txtRemarks", "btnAdd","btnEdit", "btnBack");
                fnEnableFields("btnSave", "btnCancel", "txtGuaranteeAmount", "txtRemarks", "txtGuarantorID", "cboGuarantorTypeID");
                fnSetFocus("cboGuarantorTypeID");
                //SetInValid();
                break;
            case "EDIT":
                if (fnGetValue("hdnEditOperator") != "") {
                    if (fnGetValue("hdnEditOperator") != fnGetValue("_OperatorID")) {
                        fnShowMsg('1013', 'red', false);
                        fnBtnEnable(EventID);
                        return false;
                    }
                }
                fnSetValue("hdnEditMode", "EDIT");
                fnDisableFields("btnAdd", "btnEdit", "btnBack");
                fnEnableFields("txtGuaranteeAmount", "txtRemarks", "btnSave", "btnCancel");
                fnSetFocus("txtGuaranteeAmount");
                //SetInValid();
                break;
            case "NONE":
                dtAccountGuarantor = DS_AccountGuarantorsNew.getDS_AccountGuarantorsNew.t_AccountGuarantors;
                dtBHS = DS_AccountGuarantorsNew.getDS_AccountGuarantorsNew.t_BHSAccountGuarantors;
                fnFillData(dtAccountGuarantor, dtBHS, 0);
                fnSetValue("hdnEditMode", "NONE");
                EventID = "NONE";
                break;
        }
    }
    else
        fnBtnEnable(EventID);
}

function fnGuarantorBlur(oEdit, keyCode, oEvent, obj) {
    //if ((fnGetValue("hdnEditMode").toUpperCase() == "ADD")) {
    //    GuarantorID = fnGetValue("txtGuarantorID");
    //    if (fnGetValue("txtGuarantorID") != "")
    //        //frmAccountGuarantor.btnViewClick(fnGetValue("txtGuarantorID"), fnGetValue("hdnAccountID"), fnGetValue("hdnOurBranchID"), Direction, fnGetValue("hdnAccountSeries"), fnbtnView_CallBack);//place it for hard code "strAccountID"
    //    fnDisableFields("btnAdd", "btnEdit", "btnSave");
    //    fnEnableFields("btnSave", "btnCancel");
    //    GFlag = 1;
    //    return false;
    //}
    //if (fnGetValue("txtGuarantorID") == fnGetValue("hdnClientID")) {
    //    fnShowMsg('403001', 'red', false);
    //    fnSetErrorColor("txtGuarantorID");
    //    return false;
    //}

    return false
}

function fnpageUnload() {
    dtAccountGuarantor = null;
    dtBHS = null;
    popupElement = null;
    if (fnGetValue('hdnEditMode') == 'EDIT')
        frmAccountGuarantor.UserRights("NONE", fnGetValue('hdnOurBranchID'), fnGetValue('hdnAccountID'), fnGetValue("txtGuarantorID"), fnGetValue("hdnSVUpdateCount"));
    return false;
}

//-- Added by Rani--

function clientClose() {
    var MasterTable = grid.get_masterTableView();
    MasterTable.rebind();
    
    return false;
}
function TopRowSelected(sender, eventArgs) {
    grid = sender;
    MasterTable = grid.get_masterTableView();

    if (eventArgs._itemIndexHierarchical == 0) {
        OnRowSelection(0);
    }
    else {
        OnRowSelection(0);
    }
}

function OnRowSelected(sender, eventArgs) {
    var grid = sender;
    var MasterTable = grid.get_masterTableView();
    var row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
    SelectedRow = row._dataItem;

    var intR = parseInt(row._itemIndexHierarchical);
    intCurrentRow = intR;

    OnRowSelection(intCurrentRow);
}
function fnBindGrid(dt) {

    updateGrid(dt, "RadGrid1");
    if (dt.Rows.length > 0) {
        for (var selected = 0; selected < dt.Rows.length; selected++) {
            row = MasterTable.get_dataItems()[selected];
            row.set_selected(false);
        }
    }
}

function OnRowSelection(SelectedRow) {

    fnFillData(dtAccountGuarantor, dtBHS, SelectedRow);

                //if (dtBHS != null && dtBHS.Rows.length > 0) {
                //    fnSetValue("txtGuarantorReleventID", dtBHS.Rows[SelectedRow].GuarantorRelevantID);
                //    fnSetValue("txtGuarantorReleventIDDesc", dtBHS.Rows[SelectedRow].GuarantorName);
                //    fnSetValue("cboGuarantorTypeID", fnCheckNull(dtBHS.Rows[SelectedRow].GuarantorTypeID));
                //    fnSetValue("txtGuaranteeSignedBy", fnCheckNull(dtBHS.Rows[SelectedRow].GuaranteeSignedBy));
                //    fnSetValue("txtMaxGuaranteeAmount", fnCheckNull(dtBHS.Rows[SelectedRow].MaxGuaranteeAmount));
                //    fnSetValue("txtAlreadyGuaranteedAmount", fnCheckNull(dtBHS.Rows[SelectedRow].AlreadyGuarantedAmount));
                //    fnSetValue("txtMaxNoOfLoans", fnCheckNull(dtBHS.Rows[SelectedRow].MaxNoOfLoans));
                //    fnSetValue("txtNoOfLoansAlreadyGuaranteed", fnCheckNull(dtBHS.Rows[SelectedRow].NoOfLoansAlreadyGuaranted));
                //    fnSetValue("txtNetworth", fnCheckNull(dtBHS.Rows[SelectedRow].NetWorth));
                //    fnSetValue("txtLiability", fnCheckNull(dtBHS.Rows[SelectedRow].Liability));
                //}

                //if (dtAccountGuarantor != null && dtAccountGuarantor.Rows.length > 0) {
                //    var drAccountGuarantor = dtAccountGuarantor.Rows[SelectedRow];
                //    fnSetValue("txtGuarantorID", fnCheckNull(drAccountGuarantor.GuarantorID));
                //    fnSetValue("txtGuaranteeAmount", fnCheckNull(drAccountGuarantor.GuaranteeAmount));
                //    fnSetValue("txtRemarks", fnCheckNull(drAccountGuarantor.Remarks));
                //    fnSetValue("txtCreatedBy", fnCheckNull(drAccountGuarantor.CreatedBy));
                //    fnSetValue("txtCreatedOn", fnSetGridDate(fnCheckNull(drAccountGuarantor.CreatedOn)));
                //    fnSetValue("txtModifiedBy", fnCheckNull(drAccountGuarantor.ModifiedBy));
                //    fnSetValue("txtModifiedOn", fnSetGridDate(fnCheckNull(drAccountGuarantor.ModifiedOn)));
                //    fnSetValue("txtSupervisedBy", fnCheckNull(drAccountGuarantor.SupervisedBy));
                //    fnSetValue("txtSupervisedOn", fnSetGridDate(fnCheckNull(drAccountGuarantor.SupervisedOn)));
                //    fnSetValue("hdnUpdateCount", dtAccountGuarantor.Rows[0].UpdateCount);
                //}
            
    

}

function getGridData() {
    var direction = 0;
    var accountSeries;
    var response = frmAccountGuarantor.GridUpdate(fnGetValue("hdnAccountID"), fnGetValue("hdnOurBranchID"), direction, fnGetValue("hdnAccountSeries"));
    var res = GetAJAXRespVal(response);
    if (response.value == null)
        return false;
    if (response.value.bResponse == true) {
        Temp_dtAccountGuarantor = _getTable("dt_AccountGuarantors", res[0]);
        fnBindGrid(Temp_dtAccountGuarantor);
    }
}

//--Added by Rani--Ends--