var dtLoan = null;
var dtBHS;
var dtCollateralLimit = null;
var Mode = "";
var direction;
var ApporVal;
var SaveToMainTable = false;
var dtValidation;
var LmtVal;
var dtValidationData;

var Row = 0;
var intCurrentRow = 0;
var grid = null;
var MasterTable = null;
var row = null;
var cell = null;
var temp_dtLoan = null;

function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoanCollateral.Data_Load(UrlQueryString, fnPageLoad_CallBack);
    return false;
}
function fnPageLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(res);
    fnDisableFields("btnEdit", "btnDelete", "btnSave", "btnCancel", "btnWithdraw", "btnPrev", "btnNext");
    fnEnableFields("btnAdd", "btnBack");
    fnDisableFields("txtAssignedDate", "txtRefNo", "txtSanctionLimit", "txtExchangeRate", "txtOwner", "txtOwnerDesc", "txtCollateralType", "txtCollateralValue", "txtWithdrawnDate", "txtUsedCollateralValue", "txtCreatedBy", "txtCreatedOn", "txtSupervisedBy", "txtSupervisedOn", "txtModifiedBy", "txtModifiedOn");
    BRtxtCollateralID.setDisable();
    fnSetFocus("btnAdd");
    Mode = "NONE";
    if (fnGetValue("hdnModuleID") == "4310") {
        fnSetValue("lblLD", GetMessageById('431001').split('[')[0]);
        fnSetValue("lblLimitCollateralValue", GetMessageById('431003').split('[')[0]);
    }
    else {
        fnSetValue("lblLD", GetMessageById('431002').split('[')[0]);
        fnSetValue("lblLimitCollateralValue", GetMessageById('431004').split('[')[0]);
    }
    direction = 0;
    if (fnGetValue("hdnModuleID") == "4310") {

        frmLoanCollateral.btnViewClick(fnTrim(fnGetValue("hdnOurBranchID")), fnTrim(fnGetValue("hdnAccountID")), fnTrim(fnGetValue("hdnLoanSeries")), BRtxtCollateralID.getValue(), fnTrim(fnGetValue("txtRefNo")) == "" ? 0 : fnTrim(fnGetValue("txtRefNo")), null, fnGetValue("hdnModuleID"), direction, fnbtnView_CallBack);

    }
    else {
        if (BRtxtCollateralID.getValue() != "") {
            fnBtnDisable("VIEW");
            frmLoanCollateral.btnViewClick(fnTrim(fnGetValue("hdnOurBranchID")), null, null, BRtxtCollateralID.getValue(), fnTrim(fnGetValue("txtRefNo")) == "" ? 0 : fnTrim(fnGetValue("txtRefNo")), fnGetValue("hdnLimitID"), fnGetValue("hdnModuleID"), direction, fnbtnView_CallBack);
        }
        else {
            fnShowMsg('550501', 'Red', false);
            BRtxtCollateralID.setFocus();
            fnSetErrorColor(BRtxtCollateralID);
            fnSetValue(BRtxtCollateralID, "", "");
            fnBtnEnable("VIEW");
            return false;
        }
    }
    return false;
}


function fnbtnView_CallBack(response) {
    var strDeleteData;
    var strMeanRate;
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("VIEW");
        return false;
    }
    if (response.value.bResponse == true) {
        fnSetValue("hdnEventID", res[1]);
        if (fnGetValue("hdnEventID") != "5") {
            fnSetValue("hdnEditOperator", res[2]);
            fnSetValue("hdnSVUpdateCount", res[3]);
            strDeleteData = res[4];
            strMeanRate = res[5];
            dtLoan = _getTable("dt_LoanCollaterals", res[0]);
            dtBHS = _getTable("dt_BHSLoanCollateral", res[0]);
            dtCollateralLimit = _getTable("dt_LimitCollaterals", res[0]);
            dtValidation = _getTable("dt_BHSLoanCollateral", res[0]);
            //-Added by Rani--//
            fnBindGrid(dtLoan);
            //--Added by Rani--ENDS--//
        }

        switch (parseInt(fnGetValue("hdnEventID"))) {
            case 0:
                if (fnGetValue("hdnModuleID") == "4310") {
                    if (dtLoan.Rows.length >= 0 && dtBHS.Rows.length >= 0) {
                        BRtxtCollateralID.setDisable();
                        
                        if (Mode != "ADD") {
                            fnEnableFields("btnPrev", "btnNext");
                            fnEnableFields("btnAdd", "btnBack", "btnCancel");
                            fnDisableFields("btnEdit", "btnSave", "btnDelete", "btnPrev", "btnNext");
                            ///fnShowMsg("1011", 'Red', false);
                            fnSetFocus("btnAdd");

                        }
                        else {
                            fnEnableFields("txtApportionedRatio", "txtApportionedValue", "txtMargin");
                            fnSetFocus("txtApportionedRatio");
                            fnSetValue('txtMargin', fnGetValue('hdnTypeMarginID'));
                        }

                        fnBindData();
                    }
                    else {
                        fnEnableFields("btnPrev", "btnNext");
                        fnBindData();
                    }
                }
                else {
                    BRtxtCollateralID.setDisable();
                    fnBindDataLimit();
                }
                break;
            case 2:
                if (fnGetValue("hdnEditOperator") == fnGetValue("_OperatorID")) {
                    if (fnGetValue("hdnModuleID") == "4310")
                        fnBindData();
                    else
                        fnBindDataLimit();
                }
                else {
                    fnDisableFields("btnAdd", "btnEdit", "btnSave", "btnDelete", "btnPrev", "btnNext", "btnWithdraw");
                    fnEnableFields("btnBack", "btnCancel");
                    fnClearCtrls();
                    BRtxtCollateralID.setDisable();
                    fnShowMsg("1012", "Red", false);
                    fnSetFocus('btnCancel');
                }
                break;
            case 3:
                if (fnGetValue("hdnModuleID") == "4310")
                    fnBindData();
                else
                    fnBindDataLimit();
                if (fnGetValue("hdnEditOperator") == fnGetValue("_OperatorID")) {
                    if (fnGetValue("hdnModuleID") == "5560") {
                        if (dtCollateralLimit.Rows[0].WithdrawnDate == "") {
                            fnEnableFields("btnPrev", "btnNext", "btnEdit", "btnDelete", "btnCancel");
                            fnDisableFields("btnSave", "btnBack");
                            fnSetFocus('btnEdit');
                        }
                    }
                    if (fnGetValue("hdnModuleID") == "4310") {
                        if (dtLoan.Rows[0].WithdrawnDate == "") {
                            fnEnableFields("btnPrev", "btnNext", "btnEdit", "btnDelete", "btnCancel");
                            fnDisableFields("btnSave", "btnBack");
                        }
                    }
                }
                else {
                    fnEnableFields("btnPrev", "btnNext", "btnCancel", "btnBack");
                    fnDisableFields("btnAdd", "btnSave", "btnEdit", "btnDelete", "btnWithdraw");
                    fnShowMsg("1013", 'Red', false);
                    fnSetFocus('btnCancel');
                }
                break;
            case 4:
                fnClearCtrls();
                fnEnableFields("btnCancel", "btnBack");
                fnSetValue(BRtxtCollateralID, strDeleteData);
                fnDisableFields('btnDelete', 'btnAdd', 'btnEdit', 'btnSave', 'btnWithdraw', "btnPrev", "btnNext");
                fnShowMsg("1014", "Red", false);
                fnSetFocus('btnCancel');
                break;
            case 5:
                if (direction == -1) {
                    fnShowMsg("1050", "Red", false);
                    fnDisableFields("btnPrev");
                    fnEnableFields('btnNext');
                    fnSetFocusOnEOF();
                }
                else if (direction == 1) {
                    fnShowMsg("1051", "Red", false);
                    fnDisableFields("btnNext");
                    fnEnableFields('btnPrev');
                    fnSetFocusOnEOF();
                }
                break;
        }
        BRtxtCollateralID.setDisable();
        //fnDisableFields("btnView");
        fnEnableFields("btnBack");
    }
    else
        fnBtnEnable("VIEW");

}

function fnbtnNextClick() {
    fnShowMsg(null, null, false);
    direction = 1;
    if (fnGetValue("hdnModuleID") == "4310")
        frmLoanCollateral.btnViewClick(fnTrim(fnGetValue("hdnOurBranchID")), fnTrim(fnGetValue("hdnAccountID")), fnTrim(fnGetValue("hdnLoanSeries")), BRtxtCollateralID.getValue(), fnTrim(fnGetValue("txtRefNo")) == "" ? 0 : fnTrim(fnGetValue("txtRefNo")), null, fnGetValue("hdnModuleID"), direction, fnbtnView_CallBack);
    else
        frmLoanCollateral.btnViewClick(fnTrim(fnGetValue("hdnOurBranchID")), null, null, BRtxtCollateralID.getValue(), fnTrim(fnGetValue("txtRefNo")) == "" ? 0 : fnTrim(fnGetValue("txtRefNo")), fnGetValue("hdnLimitID"), fnGetValue("hdnModuleID"), direction, fnbtnView_CallBack);
    return false;
}

