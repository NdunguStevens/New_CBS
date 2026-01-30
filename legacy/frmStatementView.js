var ctlFromDate = null;
var ctlToDate = null;
var headArray = new Array();
var strModuleID = null;
var NoDateValidate = 0;
var WorkingDate = null;
var DateItems = [];
var FlagEnablebutton = 0;
var strtableAccount = "";
var IsPaid = null;
var popupObject = null;
var CommandType = null;
var AccountOpenedDateTemp = null;
var FromDtTemp = null;
var ToDateTemp = null;
var FromLastTwoDtTemp = null;
var FromDateTemp = null;
var ServerDateTemp = null;
var CurrencyIDTemp = null;
var ImageTrxRowID = "";
var strParameter
var dtGeneralView = null;
var docprint, dtPrintFormat;
var BRDataSet = null;
///SSRS
var strStoredProcedure = "";
var strParamName = null;
var strParamValue = null;
var strReportPath = "";
var strReportName = "";
var strReportDatasetName = "";
var printRowIndex = null;

function fnOnUnLoad() {
    ctlFromDate = null;
    ctlToDate = null;
}

function fnOnload() {
    UrlQueryString = this.location.search;
    //UrlQueryString = this.location.search.substring(0, 179);
    //UrlQueryString = "?^ModuleTypeID~A^BranchID~001^AccountID~^AccountName~PATRICIAH WANGARI KIRAGU^CurrencyID~KES001021180^ModuleId~1500^Product~SB01^mode~Self^OperatingID~S^Instruction~NOT SPECIFIED"; //^ProductTypeID~SB"; //^ClientID~00021180^K1~OurBranchID^V1~001^K2~AccountID^V2~001021180^K3~ClientID^V3~00021180^AccountStatusID~AD^OptModuleID~1300^ClikModuleID~1300^ModuleID~ACCOUNT";
    //UrlQueryString = "?^ModuleTypeID~A^BranchID~001^AccountID~^AccountName~PATRICIAH WANGARI KKK KIRAGU^CurrencyID~KES001021180^ModuleId~1500^Product~SB01^mode~Self^OpenedDate~06/Jun/2000^ProductTypeID~SB"; //^ClientID~00021180^K1~OurBranchID^V1~001^K2~AccountID^V2~001021180^K3~ClientID^V3~00021180^AccountStatusID~AD^OptModuleID~1300^ClikModuleID~1300^ModuleID~ACCOUNT";
    General_frmDynamicView.Data_Load(UrlQueryString.toString(), DataLoad_CallBack);
    return false;
}

function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
     //debugger;

    eval(response.value.ResponseValue);      
         try {
              dtPrintFormat = BRDataSet.getBRDataSet().t_print;
         } catch (err) { }
  
   // WorkingDate = gWorkingDate;
    //popupObject = fnCreateElements(true, true,"fnReAssign");
    //if(!document.all ||(navigator.appVersion.indexOf("MSIE 8.")!=-1))
    //    document.getElementById("MainDiv").style.height=window.screen.height-128 + "px";

    strModuleID = fnGetValue("V4");
    gE("btnImage").style.visibility = 'hidden';
    gE("btnRepresent").style.visibility = 'hidden';
    gE("btnUnpay").style.visibility = 'hidden';
    gE("btnPrint").style.visibility = 'visible';

    fnDisableFields("btnView", "btnPrint", "btnCancel", "btnBack");
    if (strModuleID != "1525" && strModuleID != "1700" && strModuleID != "4500" && strModuleID != "7097" &&
        strModuleID != "7071" && strModuleID != "4520" && strModuleID != "7600" &&
        strModuleID != "7601" && strModuleID != "7602" &&
        strModuleID != "1205" && strModuleID != "4525" &&
        strModuleID != "4530" && strModuleID != "4535" &&
        strModuleID != "1530" && strModuleID != "1535" &&
        strModuleID != "2175" && strModuleID != "1215" &&
        strModuleID != "8461" && strModuleID != "4140" &&
        strModuleID != "6964" && strModuleID != "6998" &&
        strModuleID != "1806" && strModuleID != "1805" &&
        strModuleID != "9931" && strModuleID != "9914" &&
        strModuleID != "9907" && strModuleID != "1706" &&
        strModuleID != "1707" && strModuleID != "1539" &&
        strModuleID != "1225" && strModuleID != "1226" &&
        strModuleID != "1227" && strModuleID != "1228" &&
        strModuleID != "8656" && strModuleID != "8654") {

        gE("dtFromDate").style.visibility = 'visible';
        gE("dtToDate").style.visibility = 'visible';
        gE("lblFromDate").style.visibility = 'visible';
        gE("lblToDate").style.visibility = 'visible';
        gE("lblReportFor").style.visibility = 'visible';
        gE("cboReportFor").style.visibility = 'visible';
        fnClearDate("dtFromDate", "dtToDate");
        fnSetUIDate("dtFromDate", "");
        FlagEnablebutton = 1;
    }
    else if (strModuleID != "1225" && strModuleID != "1226" && strModuleID != "1227" && strModuleID != "1228" && strModuleID != "8656" && strModuleID != "8654") {
        gE("btnView").style.visibility = 'hidden';
        gE("btnCancel").style.visibility = 'hidden';
    }
    if (strModuleID == "1705" || strModuleID == "1537" || strModuleID == "1538" || strModuleID == "1540" || strModuleID == "8210" || strModuleID == "9902") {
        gE("lblReportFor").style.visibility = 'hidden';
        gE("cboReportFor").style.visibility = 'hidden';
    }

    if (strModuleID == "6998" || strModuleID == "6964" || strModuleID == "4500" || strModuleID == "7071" || strModuleID == "7097") {
        gE("btnPrint").style.visibility = 'visible';
        gE("btnReverseTransaction").style.visibility = 'hidden';
    }
    if (strModuleID == "1706" || strModuleID == "1707" || strModuleID == "1502") {
        gE("dtFromDate").style.visibility = 'hidden';
        gE("dtToDate").style.visibility = 'hidden';
        gE("lblFromDate").style.visibility = 'hidden';
        gE("lblToDate").style.visibility = 'hidden';
        if (strModuleID == "1502") {
            gE("btnReverseTransaction").style.visibility = 'hidden';
            gE("lblReportFor").style.visibility = 'hidden';
            gE("cboReportFor").style.visibility = 'hidden';
        }
    }

    try {
        ServerDateTemp = ServerDate;
        FromDtTemp = FromDt;
        ToDateTemp = ToDate;
        switch (strModuleID) {
            case "1500":
            case "1224":
            case "4510":
                gE("tdPrev").style.visibility = 'hidden';
                gE("tdNext").style.visibility = 'hidden';
                fnClearDate("dtFromDate", "dtToDate");
                fnDisableFields("dtFromDate", "dtToDate", "btnPrint", "btnCancel");
                fnEnableFields("cboReportFor", "btnView", "btnBack");
                fnSetFocus("cboReportFor");
                AccountOpenedDateTemp = AccountOpenedDate;
                FromLastTwoDtTemp = FromLastTwoDt;
                FromDateTemp = FromDt;
                CurrencyIDTemp = CurrencyID;
                cboReportForChange();
                //                        if(strModuleID =="1500")
                //                        {
                //                            fnSetUIDate("dtFromDate",AccountOpenedDateTemp);
                //                            if(AccountOpenedDateTemp>FromDtTemp)
                //                             fnSetUIDate("dtFromDate",AccountOpenedDateTemp);
                //                            else
                //                                fnSetUIDate("dtFromDate",FromDtTemp);
                //                            fnSetUIDate("dtToDate",ToDateTemp);
                //                        }
                //                        else
                //                        {
                //                            fnSetUIDate("dtFromDate",FromDtTemp);
                //                            fnSetUIDate("dtToDate",ToDateTemp);
                //                        }
                // dtGeneralView = BRDataSet.getBRDataSet().t_AccountsTransactions;
                //                        fnEnableFields("btnPrint","btnCancel","btnBack");
                //                        fnDisableFields("dtFromDate", "dtToDate");
                //                        if(CheckdataLength=="2")
                //                        {
                //                        fnShowMsg("1011",'Red',false);
                //                        //if (dtGeneralView.Rows.length == 0) 
                //                            fnDisableFields("btnPrint","btnView");
                //                            fnEnableFields("btnCancel","btnBack");
                //                            fnSetFocus("btnCancel"); 
                //                            }
                //                        else
                //                        {
                //                            for(var i=0; i< dtGeneralView.Columns.length; i++)
                //                            {
                //                                headArray[i] = dtGeneralView.Columns[i][0];
                //                                if(dtGeneralView.Columns[i][0].indexOf("Date") != -1)
                //                                    DateItems[DateItems.length] = dtGeneralView.Columns[i][0];
                //                            }
                //                            BindGrid();
                //                        }                      
                //                        if(ParseToBool(fnGetValue('hdnIsMatch')))
                //                        {
                //                           fnSetLabelMessage('lblMsg',INIGetCaption("150020"));
                //                        }
                return false;
                break;
            case "2175":
                NoDateValidate = 1;
                fnEnableFields("btnPrint", "btnBack");
                gE("dtFromDate").style.visibility = 'hidden';
                gE("dtToDate").style.visibility = 'hidden';
                dtGeneralView = DS_AccountCustomersOptional.getDS_AccountCustomersOptional().t_AccountsTransactions;
                fnCheckTrx();
                if (dtGeneralView.Rows.length == 0) {
                    fnDisableFields("btnPrint");
                }
                btnViewClick();
                return false;
                break;
            case "1525":
            case "1700":
            case "1805":
            case "1806":
            case "9931":
            case "9914":
            case "9907":
             case "4500":
             case "7097":
            case "7071":
            case "4520":
            case "7600":
            case "7601":
            case "7602":
            case "1205":
            case "4525":
            case "4530":
            case "4535":
            case "1530":
            case "1535":
            case "1215":

            case "8461":
            case "4140":
            case "1706":
            case "1707":
            case "1539":
                NoDateValidate = 1;
                fnEnableFields("btnPrint", "btnBack");
                dtGeneralView = DS_AccountCustomersOptional.getDS_AccountCustomersOptional().t_AccountsTransactions;
                fnCheckTrx();
                //if (dtGeneralView.Rows.length == 0) {
                //    fnDisableFields("btnPrint");
                //}
                btnViewClick();
                //BindGrid();
                return false;
                break;
            case "6964":
            case "6998":
                NoDateValidate = 1;
                fnEnableFields("btnBack");
                dtGeneralView = DS_AccountCustomersOptional.getDS_AccountCustomersOptional().t_AccountsTransactions;
                fnCheckTrx();
                btnViewClick();
                //BindGrid();
                break;
            case "2114":
                btnViewClick();
                return false;
                break;
        }

        fnEnableFields("btnView", "btnPrint", "btnCancel", "btnBack");
        if (strModuleID == "1537" || strModuleID == "1538" || strModuleID == "8210" || strModuleID == "1540")
            fnSetUIDate("dtFromDate", FromDtTemp); //FromDateTemp

        if (strModuleID == "1224" || strModuleID == "1225" || strModuleID == "1226" || strModuleID == "1227" || strModuleID == "1228")
            fnSetUIDate("dtFromDate", FromDtTemp);

        fnSetUIDate("dtToDate", ServerDateTemp);
        //FirstDay();
        //fnSetFocus("dtFromDate"); 
        dtGeneralView = DS_AccountCustomersOptional.getDS_AccountCustomersOptional().t_AccountsTransactions;
        if (dtGeneralView.Rows.length == 0) {
            fnDisableFields("btnCancel", "btnPrint");
        }

        if (dtGeneralView.Rows.length > 0) {
            fnCheckTrx();
            BindGrid();
        }
        return false;
    }
    catch (ex) {
        fnSetErrorMsgColor();
        fnSetMessage(ex.message);
    }
    finally {
        return false;
    }
}

function fnCheckTrx() {
    if (dtGeneralView != null && dtGeneralView.Columns.length > 0) {
        gE("btnImage").style.visibility = 'hidden';
        gE("btnRepresent").style.visibility = 'hidden';
        gE("btnUnpay").style.visibility = 'hidden';
        for (var j = 0; j < dtGeneralView.Columns.length; j++) {
            if (dtGeneralView.Columns[j][0] == "TrxTypeID") {
                gE("btnImage").style.visibility = 'visible';
                gE("btnRepresent").style.visibility = 'visible';
                gE("btnUnpay").style.visibility = 'visible';
                return;
            }
        }
    }
}

function cboReportForChange() {
    fnClearDate("dtFromDate", "dtToDate");
    if (fnGetValue("cboReportFor") == "CM") {
        var strModuleID = fnGetValue("V4");
        if (strModuleID == "1500") {
            fnSetUIDate("dtFromDate", AccountOpenedDateTemp);
            if (AccountOpenedDateTemp > FromDtTemp)
                fnSetUIDate("dtFromDate", AccountOpenedDateTemp);
            else
                fnSetUIDate("dtFromDate", FromDtTemp);
            fnSetUIDate("dtToDate", ToDateTemp);
        }
        else {
            fnSetUIDate("dtFromDate", FromDtTemp);
            fnSetUIDate("dtToDate", ToDateTemp);
        }
        fnDisableFields("dtFromDate", "dtToDate");
        fnEnableFields("btnView");
    }
    if (fnGetValue("cboReportFor") == "LM") {
        fnSetUIDate("dtToDate", ToDateTemp);
        fnSetUIDate("dtFromDate", FromLastTwoDtTemp);
        fnDisableFields("dtFromDate", "dtToDate");
        fnEnableFields("btnView");
    }
    if (fnGetValue("cboReportFor") == "DR") {
        fnEnableFields("dtFromDate", "dtToDate");
    }
    return false;
}

