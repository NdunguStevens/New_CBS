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
var ButtonMark = null;
var strRemarks = null;
var j;
var dsMain;
var dsCopy;
var dtLoanPreClosureDetail = null;
var denominationAmt = 0; // To Check denomination given for the trx amt
//var dsDenomination = null; // To hold Denomination details
var Remarks;
var isPrintReqd = false;
var pendingSupervision = true;
var SerialID;
var dsdsDenominationPrint = null;
var BRDialogCode = null;
var DontPrintBeforeSup = null;
var gisPrintForamtDefined = null;
var gisPrintReqd = null;
var CashAmount = 0;

function fnPageLoad() {
     var UrlQueryString = this.location.search;
     frmLoanPreClosePosting.Data_Load(UrlQueryString, DataLoad_CallBack);
}

function DataLoad_CallBack(response) {
     var res = GetAJAXRespVal(response);
     if (res == false)
          return false;
     eval(response.value.ResponseValue);
     dsLoanPreClosurePost = DS_LoanPreClosureDetail.getDS_LoanPreClosureDetail();
     dsTransaction = DS_Transactions.getDS_Transactions();
     dsTransactionProceed = DS_TransactionsProceed.getDS_TransactionsProceed();
     dtTransactionLocal = DS_Transactions.getDS_Transactions().t_Transactions;
     dsMain = DS_LoanPreClosureDetail.getDS_LoanPreClosureDetail();
     dsCopy = DS_LoanPreClosureDetailCancel.getDS_LoanPreClosureDetailCancel();
     fnBindPreClosureGrid(dtTransactionLocal);
     fnEnableFields("btnView");
     fnDisableFields("txtLoanSeries"); //,"chkCloseAccount"
     SerialID = fnGetNumeric(fnGetValue("hdnSerialID")); // Store serial ID Required for Printing
     isPrintReqd = gisPrintReqd;
     BRtxtBranchID.setValue(fnGetValue("_BranchID"));
     BRtxtBranchID.setDescription(fnGetValue("_BranchName"));
     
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
          fnBtnDisable("VIEW");
          frmLoanPreClosePosting.btnViewClick(BRtxtBranchID.getValue(), BRtxtClientID.getValue(), BRtxtAccountID.getValue(), "4545", fnbtnView_CallBack);
          return false;
     }
     return false;
}

function fnbtnView_CallBack(response) {
     var dsLoanPreClosureDetail = GetAJAXRespVal(response);
     fnClearToNormal("txtValueDate");
     fnDisableFields("txtValueDate");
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
               fnDisableFields('btnView');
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
          fnDisableFields("btnView");
          fnEnableFields('btnAdd', 'btnCancel');
          fnSetFocus('btnAdd');
          fnBindData();
          if (dtLoanPreClosureDetail != null) {
               if (dtBHSdsLoanPreClosureDetail.Rows[0].PreClosureStatusID == "PS")
                    fnEnableFields('btnSupervise');
               fnCalculateAmount();
               fnBindGrid(dtLoanPreClosureDetail);
               fnDisableFields('btnView');
               fnEnableFields('btnEdit', 'btnDelete', 'btnCancel');
               //fnSetFocus('btnEdit');
          }
          else {
               fnDisableFields('btnView');
               fnEnableFields('btnAdd', 'btnCancel');
               fnSetFocus('btnAdd');
               fnSetUIDate("txtValueDate", WorkingDate);
               fnEnableFields('txtValueDate');
               //fnDisableFields("txtValueDate");
               fnShowMsg('454006', 'red', false);
          }
     }
     else
         fnBtnEnable("VIEW");
     fnEnableFields('btnCancel');
     fnSetFocus('btnCancel');
     fnSetUIDate("txtValueDate", WorkingDate);
     if (response.value.ErrorCode == "430002" || response.value.ErrorCode == "454013" || response.value.ErrorCode == "454014") {
          BRtxtAccountID.setFocus();
          fnSetErrorColor(BRtxtAccountID);
     }
     fnEnableFields('cboTransactionType');
     response = null;
}

function fnbtnSaveClick(choice, dchoice) {
    fnBtnDisable("SAVE");

    
    BRDialogCode = 1;

    if (BRDialogCode == 1) {
        if (fnIsUndefined(choice) == true) {
            BRDialog(1, "4545007", null, fnbtnSaveClick);
            BRDialogCode = 1;
            return;
        } else {
            choice = fnCheckNull(choice);
            if (choice != true) {
                BRDialogCode = 1;
                fnBtnEnable("SAVE");
                return false;
            }
        }
    }
    
   
    if (fnGetValue("hdnIsSupervised") == "1") {
        fnSupervisionRemarks();
        
        //if (BRDialogCode == 4) {
        //    if (fnIsUndefined(choice) == true) {
        //        BRDialog(4, null, null, fnbtnSaveClick);
        //        BRDialogCode = 4;
        //    }

        //    if (choice == null)
        //        return false;
        //    else {
        //        strRemarks = choice;
        //        fnSetValue("hdnRemarks", strRemarks);
        //    }
        //}
        //if (strRemarks == null) return false;

        //BRDialogCode = 1;
        //BRDialog(4, null, null, function (_strRemarks) {
        //    strRemarks = _strRemarks;
        //    if (strRemarks == null) return false;

        //});

    }
   
     else {
          fncallback();
     }
    
}

function fnSupervisionRemarks(choice) {
    BRDialogCode = 4;
    if (fnGetValue("hdnIsSupervised") == "1") {
        if (BRDialogCode == 4) {
            if (fnIsUndefined(choice) == true) {
                BRDialog(4, null, null, fnSupervisionRemarks);
                BRDialogCode = 4;
            }

            if (choice == null)
                return false;
            else {
                strRemarks = choice;
                fnSetValue("hdnRemarks", strRemarks);
                fncallback();
            }
        }
        if (strRemarks == null) return false;

        BRDialogCode = 1;
        //BRDialog(4, null, null, function (_strRemarks) {
        //    strRemarks = _strRemarks;
        //    if (strRemarks == null) return false;

        //});

    }
}
    

function fncallback(dchoice) {
     
    
     if (fnGetValue('cboTransactionType') == "C") {
         if (parseFloat(fnGetValue("txtBHSNetAmount")) != 0) {
             if (dchoice == undefined || dchoice == null || dchoice == "" || dchoice == 'undefined') {

                // if (denominationAmt != fnGetValue("txtNetAmount")) {
                     if (dsDenomination == null || dsDenomination == "") {
                         fnEnableFields("btnSave");
                         fnbtnDenominationClick();
                         
                         return false;
                  //   }
                     fnDisableFields('btnDenomination');
                 }
             }
         }
         if (dchoice != undefined || dchoice != null || dchoice != "") {
             fnDisableFields("btnSave");
             dsDenomination = dchoice;
             //denominationAmt = fnGetValue("txtNetAmount");
             denominationAmt = CashAmount;   //pass only the cash amount in case you have cash and Transfer
         }
     }

     //BRDialog(1, '4545007', null, function (confirm) {
     //       if (confirm == "false") {
    //        return false;


             if (isPrintReqd) {
                 if (fnGetValue("hdnVoucherFormatType") == "") {
                     fnShowMsg('300020', 'Red', false);
                     fnEnableFields("btnSave");
                     return false;
                 }

             }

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
     //BRDialog(1, '4545007', null, function (confirm) {
    //     if (confirm) {

    

        
     frmLoanPreClosePosting.btnSaveClick(PassToAjax(dsLoanPreClosurePost), PassToAjax(dsTransaction), "ADD", fnGetValue("hdnRemarks"), fnGetValue("hdnIsSupervised"), dsDenomination, BRtxtAccountID.getValue(),fnGetValue("txtLoanSeries"), fnbtnSave_CallBack);
               fnShowMsg(null, null, false);
          }
          //else 
          //     fnBtnEnable('SAVE');
          //     return false;
          
     
//}