function fnbtnPrevClick() {
    fnShowMsg(null, null, false);
    direction = -1;
    if (fnGetValue("hdnModuleID") == "4310")
        frmLoanCollateral.btnViewClick(fnTrim(fnGetValue("hdnOurBranchID")), fnTrim(fnGetValue("hdnAccountID")), fnTrim(fnGetValue("hdnLoanSeries")), BRtxtCollateralID.getValue(), fnTrim(fnGetValue("txtRefNo")) == "" ? 0 : fnTrim(fnGetValue("txtRefNo")), null, fnGetValue("hdnModuleID"), direction, fnbtnView_CallBack);
    else
        frmLoanCollateral.btnViewClick(fnTrim(fnGetValue("hdnOurBranchID")), null, null, BRtxtCollateralID.getValue(), fnTrim(fnGetValue("txtRefNo")) == "" ? 0 : fnTrim(fnGetValue("txtRefNo")), fnGetValue("hdnLimitID"), fnGetValue("hdnModuleID"), direction, fnbtnView_CallBack);
    return false;
}

function fnbtnSaveClick() {
    fnShowMsg(null, null, false);
    if (Mode.toUpperCase() == "ADD") {
        if (!BRtxtCollateralID.getValue()) {
            fnShowMsg("550501", "Red", false);
            fnSetErrorColor(BRtxtCollateralID);
            BRtxtCollateralID.setFocus();
            return false;
        }
        if (fnGetValue("hdnModuleID") == "4310") {
            if (dtValidationData == null || dtValidationData.Rows.length <= 0) {
                fnShowMsg("556006", "Blue", false);
                return false;
            }
        }
        else {
            if (dtValidationData == null || dtValidationData.Rows.length <= 0) {
                fnShowMsg("556006", "Blue", false);
                return false;
            }
        }
    }
    var strRemarks;
    var DSCollateralLoan = DS_LoanLoanOptionalNew.getDS_LoanLoanOptionalNew();
    if (fnGetValue("hdnModuleID") == "4310")
        var row = new DS_LoanLoanOptionalNew.DR_LoanCollaterals();
    else
        var row = new DS_LoanLoanOptionalNew.DR_LimitCollaterals();
    if (Mode.toUpperCase() != "DELETE" && Mode.toUpperCase() != "WITHDRAW") {
        if (fnIsValid() == false)
            return false;
    }
    if (fnGetValue("hdnModuleID") == "4310") {
        switch (Mode.toUpperCase()) {
            case "ADD":
            case "EDIT":
                {
                    row.AccountID = fnGetValue("hdnAccountID");
                    row.CollateralID = fnTrim(BRtxtCollateralID.getValue());
                    row.Description = fnTrim(BRtxtCollateralID.getDescription());
                    row.RefNo = fnTrim(fnGetValue("txtRefNo")) == "" ? "0" : fnTrim(fnGetValue("txtRefNo"));
                    row.LoanSeries = fnGetValue("hdnLoanSeries");
                    row.OurBranchID = fnTrim(fnGetValue("hdnOurBranchID"));
                    row.AssignedDate = fnSetGridDate(WorkingDate);
                    row.ApportionedRatio = fnTrim(fnGetValue('txtApportionedRatio')) == "" ? 0 : fnTrim(fnGetValue("txtApportionedRatio"));
                    row.ApportionedValue = fnTrim(fnGetValue('txtApportionedValue')) == "" ? 0 : fnTrim(fnGetValue("txtApportionedValue"));
                    row.Margin = fnTrim(fnGetValue('txtMargin')) == "" ? fnGetValue('hdnTypeMarginID') : fnTrim(fnGetValue("txtMargin"));
                    var cal = CalNetColl();
                    fnSetValue("txtNetCollateralValue", cal);
                    row.NetCollateralValue = fnTrim(fnGetValue("txtNetCollateralValue")) == "" ? 0 : cal;
                    row.ExchangeRate = fnGetValue('txtExchangeRate');
                    if (Mode.toUpperCase() == "ADD") {
                        row.UpdateCount = "2";
                        //row.CreatedOn = formatDateString(WorkingDate); 
                        row.CreatedBy = fnTrim(fnGetValue("_OperatorID"));
                    }
                    else {
                        row.UpdateCount = fnGetValue("hdnUpdateCount");
                        if (fnGetValue("hdnIsSupervised") == "1")
                            row.CreatedOn = fnGetValue("txtCreatedOn");
                        row.CreatedBy = dtLoan.Rows[0].CreatedBy;
                        //row.ModifiedOn = formatDateString(WorkingDate); 
                        row.ModifiedBy = fnTrim(fnGetValue("_OperatorID"));
                    }
                }
                break;
            case "WITHDRAW":
                {
                    var strWithdraw = BRDialog(5, INIGetCaption("190522"));
                    if (strWithdraw == null) {
                        fnUserRights("NONE");
                        fnEnableFields("btnWithdraw");
                        return false;
                    }
                    row.OurBranchID = fnTrim(fnGetValue("hdnOurBranchID"));
                    row.AccountID = fnGetValue("hdnAccountID");
                    row.LoanSeries = fnGetValue("hdnLoanSeries");
                    row.CollateralID = fnTrim(BRtxtCollateralID.getValue());
                    row.Description = fnTrim(BRtxtCollateralID.getDescription());
                    row.RefNo = fnTrim(fnGetValue("txtRefNo")) == "" ? "0" : fnTrim(fnGetValue("txtRefNo"));
                    row.CollateralID = fnTrim(BRtxtCollateralID.getValue());
                    row.RefNo = fnTrim(fnGetValue("txtRefNo"));
                    row.WithDrawnBy = fnTrim(fnGetValue("_OperatorID"));
                    row.WithDrawnReason = strWithdraw;
                    row.UpdateCount = fnTrim(fnGetValue("hdnUpdateCount"));

                    if (fnGetValue("hdnIsSupervised") == "1") {
                        row.AssignedDate = fnSetGridDate(WorkingDate);
                        row.ApportionedRatio = fnTrim(fnGetValue('txtApportionedRatio')) == "" ? 0 : fnTrim(fnGetValue("txtApportionedRatio"));
                        row.ApportionedValue = fnTrim(fnGetValue('txtApportionedValue')) == "" ? 0 : fnTrim(fnGetValue("txtApportionedValue"));
                        row.Margin = fnTrim(fnGetValue('txtMargin')) == "" ? fnGetValue('hdnTypeMarginID') : fnTrim(fnGetValue("txtMargin"));
                        var cal = CalNetColl();
                        fnSetValue("txtNetCollateralValue", cal);
                        row.NetCollateralValue = fnTrim(fnGetValue("txtNetCollateralValue")) == "" ? 0 : cal;
                    }
                }
                break;
        }
    }
    else {
        switch (Mode.toUpperCase()) {
            case "ADD":
            case "EDIT":
                {
                    row.LimitID = fnTrim(fnGetValue("hdnLimitID"));
                    row.CollateralID = fnTrim(BRtxtCollateralID.getValue());
                    row.Description = fnTrim(BRtxtCollateralID.getDescription());
                    row.RefNo = fnTrim(fnGetValue("txtRefNo")) == "" ? "0" : fnTrim(fnGetValue("txtRefNo"));
                    row.OurBranchID = fnTrim(fnGetValue("hdnOurBranchID"));
                    row.AssignedDate = fnSetGridDate(WorkingDate);
                    row.ApportionedRatio = fnTrim(fnGetValue('txtApportionedRatio')) == "" ? 0 : fnTrim(fnGetValue("txtApportionedRatio"));
                    row.ApportionedValue = fnTrim(fnGetValue('txtApportionedValue')) == "" ? 0 : fnTrim(fnGetValue("txtApportionedValue"));
                    row.Margin = fnGetValue('txtMargin');
                    var cal = CalNetColl();
                    fnSetValue("txtNetCollateralValue", cal);
                    row.NetCollateralValue = fnTrim(fnGetValue("txtNetCollateralValue")) == "" ? 0 : cal;
                    row.ExchangeRate = fnGetValue('txtExchangeRate');

                    if (Mode.toUpperCase() == "ADD") {
                        row.UpdateCount = "2";
                        //row.CreatedOn = formatDateString(WorkingDate);
                        row.CreatedBy = fnTrim(fnGetValue("_OperatorID"));
                    }
                    else {
                        row.LimitCollateralStatusID = fnGetValue('hdnLmtCollateralStatus');
                        row.UpdateCount = fnGetValue("hdnUpdateCount");
                        if (fnGetValue("hdnIsSupervised") == "1")
                            row.CreatedOn = fnGetValue("txtCreatedOn");
                        row.CreatedBy = dtCollateralLimit.Rows[0].CreatedBy;
                        //row.ModifiedOn = formatDateString(WorkingDate); 
                        row.ModifiedBy = fnTrim(fnGetValue("_OperatorID"));
                    }
                }
                break;
            case "WITHDRAW":
                {
                    var strWithdraw = BRDialog(5, INIGetCaption("190522"));
                    if (strWithdraw == null) {
                        fnUserRights("NONE");
                        fnEnableFields("btnWithdraw");
                        return false;
                    }
                    row.LimitID = fnTrim(fnGetValue("hdnLimitID"));
                    row.CollateralID = fnTrim(BRtxtCollateralID.getValue());
                    row.Description = fnTrim(BRtxtCollateralID.getDescription());
                    row.RefNo = fnTrim(fnGetValue("txtRefNo"));
                    row.WithDrawnBy = fnTrim(fnGetValue("_OperatorID"));
                    row.WithDrawnReason = strWithdraw;
                    row.UpdateCount = fnTrim(fnGetValue("hdnUpdateCount"));
                }
                break;
        }
    }
    if (fnGetValue("hdnModuleID") == "4310")
        DSCollateralLoan.t_LoanCollaterals.Rows[0] = row;
    else
        DSCollateralLoan.t_LimitCollaterals.Rows[0] = row;
    if (fnGetValue("hdnIsSupervised") == "1") {
        BRDialog(4, null, null, function (_strRemarks) {
            strRemarks = _strRemarks;
            if (strRemarks == null) {
                if (Mode.toUpperCase() == "DELETE") {
                    fnBtnEnable("DELETE");
                    return false;
                }
                if (Mode.toUpperCase() == "WITHDRAW")
                    fnUserRights("NONE");
                return false;
            }
            fnBtnDisable("SAVE");
            frmLoanCollateral.btnSaveClick(PassToAjax(DSCollateralLoan), Mode.toUpperCase(), strRemarks, fnGetValue("hdnSVUpdateCount") == "" ? "0" : fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnModuleID"), fnGetValue("hdnIsSupervised"), fnbtnSave_CallBack);
        });

    }
    else {
        fnBtnDisable("SAVE");
        frmLoanCollateral.btnSaveClick(PassToAjax(DSCollateralLoan), Mode.toUpperCase(), strRemarks, fnGetValue("hdnSVUpdateCount") == "" ? "0" : fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnModuleID"), fnGetValue("hdnIsSupervised"), fnbtnSave_CallBack);
    }
    return false;
}

function fnbtnSave_CallBack(response) {
    fnShowMsg(null, null, false);
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable(Mode);
        return false;
    }
    if (response.value.bResponse == true) {
        switch (Mode.toUpperCase()) {
            case "ADD":
            case "EDIT":
                if (fnGetValue("hdnIsSupervised") == "1")
                    fnShowMsg("1020", "Blue", false, res);
                else {
                    fnShowMsg("1021", "Blue", false, res);
                    SaveToMainTable = true;
                }
                break;
            case "DELETE":
                if (fnGetValue("hdnIsSupervised") == "1")
                    fnShowMsg("1030", "Blue", false);
                else {
                    fnShowMsg("1031", "Blue", false);
                    SaveToMainTable = true;
                }
                break;
            case "WITHDRAW":
                if (fnGetValue("hdnIsSupervised") == "1")
                    fnShowMsg("550511", "Blue", false);
                else {
                    fnShowMsg("550510", "Blue", false);
                    SaveToMainTable = true;
                }
                break;
        }
        Mode = "NONE";
        fnClearCtrls();
        BRtxtCollateralID.setValue("");
        BRtxtCollateralID.setDescription("");
        BRtxtCollateralID.setEnable();
        fnSetValue("lblApportionedValueCurrency", "");
        fnSetValue("lblNetCollateralValueCurrency", "");
        fnSetValue("lblLimitCollateralValueCurrency", "");
        fnDisableFields("btnEdit", "btnDelete", "btnSave", "btnCancel", "btnPrev", "btnNext", "btnWithdraw");
        fnEnableFields("btnAdd", "btnBack");
        fnSetFocus("btnAdd");
        frmLoanCollateral.btnViewClick(fnTrim(fnGetValue("hdnOurBranchID")), fnTrim(fnGetValue("hdnAccountID")), fnTrim(fnGetValue("hdnLoanSeries")), BRtxtCollateralID.getValue(), fnTrim(fnGetValue("txtRefNo")) == "" ? 0 : fnTrim(fnGetValue("txtRefNo")), null, fnGetValue("hdnModuleID"), direction, fnbtnView_CallBack);
        //SetValid();
    }
    else
        fnBtnEnable(Mode);
}

function fnbtnCancelClick() {
    if (Mode.toUpperCase() == "EDIT") {
        BRDialog(1, "1100", null, function (confirm) {
            if (!confirm)
                return false;
            fnUserRights("NONE");
            fnDisableCtrls(true);
            if (fnGetValue("hdnModuleID") == "4310")
                fnBindData();
            else
                fnBindDataLimit();
            fnClearToNormal("txtAssignedDate", "txtApportionedRatio", "txtApportionedValue", "txtMargin", "txtNetCollateralValue");
            fnEnableFields("btnAdd", "btnEdit", "btnDelete", "btnPrev", "btnNext", "btnWithdraw", "btnBack", "btnWithdraw");
            fnDisableFields("btnSave");
            fnSetFocus("btnEdit");
            BRtxtCollateralID.setDisable();
        });
       
        //SetValid();
    }
    else if (Mode.toUpperCase() == "ADD") {
        BRDialog(1, "1100", null, function (confirm) {
            if (!confirm)
                return false;
            Mode = "NONE";
            fnUserRights("NONE");
            fnClearCtrls();
            BRtxtCollateralID.setValue("");
            BRtxtCollateralID.setDescription("");
            BRtxtCollateralID.setEnable();
            fnClearTextBox("txtAssignedDate");
            fnDisableFields("btnSave", "btnEdit", "btnDelete", "btnPrev", "btnNext", "btnWithdraw", "btnCancel");
            fnEnableFields("btnAdd", "btnBack");
            fnSetFocus("btnAdd");
            fnSetValue("lblApportionedValueCurrency", "");
            fnSetValue("lblNetCollateralValueCurrency", "");
            fnSetValue("lblLimitCollateralValueCurrency", "");
            fnShowMsg("");
        });
    
        //SetValid();
    }
    else {
        fnClearCtrls();
        fnUserRights("NONE");
        BRtxtCollateralID.setValue("");
        BRtxtCollateralID.setDescription("");
        BRtxtCollateralID.setEnable();
        fnClearTextBox("txtAssignedDate");
        fnEnableFields("btnAdd", "btnBack");
        fnDisableFields("btnWithdraw", "btnEdit", "btnDelete", "btnSave", "btnCancel", "btnPrev", "btnNext");
        fnSetValue("lblApportionedValueCurrency", "");
        fnSetValue("lblNetCollateralValueCurrency", "");
        fnSetValue("lblLimitCollateralValueCurrency", "");
        fnSetFocus("btnAdd");
        //SetValid();
    }
    fnShowMsg("");
    return false;
}

function fnIsValid() {
    fnShowMsg("");
    var CollateralLoan = [new br_ctl_val([BRtxtCollateralID], "550501", "T"),
                        new br_ctl_val("txtApportionedValue", "551003", "T"),
                        new br_ctl_val("txtMargin", "1635", "T"),
                        new br_ctl_val("txtApportionedRatio", "1630", "F", "NC", 0, 100)];
    if (fnDoValidate(CollateralLoan) == false)
        return false;
    if (parseFloat(fnGetValue("txtApportionedRatio")) > 100) {
        fnShowMsg('1630', 'red', false);
        fnSetErrorColor('txtApportionedRatio');
        fnSetFocus('txtApportionedRatio');
        return false;
    }
    if (parseFloat(fnGetValue("txtApportionedValue")) == 0) {
        fnShowMsg('556002', 'red', false);
        fnSetErrorColor('txtApportionedValue');
        fnSetFocus('txtApportionedValue');
        return false;
    }
    if (fnGetValue("txtApportionedValue") != null) {
        var DiffVal = parseFloat(fnGetValue("txtCollateralValue")) - parseFloat(fnGetValue("txtUsedCollateralValue"));
        var ApporVal = parseFloat(fnGetValue("txtApportionedValue"));
        if ((isNaN(DiffVal) == true ? 0 : DiffVal) < (isNaN(ApporVal) == true ? 0 : ApporVal)) {
            fnShowMsg('556002', 'red', false);
            fnSetErrorColor('txtApportionedValue');
            fnSetFocus('txtApportionedValue');
            return false;
        }
    }
    if (fnGetValue("txtLimitCurrencyID") == fnGetValue("txtCollateralCurrencyID"))
        return true;
    else {
        if (fnGetValue("hdnCurrency") == fnGetValue("txtLimitCurrencyID"))
            return true;
        else if (fnGetValue("hdnCurrency") == fnGetValue("txtCollateralCurrencyID"))
            return true;
        else {
            fnShowMsg("556001", "Red", false);
            return false;
        }
    }
    return true;
}

function CalNetColl() {
    if ((fnGetValue("txtExchangeRate") != "") && (fnGetValue("txtNetCollateralValue") != "")) {
        var NetVal = parseFloat(fnGetValue("txtNetCollateralValue"));
        var ExRate = parseFloat(fnGetValue("txtExchangeRate"));
        LmtVal = NetVal * ExRate;
        fnSetValue("txtLimitCollateralValue", LmtVal == 0 ? "" : LmtVal);
    }
    ApporVal = parseFloat(fnGetValue("txtApportionedValue"));
    var MulVal = ((parseFloat(fnGetValue("txtApportionedValue")) * parseFloat(fnGetValue("txtMargin"))) / 100);
    var CalValue = (isNaN(ApporVal) == true ? 0 : ApporVal) - (isNaN(MulVal) == true ? 0 : MulVal);
    fnSetValue("txtNetCollateralValue", CalValue == 0 ? "" : CalValue);
    return CalValue;
}

function fnRatioBlur() {
    if (parseFloat(fnGetValue("txtApportionedRatio")) > 100) {
        fnShowMsg('1630', 'red', false);
        fnSetErrorColor('txtApportionedRatio');
        fnSetFocus('txtApportionedRatio');
        return false;
    }
    ApporVal = parseFloat(fnGetValue('txtApportionedRatio') / 100) * fnGetValue('txtCollateralValue');
    fnSetValue("txtApportionedValue", ApporVal == 0 ? "" : ApporVal);
}

function fnBindData(optionalArg) {
    
    //var index = rowSelect==''
    var indexLoan = (typeof optionalArg === "undefined") || (typeof optionalArg === null) || dtLoan.Rows.length <= 0 ? 0 : optionalArg;
    var indexBHS = dtBHS.Rows.length <= 1 ? 0 : indexLoan;
    var bWithdraw = false;
    if ((dtLoan != null && dtLoan.Rows.length != 0) && dtBHS.Rows.length > 0) {
        BRtxtCollateralID.setValue(fnCheckNull(dtLoan.Rows[indexLoan].CollateralID));
        ///fnSetValue(BRtxtCollateralID, fnCheckNull(dtLoan.Rows[indexLoan].CollateralID));
        fnSetValue("txtRefNo", fnCheckNull(dtLoan.Rows[indexLoan].RefNo));
        fnSetValue('txtAssignedDate', fnSetGridDate(dtLoan.Rows[indexLoan].AssignedDate));
        fnSetValue("txtApportionedRatio", fnCheckNull(dtLoan.Rows[indexLoan].ApportionedRatio) == 0 ? "" : fnCheckNull(dtLoan.Rows[indexLoan].ApportionedRatio));
        fnSetValue("txtApportionedValue", fnCheckNull(dtLoan.Rows[indexLoan].ApportionedValue));
        fnSetValue("txtMargin", fnCheckNull(dtLoan.Rows[indexLoan].Margin));
        fnSetValue("txtNetCollateralValue", fnCheckNull(dtLoan.Rows[indexLoan].NetCollateralValue));
        fnSetValue("hdnLnCollateralStatus", fnCheckNull(dtLoan.Rows[indexLoan].LoanCollateralStatusID));
        fnSetValue("txtStatusID", fnCheckNull(dtLoan.Rows[indexLoan].LoanCollateralStatus));
        fnSetValue("txtWithdrawnDate", fnSetGridDate(dtLoan.Rows[indexLoan].WithdrawnDate));
        fnSetValue("txtWithdrawnReason", fnCheckNull(dtLoan.Rows[indexLoan].WithdrawnReason));
        //fnSetValue("txtStatusID",fnCheckNull(dtLoan.Rows[0].LoanCollateralStatusID)); 
        fnSetValue("hdnUpdateCount", fnCheckNull(dtLoan.Rows[indexLoan].UpdateCount));
        fnSetValue("txtCreatedBy", fnCheckNull(dtLoan.Rows[indexLoan].CreatedBy));
        fnSetValue("txtCreatedOn", fnSetGridDate(fnCheckNull(dtLoan.Rows[indexLoan].CreatedOn)));
        fnSetValue("txtModifiedBy", fnCheckNull(dtLoan.Rows[indexLoan].ModifiedBy));
        fnSetValue("txtModifiedOn", fnSetGridDate(fnCheckNull(dtLoan.Rows[indexLoan].ModifiedOn)));
        fnSetValue("txtSupervisedBy", fnCheckNull(dtLoan.Rows[indexLoan].SupervisedBy));
        fnSetValue("txtSupervisedOn", fnSetGridDate(fnCheckNull(dtLoan.Rows[indexLoan].SupervisedOn)));
        if (dtLoan.Rows[indexLoan].ExchangeRate != "")
            fnSetValue("txtExchangeRate", dtLoan.Rows[indexLoan].ExchangeRate);
        else
            fnSetValue("txtExchangeRate", strMeanRate);

        fnSetValue("txtLimitCurrencyID", fnCheckNull(dtBHS.Rows[indexBHS].AccountCurrencyID));
        fnSetValue("txtCollateralCurrencyID", fnCheckNull(dtBHS.Rows[indexBHS].CurrencyID));
        if (dtBHS.Rows[indexBHS].CurrencyID != null) {
            fnSetValue("lblApportionedValueCurrency", "(" + fnCheckNull(dtBHS.Rows[indexBHS].CurrencyID) + ")");
            fnSetValue("lblNetCollateralValueCurrency", "(" + fnCheckNull(dtBHS.Rows[indexBHS].CurrencyID) + ")");
        }
        else {
            fnSetValue("lblApportionedValueCurrency", "");
            fnSetValue("lblNetCollateralValueCurrency", "");
        }
        if (dtBHS.Rows[indexBHS].AccountCurrencyID != null)
            fnSetValue("lblLimitCollateralValueCurrency", "(" + fnCheckNull(dtBHS.Rows[indexBHS].AccountCurrencyID) + ")");
        else
            fnSetValue("lblLimitCollateralValueCurrency", "");
        
        BRtxtCollateralID.setDescription(fnCheckNull(dtBHS.Rows[indexBHS].Description));
        fnSetValue("txtSanctionLimit", fnCheckNull(dtBHS.Rows[indexBHS].SanctionedAmount));
        fnSetValue("txtOwner", fnCheckNull(dtBHS.Rows[indexBHS].OwnerClientID));
        fnSetValue("txtOwnerDesc", fnCheckNull(dtBHS.Rows[indexBHS].OwnerName));
        fnSetValue("txtCollateralType", fnCheckNull(dtBHS.Rows[indexBHS].CollateralTypeName));
        fnSetValue("txtCollateralValue", fnCheckNull(dtBHS.Rows[indexBHS].CollateralValue));
        fnSetValue("txtUsedCollateralValue", fnCheckNull(dtBHS.Rows[indexBHS].UsedCollateralValue));
        fnSetValue("hdnTypeMarginID", fnCheckNull(dtBHS.Rows[indexBHS].TypeMargin));

        if ((fnGetValue("txtExchangeRate") != "") && (fnGetValue("txtNetCollateralValue") != "")) {
            var NetVal = parseFloat(fnGetValue("txtNetCollateralValue"));
            var ExRate = parseFloat(fnGetValue("txtExchangeRate"));
            LmtVal = NetVal * ExRate;
            fnSetValue("txtLimitCollateralValue", LmtVal == 0 ? "" : LmtVal);
        }
        if (fnCheckNull(dtLoan.Rows[indexLoan].WithdrawnDate) != "")
            bWithdraw = true;
        if (bWithdraw == true) {
            fnShowMsg("556008", "Red", false);
            fnDisableFields("btnWithdraw", "btnEdit", "btnDelete");
            fnEnableFields("btnCancel", "btnBack", "btnAdd");
            fnSetFocus("btnCancel");
            return false;
        }
        else {
            fnDisableFields("btnSave", "btnBack");
            fnEnableFields("btnEdit", "btnDelete", "btnWithdraw", "btnCancel", "btnAdd");
            fnSetFocus("btnEdit");
        }
        if (fnCheckNull(dtLoan.Rows[0].LoanCollateralStatusID) != 'A')
            fnDisableFields("btnWithdraw");
        if (fnGetValue("hdnSVUpdateCount") != "0") {
            fnShowMsg("1010", "Red", false);
            fnDisableFields("btnWithdraw");
        }
        BRtxtCollateralID.setDisable();
        fnDisableFields("txtRefNo", "txtAssignedDate", "txtApportionedRatio", "txtApportionedValue", "txtMargin", "txtNetCollateralValue");
        fnDisableFields("txtSanctionLimit", "txtExchangeRate", "txtOwner", "txtOwnerDesc", "txtCollateralType", "txtCollateralValue", "txtWithdrawnDate", "txtUsedCollateralValue", "txtCreatedBy", "txtCreatedOn", "txtSupervisedBy", "txtSupervisedOn");
    }
    else if ((dtLoan == null || dtLoan.Rows.length == 0) && dtBHS.Rows.length > 0) {
        fnSetValue('txtAssignedDate', fnSetGridDate(WorkingDate));
        fnSetValue("txtLimitCurrencyID", fnCheckNull(dtBHS.Rows[indexBHS].AccountCurrencyID));
        fnSetValue("txtCollateralCurrencyID", fnCheckNull(dtBHS.Rows[indexBHS].CurrencyID));
        if (dtBHS.Rows[indexBHS].CurrencyID != null) {
            fnSetValue("lblApportionedValueCurrency", "(" + fnCheckNull(dtBHS.Rows[indexBHS].CurrencyID) + ")");
            fnSetValue("lblNetCollateralValueCurrency", "(" + fnCheckNull(dtBHS.Rows[indexBHS].CurrencyID) + ")");
        }
        else {
            fnSetValue("lblApportionedValueCurrency", "");
            fnSetValue("lblNetCollateralValueCurrency", "");
        }
        if (dtBHS.Rows[indexBHS].AccountCurrencyID != null)
            fnSetValue("lblLimitCollateralValueCurrency", "(" + fnCheckNull(dtBHS.Rows[indexBHS].AccountCurrencyID) + ")");
        else
            fnSetValue("lblLimitCollateralValueCurrency", "");
        BRtxtCollateralID.setDescription(fnCheckNull(dtBHS.Rows[indexBHS].Description));
        fnSetValue("txtSanctionLimit", fnCheckNull(dtBHS.Rows[indexBHS].SanctionedAmount));
        fnSetValue("txtOwner", fnCheckNull(dtBHS.Rows[indexBHS].OwnerClientID));
        fnSetValue("txtOwnerDesc", fnCheckNull(dtBHS.Rows[indexBHS].OwnerName));
        fnSetValue("txtCollateralValue", dtBHS.Rows[indexBHS].CollateralValue);
        fnSetValue("txtUsedCollateralValue", dtBHS.Rows[indexBHS].UsedCollateralValue);
        fnSetValue("hdnTypeMarginID", fnCheckNull(dtBHS.Rows[indexBHS].TypeMargin));
        if (fnCheckNull(dtBHS.Rows[indexBHS].WithdrawnDate) != "")
            bWithdraw = true;
        if (bWithdraw == true) {
            fnShowMsg("556008", "Red", false);
            fnDisableFields("btnAdd", "btnWithdraw", "btnEdit", "btnDelete");
            fnEnableFields("btnCancel", "btnBack");
            return false;
        }
    }
    //else {
    //    fnShowMsg("556009", "Red", false);
    //    fnEnableFields('btnCancel', 'btnBack');
    //    fnDisableFields('btnEdit', 'btnDelete', 'btnSave', 'btnAdd', 'btnPrev', 'btnNext');
    //    fnSetFocus("btnCancel");
    //    Mode = "NONE";
    //}

}

function txtCollateralID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtCollateralID.IDControl_ID.Element.disabled == false) {
        BRtxtCollateralID.setControlStatusToFalse();
        if (oNewText == 13) {
            fnShowMsg(null, null, false);
            var AdvFilterArr = new Array();
            if (Mode.toUpperCase() == "ADD")
                BRtxtCollateralID.ControlType = "CollateralID";
            else {
                if (fnGetValue("hdnModuleID") == "4310") {
                    fnSetValue("hdnBRModule", "LoanCollateral");
                    AdvFilterArr[0] = "AccountID=\'" + fnTrim(fnGetValue("hdnAccountID")) + "\'";
                    BRtxtCollateralID.ControlType = "AccountCollateralID";
                }
                else {
                    fnSetValue("hdnBRModule", "LimitCollateral");
                    AdvFilterArr[0] = "LimitID=\'" + fnTrim(fnGetValue("hdnLimitID")) + "\'";
                    BRtxtCollateralID.ControlType = "LimitCollateralID";
                }
            }
            if (Mode.toUpperCase() == "NONE")
                fnbtnViewClick();
        }
        if (oNewText == 113) {
            fnShowMsg(null, null, false);
            if (Mode.toUpperCase() == "ADD") {
                var UnsuperviseKey = null;
                var AdvFilterArr = new Array();
                AdvFilterArr[0] = "OurBranchID=\'" + fnTrim(fnGetValue("hdnOurBranchID")) + "\'";
                AdvFilterArr[1] = "CollateralStatusID= \'A\'";
                if (fnGetValue("hdnModuleID") == "4310") {
                    UnsuperviseKey = "[AccountID:" + fnGetValue("hdnAccountID") + "][CollateralID:" + fnTrim(BRtxtCollateralID.getValue()) + "]";
                    AdvFilterArr[2] = "CollateralID NOT IN (select CollateralID from v_AccountCollateral where RecordStatusID='A')";
                }
                else {
                    UnsuperviseKey = "[LimitID:" + fnTrim(fnGetValue("hdnLimitID")) + "][CollateralID:" + fnTrim(BRtxtCollateralID.getValue()) + "]";
                    AdvFilterArr[2] = "CollateralID NOT IN (select CollateralID from v_LimitCollateral where LimitCollateralStatusID='A')";
                }
                BRtxtCollateralID.BrModule = "CollateralID";
                BRtxtCollateralID.ControlType = "CollateralID";
                BRtxtCollateralID.F2KeyHelp(AdvFilterArr, UnsuperviseKey);
                if (fnGetValue("hdnModuleID") == "5560")
                    frmLoanCollateral.AddCollateralDetails(fnGetValue("hdnOurBranchID"), BRtxtCollateralID.getValue(), fnGetValue("hdnModuleID"), fnGetValue("hdnLimitID"), fnAddCallBack);
                else
                    frmLoanCollateral.AddCollateralDetails(fnGetValue("hdnOurBranchID"), BRtxtCollateralID.getValue(), fnGetValue("hdnModuleID"), fnGetValue("hdnAccountID"), fnAddCallBack);
            }
            else {
                var AdvFilterArr = new Array();
                if (fnGetValue("hdnModuleID") == "4310") {
                    fnSetValue("hdnBRModule", "LoanCollateral");
                    AdvFilterArr[0] = "AccountID=\'" + fnTrim(fnGetValue("hdnAccountID")) + "\'";
                    BRtxtCollateralID.BrModule = "AccountCollateralID";
                    BRtxtCollateralID.ControlType = "AccountCollateralID";
                }
                else {
                    fnSetValue("hdnBRModule", "LimitCollateral");
                    AdvFilterArr[0] = "LimitID=\'" + fnTrim(fnGetValue("hdnLimitID")) + "\'";
                    BRtxtCollateralID.BrModule = "LimitCollateralID";
                    BRtxtCollateralID.ControlType = "LimitCollateralID";
                }
                var Ret = BRtxtCollateralID.F2KeyHelp(AdvFilterArr);
                if (BRtxtCollateralID.ReturnValue != null) {
                    BRtxtCollateralID.setDescription(BRtxtCollateralID.ReturnValue[2]);
                    BRtxtCollateralID.setValue(BRtxtCollateralID.ReturnValue[1]);
                }
                if (BRtxtCollateralID.getValue() != "")
                    fnbtnViewClick();

            }
            return false;
        }
    }
}