//function FirstDay() {
//    var obj = igdrp_getComboById('dtFromDate');
//    var tod_date = new Date(obj.getValue());
//    if (obj.getValue() != null)
//        obj.setValue(new Date(tod_date.getYear(), tod_date.getMonth(), 1));
//}

//function BindGrid()
//{    
//    var HeaderArray;
//    pg = new BRTable("GeneralView"); 
//    
//    pg.CallOnSelection = fnSelection;
//    if(strModuleID=="1500" || strModuleID=="4510")
//    {
//        HeaderArray = [["TrxDate","100"],["ValueDate","100"],["Particulars","250"],["ChequeID","100"],["Debit","100"],["Credit","100"],["Closing","100"],["OperatorID","100"],["SupervisorID","100"]]; //headArray;
//        pg.IsSortingEnabled = false;
//    }
//    else if(strModuleID=="6964") 
//        HeaderArray = [["Information"],["Value"]]; //headArray;

//    else 
//        HeaderArray = headArray;
//    
//    pg.SetData(dtGeneralView, HeaderArray);
//    gE("divGdv").innerHTML = pg;   
//}

function BindGrid() {
    /*
    if(strModuleID=="1500" || strModuleID=="4510")
    {
    var HeaderArray;
    pg = new BRTable("GeneralView"); 
        
    pg.CallOnSelection = fnSelection;
    HeaderArray = [["TrxDate","80"],["ValueDate","80"],["Particulars","125"],["ChequeID","50"],["Debit","90"],["Credit","90"],["Closing","90"],["OperatorID","90"],["SupervisorID","90"]]; //headArray;
    pg.IsSortingEnabled = false;
    if (strModuleID=="4500" || strModuleID=="1500" || strModuleID=="4510")//Total Row Formating
    pg.TotalRow = dtGeneralView.Rows.length-1;
        
    pg.SetData(dtGeneralView, HeaderArray);
    pg.IsSelectable = true;
    gE("divGdv").innerHTML = pg;   
    }
    else
    {
    pg = new BRPageGrid();
    gE('divGdv').innerHTML = pg.BuildUI();
    pg.dataSet(dtGeneralView);
    pg.CallOnRowClick=fnSelection;
    if(strModuleID=="1500" || strModuleID=="4510")
    {
    pg.HeaderArray =[["TrxDate","100"],["ValueDate","100"],["Particulars","250"],["ChequeID","100"],["Debit","100"],["Credit","100"],["Closing","100"],["OperatorID","100"],["SupervisorID","100"]]; //headArray;
    pg.PageWidth=true;
    pg.DisableSort();
    }
    else if(strModuleID=="6964") 
    pg.HeaderArray =[["Information"],["Value"]]; //headArray;

    else 
    pg.HeaderArray = headArray;
            
    if (strModuleID=="4500" || strModuleID=="1500" || strModuleID=="4510" || strModuleID=="1540")//Total Row Formating
    pg.TotalRow = dtGeneralView.Rows.length-1;
            
    pg.DateColumns=DateItems;
    pg.IsPaid=IsPaid;
    pg.PageSize=21;
    pg.load(); 
    //pg.LockRow();    
    }
    */
    updateGrid(dtGeneralView, "RadGrid1");
}

function fnOnClick() {
    fnSetMessage("");
}

function fnOnClickPrint() {
    //btnXMLClick();
    //return false;
    try {
         if (strModuleID == "4500" || strModuleID == "7097") {

              strReportPath = "../RptFiles/SSRS/InstallmentSchedule.rdl"; // define the report path on the local server    fnGetValue("dtToDate")  fnGetValue("dtFromDate") 
              strReportName = "InstallmentSchedule"; // define the report name
              strReportDatasetName = "InstallmentSchedule"; // define the report dataset name
              strStoredProcedure = "p_GetLoanInstallments"; // define the parameter for the report
              strParamName = "OurBranchID|AccountID|LoanSeries"; // Parameter name for the report
              strParamValue = dtGeneralView.Rows[0].OurBranchID + "|" + dtGeneralView.Rows[0].AccountID + "|" + dtGeneralView.Rows[0].LoanSeries; // parameter value for the report
              //strParamValue = "" Array(dtGeneralView.Rows[0].OurBranchID, fnGetValue("hdnAccountID"), dtGeneralView.Rows[0].LoanSeries);
              var strDialog = fnCheckNull(parentPage) + "../general/frmReportViewer.aspx?ReportModuleID=" + strModuleID + "&ReportPath=" + strReportPath + "&ReportName =" + strReportName + "&ReportDatasetName=" + strReportDatasetName + "&strStoredProcedure=" + strStoredProcedure + "&paramName=" + strParamName + "&paramValue=" + strParamValue;
              ReportRadWindow(strDialog);


         }
         else if (strModuleID == "4510") {
              strReportPath = "../RptFiles/SSRS/LoanStatement.rdl"; // define the report path on the local server
              var test = fnGetValue('_OperatorID');
              strReportName = "LoanStatement"; // define the report name
              strReportDatasetName = "LoanStatement"; // define the report dataset name
              strStoredProcedure = "p_GetAccountTransactions"; // define the parameter for the report
              strParamName = "OurBranchID|AccountID|FromDate|ToDate|OperatorID"; // Parameter name for the report
              strParamValue = dtGeneralView.Rows[0].OurBranchID + "|" + fnGetValue("hdnAccountID") + "|" + fnGetValue("dtFromDate") + "|" + fnGetValue("dtToDate") + "|" + fnGetValue('_OperatorID'); // parameter value for the report
              //strParamValue = "" Array(dtGeneralView.Rows[0].OurBranchID, fnGetValue("hdnAccountID"), dtGeneralView.Rows[0].LoanSeries);
              var strDialog = fnCheckNull(parentPage) + "../general/frmReportViewer.aspx?ReportModuleID=" + strModuleID + "&ReportPath=" + strReportPath + "&ReportName =" + strReportName + "&ReportDatasetName=" + strReportDatasetName + "&strStoredProcedure=" + strStoredProcedure + "&paramName=" + strParamName + "&paramValue=" + strParamValue;
              ReportRadWindow(strDialog);

         }
         else if (strModuleID == "1500") {
             if (printRowIndex !== null) {
                 PrintSelectedRow();
             } else {
                 fnAccountStmtXml();
                 //strReportPath = "../RptFiles/SSRS/AccountStatement.rdl"; // define the report path on the local server
                 //strReportName = "AccountStatement"; // define the report name
                 //strReportDatasetName = "AccountStatement"; // define the report dataset name
                 //strStoredProcedure = "p_GetAccountTransactions"; // define the parameter for the report
                 //strParamName = "OurBranchID|AccountID|FromDate|ToDate|OperatorID"; // Parameter name for the report
                 //strParamValue = dtGeneralView.Rows[0].OurBranchID + "|" + fnGetValue("hdnAccountID") + "|" + fnGetValue("dtFromDate") + "|" + fnGetValue("dtToDate") + "|" + fnGetValue('_OperatorID'); // parameter value for the report
                 ////strParamValue = "" Array(dtGeneralView.Rows[0].OurBranchID, fnGetValue("hdnAccountID"), dtGeneralView.Rows[0].LoanSeries);
                 //var strDialog = fnCheckNull(parentPage) + "../general/frmReportViewer.aspx?ReportModuleID=" + strModuleID + "&ReportPath=" + strReportPath + "&ReportName =" + strReportName + "&ReportDatasetName=" + strReportDatasetName + "&strStoredProcedure=" + strStoredProcedure + "&paramName=" + strParamName + "&paramValue=" + strParamValue;
                 //ReportRadWindow(strDialog);
             }
         }
         else {

              btnXMLClick();
         }
    } catch (err) { }
    return false;

    if (strModuleID == "4510") {
         
         btnXMLClick();
    }
    else if (strModuleID == "1500") {
        if (fnGetValue('hdnReportType') == "") {
            var ContractName = "TAKELOANSTATEMENT";
             strParameter = null;
            strParameter = "^cachedItem~rptLoanStatement ^Iscached~" + ContractName + "^AccountID~" + fnGetValue("hdnAccountID") + "^AccountName~" + fnGetValue("hdnAccountName")
            + "^FromDateTemp~" + fnGetUIDate('dtFromDate') + "^ToDateTemp~" + fnGetUIDate('dtToDate')
            + "^CurrencyID~" + CurrencyIDTemp + "^ModuleID~" + strModuleID + "^SessionID~" + fnGetSessionID();
            window.open('../Reports/ReportDisplay.aspx?"' + strParameter, '', 'toolbar=no,location=no,status=yes,menubar=no,scrollbars=yes,letf=0,top=0,width=1100,height=850');
        }
        else
             General_frmDynamicView.ShowClick("rptLoanStatement", strModuleID == "1500" ? "rptLoanStatement" : "rptAccountStatement", strModuleID, fnGetValue("hdnAccountID"), fnGetValue("hdnAccountName"), fnGetUIDate('dtFromDate'), fnGetUIDate('dtToDate'), CurrencyIDTemp, ShowClick_CallBack);
    }

        //if (strModuleID == "1707") {
        //    General_frmDynamicView.PrintFDReceiptStatement("rptReceiptStatement", fnGetValue("V1"), fnGetValue("V2"), fnGetValue("V3"), fnGetValue("V5"), fnPrintFDReceiptStatement_CallBack);
        //}
    else if (strModuleID != "4510" && strModuleID != "1500")
        CallPrint(fnpopulatetable(dtGeneralView));
    if (gE("btnCancel").disabled == false)
        fnEnableFields("btnPrint", "btnCancel", "btnBack");
    else
        fnEnableFields("btnPrint", "btnBack");
    return false;
}
//function PrintSelectedRow()
//{
//        var index = printRowIndex;
//        var imgObj = new Image();
//        imgObj.src = "../Images/BankLogo.JPG";//src='../Images/BankLogo.jpg'
//        var today = new Date();
//        var dd = String(today.getDate());//.padStart(2, '0');
//        var mm = String(today.getMonth() + 1); //.padStart(2, '0'); //January is 0!
//        var yyyy = today.getFullYear();

//        today = mm + '/' + dd + '/' + yyyy;
//        //var time = today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();
//        var dateTime = today;
    

//        //var securityType =fnGetValue('cboSecurityType');
//        // var ret = BRtxtCurrencyID.GetDescription();
//        //var documentId = "igtxttabSecurity_ctl00_txtAccountID_Name";
//        //var elem = document.getElementById(documentId);
//        var mywindow = window.open('', 'PRINT', 'height=400,width=1000');

//        mywindow.document.write('<html><head><title>  </title>');
//        mywindow.document.write('</head><body >');
       
//        mywindow.document.write('<div style="align="center">');
//        mywindow.document.write('<table style="text-align: start;">');
//        mywindow.document.write('<tr>');

//    mywindow.document.write('<tdstyle="width: 10%;></td>');
//    // mywindow.document.write('<td></td>');
//    mywindow.document.write('<td  style="width: 100%;"><img style="width: 100%; height:50px;" id="Prev" src="../Images/BankLogo.jpg" /></td>');
//    mywindow.document.write('</tr>');
//    mywindow.document.write('</table>');
//    mywindow.document.write('<table style="text-align: start;">');
//    // var intR = ;


//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('<td  style="width: 80%;"><p style="font:10px;"> &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;COPY</p></td>');
//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('</tr>');
//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//    mywindow.document.write('<td style="width: 80%;"><pstyle="font:10px;"> Serial I.D:' + dtGeneralView.Rows[index].trxBatchID + '</p></td>');
//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('</tr>');
//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//    if (dtGeneralView.Rows[index].Debit == null || dtGeneralView.Rows[index].Debit == '' || dtGeneralView.Rows[index].Debit == "0.00" || dtGeneralView.Rows[index].Debit == 0.00 || dtGeneralView.Rows[index].Debit == undefined) {
//        mywindow.document.write('<td style="width: 80%;"><p style="font:10px;"> &emsp;&emsp;&emsp;&emsp;CASH CREDIT RECEIPT Date :<strong>' + dateTime + '</strong></p></td>');
//    } else {
//        mywindow.document.write('<td style="width: 80%;"><p style="font:10px;"> &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;CASH DEPOSIT RECEIPT Date :<strong>' + dateTime + '</strong></p></td>');
//    }
//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('</tr>');
//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//    mywindow.document.write('<td style="width: 80%;"><p style="font:6px;">Duplicate Receipt Printed By : ' + fnGetValue("_OperatorID") + '</p></td>');
//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('</tr>');
//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');

//    mywindow.document.write('<td  style="width: 80%;"><p style="font:6px;">BRANCH : ' + fnGetValue('hdnBranchName') + '</p></td>');
//    mywindow.document.write('<td  style="width: 10%;"><p>You were Served By:' + fnGetValue("_OperatorID") + '</p></td>');

//        mywindow.document.write('</tr>');
//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//    mywindow.document.write('<td style="width: 80%;"><p style="font:6px;">A/C No :' + dtGeneralView.Rows[index].AccountID + '</p></td>');
//    mywindow.document.write('<td  style="width: 10%;"><p>Name:' + dtGeneralView.Rows[index].AccountName + '</p></td>');
//        mywindow.document.write('</tr>');
      
