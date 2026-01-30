// JScript File
var dtLoanReversalDetail=null;
var EventID="";
function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoanReversal.Data_Load(UrlQueryString, DataLoad_CallBack);
}

function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);
    fnEnableFields("btnView");
    fnDisableFields("cboReason","txtRemarks");
}

function fnbtnViewClick()
{
    fnClearToNormal(BRtxtBranchID,BRtxtClientID,BRtxtAccountID);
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
        frmLoanReversal.btnViewClick(BRtxtBranchID.getValue(),BRtxtClientID.getValue(),BRtxtAccountID.getValue(),fnbtnView_CallBack);    
        return false;
    }
    return false;
}

function fnbtnView_CallBack(response)
{
    var dsLoanReversalDetail = GetAJAXRespVal(response);   
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("VIEW");
        return false; 
    }
    if(response.value.bResponse== true)
    {
        eval(dsLoanReversalDetail); 
        fnShowMsg(null,null,false);   
        dtLoanReversalDetail=_getTable("dt_GroupLoanReversals",dsLoanReversalDetail[0]);
        if(dtLoanReversalDetail==null)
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
        else
        {
        fnBindData();
        BRtxtBranchID.setDisable();
        BRtxtClientID.setDisable();
        BRtxtAccountID.setDisable();
        fnDisableFields('btnView',"txtLoanSeries" );
        fnEnableFields("btnEdit","btnCancel");
        fnSetFocus("btnEdit");
        }
        
    } 
    else
        fnBtnEnable("VIEW"); 
        if(response.value.ErrorCode =="455501")
        {
            BRtxtAccountID.setFocus();
            fnSetErrorColor(BRtxtAccountID);
        }      
    response = null;    
}



function fnbtnSaveClick()
{
    fnShowMsg(null,null,false);
    fnClearToNormal("txtRemarks",'cboReason');
     if (fnIsValid() == false)
       return false;
    var dsLoan=DS_LoanReversals.getDS_LoanReversals();
    dsLoan.t_GroupLoanReversals.Rows[0]=new DS_LoanReversals.DR_GroupLoanReversals();
    var drLoan=dsLoan.t_GroupLoanReversals.Rows[0];
    drLoan.OurBranchID= fnGetValue('_BranchID');       
    drLoan.ClientID = BRtxtClientID.getValue();
    drLoan.LoanAccountID = BRtxtAccountID.getValue();
    drLoan.LoanReversalReasonID = fnGetValue("cboReason");
    drLoan.Remarks=fnGetValue('txtRemarks');
    drLoan.ApplicationID=dtLoanReversalDetail.Rows[0].ApplicationID;
     drLoan.LoanSeries=dtLoanReversalDetail.Rows[0].LoanSeries;
    drLoan.ApplicationID=dtLoanReversalDetail.Rows[0].ApplicationID;
    drLoan.ReversalTypeID=dtLoanReversalDetail.Rows[0].ReversalTypeID;
    fnBtnDisable("SAVE");
    frmLoanReversal.btnSaveClick(PassToAjax(dsLoan),EventID,fnbtnSave_CallBack);
    return false;
}

function fnbtnSave_CallBack(response)
{
    var ds=GetAJAXRespVal(response);   
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("SAVE");         
        return false; 
    }
    if (response.value.bResponse)   
    {
        fnEnableDisable();
        switch(EventID.toUpperCase())
        {
          case "EDIT": 
                     fnShowMsg("1021","Blue",false);
                     fnSelectCombo("cboReason");
                     fnDisableFields("btnSave","btnCancel",'txtRemarks',"cboReason");
                    break;
        }                      
        EventID="NONE";
    }
    else
        fnBtnEnable("SAVE");
        BRtxtBranchID.setEnable();
}