function txtCollateralID_GetDescription(oEdit, oNewText, oEvent) {
    fnClearToNormal(BRtxtCollateralID);
    if (Mode.toUpperCase() == "ADD" && BRtxtCollateralID.getValue() != "") {
        BRtxtCollateralID.ControlType = "CollateralID";
        if (fnGetValue("hdnModuleID") == "5560") {
            if (BRtxtCollateralID.getValue() != "")
                frmLoanCollateral.AddCollateralDetails(fnGetValue("hdnOurBranchID"), BRtxtCollateralID.getValue(), fnGetValue("hdnModuleID"), fnGetValue("hdnLimitID"), fnAddCallBack);
            else {
                fnShowMsg('550501', 'Red', false);
                BRtxtCollateralID.setFocus();
                fnSetErrorColor(BRtxtCollateralID);
                return false;
            }
        }
        else {
            if (BRtxtCollateralID.getValue() != "")
                frmLoanCollateral.AddCollateralDetails(fnGetValue("hdnOurBranchID"), BRtxtCollateralID.getValue(), fnGetValue("hdnModuleID"), fnGetValue("hdnAccountID"), fnAddCallBack);
            else {
                fnShowMsg('550501', 'Red', false);
                BRtxtCollateralID.setFocus();
                fnSetErrorColor(BRtxtCollateralID);
                return false;
            }
        }
    }
    else if (Mode.toUpperCase() == "ADD" && BRtxtCollateralID.getValue() == "") {
        BRtxtCollateralID.setFocus();
        BRtxtCollateralID.ControlType = "CollateralID";
        return false;
    }
    else {
        if (fnGetValue("hdnModuleID") == "5560")
            BRtxtCollateralID.ControlType = "LimitCollateralID";
        else
            BRtxtCollateralID.ControlType = "AccountCollateralID";
    }

}

