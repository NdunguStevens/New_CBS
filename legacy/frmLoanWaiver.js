//Developed by Master Joseph April 2014
var dtTransaction;
var dsTransaction=null;
var dsLoanWaiver=null;
var dtLoanWaiver;
var dtBHSLNWaiver;
var grid;  
var Lgrid;
var intRows = 0;
function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoanWaiver.Data_Load(UrlQueryString, DataLoad_CallBack);
}

function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);
    if(!IsTrxAllow)    
    {        
        fnShowMsg("517003",'Red',false);       
        return false;
    }
    dtLoanWaiver=DS_LoanWaiver.getDS_LoanWaiver().t_LoanWaiver;
    columns = dtLoanWaiver.Columns;
    dsLoanWaiver=DS_LoanWaiver.getDS_LoanWaiver();
    dsTransaction=DS_Transactions.getDS_Transactions();
    fnEnableFields("btnView");  
    fnSetValue("hdnAddMode","NONE");  
}

function fnbtnViewClick()
{
    fnClearToNormal(BRtxtBranchID,BRtxtAccountID,BRtxtClientID);
    var Common = [new br_ctl_val([BRtxtBranchID],"1501","T")];                 
    if(fnDoValidate(Common) == false)
            return false;  
    if(fnTrim(BRtxtAccountID.getValue())=="")
    {
        fnShowMsg('1520','red',false); 
        fnSetErrorColor(BRtxtAccountID);
        BRtxtAccountID.setFocus();
        return false;
    }
    else   
    {
        fnBtnDisable("VIEW");  
        frmLoanWaiver.btnViewClick(BRtxtBranchID.getValue(),BRtxtAccountID.getValue(),fnbtnView_CallBack);    
        return false;
    }
    return false;
} 
 
function fnbtnView_CallBack(response)
{
    var ds = GetAJAXRespVal(response);  
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("VIEW");           
        return false; 
    } 
    if(response.value.bResponse)
    {
        eval(ds); 
        fnShowMsg(null,null,false);   
        dtBHSLNWaiver=_getTable("dt_BHSLoanWaiver",ds[1]);
        dtLoanWaiver = _getTable("dt_LoanWaiver", ds[1]);
       
        if (dtBHSLNWaiver == undefined || dtBHSLNWaiver == null || dtBHSLNWaiver.Rows.length == 0
            || dtLoanWaiver == undefined || dtLoanWaiver == null || dtLoanWaiver.Rows.length == 0)
        {           
            fnDisableFields('btnView');
            BRtxtBranchID.setDisable();
            BRtxtClientID.setDisable();
            BRtxtAccountID.setDisable();
            fnShowMsg('1011','red',false);
            fnEnableFields("btnCancel");
            fnSetFocus('btnCancel');
            return false;
        }
        intRows = dtLoanWaiver.Rows.length;
        dtLoanWaiver.Columns = columns;
        fnBindData();
        fnBindGrid();
        BRtxtBranchID.setDisable();
        BRtxtClientID.setDisable();
        BRtxtAccountID.setDisable(); 
        fnDisableFields("btnView"); 
        fnEnableFields('btnAdd','btnCancel');
        fnSetFocus('btnAdd');              
    } 
    else
    {
        BRtxtAccountID.setFocus();
        fnSetErrorColor(BRtxtAccountID);
        fnBtnEnable("VIEW"); 
    }
    response = null;    
}

function fnbtnGenerateClick() 
{
    fnShowMsg("");
    dsLoanWaiver.t_LoanWaiver=dtLoanWaiver;
    fnBtnDisable("GENERATE");
    frmLoanWaiver.btnGenerateClick(BRtxtBranchID.getValue(),BRtxtAccountID.getValue(),fnGetValue("txtLoanSeries"),PassToAjax(dsLoanWaiver),fnbtnGenerate_Callback);
    return false;
}

