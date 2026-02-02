var EventID = "NONE";
var dtBHSdsLoanPreClosurePost = null;
var dtCurrecnyRates = null;
var MeanRate = 0;
var dtTransaction;
var dsTransaction = null;
var dsTransactionProceed = null;
var dtTransactionLocal = null;
var grid;
var PreClosureGrid;
var dsLoanPreClosurePost = null;
var dsDenomination = null;
var dtBHSTransactions = null;
var dtBHSdsLoanPreClosureDetail = null;//_getTable("dt_BHSLoanPreClosureDetail", dsLoanPreClosureDetail[0]);
var ButtonMark = null;
var strRemarks = null;
var j;
var dsMain;
var dsCopy;
var dtLoanPreClosureDetail = null;
var denominationAmt = 0; // To Check denomination given for the trx amt
//var dsDenomination = null; // To hold Denomination details
var Remarks;
var gCurrencyID = null;
var localMode_ = "NEW_";
var localMode = "NEW";
var FirstNarration = "";

function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoansExpense.Data_Load(UrlQueryString, DataLoad_CallBack);
}

function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);
    eval(res);
    dsLoanPreClosurePost = DS_LoanPreClosureDetail.getDS_LoanPreClosureDetail();
    dsTransaction = DS_Transactions.getDS_Transactions();
    dsTransactionProceed = DS_TransactionsProceed.getDS_TransactionsProceed();
    dtTransactionLocal = DS_Transactions.getDS_Transactions().t_Transactions;
    dsMain = DS_LoanPreClosureDetail.getDS_LoanPreClosureDetail();
    dsCopy = DS_LoanPreClosureDetailCancel.getDS_LoanPreClosureDetailCancel();
    fnClearToNormal('cboTransferType');
    fnSelectCombo("cboTransferType");
    fnBindPreClosureGrid(dtTransactionLocal);
    fnEnableFields("btnBack", "cboTransferType","btnAdd");
    fnDisableFields("txtLoanSeries", "txtTotalLoanExpense");
    BRtxtBranchID.setDisable();
    BRtxtClientID.setDisable();
    BRtxtAccountID.setDisable();
    BRtxtBranchID.setValue(fnGetValue("_BranchID"));
    BRtxtBranchID.setDescription(fnGetValue("_BranchName"));
    BRtxtClientID.setValue(fnGetValue("hdnClientID"));
    BRtxtClientID.setDescription(fnGetValue("hdnClientName"));
    fnSetValue("txtLoanSeries", fnGetValue("hdnLoanSeries"));
    BRtxtAccountID.setValue(fnGetValue("hdnAccountID"));
    BRtxtAccountID.setDescription(fnGetValue("hdnAccountName"));
    fnSetValue("txtTotalLoanExpense", fnGetValue("hdnLoanLegalExpence"));
    fnSetValue("cboAccountType", "G");
    fnDisableFields("cboAccountType");
}

function fnbtnViewClick() {
    fnClearToNormal(BRtxtBranchID, BRtxtClientID, BRtxtAccountID);
    var Common = [new br_ctl_val([BRtxtBranchID], "1501", "T")];
    if (fnDoValidate(Common) == false)
        return false;
    if (fnTrim(BRtxtAccountID.getValue()) == "") {
        fnShowMsg('1520', 'red', false);
        fnSetErrorColor(BRtxtAccountID);
        BRtxtAccountID.setFocus();
        return false;
    }
    else {
        //fnBtnDisable("VIEW");
        frmLoansExpense.btnViewClick(BRtxtBranchID.getValue(), BRtxtClientID.getValue(), BRtxtAccountID.getValue(), "3119", fnbtnView_CallBack);
        return false;
    }
    return false;
}

function fnbtnView_CallBack(response) {
    var dsLoanPreClosureDetail = GetAJAXRespVal(response);
    //fnClearToNormal("txtValueDate");
    //fnDisableFields("txtValueDate");
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("VIEW");
        return false;
    }
    if (response.value.bResponse) {
        eval(dsLoanPreClosureDetail);
        fnShowMsg(null, null, false);
        dtLoanPreClosureDetail = _getTable("dt_LoanPreClosureDetail", dsLoanPreClosureDetail[0]);
        dtBHSdsLoanPreClosureDetail = _getTable("dt_BHSLoanPreClosureDetail", dsLoanPreClosureDetail[0]);

        if (dtLoanPreClosureDetail != null) {
            dsMain.t_LoanPreClosureDetail.Rows = dtLoanPreClosureDetail.Rows;
            fnCopy();
        }

        if (dtBHSdsLoanPreClosureDetail.Rows.length == 0) {
            //fnDisableFields('btnView');
            BRtxtBranchID.setDisable();
            BRtxtClientID.setDisable();
            BRtxtAccountID.setDisable();
            fnShowMsg('1011', 'red', false);
            fnEnableFields("btnCancel");
            fnSetFocus('btnCancel');
            return false;
        }
        if (!ParseToBool(dtBHSdsLoanPreClosureDetail.Rows[0].AllowChangeBranchID)) {
            if (BRtxtBranchID.getValue() != fnGetValue("_BranchID")) {
                fnShowMsg("454007", "Red", false);
                fnEnableFields('btnCancel');
                fnSetFocus('btnCancel');
                BRtxtBranchID.setDisable();
                BRtxtClientID.setDisable();
                BRtxtAccountID.setDisable();
                return false;
            }
        }
        BRtxtBranchID.setDisable();
        BRtxtClientID.setDisable();
        BRtxtAccountID.setDisable();
        // fnDisableFields("btnView");
        fnEnableFields('btnBack', 'btnCancel');
        // fnSetFocus('btnAdd');
        fnBindData();
        if (dtLoanPreClosureDetail != null) {
            //if (dtBHSdsLoanPreClosureDetail.Rows[0].PreClosureStatusID == "PS")
            //    fnEnableFields('btnSupervise');   
            fnBindGrid(dtLoanPreClosureDetail);
            //fnDisableFields('btnView');
            fnEnableFields('btnEdit', 'btnDelete', 'btnCancel');
            //fnSetFocus('btnEdit');
        }
        else {
            //fnDisableFields('btnView');
            fnEnableFields('btnAdd', 'btnCancel');
            fnSetFocus('btnAdd');
            //fnSetUIDate("txtValueDate", WorkingDate);
            //fnEnableFields('txtValueDate');
            //fnDisableFields("txtValueDate");
            fnShowMsg('454006', 'red', false);
        }
    }
    else
        //fnBtnEnable("VIEW");
        if (response.value.ErrorCode == "430002" || response.value.ErrorCode == "454013" || response.value.ErrorCode == "454014") {
            BRtxtAccountID.setFocus();
            fnSetErrorColor(BRtxtAccountID);
        }
    if (response.value.ErrorCode == "454002") {
        fnEnableFields('cboTransferType', 'cboTransactionType');
        fnShowMsg(null, null, false);
    }
    fnEnableFields('cboTransferType', 'cboTransactionType');
    response = null;
}

function fnbtnSaveClick(choice) {
    if (fnGetValue('cboTransferType') == "C") {
        if (parseFloat(fnGetValue("txtNetAmount")) != 0) {
            if (choice == undefined || choice == null || choice == "" || choice == 'undefined') {

                if (denominationAmt != fnGetValue("txtNetAmount")) {
                    if (dsDenomination == null || dsDenomination == "") {
                        fnbtnDenominationClick();
                        return false;
                    }
                    fnDisableFields('btnDenomination');
                }

            }
        }
        if (choice != undefined || choice != null || choice != "") {
            dsDenomination = choice;
        }
    }
    if (fnGetValue("hdnIsSupervised") == "1") {
        BRDialog(4, null, null, function (_strRemarks) {
            strRemarks = _strRemarks;
            if (strRemarks == null) return false;

        });

    }
    else {
        fncallback();
    }
}

function fncallback() {
    fnSetValue("hdnRemarks", strRemarks);
    fnBtnDisable("SAVE");
    dsLoanPreClosurePost = DS_LoanPreClosureDetail.getDS_LoanPreClosureDetail();
    dsLoanPreClosurePost.t_BHSLoanPreClosureDetail.Rows[0] = new DS_LoanPreClosureDetail.DR_BHSLoanPreClosureDetail();
    var drLoanPreClosurePost = dsLoanPreClosurePost.t_BHSLoanPreClosureDetail.Rows[0];

    drLoanPreClosurePost.AccountID = BRtxtAccountID.getValue();
    drLoanPreClosurePost.OurBranchID = BRtxtBranchID.getValue();
    drLoanPreClosurePost.LoanSeries = fnGetValue("txtLoanSeries");
    drLoanPreClosurePost.CreatedBy = fnGetValue("_OperatorID");
    //drLoanPreClosurePost.CreatedOn = formatDateString(WorkingDate);

    //if (EventID.toUpperCase() == "ADD") {
    //    //if (isDenominationReqd && denom == 1) {

    //        if (denominationAmt != fnGetValue("txtNetAmount")) {
    //            if (choice == 'undefined' || choice == undefined) {
    //                fnbtnDenominationClick();
    //                return false;
    //            }
    //            if (choice != undefined || choice != null || choice != "") {
    //                dsTransaction = choice;
    //            }


    //        //}
    //    }
    //}

    //if (choice != undefined || choice != null || choice != "") {
    //    dsDenomination = choice;
    //}
    BRDialog(1, '1111', null, function (confirm) {
        if (confirm) {
            frmLoansExpense.btnSaveClick(PassToAjax(dsLoanPreClosurePost), PassToAjax(dsTransaction), "ADD", fnGetValue("hdnRemarks"), fnGetValue("hdnIsSupervised"), dsDenomination, fnbtnSave_CallBack);
            fnShowMsg(null, null, false);
        }
        else {
            fnBtnEnable('SAVE');
            return false;
        }
    });
}