function fnAddCallBack(response) {
    var ds = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        return false;
    }
    if (response.value.bResponse == true) {
        fnSetValue("hdnMeanRate", ds[1]);
        dtValidationData = _getTable("dt_BHSLoanCollateral", ds[0]);
        if (dtValidationData != null && dtValidationData.Rows.length > 0) {
            if (dtValidationData.Rows[0].CollateralStatusID != "A") {
                fnShowMsg('551008', 'Red', false);
                BRtxtCollateralID.setFocus();
                return false;
            }
            fnShowMsg("");
            var row = dtValidationData.Rows[0];
            BRtxtCollateralID.setDescription(row.Description);
            fnSetValue("txtOwner", row.OwnerClientID);
            fnSetValue("txtOwnerDesc", row.OwnerName);
            fnSetValue("txtCollateralType", row.CollateralTypeName);
            fnSetValue("txtCollateralCurrencyID", row.CurrencyID);
            fnSetValue("txtCollateralValue", row.CollateralValue);
            fnSetValue("txtUsedCollateralValue", row.UsedCollateralValue);
            fnSetValue("txtMargin", row.TypeMargin);
            fnSetValue("txtSanctionLimit", row.SanctionedAmount);
            fnSetValue("txtLimitCurrencyID", row.AdvanceCurrencyID);
            if (dtValidationData.Rows[0].CurrencyID != null) {
                fnSetValue("lblApportionedValueCurrency", "(" + fnCheckNull(dtValidationData.Rows[0].CurrencyID) + ")");
                fnSetValue("lblNetCollateralValueCurrency", "(" + fnCheckNull(dtValidationData.Rows[0].CurrencyID) + ")");
            }
            else {
                fnSetValue("lblApportionedValueCurrency", "");
                fnSetValue("lblNetCollateralValueCurrency", "");
            }
            if (dtValidationData.Rows[0].AdvanceCurrencyID != null)
                fnSetValue("lblLimitCollateralValueCurrency", "(" + fnCheckNull(dtValidationData.Rows[0].AdvanceCurrencyID) + ")");
            else
                fnSetValue("lblLimitCollateralValueCurrency", "");
        }
        else {
            fnShowMsg('550501', 'Red', false);
            BRtxtCollateralID.setFocus();
            fnSetErrorColor(BRtxtCollateralID);
            fnSetValue(BRtxtCollateralID, "", "");
            return false;
        }
        fnSetValue("txtExchangeRate", fnGetValue("hdnMeanRate"));
        if (BRtxtCollateralID.getValue() != "") {
            BRtxtCollateralID.setDisable();
            fnSetValue('txtAssignedDate', fnSetGridDate(WorkingDate));
            fnEnableFields("txtApportionedRatio", "txtApportionedValue", "txtMargin", "txtNetCollateralValue");
            fnDisableFields("txtAssignedDate", "txtRefNo", "txtSanctionLimit", "txtExchangeRate", "txtOwner", "txtOwnerDesc", "txtCollateralType", "txtCollateralValue", "txtWithdrawnDate", "txtUsedCollateralValue", "txtCreatedBy", "txtSupervisedBy", "txtCreatedOn", "txtSupervisedOn", "txtModifiedOn", "txtModifiedBy");
            fnSetFocus("txtApportionedRatio");
        }
        else
            BRtxtCollateralID.setFocus();

    }
    else
        fnDisableFields("btnSave");

}