//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//    if (dtGeneralView.Rows[index].Debit == null || dtGeneralView.Rows[index].Debit == '' || dtGeneralView.Rows[index].Debit == "0.00" || dtGeneralView.Rows[index].Debit ==0.00|| dtGeneralView.Rows[index].Debit == undefined) {
//        mywindow.document.write('<td style="width: 80%;"><p style="font:6px;">Credit:' + dtGeneralView.Rows[index].Credit + '</p></td>');
//       } else {
//        mywindow.document.write('<td style="width: 80%;"><p style="font:6px;">Debit:' + dtGeneralView.Rows[index].Debit + '</p></td>');
//      }
//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('</tr>');
//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//        mywindow.document.write('<td style="width: 80%;"><p style="font:6px;">In Words:' + toWords(dtGeneralView.Rows[index].Debit.split('.')[0]) + ' BIRR</p></td>');
//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('</tr>');
//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//        mywindow.document.write('<td style="width: 80%;"><p style="font:6px;">Remarks :-</p></td>');
//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('</tr>');
//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//        mywindow.document.write('<td style="width: 80%;"></td>');
//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//        mywindow.document.write('<td style="width: 80%;"><pstyle="font:6px;">Particulars :' + dtGeneralView.Rows[index].Particulars + '</p></td>');
//        mywindow.document.write('<td  style="width: 10%;"></td>');

//        mywindow.document.write('</tr>');

//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//        mywindow.document.write('<td style="width: 80%;"><p style="font:6px;">Transacted By:._____________________________</p></td>');
//        mywindow.document.write('<td  style="width: 10%;"><p style="font:6px;">Signator:._____________________________</p></td>');

//        mywindow.document.write('</tr>');

//        mywindow.document.write('<tr>');

//        mywindow.document.write('<td  style="width: 10%;"></td>');
//        mywindow.document.write('<td style="width: 80%;"></td>');
//        mywindow.document.write('<td  style="width: 10%;"><p style="font:8px;">THANK YOU FOR BANKING WITH US</p></td>');

//        mywindow.document.write('</tr>');


//        mywindow.document.write('</table>');
//        mywindow.document.write('</div>');
//        //  mywindow.document.write('<tr><td>' + dtBHSAccountingRulesNew.Rows[0].CrAccountID + '<\td><td>' + dtBHSAccountingRulesNew.Rows[0].CrAccountName + '<td\><td>' + dtBHSAccountingRulesNew.Rows[0].DrAccountTypeID + '<\td><td>' + dtBHSAccountingRulesNew.Rows[0].DrAccountID + '<\td><td>' + dtBHSAccountingRulesNew.Rows[0].DrAccountName + '<\td><td>' + dtBHSAccountingRulesNew.Rows[0].Amount + '<\td></tr></table>');
//        mywindow.document.write('</body></html>');

//        mywindow.document.close();
//        mywindow.focus();

//        mywindow.print();
//        mywindow.close();
//        printRowIndex = null;
//        return true;
//    };
function PrintSelectedRow() {
    var index = printRowIndex;
    var today = new Date(dtGeneralView.Rows[index].TrxDate.split('/').reverse().join('/'));


    var dd = String(today.getDate());//.padStart(2, '0');
    var mm = String(today.getMonth() + 1); //.padStart(2, '0'); //January is 0!
    var yyyy = today.getFullYear();

    var varMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];//Months of the year

    today = dd + '-' + varMonths[mm - 1] + '-' + yyyy;
    //var time = today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();
    var dateTime = today;

    //if (fnGetValue('txtSerialID') == null || fnGetValue('txtSerialID') == '' || fnGetValue('txtSerialID') == 0) {
    //    var serialID = SerialID;
    //} else {
    //    var serialID = fnGetValue('txtSerialID');
    //}
    var securityType = fnGetValue('cboSecurityType');
    // var ret = BRtxtCurrencyID.GetDescription();
    //var documentId = "igtxttabSecurity_ctl00_txtAccountID_Name";
    //var elem = document.getElementById(documentId);
    var mywindow = window.open('', 'PRINT', 'height=400, width: 70mm;');

    mywindow.document.write('<html><head><title>' + document.title + '</title>');
    mywindow.document.write('</head><body >');
    mywindow.document.write('<h1>' + document.title + '</h1>');
    //mywindow.document.write('<div>'+elem.innerHTML+'</div>');
    mywindow.document.write('<div style="align="center">');
    mywindow.document.write('<table style="text-align: start;width: 200px;border-collapse: collapse;cellpadding:0px;cellspacing:0px;">');

    mywindow.document.write('<tr style="padding: 0px px 0px 0px;">');
    mywindow.document.write('<td  style="width: 30%; padding-left: 0.5px"><img style="height:50px;" id="Prev" src="../Images/BankLogo.JPEG" /></td>');
    mywindow.document.write('<td style="width: 70%;padding: 0px;font-size:12px" >&emsp;&emsp;' + fnCheckNull(gBankName) + '</td>');

    mywindow.document.write('</tr>');

    mywindow.document.write('<tr style="border-bottom: 0.5px dashed black;padding: 6px 0px 0px 0px;">');
    mywindow.document.write('<td style="width: 30%;padding: 0px;font-size:12px" ></td>');
    mywindow.document.write('<td style="width: 70%;padding: 0px;font-size:12px" >Reprinted</td>');

    mywindow.document.write('</tr>');
    if (dtGeneralView.Rows[index].Debit == null || dtGeneralView.Rows[index].Debit == '' || dtGeneralView.Rows[index].Debit == "0.00" || dtGeneralView.Rows[index].Debit == 0.00 || dtGeneralView.Rows[index].Debit == undefined) {

        mywindow.document.write('<tr style="border-bottom: 0.5px;border-top: 0.5px  dashed black;">');
        mywindow.document.write('<td style="width: 30%;padding: 0px;font-size:12px" ></td>');
        mywindow.document.write('<td style="width: 70%;padding: 0px;font-size:12px">Cash Deposit Advice</td>');
    } else
    {
        mywindow.document.write('<tr style="border-bottom: 0.5px;border-top: 0.5px  dashed black;">');
        mywindow.document.write('<td style="width: 30%;padding: 0px;font-size:12px" ></td>');
        mywindow.document.write('<td style="width: 70%;padding: 0px;font-size:12px">Cash Purchase order</td>');
    }
        mywindow.document.write('</tr>');
    
    mywindow.document.write('<tr style="border-bottom: 0.5px;border-top: 0.5px  dashed black;">');
    mywindow.document.write('<td style="width: 30%;padding: 0px;font-size:12px" ></td>');
    mywindow.document.write('<td style="width: 70%;padding: 0px;font-size:12px" ></td>');
    mywindow.document.write('</tr>');

    mywindow.document.write('</table>');
    mywindow.document.write('<table style="text-align: start;width:200px;cellpadding:0px;">');
    // var intR = ;
    mywindow.document.write('<tr>');



    mywindow.document.write('<td  style="width: 50%;font-size:12px"><p>Branch Name: ' + fnGetValue('_BranchName') + '</p></td>');


    mywindow.document.write('</tr>');
    mywindow.document.write('<tr>');


    mywindow.document.write('<td style="width: 50%;font-size:12px"><p>Date: ' + dateTime + '</p></td>');


    mywindow.document.write('</tr>');
    mywindow.document.write('<tr>');


    mywindow.document.write('<td  style="width: 50%;font-size:12px"><p>Tr.Ref: ' + dtGeneralView.Rows[index].trxBatchID + '</p></td>');


    mywindow.document.write('</tr>');
    mywindow.document.write('<tr>');


    mywindow.document.write('<td style="width: 50%;font-size:12px"><p>Serial ID: ' + dtGeneralView.Rows[index].SerialID + '</p></td>');


    mywindow.document.write('</tr>');
    mywindow.document.write('<tr>');


    mywindow.document.write('<td style="width: 50%;font-size:12px"><p>Account ID: ' + dtGeneralView.Rows[index].AccountID + '</p></td>');


    mywindow.document.write('</tr>');
    mywindow.document.write('<tr>');


    mywindow.document.write('<td style="width: 50%;font-size:12px"><p>Account Name: ' + dtGeneralView.Rows[index].AccountName + '</p></td>');


    mywindow.document.write('</tr>');



    mywindow.document.write('<tr>');

    if (dtGeneralView.Rows[index].Debit == null || dtGeneralView.Rows[index].Debit == '' || dtGeneralView.Rows[index].Debit == "0.00" || dtGeneralView.Rows[index].Debit ==0.00|| dtGeneralView.Rows[index].Debit == undefined) {

        mywindow.document.write('<td style="width: 50%;font-size:12px"><p>Amount: ETB &ensp;' + dtGeneralView.Rows[index].Credit + '</p></td>');

               } else {
        mywindow.document.write('<td style="width: 50%;font-size:12px"><p>Amount: ETB &ensp;' + dtGeneralView.Rows[index].Debit + '</p></td>');

              }


    mywindow.document.write('</tr>');

    mywindow.document.write('<tr>');


    mywindow.document.write('<td style="width: 50%;font-size:12px"><p>User: ' + dtGeneralView.Rows[index].OperatorID + '</p></td>');


    mywindow.document.write('</tr>');

    mywindow.document.write('<tr>');


    mywindow.document.write('<td style="width: 50%;font-size:12px"><p>Narrative: ' + dtGeneralView.Rows[index].Particulars + '</p></td>');


    mywindow.document.write('</tr>');

    mywindow.document.write('<tr>');
    mywindow.document.write('<td style="width: 100%;font-size:9px" ><p>-------------AMOUNT IN WORDS-------------</p></td>');
    mywindow.document.write('</tr>');
    mywindow.document.write('<tr>');

    if (dtGeneralView.Rows[index].Debit == null || dtGeneralView.Rows[index].Debit == '' || dtGeneralView.Rows[index].Debit == "0.00" || dtGeneralView.Rows[index].Debit == 0.00 || dtGeneralView.Rows[index].Debit == undefined) {

        mywindow.document.write('<td style="width: 60%;font-size:9px"><p>&emsp;&emsp;&emsp;' + toWords(dtGeneralView.Rows[index].Credit.split('.')[0]).toUpperCase() + ' ONLY</p></td>');


    } else {

        mywindow.document.write('<td style="width: 60%;font-size:9px"><p>&emsp;&emsp;&emsp;' + toWords(dtGeneralView.Rows[index].Debit.split('.')[0]).toUpperCase() + ' ONLY</p></td>');


    }



    mywindow.document.write('</tr>');
    mywindow.document.write('</table>');
    mywindow.document.write('</div>');
    //  mywindow.document.write('<tr><td>' + dtBHSAccountingRulesNew.Rows[0].CrAccountID + '<\td><td>' + dtBHSAccountingRulesNew.Rows[0].CrAccountName + '<td\><td>' + dtBHSAccountingRulesNew.Rows[0].DrAccountTypeID + '<\td><td>' + dtBHSAccountingRulesNew.Rows[0].DrAccountID + '<\td><td>' + dtBHSAccountingRulesNew.Rows[0].DrAccountName + '<\td><td>' + dtBHSAccountingRulesNew.Rows[0].Amount + '<\td></tr></table>');
    mywindow.document.write('</body></html>');

    setTimeout(function () { // wait until all resources loaded 
        mywindow.document.close(); 
        mywindow.focus(); 
        mywindow.print(); 
        mywindow.close(); 
    }, 350);
    printRowIndex = null;
    return true;
};

function ShowClick_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        return false;
    }
    if (response.value.bResponse) {
        eval(res);
        window.setInterval("window.status='BR.NET Web Banking';", 0);
        hidestatus();
        gE('hdnReportFrame').src = "../General/frmSendFile.aspx?title~^file~" + res[0] + "^SessionID~" + fnGetSessionID();
        open("../Download/" + res[0] + "");
        //window.showModalDialog("../General/frmSendFile.aspx?&SessionID=" + fnGetSessionID() + "&title~^file~" + res[0], "Title", "dialogHeight:300px;dialogWidth:450px;help:no;scroll:no;status:no");
        hidestatus();

    }
}
function fnPrintFDReceiptStatement_CallBack(response) {
    if (response.value != null) {
        var res = GetAJAXRespVal(response);
        window.open(res);
    }
    return false;
}
function hidestatus() {
    window.status = 'BR.NET Web Banking';
    return true;
}
function fnSelection() {
    var SelIndex;
    if (strModuleID == "1500" || strModuleID == "4510")
        SelIndex = pg.SelectedIndex;
    else
        SelIndex = pg.index;

    //gE("divGdv").focus();
    if ((dtGeneralView.Rows[SelIndex].TrxTypeID == 'OC') || (dtGeneralView.Rows[SelIndex].TrxTypeID == 'ID')) {
        gE("btnImage").style.visibility = 'visible';
        gE("btnRepresent").style.visibility = 'visible';
        gE("btnUnpay").style.visibility = 'visible';
        fnEnableFields("btnUnpay", "btnImage", "btnRepresent");

    }
    else {
        gE("btnImage").style.visibility = 'hidden';
        gE("btnRepresent").style.visibility = 'hidden';
        gE("btnUnpay").style.visibility = 'hidden';
        fnDisableFields("btnUnpay", "btnImage", "btnRepresent");
    }

}