function fnbtnSave_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("SAVE");
        return false;
    }
    //if (res==false) {
    //    fnShowMsg('003302', 'red', false);
    //    fnBtnEnable("SAVE");
    //    return false;
    //}
    if (response.value.bResponse) {
        switch (EventID.toUpperCase()) {
            case "ADD":
                if (fnGetValue("hdnIsSupervised") == "1")
                    //fnShowMsg('130005', 'blue', false, res);
                    fnShowMsg('1020', 'blue', false, res);
                else
                    fnShowMsg('300917', 'blue', false, res);
                // fnShowMsg("300013", "Blue", false, res[0]);
                dtTransactionLocal.Rows.length = 0;
                //  fnBindPreClosureGrid(dtTransactionLocal);

                //dsTransaction.t_Transactions.Rows.length = 0;
                ////fnBindGrid(dsTransaction.t_Transactions);
                //fnBindGrid(dsTransaction.t_Transactions);
                //fnBindGrid2(dsTransaction.t_Transactions);
                //fnBindPreClosureGrid(dtTransactionLocal);
                //fnShowMsg('1021','blue',false);
                break;
        }
        fnEnableDisable();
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
                fnEnableDisable();
                dtTransactionLocal.Rows.length = 0;
                fnBindPreClosureGrid(dtTransactionLocal);
                dsTransaction.t_Transactions.Rows.length = 0;
                //fnBindGrid(dsTransaction.t_Transactions);
                fnBindGrid(dsTransaction.t_Transactions);
                fnBindGrid2(dsTransaction.t_Transactions);
                fnBindPreClosureGrid(dsTransaction.t_Transactions);
            }
        });
    }
    else {
        fnEnableDisable();
        fnShowMsg(null, null, false);
        fnUserRights("NONE");
        fnBindGrid(dsTransaction.t_Transactions);
        fnBindGrid2(dsTransaction.t_Transactions);
        fnBindPreClosureGrid(dsTransaction.t_Transactions);
    }
    return false;
}

function fnEnableDisable() {
    dsDenomination = null;
    EventID = "NONE";
    fnClearToNormal('cboTransferType', 'cboTransactionType', 'txtNetAmount', 'txtExchangeRate', BRtxtContraBranchID, BRtxtContraAccountID, 'txtExchangeRate');
    fnSelectCombo("cboTransferType", 'cboTransactionType', "cboAccountType");
    fnSetValue("cboAccountType", "G");
    fnDisableFields('btnAdd','btnNew', 'btnAlter', 'btnRemove', 'btnUpdate', 'btnClear', 'btnDenomination', 'btnProceed', 'btnAdd', 'btnSave', 'btnCancel', 'cboTransactionType', "cboTransferType", "cboAccountType"); //,"txtValueDate"
    fnSetValue(BRtxtContraAccountID, "", "");
    fnSetValue(BRtxtContraBranchID, "", "");
    BRtxtContraBranchID.setDisable();
    BRtxtContraAccountID.setDisable();
    fnClearTextBox("txtRef", 'txtNarration', 'txtTill', 'txtLocalAmount', 'txtNetAmount', "txtForexGainLoss", "txtExchangeRate", "txtUnpostedAmount");
    dtTransactionLocal.Rows.length = 0;
    fnBindPreClosureGrid(dtTransactionLocal);
    fnEnableFields('cboTransferType');
    fnSetFocus('cboTransferType');
}

function fnByPassProceedClick() {
    dtTransaction = DS_Transactions.getDS_Transactions().t_Transactions;
    if (dtTransaction != null)
        dsTransaction.t_Transactions.Rows = dtTransaction.Rows;

    for (var i = 0; i < dtTransaction.Rows.length; i++) {
        Remarks = dtTransaction.Remarks;
    }

    var Amount = 0;
    var LocalAmount = 0;

    //for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
    if (dtTransactionLocal.Rows[i].TrxTypeID == "C") {
        Amount += parseFloat(dtTransactionLocal.Rows[i].Amount);
        LocalAmount += parseFloat(dtTransactionLocal.Rows[i].LocalAmount);

        var row = new DS_TransactionsProceed.DR_Transactions();
        //row.AccountID = dtTransactionLocal.Rows[i].ContraAccountID; 
        row.AccountID = BRtxtContraAccountID.getValue();
        row.AccountTypeID = dtTransactionLocal.Rows[i].AccountTypeID;
        row.Amount = -1.0000 * parseFloat(dtTransactionLocal.Rows[i].Amount);
        row.ExchangeRate = dtTransactionLocal.Rows[i].ExchangeRate;
        row.LocalAmount = -1.0000 * parseFloat(dtTransactionLocal.Rows[i].LocalAmount);
        row.MeanRate = dtTransactionLocal.Rows[i].MeanRate;
        //row.Name = dtTransactionLocal.Rows[i].Name;
        row.Name = BRtxtContraAccountID.getDescription()
        row.OurBranchID = dtTransactionLocal.Rows[i].ContraBranchID;
        row.ProductID = dtTransactionLocal.Rows[i].ProductID;
        row.Profit = dtTransactionLocal.Rows[i].Profit;
        row.Remarks = Remarks; //dtTransactionLocal.Rows[i].TrxDescription ;
        row.ReferenceNo = dtTransactionLocal.Rows[i].ReferenceNo;
        row.TrxAmount = -1.0000 * parseFloat(dtTransactionLocal.Rows[i].Amount);
        row.TransferTypeID = dtTransactionLocal.Rows[i].TrxTypeID;
        row.TransactionAmount;
        row.TillName = gOperatorTillID;
        if (dsTransaction.t_Transactions.Rows.length > 0) {
            row.TrxBatchSLNo = parseInt(dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length - 1].TrxBatchSLNo) + 1;
        }
        else {
            row.TrxBatchSLNo = 1;
        }

        row.TrxCurrencyID = dtTransactionLocal.Rows[i].TrxCurrencyID;
        row.TrxDescription = (dtTransactionLocal.Rows[i].TrxDescription == undefined || dtTransactionLocal.Rows[i].TrxDescription == null ? '' : dtTransactionLocal.Rows[i].TrxDescription + ' - ') + BRtxtAccountID.getValue() + ' (' + fnGetValue("txtLoanSeries") + ')';
        row.TrxDescriptionID = '190';
        row.TrxTypeID = 'TD';
        dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length] = row;
    }
    else {
        for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
            //debit
            if (dtTransactionLocal.Rows[i].TrxType == "DR") {
                Amount += parseFloat(dtTransactionLocal.Rows[i].Amount);
                LocalAmount += parseFloat(dtTransactionLocal.Rows[i].LocalAmount);

                var row = new DS_TransactionsProceed.DR_Transactions();
                row.AccountID = dtTransactionLocal.Rows[i].ContraAccountID;
                row.AccountTypeID = dtTransactionLocal.Rows[i].AccountTypeID;
                row.Amount = -1.0000 * parseFloat(dtTransactionLocal.Rows[i].Amount);
                row.ExchangeRate = dtTransactionLocal.Rows[i].ExchangeRate;
                row.LocalAmount = -1.0000 * parseFloat(dtTransactionLocal.Rows[i].LocalAmount);
                row.MeanRate = dtTransactionLocal.Rows[i].MeanRate;
                row.Name = dtTransactionLocal.Rows[i].Name;
                row.OurBranchID = dtTransactionLocal.Rows[i].ContraBranchID;
                row.ProductID = dtTransactionLocal.Rows[i].ProductID;
                row.Profit = dtTransactionLocal.Rows[i].Profit;
                row.Remarks = Remarks; //dtTransactionLocal.Rows[i].TrxDescription ;
                row.ReferenceNo = dtTransactionLocal.Rows[i].ReferenceNo;
                row.TrxAmount = -1.0000 * parseFloat(dtTransactionLocal.Rows[i].Amount);
                row.TransferTypeID = dtTransactionLocal.Rows[i].TrxTypeID;
                if (dsTransaction.t_Transactions.Rows.length > 0) {
                    row.TrxBatchSLNo = parseInt(dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length - 1].TrxBatchSLNo) + 1;
                }
                else {
                    row.TrxBatchSLNo = 1;
                }

                row.TrxCurrencyID = dtTransactionLocal.Rows[i].TrxCurrencyID;
                row.TrxDescription = (dtTransactionLocal.Rows[i].TrxDescription == undefined || dtTransactionLocal.Rows[i].TrxDescription == null ? '' : dtTransactionLocal.Rows[i].TrxDescription + ' - ') + BRtxtAccountID.getValue() + ' (' + fnGetValue("txtLoanSeries") + ')';
                row.TrxDescriptionID = '190';
                row.TrxTypeID = 'TD';
                dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length] = row;
            }
            else {
                // if ((dtTransactionLocal.Rows.length - 1) == i) {
                //credit
                var row = new DS_TransactionsProceed.DR_Transactions();
                row.AccountID = dtTransactionLocal.Rows[i].ContraAccountID;
                row.AccountTypeID = dtTransactionLocal.Rows[i].AccountTypeID;
                row.Amount = parseFloat(dtTransactionLocal.Rows[i].Amount);
                row.ExchangeRate = dtTransactionLocal.Rows[i].ExchangeRate;
                row.LocalAmount = parseFloat(dtTransactionLocal.Rows[i].LocalAmount);
                row.MeanRate = dtTransactionLocal.Rows[i].MeanRate;
                row.Name = dtTransactionLocal.Rows[i].Name;
                row.OurBranchID = dtTransactionLocal.Rows[i].ContraBranchID;
                row.ProductID = dtTransactionLocal.Rows[i].ProductID;
                row.Profit = dtTransactionLocal.Rows[i].Profit;
                row.Remarks = Remarks; //dtTransactionLocal.Rows[i].TrxDescription ;
                row.ReferenceNo = dtTransactionLocal.Rows[i].ReferenceNo;
                row.TrxAmount = parseFloat(dtTransactionLocal.Rows[i].Amount);
                row.TransferTypeID = dtTransactionLocal.Rows[i].TrxTypeID;
                row.TrxBatchSLNo = 0;//parseInt(dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length - 1].TrxBatchSLNo) + 1;
                row.TrxCurrencyID = dtTransactionLocal.Rows[i].TrxCurrencyID;
                row.TrxDescription = (dtTransactionLocal.Rows[i].TrxDescription == undefined || dtTransactionLocal.Rows[i].TrxDescription == null ? '' : dtTransactionLocal.Rows[i].TrxDescription + ' - ') + BRtxtAccountID.getValue() + ' (' + fnGetValue("txtLoanSeries") + ')';
                row.TrxDescriptionID = '189';
                row.TrxTypeID = 'TC';
                dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length] = row;
                // }
            }
        }
    }

    fnBindGrid2(dsTransaction.t_Transactions);
    fnDisableFields("txtRef", 'btnProceed', 'cboTransferType', 'cboTransactionType', 'cboAccountType', 'txtLocalAmount', 'txtExchangeRate', 'txtNetAmount', 'txtNarration', 'btnNew', 'btnAlter', 'btnRemove', 'btnClear', 'btnUpdate');
    BRtxtContraBranchID.setDisable();
    BRtxtContraAccountID.setDisable();
    fnEnableFields('btnSave', 'btnCancel');
    fnSetFocus('btnSave');
    fnSetValue("cboAccountType", "G");
}

