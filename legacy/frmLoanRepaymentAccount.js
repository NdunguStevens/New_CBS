var dtRepaymentAccount;
var dtRepaymentAccountLocal;
var dtSystemLocalparam;
var paramGrid=null;
var Mode;
var intRows = 0;
var IsEdited = false;
var SelectedIndex = null;
function fnPageLoad() {

    var UrlQueryString = this.location.search;
    frmLoanRepaymentAccount.Data_Load(UrlQueryString, DataLoad_CallBack);
    return false;
}

function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);  
    dtRepaymentAccount = DS_LoanOptional.getDS_LoanOptional().t_RepaymentAccount;
    dtRepaymentAccountLocal = DS_LoanOptional.getDS_LoanOptional().t_RepaymentAccount;
    fnBindData(dtRepaymentAccount);
    fnSetFocus("btnEdit");
    if(fnGetValue("hdnEventID") == "3" && fnGetValue("hdnEditOperator") !=  fnGetValue("_OperatorID"))
    {
        fnShowMsg("1013", "Red", false); 
        fnDisableFields("btnEdit","btnCancel","btnSave");
        fnSetFocus("btnBack");
        return false;
    }
    else if(fnGetValue("hdnEventID") == "3" && fnGetValue("hdnEditOperator") ==  fnGetValue("_OperatorID"))
    {
        fnShowMsg("1013", "Red", false); 
        fnEnableFields("btnEdit","btnBack");
        fnDisableFields("btnSave","btnCancel");
        fnClearImage();
        fnSetFocus("btnEdit");
    }
    else if (dtRepaymentAccount != null && dtRepaymentAccount.Rows[0] != undefined &&
        dtRepaymentAccount.Rows[0] != null && dtRepaymentAccount.Rows[0].WFAppStatusID == 'DIS'
        && dtRepaymentAccount.Rows[0].WFAdvStageID == '60DISB')
    {
        fnShowMsg("7041004", "Red", false, dtRepaymentAccount.Rows[0].WFAdvStage);
        fnSetValue("hdnEditMode", "NONE");
        fnEnableFields("btnBack");
        fnDisableFields("btnEdit", "btnSave", "btnCancel");      
        return false;
    }
    else 
    {
       fnSetValue("hdnEditMode", "NONE");
       fnEnableFields("btnBack");
       fnDisableFields("btnEdit", "btnSave", "btnCancel");
       fnClearImage();      
    }
    fnSetValue("chkIsRepaymentAccount", false);
    fnSetValue("chkIsMainRepaymentAccount", false);
    fnClearTextBox("txtOrder");
    fnClearToNormal("txtOrder");
    fnDisableFields("chkIsRepaymentAccount", "chkIsMainRepaymentAccount", "txtOrder", "btnUpdate");
   
    if (dtRepaymentAccount != undefined && dtRepaymentAccount != null && dtRepaymentAccount.Rows.length > 0) {
        fnEnableFields("btnEdit");
        fnSetFocus("btnEdit");
    } else {        
        fnShowMsg("000302", "Red", false);
        fnDisableFields("btnEdit");
        fnEnableFields("btnBack");
        fnSetFocus("btnBack");
    }
}
function fnIsValid()
{

    var CountRepaymentAccount = 0
    var CountMainRepaymentAccount = 0
    var IsEdited = false;

    for (var i = 0; i < dtRepaymentAccount.Rows.length; i++) {
        if (dtRepaymentAccount.Rows[i].Applicable == 'true' ||
            dtRepaymentAccount.Rows[i].Applicable == true)
            CountRepaymentAccount++;
        if (dtRepaymentAccount.Rows[i].IsMainRepaymentAccount == 'true' ||
            dtRepaymentAccount.Rows[i].IsMainRepaymentAccount == true)
            CountMainRepaymentAccount++;

        if(dtRepaymentAccount.Rows[i].ButtonMark == 'A')
            IsEdited = true;

    }
    if (IsEdited == false)
    {
        fnShowMsg("200203", "Red", false);
        return false;
        
    }
    if (CountRepaymentAccount < 1 && (RepaymentAccountRequired == 'true' || RepaymentAccountRequired == true))
    {
        fnShowMsg("709002", "Red", false);
        return false;

    }
    else if (CountRepaymentAccount > 0 && CountMainRepaymentAccount < 1) {
        fnShowMsg("709005", "Red", false);
        return false;
    }
     return true;
}