function fnbtnGenerate_Callback(response)
{
    var ds = GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("GENERATE");          
        return false; 
    }
    if(response.value.bResponse == true)
    {
        dtTransaction=_getTable("dt_Transactions",ds[0]);
        if(dtTransaction!=null)
            dsTransaction.t_Transactions.Rows=dtTransaction.Rows;
        fnNegative();
        fnBindTrxGrid();
        fnDisableFields('btnGenerate','txtRemarks');
        fnEnableFields('btnSave','btnCancel');
        fnSetFocus('btnSave');
    }  
    else
        fnBtnEnable("GENERATE");  
}

function fnbtnSaveClick()
{ 
    if(dtTransaction==null)
    {
        fnShowMsg('455001','red',false);
        fnSetFocus('btnCancel');
        return false;
    }
    dsLoanWaiver.t_BHSLoanWaiver=dtBHSLNWaiver;
    dsLoanWaiver.t_LoanWaiver=dtLoanWaiver;
    for(var i=0;i<dtTransaction.Rows.length;i++)
    {
        if(dtTransaction.Rows[i].LocalAmount.substring(0,1) == "(")
        {
            var strLocalAmt = dtTransaction.Rows[i].LocalAmount.substring(1,dtTransaction.Rows[i].LocalAmount.length - 1);
            dtTransaction.Rows[i].LocalAmount = '-' + strLocalAmt;
        }
    }
    fnBtnDisable("SAVE");
    frmLoanWaiver.btnSaveClick(PassToAjax(dsLoanWaiver),PassToAjax(dsTransaction),fnGetValue("hdnAddMode"),fnGetValue("txtRemarks"),fnGetValue("hdnIsSupervised"),fnbtnSave_CallBack);    
    return false;
}

function fnbtnSave_CallBack(response)
{
    var res = GetAJAXRespVal(response);  
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("SAVE");    
        fnSetFocus("btnCancel");      
        return false; 
    } 
    if (response.value.bResponse)
    {
        switch(fnGetValue("hdnAddMode").toUpperCase())
        {                 
            case "ADD":
                if (fnGetValue("hdnIsSupervised") == "1")
                    fnShowMsg('1020', 'blue', false, res);
                else
                    fnShowMsg('1021', 'blue', false);
                       break;         
        }
        fnEnableDisable();            
    }
    else
    {
        fnBtnEnable("SAVE");
        fnSetFocus("btnCancel");    
    }
}



function txtBranchID_KeyDown(oEdit,oNewText,oEvent)
{    
    if(BRtxtBranchID.IDControl_ID.Element.disabled == false)
    {
        BRtxtBranchID.setControlStatusToFalse(oNewText);
        if (oNewText== 13) 
        {   
            BRtxtBranchID.BranchID = fnTrim(BRtxtBranchID.getValue());
            BRtxtBranchID.ControlType = "BranchID";        
            gE('lblMessage').innerHTML="";
            var ret =  BRtxtBranchID.GetDescription();
            if(gE('lblMessage').innerHTML!="")  
            {
                fnSetErrorColor(BRtxtBranchID);
                BRtxtBranchID.setFocus();
                fnClearImage();
                return false;
            }
            if(BRtxtBranchID.getDescription()=="")
            {
                fnSetErrorColor(BRtxtBranchID);
                fnShowMsg('1501','red',false);
                BRtxtBranchID.setFocus();
                return false;
            }
            BRtxtClientID.setFocus();
            return false;
        }
        if(oNewText == 113)
        {
            fnSetMessage("");
            BRtxtBranchID.BrModule = "BranchID";
            BRtxtBranchID.F2KeyHelp();
            return false;
        }        
     }
}

function txtBranchID_GetDescription(oEdit,oNewText,oEvent)
{
    if(fnTrim(BRtxtBranchID.getValue())=="")
    {
        BRtxtBranchID.setDescription("");
        return false ;  
    }
    if (!BRtxtBranchID.checkValidControl())
    { 
        BRtxtBranchID.BranchID = fnTrim(BRtxtBranchID.getValue());
        BRtxtBranchID.ControlType = "BranchID";            
        gE('lblMessage').innerHTML="";
        var ret =  BRtxtBranchID.GetDescription();
        if(gE('lblMessage').innerHTML!="")  
        {
            fnSetErrorColor(BRtxtBranchID);
            BRtxtBranchID.setFocus();  
            fnClearImage();                
            return false;
        }    
        if(ret)
        {           
            fnShowMsg(null,null,false);
        }
        else
        {
            fnSetErrorColor(BRtxtBranchID);
            fnShowMsg('1501','red',false);           
            BRtxtBranchID.setFocus();
            return false;
        }              
    }          
}