function fnbtnProceedClick(choice) {
    dsTransactionProceed.t_Transactions.Rows = dtTransactionLocal.Rows;
    fnBtnDisable("PROCEED");
    //if (fnGetValue('cboTransferType') == "C") {
    //    fnByPassProceedClick();
    //}
    //else {
    //    frmLoansExpense.btnProceedClick(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue('txtLoanSeries'), fnSetGridDate(WorkingDate), PassToAjax(dsTransactionProceed), dsDenomination, fnGetValue("txtNetAmount"), fnbtnProceed_CallBack);
    //}
    fnByPassProceedClick();

    //fnGetValue("txtLocalAmount")==""?0:fnGetValue("txtLocalAmount")

    return false;

}

function fnbtnProceed_CallBack(response) {
    var ds = GetAJAXRespVal(response);
    eval(ds);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("PROCEED");
        return false;
    }

    if (response.value.bResponse) {
        //MASSAI
        dtTransaction = DS_Transactions.getDS_Transactions().t_Transactions;
        if (dtTransaction != null)
            dsTransaction.t_Transactions.Rows = dtTransaction.Rows;

        for (var i = 0; i < dtTransaction.Rows.length; i++) {
            Remarks = dtTransaction.Remarks;
        }
        var Amount = 0;
        var LocalAmount = 0;
        for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {

            //debit
            Amount += parseFloat(dtTransactionLocal.Rows[i].Amount);
            LocalAmount += parseFloat(dtTransactionLocal.Rows[i].LocalAmount);

            var row = new DS_TransactionsProceed.DR_Transactions();
            row.AccountID = dtTransactionLocal.Rows[i].ContraAccountID;
            row.AccountTypeID = dtTransactionLocal.Rows[i].AccountTypeID;
            row.Amount = -1.0000 * parseFloat(dtTransactionLocal.Rows[i].Amount);
            row.ExchangeRate = dtTransactionLocal.Rows[i].ExchangeRate;
            row.LocalAmount = -1.0000 * parseFloat(dtTransactionLocal.Rows[i].LocalAmount);
            row.MeanRate = dtTransactionLocal.Rows[i].MeanRate;
            row.Name = dtTransactionLocal.Rows[i].Name;
            row.OurBranchID = dtTransactionLocal.Rows[i].ContraBranchID;
            row.ProductID = dtTransactionLocal.Rows[i].ProductID;
            row.Profit = dtTransactionLocal.Rows[i].Profit;
            row.Remarks = Remarks; //dtTransactionLocal.Rows[i].TrxDescription ;
            row.ReferenceNo = dtTransactionLocal.Rows[i].ReferenceNo;
            row.TrxAmount = -1.0000 * parseFloat(dtTransactionLocal.Rows[i].Amount);
            if (dsTransaction.t_Transactions.Rows.length > 0) {
                row.TrxBatchSLNo = parseInt(dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length - 1].TrxBatchSLNo) + 1;
            }
            else {
                row.TrxBatchSLNo = 1;
            }

            row.TrxCurrencyID = dtTransactionLocal.Rows[i].TrxCurrencyID;
            row.TrxDescription = (dtTransactionLocal.Rows[i].TrxDescription == undefined || dtTransactionLocal.Rows[i].TrxDescription == null ? '' : dtTransactionLocal.Rows[i].TrxDescription + ' - ') + BRtxtAccountID.getValue() + ' (' + fnGetValue("txtLoanSeries") + ')';
            row.TrxDescriptionID = '190';
            row.TrxTypeID = 'TD';
            dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length] = row;

            if ((dtTransactionLocal.Rows.length - 1) == i) {
                //credit
                var row = new DS_TransactionsProceed.DR_Transactions();
                row.AccountID = BRtxtAccountID.getValue();
                row.AccountTypeID = 'C';
                row.Amount = Amount;
                row.ExchangeRate = dtTransactionLocal.Rows[i].ExchangeRate;
                row.LocalAmount = LocalAmount;
                row.MeanRate = dtTransactionLocal.Rows[i].MeanRate;
                row.Name = BRtxtAccountID.getDescription();
                row.OurBranchID = BRtxtBranchID.getValue();
                row.ProductID = dtTransactionLocal.Rows[i].ProductID;
                row.Profit = dtTransactionLocal.Rows[i].Profit;
                row.Remarks = Remarks; //dtTransactionLocal.Rows[i].TrxDescription ;
                row.ReferenceNo = dtTransactionLocal.Rows[i].ReferenceNo;
                row.TrxAmount = Amount;
                row.TrxBatchSLNo = parseInt(dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length - 1].TrxBatchSLNo) + 1;
                row.TrxCurrencyID = dtTransactionLocal.Rows[i].TrxCurrencyID;
                row.TrxDescription = (dtTransactionLocal.Rows[i].TrxDescription == undefined || dtTransactionLocal.Rows[i].TrxDescription == null ? '' : dtTransactionLocal.Rows[i].TrxDescription + ' - ') + BRtxtAccountID.getValue() + ' (' + fnGetValue("txtLoanSeries") + ')';
                row.TrxDescriptionID = '189';
                row.TrxTypeID = 'TC';
                dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length] = row;

            }
        }

        fnBindGrid2(dsTransaction.t_Transactions);
        fnDisableFields("txtRef", 'btnProceed', 'cboTransferType', 'cboTransactionType', 'cboAccountType', 'txtLocalAmount', 'txtExchangeRate', 'txtNetAmount', 'txtNarration', 'btnNew', 'btnAlter', 'btnRemove', 'btnClear', 'btnUpdate');
        BRtxtContraBranchID.setDisable();
        BRtxtContraAccountID.setDisable();
        fnEnableFields('btnSave', 'btnCancel');
        fnSetFocus('btnSave');
        fnSetValue("cboAccountType", "G");
    }
    else
        fnBtnEnable("PROCEED");
}

function fnBindGrid(dtLoanPreClosureDetail) {

    updateGrid(dtLoanPreClosureDetail, "RadGrid3");
}

function fnBindGrid2(dtLoanPreClosureDetail) {

    updateGrid(dtLoanPreClosureDetail, "RadGrid2");
}

function fnBindPreClosureGrid(dt) {
    updateGrid(dt, "RadGrid1");
    // PreClosureGrid = new BRTable("LoanPreClosureDetails");
    // var PreClosureDetails = [["ContraBranchID","100"],["TrxType","65"],["AccountType","100"],["ContraAccountID","115"],["Name","215"],["Amount","120"],["LocalAmount","140"],["ExchangeRate","140"],["ReferenceNo","140"],["TrxDescription","140"]];    
    // PreClosureGrid.SetData(dt,PreClosureDetails);
    // PreClosureGrid.RegisterControlIndex([["cboTransferType",'TrxTypeID'],["cboAccountType",'AccountTypeID'],["txtTill",'Till'],[BRtxtContraBranchID,'ContraBranchID','ContraBranchName'],[BRtxtContraAccountID,'ContraAccountID','Name'],["txtRef",'ReferenceNo'],["txtNetAmount",'Amount'],["txtLocalAmount",'LocalAmount'],["txtExchangeRate",'ExchangeRate'],["txtForexGainLoss",'Profit'],["txtNarration",'TrxDescription']]);
    // PreClosureGrid.EnableSelection(true);
    //gE("DivGridPreClosure").innerHTML=PreClosureGrid; 
    //PreClosureGrid.SetSelection(0);     
    //gE("DivGridPreClosure").style.width = screen.width - ( screen.width * 17 ) / 100 ;    
}

function IsValid() {
    fnClearToNormal("cboTransferType", 'cboTransactionType', BRtxtContraBranchID, BRtxtContraAccountID, "txtNetAmount", "txtExchangeRate");
    var Firstset = [new br_ctl_val("cboTransferType", "1645", "T")];
    if (fnDoValidate(Firstset) == false)
        return false;
    if (fnGetValue("cboTransferType") == "C") {
        if (isCashier == false) {
            //** Added 'cboAccountType' as disabled with respect to a bug - 4545000010 where, this field is to be disbled when role is not cashier and transaction type = cash **//
            fnDisableFields('btnProceed', 'cboAccountType');
            fnShowMsg("313019", "Red", false, fnGetValue('_OperatorID'));
            fnSetErrorColor("cboTransferType");
            fnSetFocus("cboTransferType");
            return false;
        }
    }
    var Common = [new br_ctl_val("cboAccountType", "1655", "T"),
                  new br_ctl_val([BRtxtContraBranchID], "1503", "T")];

    if (fnGetValue('cboTransferType') == "T" || fnGetValue('cboTransferType') == "I") {
        var Acc = [new br_ctl_val([BRtxtContraAccountID], "1520", "T"),
                   new br_ctl_val("txtNetAmount", "661003", "T")];
        Common = Common.concat(Acc);
    }
    else {
        var AmountVal = [new br_ctl_val("txtNetAmount", "661003", "T")];
        Common = Common.concat(AmountVal);
    }
    if (fnDoValidate(Common) == false)
        return false;

    var ExRate = [new br_ctl_val("txtExchangeRate", "300008", "T")];
    if (fnDoValidate(ExRate) == false)
        return false;
    return true;
}

function fnBindData() {
    //BRtxtClientID.setValue(dtBHSdsLoanPreClosureDetail.Rows[0].ClientID);
    //BRtxtClientID.setDescription(dtBHSdsLoanPreClosureDetail.Rows[0].ClientName);
    //BRtxtAccountID.setDescription(dtBHSdsLoanPreClosureDetail.Rows[0].AccountName);
    //fnSetValue("txtLoanSeries", dtBHSdsLoanPreClosureDetail.Rows[0].LoanSeries);
    //fnSetValue("txtValueDate", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].ValueDate));
    //fnSetValue("chkCloseAccount", dtBHSdsLoanPreClosureDetail.Rows[0].IsCloseAc);
    //fnSetValue("txtLoanAmount", dtBHSdsLoanPreClosureDetail.Rows[0].LoanAmount);
    //fnSetValue("txtLoanBalance", dtBHSdsLoanPreClosureDetail.Rows[0].LoanBalance);
    //fnSetValue("txtProductID", dtBHSdsLoanPreClosureDetail.Rows[0].ProductID);
    gCurrencyID = dtBHSdsLoanPreClosureDetail.Rows[0].CurrencyID;
    //fnSetValue("txtMaturityDate", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].MaturityDate));
    //fnSetValue("txtPreclosureStatus", dtBHSdsLoanPreClosureDetail.Rows[0].PreClosureStatus);
    //fnSetValue("txtCreatedBy", dtBHSdsLoanPreClosureDetail.Rows[0].CreatedBy);
    //fnSetValue("txtCreatedOn", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].CreatedOn));
    //fnSetValue("txtModifiedBy", dtBHSdsLoanPreClosureDetail.Rows[0].ModifiedBy);
    //fnSetValue("txtModifiedOn", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].ModifiedOn));
    //fnSetValue("txtSupervisedBy", dtBHSdsLoanPreClosureDetail.Rows[0].SupervisedBy);
    //fnSetValue("txtSupervisedOn", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].SupervisedOn));

}