function fnpopulatetable(dtGeneralView) {
    if (strModuleID == "1500" || strModuleID == "4510" || strModuleID == "1540") {
        strtableAccount = "<table width='100%' height='100%' border='0' cellpadding='0' cellspacing='0' align='left'>";
        strtableAccount = strtableAccount + "<tr><td id='tdBankName' align='center' width='100%'>" + fnGetValue('hdnBankName') + "</td></tr>";
        strtableAccount = strtableAccount + "<tr><td id='tdBranchName' align='center' width='100%'>" + fnGetValue('hdnBranchName') + " </td></tr>";
        if (strModuleID == "1500")
            strtableAccount = strtableAccount + "<tr><td align='center' width='100%'> Account Statement ::" + fnGetValue('hdnAccountID') + "-" + fnGetValue('hdnAccountName') + " </td></tr>";
        else if (strModuleID == "4510")
            strtableAccount = strtableAccount + "<tr><td align='center' width='100%'> Loan Statement ::" + fnGetValue('hdnAccountID') + "-" + fnGetValue('hdnAccountName') + " </td></tr>";
        else if (strModuleID == "1540")
            strtableAccount = strtableAccount + "<tr><td align='center' width='100%'> " + INIGetCaption('150024') + " ::" + fnGetValue('hdnAccountID') + "-" + fnGetValue('hdnAccountName') + " </td></tr>";

        strtableAccount = strtableAccount + "<tr><td id='tdFromDate' align='center' width='100%'> From Date : " + fnSetGridDate(fnGetUIDate('dtFromDate')) + " To :  " + fnSetGridDate(fnGetUIDate('dtToDate')) + "</td></tr></table>";
    }
    else
        "<h1> Account Statement View </h1><br>";

    var strtable = "<table width='100%' cellSpacing='0' cellPadding='0' border='1px #000000 solid' bgcolor='white' >";
    strtable = strtable + "<tr width='100%'>";
    strtable = strtable + fnHeaderStringSV(headArray);
    strtable = strtable + "</tr>";
    for (var j = 0; j < dtGeneralView.Rows.length; j++) {
        strtable = strtable + "<tr width='100%'>";
        for (var i = 0; i < dtGeneralView.Columns.length; i++) {
            //            if(dtGeneralView.Columns[i][0]!="OperatorID" && dtGeneralView.Columns[i][0]!="SupervisorID")
            if (dtGeneralView.Columns[i][0] != "OperatorID" && dtGeneralView.Columns[i][0] != "SupervisorID" &&
               dtGeneralView.Columns[i][0] != "TrxRowID" && dtGeneralView.Columns[i][0] != "AccountTypeID" &&
               dtGeneralView.Columns[i][0] != "OurBranchID" && dtGeneralView.Columns[i][0] != "AccountID" &&
               dtGeneralView.Columns[i][0] != "TrxTypeID") {
                if (dtGeneralView.Columns[i][1] != 'DateTime') {
                    if (fnCheckNull(dtGeneralView.Rows[j][dtGeneralView.Columns[i][0]]) == "" && dtGeneralView.Columns[i][1] != "Decimal")
                        strtable += "<td>&nbsp;</td>";
                    if (dtGeneralView.Columns[i][1] == "Decimal" && dtGeneralView.Rows[j][dtGeneralView.Columns[i][0]] != undefined)
                        strtable += "<td style='font-size:11px; padding-left:3px; padding-right:3px;'>" + fnGetCurRegVal(dtGeneralView.Rows[j][dtGeneralView.Columns[i][0]]) + "</td>";
                    if (fnCheckNull(dtGeneralView.Rows[j][dtGeneralView.Columns[i][0]]) != "" && dtGeneralView.Columns[i][1] != "Decimal")
                        strtable += "<td style='font-size:11px; padding-left:3px; padding-right:3px;'>" + dtGeneralView.Rows[j][dtGeneralView.Columns[i][0]] + "</td>";
                    if (dtGeneralView.Columns[i][1] == "Decimal" && dtGeneralView.Rows[j][dtGeneralView.Columns[i][0]] == undefined)
                        strtable += "<td style='font-size:11px; padding-left:3px; padding-right:3px;'>" + "&nbsp;" + "</td>";
                }
                else
                    if (fnCheckNull(dtGeneralView.Rows[j][dtGeneralView.Columns[i][0]]) == "")
                        strtable += "<td>&nbsp;</td>";
                    else
                        strtable += "<td style='font-size:11px; padding-left:3px; padding-right:3px;' >" + fnSetGridDate(dtGeneralView.Rows[j][dtGeneralView.Columns[i][0]]) + "</td>";
            }

        }
        strtable += "</tr>";
    }
    strtable = strtable + "</table>";
    return strtable;
}

function fnHeaderStringSV() {
    var strheader = "";
    for (var i = 0; i < headArray.length; i++) {
        //      if(headArray[i]!='OperatorID' && headArray[i]!='SupervisorID')
        if (headArray[i] != 'OperatorID' && headArray[i] != 'SupervisorID' &&
         headArray[i] != "TrxRowID" && headArray[i] != "AccountTypeID" &&
         headArray[i] != "OurBranchID" && headArray[i] != "AccountID" &&
         headArray[i] != "TrxTypeID")

            strheader = strheader + "<th align='Left' class='StmtViewHeader'>" + headArray[i] + "</th>";
    }
    return strheader;
}

function CallPrint(strid) {
    try {
        var strAccountMain = "";
        var browserName = navigator.appName;
        var VERSION = parseInt(navigator.appVersion);
        var WinPrint = window.open('', 'StatementView', 'letf=0,top=0,width=800,height=600,toolbar=0,resizable=yes,scrollbars=1,status=0');
        WinPrint.document.write('<LINK href="../CSS/BRClientStyle.css" type="text/css" rel="stylesheet">');
        switch (strModuleID) {
            case "1500":
            case "4510":
                strAccountMain = "<table width='100%' height='100%' border='0' cellpadding='0' cellspacing='0' align='left'><tr><td  height='15%' width='100%' valign='top' align='center' style='font-family:Arial,Times New Roman; font-size:medium;'>";
                strAccountMain = strAccountMain + strtableAccount + "</td></tr><tr><td height='85%' width='100%' valign='top' align='left'>";
                strAccountMain = strAccountMain + strid + " </td></tr></table>";
                //WinPrint.document.write(INIGetCaption('150008')+ " "+":"+" "+fnSetGridDate(fnGetValue("dtFromDate")) +"  "+" - "+ ' '+fnSetGridDate(fnGetValue("dtToDate")));
                break;
            case "1515":
                WinPrint.document.write(INIGetCaption('150011') + " " + ":" + " " + fnSetGridDate(fnGetValue("dtFromDate")) + "  " + " - " + ' ' + fnSetGridDate(fnGetValue("dtToDate")));
                break;
            case "1520":
                WinPrint.document.write(INIGetCaption('150012') + " " + ":" + " " + fnSetGridDate(fnGetValue("dtFromDate")) + "  " + " - " + ' ' + fnSetGridDate(fnGetValue("dtToDate")));
                break;
            case "1525":
            case "1806":
                WinPrint.document.write(INIGetCaption('150013'));
                break;
            case "1805":
                WinPrint.document.write(INIGetCaption('150021'));
                break;
            case "9931":
            case "9914":
                WinPrint.document.write(INIGetCaption('150022'));
                break;
            case "9907":
                WinPrint.document.write(INIGetCaption('161507'));
                break;
            case "1700":
                WinPrint.document.write(INIGetCaption('150014'));
                break;
            case "1705":
                WinPrint.document.write(INIGetCaption('150015') + " " + ":" + " " + fnSetGridDate(fnGetValue("dtFromDate")) + "  " + " - " + ' ' + fnSetGridDate(fnGetValue("dtToDate")));
                break;
            case "4500":
            case "7071":
                WinPrint.document.write(INIGetCaption('150017'));
                break;
                //            case "4510": 
                //                WinPrint.document.write(INIGetCaption('150016')+ " "+":"+" "+fnSetGridDate(fnGetValue("dtFromDate")) +"  "+" - "+ ' '+fnSetGridDate(fnGetValue("dtToDate"))); 
                //            break; 
            case "4520":
                WinPrint.document.write(INIGetCaption('150018'));
                break;
            case "1539":
                WinPrint.document.write(INIGetCaption('150023'));
                break;
            case "8210":
                WinPrint.document.write(INIGetCaption('150025'));
                break;
            case "1540":
                strAccountMain = "<table width='100%' height='100%' border='0' cellpadding='0' cellspacing='0' align='left'><tr><td  height='15%' width='100%' valign='top' align='center' style='font-family:Arial,Times New Roman; font-size:medium;'>";
                strAccountMain = strAccountMain + strtableAccount + "</td></tr><tr><td height='85%' width='100%' valign='top' align='left'>";
                strAccountMain = strAccountMain + strid + " </td></tr></table>";
                //WinPrint.document.write(INIGetCaption('150024'));
                break;
        }
        if (strModuleID == "1500" || strModuleID == "4510" || strModuleID == "1540")
            WinPrint.document.write(strAccountMain);
        else if (strModuleID == "4500") {
            btnXMLClick();
        }
        else
            WinPrint.document.write(strid);
        WinPrint.document.close();
        WinPrint.focus();
        if ((browserName == "Microsoft Internet Explorer" || browserName == "Netscape") && VERSION > 3) {
            WinPrint.print();
            WinPrint.close();
            fnEnableFields("btnPrint");
        }
        else {
            BRDialog(3, '150007');
            //alert(GetMessageById('150007'));
        }
    }
    catch (ex) {
        fnSetErrorMsgColor();
        fnSetMessage(ex.message);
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
}
function btnXMLClick() {

    //dtPrintFormat = BRDataSet.getBRDataSet().t_print 

    //if(isPrintForamtDefined == false)
    if (fnGetValue("hdnVoucherFormatType") == "") {
        fnShowMsg("300020", "Red", true);
        return false;
    }
    
    dtPrintFormat = BRDataSet.getBRDataSet().Table2;
    //    if(!fnConfirmPrinting(docprint)) 
    //    {
    //        gisPrintReqd = false;
    //        return false; 
    //    }
    //    else
    //        gisPrintReqd = true;
    //  var tod_date = new Date(gWorkingDate);
    sb = new StringBuilder();

    dtPrintFormat.Rows[2].CItem = gBankName;
    PrintHeader1(sb, dtPrintFormat);   // TO Add Header Information
    if (strModuleID == "4500") {
    for (var k = 3; k < dtPrintFormat.Rows.length; k++) {
         switch (dtPrintFormat.Rows[k].CItem != null ? dtPrintFormat.Rows[k].CItem.toUpperCase() : dtPrintFormat.Rows[k].CItem) {
              case "BANKNAME": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp" + dtGeneralView.Rows[0].OurBranchID + " - " + gBankName; break;
                   //case "BRANCHNAME": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].AccountID; break;

              case "OPERATORID": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp; &nbsp;&nbsp;&nbsp;nbsp" + fnGetValue('_OperatorID'); break;
              case "CREATEDBY": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp; &nbsp;&nbsp;   " + dtGeneralView.Rows[0].CreatedBy; break;

                   //case "PRODUCTID": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].ProductID; break;
              case "PRODUCTNAME": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp; &nbsp;&nbsp;&nbsp" + dtGeneralView.Rows[0].ProductID + " - " + dtGeneralView.Rows[0].productName; break;
              case "CLIENTNAME": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp; &nbsp;&nbsp;&nbsp;&nbsp;&nbsp" + dtGeneralView.Rows[0].ClientID + " - " + dtGeneralView.Rows[0].ClientName; break;
                   //case "CLIENTNAME": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].ClientName; break;
              case "ACCOUNTNAME": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp; &nbsp;&nbsp;" + dtGeneralView.Rows[0].AccountID + " - " + dtGeneralView.Rows[0].AccountName; break;
              case "LOANSERIES": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp; &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp" + dtGeneralView.Rows[0].LoanSeries; break;
              case "MATURITYDATE": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp; &nbsp;&nbsp;   " + dtGeneralView.Rows[0].MaturityDate; break;
              case "INTERESTRATE": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp" + dtGeneralView.Rows[0].InterestRate; break;
              case "INSTALLMENTSTARTDATE": dtPrintFormat.Rows[k].CItem = "&nbsp;&nbsp;" + dtGeneralView.Rows[0].InstallmentStartDate; break;
                   //case "ACCOUNTNAME": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].AccountName; break;
         }
         switch (dtPrintFormat.Rows[k].DItem != null ? dtPrintFormat.Rows[k].DItem.toUpperCase() : dtPrintFormat.Rows[k].DItem) {
              //case "BRANCHNAME": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].OurBranchID; break;
              //case "PRODUCTNAME": dtPrintFormat.Rows[k].DItem = dtGeneralView.Rows[0].ProductName; break;

         }


         if (dtPrintFormat.Rows[k].Type == "TD") {

              fnDynamicViewDataFill(dtPrintFormat, dtPrintFormat.Rows[k].Type, k);
         }
         else if (dtPrintFormat.Rows[k].Type == "TC") {
              fnDynamicViewDataFill(dtPrintFormat, dtPrintFormat.Rows[k].Type, k);
         }
         else {
              TransbodyDynamicView(sb, dtPrintFormat, k, "bold");
         }
    }
    }
    else if (strModuleID == "4510" || strModuleID == "1500") {

         for (var k = 3; k < dtPrintFormat.Rows.length; k++) {

              switch (dtPrintFormat.Rows[k].CItem != null ? dtPrintFormat.Rows[k].CItem.toUpperCase() : dtPrintFormat.Rows[k].CItem) {
                   case "BANKNAME": dtPrintFormat.Rows[k].CItem = "Bank Name : &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;" + gBankName; break;
                        //case "BRANCHNAME": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].AccountID; break;

                   case "ACCOUNTNAME": dtPrintFormat.Rows[k].CItem = "Account Name :&nbsp;&nbsp;&nbsp;&nbsp;" + dtGeneralView.Rows[0].AccountName; break;
                   case "FROMDATE": dtPrintFormat.Rows[k].CItem = "From Date :&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;" + dtGeneralView.Rows[0].FromDate; break;
                   case "TODATE": dtPrintFormat.Rows[k].CItem = "To Date :&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;" + dtGeneralView.Rows[0].ToDate; break;
                  
              }
              switch (dtPrintFormat.Rows[k].DItem1 != null ? dtPrintFormat.Rows[k].DItem1.toUpperCase() : dtPrintFormat.Rows[k].DItem1) {
                   case "BRANCHNAME": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].OurBranchID; break;
                   //case "BANKNAME": dtPrintFormat.Rows[k].DItem1 = gBankName; break;
                        //case "BRANCHNAME": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].AccountID; break;

                   case "OPERATORID": dtPrintFormat.Rows[k].DItem1 = fnGetValue('_OperatorID'); break;

              }


              if (dtPrintFormat.Rows[k].Type == "TD") {
                   fnLoanStatementDataFill(dtPrintFormat, dtPrintFormat.Rows[k].Type, k);
              }
              else if (dtPrintFormat.Rows[k].Type == "TC") {
                   fnLoanStatementDataFill(dtPrintFormat, dtPrintFormat.Rows[k].Type, k);
              }
              else {
                   fnTransbodyLoanStatement(sb, dtPrintFormat, k, "bold");
              }
         }
    }
    docprint = Footer(sb);
    return true;

}

