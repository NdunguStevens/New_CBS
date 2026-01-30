var dtLoanClosing=null;
var strRemarks=null;
var Mode=null;
var SaveToMainTable=false;

function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoanCloseOrOpening.Data_Load(UrlQueryString, fnPageLoad_CallBack);
    return false;
}
function fnPageLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(res);
    if(!document.all)
        fnDisableFields('txtLoanStatus');
    dtLoanClosing = DS_LoanClosing.getDS_LoanClosing().t_LoanClosing;                    
    fnSetValue("hdnEditMode","NONE"); 
    switch(parseInt(fnGetValue("hdnEventID")))
    {
        case 0:
            if(dtLoanClosing!=null && dtLoanClosing.Rows.length > 0)
            {
                if(fnCheckNull(dtLoanClosing.Rows[0].Operation)=="")
                {
                    fnShowMsg("446501","Red",false);
                    fnEnableFields("btnBack");                    
                    fnDisableFields("btnEdit","btnSave","btnCancel");
                    fnSetFocus("btnBack");
                    fnBindData();
                    return false;
                }
                else
                {
                    fnEnableFields("btnEdit","btnBack");                    
                    fnDisableFields("btnSave","btnCancel");
                    fnSetFocus("btnEdit");
                    fnBindData();
                    if(dtLoanClosing.Rows[0].Operation=="C")
                        gE('lblCaption').innerHTML=INIGetCaption('446505');
                    else
                        gE('lblCaption').innerHTML=INIGetCaption('446506');
                }
            }
            break;
        case 3:
            if(fnGetValue("hdnEditOperator") == fnGetValue("_OperatorID"))
            {
                fnEnableFields("btnEdit","btnBack");                    
                fnDisableFields("btnSave","btnCancel","txtRemarks");
                fnSetFocus("btnEdit");
                fnBindData();
                fnSetValue("txtRemarks",dtLoanClosing.Rows[0].Remarks);
                fnShowMsg("1010",'Red',false);
                if(dtLoanClosing.Rows[0].Operation=="C")
                    gE('lblCaption').innerHTML=INIGetCaption('446505');
                else
                    gE('lblCaption').innerHTML=INIGetCaption('446506');
            }
            else
            {
                fnShowMsg("1013",'Red',false);
                fnEnableFields("btnBack");                    
                fnDisableFields("btnEdit","btnSave","btnCancel","txtRemarks");
                fnSetFocus("btnBack");
                fnBindData();
                if(dtLoanClosing.Rows[0].Operation=="C")
                    gE('lblCaption').innerHTML=INIGetCaption('446505');
                else
                    gE('lblCaption').innerHTML=INIGetCaption('446506');
            }
            break;
    }    
}
function fnBindData()
{
    if(dtLoanClosing!=null && dtLoanClosing.Rows.length>0)
    {
        fnSetValue("txtRemarks1",dtLoanClosing.Rows[0].LoanRemarks);
        fnSetValue("txtLoanBalance",dtLoanClosing.Rows[0].LoanBalance);
        fnSetValue("txtLoanStatus",dtLoanClosing.Rows[0].LoanStatus);
        fnSetValue("txtFreezedAmount",dtLoanClosing.Rows[0].FreezedAmount);
        fnSetValue("txtClosedBy",dtLoanClosing.Rows[0].ClosedBy);
        fnSetValue("txtClosedOn",fnSetGridDate(dtLoanClosing.Rows[0].ClosedDate));
    }
}
function fnbtnCancelClick()
{
    switch(fnGetValue("hdnEditMode").toUpperCase())
    {
        case "EDIT":
            BRDialog(1, "1100", null, function (confirm) {
                if (!confirm)
                    return false;
                fnUserRights("NONE");
                if (fnGetValue("hdnSVUpdateCount") > 0)
                    fnSetValue("txtRemarks", dtLoanClosing.Rows[0].Remarks);
                else
                    fnClearTextBox("txtRemarks");
                fnDisableFields("txtRemarks", "btnSave", "btnCancel");
                fnEnableFields("btnEdit", "btnBack");
                fnClearToNormal("txtRemarks");
                fnSetFocus("btnEdit");
                fnShowMsg(null, null, false);
                fnSetValue("hdnEditMode", "NONE");
            });
                          
            break;        
    }
    return false;
}
function fnValidation()
{
    if(dtLoanClosing.Rows[0].Operation=="C")
    {
        if(parseFloat(fnGetValue("txtLoanBalance"))>0)
        {
            fnShowMsg("446502","Red",false);
            return false;
        }
        if(parseFloat(fnGetValue("txtFreezedAmount"))>0)
        {
            fnShowMsg("446503","Red",false);
            return false;
        }        
    }   
    return true;
}
function fnbtnSaveClick()
{
    fnShowMsg(null,null,false);
    fnClearToNormal("txtRemarks");
    var strRemarks=null;    
    if(fnCheckNull(fnGetValue("txtRemarks"))=="")
    {
        fnShowMsg("1405","Red",false);
        fnSetErrorColor("txtRemarks");
        fnSetFocus("txtRemarks");
        return false;
    }
    var dsLoanClosingOpening = DS_LoanClosing.getDS_LoanClosing();
    dtLoanClosing.Rows[0].AccountID=fnGetValue("hdnAccountID");
    dtLoanClosing.Rows[0].OurBranchID=fnGetValue("hdnBranchID");
    dtLoanClosing.Rows[0].LoanSeries=fnGetValue("hdnLoanSeries");
    dtLoanClosing.Rows[0].Remarks=fnGetValue("txtRemarks");
    dtLoanClosing.Rows[0].OperatedBy=fnGetValue("_OperatorID");
    
    dsLoanClosingOpening.t_LoanClosing.Rows = dtLoanClosing.Rows;
    if (fnGetValue("hdnIsSupervised") == "1") {
        BRDialog(4, null, null, function (_strRemarks) {
            strRemarks = _strRemarks;
            if (strRemarks == null)
                return false;
            fnDisableFields("btnSave");
            frmLoanCloseOrOpening.btnSaveClick(PassToAjax(dsLoanClosingOpening), fnGetValue("hdnEditMode"), strRemarks, fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnIsSupervised"), fnbtnSave_CallBack);
        });

    }
    else {
        fnDisableFields("btnSave");
        frmLoanCloseOrOpening.btnSaveClick(PassToAjax(dsLoanClosingOpening), fnGetValue("hdnEditMode"), strRemarks, fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnIsSupervised"), fnbtnSave_CallBack);
    }
    return false;     
}
function fnbtnSave_CallBack(response)          
{
    var res = GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("SAVE");          
        return false; 
    } 
    if(response.value.bResponse == true)
    {
        switch(fnGetValue("hdnEditMode").toUpperCase())
        {
           case "EDIT":
                fnSetValue("hdnEditMode","NONE");                                        
                if(fnGetValue("hdnIsSupervised")=="1")
                    fnShowMsg("1020",'blue',false);
                else
                    fnShowMsg("1021",'blue',false);
                frmLoanCloseOrOpening.RefreshData(fnGetValue('hdnBranchID'),fnGetValue('hdnAccountID'),fnGetValue('hdnLoanSeries'),fnRefreshData_CallBack);
            break; 
        }
    }
    else
         fnBtnEnable("SAVE");
}

function fnRefreshData_CallBack(response)
{
    var res = GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false);
        return false; 
    }
    eval(res);
    dtLoanClosing = DS_LoanClosing.getDS_LoanClosing().t_LoanClosing;
    switch(parseInt(fnGetValue("hdnEventID")))
    {
        case 0:
                if(dtLoanClosing!=null && dtLoanClosing.Rows.length > 0)
                {
                    SaveToMainTable=true;
                    fnEnableFields("btnEdit","btnBack");                    
                    fnDisableFields("btnSave","btnCancel","txtRemarks");
                    fnClearTextBox("txtRemarks");
                    fnSetFocus("btnEdit");
                    fnBindData();       
                    if(dtLoanClosing.Rows[0].Operation=="C")
                        gE('lblCaption').innerHTML=INIGetCaption('446505');
                    else
                        gE('lblCaption').innerHTML=INIGetCaption('446506');       
                }
                break;
        case 3:
                fnEnableFields("btnEdit","btnBack");                    
                fnDisableFields("btnSave","btnCancel","txtRemarks");
                fnSetFocus("btnEdit");
                fnBindData();     
                if(dtLoanClosing.Rows[0].Operation=="C")
                    gE('lblCaption').innerHTML=INIGetCaption('446505');
                else
                    gE('lblCaption').innerHTML=INIGetCaption('446506');                             
                break;
    }    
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