function fnbtnWithdrawClick() {
    fnUserRights("WITHDRAW");
}

function fnDisableCtrls(value) {
    Mode = "NONE";
    fnClearImage();
    if (value) {
        BRtxtCollateralID.setEnable();
        fnDisableFields("txtAssignedDate", "txtApportionedRatio", "txtApportionedValue", "txtMargin", "txtNetCollateralValue");
        fnDisableFields("txtRefNo", "txtSanctionLimit", "txtExchangeRate", "txtOwner", "txtOwnerDesc", "txtCollateralType", "txtCollateralValue", "txtWithdrawnDate", "txtUsedCollateralValue", "txtCreatedBy", "txtSupervisedBy", "txtCreatedOn", "txtSupervisedOn", "txtModifiedOn", "txtModifiedBy");
    }
    else {
        BRtxtCollateralID.setDisable();
        fnEnableFields("txtApportionedRatio", "txtApportionedValue", "txtMargin", "txtNetCollateralValue");
        fnDisableFields("txtAssignedDate", "txtRefNo", "txtSanctionLimit", "txtExchangeRate", "txtOwner", "txtOwnerDesc", "txtCollateralType", "txtCollateralValue", "txtWithdrawnDate", "txtUsedCollateralValue", "txtCreatedBy", "txtSupervisedBy", "txtCreatedOn", "txtSupervisedOn", "txtModifiedOn", "txtModifiedBy");
    }
}