function btnBackClick() {
    fnGoBack();
    return false;
}

function btnViewClick() {
    try {
        fnSetMessage("");
        if (NoDateValidate == 0) {
             if (fnGetValue("dtFromDate") == INIGetMessageById("1403")) {          //fnGetValue("dtToDate")  fnGetValue("dtFromDate") 
                throw "150002";
            }
            if (fnGetValue("dtToDate") == INIGetMessageById("1403")) {
                throw "170501";
            }
            if (fnDateCheckLocal("dtFromDate", "dtToDate") == false) {
                throw "1535";
            }
            //////            if (fnDateCheckLocalSixMonth("dtFromDate", "dtToDate") == false)
            //////            {
            //////                fnSetErrorMsgColor();
            //////                 fnSetMessage(GetMessageById('1550'));
            //////                fnSetFocus("dtToDate");
            //////                fnSetErrorColor("dtToDate");
            //////                return false;
            //////            }
            if (fnGetUIDate("dtToDate") > formatDateString(ServerDateTemp)) {
                throw "1690";
            }
            if (strModuleID == "1500" || strModuleID == "4510") {
                fnClearToNormal("dtToDate", "dtFromDate", "cboReportFor");
                if (fnGetValue("cboReportFor") == null) {
                    fnSetErrorMsgColor();
                    fnSetMessage(GetMessageById('862213'));
                    fnSetFocus("cboReportFor");
                    fnSetErrorColor("cboReportFor");
                    return false;
                    //throw "862213";
                }
                if (fnGetUIDate("dtFromDate") == "") {
                    fnSetErrorMsgColor();
                    fnSetMessage(GetMessageById('862204'));
                    fnSetFocus("dtFromDate");
                    fnSetErrorColor("dtFromDate");
                    return false;
                    //throw "862204";
                }
                if (fnGetUIDate("dtToDate") == "") {
                    fnSetErrorMsgColor();
                    fnSetMessage(GetMessageById('862205'));
                    fnSetFocus("dtToDate");
                    fnSetErrorColor("dtToDate");
                    return false;
                    //throw "862205";
                }
                if (fnValidDate("dtFromDate", "dtToDate") == false) {
                    // throw "150009";
                }
                //                if(fnGetValue("hdnAccountTypeID")=="C" && strModuleID == "1500")
                //                {
                //                    if (fnGetUIDate("dtFromDate")<formatDateString(AccountOpenedDateTemp))
                //                    {
                //                        throw "150004";
                //                    }
                //                }     
            }
        }

        var array = new Array();
        switch (strModuleID) {
            case "1500":
            case "4510":
            case "1520":
            case "7601":
            case "7602":
            case "1205":
            case "1530":
            case "1535":
            case "1537":
            case "1538":
            case "1215":
            case "2175":
            case "4140":
            case "8461":
            case "6964":
            case "6998":
            case "1225":
            case "1227":
            case "1228":
                array[0] = fnGetValue("K1");
                array[1] = fnGetValue("V1");
                array[2] = fnGetValue("K2");
                array[3] = fnGetValue("V2");
                array[4] = fnGetValue("K4"); //Used for ModuleID
                array[5] = fnGetValue("V4");
                array[6] = fnGetValue("K3"); //Series ID  
                array[7] = fnGetValue("V3");
                array[8] = fnGetValue("K5"); //Client ID  
                array[9] = fnGetValue("V5");
                break;
            case "1224":
            case "1226":

                array[0] = fnGetValue("K1");
                array[1] = fnGetValue("V1");
                array[2] = fnGetValue("K2");
                array[3] = fnGetValue("V2");
                array[4] = fnGetValue("K4"); //Used for ModuleID
                array[5] = fnGetValue("V4");
                array[6] = ""//fnGetValue("K3"); //Series ID  
                array[7] = ""//fnGetValue("V3");
                break;
            case "8210":
                array[0] = fnGetValue("K1");
                array[1] = fnGetValue("V1");
                array[2] = fnGetValue("K2");
                array[3] = fnGetValue("V2");
                array[4] = fnGetValue("K4"); //Used for ModuleID
                array[5] = fnGetValue("V4");
                break;
            case "1806":
                array[0] = fnGetValue("K1");
                array[1] = fnGetValue("V1");
                array[2] = fnGetValue("K2");
                array[3] = fnGetValue("V2");
                array[4] = fnGetValue("K4"); //Used for ModuleID
                array[5] = fnGetValue("V4");
                array[6] = fnGetValue("K3"); //Series ID  
                array[7] = fnGetValue("V3");
                array[8] = fnGetValue("K5"); //Client ID  
                array[9] = fnGetValue("V5");
            case "1525":
            case "1805":
                //case "4510":
             case "4500":
             case "7097":
            case "9931":
            case "9914":
            case "9907":
            case "8654":
            case "8656":
            case "7071":
            case "7600":
            case "4525":
            case "4530":
            case "4535":
            case "1539":
            case "1540":
            case "2114":
                array[0] = fnGetValue("K1");
                array[1] = fnGetValue("V1");
                array[2] = fnGetValue("K2");
                array[3] = fnGetValue("V2");
                array[4] = fnGetValue("K4"); //Used for ModuleID
                array[5] = fnGetValue("V4");
                array[6] = fnGetValue("K3"); //Client ID  ,pass moduleID of WFCollateral,LocalOrForeign for GL Statement View
                array[7] = fnGetValue("V3");
                break;
            case "1705":
            case "4520":
                array[0] = fnGetValue("K1");
                array[1] = fnGetValue("V1");
                array[2] = fnGetValue("K2");
                array[3] = fnGetValue("V2");
                array[4] = fnGetValue("K4"); // Used for ModuleID
                array[5] = fnGetValue("V4");
                array[6] = "";//fnGetValue("K3"); //Series ID  
                array[7] = "";//fnGetValue("V3");
                break;
            case "1700":
            case "1706":
            case "1707":
                array[0] = fnGetValue("K1");
                array[1] = fnGetValue("V1");
                array[2] = fnGetValue("K2");
                array[3] = fnGetValue("V2");
                array[4] = fnGetValue("K4"); // Used for ModuleID
                array[5] = fnGetValue("V4");
                array[6] = fnGetValue("K3"); // Used For Receipt ID
                array[7] = fnGetValue("V3");
                array[8] = fnGetValue("K5"); // Used for Deposit Series
                array[9] = fnGetValue("V5");
                break;
            case "2114":
                array[0] = fnGetValue("K2");
                array[1] =fnGetValue("K1");
                array[2] = fnGetValue("K4");
                array[3] = fnGetValue("K3");
                break;
        }
        if (NoDateValidate == 0) {
            General_frmDynamicView.ViewClick(array, fnGetUIDate("dtFromDate"), fnGetUIDate("dtToDate"), strModuleID, fnViewCallback);
            fnDisableFields("btnView", "dtFromDate", "dtToDate");
            if (strModuleID == "1500" || strModuleID == "4510")
                fnDisableFields("cboReportFor");
        }
        else
            General_frmDynamicView.ViewClick(array, formatDateString(ServerDateTemp), formatDateString(ServerDateTemp), strModuleID, fnViewCallback);
        return false;
    }
    catch (ex) {
        fnSetErrorMsgColor();
        // dtGeneralView.Rows.length = 0;
        fnDisableFields("btnPrint");
        //BindGrid();
        if (ex == "150002") {
            fnSetMessage(GetMessageById('150002'));
            fnSetFocus("dtFromDate");
            fnSetErrorColor("dtFromDate");
            return false;
        }
        else if (ex == "170501") {
            fnSetMessage(GetMessageById('170501'));
            fnSetFocus("dtFromDate");
            fnSetErrorColor("dtFromDate");
            return false;
        }
        else if (ex == "1535") {
            fnSetMessage(GetMessageById('1535'));
            fnSetFocus("dtToDate");
            fnSetErrorColor("dtToDate");
            return false;
        }
            //        else if (ex == "1550")
            //        {
            //            fnSetMessage(GetMessageById('1550'));
            //            fnSetFocus("dtToDate");
            //            fnSetErrorColor("dtToDate");
            //            return false;
            //        }
        else if (ex == "150009") {
            fnSetMessage(GetMessageById('150009'));
            fnSetFocus("dtFromDate");
            fnSetErrorColor("dtFromDate");
            return false;
        }
        else if (ex == "1690") {
            fnSetMessage(GetMessageById('1690'));
            fnSetFocus("dtToDate");
            fnSetErrorColor("dtToDate");
            return false;
        }
        else if (ex == "150004") {
            fnSetMessage(GetMessageById('150004').Format(fnSetGridDate(AccountOpenedDateTemp)));
            fnSetFocus("dtFromDate");
            fnSetErrorColor("dtFromDate");
            return false;
        }
        fnSetMessage(ex.message);
    }
}

function fnViewCallback(response) {

    try {
        var ds = GetAJAXRespVal(response);
        if (response.value == null) {
            fnShowMsg("1305", 'Red', false);
            return false;
        }
        if (response.value.bResponse == true) {
            eval(ds);

            dtGeneralView = BRDataSet.getBRDataSet().t_AccountsTransactions;

            if (dtGeneralView.Columns.length > 0) {
                fnCheckTrx();
                fnEnableFields("btnPrev", "btnNext");
                for (var i = 0; i < dtGeneralView.Columns.length; i++) {
                    headArray[i] = dtGeneralView.Columns[i][0];
                    if (dtGeneralView.Columns[i][0].indexOf("Date") != -1 || dtGeneralView.Columns[i][0].indexOf("AgeAsOn") != -1)
                        DateItems[DateItems.length] = dtGeneralView.Columns[i][0];
                    if (dtGeneralView.Columns[i][0].indexOf("IsDOBGiven") != -1)
                        dtGeneralView.Columns[i][1] = 'bool';
                    if (dtGeneralView.Columns[i][0].indexOf("PaidStatus") != -1)
                        IsPaid = dtGeneralView.Columns[i][0];
                }
            }
            else {
                alert(GetMessageById('1011'));
            }
            if (dtGeneralView.Rows.length == 0) {
                fnShowMsg("1011", 'Red', false);
                fnDisableFields("btnPrint");
                fnEnableFields("btnCancel");
                fnSetFocus("btnBack");
            }
            else {
                BindGrid();
                if (strModuleID != "6998" && strModuleID != "6964" && strModuleID != "4500" && strModuleID != "7071") {
                    fnEnableFields("btnPrint");
                    fnSetFocus("btnPrint");
                }
                else {
                    fnEnableFields("btnBack");
                    fnSetFocus("btnBack");
                }
                if (FlagEnablebutton == 1) {

                    fnEnableFields("btnPrint", "btnCancel");
                    fnSetFocus("btnCancel");

                }
            }
            //BindGrid();
            switch (strModuleID) {
                case "1500":
                case "4510":
                    fnSetLabelMessage('lblMsg', "");
                    var ToCombo = igdrp_getComboById("dtToDate");
                    var To_Date = new Date(ToCombo.getValue());
                    //if (ServerDateTemp - To_Date == 0) {
                    // if (ParseToBool(fnGetValue('hdnIsMatch')))
                    // fnSetLabelMessage('lblMsg', INIGetCaption("150020"));
                    // }
                    fnDisableFields("cboReportFor");
                    //Do not print FD Account Statements
                    if (fnGetValue('hdnProductTypeID') == 'FD')
                        fnDisableFields("btnPrint");
                    else
                        fnEnableFields("btnPrint");
                    fnEnableFields("btnBack");
            }
        }
        else {
            //fnSetErrorMsgColor();
            //fnSetMessage(GetMessageById(response.value.ErrorCode));
            if (response.value.ErrorCode == "1011") {
                if (strModuleID == "4510")
                    //gE('divGdv').innerHTML = "";
                    fnSetLabelMessage('lblMsg', "");
                fnSetErrorMsgColor();
                fnSetMessage(GetMessageById(response.value.ErrorCode));
                fnEnableFields("btnCancel", "btnBack");
                fnSetFocus("btnBack");
            }
            else {
                fnDisableFields("btnCancel", "btnBack");
                fnSetFocus("btnCancel");
            }
            //BindGrid();
        }
        fnDisableFields("btnUnpay", "btnImage", "btnRepresent");
    }
    catch (ex) {
        fnSetErrorMsgColor();
        fnSetMessage(ex.message);
    }
    finally {
        return false;
    }
}