function fnbtnSaveClick()
{
    fnShowMsg("");
    if (fnIsValid() == false)
        return false;
    var dsRepaymentAccount = DS_LoanOptionalNew.getDS_LoanOptionalNew();
    var count = 0;
    for (var i = 0; i < dtRepaymentAccount.Rows.length; i++) {

        dsRepaymentAccount.t_RepaymentAccount.Rows[count] = dtRepaymentAccount.Rows[i];
        count++;

    }
    var strRemarks=null;
    fnBtnDisable("SAVE");
    if (fnGetValue("hdnIsSupervised")=="1")
    {
        BRDialog(4, null, null, function (_strRemarks) {
            strRemarks = _strRemarks;
            if (strRemarks == null) {
                fnBtnEnable("SAVE");
                return false;
            }
            frmLoanRepaymentAccount.btnSaveClick(PassToAjax(dsRepaymentAccount), strRemarks, fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnIsSupervised"), fnbtnSave_CallBack);
        });
        
    }
    frmLoanRepaymentAccount.btnSaveClick(PassToAjax(dsRepaymentAccount), strRemarks, fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnIsSupervised"), fnbtnSave_CallBack);
    return false;
}

function fnbtnSave_CallBack(response)
{
    var res = GetAJAXRespVal(response);
    IsEdited = false;
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("SAVE"); 
        return false;
    }
    if(response.value.bResponse == true)
    {
        if (fnGetValue("hdnIsSupervised")=="1") 
        {
            fnEnableFields("btnBack");
            fnDisableFields("btnEdit","btnSave","btnCancel");
            fnShowMsg("1020","Blue",false);
            fnBindData(dtRepaymentAccount, false);
            fnSetFocus("btnBack");
        }
        else {
            fnSetValue('hdnEditMode', "ONSAVE");
            fnEnableFields("btnBack","btnEdit");
            fnDisableFields("btnSave", "btnCancel");
            IsEdited = true;
            frmLoanRepaymentAccount.GetRepaymentAccount(OurBranchID, AccountID, LoanSeries, ApplicationID, fnBind_CallBack);
        }
        fnClearTextBox("txtModifiedBy","txtModifiedOn","txtSupervisedBy","txtSupervisedOn");
    }
    else
        fnBtnEnable("SAVE");
    response=null;
    res=null;
}

function fnBind_CallBack(response)
{
    var res = GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false);
        return false;
    }
    if(response.value.bResponse == true)
    {
        eval(res);
        dtRepaymentAccount = DS_LoanOptional.getDS_LoanOptional().t_RepaymentAccount;
        dtRepaymentAccountLocal = DS_LoanOptional.getDS_LoanOptional().t_RepaymentAccount;
        fnBindData(dtRepaymentAccount);
        fnSetFocus("btnEdit");
        if (IsEdited)fnShowMsg("1021", "Blue", false);
        return false;    
    }
}

function fnbtnCancelClick()
{

    BRDialog(1, "1100", null, function (confirm) {


        if (!confirm)
            return false;
        fnEnableFields("btnEdit", "btnBack");
        fnDisableFields("btnSave", "btnCancel");
        fnUserRights("NONE");
        fnSetFocus("btnEdit");
        fnShowMsg("");
        return false;
    });
    
}


function fnBindData(dtTable) {
    intRows = 0;
    if (dtTable.Rows != undefined && dtTable.Rows != null) {
        intRows = dtTable.Rows.length;
        updateGrid(dtTable, "RadGrid1");
    }else clearGrid('RadGrid1');

}


function RowSelected(sender, eventArgs) {
    var grid = sender;
    var MasterTable = grid.get_masterTableView();
    var row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
    SelectedRow = row._dataItem;
    SelectedIndex=eventArgs.get_itemIndexHierarchical();
    OnRowSelection(SelectedRow);
    
}