function fnClearCtrls() {
    fnClearToNormal("txtAssignedDate", "txtApportionedRatio", "txtApportionedValue", "txtMargin", "txtNetCollateralValue");
    fnClearTextBox("txtApportionedRatio", "txtApportionedValue", "txtMargin", "txtNetCollateralValue");
    fnClearTextBox("txtAssignedDate", "txtLimitCurrencyID", "txtLimitCollateralValue", "txtCollateralCurrencyID", "txtRefNo", "txtSanctionLimit", "txtExchangeRate", "txtOwner", "txtOwnerDesc", "txtCollateralType", "txtCollateralValue", "txtWithdrawnDate", 'txtWithdrawnReason', "txtUsedCollateralValue", "txtCreatedBy", "txtSupervisedBy", "txtCreatedOn", "txtSupervisedOn", "txtModifiedOn", "txtModifiedBy");
    fnSetFieldsToEmptyValueLabel("txtStatusID");
    fnClearImage();
}

function fnReject(oEdit, keyCode, oEvent, obj) {
    if (keyCode != 190 && fnGetValue("txtMargin").length > 5)
        oEvent.cancel = true;
    if (keyCode == 40 || keyCode == 109 || keyCode == 40 || keyCode == 189 || (event.shiftKey == true && keyCode == 56) || (event.shiftKey == true && keyCode == 57))
        oEvent.cancel = true;
    return false;
}