function fnUserRights(strEvent)
{
    Mode = strEvent;
    fnBtnDisable(Mode);
	frmLoanCloseOrOpening.UserRights(Mode,fnGetValue("hdnBranchID"),fnGetValue("hdnAccountID"),fnGetValue("hdnLoanSeries"),fnGetValue("hdnSVUpdateCount")==""?"0":fnGetValue("hdnSVUpdateCount"),fnRights_CallBack);
    return false;
}

function fnRights_CallBack(response)
{
    var res = GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable(Mode);         
        return false; 
    }
    if(response.value.bResponse == true)
    {
        fnSetValue("hdnIsSupervised",res);
        switch(Mode.toUpperCase())
        {
            case "EDIT":
                if(!fnValidation())
                {
                    fnBtnEnable(Mode); 
                    fnUserRights("NONE");                    
                    return false;
                }
                if(Boolean(dtLoanClosing.Rows[0].GroupLoanAccount)&& dtLoanClosing.Rows[0].Operation=="O")
                    fnShowMsg("446504","Blue",false);
                fnSetValue("hdnEditMode","EDIT");                
                fnEnableFields("txtRemarks","btnSave","btnCancel");                
                fnDisableFields("btnEdit","btnBack");
                fnSetFocus("txtRemarks");                
            break;
            case "NONE":
                fnSetValue("hdnEditMode","NONE");
            break;
        }
    }
    else
        fnBtnEnable(Mode); 
}

function fnPageUnload()
{
    if(fnGetValue("hdnEditMode").toUpperCase()=="EDIT")
        fnUserRights("NONE");
    dtLoanClosing=null;
    Mode=null;
    strRemarks=null;   
    if (SaveToMainTable == true)
    { 
      window.returnValue="ViewToCall";
    }
}