function txtClientID_KeyDown(oEdit,oNewText,oEvent)
{    
    if(BRtxtClientID.IDControl_ID.Element.disabled==false)
    {
        if(BRtxtClientID.getValue()!="")
            fnShowMsg(null,null,false); 
        BRtxtClientID.setControlStatusToFalse(oNewText);    
        if(oNewText == 113)
        {   
            if(BRtxtBranchID.getDescription()=="")
            {
                fnSetErrorColor(BRtxtBranchID);
                fnShowMsg('1501','red',false);
                BRtxtClientID.setValue("");
                BRtxtBranchID.setFocus();
                return false;
            }
            BRtxtClientID.BrModule = "ClientAccountID";
            var AdvFilterArr = new Array();       
            AdvFilterArr[0] = "ProductTypeID = \'LN\'"; 
            AdvFilterArr[1] = "OurBranchID=\'"+ BRtxtBranchID.getValue()+"\'";
            BRtxtClientID.F2KeyHelp(AdvFilterArr);
            return false;
        }
    }
}

function txtClientID_GetDescription(oEdit,oNewText,oEvent)
{
    if(fnTrim(BRtxtClientID.getValue())=="")
    {
        BRtxtClientID.setDescription("");
        return false;
    }
    if(fnTrim(BRtxtClientID.getValue())!="")
        fnClearToNormal(BRtxtClientID);
    else
        BRtxtClientID.setDescription("");
    if (!BRtxtClientID.checkValidControl())
    {
        BRtxtClientID.BranchID = fnTrim(BRtxtBranchID.getValue());
        BRtxtClientID.ControlType = "ClientAccountID";
        var AdvFilterArr = new Array();       
        AdvFilterArr[0] = "ProductTypeID = \'LN\'";   
        AdvFilterArr[1] = "OurBranchID=\'"+ BRtxtBranchID.getValue()+"\'"; 
        gE('lblMessage').innerHTML="";
        var ret = BRtxtClientID.GetDescription(AdvFilterArr);
        if(gE('lblMessage').innerHTML!="")  
        {
            fnSetErrorColor(BRtxtClientID);
            BRtxtClientID.setFocus();  
            fnClearImage();                
            return false;
        }
        if(ret)
        {
            fnShowMsg("");
        }
        else
        {
            fnSetErrorColor(BRtxtClientID);
            fnShowMsg('1595','red',false);
            BRtxtClientID.setFocus();
        }
    }       
}

function txtAccountID_KeyDown(oEdit,oNewText,oEvent)
{    
    if(BRtxtAccountID.IDControl_ID.Element.disabled==false)
    {
        if(BRtxtAccountID.getValue()=="")
            BRtxtAccountID.setDescription("");
        BRtxtAccountID.setControlStatusToFalse(oNewText);   
        if(oNewText == 113)
        {
           fnShowMsg(null,null,false);
           var Common = [new br_ctl_val([BRtxtBranchID],"1501","T")];                     
           if(fnDoValidate(Common) == false)
                return false; 
            var advFilter=new Array();
                advFilter[0]=   "OurBranchID=\'"+fnTrim(BRtxtBranchID.getValue())+"\'";
                advFilter[1]=  "LoanStatusID IN('A','R','S','N')";
            if(BRtxtClientID.getDescription()!="")
                advFilter[2]=  "ClientID=\'"+fnTrim(BRtxtClientID.getValue())+"\'";
            BRtxtAccountID.BrModule = "LoanID";
            BRtxtAccountID.F2KeyHelp(advFilter);   
            if(BRtxtAccountID.IsValid)
                fnbtnViewClick();            
        }
   }
}
function txtAccountID_GetDescription(oEdit,oNewText,oEvent)
{
}
 