function fnBindDataLimit() {
    var bWithdraw = false;
    if (dtCollateralLimit.Rows.length > 0 && dtValidation.Rows.length > 0) {
        fnSetValue(BRtxtCollateralID, dtCollateralLimit.Rows[0].CollateralID);
        fnSetValue("txtRefNo", dtCollateralLimit.Rows[0].RefNo);
        fnSetValue('txtAssignedDate', fnSetGridDate(dtCollateralLimit.Rows[0].AssignedDate));
        fnSetValue("txtApportionedRatio", dtCollateralLimit.Rows[0].ApportionedRatio) == 0 ? "" : fnCheckNull(dtCollateralLimit.Rows[0].ApportionedRatio);
        fnSetValue("txtApportionedValue", dtCollateralLimit.Rows[0].ApportionedValue);
        fnSetValue("txtMargin", dtCollateralLimit.Rows[0].Margin);
        fnSetValue("txtNetCollateralValue", dtCollateralLimit.Rows[0].NetCollateralValue);
        fnSetValue("hdnLmtCollateralStatus", dtCollateralLimit.Rows[0].LimitCollateralStatusID);
        fnSetValue("txtStatusID", dtCollateralLimit.Rows[0].LimitCollateralStatus);
        fnSetValue("hdnUpdateCount", dtCollateralLimit.Rows[0].UpdateCount);
        fnSetValue("txtCreatedBy", dtCollateralLimit.Rows[0].CreatedBy);
        fnSetValue("txtCreatedOn", fnSetGridDate(dtCollateralLimit.Rows[0].CreatedOn));
        fnSetValue("txtModifiedBy", dtCollateralLimit.Rows[0].ModifiedBy);
        fnSetValue("txtModifiedOn", fnSetGridDate(dtCollateralLimit.Rows[0].ModifiedOn));
        fnSetValue("txtSupervisedBy", dtCollateralLimit.Rows[0].SupervisedBy);
        fnSetValue("txtSupervisedOn", fnSetGridDate(dtCollateralLimit.Rows[0].SupervisedOn));
        fnSetValue("txtSanctionLimit", fnGetNumRegVal(dtValidation.Rows[0].SanctionedLimit));
        fnSetValue("txtLimitCurrencyID", dtValidation.Rows[0].LimitCurrencyID);
        fnSetValue("txtCollateralCurrencyID", dtValidation.Rows[0].CurrencyID);
        if (dtCollateralLimit.Rows[0].ExchangeRate != "")
            fnSetValue("txtExchangeRate", dtCollateralLimit.Rows[0].ExchangeRate);
        else
            fnSetValue("txtExchangeRate", strMeanRate);
        fnSetValue("txtWithdrawnDate", fnSetGridDate(dtCollateralLimit.Rows[0].WithdrawnDate));

        BRtxtCollateralID.setDescription(dtValidation.Rows[0].Description);
        fnSetValue("txtSanctionLimit", dtValidation.Rows[0].SanctionedLimit);
        fnSetValue("txtOwner", dtValidation.Rows[0].OwnerClientID);
        fnSetValue("txtOwnerDesc", dtValidation.Rows[0].OwnerName);
        fnSetValue("txtCollateralType", dtValidation.Rows[0].CollateralTypeName);
        fnSetValue("txtCollateralValue", dtValidation.Rows[0].CollateralValue);
        fnSetValue("txtWithdrawnReason", dtCollateralLimit.Rows[0].WithdrawnReason);
        fnSetValue("txtUsedCollateralValue", dtValidation.Rows[0].UsedCollateralValue);
        fnDisableFields("txtRefNo", "txtAssignedDate", "txtApportionedRatio", "txtApportionedValue", "txtMargin", "txtNetCollateralValue", 'txtExchangeRate');
        fnDisableFields("txtSanctionLimit", "txtOwner", "txtOwnerDesc", "txtCollateralType", "txtCollateralValue", "txtWithdrawnDate", "txtUsedCollateralValue", "txtCreatedBy", "txtCreatedOn", "txtSupervisedBy", "txtSupervisedOn", "txtModifiedBy", "txtModifiedOn");
        Mode = "NONE";
        if (dtValidation.Rows[0].CurrencyID != null) {
            fnSetValue("lblApportionedValueCurrency", "(" + fnCheckNull(dtValidation.Rows[0].CurrencyID) + ")");
            fnSetValue("lblNetCollateralValueCurrency", "(" + fnCheckNull(dtValidation.Rows[0].CurrencyID) + ")");
        }
        else {
            fnSetValue("lblApportionedValueCurrency", "");
            fnSetValue("lblNetCollateralValueCurrency", "");
        }
        if (dtValidation.Rows[0].LimitCurrencyID != null)
            fnSetValue("lblLimitCollateralValueCurrency", "(" + fnCheckNull(dtValidation.Rows[0].LimitCurrencyID) + ")");
        else
            fnSetValue("lblLimitCollateralValueCurrency", "");
        if ((fnGetValue("txtExchangeRate") != "") && (fnGetValue("txtNetCollateralValue") != "")) {
            var NetVal = parseFloat(fnGetValue("txtNetCollateralValue"));
            var ExRate = parseFloat(fnGetValue("txtExchangeRate"));
            LmtVal = NetVal * ExRate;
            fnSetValue("txtLimitCollateralValue", LmtVal == 0 ? "" : LmtVal);
        }
        if (fnCheckNull(dtCollateralLimit.Rows[0].WithdrawnDate) != "")
            bWithdraw = true;
        if (bWithdraw == true) {
            fnShowMsg("556008", "Red", false);
            fnDisableFields("btnWithdraw", "btnEdit", "btnDelete", 'btnSave');
            fnEnableFields("btnCancel", "btnBack", 'btnPrev', 'btnNext', 'btnAdd');
            fnSetFocus('btnCancel');
            return false;
        }
        if (dtCollateralLimit.Rows[0].LimitCollateralStatusID != 'A' && dtCollateralLimit.Rows[0].LimitCollateralStatusID != null) {
            fnShowMsg("556008", "Red", false);
            fnDisableFields("btnWithdraw", "btnEdit", "btnDelete");
            fnEnableFields("btnCancel", "btnAdd", "btnBack");
            fnSetFocus('btnCancel');
            return;
        }
       
        fnEnableFields('btnAdd', 'btnPrev', 'btnNext', 'btnCancel', "btnWithdraw", "btnEdit", "btnDelete", 'btnBack');
        fnSetFocus('btnEdit');
        if (fnGetValue("hdnSVUpdateCount") != "0") {
            fnShowMsg("1010", "Red", false);
        }

        if (dtValidation.Rows[0].CollateralValue == 0) {
            fnShowMsg("556007", "Red", false);
            fnDisableFields('btnAdd', 'btnEdit', 'btnDelete', 'btnSave', 'btnWithdraw');
            fnEnableFields('btnCancel', 'btnBack', 'btnPrev', 'btnNext');
            fnSetFocus('btnCancel');
        }

    }
    else if (dtCollateralLimit.Rows.length == 0 && dtValidation.Rows.length > 0) {
        BRtxtCollateralID.setDescription(dtValidation.Rows[0].Description);
        fnSetValue("txtSanctionLimit", dtValidation.Rows[0].SanctionedLimit);
        fnSetValue("txtOwner", dtValidation.Rows[0].OwnerClientID);
        fnSetValue("txtOwnerDesc", dtValidation.Rows[0].OwnerName);
        fnSetValue("txtCollateralType", dtValidation.Rows[0].CollateralTypeName);
        fnSetValue("txtCollateralValue", dtValidation.Rows[0].CollateralValue);
        fnSetValue("txtUsedCollateralValue", dtValidation.Rows[0].UsedCollateralValue);
        fnSetValue("txtMargin", dtValidation.Rows[0].TypeMargin);
        fnSetValue("txtLimitCurrencyID", dtValidation.Rows[0].LimitCurrencyID);
        fnSetValue("txtCollateralCurrencyID", dtValidation.Rows[0].CurrencyID);
        if (dtValidation.Rows[0].CollateralValue == 0) {
            fnShowMsg("556007", "Red", false);
            fnDisableFields('btnAdd', 'btnEdit', 'btnDelete', 'btnSave');
            fnEnableFields('btnCancel', 'btnBack', 'btnPrev', 'btnNext');
            fnSetFocus('btnCancel');
        }
        if (dtValidation.Rows[0].CurrencyID != null) {
            fnSetValue("lblApportionedValueCurrency", "(" + fnCheckNull(dtValidation.Rows[0].CurrencyID) + ")");
            fnSetValue("lblNetCollateralValueCurrency", "(" + fnCheckNull(dtValidation.Rows[0].CurrencyID) + ")");
        }
        else {
            fnSetValue("lblApportionedValueCurrency", "");
            fnSetValue("lblNetCollateralValueCurrency", "");
        }
        if (dtValidation.Rows[0].LimitCurrencyID != null)
            fnSetValue("lblLimitCollateralValueCurrency", "(" + fnCheckNull(dtValidation.Rows[0].LimitCurrencyID) + ")");
        else
            fnSetValue("lblLimitCollateralValueCurrency", "");

        if (Mode.toUpperCase() == "ADD") {
            fnSetValue('txtAssignedDate', fnSetGridDate(WorkingDate));
            fnEnableFields('txtApportionedRatio', 'txtApportionedValue', 'txtMargin');
            fnSetFocus('txtApportionedRatio');
        }
    }
    else {
        fnShowMsg("556009", "Red", false);
        fnEnableFields('btnCancel', 'btnBack');
        fnDisableFields('btnEdit', 'btnDelete', 'btnSave', 'btnAdd', 'btnPrev', 'btnNext');
        fnSetFocus("btnCancel");
        Mode = "NONE";
    }
}

function fnUserRights(strEvent) {
    Mode = strEvent;
    if (fnGetValue("hdnModuleID") == "4310") {
        if (fnGetValue("hdnAccountStatusID") != "A") {
            fnShowMsg('430002', 'red', false);
            Mode = "NONE";
            return false;
        }
        if ((fnGetValue("hdnLnCollateralStatus") != "A") && (fnGetValue("hdnLnCollateralStatus") != "")) {
            if (Mode.toUpperCase() == "EDIT" || Mode.toUpperCase() == "DELETE" || Mode.toUpperCase() == "WITHDRAW") {
                fnShowMsg('556003', 'red', false);
                Mode = "NONE";
                return false;
            }
        }
    }
    else {
        if (fnGetValue("hdnAccountStatusID") != "A") {
            fnShowMsg('555516', 'red', false);
            Mode = "NONE";
            return false;
        }
    }
    if ((fnGetValue("hdnLmtCollateralStatus") != "A") && (fnGetValue("hdnLmtCollateralStatus") != "")) {
        if (Mode.toUpperCase() == "EDIT" || Mode.toUpperCase() == "DELETE" || Mode.toUpperCase() == "WITHDRAW") {
            fnShowMsg('556003', 'red', false);
            Mode = "NONE";
            return false;
        }
    }
    fnBtnDisable(Mode);
    if (fnGetValue("hdnModuleID") == "4310")
        frmLoanCollateral.UserRights(Mode == "WITHDRAW" ? "EDIT" : Mode, fnGetValue("hdnAccountID"), fnTrim(BRtxtCollateralID.getValue()), fnGetValue("hdnSVUpdateCount") == "" ? "0" : fnGetValue("hdnSVUpdateCount"), null, fnGetValue("hdnModuleID"), fnGetValue("hdnOurBranchID"), fnUserRights_CallBack);
    else
        frmLoanCollateral.UserRights(Mode == "WITHDRAW" ? "EDIT" : Mode, null, fnTrim(BRtxtCollateralID.getValue()), fnGetValue("hdnSVUpdateCount") == "" ? "0" : fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnLimitID"), fnGetValue("hdnModuleID"), fnGetValue("hdnOurBranchID"), fnUserRights_CallBack);
    return false;
}

function fnUserRights_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable(Mode);
        Mode = "NONE";
        return false;
    }
    if (response.value.bResponse == true) {
        fnSetValue('hdnIsSupervised', res);
        switch (Mode.toUpperCase()) {
            case "ADD":
                fnEnableFields("btnSave", "btnCancel");
                fnDisableFields("btnAdd", "btnEdit", "btnDelete", "btnWithdraw", "btnPrev", "btnNext", "btnBack");
                fnClearCtrls();
                fnDisableCtrls(true);
                BRtxtCollateralID.setValue("");
                BRtxtCollateralID.setDescription("");
                BRtxtCollateralID.setFocus();
                Mode = "ADD";
                dtLoan = DS_LoanLoanOptionalNew.getDS_LoanLoanOptionalNew().t_LoanCollaterals;
                //dtBHS = null;
                //dtCollateralLimit = null;
                //dtValidation = null;
                fnBindGrid(dtLoan);
                break;
            case "EDIT":
                fnEnableFields("btnSave", "btnCancel");
                BRtxtCollateralID.setDisable();
                fnDisableFields("btnAdd", "btnEdit", "btnDelete", "btnWithdraw", "btnPrev", "btnNext", "btnBack");
                fnDisableCtrls(false);
                fnSetFocus("txtApportionedRatio");
                Mode = "EDIT";
                break;
            case "DELETE":
                if (fnGetValue("hdnIsSupervised") == "1") {
                    BRDialog(1, "1100", null, function (confirm) {

                        if (confirm) {
                            fnSetValue("hdnEditMode", "DELETE");
                            if (fnGetValue("hdnEventID") == "2")
                                fnbtnSaveClick();
                            else {
                                fnShowMsg('556010', 'red', false);
                                fnSetValue("hdnEditMode", "NONE");
                                return false;
                            }
                        }
                        else
                            fnBtnEnable("DELETE");
                    });
                    
                }
                else {
                    fnShowMsg('556010', 'red', false);
                    return false;
                }
                break;
            case "WITHDRAW":
                fnSetValue("hdnEditMode", "WITHDRAW");
                fnbtnSaveClick();
                break;
            case "NONE":
                fnSetValue("hdnEditMode", "NONE");
                break;
        }
    }
    else {
        fnBtnEnable(Mode);
        Mode = "NONE";
    }
}