function fnbtnCancelClick()
{
    if(EventID == 'EDIT')
    {
        BRDialog(1, "1100", null, function (confirm) {
            if (confirm != true)
                return false;
            fnShowMsg(null, null, false);
            EventID = "NONE";
            frmLoanReversal.UserRights(EventID, fnTrim(BRtxtBranchID.getValue()), fnTrim(BRtxtClientID.getValue()), fnTrim(BRtxtAccountID.getValue()), fnGetValue("hdnSVUpdateCount") == "" ? 0 : parseInt(fnGetValue("hdnSVUpdateCount")));
            fnClearToNormal("txtRemarks", 'cboReason');
            fnSelectCombo("cboReason");
            fnClearTextBox("txtRemarks");
            fnEnableFields('btnCancel', 'btnEdit');
            fnDisableFields('btnSave', 'btnView', "cboReason", "txtRemarks");
            fnSetFocus("btnEdit");
        });
        
    }
    else
    {
       fnEnableDisable();
       fnShowMsg(null,null,false);
       

    }
    return false;
}
function fnIsValid()
{
    fnShowMsg("");
    var Common = [new br_ctl_val("cboReason","140002","T"),
                  new br_ctl_val("txtRemarks","1405","T")];
                
    if(fnDoValidate(Common) == false)
    return false;
    return true;
} 
function fnBindData()
{
    BRtxtClientID.setValue(dtLoanReversalDetail.Rows[0].ClientID);
    BRtxtClientID.setDescription(dtLoanReversalDetail.Rows[0].ClientName);
    BRtxtAccountID.setDescription(dtLoanReversalDetail.Rows[0].AccountName);
    fnSetValue("txtLoanSeries",dtLoanReversalDetail.Rows[0].LoanSeries);
    fnSetValue("txtLoanAmount",dtLoanReversalDetail.Rows[0].LoanAmount);
    fnSetValue("txtLoanBalance",dtLoanReversalDetail.Rows[0].LoanBalance);
    fnSetValue("txtProductID",dtLoanReversalDetail.Rows[0].ProductID);
    fnSetValue("txtCurrencyID",dtLoanReversalDetail.Rows[0].CurrencyID);
    fnSetValue("txtMaturityDate",fnSetGridDate(dtLoanReversalDetail.Rows[0].MaturityDate));
    fnSetValue("txtLoanStatus",dtLoanReversalDetail.Rows[0].LoanStatus);
    fnSetValue("txtDisbursedBy",dtLoanReversalDetail.Rows[0].LastDisbursedBy);
    fnSetValue("txtLastDisbursementDate",fnSetGridDate(dtLoanReversalDetail.Rows[0].LastDisbursementDate));
    fnSetValue("txtReversalType",dtLoanReversalDetail.Rows[0].ReversalType);
    fnSetValue("txtLoanType",dtLoanReversalDetail.Rows[0].LoanType);
} 
function fnEnableDisable()
{
    fnSelectCombo("cboReason");    
    fnSetFieldsToEmptyValue("txtReversalType");
    fnClearTextBox("txtRemarks","txtLoanSeries","txtLoanAmount","txtLoanBalance","txtProductID",
    "txtProductID","txtCurrencyID","txtDisbursedBy","txtMaturityDate","txtLastDisbursementDate","txtLoanType"); 
    fnSetFieldsToEmptyValue("txtLoanStatus");
    fnSetValue(BRtxtBranchID,"","");
    fnSetValue(BRtxtClientID,"","");
    fnSetValue(BRtxtAccountID,"","");
    fnEnableFields('btnView');
    fnDisableFields('btnEdit','btnCancel');
    BRtxtBranchID.setDisable();
    BRtxtClientID.setEnable();
    BRtxtAccountID.setEnable();
    fnSetValue(BRtxtBranchID,fnGetValue("_BranchID"),fnGetValue("_BranchName"));
    BRtxtAccountID.setFocus();
}