function btnCancelClick() {
    fnSetMessage('');
    if (strModuleID == "1500" || strModuleID == "4510") {
        //gE('divGdv').innerHTML = "";
        fnEnableFields("cboReportFor");
        fnClearDate("dtFromDate", "dtToDate");
        fnEnableFields("btnView");
        fnDisableFields("btnPrint", "btnCancel", "btnPrev", "btnNext", "dtFromDate", "dtToDate");
        fnSetFocus("cboReportFor");
        //fnSetValue("cboReportFor","CBOSELECT");
        fnSelectCombo("cboReportFor");
        cboReportForChange();
    }
    else {
        //gE('divGdv').innerHTML = "";
        fnClearDate("dtFromDate", "dtToDate");
        if (strModuleID == "1537" || strModuleID == "1538" || strModuleID == "8210" || strModuleID == "1224")
            fnSetUIDate("dtFromDate", FromDateTemp);
        fnSetUIDate("dtToDate", ServerDateTemp);
        fnEnableFields("dtFromDate", "dtToDate", "btnView");
        fnDisableFields("btnPrint", "btnCancel");
        return false;
    }
    return false;
}

function fnDateCheckLocal(ctlFromDate, ctlToDate) {
    try {
        var fromDate = fnGetDateObject(ctlFromDate);
        var toDate = fnGetDateObject(ctlToDate);
        if (toDate >= fromDate)
            return true;
        return false;
    }
    catch (ex) {
        fnSetErrorMsgColor();
        fnSetMessage(ex.message);
    }
}

function fnDateCheckLocalSixMonth(ctlFromDate, ctlToDate) {
    try {
        var fromDate = fnGetDateObject(ctlFromDate);
        var toDate = fnGetDateObject(ctlToDate);
        var date6MonthsFromNow = new Date(fromDate.getTime() + (182 * 24 * 60 * 60 * 1000));
        if (toDate >= date6MonthsFromNow)
            return false;
        return true;
    }
    catch (ex) {
        fnSetErrorMsgColor();
        fnSetMessage(ex.message);
    }
}

function fnValidDate(ctlFromDate, ctlToDate) {
    try {
        var objfromDate = fnGetDateObject(ctlFromDate);
        var objtoDate = fnGetDateObject(ctlToDate);
        var fYear = objfromDate.getYear();
        var tYear = objtoDate.getYear();
        var fMonth = objfromDate.getMonth();
        var tMonth = objtoDate.getMonth();
        var fDate = objfromDate.getDate();
        var tDate = objtoDate.getDate();
        fMonth++;
        tMonth++;
        //for To year equals From year
        if (fYear == tYear) {
            return true;
            /*if((tMonth-fMonth) > 1)
            return false;
            if(tMonth > fMonth)
            {
            if(tDate > fDate)
            return false;
            else
            return true;
            }
            if(tMonth < fMonth)
            return false;*/
        }
        // For To year greater than From Year.
        if (tYear > fYear) {
            if (tYear - fYear > 1)
                return false;
            /*if((tMonth-fMonth) == 11 || (tMonth-fMonth) == -11)
            {
            if(tDate > fDate)
            return false;
            else
            return true;
            }
            else if(tMonth -fMonth == 1)
            return true;
            else
            return false;*/
            if (tYear - fYear == 1) {
                if ((tMonth - fMonth != 0) && (tMonth - fMonth > 0))
                    return false;
                else if (tMonth - fMonth < 0)
                    return true;
                else if (tDate - fDate != 0 && tDate - fDate > 0)
                    return false;
                else
                    return true;
            }
        }
    }
    catch (ex) {
        fnSetErrorMsgColor();
        fnSetMessage(ex.message);
    }
}

function btnPrevClick() {
    fnSetLabelMessage('lblMsg', "");
    fnEnableFields('btnNext');
    var oCombo = igdrp_getComboById("dtFromDate");
    var tod_date = new Date(oCombo.getValue());
    var Month = fnGetDateObject("dtFromDate").getMonth();
    tod_date.setMonth(Month - 1);
    tod_date.setDate(1);
    fnSetUIDate("dtFromDate", tod_date);
    switch (tod_date.getMonth() + 1) {
        case 1:
        case 3:
        case 5:
        case 7:
        case 8:
        case 10:
        case 12: tod_date.setDate(31); break;
        case 4:
        case 6:
        case 9:
        case 11: tod_date.setDate(30); break;
        case 2: if (tod_date.getYear() % 4 == 0)
            tod_date.setDate(29);
        else tod_date.setDate(28);
            break;
    }

    fnSetUIDate("dtToDate", tod_date);
    btnViewClick();
    return false;
}
function btnNextClick() {
    fnSetLabelMessage('lblMsg', "");
    var oCombo = igdrp_getComboById("dtFromDate");
    var ToCombo = igdrp_getComboById("dtToDate");
    var To_Date = new Date(ToCombo.getValue());
    var tod_date = new Date(oCombo.getValue());
    if (ServerDateTemp - To_Date == 0) {
        fnDisableFields('btnNext');
        return false;
    }
    var Month = fnGetDateObject("dtFromDate").getMonth();
    tod_date.setMonth(Month + 1);
    tod_date.setDate(1);
    fnSetUIDate("dtFromDate", tod_date);
    switch (tod_date.getMonth() + 1) {
        case 1:
        case 3:
        case 5:
        case 7:
        case 8:
        case 10:
        case 12: tod_date.setDate(31); break;
        case 4:
        case 6:
        case 9:
        case 11: tod_date.setDate(30); break;
        case 2: if (tod_date.getYear() % 4 == 0)
            tod_date.setDate(29);
        else tod_date.setDate(28);
            break;
    }
    if (tod_date > ToDateTemp) {
        fnDisableFields('btnNext');
        fnSetUIDate("dtToDate", ToDateTemp);
    }
    else
        fnSetUIDate("dtToDate", tod_date);
    btnViewClick();
    return false;
}
function fnSetFocusButton() {
    if (gE("btnView").style.visibility == "" && gE("btnView").disabled == false)
        fnSetFocus("btnView");
}
function fnbtnImageClick() {
    var FileType = "";
    var SelIndex;
    switch (SelectedRow.TrxTypeID) {
        case "TC":
        case "OC":
        case "OD":
            var strTrxRowID = SelectedRow.TrxRowID;
            var strTrxTypeID = SelectedRow.TrxTypeID;
            var strOurBranchID = SelectedRow.OurBranchID;
            var strAccountID = SelectedRow.AccountID;
            FileType = 'O';
            var res = General_frmDynamicView.GetImageID(strTrxRowID, strOurBranchID, strTrxTypeID);
            if (res.value.bResponse) {
                var strImageID = res.value.ResponseValue[0];
                window.showModalDialog('../Clearing/frmShowImage.aspx?ImageID=' + FileType + strOurBranchID + ',' + strAccountID + ',' + strImageID + '&SessionID=' + fnGetSessionID(), +"&ClikModuleID=" + "1510", "_parent", "dialogHeight:640px;dialogWidth:862px;dialogLeft:300px;dialogTop:26px;help:no;scroll:no;status:no;edge: Raised;");
            }
            break;
        case "ID":
        case "TD":
            var strTrxRowID = SelectedRow.TrxRowID;
            var strTrxTypeID = SelectedRow.TrxTypeID;
            var strOurBranchID = SelectedRow.OurBranchID;
            var strAccountID = SelectedRow.AccountID;
            FileType = 'I';
            var res = General_frmDynamicView.GetImageID(strTrxRowID, strOurBranchID, strTrxTypeID);
            if (res.value.bResponse) {
                var strImageID = res.value.ResponseValue[0];
                window.showModalDialog('../Clearing/frmShowImage.aspx?ImageID=' + FileType + strOurBranchID + ',' + strAccountID + ',' + strImageID + '&SessionID=' + fnGetSessionID(), +"&ClikModuleID=" + "1510", "_parent", "dialogHeight:640px;dialogWidth:862px;dialogLeft:300px;dialogTop:26px;help:no;scroll:no;status:no;edge: Raised;");
            }
            break;
    }
}
function genericPopup(href, width, height, scrollbars) {
    var param = "width=" + width + ", height=" + height + ", scrollbars=" + scrollbars + ", resizable, status";
    if (CommandType != 'Unpaying') {
        return window.open(href, "", param);
    }
    else {
        CommandType = "";
        var Result = window.showModalDialog(href, "", param);
        return Result;
    }
}
function UnPay_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("253503", 'Red', false);
        return false;
    }
    if (response.value.bResponse == true) {
        if (res[0] == "300015") {
            fnShowMsg("300941", 'Blue', false);
            CommandType = "";
            return true;
        }
        else {
            fnShowMsg("253503", 'Red', false);
            return false;
        }
    }
}
function UnPay_Back(response) {
    SelIndex = SelectedIndex;
    if (SelIndex < 0 || SelIndex == null) {
        fnShowMsg("300093", "red", false);
    }
    if (response) {
        var res = General_frmDynamicView.ValidateIfItsADiscrepancy(dtGeneralView.Rows[SelIndex].TrxRowID);
        if (res.value.ResponseValue == false) {
            var res2 = General_frmDynamicView.ValidateForRepOrUnPay(dtGeneralView.Rows[SelIndex].TrxRowID);
            if (res2.value.ResponseValue == false) {
                var strReturnID = response;
                var strOurBranchID = dtGeneralView.Rows[SelIndex].OurBranchID;
                var strTrxTypeID = dtGeneralView.Rows[SelIndex].TrxTypeID;
                var strTrxRowID = dtGeneralView.Rows[SelIndex].TrxRowID;
                var strImageID = General_frmDynamicView.GetImageID(strTrxRowID, strOurBranchID, strTrxTypeID);
                strImageID = strImageID.value.ResponseValue[0];
                var strAccountID = dtGeneralView.Rows[SelIndex].AccountID;
                var strAccountTypeID = dtGeneralView.Rows[SelIndex].AccountTypeID;
                var strSerialID = dtGeneralView.Rows[SelIndex].SerialID;
                General_frmDynamicView.UnPayCheque(strTrxRowID, strImageID, strTrxTypeID, strOurBranchID, strSerialID, strReturnID, UnPay_CallBack);
                CommandType = "";

                return true;
            }
            else {
                fnShowMsg("300935", "red", false);
                return false;
            }
        }
        else {
            fnShowMsg("300939", "red", false);
            return false;
        }
    }
    IsUnpaidItem = 0;
}
function fnReAssign(response) {
    return false;
}

function fnbtnUnpayClick() {
    CommandType = 'Unpaying';
    var SelIndex;
    SelIndex = SelectedIndex;

    if (SelIndex < 0 || SelIndex == null) {
        fnShowMsg("300093", "red", false);
        CommandType = "";
        return false;
    }
    var resp = General_frmDynamicView.ValidateItsPreviousWorkingDayItem(dtGeneralView.Rows[SelIndex].TrxRowID, dtGeneralView.Rows[SelIndex].OurBranchID);
    if (resp.value.ResponseValue == false) {
        fnShowMsg("300945", "red", false);
        return false;
    }

    var res = General_frmDynamicView.ValidateIfItsADiscrepancy(dtGeneralView.Rows[SelIndex].TrxRowID);
    if (res.value.ResponseValue == false) {
        //Check if it has been unpaid again 
        var res2 = General_frmDynamicView.ValidateForRepOrUnPay(dtGeneralView.Rows[SelIndex].TrxRowID);
        if (res2.value.ResponseValue == false) {
            var ReturnReason = "";
            //           var popy = window.open('popup.aspx', 'popup_form', 'menubar=no,status=no,top=100%,left=100;')

            var popy = genericPopup('../Clearing/frmReturnReasons.aspx?&SessionID=' + fnGetSessionID(), 500, 260, true, null);
            if (fnCheckNull(popy[0]) != "") {
                var strReturnID = popy[0];
                UnPay_Back(strReturnID);
                return true
            }
            else {
                CommandType = "";
                return false;
            }
        }
    }
    else {
        fnShowMsg("300938", "red", false);
        CommandType = "";
        return false;
    }
}