function fnbtnSave_CallBack(response,choice) {
     var res = GetAJAXRespVal(response);
     if (response.value == null) {
          fnShowMsg("1305", 'Red', false);
          fnBtnEnable("SAVE");
          return false;
     }
     
     if (response.value.bResponse) {
          switch (EventID.toUpperCase()) {
              case "ADD":
                  isPrintReqd = 1;

         
                  SerialID = response.value.ResponseValue; // Serial ID required for Printing 
                  if (res[2] != null)
                  dsdsDenominationPrint = _getTable("dt_CurrencyTransactions", res[2]);
                  // To get Unsupervisied Msg

                  pendingSupervision = false;

                  
                  if (fnGetValue("hdnIsSupervised") == "1")                      
                      fnShowMsg('1020', 'blue', false, res);
                  else
                      fnShowMsg('300917', 'blue', false, res);
                  
                  dtTransactionLocal.Rows.length = 0;
                  fnBindPreClosureGrid(dtTransactionLocal);

                  dsTransaction.t_Transactions.Rows.length = 0;
                  //fnBindGrid(dsTransaction.t_Transactions);
                  fnBindGrid(dsTransaction.t_Transactions);
                  fnBindGrid2(dsTransaction.t_Transactions);
                  fnBindPreClosureGrid(dtTransactionLocal);
                  if (fnGetValue('cboTransactionType') == "C") {
                      if (DontPrintBeforeSup == true && pendingSupervision == true) {
                          //if (PrintReq == 1)
                          btnXMLClick();
                      }
                      else {

                          if (isPrintReqd) {
                              PrintReq = 1;
                              btnXMLClick();
                              return false;
                          }
                          else {
                              if (!fnConfirmPrinting(doprint)) {
                                  PrintReq = 0;
                              }

                          }

                      }
                  }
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
     //fnSetTabFocus();
     fnClearToNormal('cboAccountType', 'cboTransactionType', 'txtNetAmount', 'txtExchangeRate', BRtxtContraBranchID, BRtxtContraAccountID, 'txtExchangeRate');
     fnSelectCombo("cboTransactionType", "cboAccountType");
     fnDisableFields('btnNew', 'btnAlter', 'btnRemove', 'btnUpdate', 'btnClear', 'btnDenomination', 'btnProceed', 'btnAdd', 'btnSave', 'btnCancel', "cboTransactionType", "cboAccountType"); //,"txtValueDate"
     fnSetValue(BRtxtContraAccountID, "", "");
     fnSetValue(BRtxtContraBranchID, "", "");
     BRtxtContraBranchID.setDisable();
     BRtxtContraAccountID.setDisable();
     fnSetValue(BRtxtBranchID, "", "");
     fnSetValue(BRtxtClientID, "", "");
     fnSetValue(BRtxtAccountID, "", "");
     fnClearTextBox('txtValueDate', "txtRef", 'txtNarration', 'txtTill', "txtBHSNetAmount", 'txtLocalAmount', 'txtNetAmount', "txtLoanSeries", "txtLoanAmount", "txtLoanBalance", "txtProductID", "txtCurrencyID", "txtForexGainLoss", "txtCreatedBy", "txtCreatedOn", "txtModifiedBy", "txtModifiedOn", "txtSupervisedBy", "txtSupervisedOn", "txtExchangeRate", "txtUnpostedAmount");
     fnSetFieldsToEmptyValue("txtPreclosureStatus");
     //gE("DivGrid").innerHTML=""; 
     //gE("DivGridPreClosure").innerHTML=""; 
     gE("lblDisplay").innerHTML = "";
     fnEnableFields('btnView');
     BRtxtBranchID.setDisable();
     BRtxtClientID.setEnable();
     BRtxtAccountID.setEnable();
     fnSetValue(BRtxtBranchID, fnGetValue('_BranchID'), fnGetValue('_BranchName'));
     BRtxtAccountID.setFocus();
     dtTransactionLocal.Rows.length = 0;
}
function fnbtnProceedClick(choice) {
   
    
         dsTransactionProceed.t_Transactions.Rows = dtTransactionLocal.Rows;
         fnBtnDisable("PROCEED");
         frmLoanPreClosePosting.btnProceedClick(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue('txtLoanSeries'), fnSetGridDate(WorkingDate), PassToAjax(dsTransactionProceed), dsDenomination, fnGetValue("txtBHSNetAmount"), fnbtnProceed_CallBack);
     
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
          CashAmount = 0;
          for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
              
                  //debit
                  //Amount += parseFloat(dtTransactionLocal.Rows[i].Amount);
                  //LocalAmount += parseFloat(dtTransactionLocal.Rows[i].LocalAmount);

                  Amount = parseFloat(dtTransactionLocal.Rows[i].Amount);
                  LocalAmount = parseFloat(dtTransactionLocal.Rows[i].LocalAmount);

                  if (dtTransactionLocal.Rows[i].TrxTypeID == "C") 
                  {
                          CashAmount += parseFloat(dtTransactionLocal.Rows[i].Amount);
                  }

                  if (dtTransactionLocal.Rows[i].TrxTypeID != "C") {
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

                  }

              //if ((dtTransactionLocal.Rows.length - 1) == i) {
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
                  if (dtTransactionLocal.Rows[i].TrxTypeID == "C") {
                      row.TrxTypeID = 'CC';
                      row.ContraGLID = dtTransactionLocal.Rows[i].ContraAccountID;
                  }
                  else
                  {
                      row.TrxTypeID = 'TC';
                   }
                    dsTransaction.t_Transactions.Rows[dsTransaction.t_Transactions.Rows.length] = row;

               //}
          }

          fnBindGrid2(dsTransaction.t_Transactions);
          fnDisableFields("txtRef", 'btnProceed', 'cboTransactionType', 'cboAccountType', 'txtLocalAmount', 'txtExchangeRate', 'txtNetAmount', 'txtNarration', 'btnNew', 'btnAlter', 'btnRemove', 'btnClear', 'btnUpdate');
          BRtxtContraBranchID.setDisable();
          BRtxtContraAccountID.setDisable();
          fnEnableFields('btnSave', 'btnCancel');
          igtab_getTabById("tabPreClosePosting").setSelectedIndex(2);
          fnSetFocus('btnSave');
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
     // PreClosureGrid.RegisterControlIndex([["cboTransactionType",'TrxTypeID'],["cboAccountType",'AccountTypeID'],["txtTill",'Till'],[BRtxtContraBranchID,'ContraBranchID','ContraBranchName'],[BRtxtContraAccountID,'ContraAccountID','Name'],["txtRef",'ReferenceNo'],["txtNetAmount",'Amount'],["txtLocalAmount",'LocalAmount'],["txtExchangeRate",'ExchangeRate'],["txtForexGainLoss",'Profit'],["txtNarration",'TrxDescription']]);
     // PreClosureGrid.EnableSelection(true);
     //gE("DivGridPreClosure").innerHTML=PreClosureGrid; 
     //PreClosureGrid.SetSelection(0);     
     //gE("DivGridPreClosure").style.width = screen.width - ( screen.width * 17 ) / 100 ;    
}
function IsValid() {
     fnClearToNormal("cboTransactionType", "cboAccountType", BRtxtContraBranchID, BRtxtContraAccountID, "txtNetAmount", "txtExchangeRate");
     var Firstset = [new br_ctl_val("cboTransactionType", "1645", "T")];
     if (fnDoValidate(Firstset) == false)
          return false;
     if (fnGetValue("cboTransactionType") == "C") {
          if (isCashier == false) {
               //** Added 'cboAccountType' as disabled with respect to a bug - 4545000010 where, this field is to be disbled when role is not cashier and transaction type = cash **//
               fnDisableFields('btnProceed', 'cboAccountType');
               fnShowMsg("313019", "Red", false, fnGetValue('_OperatorID'));
               fnSetErrorColor("cboTransactionType");
               fnSetFocus("cboTransactionType");
               return false;
          }
     }
     var Common = [new br_ctl_val("cboAccountType", "1655", "T"),
                   new br_ctl_val([BRtxtContraBranchID], "1503", "T")];

     if (fnGetValue('cboTransactionType') == "T" || fnGetValue('cboTransactionType') == "I") {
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
     BRtxtClientID.setValue(dtBHSdsLoanPreClosureDetail.Rows[0].ClientID);
     BRtxtClientID.setDescription(dtBHSdsLoanPreClosureDetail.Rows[0].ClientName);
     BRtxtAccountID.setDescription(dtBHSdsLoanPreClosureDetail.Rows[0].AccountName);
     fnSetValue("txtLoanSeries", dtBHSdsLoanPreClosureDetail.Rows[0].LoanSeries);
     fnSetValue("txtValueDate", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].ValueDate));
     fnSetValue("chkCloseAccount", dtBHSdsLoanPreClosureDetail.Rows[0].IsCloseAc);
     fnSetValue("txtLoanAmount", dtBHSdsLoanPreClosureDetail.Rows[0].LoanAmount);
     fnSetValue("txtLoanBalance", dtBHSdsLoanPreClosureDetail.Rows[0].LoanBalance);
     fnSetValue("txtProductID", dtBHSdsLoanPreClosureDetail.Rows[0].ProductID);
     fnSetValue("txtCurrencyID", dtBHSdsLoanPreClosureDetail.Rows[0].CurrencyID);
     fnSetValue("txtMaturityDate", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].MaturityDate));
     fnSetValue("txtPreclosureStatus", dtBHSdsLoanPreClosureDetail.Rows[0].PreClosureStatus);
     fnSetValue("txtCreatedBy", dtBHSdsLoanPreClosureDetail.Rows[0].CreatedBy);
     fnSetValue("txtCreatedOn", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].CreatedOn));
     fnSetValue("txtModifiedBy", dtBHSdsLoanPreClosureDetail.Rows[0].ModifiedBy);
     fnSetValue("txtModifiedOn", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].ModifiedOn));
     fnSetValue("txtSupervisedBy", dtBHSdsLoanPreClosureDetail.Rows[0].SupervisedBy);
     fnSetValue("txtSupervisedOn", fnSetGridDate(dtBHSdsLoanPreClosureDetail.Rows[0].SupervisedOn));

}