function fnBindData()
{
    BRtxtClientID.setValue(dtBHSLNWaiver.Rows[0].ClientID);
    BRtxtClientID.setDescription(dtBHSLNWaiver.Rows[0].ClientName);
    BRtxtAccountID.setDescription(dtBHSLNWaiver.Rows[0].AccountName);
    fnSetValue("txtLoanSeries",dtBHSLNWaiver.Rows[0].LoanSeries);
    fnSetValue("txtLoanAmount",fnGetCurRegVal(dtBHSLNWaiver.Rows[0].LoanAmount));
    fnSetValue("txtLoanBalance",fnGetCurRegVal(dtBHSLNWaiver.Rows[0].LoanBalance));
    fnSetValue("txtProductID",dtBHSLNWaiver.Rows[0].ProductID);
    fnSetValue("txtCurrencyID",dtBHSLNWaiver.Rows[0].CurrencyID);
    fnSetValue("txtMaturityDate",fnSetGridDate(dtBHSLNWaiver.Rows[0].MaturityDate));
    fnSetValue("txtArrearDays",dtBHSLNWaiver.Rows[0].DaysArrears);
    fnSetValue("txtRiskClassification",dtBHSLNWaiver.Rows[0].RiskClassification);
}

function fnBindGrid() {
    updateGrid(dtLoanWaiver, "RadGrid1");
    //grid = new BRTable("LoanWaiver");
   // var gridView = [["Component","450"],["Amount","360"]];
   // grid.SetData(dtLoanWaiver,gridView);
   // gE("DivGrid").style.width = screen.width - ( screen.width * 17 ) / 100;
   // grid.EnableSelection(true);
   // gE("DivGrid").innerHTML=grid; 
   // grid.SetSelection(0);   
}

function fnBindTrxGrid() {
    updateGrid(dsTransaction.t_Transactions, "RadGrid2");
    //Lgrid = new BRTable("LoanWrite");
    //var gridView = [["AccountType","85"],["AccountID","110"],["Name","205"],["TrxDescription","190"],["TrxType","50"],["Amount","100"],["LocalAmount","120"]];
   // Lgrid.SetData(dsTransaction.t_Transactions,gridView);
    //gE("DivTrx").style.width = screen.width - ( screen.width * 17 ) / 100;
    //Lgrid.EnableSelection(true);
   // gE("DivTrx").innerHTML=Lgrid; 
    //Lgrid.SetSelection(0);   
}

function fnEnableDisable()
{
    fnSetValue("hdnAddMode","NONE");  
    fnDisableFields('btnGenerate','btnAdd','btnSave','btnCancel');
    fnSetValue(BRtxtBranchID,"","");
    fnSetValue(BRtxtClientID,"","");
    fnSetValue(BRtxtAccountID,"","");
    fnClearTextBox("txtRemarks","txtLoanSeries","txtLoanAmount","txtLoanBalance","txtProductID","txtCurrencyID","txtMaturityDate","txtArrearDays","txtRiskClassification");
    //gE("DivGrid").innerHTML=""; 
    // gE("DivTrx").innerHTML="";
    dtLoanWaiver.Rows.length = 0;
    dsTransaction.t_Transactions.Rows.length = 0;
    updateGrid(dtLoanWaiver, "RadGrid1");
    updateGrid(dsTransaction.t_Transactions, "RadGrid2")
    fnEnableFields('btnView');
    if(fnGetValue("hdnIsHeadOffice") == "True")
    {
        BRtxtBranchID.setEnable();
    }
    else
    {
        BRtxtBranchID.setDisable(); 
    }
    BRtxtClientID.setEnable();
    BRtxtAccountID.setEnable();
    fnSetValue(BRtxtBranchID,fnGetValue('_BranchID'),fnGetValue('_BranchName'));
    BRtxtAccountID.setFocus();
}