function fnPageUnLoad() {
    if (Mode == "EDIT") {
        if (fnGetValue("hdnModuleID") == "4310")
            frmLoanCollateral.UserRights("NONE", fnGetValue("hdnAccountID"), fnTrim(BRtxtCollateralID.getValue()), fnGetValue("hdnSVUpdateCount"), null, fnGetValue("hdnModuleID"), fnGetValue("hdnOurBranchID"));
        else
            frmLoanCollateral.UserRights("NONE", null, fnTrim(BRtxtCollateralID.getValue()), fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnLimitID"), fnGetValue("hdnModuleID"), fnGetValue("hdnOurBranchID"));
    }
    dtLoan = null;
    dtBHS = null;
    dtValidation = null;
    dtValidationData = null;
    dtCollateralLimit = null;

    if (SaveToMainTable == true) {
        window.returnValue = "ViewToCall";
    }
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
        //        row = MasterTable.get_dataItems()[0];
        //        row.set_selected(true);
    }
    else {
        OnRowSelection(0);
        //        row = MasterTable.get_dataItems()[0];
        //        row.set_selected(true);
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


function OnRowSelection(SelectedRow) {
    if (dtLoan.Rows.length > 0) {

        fnBindData(SelectedRow);
    }
        
        //    var collateralID = fnCheckNull(dtLoan.Rows[SelectedRow].CollateralID);
        //    var direction = 0;
        //    var refNo = fnCheckNull(dtLoan.Rows[SelectedRow].RefNo) == null ? null : fnCheckNull(dtLoan.Rows[SelectedRow].RefNo);
        //    var response = frmLoanCollateral.btnViewClick(fnTrim(fnGetValue("hdnOurBranchID")), fnTrim(fnGetValue("hdnAccountID")), fnTrim(fnGetValue("hdnLoanSeries")), collateralID, refNo, null, fnGetValue("hdnModuleID"), direction);
        //    var res = GetAJAXRespVal(response);
        //    if (response.value == null)
        //        return false;
        //    else
        //        if (response.value.bResponse == true) {
        //            var dtLoanRow = _getTable("dt_LoanCollaterals", res[0]);
        //            var dtBHSRow = _getTable("dt_BHSLoanCollateral", res[0]);

        //        }

        //}

    //    BRtxtCollateralID.setValue(fnCheckNull(dtLoan.Rows[SelectedRow].CollateralID));
    //    fnSetValue("txtRefNo", fnCheckNull(dtLoan.Rows[SelectedRow].RefNo));
    //    fnSetValue('txtAssignedDate', fnSetGridDate(dtLoan.Rows[SelectedRow].AssignedDate));
    //    fnSetValue("txtApportionedRatio", fnCheckNull(dtLoan.Rows[SelectedRow].ApportionedRatio) == 0 ? "" : fnCheckNull(dtLoan.Rows[SelectedRow].ApportionedRatio));
    //    fnSetValue("txtApportionedValue", fnCheckNull(dtLoan.Rows[SelectedRow].ApportionedValue));
    //    fnSetValue("txtMargin", fnCheckNull(dtLoan.Rows[SelectedRow].Margin));
    //    fnSetValue("txtNetCollateralValue", fnCheckNull(dtLoan.Rows[SelectedRow].NetCollateralValue));
    //    fnSetValue("hdnLnCollateralStatus", fnCheckNull(dtLoan.Rows[SelectedRow].LoanCollateralStatusID));
    //    fnSetValue("txtStatusID", fnCheckNull(dtLoan.Rows[SelectedRow].LoanCollateralStatus));
    //    fnSetValue("txtWithdrawnDate", fnSetGridDate(dtLoan.Rows[SelectedRow].WithdrawnDate));
    //    fnSetValue("txtWithdrawnReason", fnCheckNull(dtLoan.Rows[SelectedRow].WithdrawnReason));
    //    //fnSetValue("txtStatusID",fnCheckNull(dtLoanRow.Rows[0].LoanCollateralStatusID)); 
    //    fnSetValue("hdnUpdateCount", fnCheckNull(dtLoan.Rows[SelectedRow].UpdateCount));
    //    fnSetValue("txtCreatedBy", fnCheckNull(dtLoan.Rows[SelectedRow].CreatedBy));
    //    fnSetValue("txtCreatedOn", fnSetGridDate(fnCheckNull(dtLoan.Rows[SelectedRow].CreatedOn)));
    //    fnSetValue("txtModifiedBy", fnCheckNull(dtLoan.Rows[SelectedRow].ModifiedBy));
    //    fnSetValue("txtModifiedOn", fnSetGridDate(fnCheckNull(dtLoan.Rows[SelectedRow].ModifiedOn)));
    //    fnSetValue("txtSupervisedBy", fnCheckNull(dtLoan.Rows[SelectedRow].SupervisedBy));
    //    fnSetValue("txtSupervisedOn", fnSetGridDate(fnCheckNull(dtLoan.Rows[SelectedRow].SupervisedOn)));
    //    if (dtLoan.Rows[SelectedRow].ExchangeRate != "")
    //        fnSetValue("txtExchangeRate", dtLoan.Rows[SelectedRow].ExchangeRate);
    //    else
    //        fnSetValue("txtExchangeRate", strMeanRate);
    //    if (dtBHS != null) {
    //        fnSetValue("txtLimitCurrencyID", fnCheckNull(dtBHS.Rows[SelectedRow].AccountCurrencyID));
    //        fnSetValue("txtCollateralCurrencyID", fnCheckNull(dtBHS.Rows[SelectedRow].CurrencyID));
    //        if (dtBHS.Rows[SelectedRow].CurrencyID != null) {
    //            fnSetValue("lblApportionedValueCurrency", "(" + fnCheckNull(dtBHS.Rows[SelectedRow].CurrencyID) + ")");
    //            fnSetValue("lblNetCollateralValueCurrency", "(" + fnCheckNull(dtBHS.Rows[SelectedRow].CurrencyID) + ")");
    //        }
    //        else {
    //            fnSetValue("lblApportionedValueCurrency", "");
    //            fnSetValue("lblNetCollateralValueCurrency", "");
    //        }
    //        if (dtBHS.Rows[SelectedRow].AccountCurrencyID != null)
    //            fnSetValue("lblLimitCollateralValueCurrency", "(" + fnCheckNull(dtBHS.Rows[SelectedRow].AccountCurrencyID) + ")");
    //        else
    //            fnSetValue("lblLimitCollateralValueCurrency", "");
    //        BRtxtCollateralID.setDescription(fnCheckNull(dtBHS.Rows[SelectedRow].Description));
    //        fnSetValue("txtSanctionLimit", fnCheckNull(dtBHS.Rows[SelectedRow].SanctionedAmount));
    //        fnSetValue("txtOwner", fnCheckNull(dtBHS.Rows[SelectedRow].OwnerClientID));
    //        fnSetValue("txtOwnerDesc", fnCheckNull(dtBHS.Rows[SelectedRow].OwnerName));
    //        fnSetValue("txtCollateralType", fnCheckNull(dtBHS.Rows[SelectedRow].CollateralTypeName));
    //        fnSetValue("txtCollateralValue", fnCheckNull(dtBHS.Rows[SelectedRow].CollateralValue));
    //        fnSetValue("txtUsedCollateralValue", fnCheckNull(dtBHS.Rows[SelectedRow].UsedCollateralValue));
    //        fnSetValue("hdnTypeMarginID", fnCheckNull(dtBHS.Rows[SelectedRow].TypeMargin));
    //    }
    //    if ((fnGetValue("txtExchangeRate") != "") && (fnGetValue("txtNetCollateralValue") != "")) {
    //        var NetVal = parseFloat(fnGetValue("txtNetCollateralValue"));
    //        var ExRate = parseFloat(fnGetValue("txtExchangeRate"));
    //        LmtVal = NetVal * ExRate;
    //        fnSetValue("txtLimitCollateralValue", LmtVal == 0 ? "" : LmtVal);
    //    }
    //    else
    //        fnSetValue("txtLimitCollateralValue",0);
    //}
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

function fnGetGridData() {
    direction = 0;
    var response = frmLoanCollateral.GridUpdate(fnTrim(fnGetValue("hdnOurBranchID")), fnTrim(fnGetValue("hdnAccountID")), fnTrim(fnGetValue("hdnLoanSeries")), null, 1, null, fnGetValue("hdnModuleID"), direction);
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("VIEW");
        return false;
    }
    if (response.value.bResponse == true) {
        fnSetValue("hdnEditOperator", res[2]);
        temp_dtLoan = _getTable("dt_LoanCollaterals", res[0]);
        fnBindGrid(temp_dtLoan);
    }

}

//--Added by Rani--Ends--