function fnbtnAlterClick()
{
    fnDisableFields("btnAlter", "btnUpdate", "btnClear", "chkIsRepaymentAccount", "chkIsMainRepaymentAccount", "txtOrder");
    fnEnableFields("btnUpdate", "btnClear");
    if (gE('chkIsRepaymentAccount').checked == true) {
        fnEnableFields("chkIsRepaymentAccount", "chkIsMainRepaymentAccount", "txtOrder");
        if (gE('chkIsRepaymentAccount').checked == true)      
            fnDisableFields("txtOrder");
        else
            fnEnableFields("txtOrder");
    }
    else
        fnEnableFields("chkIsRepaymentAccount");
    fnchkIsMainRepaymentAccount();
}

function fnIsUpdateValid()
{
    if (gE('chkIsRepaymentAccount').checked == true) {
        var order = fnGetValue('txtOrder');
        if (order == undefined || order == null || order == "") {
            fnShowMsg("7041001", "Red", false);            
            return false;
        }

        for (var i = 0; i < dtRepaymentAccount.Rows.length; i++) {
            if (i != parseInt(SelectedIndex) && gE('chkIsMainRepaymentAccount').checked == true &&
                (dtRepaymentAccount.Rows[i].IsMainRepaymentAccount == "true" ||
                dtRepaymentAccount.Rows[i].IsMainRepaymentAccount == true)) {
                fnShowMsg("7041003", "Red", false);                
                return false;
            }
            if (i != SelectedIndex && parseInt(fnGetValue('txtOrder')) == parseInt(dtRepaymentAccount.Rows[i].RecoveryOrder)) {
                fnShowMsg("7041002", "Red", false);
                return false;
            }
        }

    }

    return true
}

function fnbtnUpdateClick() {
    if (dtRepaymentAccount.Rows[SelectedIndex] != undefined && dtRepaymentAccount.Rows[SelectedIndex] != null) {
        if (fnIsUpdateValid() == false)
            return false;
        if (dtRepaymentAccountLocal.Rows[SelectedIndex].Applicable == 'true' ||
        dtRepaymentAccountLocal.Rows[SelectedIndex].Applicable == true) {
            dtRepaymentAccount.Rows[SelectedIndex].ModifiedBy = fnGetValue('_OperatorID');
            dtRepaymentAccount.Rows[SelectedIndex].UpdateCount = parseInt(dtRepaymentAccountLocal.Rows[SelectedIndex].UpdateCount) + 1
        }
        else {
            dtRepaymentAccount.Rows[SelectedIndex].CreatedBy = fnGetValue('_OperatorID');
            dtRepaymentAccount.Rows[SelectedIndex].UpdateCount = 2;
        }
        dtRepaymentAccount.Rows[SelectedIndex].Applicable = fnGetValue('chkIsRepaymentAccount');
        dtRepaymentAccount.Rows[SelectedIndex].IsMainRepaymentAccount = fnGetValue('chkIsMainRepaymentAccount');     
        dtRepaymentAccount.Rows[SelectedIndex].RecoveryOrder = parseInt(fnGetValue('txtOrder'));
        dtRepaymentAccount.Rows[SelectedIndex].ApplicationID = ApplicationID;
        dtRepaymentAccount.Rows[SelectedIndex].AccountID = AccountID;
        dtRepaymentAccount.Rows[SelectedIndex].LoanSeries = LoanSeries;
        dtRepaymentAccount.Rows[SelectedIndex].OurBranchID = OurBranchID;
        dtRepaymentAccount.Rows[SelectedIndex].ButtonMark = 'A';
        fnSetValue("chkIsRepaymentAccount", false);
        fnSetValue("chkIsMainRepaymentAccount", false);
        fnClearTextBox("txtOrder");
        fnClearToNormal("txtOrder");
        fnDisableFields("btnAlter", "btnUpdate", "btnClear", "chkIsRepaymentAccount", "chkIsMainRepaymentAccount", "txtOrder");
        fnBindData(dtRepaymentAccount);

    }
}
function fnbtnClearClick()
{
    BRDialog(1, "1100", null, function (confirm) {
        if (confirm == true) {
            fnSetValue("chkIsRepaymentAccount", false);
            fnSetValue("chkIsMainRepaymentAccount", false);
            fnClearTextBox("txtOrder");
            fnClearToNormal("txtOrder");
            fnDisableFields("btnAlter", "btnUpdate", "btnClear", "chkIsRepaymentAccount", "chkIsMainRepaymentAccount", "txtOrder");
        }
    });
  

}