function fnChkRemarkLength(mEvent)
{
    var strReason=fnGetValue('txtRemarks');
    if(strReason.length >= 255)
    {
        if(document.all)
        {
            if(window.event.keyCode==8 || window.event.keyCode==9 || window.event.keyCode==35 || window.event.keyCode==36 ||window.event.keyCode==37 || window.event.keyCode==39 || window.event.keyCode==46)
                return false;
            else
                window.event.returnValue = false;
            //window.event.keyCode="";
        }
        else if(!(mEvent.which==8 || mEvent.which==9 || mEvent.which==35 || mEvent.which==36 || mEvent.which==37 || mEvent.which==39 || mEvent.which==46))
        {
           mEvent.preventDefault();  
           return false; 
        } 
    }        
}

function fnNegative()
{
    for(var i=0;i<dtTransaction.Rows.length;i++)
    {
        if(dtTransaction.Rows[i].LocalAmount.indexOf('-')!=-1)        
        {
             dtTransaction.Rows[i].LocalAmount = "(" + (dtTransaction.Rows[i].LocalAmount) *(-1) + ")";
        }
        dtTransaction.Rows[i].LocalAmount = fnGetCurRegVal(dtTransaction.Rows[i].LocalAmount);
    }
}

function fnUserRights(strEvent) 
{
    Mode = strEvent;
    if(!IsTrxAllow)
    { 
        fnShowMsg("517003","Red",false);
        fnEnableFields("btnCancel");
        fnSetFocus("btnCancel");
        return false;
    }
    fnBtnDisable(Mode);
	frmLoanWaiver.UserRights(Mode,fnTrim(BRtxtBranchID.getValue()),fnTrim(BRtxtAccountID.getValue()),fnGetValue("txtLoanSeries"),fnRights_CallBack);
    return false;
}

function fnRights_CallBack(response)    
{
    var res=GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable(Mode);
        return false; 
    }
    if(response.value.bResponse == true)
    {
        fnSetValue("hdnIsSupervised", res);
        switch(Mode.toUpperCase())
        {
            case "ADD":
                    fnShowMsg("");
                    fnEnableFields("btnCancel",'btnGenerate',"txtRemarks");
                    fnDisableFields("btnAdd","btnView","btnSave");
                    fnSetFocus("txtRemarks");
                    fnSetValue('hdnAddMode', 'ADD');
                    ActivateGridColumns(true);
            break;  
            case "NONE":
                fnSetValue("hdnAddMode","NONE"); 
            break;
        }
    }
    else
        fnBtnEnable(Mode);
} 


function fnbtnCancelClick()
{
    switch(fnGetValue("hdnAddMode").toUpperCase())
    {
        case "ADD":
            BRDialog(1, "1100", null, function (confirm) {
                if (confirm) {
                    fnUserRights("NONE");
                    fnEnableDisable();
                    fnShowMsg(null, null, false);
                    return false;
                }
                return false;
            });
             
                break;
         case "NONE":   
                fnUserRights("NONE");
                fnEnableDisable();
                fnShowMsg(null,null,false); 
                return false; 
                break;
    }
}

function fnpageUnload()  
{
    if(fnGetValue("hdnAddMode").toUpperCase()=="ADD")
        fnUserRights("NONE"); 
    dtTransaction=null;
    dsTransaction=null;
    dsLoanWaiver=null;
    dtLoanWaiver=null;
    dtBHSLNWaiver=null;
    grid=null;
    Lgrid=null;    
}