//function txtBranchID_KeyDown(oEdit, oNewText, oEvent) {
//    if (BRtxtBranchID.IDControl_ID.Element.disabled == false) {
//        BRtxtBranchID.setControlStatusToFalse(oNewText);
//        if (oNewText == 13) {
//            BRtxtBranchID.BranchID = fnTrim(BRtxtBranchID.getValue());
//            BRtxtBranchID.ControlType = "BranchID";
//            gE('lblMessage').innerHTML = "";
//            var ret = BRtxtBranchID.GetDescription();
//            if (gE('lblMessage').innerHTML != "") {
//                fnSetErrorColor(BRtxtBranchID);
//                BRtxtBranchID.setFocus();
//                fnClearImage();
//                return false;
//            }
//            if (BRtxtBranchID.getDescription() == "") {
//                fnSetErrorColor(BRtxtBranchID);
//                fnShowMsg('1501', 'red', false);
//                BRtxtBranchID.setFocus();
//                return false;
//            }
//            BRtxtClientID.setFocus();
//            return false;
//        }
//        if (oNewText == 113) {
//            fnSetMessage("");
//            BRtxtBranchID.BrModule = "BranchID";
//            BRtxtBranchID.F2KeyHelp();
//            return false;
//        }
//    }
//}

//function txtBranchID_GetDescription(oEdit, oNewText, oEvent) {
//    if (fnTrim(BRtxtBranchID.getValue()) == "") {
//        BRtxtBranchID.setDescription("");
//        return false;
//    }
//    if (!BRtxtBranchID.checkValidControl()) {
//        BRtxtBranchID.BranchID = fnTrim(BRtxtBranchID.getValue());
//        BRtxtBranchID.ControlType = "BranchID";
//        gE('lblMessage').innerHTML = "";
//        var ret = BRtxtBranchID.GetDescription();
//        if (gE('lblMessage').innerHTML != "") {
//            fnSetErrorColor(BRtxtBranchID);
//            BRtxtBranchID.setFocus();
//            fnClearImage();
//            return false;
//        }
//        if (ret) {
//            fnClearToNormal(BRtxtBranchID);
//            fnShowMsg(null, null, false);
//        }
//        else {
//            fnSetErrorColor(BRtxtBranchID);
//            fnShowMsg('1501', 'red', false);
//            BRtxtBranchID.setFocus();
//            return false;
//        }
//    }
//}

function txtClientID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtClientID.IDControl_ID.Element.disabled == false) {
        if (BRtxtClientID.getValue() != "")
            fnShowMsg("");
        BRtxtClientID.setControlStatusToFalse(oNewText);
        if (oNewText == 113) {
            //            if(EventID.toUpperCase()=='ADD')
            //                BRtxtClientID.BrModule = "ClientActiveID";    
            //            else               
            //  BRtxtClientID.BrModule = "ClientID";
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
        BRtxtClientID.BranchID = fnTrim(BRtxtBranchID.getValue());
        //        if(EventID.toUpperCase()=='ADD')
        //            BRtxtClientID.BrModule = "ClientActiveID";    
        //        else  
        //            BRtxtClientID.ControlType = "ClientID"; 
        gE('lblMessage').innerHTML = "";
        BRtxtClientID.ControlType = "ClientAccountID";
        var advFilter = new Array();
        advFilter[0] = "ProductTypeID ='LN'";
        advFilter[1] = "OurBranchID=\'" + fnTrim(BRtxtBranchID.getValue()) + "\'";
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
            fnShowMsg('000290', 'red', false);
            BRtxtClientID.setFocus();
        }
    }
}

function txtAccountID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtAccountID.IDControl_ID.Element.disabled == false) {
        if (BRtxtAccountID.getValue() == "") {
            BRtxtAccountID.setDescription("");
            //   return false;
        }
        BRtxtAccountID.setControlStatusToFalse(oNewText);
        if (oNewText == 13) {
            fnbtnViewClick();
        }
        if (oNewText == 113) {
            fnShowMsg(null, null, false);
            var Common = [new br_ctl_val([BRtxtBranchID], "1501", "T")];
            if (fnDoValidate(Common) == false)
                return false;
            var advFilter = new Array();
            advFilter[0] = "OurBranchID=\'" + fnTrim(BRtxtBranchID.getValue()) + "\'";
            advFilter[1] = "LoanStatusID IN('A','N')";
            if (BRtxtClientID.getDescription() != "") {
                advFilter[2] = "ClientID=\'" + fnTrim(BRtxtClientID.getValue()) + "\'";
            }
            BRtxtAccountID.BrModule = "LoanID";
            BRtxtAccountID.F2KeyHelp(advFilter);
            if (BRtxtClientID.getDescription() != "" && BRtxtAccountID.getDescription() != "") {
                fnbtnViewClick();
            }
            return false;
        }
    }
}

function txtAccountID_GetDescription(oEdit, newText) {
    if (BRtxtAccountID.getValue() == "") {
        BRtxtAccountID.setDescription("");
        //fnShowMsg("");
        fnClearToNormal(BRtxtAccountID);
        return false;
    }
    //if(BRtxtAccountID.getValue() == "")
    //    {
    //        fnShowMsg("");
    //        fnClearTextBox("txtDepositSeries","txtReceiptID");
    //        //fnClearToNormal("txtDepositSeries","txtReceiptID");
    //        BRtxtAccountID.setDescription("");
    //        //return false;
    //    } 
    // Don't call any thing sp is returning the data
}

function txtContraBranchID_KeyDown(oEdit, oNewText, oEvent) {
    if (BRtxtContraBranchID.IDControl_ID.Element.disabled == false) {
        BRtxtContraBranchID.setControlStatusToFalse(oNewText);
        if (oNewText != 113) return false;
        BRtxtContraBranchID.BrModule = "BranchID";
        BRtxtContraBranchID.F2KeyHelp();
        return false;
    }
}

function txtContraBranchID_GetDescription(oEdit, oNewText, oEvent) {
    if (BRtxtContraBranchID.getValue() == "") {
        BRtxtContraBranchID.setDescription("");
        BRtxtContraAccountID.setDescription("");
        BRtxtContraAccountID.setValue("");
        return false;
    }
    if (!BRtxtContraBranchID.checkValidControl()) {
        BRtxtContraBranchID.ControlType = "BranchID";
        var ret = BRtxtContraBranchID.GetDescription();
        fnSetValue(BRtxtContraAccountID, "", "");
        if (ret) {
            fnClearToNormal(BRtxtContraBranchID);
            fnShowMsg(null, null, false);
        }
        else {
            if (BRtxtContraBranchID.getValue() != "") {
                fnSetErrorColor(BRtxtContraBranchID);
                fnShowMsg('1503', 'red', false);
                BRtxtContraBranchID.setFocus();
                return false;
            }
        }
    }

}

function txtContraAccountID_KeyDown(oEdit, oNewText, oEvent) {

    if (BRtxtContraAccountID.IDControl_ID.Element.disabled == false) {
        BRtxtContraAccountID.setControlStatusToFalse(oNewText);
        if (oNewText == 113) {
            fnShowMsg("");
            if (fnGetValue('cboAccountType').toUpperCase() == "G") {
                var advFilter = new Array();
                advFilter[0] = "OurBranchID=\'" + fnTrim(BRtxtContraBranchID.getValue()) + "\'";
                //advFilter[1]=   "CurrencyID=\'"+fnTrim(fnGetValue('txtCurrencyID'))+"\'";
                BRtxtContraAccountID.BrModule = "GLDrTrxAllowID ";
            }
            else {
                var advFilter = new Array();
                advFilter[0] = "OurBranchID=\'" + fnTrim(BRtxtContraBranchID.getValue()) + "\'";
                advFilter[1] = "CurrencyID=\'" + fnTrim(gCurrencyID) + "\'";
                advFilter[2] = "ProductTypeID IN ('SB' ,'CS','CA')";
                advFilter[3] = "ClientID=\'" + BRtxtClientID.getValue() + "\'";
                BRtxtContraAccountID.BrModule = "AccountDrTrxAllowID";
            }
            searchControl = "ContraAccountID";
            BRtxtContraAccountID.F2KeyHelp(advFilter);
            return false;
        }
    }
}

function txtContraAccountID_GetDescription(oEdit, oNewText, oEvent) {
    if (fnTrim(BRtxtContraAccountID.getValue()) == "") {
        BRtxtContraAccountID.setDescription("");
        return false;
    }
    if (fnTrim(BRtxtContraAccountID.getValue()) == "" && !BRtxtContraAccountID.IsSearchCalled) {
        fnSetErrorColor(BRtxtContraAccountID);
        fnShowMsg('1520', 'RED', false);
        BRtxtContraAccountID.setFocus();
        return false;
    }
    for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
        if (BRtxtContraBranchID.getValue() == dtTransactionLocal.Rows[i].OurBranchID) {
            if (BRtxtContraAccountID.getValue() == dtTransactionLocal.Rows[i].AccountID) {
                fnShowMsg("302001", "red", false);
                BRtxtContraAccountID.setFocus();
                return false;
            }
        }
    }
    if (fnTrim(BRtxtContraAccountID.getValue()) != "") {
        var response = frmLoansExpense.GetAccountDetails(BRtxtContraBranchID.getValue(), BRtxtContraAccountID.getValue(), fnGetValue("cboAccountType"), LocalCurrency);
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
            dtCurrecnyRates = _getTable("dt_CurrencyRates", res[1]);
            if (dtBHSTransactions != null && dtBHSTransactions.Rows.length > 0) {
                BRtxtContraAccountID.setDescription(dtBHSTransactions.Rows[0].AccountName);
                //fnEnableFields('cboTransferType', 'cboTransactionType');
                BRtxtContraAccountID.setEnable();
                BRtxtContraBranchID.setDisable();
                if (LocalCurrency.toUpperCase() == fnCheckNull(dtBHSTransactions.Rows[0].CurrencyID).toUpperCase()) {
                    fnSetValue("txtExchangeRate", 1);
                    fnDisableFields("txtExchangeRate");
                }
                else if (dtCurrecnyRates == null || dtCurrecnyRates.Rows.length <= 0) {
                    //if Currency Rate not defined for trx Currency then Fill with local Currency
                    fnSetValue(BRtxtTrxCurrency, LocalCurrency, LocalCurrencyName);
                    fnSetValue("txtExchangeRate", 1);
                    fnDisableFields("txtExchangeRate");
                    return false;
                }
                else {
                    fnSetValue("txtExchangeRate", dtCurrecnyRates.Rows[0].SellingRate);
                    fnEnableFields("txtExchangeRate");
                }
            }
        }
        else {
            fnSetErrorColor(BRtxtContraAccountID);
            BRtxtContraAccountID.setFocus();
            BRtxtContraAccountID.setDescription("");
        }
    }
}