function txtBranchID_KeyDown(oEdit,oNewText,oEvent)
{
    
if(BRtxtBranchID.IDControl_ID.Element.disabled==false)
    {
    BRtxtBranchID.setControlStatusToFalse(oNewText);
    if (oNewText== 13) 
    {   
        BRtxtBranchID.BranchID = fnTrim(BRtxtBranchID.getValue());
        BRtxtBranchID.ControlType = "BranchID";
        gE('lblMessage').innerHTML="";
        var ret = BRtxtBranchID.GetDescription();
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
        var ret =BRtxtBranchID.GetDescription();
        if(ret)        
        {           
            fnClearToNormal(BRtxtBranchID);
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
            fnShowMsg("");
        BRtxtClientID.setControlStatusToFalse(oNewText);   
        if(oNewText == 113)
        {   
            BRtxtClientID.BrModule = "ClientActiveID";               
            BRtxtClientID.F2KeyHelp();
            return false;
        }
    }
}

function txtClientID_GetDescription(oEdit,oNewText,oEvent)
{
    if(BRtxtClientID.getValue()=="")
    {
        BRtxtClientID.setDescription("");
        return false;
    }
    if(BRtxtClientID.getValue()!="")
       fnClearToNormal(BRtxtClientID);
    if (!BRtxtClientID.checkValidControl())
    {  
        BRtxtClientID.BranchID = fnTrim(BRtxtBranchID.getValue());
        BRtxtClientID.ControlType = "ClientActiveID";  
        gE('lblMessage').innerHTML="";
        var ret = BRtxtClientID.GetDescription();
        if(gE('lblMessage').innerHTML!="")  
        {
            fnSetErrorColor(BRtxtClientID);
            BRtxtClientID.setFocus();  
            fnClearImage();                
            return false;
        }
        if(ret)
        { 
            fnClearToNormal(BRtxtClientID);
            fnShowMsg(null,null,false);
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
    BRtxtAccountID.setControlStatusToFalse(oNewText);   
    if (oNewText== 13) 
    {      
        fnbtnViewClick();
    }     
    if(oNewText == 113)
    {
       fnShowMsg(null,null,false);
       var Common = [new br_ctl_val([BRtxtBranchID],"1501","T")];                 
       if(fnDoValidate(Common) == false)
            return false; 
        var advFilter=new Array();   
            advFilter[0]=   "OurBranchID=\'"+fnTrim(BRtxtBranchID.getValue())+"\'";             
        if(BRtxtClientID.getDescription()!="")
        {
            advFilter[1]=  "ClientID=\'"+fnTrim(BRtxtClientID.getValue())+"\'";
            advFilter[2]=  "LoanStatusID IN ('A' )";            
        }
        else
            advFilter[1]=  "LoanStatusID IN ('A' )";
        BRtxtAccountID.BrModule = "LoanID"; 
        var ret = BRtxtAccountID.F2KeyHelp(advFilter); 
        if(ret)
        {
            fnbtnViewClick();
        }
        return false;
       }  
    }
}
function txtAccountID_GetDescription(oEdit,oNewText,oEvent)
{
}
function fnUserRights(strEvent)
{
    EventID = strEvent;
    if(EventID.toUpperCase()=="EDIT")
    {
      if(dtLoanReversalDetail.Rows[0].LoanTypeID=="F")
      {
        fnShowMsg("455502",'Red',false);
        fnEnableFields("btnEdit");
        fnSetFocus("btnEdit");
        EventID="NONE";
        return false;
      }
    }
    fnBtnDisable(EventID);
	frmLoanReversal.UserRights(EventID,fnTrim(BRtxtBranchID.getValue()),fnTrim(BRtxtClientID.getValue()),fnTrim(BRtxtAccountID.getValue()),fnGetValue("hdnSVUpdateCount")==""?0:parseInt(fnGetValue("hdnSVUpdateCount")),fnRights_CallBack);
    return false;
}

function fnRights_CallBack(response)
{
    var res = GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable(EventID);
        EventID="NONE";
        return false; 
    }
    if (response.value.bResponse)
    {
        fnShowMsg(null,null,false);    
        switch(EventID.toUpperCase())
        {
            case "EDIT":  
                    if(!Boolean(dtLoanReversalDetail.Rows[0].AllowReversal))  
                   {
                        fnShowMsg("509210",'Red',false);
                        fnUserRights("NONE");
                        fnEnableFields("btnEdit");
                        fnSetFocus("btnEdit");
                        return false;
                   }                  
                    EventID="EDIT";
                    fnSetValue("hdnUpdateCount","2");                            
                    fnEnableFields("btnSave","btnCancel","cboReason","txtRemarks");
                    fnDisableFields('btnEdit','btnView'); 
                    fnSetFocus("cboReason");                  
                    break;    
           case "NONE":
                    fnEnableFields('btnCancel');   
                    fnDisableFields('btnSave','btnView','btnEdit');
                    EventID="NONE";
                    break;
        }
    }
    else  
    {
        fnBtnEnable(EventID);
        EventID="NONE";
    }
}
function fnPageUnload()
{
if(EventID=="EDIT" )
    	frmLoanReversal.UserRights("NONE",fnTrim(BRtxtBranchID.getValue()),fnTrim(BRtxtClientID.getValue()),fnTrim(BRtxtAccountID.getValue()),fnGetValue("hdnSVUpdateCount")==""?0:parseInt(fnGetValue("hdnSVUpdateCount")));

    EventID="NONE";  
    dtLoanReversalDetail=null;
}