function txtBranchID_KeyDown(oEdit, oNewText, oEvent) {
     if (BRtxtBranchID.IDControl_ID.Element.disabled == false) {
          BRtxtBranchID.setControlStatusToFalse(oNewText);
          if (oNewText == 13) {
               BRtxtBranchID.BranchID = fnTrim(BRtxtBranchID.getValue());
               BRtxtBranchID.ControlType = "BranchID";
               gE('lblMessage').innerHTML = "";
               var ret = BRtxtBranchID.GetDescription();
               if (gE('lblMessage').innerHTML != "") {
                    fnSetErrorColor(BRtxtBranchID);
                    BRtxtBranchID.setFocus();
                    fnClearImage();
                    return false;
               }
               if (BRtxtBranchID.getDescription() == "") {
                    fnSetErrorColor(BRtxtBranchID);
                    fnShowMsg('1501', 'red', false);
                    BRtxtBranchID.setFocus();
                    return false;
               }
               BRtxtClientID.setFocus();
               return false;
          }
          if (oNewText == 113) {
               fnSetMessage("");
               BRtxtBranchID.BrModule = "BranchID";
               BRtxtBranchID.F2KeyHelp();
               return false;
          }
     }
}

function txtBranchID_GetDescription(oEdit, oNewText, oEvent) {
     if (fnTrim(BRtxtBranchID.getValue()) == "") {
          BRtxtBranchID.setDescription("");
          return false;
     }
     if (!BRtxtBranchID.checkValidControl()) {
          BRtxtBranchID.BranchID = fnTrim(BRtxtBranchID.getValue());
          BRtxtBranchID.ControlType = "BranchID";
          gE('lblMessage').innerHTML = "";
          var ret = BRtxtBranchID.GetDescription();
          if (gE('lblMessage').innerHTML != "") {
               fnSetErrorColor(BRtxtBranchID);
               BRtxtBranchID.setFocus();
               fnClearImage();
               return false;
          }
          if (ret) {
               fnClearToNormal(BRtxtBranchID);
               fnShowMsg(null, null, false);
          }
          else {
               fnSetErrorColor(BRtxtBranchID);
               fnShowMsg('1501', 'red', false);
               BRtxtBranchID.setFocus();
               return false;
          }
     }
}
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
                    advFilter[1] = "CurrencyID=\'" + fnTrim(fnGetValue('txtCurrencyID')) + "\'";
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
          var response = frmLoanPreClosePosting.GetAccountDetails(BRtxtContraBranchID.getValue(), BRtxtContraAccountID.getValue(), fnGetValue("cboAccountType"), LocalCurrency);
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
                    fnEnableFields('cboAccountType', 'cboTransactionType');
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