function TopRowSelected1(sender, eventArgs) {
    grid = sender;
    MasterTable = grid.get_masterTableView();

    if (eventArgs._itemIndexHierarchical == 0) {
        OnRowSelection1(MasterTable._dataSource[0]);
        //row = MasterTable.get_dataItems()[0];
        //row.set_selected(true);
    }
    else {
        OnRowSelection1(MasterTable._dataSource[0]);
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


function OnRowSelection1(SelectedRow) {
    if (dtTransaction != null && dtTransaction.Rows.length > 0) {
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

//        if (gE('btnAlter').isDisabled == false) {
//            fnSetFocus("btnAlter");
//        }
//        for (var k = 0; k < dtTransactionLocal.Rows.length; k++) {
//            index = 0;
//            if (dtClientBank.Rows[k] || dtTransactionLocal.Rows[k]) {
//                if (SelectedRow.ClientID == dtTransactionLocal.Rows[k].ClientID) {
//                    index = k;
//                    return false;
//                }
//            }
//        }
    }
}
function BindGrid1(dtTransactionLocal) {
    updateGrid(dtTransactionLocal, "RadGrid1");
    OnRowSelection1(MasterTable._dataSource[0]);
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


function OnRowSelection(SelectedRow) {
    if (dtLoanWaiver != null && dtLoanWaiver.Rows.length > 0) {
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

//        if (gE('btnAlter').isDisabled == false) {
//            fnSetFocus("btnAlter");
//        }
//        for (var k = 0; k < dtLoanWaiver.Rows.length; k++) {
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
//Added by Joseph 
function ActivateGridColumns(Active) {
    var intRowIndex = 0;
    var sender = $find('RadGrid1');
    var defaultAmt = 0;
    for (var intR = 0; intR < intRows; intR++) {
        if (Active == true) {
            sender.get_masterTableView().get_dataItems()[intR].get_cell('WaiverAmount').innerHTML = "<SPAN enabled><INPUT enabled id=\'txtDynamic" + intR + sender.get_masterTableView()._data._columnsData[4].DataField + "\' type=text onkeydown=fnNumericCheckNew(event); onblur=ValueChanged(" + intR + ",'" + sender.get_masterTableView()._dataSource[intR].ComponentID + "','" + sender.get_masterTableView()._data._columnsData[4].DataField + "');></SPAN>";
            document.getElementById("txtDynamic" + intR + sender.get_masterTableView()._data._columnsData[4].DataField).value = parseFloat(sender.get_masterTableView()._dataSource[intR].WaiverAmount == undefined ? "0" : sender.get_masterTableView()._dataSource[intR].WaiverAmount);

        }
    }
}
  function DataBound(sender, eventArgs) {
    try {
        //cboReportCurrencyChange();

        onDataBound(sender, eventArgs);
        var MasterTable = sender.get_masterTableView();

        var length = MasterTable.get_dataItems().length;

        for (var i = 0; i < length; i++) {
            //Waiver
            cell = MasterTable.get_dataItems()[i].get_cell("WaiverAmount");
            if (cell != undefined && cell != null) {
                //cell.style.color = "red";
                var WaiverAmount = parseFloat(replaceBlank(cell.textContent));// 
              WaiverAmount = WaiverAmount ? WaiverAmount : 0;
            }
           
        }
    } catch (ex) {
        return false;
    }
  }

  function fnNumericCheckNew(e) {
      if (document.all) {
          keyCode = event.keyCode;
          e = window.event;
      }
      else {
          keyCode = e.which;
      }

      if (keyCode == 9 || (keyCode > 32 && keyCode < 41) || (keyCode > 44 && keyCode < 47) || (keyCode == 8 || keyCode == 13) || keyCode == 110 || keyCode == 190) {
          return true;
      }
      else if ((e.shiftKey == false && (keyCode > 47 && keyCode < 58)) || (keyCode > 95 && keyCode < 106)) {
          return true;
      }
      else {
          if (document.all)
              window.event.returnValue = false;
          return false;
      }
  }
  function ValueChanged(rowid, ComponentID, Column) {
      fnShowMsg("",false);
      var txt = document.getElementById("txtDynamic" + rowid + Column).value;
      for (var intCheck = 0; intCheck < dtLoanWaiver.Rows.length; intCheck++) {
          if (dtLoanWaiver.Rows[intCheck].ComponentID == ComponentID) {
              if (parseFloat(dtLoanWaiver.Rows[intCheck].ActualAmount) >= parseFloat(txt)) {
                  dtLoanWaiver.Rows[intCheck].WaiverAmount = txt;
                  fnEnableFields("btnGenerate", "btnSave");
              }
              else {
                  fnShowMsg("518012", 'Red', false);
                  fnDisableFields("btnGenerate", "btnSave");
                  return;
              }
           }
      }
  }