function fnchkIsRepaymentAccountClick() {

    if (gE('chkIsRepaymentAccount').checked == true) {
        fnEnableFields("chkIsRepaymentAccount", "chkIsMainRepaymentAccount", "txtOrder");
    }
    else {

        fnSetValue("chkIsMainRepaymentAccount", false);
        fnClearTextBox("txtOrder");
        fnClearToNormal("txtOrder");
        fnDisableFields("chkIsMainRepaymentAccount", "txtOrder");
    }

}

function fnchkIsMainRepaymentAccount()
{

    if (gE('chkIsMainRepaymentAccount').checked == true) {
        fnSetValue("txtOrder", "1");
        fnDisableFields("txtOrder");
    }
    else {
        fnEnableFields("txtOrder");
    }


}
function OnRowSelection(SelectedRow) {
    if (dtRepaymentAccount != null && dtRepaymentAccount.Rows.length > 0) {
        fnSetValue("chkIsRepaymentAccount", dtRepaymentAccount.Rows[SelectedIndex].Applicable);
        fnSetValue("chkIsMainRepaymentAccount", dtRepaymentAccount.Rows[SelectedIndex].IsMainRepaymentAccount);
        fnSetValue("txtOrder", dtRepaymentAccount.Rows[SelectedIndex].RecoveryOrder);
        fnSetValue('txtModifiedBy', fnCheckNull(SelectedRow.ModifiedBy));
        fnSetValue('txtModifiedOn', fnSetGridDate(SelectedRow.ModifiedOn));
        fnSetValue('txtSupervisedBy', fnCheckNull(SelectedRow.SupervisedBy));
        fnSetValue('txtSupervisedOn', fnSetGridDate(SelectedRow.SupervisedOn));
        if (fnGetValue('hdnEditMode') == 'EDIT')
        {
            fnDisableFields("btnAlter", "btnUpdate", "btnClear");   
            fnEnableFields("btnAlter");
        }

    }
}


function fnUserRights(strEvent)
{
    Mode = strEvent;
    fnBtnDisable(Mode);
    frmLoanRepaymentAccount.UserRights(Mode, OurBranchID, AccountID, LoanSeries, ApplicationID, fnGetValue("_BankID"), fnGetValue("hdnSVUpdateCount"), fnRights_CallBack);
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
    if (response.value.bResponse == true)
    {
        fnSetValue("hdnIsSupervised",res);
        switch(Mode.toUpperCase())
        {
            case "EDIT":
                fnSetValue('hdnEditMode','EDIT'); 
                fnDisableFields("btnEdit","btnBack");
                fnEnableFields("btnSave", "btnCancel");
                fnBindData(dtRepaymentAccountLocal);
               
               
                break;
            break;
            case "NONE":
                fnSetValue('hdnEditMode', 'NONE');
                fnSetValue("chkIsRepaymentAccount", false);
                fnSetValue("chkIsMainRepaymentAccount", false);
                fnClearTextBox("txtOrder");
                fnClearToNormal("txtOrder");
                fnDisableFields("btnAlter", "btnUpdate", "btnClear", "chkIsRepaymentAccount", "chkIsMainRepaymentAccount", "txtOrder");
                fnBindData(dtRepaymentAccountLocal);
            break;
        }
    }
    else
    fnBtnEnable(Mode);
}

function fnPageUnLoad()
{
    if(fnGetValue('hdnEditMode').toUpperCase() == "EDIT")
        fnUserRights("NONE");
    dtSystemParam=null;
    dtSystemLocalparam=null;
    paramGrid=null;
    return false;
}