function fncboTransactionTypeClick() {
     fnClearToNormal(BRtxtContraBranchID, BRtxtContraAccountID, 'cboTransactionType');
     if (fnGetValue('cboTransactionType') != null) {

          fnSetValue('txtTill', "");
          fnShowMsg(null, null, false);
          if (EventID == "ADD") {
               switch (fnGetValue('cboTransactionType').toUpperCase()) {
                    case "C":
                         if (isCashier == false) {
                              //** Added 'cboAccountType' as disabled with respect to a bug - 4545000010 where, this field is to be disbled when role is not cashier and transaction type = cash **//
                              fnDisableFields('btnProceed', 'cboAccountType');
                              fnShowMsg("313019", "Red", false, fnGetValue('_OperatorID'));
                              fnSetErrorColor('cboTransactionType');
                              fnSetFocus('cboTransactionType');
                              return false;
                         }
                         //if (!fnGetCurrencyRate())
                         //    return false;
                         if (IsDenominationReqd)
                              fnEnableFields('btnDenomination');
                         fnSetValue('txtTill', TillName);
                         fnSetValue("cboAccountType", "G");
                         BRtxtContraAccountID.setValue("");
                         BRtxtContraAccountID.setDescription("");
                         fnDisableFields("cboAccountType");
                         BRtxtContraAccountID.setDisable();
                         BRtxtContraBranchID.setValue(fnGetValue('_BranchID'));
                         BRtxtContraBranchID.setDescription(fnGetValue('_BranchName'));
                         BRtxtContraBranchID.setDisable();
                         fnEnableFields('txtRef');
                         fnSetFocus('txtRef');
                         fnGetCurrencyRate();
                         break;
                    case "T": fnDisableFields('btnDenomination');
                         fnEnableFields("cboAccountType", 'txtRef');
                         BRtxtContraAccountID.setValue("");
                         BRtxtContraAccountID.setDescription("");
                         BRtxtContraBranchID.setValue(fnGetValue('_BranchID'));
                         BRtxtContraBranchID.setDescription(fnGetValue('_BranchName'));
                         BRtxtContraAccountID.setEnable();
                         BRtxtContraBranchID.setDisable();
                         fnClearToNormal('cboTransactionType');
                         //fnSetFocus("cboAccountType");                            
                         break;

                    case "I":
                         //BRtxtContraBranchID.setValue(dtBHSdsLoanPreClosurePost.Rows[0].ContraBranchID);
                         //BRtxtContraBranchID.setDescription(dtBHSdsLoanPreClosurePost.Rows[0].ContraBranchName);
                         //BRtxtContraAccountID.setValue(dtBHSdsLoanPreClosurePost.Rows[0].ContraAccountID);
                        //BRtxtContraAccountID.setDescription(dtBHSdsLoanPreClosurePost.Rows[0].ContraAccountName);
                        BRtxtContraBranchID.setValue("");
                        BRtxtContraBranchID.setDescription("");
                        BRtxtContraAccountID.setValue("");
                        BRtxtContraAccountID.setDescription("");
                         BRtxtContraAccountID.setEnable();
                         BRtxtContraBranchID.setEnable();
                         fnClearToNormal('cboTransactionType');
                         fnSetValue("cboAccountType", "C");
                         fnDisableFields("cboAccountType");
                         break;

               }
               return true;
          }
     }
     else {
          fnEnableFields('cboTransactionType');
          fnSetFocus('cboTransactionType');
          fnSelectCombo('cboAccountType');
          fnDisableFields('cboAccountType');
          fnClearTextBox("txtTill");
          fnSetValue(BRtxtContraBranchID, fnGetValue("_BranchID"), fnGetValue("_BranchName"));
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
     if (fnCheckNull(fnGetValue('txtCurrencyID')).toUpperCase() != LocalCurrency.toUpperCase()) {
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
     var response = frmLoanPreClosePosting.CalcLocalAmt(fnGetValue("txtNetAmount"), fnGetNumeric(fnGetValue("txtExchangeRate")));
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
     var response = frmLoanPreClosePosting.CalcProfitLoss(fnGetValue("txtNetAmount"), fnGetNumeric(fnGetValue("txtExchangeRate")), MeanRate);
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
     var response = frmLoanPreClosePosting.ValidateExRate(LocalCurrency, fnGetNumeric(fnGetValue("txtExchangeRate")), fnGetValue('cboTransactionType') == "C" ? "CSH" : "REV", dtLoanPreClosureDetail.Rows[0].CurrencyID);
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
     frmLoanPreClosePosting.UserRights(EventID, BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), fnGetValue("txtLoanSeries"), fnRights_CallBack);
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

                    fncboTransactionTypeClick();
                   


                    if (isNaN(parseFloat(fnGetValue("txtBHSNetAmount")))) {
                         fnSetValue("txtBHSNetAmount", 0);
                    }
                    if (parseFloat(fnGetValue("txtBHSNetAmount")) == 0)
                         fnEnableFields("btnProceed")
                    else
                         fnbtnNewClick();
                    EventID = "ADD";
                    isPrintReqd = 1;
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
     fnSelectCombo('cboTransactionType', 'cboAccountType');
     fnSetValue(BRtxtContraBranchID, "", "");
     fnSetValue(BRtxtContraAccountID, "", "");
     fnClearTextBox('txtTill', 'txtRef', 'txtNarration', 'txtNetAmount', 'txtLocalAmount', 'txtForexGainLoss', 'txtExchangeRate');
     fnSetFocus('cboTransactionType');
}
function fnbtnNewClick() {
     fnClearGridData();
     fncboTransactionTypeClick();
     fnEnableFields('cboTransactionType', 'btnUpdate', 'btnClear', 'txtNarration', 'txtRef', 'txtNetAmount');
     fnDisableFields('btnNew', 'btnAlter', 'btnRemove', 'btnProceed');
     localMode = "NEW";
     //fnSetTabFocus();    
     fnSetFocus('cboTransactionType');
     igtab_getTabById("tabPreClosePosting").setSelectedIndex(1);
     return false;
}
function fnSetTabFocus() {
     var ultraTab = igtab_getTabById("tabPreClosePosting");
     ultraTab.setSelectedIndex(0);
}
function fnbtnAlterClick() {
     fnShowMsg("");
     fnEnableFields("btnClear", "btnUpdate", "txtNarration", "cboTransactionType", 'txtNarration', 'txtRef', 'txtNetAmount');
     fnDisableFields('btnNew', 'btnRemove', 'btnAlter', 'btnSave');
     localMode = "ALTER";
     ///PreClosureGrid.EnableSelection(false);
     fnSetFocus("cboTransactionType");
     if (fnGetValue('cboTransactionType').toUpperCase() == "C") {
          fnDisableFields("cboAccountType");
          BRtxtContraAccountID.setDisable();
          BRtxtContraBranchID.setDisable();
     }
     if (fnGetValue('cboTransactionType').toUpperCase() == "T") {
          BRtxtContraAccountID.setEnable();
          BRtxtContraBranchID.setDisable();
     }
     if (fnGetValue('cboTransactionType').toUpperCase() == "I") {
          BRtxtContraAccountID.setEnable();
          BRtxtContraBranchID.setEnable();
     }
     return false;
}
function fnbtnRemoveClick() {
     BRDialog(1, "1100", null, function (confirm) {

          if (confirm == true) {

               //dtTransactionLocal.Rows.splice(PreClosureGrid.SelectedIndex, 1);
               dtTransactionLocal.Rows.splice(GetSelectedIndex(), 1);
               fnBindPreClosureGrid(dtTransactionLocal);
               fnCalcUnPosted();
               // PreClosureGrid.EnableSelection(true);
               if (dtTransactionLocal.Rows.length == 0) {
                    fnClearGridData();
                    fnDisableFields('btnAlter', 'btnUpdate', 'btnClear', 'btnSave', 'btnRemove');
                    fnEnableFields('btnNew', 'btnCancel');
                    fnDisableFields('btnAdd');
                    fnSetFocus('btnNew');
               }
               else
                    fnSetFocus('btnAlter');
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
                    fnSelectCombo('cboTransactionType', 'cboAccountType');
                    fnSetFocus('btnNew');
                    fnDisableFields('btnAlter', 'btnUpdate', 'btnRemove', 'btnClear', 'cboTransactionType', 'cboAccountType');
                    fnShowMsg(null, null, false);
                    fnClearToNormal('cboAccountType', 'cboTransactionType', 'txtNetAmount', 'txtExchangeRate', BRtxtContraBranchID, BRtxtContraAccountID, 'txtExchangeRate');
                    return false;
               }
               fnShowMsg(null, null, false);
               fnClearTextBox('txtTill', 'txtRef', 'txtNetAmount', 'txtExchangeRate', 'txtLocalAmount', 'txtForexGainLoss', 'txtNarration');
               fnDisableFields('btnClear', 'btnUpdate', 'btnSave', "cboTransactionType", "cboAccountType");
               BRtxtContraAccountID.setDisable();
               fnEnableFields('btnAlter', 'btnRemove', 'btnNew');
               fnSetFocus('btnAlter');
               //PreClosureGrid.SetSelection(0);
               //PreClosureGrid.EnableSelection(true);
               fnClearToNormal('cboAccountType', 'cboTransactionType', 'txtNetAmount', 'txtExchangeRate', BRtxtContraBranchID, BRtxtContraAccountID, 'txtExchangeRate');
          }
     });
     return false;
}
function fnbtnUpdateClick() {
     fnShowMsg("");
     fnClearToNormal('cboAccountType', 'cboTransactionType', 'txtNetAmount', 'txtExchangeRate', 'txtLocalAmount', 'txtForexGainLoss');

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
     fnGetValue('txtNarration')
     // Check whether Entered Amount is greater than Unposted Amount
     if (dtTransactionLocal.Rows.length > 0) {
          var UnpostedAmountLocal = 0;
          var UnpostedAmtLocal = 0;

          // Check whether account ID already present 
          for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
               if (localMode == "NEW" && dtTransactionLocal.Rows[i].ContraAccountID == BRtxtContraAccountID.getValue()) {
                    fnShowMsg("302001", "red", false);
                    fnSetErrorColor(BRtxtContraAccountID);
                    BRtxtContraAccountID.setFocus();
                    return false;
               }
               else if (localMode == "ALTER" &&
                   dtTransactionLocal.Rows[i].ContraAccountID == BRtxtContraAccountID.getValue() &&
                   i != GetSelectedIndex()) { // PreClosureGrid.SelectedIndex
                    fnShowMsg("302001", "red", false);
                    fnSetErrorColor(BRtxtContraAccountID);
                    BRtxtContraAccountID.setFocus();
                    return false;
               }
          }

          if (dtTransactionLocal.Rows.length >= 1 && localMode == "NEW") {
               for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
                    UnpostedAmtLocal = parseFloat(UnpostedAmtLocal) + parseFloat(dtTransactionLocal.Rows[i].Amount);
               }
               UnpostedAmtLocal = parseFloat(UnpostedAmtLocal) + parseFloat(fnGetValue('txtNetAmount'));

               UnpostedAmountLocal = parseFloat(fnGetValue('txtBHSNetAmount')) - parseFloat(UnpostedAmtLocal).toFixed(2);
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

               UnpostedAmountLocal = parseFloat(fnGetValue('txtBHSNetAmount')) - parseFloat(UnpostedAmtLocal).toFixed(2);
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
     if (localMode != "ALTER") {
          if (parseFloat(fnGetValue('txtNetAmount')) > parseFloat(fnGetValue('txtUnpostedAmount'))) {
               fnShowMsg("661003", "red", false);
               fnSetErrorColor('txtNetAmount');
               fnSetFocus('txtNetAmount');
               return false;
          }
     }
     if (IsValid() == false)
          return false;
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
     }
     fnBindPreClosureGrid(dtTransactionLocal);
     fnCalcUnPosted();
     fnDisableFields('btnUpdate', 'btnSave', 'btnClear', 'cboAccountType', 'cboTransactionType', 'txtRef', 'txtNetAmount', 'txtExchangeRate', 'txtLocalAmount', 'txtForexGainLoss', 'txtNarration');
     BRtxtContraBranchID.setDisable();
     BRtxtContraAccountID.setDisable();
     fnEnableFields('btnNew', 'btnAlter', 'btnRemove');
     // PreClosureGrid.EnableSelection(true);    
     fnSetFocus('btnAlter');
    
     localMode = "NONE";
     return false;
}
function fnCalcUnPosted() {
     var UnpostedAmt = 0;
     var CashTrxAmt = 0;
     for (var i = 0; i < dtTransactionLocal.Rows.length; i++) {
          UnpostedAmt = parseFloat(UnpostedAmt) + parseFloat(dtTransactionLocal.Rows[i].Amount);
          if (dtTransactionLocal.Rows[i].TrxTypeID == "C")
               CashTrxAmt = parseFloat(CashTrxAmt) + parseFloat(dtTransactionLocal.Rows[i].Amount);
     }
     fnSetValue('txtUnpostedAmount', parseFloat(fnGetValue('txtBHSNetAmount')) - parseFloat(UnpostedAmt).toFixed(2));
     if (parseFloat(fnGetValue('txtUnpostedAmount')) == 0) {
          fnEnableFields('btnProceed');
          if (IsDenominationReqd && CashTrxAmt != 0)
               fnEnableFields('btnDenomination');
     }
     else {
          fnDisableFields('btnProceed', 'btnDenomination');
     }

}
function AddNewRow(dtTransactionLocal, operation) {
     fnAssignData(dtTransactionLocal, operation);
}
function fnAssignData(dt, operation) {
     var row = dt.Rows[dt.Rows.length];
     row = new DS_TransactionsProceed.DR_Transactions();
     row.TrxTypeID = fnGetValue('cboTransactionType');
     row.TrxType = fnGetComboText('cboTransactionType');
     row.AccountTypeID = fnGetValue('cboAccountType');
     row.AccountType = fnGetComboText('cboAccountType');
     row.ContraBranchID = BRtxtContraBranchID.getValue();
     row.ContraBranchName = BRtxtContraBranchID.getDescription();
     row.ContraAccountID = fnGetValue("cboTransactionType") == "C" ? gCashierAccount : BRtxtContraAccountID.getValue();
     row.Name = BRtxtContraAccountID.getDescription();
     row.ReferenceNo = fnGetValue("txtRef");
     row.TrxCurrencyID = dtBHSdsLoanPreClosureDetail.Rows[0].CurrencyID;
     row.Amount = fnGetValue('txtNetAmount');
     row.LocalAmount = fnGetValue('txtLocalAmount');
     row.ExchangeRate = fnGetValue('txtExchangeRate');
     row.MeanRate = MeanRate;
     row.Profit = fnGetValue('txtForexGainLoss');
     row.TrxDescription = fnGetValue('txtNarration');
     dt.Rows[dt.Rows.length] = row;
}
function fnUpdateRow(dt, index) {
     var row = dt.Rows[index];
     row = new DS_TransactionsProceed.DR_Transactions();
     row.TrxTypeID = fnGetValue('cboTransactionType');
     row.TrxType = fnGetComboText('cboTransactionType');
     row.AccountTypeID = fnGetValue('cboAccountType');
     row.AccountType = fnGetComboText('cboAccountType');
     row.ContraBranchID = BRtxtContraBranchID.getValue();
     row.ContraBranchName = BRtxtContraBranchID.getDescription();
     row.ContraAccountID = fnGetValue("cboTransactionType") == "C" ? gCashierAccount : BRtxtContraAccountID.getValue();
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
     // Open Denomination Window
     var ArrParameter = new Array();
     ArrParameter[0] = fnGetValue("_BranchID");
     ArrParameter[1] = fnGetValue('txtCurrencyID');
     ArrParameter[2] = gOperatorTillID;
     ArrParameter[3] = CashAmount = 0 ? fnGetNumeric(fnGetValue("txtBHSNetAmount")) : CashAmount;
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
         window.Argument = [ArrParameter[0], ArrParameter[1], ArrParameter[2], ArrParameter[3], ArrParameter[4], ArrParameter[5], ArrParameter[6], ArrParameter[7], ArrParameter[8], ArrParameter[9], fncallback];
         oWnd.setSize(750.00, 550.00);
         oWnd.center();
         oWnd.set_visibleStatusbar(false);
         oWnd.set_title("Loan PayOff");
         // oWnd.set_behaviors();
         dsDenomination = returnValue;

         //dsDenomination = window.showModalDialog("../Transaction/frmCashDenomination.aspx?^SessionID~" + fnGetSessionID() + "^Parameter~" + ArrParameter, "Title", "dialogHeight:480px;dialogWidth:750px;help:no;scroll:no;status:no");
         //if (fnCheckNull(dsDenomination) == "") {
         //    fnShowMsg("311009", "red", false);
         //    denominationAmt = 0;
         //    return false;
         //}
         //denominationAmt = fnGetValue("txtNetAmount");
         return false;
     }
}