function fncboTransferTypeClick() {
    fnClearToNormal(BRtxtContraBranchID, BRtxtContraAccountID, 'cboTransferType');
    EventID = "ADD";
    if (fnGetValue('cboTransferType') != null) {
        fnSetValue('txtTill', "");
        fnShowMsg(null, null, false);
        if (EventID == "ADD") {
            switch (fnGetValue('cboTransferType').toUpperCase()) {
                case "C":
                    if (isCashier == false) {
                        //** Added 'cboAccountType' as disabled with respect to a bug - 4545000010 where, this field is to be disbled when role is not cashier and transaction type = cash **//
                        fnDisableFields('btnProceed'/*, 'cboAccountType'*/, 'cboTransactionType');
                        fnShowMsg("313019", "Red", false, fnGetValue('_OperatorID'));
                        fnSetErrorColor('cboTransferType');
                        fnSetFocus('cboTransferType');
                        return false;
                    }
                    //if (!fnGetCurrencyRate())
                    //    return false;
                    if (IsDenominationReqd)
                        fnEnableFields('btnDenomination');
                    fnSetValue('txtTill', TillName);
                    // fnSetValue("cboAccountType", "G");
                    fnDisableFields(/*"cboAccountType",*/ 'cboTransactionType');
                    //BRtxtContraAccountID.setValue("");
                    //BRtxtContraAccountID.setDescription("");
                    //BRtxtContraAccountID.setDisable();
                    BRtxtContraBranchID.setValue(fnGetValue('_BranchID'));
                    BRtxtContraBranchID.setDescription(fnGetValue('_BranchName'));
                    BRtxtContraBranchID.setDisable();
                    fnEnableFields('txtRef');
                    BRtxtContraAccountID.setFocus();
                    fnGetCurrencyRate();
                    fnEnableFields('cboAccountType');
                    break;
                case "T":
                    fnEnableFields('btnAdd');
                    fnDisableFields('btnDenomination', 'cboTransferType');
                    // fnEnableFields('txtRef', 'cboTransactionType'/*, 'cboAccountType'*/);
                    BRtxtContraAccountID.setValue("");
                    BRtxtContraAccountID.setDescription("");
                    BRtxtContraBranchID.setValue(fnGetValue('_BranchID'));
                    BRtxtContraBranchID.setDescription(fnGetValue('_BranchName'));
                    BRtxtContraAccountID.setDisable();
                    BRtxtContraBranchID.setDisable();
                    fnClearToNormal('cboTransactionType');
                    //fnSetValue("cboAccountType", "G");
                    fnSetFocus("cboTransactionType");
                    fnDisableFields(/*"cboAccountType",*/ 'cboTransactionType');

                    break;

                case "I":
                    //BRtxtContraBranchID.setValue(dtBHSdsLoanPreClosurePost.Rows[0].ContraBranchID);
                    //BRtxtContraBranchID.setDescription(dtBHSdsLoanPreClosurePost.Rows[0].ContraBranchName);
                    //BRtxtContraAccountID.setValue(dtBHSdsLoanPreClosurePost.Rows[0].ContraAccountID);
                    //BRtxtContraAccountID.setDescription(dtBHSdsLoanPreClosurePost.Rows[0].ContraAccountName);
                    //BRtxtContraAccountID.setEnable();
                    //BRtxtContraBranchID.setEnable();
                    //fnClearToNormal('cboTransferType','cboTransactionType');
                    //fnSetValue("cboAccountType", "G");
                    //fnDisableFields("cboAccountType", 'cboTransactionType');
                    break;

            }
            return true;
        }
    }
    else {
        fnSetMessage("Choose the Transaction Type to continue :");
        //fnSelectCombo('cboTransactionType');
        //fnEnableFields('cboTransferType', 'cboAccountType', 'cboTransactionType');
        //fnSetFocus('cboTransactionType');
        //fnDisableFields('cboTransactionType');
        //// fnSetValue("cboAccountType", "G");
        //fnClearTextBox("txtTill");
        //fnSetValue(BRtxtContraBranchID, fnGetValue("_BranchID"), fnGetValue("_BranchName"));
        BRtxtContraBranchID.setDisable();
        BRtxtContraAccountID.setValue("");
        BRtxtContraAccountID.setDescription("");
        BRtxtContraAccountID.setDisable();
        return true;
    }
}

function fnAcComboChange() {
    fnSetValue(BRtxtContraAccountID, "", "");
}

function fnCalculateTrxLocalAmount() {
    // This will get called at the time of Trx amount, exchange rate blur 
    if (fnGetValue('txtNetAmount') == "") {
        fnSetFieldsToEmptyValue("txtLocalAmount", "txtForexGainLoss");
        return false;
    }

    MeanRate = 1;
    if (!fnLocalAmt())
        return false;
    //Amount = fnGetValue("txtLocalAmount");
    if (fnCheckNull(gCurrencyID).toUpperCase() != LocalCurrency.toUpperCase()) {
        if (dtCurrecnyRates == null || dtCurrecnyRates.Rows.length <= 0) {
            fnSetValue("txtForexGainLoss", "0");
        }
        else {
            MeanRate = dtCurrecnyRates.Rows[0].MeanRate;
            fnCalProfitLoss();
        }
    }
    else
        fnCalProfitLoss();
    return false;
}

function fnLocalAmt() {
    fnShowMsg("");
    var response = frmLoansExpense.CalcLocalAmt(fnGetValue("txtNetAmount"), fnGetNumeric(fnCheckNull(fnGetValue("txtExchangeRate"))));
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        return false;
    }
    if (response.value.bResponse) {
        eval(res);
        fnCalProfitLoss();
    }
}