function DbClickRow(sender, eventArgs) {
    var grid = sender;
    var MasterTable = grid.get_masterTableView();
    var row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
    SelectedRow = row._dataItem;
    rowIndex = parseInt(row._itemIndexHierarchical);
    var date = new Date(dtGeneralView.Rows[rowIndex].TrxDate);
    if (date < ServerDateTemp) {
        fnEnableFields("btnReverseTransaction");
    }
    else {
        fnDisableFields("btnReverseTransaction");
    }
    OnRowDblClick(SelectedRow);

}
function RowSelected(sender, eventArgs) {
    var grid = sender;
    var MasterTable = grid.get_masterTableView();
    var row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
    SelectedIndex = eventArgs.get_itemIndexHierarchical();
    SelectedRow = row._dataItem;
    rowIndex = parseInt(row._itemIndexHierarchical);
    printRowIndex = null;
    printRowIndex = rowIndex;
    if (SelectedRow.TrxTypeID == "OC" && fnGetValue("HdnIsMFOSacco") == "Allow") {
        fnEnableFields("btnReverseTransaction");
        ImageTrxRowID = SelectedIndex;

    }
    if ((dtGeneralView.Rows[rowIndex].TrxTypeID == "ID" || dtGeneralView.Rows[rowIndex].TrxTypeID == "OC" || dtGeneralView.Rows[rowIndex].TrxTypeID == "TD" || dtGeneralView.Rows[rowIndex].TrxTypeID == "TC")) {
        fnEnableFields("btnImage", "btnUnpay", "btnRepresent");
        ImageTrxRowID = SelectedIndex;
    }
    else {
        fnDisableFields("btnImage", "btnUnpay", "btnRepresent");
        ImageTrxRowID = "";
    }
    if (dtGeneralView.Rows[rowIndex].TrxTypeID == "IC") {
        fnDisableFields("btnUnpay", 'btnImage', "btnRepresent");
    }
    var strReturnCode = General_frmDynamicView.GetReturnCode(dtGeneralView.Rows[rowIndex].TrxRowID);
    if (strReturnCode != '00' || strReturnCode != '17') {
        fnDisableFields("btnUnpay");
    }
    else (strReturnCode == '00' || strReturnCode == '17')
    {
        fnDisableFields('btnRepresent');
        fnEnableFields('btnUnpay');
    }
}
function OnRowDblClick(SelectedRow) {
    if (dtGeneralView != null && dtGeneralView.Rows.length > 0 && dtGeneralView.Rows[rowIndex].trxBatchID != null) {
        var ArrParameter = new Array();
        var TagClicked = "VIEWBATCHTRX";
        ArrParameter[0] = fnGetValue('hdnOurBranchID');
        ArrParameter[1] = 0;
        ArrParameter[2] = dtGeneralView.Rows[rowIndex].trxBatchID;
        ArrParameter[3] = "";//dtGeneralView.Rows[rowIndex].TrxDate;
        ArrParameter[4] = strModuleID;
        ArrParameter[5] = dtGeneralView.Rows[rowIndex].TrxRowID;
        showModalWindow("RadWindowManager1", "../Transaction/frmCashTrxPopUp.aspx?^SessionID~" + fnGetSessionID() + "^Parameter~" + ArrParameter + "^ModuleId~" + strModuleID + "^ItemClicked~" + TagClicked, "450px", "880px", true);

        // window.showModalDialog("../Transaction/frmCashTrxPopUp.aspx?^SessionID~" + fnGetSessionID() + "^Parameter~" + ArrParameter + "^ItemClicked~" + TagClicked + "^ModuleID~" + strModuleID + "^X~" + event.clientX + "^Y~" + event.clientY, "Title", "dialogHeight:450px;dialogWidth:800px;help:no;scroll:no;status:no");

    }
}
function fnbtnRepresentClick() {
    index = SelectedIndex;
    if (index < 0 || index == null) {
        fnShowMsg("253503", "red", false);

    }
    var res = General_frmDynamicView.ValidateReturnCodeForRepresentment(dtGeneralView.Rows[index].TrxRowID);
    if (res.value.ResponseValue != false) {
        var res2 = General_frmDynamicView.ValidateForRepOrUnPay(dtGeneralView.Rows[index].TrxRowID);
        if (res2.value.ResponseValue == false) {
            var strOurBranchID = dtGeneralView.Rows[index].OurBranchID;
            var strTrxTypeID = dtGeneralView.Rows[index].TrxTypeID;
            var strTrxRowID = dtGeneralView.Rows[index].TrxRowID;
            var strImageID = General_frmDynamicView.GetImageID(strTrxRowID, strOurBranchID, strTrxTypeID);
            strImageID = strImageID.value.ResponseValue[0];
            var strAccountID = dtGeneralView.Rows[index].AccountID;
            var strAccountTypeID = dtGeneralView.Rows[index].AccountTypeID;
            var strSerialID = dtGeneralView.Rows[index].SerialID;
            General_frmDynamicView.RepresentCheque(strTrxRowID, strImageID, strTrxTypeID, strOurBranchID, strSerialID, Represent_CallBack);
            return true;
        }
        else {
            fnShowMsg("253503", "red", false);
            return false;
        }
    }
    else {
        fnShowMsg("253503", "red", false);
        return false;
    }
}

function Represent_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("253503", 'Red', false);
        return false;
    }
    if (response.value.bResponse == true) {
        if (res[0] == "300015") {
            fnShowMsg("300013", "blue", false);
        }
    }
    else {
        fnShowMsg("253503", 'Red', false);
        return false;
    }
}
function fnbtnReverseTrx() {
    if (fnGetValue("HdnIsMFOSacco") == "Allow") {
        SelIndex = ImageTrxRowID;
        var strAccountID = dtGeneralView.Rows[SelIndex].AccountID;
        var strOurBranchID = dtGeneralView.Rows[SelIndex].OurBranchID;
        var strTrxDate = dtGeneralView.Rows[SelIndex].TrxDate;
        var strTrxRowID = dtGeneralView.Rows[SelIndex].TrxRowID;
        General_frmDynamicView.ReverseOutwardCreditMFOSacco(strTrxRowID, strAccountID, strOurBranchID, strTrxDate, fnbtnReverseTrx_CallBack);
    }
    else {
        SelIndex = rowIndex;
        var strBatchID = dtGeneralView.Rows[SelIndex].trxBatchID;
        var strTrxDate = dtGeneralView.Rows[SelIndex].TrxDate;
        var strOurBranchID = dtGeneralView.Rows[SelIndex].OurBranchID;
        var strTrxBranchID = dtGeneralView.Rows[SelIndex].OurBranchID;
        window.showModalDialog("../Transaction/frmTransactionReversal.aspx?^BatchID~" + strBatchID + "^TrxDate~" + strTrxDate + "^OurBranchID~" + strOurBranchID + "^TrxBranchID~" + strTrxBranchID + "^SessionID~" + fnGetSessionID() + event.clientX + "^Y~" + event.clientY, "Title", "dialogHeight:450px;dialogWidth:800px;help:no;scroll:no;status:no");
    }
}

function fnbtnReverseTrx_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == null)
        return false;
    else {
        if (response.value.bResponse == true) {
            var startIndex = res[0].indexOf("(");
            if (startIndex == -1) {
                fnShowMsg("300013", "Blue", false, res[0]);
                fnDisableFields("btnReverseTransaction", "btnImage", "btnRepresent");
            }
            else {
                var strParam = res[0].substring(startIndex + 1, res[0].indexOf(")"));
                var MsgID = res[0].substring(0, startIndex);
                fnShowMsg(MsgID, "Blue", false, strParam, res[1]);
            }
        }
    }

}

function HideColumn(columnName) {

    var RadGrid = null;
    gridName = "RadGrid1";
    RadGrid = $find("RadGrid1");

    if (RadGrid == null) {
        for (var i = 0; i < document.forms[0].elements.length; i++) {
            var controlname = document.forms[0][i].name.toString().substring(0, document.forms[0][i].name.toString().indexOf(gridName));
            if (controlname != "") {
                controlname = controlname + gridName.toString();
                break;
            }
        }
        if (controlname != "")
            RadGrid = $find(controlname).get_masterTableView();

    }
    var mastertable = RadGrid.get_masterTableView();
    var col = mastertable.getColumnByUniqueName(columnName);
    col._owner._element.bgColor = "red";
    //if(col!=undefined  && col!=null)
    //    col.set_visible(false);



}


//function DataBound(sender, eventArgs) {
//    try {
//        onDataBound(sender, eventArgs);
//        var MasterTable = sender.get_masterTableView();
//        var length = MasterTable.get_dataItems().length;
//        for (var i = 0; i < length; i++) {
//            //debit
//            var cell = MasterTable.get_dataItems()[i].get_cell("Debit");
//            if (cell != undefined && cell != null) {
//                cell.style.color = "red";
//                cell.align = "right";
//                var val = fnGetCurRegVal(cell.textContent);
//                cell.textContent = (val == '.00' ? '' : '(' + val + ')');
//                //cell.width = "100px";
//            }
//            //credit
//            cell = MasterTable.get_dataItems()[i].get_cell("Credit");
//            if (cell != undefined && cell != null) {
//                //cell.style.color = "red";
//                cell.align = "right";
//                var val = fnGetCurRegVal(cell.textContent);
//                cell.textContent = (val == '.00' ? '' : val);
//                //cell.width = "100px";
//            }
//            //Closing
//            cell = MasterTable.get_dataItems()[i].get_cell("Closing");
//            if (cell != undefined && cell != null) {
//                //cell.style.color = "red";
//                cell.align = "right";
//                var val = fnGetCurRegVal(cell.textContent);
//                if (val.indexOf("-") > -1) {
//                    cell.style.color = "red";
//                    cell.textContent = (val == '.00' ? '' : '(' + val + ')');
//                }
//                else if (val.indexOf("(") > -1) {
//                    cell.style.color = "red";
//                    cell.align = "right";
//                    cell.textContent = (val == '.00' ? '' : val);

//                }
//                else
//                    cell.textContent = (val == '.00' ? '' : val);
//                //cell.width = "100px";
//            }

//            cell = MasterTable.get_dataItems()[i].get_cell("Balance");
//            if (cell != undefined && cell != null) {
//                //cell.style.color = "red";
//                //cell.width = "100px";
//                cell.align = "right";
//                var val = fnGetCurRegVal(cell.textContent);
//                cell.textContent = (val == '.00' ? '' : val);
//            }


//        }
//    }
//    catch (ex)
//    {
//       return false;
//    }
//}

function DataBound(sender, eventArgs) {
    try {
        onDataBound(sender, eventArgs);
        var MasterTable = sender.get_masterTableView();

        var length = MasterTable.get_dataItems().length;
        for (var i = 0; i < length; i++) {
            //debit
            var cell = MasterTable.get_dataItems()[i].get_cell("Debit");
            if (cell != undefined && cell != null) {
                cell.style.color = "red";
                cell.align = "right";
                var val = fnGetCurRegVal(cell.textContent);
                cell.textContent = (val == '.00' ? '' : '(' + val + ')');
                //cell.width = "100px";
            }
            //credit
            cell = MasterTable.get_dataItems()[i].get_cell("Credit");
            if (cell != undefined && cell != null) {
                //cell.style.color = "red";
                cell.align = "right";
                var val = fnGetCurRegVal(cell.textContent);
                cell.textContent = (val == '.00' ? '' : val);
                //cell.width = "100px";
            }
            var cell = MasterTable.get_dataItems()[i].get_cell("DebitLocal");
            if (cell != undefined && cell != null) {
                cell.style.color = "red";
                cell.align = "right";
                var val = fnGetCurRegVal(cell.textContent);
                cell.textContent = (val == '.00' ? '' : '(' + val + ')');
                //cell.width = "100px";
            }
            var cell = MasterTable.get_dataItems()[i].get_cell("DebitForeign");
            if (cell != undefined && cell != null) {
                cell.style.color = "red";
                cell.align = "right";
                var val = fnGetCurRegVal(cell.textContent);
                cell.textContent = (val == '.00' ? '' : '(' + val + ')');
                //cell.width = "100px";
            }
            //credit
            cell = MasterTable.get_dataItems()[i].get_cell("CreditLocal");
            if (cell != undefined && cell != null) {
                //cell.style.color = "red";
                cell.align = "right";
                var val = fnGetCurRegVal(cell.textContent);
                cell.textContent = (val == '.00' ? '' : val);
                //cell.width = "100px";
            }
            //credit
            cell = MasterTable.get_dataItems()[i].get_cell("CreditForeign");
            if (cell != undefined && cell != null) {
                //cell.style.color = "red";
                cell.align = "right";
                var val = fnGetCurRegVal(cell.textContent);
                cell.textContent = (val == '.00' ? '' : val);
                //cell.width = "100px";
            }
            cell = MasterTable.get_dataItems()[i].get_cell("MeanRate");
            if (cell != undefined && cell != null) {
                //cell.style.color = "red";
                cell.align = "right";
                var val = fnGetCurRegVal(cell.textContent);
                cell.textContent = (val == '.00' ? '' : val);
                //cell.width = "100px";
            }
            //Closing
            cell = MasterTable.get_dataItems()[i].get_cell("Closing");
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

            cell = MasterTable.get_dataItems()[i].get_cell("ClosingLocal");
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

            cell = MasterTable.get_dataItems()[i].get_cell("ClosingForeign");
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

            ////////////////////////////////////////////////////


            cell = MasterTable.get_dataItems()[i].get_cell("Interest");
            if (cell != undefined && cell != null) {
                cell.align = "Left";
                var val = fnGetCurRegVal_(cell.textContent);
                cell.textContent = (val == '.00' ? '' : val);
            }

            cell = MasterTable.get_dataItems()[i].get_cell("Cummulative");
            if (cell != undefined && cell != null) {
                cell.align = "Left";
                var val = fnGetCurRegVal_(cell.textContent);
                cell.textContent = (val == '.00' ? '' : val);
            }

            cell = MasterTable.get_dataItems()[i].get_cell("Balance");
            if (cell != undefined && cell != null) {
                var val = fnGetCurRegVal(cell.textContent);
                if (val.indexOf("-") > -1) {
                    cell.style.color = "red";
                    cell.align = "Left";
                    cell.textContent = (val == '.00' ? '' : '(' + val + ')');
                }
                else if (val.indexOf("(") > -1) {
                    cell.style.color = "red";
                    cell.align = "Left";
                    cell.textContent = (val == '.00' ? '' : val);

                }
                else {
                    cell.align = "Left";
                    cell.textContent = (val == '.00' ? '' : val);
                }
            }
        }
    } catch (ex) {
        return false;
    }
}

function fnGetCurRegVal_(Currency_Value) {
    return fnSetGridCurrORNum_("WebGridCurrencyEdit", Currency_Value);
}