function fnGetCurrencyRate() {
     var response;
     // IF product Currency is equal to local currency then send productID for validation 
     // otherwise allow trx currency validation is not required.
     if (fnCheckNull(dtBHSdsLoanPreClosureDetail.Rows[0].CurrencyID).toUpperCase() != LocalCurrency.toUpperCase()) {
          response = frmLoanPreClosePosting.GetCurrencyDetails(dtBHSdsLoanPreClosureDetail.Rows[0].CurrencyID, fnGetValue('cboTransactionType') == "C" ? "CSH" : "REV", LocalCurrency, dtBHSdsLoanPreClosureDetail.Rows[0].ProductID);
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

function fnCalculateAmount() {
     var TotalActualAmount = 0, TotalSettlementAmount = 0;
     for (var k = 0; k < dsMain.t_LoanPreClosureDetail.Rows.length; k++) {
          var compID = dsMain.t_LoanPreClosureDetail.Rows[k].ComponentID;

          if (compID == "INT_REBATE") {
               dsMain.t_LoanPreClosureDetail.Rows[k].ActualAmount = -(dsMain.t_LoanPreClosureDetail.Rows[k].ActualAmount);
               dsMain.t_LoanPreClosureDetail.Rows[k].SettlementAmount = -(dsMain.t_LoanPreClosureDetail.Rows[k].SettlementAmount);
          }

          if (dsMain.t_LoanPreClosureDetail.Rows[k].ActualAmount != null) {
               TotalActualAmount = TotalActualAmount + parseFloat(dsMain.t_LoanPreClosureDetail.Rows[k].ActualAmount);
          }
          if (dsMain.t_LoanPreClosureDetail.Rows[k].SettlementAmount != null) {
               TotalSettlementAmount = TotalSettlementAmount + parseFloat(dsMain.t_LoanPreClosureDetail.Rows[k].SettlementAmount);
          }
     }
     fnSetValue('txtActualNetAmount', TotalActualAmount);
     fnSetValue('txtSettlementNetAmount', TotalSettlementAmount);
     fnSetValue("txtBHSNetAmount", TotalSettlementAmount);
}

function fnbtnAdd() {
     frmLoanPreClosePosting.GetLoanPreClosureComp(BRtxtBranchID.getValue(), BRtxtAccountID.getValue(), parseInt(fnGetValue("txtLoanSeries"), 10), fnGetUIDate("txtValueDate"), fnbtnAdd_CallBack);
     return false;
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
               fnCalculateAmount();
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
          fnEnableFields('btnAdd');
          fnDisableFields('btnSave');
          fnSetFocus('btnAdd');
     }
}

function fnbtnPrintClick() {
    fnSetValue("hdnEditMode", "PRINT");
    if (fnGetValue("hdnVoucherFormatType") == "") {
        fnShowMsg('300020', 'Red', false);
        return false;
    }

    if (DontPrintBeforeSup == true && fnGetValue('lblTrxFlag') == 'Unsupervised') {
        fnShowMsg('999997', 'Red', false);
        return false;
    }
    if (btnXMLClick()) {
        var res = frmLoanPreClosePosting.PrintTransaction(SerialID, fnGetValue("hdnModuleID"));
        if (res.value.bResponse == true) {
            return false;
        }
    }
    return false;
}

function btnXMLClick(choice) {

    if (fnGetValue("hdnVoucherFormatType") == "")
        //if (gisPrintForamtDefined == false)
    {
        fnShowMsg("300020", "Red", true);
        return false;
    }
    BRDialogCode = 1;
    //if (fnGetValue("cboTransactionType") == "CR") // Credit
    //    dtPrintFormat = BRDataSet.getBRDataSet().t_print;
    //else // Debit
        dtPrintFormat = DSdbPrintFormat.getDSdbPrintFormat().t_print;
    //if (fnGetValue("hdnEditMode") != "ADD") {
        if (BRDialogCode == 1) {
            if (fnIsUndefined(choice) == true) {
                BRDialog(1, "1102", null, btnXMLClick);
                BRDialogCode = 1;
                return;
            } else {
                choice = fnCheckNull(choice);
                if (choice != true) {
                    BRDialogCode = 1;
                    fnEnableDisable();
                    return false;


                }

            }
        }
      
    //    //  var isprint = fnConfirmPrintingLocal(docprint);

    //    //   if (!fnConfirmPrintingLocal(docprint))
    //    //   return false;
    //}
    if (fnGetValue("hdnEditMode").toUpperCase() == "PRINT") {
        if (fnGetValue('hdnModuleID') == "7097") {
            var Watermark = "LOAN PAYOFF RECEIPT" + fnGetValue('_OperatorID');
        }
        else
            var Watermark = "Duplicate Receipt Printed By: " + fnGetValue('_OperatorID');
    }
    else {
        var Watermark = "";
    }
    var strModuleID = 3000;
    var strReportName = "LOAN PAYOFF VOUCHER"; // define the report name
    var strReportPath = "../RptFiles/SSRS/rdl_LoanPayOffRecipt.rdl"; // define the report path on the local server        
    var strReportDatasetName = "DataSet1"; // define the report dataset name
    var strStoredProcedure = "p_LoanPayOff_Recipt"; // define the parameter for the report
    var strParamName = "OurBranchID|AccountId|SerialID"; // Parameter name for the report
    var strParamValue = fnTrim(BRtxtBranchID.getValue()) + "|" + fnTrim(BRtxtAccountID.getValue()) + "|" + SerialID; // parameter value for the report     
    var strDialog = fnCheckNull(parentPage) + "../general/frmReportViewer.aspx?ReportModuleID=" + strModuleID + "&ReportPath=" + strReportPath + "&ReportName =" + strReportName + "&ReportDatasetName=" + strReportDatasetName + "&strStoredProcedure=" + strStoredProcedure + "&paramName=" + strParamName + "&paramValue=" + strParamValue;
    ReportRadWindow(strDialog);
    fnDisableFields("btnPrint");
    return;
    //var tod_date = new Date(gWorkingDate);
    sb = new StringBuilder();
    var Currday = new Date();
    var curr_hour = Currday.getHours();
    var curr_min = Currday.getMinutes();
    var curr_sec = Currday.getSeconds();
    var Amount = CommaFormatted(fnGetValue("txtBHSNetAmount")) + " " + 'in words' + " " + toWords(fnGetValue("txtBHSNetAmount").split('.')[0]) + " " + " Only";
    PrintMyHeader(sb, dtPrintFormat);

    //dtPrintFormat.Rows[2].CItem=fnCheckNull(gBankName);
    //PrintHeader(sb);   // TO Add Header Information
    for (var k = 0; k < dtPrintFormat.Rows.length; k++) {
        switch (dtPrintFormat.Rows[k].CItem != null ? dtPrintFormat.Rows[k].CItem.toUpperCase() : dtPrintFormat.Rows[k].CItem) {
            case "TRANSACTIONNO": dtPrintFormat.Rows[k].CItem = space(40) + SerialID.toString().bold(); break;
            case "DATE": if (fnGetValue('txtValueDate') != '') dtPrintFormat.Rows[k].DItem = fnSetGridDate(fnGetValue('txtValueDate'));
            case "NAME": dtPrintFormat.Rows[k].CItem = space(50) + BRtxtAccountID.getDescription().bold(); break;
            case "ACCOUNTNUMBER": dtPrintFormat.Rows[k].CItem = space(60) + BRtxtAccountID.getValue().bold(); break;
            case "AMOUNT": dtPrintFormat.Rows[k].CItem = space(20) + Amount.bold(); break;
            case "ACCOUNTHOLDERS1": dtPrintFormat.Rows[k].CItem = "1.______________________________________" + space(50) + "______________________________________"; break;
            case "ACCOUNTHOLDERS2": dtPrintFormat.Rows[k].CItem = "2.______________________________________" + space(50) + "______________________________________"; break;


            case "BANKNAME": dtPrintFormat.Rows[k].CItem = fnCheckNull(gBankName); break;
            case "TRXBRANCHID": dtPrintFormat.Rows[k].CItem = BRtxtBranchID.getDescription(); break;
            case "BRANCHNAME": (fnGetValue('hdnModuleID') == "3000" ? dtPrintFormat.Rows[k].CItem = BRtxtBranchID.getDescription() : dtPrintFormat.Rows[k].CItem = gLocalBranchName); break;
            case "REFERENCEDESK": dtPrintFormat.Rows[k].CItem = fnGetValue('txtRef'); break;
                //case "WORKINGDATE":dtPrintFormat.Rows[k].CItem=FFormat(dtPrintFormat.Rows[k].DATEFORMAT,gWorkingDate).split('/').join(' ') ;break;
            case "TIME": switch (dtPrintFormat.Rows[k].TIMEFORMAT) {
                case "HH:SS": dtPrintFormat.Rows[k].CItem = tod_date.getHours() + ":" + tod_date.getSeconds(); break;
                case "HH:MM": dtPrintFormat.Rows[k].CItem = tod_date.getHours() + ":" + tod_date.getMinutes(); break;
                case "MM:SS": dtPrintFormat.Rows[k].CItem = tod_date.getMinutes() + ":" + tod_date.getSeconds(); break;
                case "HHMM": dtPrintFormat.Rows[k].CItem = curr_hour + ":" + curr_min; break; // Ibrahim 22 Sep 2014 (Another alternative to getting time)
            }
                break;
            case "OPERATORID": dtPrintFormat.Rows[k].CItem = fnGetValue('_OperatorID'); break;
            case "VALUEDATE": dtPrintFormat.Rows[k].CItem = FFormat(dtPrintFormat.Rows[k].DATEFORMAT, vDate).split('/').join(' '); break;
            //case "CHEQUENO": dtPrintFormat.Rows[k].CItem = fnGetValue('txtInstrumentID'); break;
            case "WATERMARK": dtPrintFormat.Rows[k].CItem = Watermark; break;
        }
        switch (dtPrintFormat.Rows[k].DItem != null ? dtPrintFormat.Rows[k].DItem.toUpperCase() : dtPrintFormat.Rows[k].DItem) {
            case "BANKNAME": dtPrintFormat.Rows[k].DItem = fnCheckNull(gBankName); break;
            case "ACCOUNTID": dtPrintFormat.Rows[k].DItem = BRtxtAccountID.getValue(); break;
            case "AMOUNT": dtPrintFormat.Rows[k].DItem = CommaFormatted(fnGetValue("txtBHSNetAmount")); break;
            case "REFNO": if (fnGetValue('txtSerialID') != '') dtPrintFormat.Rows[k].DItem = fnGetValue('txtSerialID')
            else dtPrintFormat.Rows[k].DItem = SerialID; break;
            case "NARRATION": dtPrintFormat.Rows[k].DItem = fnGetValue("txtNarration"); break;
            case "BRANCHNAME": (fnGetValue('hdnModuleID') == "3000" ? dtPrintFormat.Rows[k].DItem = BRtxtBranchID.getDescription() : dtPrintFormat.Rows[k].DItem = gLocalBranchName); break;
            case "ACCOUNTNAME": dtPrintFormat.Rows[k].DItem = BRtxtAccountID.getDescription(); break;
            case "TRXBRANCHID": dtPrintFormat.Rows[k].DItem = BRtxtBranchID.getDescription(); break;
            case "REFERENCEDESK": dtPrintFormat.Rows[k].DItem = fnGetValue('txtRef'); break;
            case "WORKINGDATE": if (fnGetValue('txtValueDate') != '') dtPrintFormat.Rows[k].DItem = FFormat(dtPrintFormat.Rows[k].DATEFORMAT, fnSetGridDate(fnGetValue('txtValueDate'))).split('/').join(' ');
            else dtPrintFormat.Rows[k].DItem = FFormat(dtPrintFormat.Rows[k].DATEFORMAT, gWorkingDate).split('/').join(' ');
                break;
            case "WORKINGTIME": dtPrintFormat.Rows[k].DItem = curr_hour + ":" + curr_min; break;
            case "VALUEDATE": dtPrintFormat.Rows[k].DItem = FFormat(dtPrintFormat.Rows[k].DATEFORMAT, vDate).split('/').join(' '); break;
            //case "CHEQUENO": dtPrintFormat.Rows[k].DItem = fnGetValue('txtInstrumentID'); break;
            case "WATERMARK": dtPrintFormat.Rows[k].DItem = Watermark; break;

                //Amount in words in English  
                /**case "AMOUNTINWORDS(AMOUNT)":
                {            
                var strAmount=toWords(fnGetValue("txtTransactionAmount").split('.')[0])
                if(strAmount.length>0)
                {
                dtPrintFormat.Rows[k].DItem=toWords(fnGetValue("txtTransactionAmount").split('.')[0])+" "+"Only";
                }
                }
                break;**/
               
        }
        switch (dtPrintFormat.Rows[k].DItem1 != null ? dtPrintFormat.Rows[k].DItem1.toUpperCase() : dtPrintFormat.Rows[k].DItem1) {
            case "AMOUNT": dtPrintFormat.Rows[k].DItem1 = CommaFormatted(fnGetValue("txtBHSNetAmount")); break;
            case "ACCOUNTNAME": dtPrintFormat.Rows[k].DItem1 = BRtxtAccountID.getDescription(); break;
            case "CURRENCYID": dtPrintFormat.Rows[k].DItem1 = BRtxtTrxCurrency.getValue(); break; //dtBHSTransactions.Rows[0].CurrencyID;
                //case "WORKINGDATE": dtPrintFormat.Rows[k].DItem1 = FFormat(dtPrintFormat.Rows[k].DATEFORMAT, gWorkingDate).split('/').join(' '); break;
            case "WORKINGDATE": dtPrintFormat.Rows[k].DItem1 = FFormat(fnGetValue('txtValueDate')); break;
            case "WORKINGTIME": dtPrintFormat.Rows[k].DItem1 = curr_hour + ":" + curr_min; break;
            case "BRANCHNAME": (fnGetValue('hdnModuleID') == "3000" ? dtPrintFormat.Rows[k].DItem1 = BRtxtBranchID.getDescription() : dtPrintFormat.Rows[k].DItem1 = gLocalBranchName); break;
                //case "VALUEDATE": dtPrintFormat.Rows[k].DItem1 = FFormat(dtPrintFormat.Rows[k].DATEFORMAT, gWorkingDate).split('/').join(' '); break;
            case "VALUEDATE": dtPrintFormat.Rows[k].DItem1 = FFormat(fnGetValue('txtValueDate')); break;
                
            case "OPERATORID": if (Createdby != '') dtPrintFormat.Rows[k].DItem1 = Createdby
            else dtPrintFormat.Rows[k].DItem1 = fnGetValue("_OperatorID"); break;
            case "DESCRIPTION": dtPrintFormat.Rows[k].DItem1 = fnGetValue("txtNarration"); break;
            case "REFNO": if (fnGetValue('txtSerialID') != '') dtPrintFormat.Rows[k].DItem1 = fnGetValue('txtSerialID')
            else dtPrintFormat.Rows[k].DItem1 = SerialID; break;
            case "ACCOUNTID": dtPrintFormat.Rows[k].DItem = BRtxtAccountID.getValue(); break;
            case "TRXBRANCHID": dtPrintFormat.Rows[k].DItem1 = BRtxtBranchID.getDescription(); break;
            case "REFERENCEDESK": dtPrintFormat.Rows[k].DItem1 = fnGetValue('txtRef'); break;
            case "TAXONCOMMISSION": dtPrintFormat.Rows[k].DItem1 = CommaFormatted(dblTotalCommissionTax); break;
            case "CHEQUENO": dtPrintFormat.Rows[k].DItem1 = fnGetValue('txtInstrumentID'); break;
            case "WATERMARK": dtPrintFormat.Rows[k].DItem1 = Watermark; break;

                //------------------------------------------------------------------------------------------------------------------------  
                //Added By Ibrahim.   
                //This one calls the function for the amounts in words in French
            case "AMOUNTINWORDS(AMOUNT)":
                var ibssamount = fnGetValue("txtBHSNetAmount").split('.')[0];
                var ibssamountCent = fnGetValue("txtBHSNetAmount").split('.')[1];

                if (fnGetValue("hdnstrLanguage") == "fr") {
                    var ibssamountinwords = ToWordsFR(ibssamount) + " " + BRtxtTrxCurrency.getDescription();
                    dtPrintFormat.Rows[k].DItem1 = ibssamountinwords.slice(0, 1).toUpperCase() + ibssamountinwords.slice(1);
                    break;
                }
                else {
                    var ibssamountinwords = toWords(ibssamount) + " " + BRtxtTrxCurrency.getDescription() + " And " + toWords(ibssamountCent) + " Cents";
                    //var ibssamountinwords = toWords(ibssamount) + " " + BRtxtTrxCurrency.getDescription();
                    dtPrintFormat.Rows[k].DItem1 = ibssamountinwords.slice(0, 1) + ibssamountinwords.slice(1);
                    dtPrintFormat.Rows[k].DItem1 = toTitleCase(dtPrintFormat.Rows[k].DItem1);
                    break;

                }
                //------------------------------------------------------------------------------------------------------------------------  
        }
        switch (dtPrintFormat.Rows[k].FItem != null ? dtPrintFormat.Rows[k].FItem.toUpperCase() : dtPrintFormat.Rows[k].FItem) {
            //By Ibrahim for french  
            //case "AMOUNTINWORDS(AMOUNT)":dtPrintFormat.Rows[k].FItem=toWords(fnGetValue("txtTransactionAmount").split('.')[0])+" "+"Only";break;  
            case "AMOUNTINWORDS(AMOUNT)":
                ibssamount = fnGetValue("txtBHSNetAmount").split('.')[0];
                ibssamountCent = fnGetValue("txtBHSNetAmount").split('.')[1];

                if (fnGetValue("hdnstrLanguage") == "fr")
                    ibssamountinwords = ToWordsFR(ibssamount) + " " + BRtxtTrxCurrency.getDescription();
                else {
                    if (ibssamountCent > 0)
                        var ibssamountinwords = toWords(ibssamount) + " " + BRtxtTrxCurrency.getDescription() + " And " + toWords(ibssamountCent) + " Cents";
                    else
                        var ibssamountinwords = toWords(ibssamount) + " " + BRtxtTrxCurrency.getDescription();
                    //var ibssamountinwords = toWords(ibssamount) + " " + BRtxtTrxCurrency.getDescription();
                }
                dtPrintFormat.Rows[k].FItem = ibssamountinwords.slice(0, 1).toUpperCase() + ibssamountinwords.slice(1);
                break;
        }

        switch (dtPrintFormat.Rows[k].TABLE != null ? dtPrintFormat.Rows[k].TABLE.toUpperCase() : dtPrintFormat.Rows[k].TABLE) {
            case "TABLE":
                {
                    var strTable;
                    var DenominationCount = 0;
                    if (dsdsDenominationPrint != null) {
                        DenominationCount = dsdsDenominationPrint.Rows.length;

                        if (DenominationCount > 0) {
                            strTable = new StringBuilder();
                            strTable.append("<td colspan=4 align='center'>");
                            strTable.append("<Table width='80%'  cellpadding='1' cellspacing='0' align='center' style='text-indent:5px;'>");
                            strTable.append("<tr width='100%'>");
                            strTable.append("<td width='25%'></td><td width='25%'></td><td width='25%'></td><td width='25%'></td>");
                            strTable.append("</tr>");
                            strTable.append("<tr>");
                            strTable.append("<td width='25%'> <b>Type</b> </td><td width='25%'> <b>Value</b> </td><td width='25%'> <b>Number</b> </td><td width='25%'> <b>Total Amount</b></td>");
                            strTable.append("</tr>");

                            var le = 0;
                            var TotalTrx = 0;
                            //Added By Ibrahim
                            var ibssDenominationvalue = "";
                            var IbssTotalTrx = 0;
                            for (le = 0; le < DenominationCount; le++) {
                                //if(dsdsDenominationPrint.Rows[le].TrxValue<0)
                                //dsdsDenominationPrint.Rows[le].TrxValue=(dsdsDenominationPrint.Rows[le].TrxValue*-1);
                                if (fnGetValue("hdnEditMode") == "PRINT") {
                                    if (dsdsDenominationPrint.Rows[le].Payment != null) {
                                        ibssDenominationvalue = '-' + dsdsDenominationPrint.Rows[le].ValueID;
                                        dsdsDenominationPrint.Rows[le].TrxValue = '-' + dsdsDenominationPrint.Rows[le].Payment;
                                    }
                                    else
                                        ibssDenominationvalue = dsdsDenominationPrint.Rows[le].ValueID
                                }
                                else {
                                    if (parseFloat(dsdsDenominationPrint.Rows[le].TrxValue) < 0) {
                                        ibssDenominationvalue = '-' + dsdsDenominationPrint.Rows[le].ValueID;
                                        dsdsDenominationPrint.Rows[le].TrxValue = dsdsDenominationPrint.Rows[le].TrxValue;
                                    }
                                    else
                                        ibssDenominationvalue = dsdsDenominationPrint.Rows[le].ValueID
                                }
                                if (fnGetValue("hdnEditMode") == "NONE" || fnGetValue("hdnEditMode") == "PRINT") {
                                    if (dsdsDenominationPrint.Rows[le].TrxBatchID != null && dsdsDenominationPrint.Rows[le].TrxBatchID > 0) {
                                        strTable.append("<tr>");
                                        if (ibssDenominationvalue.charAt(ibssDenominationvalue.length - 1) == 'C')
                                            //strTable.append("<td>Pièce</td><td>" + ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1) + "</td><td>" + dsdsDenominationPrint.Rows[le].NoOfCurrency + "</td><td>" + dsdsDenominationPrint.Rows[le].TrxValue + "</td>");
                                            strTable.append("<td>" + dsdsDenominationPrint.Rows[le].NoOfCurrency + "</td>" + "<td>Coin</td><td>" + CommaFormatted(ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1)) + "</td><td>" + CommaFormatted(parseFloat(dsdsDenominationPrint.Rows[le].NoOfCurrency) * parseFloat(ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1))) + "</td>");

                                        else
                                            //strTable.append("<td>Billet</td><td>" + ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1) + "</td><td>" + dsdsDenominationPrint.Rows[le].NoOfCurrency + "</td><td>" + dsdsDenominationPrint.Rows[le].TrxValue + "</td>");
                                            strTable.append("<td>" + dsdsDenominationPrint.Rows[le].NoOfCurrency + "</td>" + "<td>Note</td><td>" + CommaFormatted(ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1)) + "</td><td>" + CommaFormatted(parseFloat(dsdsDenominationPrint.Rows[le].NoOfCurrency) * parseFloat(ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1))) + "</td>");
                                        TotalTrx = TotalTrx + (parseFloat(dsdsDenominationPrint.Rows[le].NoOfCurrency) * parseFloat(ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1)));
                                        strTable.append("</tr>");
                                    }

                                }
                                else {
                                    strTable.append("<tr>");
                                    if (ibssDenominationvalue.charAt(ibssDenominationvalue.length - 1) == 'C')
                                        //strTable.append("<td>Pièce</td><td>" + ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1) + "</td><td>" + dsdsDenominationPrint.Rows[le].NoOfCurrency + "</td><td>" + dsdsDenominationPrint.Rows[le].TrxValue + "</td>");
                                        strTable.append("<td>" + dsdsDenominationPrint.Rows[le].NoOfCurrency + "</td>" + "<td>Coin</td><td>" + CommaFormatted(ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1)) + "</td><td>" + CommaFormatted(dsdsDenominationPrint.Rows[le].TrxValue) + "</td>");

                                    else
                                        //strTable.append("<td>Billet</td><td>" + ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1) + "</td><td>" + dsdsDenominationPrint.Rows[le].NoOfCurrency + "</td><td>" + dsdsDenominationPrint.Rows[le].TrxValue + "</td>");
                                        strTable.append("<td>" + dsdsDenominationPrint.Rows[le].NoOfCurrency + "</td>" + "<td>Note</td><td>" + CommaFormatted(ibssDenominationvalue.substring(0, ibssDenominationvalue.length - 1)) + "</td><td>" + CommaFormatted(dsdsDenominationPrint.Rows[le].TrxValue) + "</td>");
                                    TotalTrx = TotalTrx + dsdsDenominationPrint.Rows[le].TrxValue
                                    strTable.append("</tr>");
                                }
                            }
                            //----------------------------------------------------------------------------------------------------------------------			
                            //changed by Ibrahim (No Idea if "TotalTrx" will be used somewhere so used "IbssTotalTrx" instead)
                            //TotalTrx=TotalTrx*-1; 
                            strTable.append("<tr>");
                            IbssTotalTrx = TotalTrx;
                            if (TotalTrx < 0)
                                //TotalTrx=TotalTrx*-1;
                                IbssTotalTrx = TotalTrx * -1;
                            strTable.append("<td></td><td></td><td> <b>Total</b> </td><td><b>" + CommaFormatted(IbssTotalTrx) + "</b></td>");
                            //strTable.append("<td></td><td></td><td> <b>Total</b> </td><td><b>"+TotalTrx+"</b></td>");
                            //----------------------------------------------------------------------------------------------------------------------
                            strTable.append("</tr>");

                            strTable.append("</Table>");
                            strTable.append("</td>");
                            dtPrintFormat.Rows[k].DItem = strTable; break;
                        }
                    }
                }
        }

        if (fnGetValue('hdnVoucherFormatType').toUpperCase() == "S")
            body(sb, dtPrintFormat, k);
        else {
            if (dtPrintFormat.Rows[k].Type == "TD")
                fnDataFill(dtPrintFormat, dtPrintFormat.Rows[k].Type, k);
            else if (dtPrintFormat.Rows[k].Type == "TC")
                fnDataFill(dtPrintFormat, dtPrintFormat.Rows[k].Type, k);
            else {
                //                if(dtPrintFormat.Rows[k].DItem!=undefined && dtPrintFormat.Rows[k].DItem!=null)
                //                    body(sb,dtPrintFormat,k);
                //                else
                Transbody(sb, dtPrintFormat, k, "bold");
            }
        }
    }
    docprint = Footer(sb);
    fnSetValue("hdnEditMode", "NONE");
    fnEnableDisable();
    return true;

    //docprint.close(); 
}
function PrintMyHeader(sb) {
    sb.append('<div style=" height:100%; width:100%; align="left" >');
    sb.append("<table width='95%' cellpadding='0' cellspacing='0' align='left' style='text-indent:5px;' >");
    sb.append("<tr width='100%'>");
    sb.append("<td width='15%'><td width='25%'><td width='15%'><td width='25%'>");
    sb.append("</tr>");
    sb.append("<tr><td colspan=4 align='center' valign='bottom'><img src='../Images/BankLogo.jpeg' style='WIDTH: 100px; HEIGHT: 80px;' valign='bottom' align='center'/></td></tr>");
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