function fnCalProfitLoss() {
    fnShowMsg("");
    var response = frmLoansExpense.CalcProfitLoss(fnGetValue("txtNetAmount"), fnGetNumeric(fnGetValue("txtExchangeRate")), MeanRate);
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

function fnGetNumeric(ctrlValue) {
    return parseFloat(fnCheckNull(ctrlValue) == "" ? 0 : fnCheckNull(ctrlValue));
}

function fnOnExchangeRate() {
    fnClearToNormal("txtExchangeRate");
    var response = frmLoansExpense.ValidateExRate(LocalCurrency, fnGetNumeric(fnGetValue("txtExchangeRate")), fnGetValue('cboTransferType') == "C" ? "CSH" : "REV", dtLoanPreClosureDetail.Rows[0].CurrencyID);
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
    frmLoansExpense.UserRights(EventID, BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanSeries"), fnRights_CallBack);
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
        fnSetValue("hdnIsSupervised", res);
        switch (EventID.toUpperCase()) {
            case "ADD":
                if (!IsTrxAllow) {
                    fnShowMsg("314017", 'Red', false);
                    fnBtnEnable(EventID);
                    EventID = "NONE";
                    return false;
                }
                if (isNaN(parseFloat(fnGetValue("txtBHSNetAmount")))) {
                    fnSetValue("txtBHSNetAmount", 0);
                }
                if (parseFloat(fnGetValue("txtBHSNetAmount")) == 0)
                    fnEnableFields("btnProceed")
                else {
                    FirstNarration = "";
                    fnbtnNewClick();
                }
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

function fnPageUnload() {
    if (EventID == "EDIT")
        fnUserRights("NONE");
    EventID = "NONE";
    dtBHSdsLoanPreClosurePost = null;
    dtCurrecnyRates = null;
    MeanRate = 0;
    dtTransaction = null;
    dsTransaction = null;
    grid = null;
    dsLoanPreClosurePost = null;
    dsDenomination = null;
    dtBHSTransactions = null;
    dsCopy = null;
}

function fnClearGridData() {
    fnSelectCombo('cboTransferType', 'cboAccountType', 'cboTransactionType');
    fnSetValue(BRtxtContraBranchID, "", "");
    fnSetValue(BRtxtContraAccountID, "", "");
    fnClearTextBox('txtTill', 'txtRef', 'txtNarration', 'txtNetAmount', 'txtLocalAmount', 'txtForexGainLoss', 'txtExchangeRate');
    fnSetFocus('cboTransactionType');
    fnSetValue("cboAccountType", "G");
}

function fnbtnNewClick() {
    fnClearGridData();
    fncboTransferTypeClick();
    //fnbtnViewClick();
    fnEnableFields('cboAccountType', 'btnUpdate', 'btnClear', 'txtNarration', 'txtRef', 'txtNetAmount', 'cboTransactionType');
    fnDisableFields('btnAdd', 'btnNew', 'btnAlter', 'btnRemove', 'btnProceed');

    BRtxtContraAccountID.setValue("");
    BRtxtContraAccountID.setDescription("");
    BRtxtContraAccountID.setEnable();

    localMode = "NEW";
    //fnSetValue("cboAccountType", "G");
    //fnSetTabFocus();    
    fnSetFocus('cboTransactionType');
    //igtab_getTabById("tabPreClosePosting").setSelectedIndex(1);

    if (fnGetValue('cboTransactionType') == "") {
        FirstNarration = "CC";
    }
    else {
        fnSetValue('txtNarration', FirstNarration);
    }

    return false;
}

function fnbtnAlterClick() {
    fnShowMsg("");
    fnEnableFields("btnClear", "btnUpdate", "txtNarration", "cboTransferType", 'txtNarration', 'txtRef', 'txtNetAmount', 'cboTransactionType');
    fnDisableFields('btnNew', 'btnRemove', 'btnAlter', 'btnSave');
    localMode = "ALTER";

    //fnSetValue("cboAccountType", "G");
    ///PreClosureGrid.EnableSelection(false);
    fnSetFocus("cboTransferType");
    if (fnGetValue('cboTransferType').toUpperCase() == "C") {
        //fnDisableFields("cboAccountType");
        BRtxtContraAccountID.setDisable();
        BRtxtContraBranchID.setDisable();
    }
    if (fnGetValue('cboTransferType').toUpperCase() == "T") {
        //BRtxtContraAccountID.setEnable();
        //BRtxtContraBranchID.setDisable();
        fnSetValue('txtUnpostedAmount', '');

    }
    //if (fnGetValue('cboTransferType').toUpperCase() == "I") {
    //    BRtxtContraAccountID.setEnable();
    //    BRtxtContraBranchID.setEnable();
    //}
    return false;
}

function fnbtnRemoveClick() {
    BRDialog(1, "1100", null, function (confirm) {
        if (confirm == true) {
            //dtTransactionLocal.Rows.splice(PreClosureGrid.SelectedIndex, 1);
            dtTransactionLocal.Rows.splice(GetSelectedIndex(), 1);
            fnBindPreClosureGrid(dtTransactionLocal);
            fnCalcUnPosted();

            if (!checkIfHasDR_CR(dtTransactionLocal)) {
                fnDisableFields('btnProceed', 'btnSave');
            }

            // PreClosureGrid.EnableSelection(true);
            if (dtTransactionLocal.Rows.length == 0) {
                fnClearGridData();
                fnDisableFields('btnAlter', 'btnUpdate', 'btnClear', 'btnSave', 'btnRemove');
                fnEnableFields('btnNew', 'btnCancel');
                fnDisableFields('btnAdd');
                fnSetFocus('btnNew');
                FirstNarration = "";
                fnSetValue('txtUnpostedAmount', '');
                // fnSetValue("cboAccountType", "G");
            }
            else {
                fnSetFocus('btnAlter');
                // fnSetValue("cboAccountType", "G");
            }
        }
    });
    return false;
}

function fnbtnClearClick() {
    BRDialog(1, "1100", null, function (confirm) {
        if (confirm == true) {
            if (dtTransactionLocal.Rows.length == 0) {
                fnClearTextBox('txtTill', 'txtRef', 'txtNetAmount', 'txtExchangeRate', 'txtLocalAmount', 'txtForexGainLoss', 'txtNarration');
                fnEnableFields('btnNew', 'btnCancel');
                fnSetValue(BRtxtContraBranchID, "", "");
                fnSetValue(BRtxtContraAccountID, "", "");
                BRtxtContraBranchID.setDisable();
                BRtxtContraAccountID.setDisable();
                fnDisableFields('btnProceed', 'btnDenomination');
                fnSelectCombo('cboTransferType', 'cboAccountType', 'cboTransactionType');
                fnSetFocus('btnNew');
                fnDisableFields('btnAlter', 'btnUpdate', 'btnRemove', 'btnClear', 'cboTransferType', 'cboAccountType', 'cboTransactionType');
                fnShowMsg(null, null, false);
                FirstNarration = "";
                fnClearToNormal('cboTransferType', 'txtNetAmount', 'txtExchangeRate', BRtxtContraBranchID, BRtxtContraAccountID, 'txtExchangeRate', 'cboTransactionType');
                //fnSetValue("cboAccountType", "G");
                return false;
            }
            fnShowMsg(null, null, false);
            fnClearTextBox('txtTill', 'txtRef', 'txtNetAmount', 'txtExchangeRate', 'txtLocalAmount', 'txtForexGainLoss', 'txtNarration');
            fnDisableFields('btnClear', 'btnUpdate', 'btnSave', "cboTransferType", "cboAccountType", 'cboTransactionType');
            fnDisableFields('btnProceed', 'btnDenomination');
            BRtxtContraAccountID.setDisable();
            fnEnableFields('btnAlter', 'btnRemove', 'btnNew');
            fnSetFocus('btnAlter');
            //PreClosureGrid.SetSelection(0);
            //PreClosureGrid.EnableSelection(true);
            //fnSetValue("cboAccountType", "G");
            fnClearToNormal('cboTransferType', 'txtNetAmount', 'txtExchangeRate', BRtxtContraBranchID, BRtxtContraAccountID, 'txtExchangeRate', 'cboTransactionType');
        }
    });
    return false;
}

function fnbtnUpdateClick() {
    fnShowMsg("");
    fnClearToNormal('cboTransferType', 'txtNetAmount', 'txtExchangeRate', 'txtLocalAmount', 'txtForexGainLoss', 'cboTransactionType');
    //fnSetValue("cboAccountType", "G");
    if (parseFloat(fnGetValue('txtNetAmount')) == 0) {
        fnSetErrorColor('txtNetAmount');
        fnShowMsg("1407", "red", false);
        fnSetFocus('txtNetAmount');
        return false;
    }
    if (fnGetValue('txtNarration') == undefined || fnGetValue('txtNarration') == null || fnGetValue('txtNarration') == "") {
        fnSetErrorColor('txtNarration');
        fnShowMsg("300006", "red", false);
        fnSetFocus('txtNarration');
        return false;
    }
    // Check whether Entered Amount is greater than Unposted Amount
    if (dtTransactionLocal.Rows.length > 0) {
        var UnpostedAmountLocal = 0;
        var UnpostedAmtLocal = 0;

        // Check whether account ID already present 
        //for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
        //    if (localMode == "NEW" && dtTransactionLocal.Rows[i].ContraAccountID == BRtxtContraAccountID.getValue()) {
        //        fnShowMsg("302001", "red", false);
        //        fnSetErrorColor(BRtxtContraAccountID);
        //        BRtxtContraAccountID.setFocus();
        //        return false;
        //    }
        //    else if (localMode == "ALTER" &&
        //        dtTransactionLocal.Rows[i].ContraAccountID == BRtxtContraAccountID.getValue() &&
        //        i != GetSelectedIndex()) { // PreClosureGrid.SelectedIndex
        //        fnShowMsg("302001", "red", false);
        //        fnSetErrorColor(BRtxtContraAccountID);
        //        BRtxtContraAccountID.setFocus();
        //        return false;
        //    }
        //}

        if (dtTransactionLocal.Rows.length >= 1 && localMode == "NEW") {
            //for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
            //    UnpostedAmtLocal = parseFloat(UnpostedAmtLocal) + parseFloat(dtTransactionLocal.Rows[i].Amount);
            //}
            //UnpostedAmtLocal = parseFloat(UnpostedAmtLocal) + parseFloat(fnGetValue('txtNetAmount'));

            //UnpostedAmountLocal = parseFloat(fnGetValue('txtNetAmount')) - parseFloat(UnpostedAmtLocal).toFixed(2);
            for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
                UnpostedAmtLocal = parseFloat(dtTransactionLocal.Rows[i].Amount);
            }
            UnpostedAmtLocal = parseFloat(fnGetValue('txtUnpostedAmount')) - parseFloat(fnGetValue('txtNetAmount'));
            fnSetValue('txtUnpostedAmount', parseFloat(UnpostedAmtLocal).toFixed(2));
            //UnpostedAmountLocal = parseFloat(fnGetValue('txtNetAmount')) - parseFloat(UnpostedAmtLocal).toFixed(2);
            //UnpostedAmt
            if (UnpostedAmountLocal < 0) {
                fnShowMsg("454502", "red", false);
                fnSetErrorColor("txtNetAmount");
                fnSetFocus("txtNetAmount");
                return false;
            }
        }
        else {
            for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
                if (dtTransactionLocal.Rows.length == 1 && localMode == "ALTER") {
                    UnpostedAmtLocal = parseFloat(fnGetValue('txtNetAmount'));
                    break;
                }

                if (i != GetSelectedIndex()) // PreClosureGrid.SelectedIndex
                    UnpostedAmtLocal = parseFloat(UnpostedAmtLocal) + parseFloat(dtTransactionLocal.Rows[i].Amount);
            }

            if (GetSelectedIndex() != null && dtTransactionLocal.Rows.length > 1) //PreClosureGrid.SelectedIndex
                UnpostedAmtLocal = parseFloat(UnpostedAmtLocal) + parseFloat(fnGetValue('txtNetAmount'));

            //UnpostedAmountLocal = parseFloat(fnGetValue('txtNetAmount')) - parseFloat(UnpostedAmtLocal).toFixed(2);
            fnSetValue('txtUnpostedAmount', UnpostedAmtLocal)
            if (UnpostedAmountLocal < 0) {
                fnShowMsg("454502", "red", false);
                fnSetErrorColor("txtNetAmount");
                fnSetFocus("txtNetAmount");
                return false;
            }
        }
    }
    else {
        if (parseFloat(fnGetValue('txtNetAmount')) > parseFloat(fnGetValue('txtUnpostedAmount'))) {
            fnShowMsg("454502", "red", false);
            fnSetErrorColor('txtNetAmount');
            fnSetFocus('txtNetAmount');
            return false;
        }
    }
    //if (localMode != "ALTER") {
    //    if (parseFloat(fnGetValue('txtNetAmount')) > parseFloat(fnGetValue('txtUnpostedAmount'))) {
    //        fnShowMsg("661003", "red", false);
    //        fnSetErrorColor('txtNetAmount');
    //        fnSetFocus('txtNetAmount');
    //        return false;
    //    }
    //}
    if (IsValid() == false)
        return false;
    // fnSetValue("cboAccountType", "G");
    if (fnGetValue('cboAccountType').toUpperCase() == "C" && parseFloat(dtBHSTransactions.Rows[0].ClearBalance) < parseFloat(fnGetValue('txtNetAmount'))) {
        fnShowMsg('454501', 'red', false);
        BRtxtContraAccountID.setEnable();
        fnSetErrorColor(BRtxtContraAccountID);
        BRtxtContraAccountID.setFocus();
        return false;
    }
    if (fnGetNumeric(fnGetValue("txtLocalAmount")) == 0) {
        fnLocalAmt();
    }
    if (localMode == "ALTER") {
        fnUpdateRow(dtTransactionLocal, GetSelectedIndex(), "A"); //PreClosureGrid.SelectedIndex
    }
    else {
        AddNewRow(dtTransactionLocal, "N");
        // fnSetValue('txtUnpostedAmount',fnGetValue('txtNetAmount'));
    }

    fnBindPreClosureGrid(dtTransactionLocal);

    if (fnGetValue('cboTransferType') != "C") {
        fnCalcUnPosted();
        BRtxtContraBranchID.setDisable();
        BRtxtContraAccountID.setDisable();
        fnDisableFields('btnUpdate', 'btnSave', 'btnClear'/*, 'cboAccountType'*/, 'cboTransferType', 'txtRef', 'txtNetAmount', 'txtExchangeRate', 'txtLocalAmount', 'txtForexGainLoss', 'txtNarration', 'cboTransactionType');
        fnEnableFields('btnNew', 'btnAlter', 'btnRemove');
        // PreClosureGrid.EnableSelection(true);    
        fnSetFocus('btnAlter');
        localMode = "NONE";
    }
    else {
        fnDisableFields('btnUpdate');
        fnEnableFields('btnProceed');
        fnSetValue('txtUnpostedAmount', '0.00');
        fnSetValue("cboAccountType", "G");
    }
    return false;
}

function fnbtnBackClick() {
    window.history.back();
    window.close();
    fnGoBack();
    return false;
}

function checkIfHasDR_CR(dtTransactionLocal) {
    var hasCR = false;
    var hasDR = false;

    for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
        if (dtTransactionLocal.Rows[i].TrxType == "DR") {
            hasDR = true;
        }
        if (dtTransactionLocal.Rows[i].TrxType == "CR") {
            hasCR = true;
        }
    }

    if (hasCR && hasDR) {
        return true;
    } else {
        return false;
    }
}

function fnCalcUnPosted() {
    var UnpostedAmt = 0;
    var CashTrxAmt = 0;
    var runningDR = 0;
    var runningCR = 0;

    for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
        UnpostedAmt = parseFloat(UnpostedAmt) + parseFloat(dtTransactionLocal.Rows[i].Amount);
        if (fnGetValue('txtUnpostedAmount') != '0.00' && localMode != "NEW") {
            fnSetValue('txtUnpostedAmount', UnpostedAmt);
        }

        if (fnGetValue('txtUnpostedAmount') != '0.00' && localMode == "NONE") {
            if (dtTransactionLocal.Rows[i].TrxTypeID == "DR") {
                runningDR = parseFloat(dtTransactionLocal.Rows[i].Amount);
            }
            else {
                runningCR = parseFloat(dtTransactionLocal.Rows[i].Amount);
            }
            if (runningDR <= runningCR) {
                UnpostedAmt = parseFloat(runningCR) + parseFloat(runningDR);
            }
            else {
                UnpostedAmt = parseFloat(runningDR) + parseFloat(runningCR);
            }
            fnSetValue('txtUnpostedAmount', UnpostedAmt);
        }

        if (dtTransactionLocal.Rows[i].TrxTypeID == "C")
            CashTrxAmt = parseFloat(CashTrxAmt) + parseFloat(dtTransactionLocal.Rows[i].Amount);
    }
    if (localMode_ == "NEW_" && localMode == "NEW") {
        fnSetValue('txtUnpostedAmount', parseFloat(fnGetValue('txtNetAmount'))/* - parseFloat(UnpostedAmt).toFixed(2)*/);
        localMode_ = "NONE";
    }

    if (parseFloat(fnGetValue('txtUnpostedAmount')) == 0) {
        fnEnableFields('btnProceed');
        if (IsDenominationReqd && CashTrxAmt != 0)
            fnEnableFields('btnDenomination');
    }
    else {
        fnDisableFields('btnProceed', 'btnDenomination');
    }

    if (!checkIfHasDR_CR(dtTransactionLocal)) {
        fnDisableFields('btnProceed', 'btnDenomination');
    }

}