function fnSetGridCurrORNum_(Cntrl, DBCurrOrNum) {
    if (DBCurrOrNum != undefined && DBCurrOrNum.length != 0) {
        DBCurrOrNum = DBCurrOrNum + "";
        DBCurrOrNum = DBCurrOrNum.replace(".", DotLanguage);
        var ret = DBCurrOrNum.toString();
        ret = ret + "";
        ret = ret.replace(".", DotLanguage);

        if (ret.indexOf(DotLanguage) != -1) {
            ret = ret.split(DotLanguage);
            if (ret[1].length == 6)
                return DBCurrOrNum;
            else {
                var edit = igedit_getById(Cntrl);
                edit.decimalSeparator = DotLanguage;
                if (DotLanguage == ",")
                    edit.groupSeparator = " ";
                edit.decimals = '4';
                if (DBCurrOrNum != undefined && DBCurrOrNum.length != 0)
                    edit.setValue(DBCurrOrNum);
                else
                    edit.setValue(0);
                if (edit.getText().indexOf(edit.decimalSeparator) == -1)
                    return edit.getText() + ZeroLanguage;
                else if (edit.getText().split(DotLanguage)[1].length == 1)  // code changes for page grid .30 display by ravi  
                    return edit.getText() + "0";
                else return edit.getText();
            }
        }
        else {
            var edit = igedit_getById(Cntrl);
            edit.decimalSeparator = DotLanguage;
            if (DotLanguage == ",")

                edit.groupSeparator = " ";
            if (DBCurrOrNum != undefined && DBCurrOrNum.length != 0) {
                edit.setValue(DBCurrOrNum);
            }
            else
                edit.setValue(0);
            if (edit.getText().indexOf(edit.decimalSeparator) == -1)
                return edit.getText() + ZeroLanguage;
            else if (edit.getText().split(DotLanguage)[1].length == 1)  // code changes for page grid .30 display by ravi  
                return edit.getText() + "0";
            else return edit.getText();
        }
    }
}

function fnAccountStmtXml() {
    dtPrintFormat = DSdbPrintFormat.getDSdbPrintFormat().t_print;

    var Watermark = "ACCOUNT STATEMENT";

    sb = new StringBuilder();

    for (var k = 0; k < dtPrintFormat.Rows.length; k++) {
        switch (dtPrintFormat.Rows[k].CItem != null ? dtPrintFormat.Rows[k].CItem.toUpperCase() : dtPrintFormat.Rows[k].CItem) {
            case "BRANCHNAME": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].BranchName; break;
                //case "ACCOUNTNUMBER": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].AccountID; break;
            case "NAME": dtPrintFormat.Rows[k].CItem = dtGeneralView.Rows[0].AccountName; break;
            case "FROMDATE": dtPrintFormat.Rows[k].CItem = FFormat(dtPrintFormat.Rows[k].DATEFORMAT, fnGetUIDate('dtFromDate')).split('/').join(' '); break; //fnGetUIDate('dtFromDate'); break;
            case "TODATE": dtPrintFormat.Rows[k].CItem = FFormat(dtPrintFormat.Rows[k].DATEFORMAT, fnGetUIDate('dtToDate')).split('/').join(' '); break; //fnGetUIDate('dtToDate'); break;
            case "WATERMARK": dtPrintFormat.Rows[k].CItem = Watermark; break;
        }
    }

    sb.append("<div style='width:100%; align:center; font-size:25;'><b>" + gBankName + "</b></div>");
    sb.append("<table style='width:100%;' align='left'>");
    sb.append("<tr>");
    sb.append("<td width='85%'></td><td width='15%'></td>");
    sb.append("</tr>");
    sb.append("<tr>");
    sb.append("<td>");
    PrintMyHeader(sb, 1);
    for (var m = 0; m < dtPrintFormat.Rows.length; m++) {
        if (dtPrintFormat.Rows[m].Heading1 != null && dtPrintFormat.Rows[m].Heading1 != "null" && dtPrintFormat.Rows[m].Heading1 != undefined &&
            dtPrintFormat.Rows[m].Heading1 != "undefined" && dtPrintFormat.Rows[m].Type != "Data") {
            sb.append("</table>");
            sb.append("</td>");
            sb.append("<td style='vertical-align:top; padding-top:15px;'>");
            sb.append("<div><img src='../Images/BankLogo.JPEG' style='WIDTH: 100px; HEIGHT: 110px;' /></div>");
            sb.append("</td>");
            PrintMyHeader(sb, 2);
        }
        if (dtPrintFormat.Rows[m].Type == "Data") {
            fnAccountStmtDataFill(dtPrintFormat, dtPrintFormat.Rows[m].Type, m);
        }
        else {
            fnTransbodyAccountStmt(sb, dtPrintFormat, m, "bold");
        }
    }
    docprint = AccountStmtFooter(sb);
    fnSetValue("hdnEditMode", "NONE");
    return true;
}

function fnTransbodyAccountStmt(sb, dtPrintFormat, k, bold) {
    if (dtPrintFormat.Rows[k].HItem != null)
        sb.append("<tr><td colspan=8><hr /></td> </tr> ");
    sb.append("<tr>");
    if (dtPrintFormat.Rows[k].Heading != null) {
        if (dtPrintFormat.Rows[k].Heading1 != null) {
            if (dtPrintFormat.Rows[k].Heading2 != null) {
                if (dtPrintFormat.Rows[k].Heading3 != null) {
                    sb.append("<td class='tblRows' style='font-size:" + dtPrintFormat.Rows[k].Font + ";'>" + dtPrintFormat.Rows[k].Heading + "</td>");
                    sb.append("<td class='tblRows' style='font-size:" + dtPrintFormat.Rows[k].Font + ";'>" + dtPrintFormat.Rows[k].Heading1 + "</td>");
                    sb.append("<td class='tblRows' style='font-size:" + dtPrintFormat.Rows[k].Font + ";'>" + dtPrintFormat.Rows[k].Heading2 + "</td>");
                    sb.append("<td class='tblRows' style='font-size:" + dtPrintFormat.Rows[k].Font + ";'>" + dtPrintFormat.Rows[k].Heading3 + "</td>");
                    sb.append("<td class='tblRows' style='font-size:" + dtPrintFormat.Rows[k].Font + ";'>" + dtPrintFormat.Rows[k].Heading4 + "</td>");
                    sb.append("<td class='tblRows' style='font-size:" + dtPrintFormat.Rows[k].Font + ";'>" + dtPrintFormat.Rows[k].Heading5 + "</td>");
                    sb.append("<td class='tblRows' style='font-size:" + dtPrintFormat.Rows[k].Font + ";'>" + dtPrintFormat.Rows[k].Heading6 + "</td>");
                    sb.append("<td class='tblRows' style='font-size:" + dtPrintFormat.Rows[k].Font + ";'>" + dtPrintFormat.Rows[k].Heading15 + "</td>");
                    sb.append("<td class='tblRows' style='font-size:" + dtPrintFormat.Rows[k].Font + ";'>" + dtPrintFormat.Rows[k].Heading14 + "</td>");
                }
                else {
                    var strSpace = space(dtPrintFormat.Rows[k].SuffixMaxSpace);
                    if (dtPrintFormat.Rows[k].CItem != null)
                        sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Heading + dtPrintFormat.Rows[k].CItem + strSpace + dtPrintFormat.Rows[k].Heading1 + strSpace + dtPrintFormat.Rows[k].Heading2 + "</td>");
                    else if (dtPrintFormat.Rows[k].DItem != null)
                        sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Heading + dtPrintFormat.Rows[k].DItem + strSpace + dtPrintFormat.Rows[k].Heading1 + strSpace + dtPrintFormat.Rows[k].Heading2 + "</td>");
                    else
                        sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Heading + strSpace + dtPrintFormat.Rows[k].Heading1 + strSpace + dtPrintFormat.Rows[k].Heading2 + "</td>");
                }
            }
            else if (dtPrintFormat.Rows[k].CItem != null) {
                var strSpace = space(dtPrintFormat.Rows[k].SuffixMaxSpace);
                sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Heading + dtPrintFormat.Rows[k].DItem + strSpace + dtPrintFormat.Rows[k].Heading1 + dtPrintFormat.Rows[k].CItem + "</td>");
            }
        }
        else if (dtPrintFormat.Rows[k].DItem != null)
            sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Heading + dtPrintFormat.Rows[k].DItem + "</td>");
        else if (dtPrintFormat.Rows[k].CItem != null)
            sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Heading + dtPrintFormat.Rows[k].CItem + "</td>");
        else if (dtPrintFormat.Rows[k].FItem != null)
            sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Heading + dtPrintFormat.Rows[k].FItem + "</td>");
        else if (dtPrintFormat.Rows[k].Item != null)
            sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Heading + dtPrintFormat.Rows[k].Item + "</td>");
        else
            sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Heading + "</td>");
    }
    else if (dtPrintFormat.Rows[k].HItem != null)
        sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].HItem + "</td>");
    else if (dtPrintFormat.Rows[k].CItem != null)
        sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].CItem + " </td>");
    else if (dtPrintFormat.Rows[k].FItem != null)
        sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].FItem + "</td>");
    else if (dtPrintFormat.Rows[k].Item != null)
        sb.append("<td colspan=4 style=text-indent:" + dtPrintFormat.Rows[k].space + ";font-size:" + dtPrintFormat.Rows[k].Font + ">" + dtPrintFormat.Rows[k].Item + " </td>");
    else
        sb.append("<td colspan=4 style=padding-left:" + dtPrintFormat.Rows[k].space + "px;font-size:" + dtPrintFormat.Rows[k].Font + "px;height:5px></td>");
    sb.append("</tr>");
}

function fnAccountStmtDataFill(dtPrintFormat, strType, n) {
    var j = 1;
    for (var i = 0; i < dtGeneralView.Rows.length; i++) {
        dtPrintFormat.Rows[n].Heading = j;
        dtPrintFormat.Rows[n].Heading = dtGeneralView.Rows[i].TrxDate;
        dtPrintFormat.Rows[n].Heading1 = dtGeneralView.Rows[i].ValueDate;
        dtPrintFormat.Rows[n].Heading2 = dtGeneralView.Rows[i].Particulars;
        dtPrintFormat.Rows[n].Heading3 = dtGeneralView.Rows[i].Debit;
        dtPrintFormat.Rows[n].Heading4 = dtGeneralView.Rows[i].Credit;
        dtPrintFormat.Rows[n].Heading5 = dtGeneralView.Rows[i].Closing;
        dtPrintFormat.Rows[n].Heading6 = dtGeneralView.Rows[i].OperatorID;
        dtPrintFormat.Rows[n].Heading15 = dtGeneralView.Rows[i].SerialID;
        dtPrintFormat.Rows[n].Heading14 = dtGeneralView.Rows[i].ChequeID;

        fnTransbodyAccountStmt(sb, dtPrintFormat, n, "normal");
        j++;
    }
}

function PrintMyHeader(sb, i) {
    sb.append("<table id='tbl" + i + "' style='width:100%;' >");
    sb.append("<tr>");
    if (i == 1) {
        sb.append("<td width='15%'><td width='25%'><td width='15%'><td width='25%'>");
    }
    else {
        sb.append("<td width='10%'><td width='10%'><td width='30%'><td width='10%'><td width='8%'><td width='10%'><td width='8%'><td width='6%'><td width='8%'>");
    }
    sb.append("</tr>");
    //sb.append("<tr><td colspan=4 align='center' valign='bottom'><img src='../Images/BankLogo.jpeg' style='WIDTH: 100%; HEIGHT: 60px;' valign='bottom' align='center'/></td></tr>");
    //sb.append("<tr><td colspan=1 align='center' valign='bottom'>" + PrintVersion + "</tr>");
}

function AccountStmtFooter(sb) {
    sb.append("</table>");
    var content_vlue = sb.toString();
    //var disp_setting = "toolbar=no,location=no,directories=no,menubar=no,";
    //disp_setting += "scrollbars=yes,width=725, height=600, left=0, top=0,";
    //var docprint = window.open("", "frmPrint", disp_setting);
    //docprint.document.open();
    //docprint.document.write('<html><head>');
    //docprint.document.write('<style>');
    //docprint.document.write('#t01 { width: 100%; border-collapse: collapse; }');
    //docprint.document.write('#t01 td { padding: 10px; border: 1px solid black;}');
    //docprint.document.write('</style></head>');
    //docprint.document.write('<body onLoad="self.print(false)"><center>');
    //docprint.document.write(content_vlue);
    //docprint.document.write('</center></body></html>');
    //docprint.document.close();
    //docprint.focus();

    var disp_setting = "toolbar=no,location=no,directories=no,menubar=no,";
    disp_setting += "scrollbars=yes,width=725, height=600, left=0, top=0,";
    var docprint = window.open("", "frmPrint", disp_setting);
    docprint.document.open();
    docprint.document.write('<html><head>');
    docprint.document.write('<title></title>');
    docprint.document.write('<style>');
    docprint.document.write('#tbl1 { width: 100%; }');
    docprint.document.write('#tbl2 { width: 100%; border-collapse: collapse; }');
    docprint.document.write('.tblRows { padding: 10px; border: 1px solid #d0d9d9;}');
    docprint.document.write('.tblRows td { font-size: 15px; }');
    docprint.document.write('</style></head>');
    docprint.document.write('<body onLoad="self.print(false)"><center>');
    docprint.document.write(content_vlue);
    docprint.document.write('</center></body></html>');
    docprint.document.close();
    docprint.focus();

    return docprint;
}