function AddNewRow(dtTransactionLocal, operation) {
    fnAssignData(dtTransactionLocal, operation);
}

function fnAssignData(dt, operation) {
    //fnSetValue("cboAccountType", "G");
    var row = dt.Rows[dt.Rows.length];
    row = new DS_TransactionsProceed.DR_Transactions();
    row.TrxTypeID = fnGetValue('cboTransferType');

    if (fnGetValue('cboTransactionType') == "") {
        row.TrxType = "CC";
    }
    else {
        row.TrxType = fnGetValue('cboTransactionType');
    }

    row.AccountTypeID = fnGetValue('cboAccountType');
    row.AccountType = fnGetComboText('cboAccountType');
    row.ContraBranchID = BRtxtContraBranchID.getValue();
    row.ContraBranchName = BRtxtContraBranchID.getDescription();
    row.ContraAccountID = fnGetValue("cboTransferType") == "C" ? gCashierAccount : BRtxtContraAccountID.getValue();
    row.Name = BRtxtContraAccountID.getDescription();
    row.ReferenceNo = fnGetValue("txtRef");
    // if (dtBHSdsLoanPreClosureDetail.Rows.count)
    if (dtBHSdsLoanPreClosureDetail != null)
    {
        if (dtBHSdsLoanPreClosureDetail.Rows.length > 0) {
            row.TrxCurrencyID = dtBHSdsLoanPreClosureDetail.Rows[0].CurrencyID;
        }
        else
            row.TrxCurrencyID = 'ETB';
    }
    else
    {
        row.TrxCurrencyID = 'ETB';
    }
    row.Amount = fnGetValue('txtNetAmount');
    row.LocalAmount = fnGetValue('txtLocalAmount');
    row.ExchangeRate = fnGetValue('txtExchangeRate');
    row.MeanRate = MeanRate;
    row.Profit = fnGetValue('txtForexGainLoss');
    row.TrxDescription = fnGetValue('txtNarration');
    FirstNarration = fnGetValue('txtNarration');
    dt.Rows[dt.Rows.length] = row;
}

function fnUpdateRow(dt, index) {
    //  fnSetValue("cboAccountType", "G");
    var row = dt.Rows[index];
    row = new DS_TransactionsProceed.DR_Transactions();
    row.TrxTypeID = fnGetValue('cboTransferType');
    row.TrxType = fnGetComboText('cboTransactionType');
    row.AccountTypeID = fnGetValue('cboAccountType');
    row.AccountType = fnGetComboText('cboAccountType');
    row.ContraBranchID = BRtxtContraBranchID.getValue();
    row.ContraBranchName = BRtxtContraBranchID.getDescription();
    row.ContraAccountID = fnGetValue("cboTransferType") == "C" ? gCashierAccount : BRtxtContraAccountID.getValue();
    row.Name = BRtxtContraAccountID.getDescription();
    row.ReferenceNo = fnGetValue("txtRef");
    row.TrxCurrencyID = dtBHSdsLoanPreClosureDetail.Rows[0].CurrencyID;
    row.Amount = fnGetValue('txtNetAmount');
    row.LocalAmount = fnGetValue('txtLocalAmount');
    row.ExchangeRate = fnGetValue('txtExchangeRate');
    row.MeanRate = MeanRate;
    row.Profit = fnGetValue('txtForexGainLoss');
    row.TrxDescription = fnGetValue('txtNarration');
    dt.Rows[index] = row;
}

function fnCalculateTrxAmount() {
    if (TransactionAmount != "" || ExchangeRate != "") {
        fnSetValue("txtForexGainLoss", '');
        fnSetValue("txtLocalAmount", '');
    }
    var TransactionAmount = fnGetNumeric(fnGetValue("txtNetAmount"));
    if (fnGetNumeric(TransactionAmount) != 0 && fnGetNumeric(ExchangeRate) != 0) {
        if (AccountCurrency != LocalCurrency) {
            fnLocalAmt();
            if (TransactionAmount)
                fnSetValue("txtForexGainLoss", fnGetCurRegVal(TransactionAmount));
        }
        else {
            LocalAmount = TransactionAmount;
        }
        if (fnGetNumeric(fnGetValue("txtTransactionAmount")) != "") {
            if (LocalAmount)
                fnSetValue("txtLocalAmount", fnGetCurRegVal(LocalAmount));
        }
    }
    else {
        if (AccountCurrency != LocalCurrency && fnGetValue("cboCurrencyTypeID") != "L") {
            fnLocalAmt();
            //LocalAmount=TransactionAmount * parseFloat(fnGetValue("txtExchangeRate"));                     
            if (TransactionAmount)
                fnSetValue("txtForexGainLoss", fnGetCurRegVal(TransactionAmount));
        }
        else {
            LocalAmount = TransactionAmount;
        }
        if (fnGetNumeric(fnGetValue("txtTransactionAmount")) != "") {
            if (LocalAmount)
                fnSetValue("txtLocalAmount", fnGetCurRegVal(LocalAmount));
        }
    }

}

function fnbtnDenominationClick(returnValue) {
    fnShowMsg("");
    if (fnGetValue("txtNetAmount") == "" || parseFloat(fnGetValue("txtNetAmount")) == 'NaN' || parseFloat(fnGetValue("txtNetAmount")) == NaN) {
        fnShowMsg("190507", 'Red', false);
        fnErrorMessage("Enter Transaction Details");
        fnDisableFields("txtExchangeRate");
        return false;
    }

    // Open Denomination Window
    var ArrParameter = new Array();
    ArrParameter[0] = fnGetValue("_BranchID");
    ArrParameter[1] = gCurrencyID;
    ArrParameter[2] = gOperatorTillID;

    if (fnGetValue('cboTransferType') == "C") {
        ArrParameter[3] = fnGetNumeric(fnGetValue("txtLocalAmount"));
    }
    else {
        ArrParameter[3] = fnGetNumeric(fnGetValue("txtUnpostedAmount"));
    }
    ArrParameter[4] = "CC" // "CD";
    ArrParameter[5] = formatDateString(WorkingDate);
    ArrParameter[6] = null;
    ArrParameter[7] = "4545";
    ArrParameter[8] = "ADD";
    ArrParameter[9] = null;

    if (typeof returnValue == 'undefined' || returnValue == null) {
        var strDialog = "../Transaction/frmCashDenomination.aspx?^Parameter~" + ArrParameter;
        var manager = $find("RadWindowManager1")
        var oWnd = window.radopen(strDialog);
        window.Argument = [ArrParameter[0], ArrParameter[1], ArrParameter[2], ArrParameter[3], ArrParameter[4], ArrParameter[5], ArrParameter[6], ArrParameter[7], ArrParameter[8], ArrParameter[9], fnbtnSaveClick];
        oWnd.setSize(750.00, 550.00);
        oWnd.center();
        oWnd.set_visibleStatusbar(false);
        oWnd.set_title("Loan Expense");
        // oWnd.set_behaviors();
        dsDenomination = returnValue;

        //dsDenomination = window.showModalDialog("../Transaction/frmCashDenomination.aspx?^SessionID~" + fnGetSessionID() + "^Parameter~" + ArrParameter, "Title", "dialogHeight:480px;dialogWidth:750px;help:no;scroll:no;status:no");
        //if (fnCheckNull(dsDenomination) == "") {
        //    fnShowMsg("311009", "red", false);
        //    denominationAmt = 0;
        //    return false;
        //}
        // denominationAmt = fnGetValue("txtNetAmount");
        return false;
    }
}

function fnGetCurrencyRate() {
    var response;
    // IF product Currency is equal to local currency then send productID for validation 
    // otherwise allow trx currency validation is not required.
    if (dtBHSdsLoanPreClosureDetail.Rows.length > 0) {

        if (fnCheckNull(dtBHSdsLoanPreClosureDetail.Rows[0].CurrencyID).toUpperCase() != LocalCurrency.toUpperCase()) {
            response = frmLoansExpense.GetCurrencyDetails(dtBHSdsLoanPreClosureDetail.Rows[0].CurrencyID, fnGetValue('cboTransferType') == "C" ? "CSH" : "REV", LocalCurrency, dtBHSdsLoanPreClosureDetail.Rows[0].ProductID);
            var res = GetAJAXRespVal(response);
            if (response.value == null) {
                fnShowMsg("1305", 'Red', false);
                return false;
            }
            if (response.value.bResponse) {
                dtCurrecnyRates = _getTable("dt_CurrencyRates", res[1]);
                if (fnCheckNull(dtLoanPreClosureDetail.Rows[0].CurrencyID).toUpperCase() == LocalCurrency.toUpperCase()) {
                    fnSetValue("txtExchangeRate", 1);
                    fnDisableFields("txtExchangeRate");
                }
                else {
                    // IF account Currency is not local fill the currency details with Account Currency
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
        fnSetValue("txtExchangeRate", 1);
        fnDisableFields("txtExchangeRate");
        fnSetValue("txtLocalAmount", fnGetValue("txtNetAmount"));
        fnSetValue("txtForexGainLoss", 0);
    }
    return true;
}

function TopRowSelected1(sender, eventArgs) {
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

function RowSelected1(sender, eventArgs) {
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

function OnRowSelection(SelectedRow) {
    strComponentID = "";
    if (dtLoanPreClosureDetail != null && dtLoanPreClosureDetail.Rows.length > 0) {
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
        fnSetValue("txtComponent", fnCheckNull(SelectedRow.Component));
        fnSetValue("txtActualAmount", fnCheckNull(SelectedRow.ActualAmount));
        fnSetValue("txtSettlementAmount", fnCheckNull(SelectedRow.SettlementAmount));
        fnSetValue("hdnIsEditable", SelectedRow.IsEditable);
        strComponentID = SelectedRow.ComponentID;

        //fnSetValue(BRtxtClientID, SelectedRow.ClientID, SelectedRow.Name);
        rowInd = SelectedRow.Index;

        //if (gE('btnAlter').isDisabled == false) {
        //    fnSetFocus("btnAlter");
        //}
        //        for (var k = 0; k < dtLoanPreClosureDetail.Rows.length; k++) {
        //            index = 0;
        //            if (dtClientBank.Rows[k] || dtLoanPreClosureDetail.Rows[k]) {
        //                if (SelectedRow.ClientID == dtLoanPreClosureDetail.Rows[k].ClientID) {
        //                    index = k;
        //                    return false;
        //                }
        //            }
        //        }
    }
}

function BindGrid1(dtTransactionLocal) {
    updateGrid(dtTransactionLocal, "RadGrid1");
    OnRowSelection(MasterTable._dataSource[0]);
    if (row != 0)
        row = MasterTable.get_dataItems()[0];
    row.set_selected(true);
    SelectedRow = row._dataItem;
}

function OnSelection1() {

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

function BindGrid(dtLoanPreClosureDetail) {
    updateGrid(dtLoanPreClosureDetail, "RadGrid1");
    OnRowSelection(MasterTable._dataSource[0]);
    if (row != 0)
        row = MasterTable.get_dataItems()[0];
    row.set_selected(true);

    SelectedRow = row._dataItem;
}

function OnSelection() {

}

function GetSelectedIndex() {
    if (row == null) {
        if (MasterTable != undefined && MasterTable != null)
            row = MasterTable.get_dataItems()[0];
    }
    j = row != undefined && row != null ? row._itemIndexHierarchical : 0;
    return j;
}

function fnCopy() {
    for (var i = 0; i < dsMain.t_LoanPreClosureDetail.Rows.length; i++) {
        dsCopy.t_LoanPreClosureDetail.Rows[i] = new DS_LoanPreClosureDetailCancel.DR_LoanPreClosureDetail();
        dsCopy.t_LoanPreClosureDetail.Rows[i].SLNo = dsMain.t_LoanPreClosureDetail.Rows[i].SLNo;
        dsCopy.t_LoanPreClosureDetail.Rows[i].ActualAmount = dsMain.t_LoanPreClosureDetail.Rows[i].ActualAmount;
        dsCopy.t_LoanPreClosureDetail.Rows[i].SettlementAmount = dsMain.t_LoanPreClosureDetail.Rows[i].SettlementAmount;
    }
}

function fnbtnAdd_Click() {
    if (fnGetValue('cboTransferType') != null) {
        switch (fnGetValue('cboTransferType').toUpperCase()) {
            case "C":
                if (isCashier == false) {
                    //** Added 'cboAccountType' as disabled with respect to a bug - 4545000010 where, this field is to be disbled when role is not cashier and transaction type = cash **//
                    fnDisableFields('btnProceed'/*, 'cboAccountType'*/, 'cboTransactionType');
                    fnShowMsg("313019", "Red", false, fnGetValue('_OperatorID'));
                    fnSetErrorColor('cboTransferType');
                    fnSetFocus('cboTransferType');
                    return false;
                }
                //if (!fnGetCurrencyRate())
                //    return false;
                if (IsDenominationReqd)
                    fnEnableFields('btnDenomination');
                fnSetValue('txtTill', TillName);
                // fnSetValue("cboAccountType", "G");
                fnDisableFields(/*"cboAccountType",*/ 'cboTransactionType');
                //BRtxtContraAccountID.setValue("");
                //BRtxtContraAccountID.setDescription("");
                //BRtxtContraAccountID.setDisable();
                BRtxtContraBranchID.setValue(fnGetValue('_BranchID'));
                BRtxtContraBranchID.setDescription(fnGetValue('_BranchName'));
                BRtxtContraBranchID.setDisable();
                fnEnableFields('txtRef');
                BRtxtContraAccountID.setFocus();
                fnGetCurrencyRate();
                fnEnableFields('cboAccountType');
                break;
            case "T":
                fnDisableFields('btnAdd');
                fnDisableFields('btnDenomination', 'cboTransferType');
                // fnEnableFields('txtRef', 'cboTransactionType'/*, 'cboAccountType'*/);
                BRtxtContraAccountID.setValue("");
                BRtxtContraAccountID.setDescription("");
                BRtxtContraBranchID.setValue(fnGetValue('_BranchID'));
                BRtxtContraBranchID.setDescription(fnGetValue('_BranchName'));
                BRtxtContraAccountID.setEnable();
                BRtxtContraBranchID.setEnable();
                fnClearToNormal('cboTransactionType');
                fnEnableFields('cboTransactionType','txtNetAmount','txtRef','txtNarration','btnUpdate');
                //fnSetValue("cboAccountType", "G");
                fnSetFocus("cboTransactionType");
               // fnDisableFields(/*"cboAccountType",*/ 'cboTransactionType');

                break;

            case "I":
                //BRtxtContraBranchID.setValue(dtBHSdsLoanPreClosurePost.Rows[0].ContraBranchID);
                //BRtxtContraBranchID.setDescription(dtBHSdsLoanPreClosurePost.Rows[0].ContraBranchName);
                //BRtxtContraAccountID.setValue(dtBHSdsLoanPreClosurePost.Rows[0].ContraAccountID);
                //BRtxtContraAccountID.setDescription(dtBHSdsLoanPreClosurePost.Rows[0].ContraAccountName);
                //BRtxtContraAccountID.setEnable();
                //BRtxtContraBranchID.setEnable();
                //fnClearToNormal('cboTransferType','cboTransactionType');
                //fnSetValue("cboAccountType", "G");
                //fnDisableFields("cboAccountType", 'cboTransactionType');
                break;

        }
        return true;
    }
    else {
        fnSetMessage("Choose the Transaction Type to continue :");
        //fnSelectCombo('cboTransactionType');
        //fnEnableFields('cboTransferType', 'cboAccountType', 'cboTransactionType');
        //fnSetFocus('cboTransactionType');
        //fnDisableFields('cboTransactionType');
        //// fnSetValue("cboAccountType", "G");
        //fnClearTextBox("txtTill");
        //fnSetValue(BRtxtContraBranchID, fnGetValue("_BranchID"), fnGetValue("_BranchName"));
        BRtxtContraBranchID.setDisable();
        BRtxtContraAccountID.setValue("");
        BRtxtContraAccountID.setDescription("");
        BRtxtContraAccountID.setDisable();
        return true;
    }
    //frmLoansExpense.GetLoanPreClosureComp(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), parseInt(fnGetValue("txtLoanSeries"), 10), "", fnbtnAdd_CallBack);
    // return false;
}

function fnbtnAdd_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnEnableFields('btnAdd');
        fnDisableFields('btnSave');
        fnSetFocus('btnAdd');
        return false;
    }
    if (response.value.bResponse) {
        eval(res);
        fnShowMsg(null, null, false);
        dtLoanPreClosureDetail = _getTable("dt_LoanPreClosureDetail", res[0]);
        if (dtLoanPreClosureDetail != null)
            dsMain.t_LoanPreClosureDetail.Rows = dtLoanPreClosureDetail.Rows;
        if (dtLoanPreClosureDetail != null) {
            fnBindGrid(dtLoanPreClosureDetail);
            fnDisableFields('btnView');
            fnEnableFields('btnAlter', 'btnCancel');

        }
        else {
            fnDisableFields('btnSave');
            fnShowMsg('1011', 'RED', false);
            fnSetFocus('btnCancel');
        }
    }
    else {
        fnEnableFields('cboTransactionType');
        fnDisableFields('btnSave');
        fnSetFocus('btnAdd');
    }
}

function DataBound(sender, eventArgs) {
    try {
        //cboReportCurrencyChange();

        var MasterTable = sender.get_masterTableView();

        var length = MasterTable.get_dataItems().length;
        for (var i = 0; i < length; i++) {
            //debit          

            var cell = MasterTable.get_dataItems()[i].get_cell("Amount");
            if (cell != undefined && cell != null) {
                //cell.style.color = "red";  

                var val = fnGetCurRegVal(cell.textContent);
                if (val.indexOf("-") > -1) {
                    cell.style.color = "red";
                    cell.align = "right";
                    cell.textContent = (val == '.00' ? '' : '(' + val + ')');

                }
                else if (val.indexOf("(") > -1) {
                    cell.style.color = "red";
                    cell.align = "right";
                    cell.textContent = (val == '.00' ? '' : val);

                }
                else {
                    cell.align = "right";
                    cell.textContent = (val == '.00' ? '' : val);
                }
                //cell.width = "100px";
            }
        }
    } catch (ex) {
        return false;
    }


}
