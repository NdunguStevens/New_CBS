var dtAccInsurance = null;
var dtBhsInsurance;
var Mode;
var direction;

function fnPageLoad() {
    
    var UrlQueryString = this.location.search;
    frmAccountInsurance.Data_Load(UrlQueryString, fnPageLoad_CallBack);
    return false;
}

function fnPageLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(res);

    fnDisableCtrls(true);
    fnEnableFields("txtPolicyNo");
    fnDisableFields("btnAdd","btnEdit","btnDelete","btnSave","btnCancel","btnPrev","btnNext");
    fnEnableFields("btnView","btnBack");
    fnClearDate("txtLastPremiumPaidDate","txtPolicyDate","txtPolicyExpiryDate");
    fnDisableFields("cboPremiumType","cboPremiumFrquency","txtTotalPolicyAmount","txtLoanAmount","txtCreatedBy","txtModifiedBy","txtSupervisedBy",
    "txtCreatedOn","txtModifiedOn","txtSupervisedOn","txtNominee1","cboRelationID1","txtShare1","txtNominee2","cboRelationID2","txtShare2","txtNominee3","cboRelationID3","txtShare3");
    fnSetFocus("btnBack");
    fnSetFocus("txtPolicyNo");
    //SetValid();
}

function fnbtnViewClick()
{
    fnShowMsg("");
    direction=0;
    var Insurance = [new br_ctl_val("txtPolicyNo","1585","T")];
    if(fnDoValidate(Insurance) == false)
        return false;
    fnBtnDisable("VIEW");
    frmAccountInsurance.btnViewClick(fnGetValue("hdnOurBranchID"),fnGetValue("hdnAccountID"),fnGetValue("hdnLoanSeries"),fnGetValue("txtPolicyNo"),direction,fnbtnView_CallBack);
    return false;
}

function fnbtnView_CallBack(response)
{
    var strDeleteData;
    var res = GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("1305","Red",false); 
        fnBtnEnable("VIEW");           
        return false; 
    }
    if(response.value.bResponse == true)
    {
        fnSetValue("hdnEventID",res[1]);
        if(fnGetValue("hdnEventID") != "5")
        {
            fnSetValue("hdnEditOperator",res[2]);
            fnSetValue("hdnSVUpdateCount",res[3]);
            strDeleteData = res[4];
            dtAccInsurance = _getTable("dt_AccountInsurances",res[0]);
            dtBhsInsurance= _getTable("dt_BhsInsurances",res[0]);
        }
        fnEnableFields("btnPrev","btnNext");
        switch(parseInt(fnGetValue("hdnEventID")))
        {
            case 0:
                if(dtAccInsurance  == null || dtAccInsurance.Rows.length <=0)
                {
                    fnDisableFields("txtPolicyNo","btnView","btnEdit","btnSave","btnDelete");
                    fnEnableFields("btnAdd","btnCancel","btnBack");
                    fnBindData();
                    fnShowMsg("1011","Red",false);
                    fnSetFocus("btnAdd");
                }
                else
                {
                    fnDisableFields("btnView","btnSave","btnAdd");
                    fnEnableFields("btnEdit","btnCancel","btnPrev","btnNext","btnDelete","btnBack");
                    fnBindData();
                    fnSetFocus("btnEdit");
                }
                break;
            case 2:
                if(fnGetValue("hdnEditOperator") == fnGetValue("_OperatorID"))
                {    
                    fnBindData();
                    fnEnableFields("btnEdit","btnDelete","btnBack","btnPrev","btnNext");
                    fnDisableFields("btnSave","btnAdd","btnCancel"); 
                    fnSetFocus("btnEdit");  
                }     
                else
                {
                    fnDisableFields("btnView","btnAdd","btnEdit","btnSave","btnDelete","btnPrev","btnNext");
                    fnEnableFields("btnBack","btnCancel");
                    fnShowMsg("1012","Red",false);
                    fnSetFocus("btnCancel");
                }    
                break;
            case 3: 
                fnBindData();
                if(fnGetValue("hdnEditOperator") != fnGetValue("_OperatorID"))
                {
                    fnDisableFields("btnEdit","btnDelete","btnAdd","btnSave");
                    fnEnableFields("btnPrev","btnNext","btnBack","btnCancel");
                    fnShowMsg("1013","Red",false);
                    fnSetFocus("btnCancel");
                }
                else
                {
                    fnEnableFields("btnEdit","btnDelete","btnBack","btnCancel");
                    fnDisableFields("btnAdd","btnSave");
                    fnSetFocus("btnEdit");
                }    
                break;
            case 4:
                fnDisableFields("btnAdd","btnEdit","btnDelete","btnSave");
                fnEnableFields("btnBack","btnCancel","btnPrev","btnNext");
                fnSetValue("txtPolicyNo",strDeleteData);
                fnShowMsg("1014","Red",false);
                fnSetFocus("btnCancel");
                break;
            case 5:
                if (direction == -1) 
                {
                    fnShowMsg("1050","Red",false);
                    fnDisableFields("btnPrev");
                    fnSetFocusOnEOF();
                }
                else if (direction == 1) 
                {
                    fnShowMsg("1051","Red",false);
                    fnDisableFields("btnNext");
                    fnSetFocusOnEOF();
                }
                break;
        }
        fnDisableFields("txtPolicyNo","btnView");
    }
    else
        fnBtnEnable("VIEW");   
}

function fnbtnPrevClick()
{
    fnShowMsg("");
    direction=-1;
    frmAccountInsurance.btnViewClick(fnGetValue("hdnOurBranchID"),fnGetValue("hdnAccountID"),fnGetValue("hdnLoanSeries"),fnGetValue("txtPolicyNo"),direction,fnbtnView_CallBack);
}

function fnbtnNextClick()
{
    fnShowMsg("");
    direction=1;
    frmAccountInsurance.btnViewClick(fnGetValue("hdnOurBranchID"),fnGetValue("hdnAccountID"),fnGetValue("hdnLoanSeries"),fnGetValue("txtPolicyNo"),direction,fnbtnView_CallBack);
}

function fnbtnSaveClick()
{
    fnShowMsg("");
    var strRemarks;
    if(fnCheckNull(fnGetValue("cboPremiumType")).toUpperCase() =="R")  
        var dat=FrequencyValue();    
    else   
        var dat="";   
    var DSOptional = DS_LoanOptionalNew.getDS_LoanOptionalNew();
    if(Mode.toUpperCase() != "DELETE" )
    {
        if (fnIsValid() == false)
            return false;
    }
    switch(Mode.toUpperCase())
    {
        case "ADD":
        {
            DSOptional.t_AccountInsurances.Rows[0] = new DS_LoanOptionalNew.DR_AccountInsurances(
            fnGetValue("hdnOurBranchID"),
            fnGetValue("hdnAccountID"),
            fnGetValue('txtPolicyNo'),
            fnGetUIDate('txtPolicyDate'),
            fnGetValue("hdnLoanSeries"),
            BRtxtInsuranceID.getValue(),
            BRtxtInsuranceID.getDescription(),
            fnGetValue('cboInsuranceTypeID'),
            fnGetValue('txtPolicyAmount'),
            fnGetValue('cboPremiumType'),
            fnGetValue('cboPremiumFrquency'),
            fnGetValue('txtPremiumAmount'),
            fnGetUIDate('txtPolicyExpiryDate'),
            fnGetUIDate('txtLastPremiumPaidDate'),
            fnSetGridDate(dat),
            //fnGetUIDate('txtNextPremiumDueDate'),
            fnGetValue('txtNominee1'),
            fnGetValue('txtNominee2'),
            fnGetValue('txtNominee3'),
            fnGetValue('cboRelationID1'),
            fnGetValue('cboRelationID2'),
            fnGetValue('cboRelationID3'),
            fnGetValue('txtShare1'),            
            fnGetValue('txtShare2'),
            fnGetValue('txtShare3'),
            fnGetValue('txtRemarks'),
            fnGetValue("_OperatorID"),
            null,null,null,null,null,1);
         }
         break;
        case "EDIT":
         {
            DSOptional.t_AccountInsurances.Rows[0] = new DS_LoanOptionalNew.DR_AccountInsurances(
            fnGetValue("hdnOurBranchID"),
            fnGetValue("hdnAccountID"),
            fnGetValue('txtPolicyNo'),
            fnGetUIDate('txtPolicyDate'),
            fnGetValue("hdnLoanSeries"),
            BRtxtInsuranceID.getValue(),
            BRtxtInsuranceID.getDescription(),
            fnGetValue('cboInsuranceTypeID'),
            fnGetValue('txtPolicyAmount'),
            fnGetValue('cboPremiumType'),
            fnGetValue('cboPremiumFrquency'),
            fnGetValue('txtPremiumAmount'),
            fnGetUIDate('txtPolicyExpiryDate'),
            fnGetUIDate('txtLastPremiumPaidDate'),
            fnSetGridDate(dat),
            //fnGetUIDate('txtNextPremiumDueDate'),
            fnGetValue('txtNominee1'),
            fnGetValue('txtNominee2'),
            fnGetValue('txtNominee3'),
            fnGetValue('cboRelationID1'),
            fnGetValue('cboRelationID2'),
            fnGetValue('cboRelationID3'),
            fnGetValue('txtShare1'),            
            fnGetValue('txtShare2'),
            fnGetValue('txtShare3'),
            fnGetValue('txtRemarks'),
            fnGetValue('txtCreatedBy'),
            fnGetValue('txtCreatedOn'), 
            fnGetValue("_OperatorID"),
            null,null,null,dtAccInsurance.Rows[0].UpdateCount);
         }
         break;
    }
    if(fnGetValue("hdnIsSupervised") == "1")
    {
        BRDialog(1, "1100", null, function (confirm) {

            strRemarks = confirm;
            if (strRemarks == null) {
                if (Mode.toUpperCase() == "DELETE") {
                    fnBtnEnable("DELETE");
                    return false;
                }
                return false;
            }
        });
            
    }       
    fnBtnDisable("SAVE");            
    frmAccountInsurance.btnSaveClick(PassToAjax(DSOptional),Mode.toUpperCase(),strRemarks,
        fnGetValue("hdnSVUpdateCount")==""?"0":fnGetValue("hdnSVUpdateCount"),fnGetValue("hdnIsSupervised"),fnbtnSave_CallBack);
    return false;
}

function fnbtnSave_CallBack(response)
{
    fnShowMsg("");
    var res = GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable(Mode);          
        return false; 
    }
    if(response.value.bResponse == true)
    {
        switch(Mode.toUpperCase())
        { 
            case "ADD":
            case "EDIT":
                if(fnGetValue("hdnIsSupervised") == "1")
                    fnShowMsg("1020","Blue",false);
                else
                    fnShowMsg("1021","Blue",false);
                break;
            case "DELETE":
                if(fnGetValue("hdnIsSupervised") == "1")
                    fnShowMsg("1030","Blue",false);
                else
                    fnShowMsg("1031","Blue",false);
                break;
        }
        Mode="NONE";
        fnClearCtrls();
        //SetValid();
        fnClearTextBox("txtPolicyNo","txtTotalPolicyAmount","txtLoanAmount");
      	fnEnableFields("txtPolicyNo");
    	fnSetFocus("txtPolicyNo");
        fnDisableFields("btnAdd","btnEdit","btnDelete","btnSave","btnCancel","btnPrev","btnNext",'cboRelationID1','cboRelationID2','cboRelationID3');
        fnEnableFields("btnView","btnBack");
    }
    else
        fnBtnEnable(Mode); 
}

function fnbtnCancelClick()
{
    if(Mode.toUpperCase() == "EDIT")
    {
        BRDialog(1, "1100", null, function (confirm) {
            if (!confirm)
                return false;
            fnUserRights("NONE");
            fnClearToNormal("txtPolicyNo", "txtPolicyDate", "cboInsuranceTypeID", "txtPolicyExpiryDate", "txtPolicyAmount",
            "txtPremiumAmount", "txtLastPremiumPaidDate", "txtNextPremiumDueDate", BRtxtInsuranceID);
            fnDisableCtrls(true);
            fnBindData();
            fnDisableFields("btnAdd", "btnSave", "btnView");
            fnEnableFields("btnDelete", "btnEdit", "btnPrev", "btnNext", "btnBack", "btnCancel");
            fnSetFocus("btnEdit");
        });
        
    }
    else if(Mode.toUpperCase() == "ADD")
    {
        BRDialog(1, "1100", null, function (confirm) {
            if (!confirm)
                return false;
            Mode = "NONE";
            fnClearCtrls();
            fnDisableFields("btnAdd", "btnCancel", "txtPolicyNo", "btnView", "btnEdit", "btnSave", "btnDelete");
            fnEnableFields("btnBack", "btnView");
            fnClearTextBox("txtPolicyNo");
            fnEnableFields("txtPolicyNo");
            fnSetFocus("txtPolicyNo");
        });
       
    }
    else
    {
        fnClearCtrls();
        //SetValid();
        fnClearTextBox("txtPolicyNo","txtTotalPolicyAmount");
       	fnEnableFields("txtPolicyNo");
    	fnSetFocus("txtPolicyNo");
        fnDisableFields("btnAdd","btnSave","btnCancel","btnDelete","btnEdit","btnPrev","btnNext");
        fnEnableFields("btnView","btnBack");
    }
    fnShowMsg("");
    return false;
}

function fnIsValid()
{
    fnShowMsg("");
    var dat=FrequencyValue();
    if(fnGetValue("cboPremiumType") == "R")
    {
    var Insurance = [new br_ctl_val("txtPolicyDate",["553008","553002"],"T","D",3,WorkingDate),
                   new br_ctl_val("cboInsuranceTypeID","553009","T"),
                   new br_ctl_val([BRtxtInsuranceID],"553010","T"),
                   new br_ctl_val("txtPolicyExpiryDate",["553001","553003"],"T","D",1,WorkingDate),
                   new br_ctl_val("txtPolicyAmount","553012","T"),
                   new br_ctl_val("cboPremiumType","553023","T"),
                   new br_ctl_val("cboPremiumFrquency","553024","T"),
                   new br_ctl_val("txtPremiumAmount","553013","T"),
                   new br_ctl_val("txtLastPremiumPaidDate",["553014","553004"],"T","D",3,WorkingDate)
                   //new br_ctl_val("txtNextPremiumDueDate","553005","F","D",1,WorkingDate)
                   ];
    }
    else
    {
      var Insurance = [new br_ctl_val("txtPolicyDate",["553008","553002"],"T","D",3,WorkingDate),
                   new br_ctl_val("cboInsuranceTypeID","553009","T"),
                   new br_ctl_val([BRtxtInsuranceID],"553010","T"),
                   new br_ctl_val("txtPolicyExpiryDate",["553001","553003"],"T","D",1,WorkingDate),
                   new br_ctl_val("txtPolicyAmount","553012","T"),
                   new br_ctl_val("cboPremiumType","553023","T"),
                   new br_ctl_val("txtPremiumAmount","553013","T"),
                   new br_ctl_val("txtLastPremiumPaidDate",["553014","553004"],"T","D",3,WorkingDate)];
    }               
    if(fnDoValidate(Insurance) == false)
        return false;   
    if(fnGetNumeric(fnGetValue("txtPremiumAmount"))==0)
    {
        fnShowMsg("553019","Red",false);
        fnSetErrorColor("txtPremiumAmount");
        fnSetFocus("txtPremiumAmount");
        return false;
    }
    if(fnGetNumeric(fnGetValue("txtPolicyAmount"))==0)
    {
        fnShowMsg("553018","Red",false);
        fnSetErrorColor("txtPolicyAmount");
        fnSetFocus("txtPolicyAmount");
        return false;
    }
    if(fnGetNumeric(fnGetValue("txtPremiumAmount"))>= fnGetNumeric(fnGetValue("txtPolicyAmount")))
    {
        fnShowMsg("553006","Red",false);
        fnSetErrorColor("txtPremiumAmount");
        fnSetFocus("txtPremiumAmount");
        return false;
    }
    if(fnGetJSDateObject(fnGetUIDate('txtPolicyExpiryDate')) < dat) //fnGetJSDateObject(fnGetUIDate('txtNextPremiumDueDate'))
    {
        fnShowMsg('553020','Red',false); 
        fnGetControl('txtPolicyExpiryDate').style.backgroundColor= "#FFFFE9";
        fnSetFocus('txtPolicyExpiryDate');
        return false;
    } 
    if(fnGetValue('txtNominee1')!="")
    {
        var Nominee1 = [new br_ctl_val("cboRelationID1","553026","T"),
                        new br_ctl_val("txtShare1","553027","T")];
        if(fnDoValidate(Nominee1) == false)
            return false;                         
    }
    if(fnGetValue('txtNominee2')!="")
    {
        var Nominee2 = [new br_ctl_val("cboRelationID2","553028","T"),
                        new br_ctl_val("txtShare2","553029","T")];
        if(fnDoValidate(Nominee2) == false)
            return false;                         
    }
    if(fnGetValue('txtNominee3')!="")
    {
        var Nominee3 = [new br_ctl_val("cboRelationID3","553030","T"),
                        new br_ctl_val("txtShare3","553031","T")];
        if(fnDoValidate(Nominee3) == false)
            return false;                        
    }
    if(parseInt(fnGetValue('txtShare1')==""?0:fnGetValue('txtShare1'))+parseInt(fnGetValue('txtShare2')==""?0:fnGetValue('txtShare2'))+parseInt(fnGetValue('txtShare3')==""?0:fnGetValue('txtShare3'))>100)
    {
        fnShowMsg('553025','Red',false);
        if(fnGetValue('txtShare1')!="")
        { 
            fnSetErrorColor('txtShare1');
            fnEnableFields('txtShare1');
            fnSetFocus('txtShare1');
        }
        else if(fnGetValue('txtShare2')!="")
        {
            fnSetErrorColor('txtShare2');
            fnEnableFields('txtShare2');
            fnSetFocus('txtShare2');
        } 
        else
        {
            fnSetErrorColor('txtShare3');
            fnEnableFields('txtShare3');
            fnSetFocus('txtShare3');
        }
        return false;
    }
    return true;
}

function txtInsuranceID_GetDescription(oEdit,newText,oEvent)
{
    if (!BRtxtInsuranceID.checkValidControl())
    {
        gE('lblMessage').innerHTML="";
        var ret = BRtxtInsuranceID.GetDescription();
        if(gE('lblMessage').innerHTML!="")  
        {
            fnSetErrorColor(BRtxtInsuranceID);
            BRtxtInsuranceID.setFocus();  
            fnClearImage();                
            return false;
        }
        if(ret)
        {
            fnShowMsg(null,null,false);
            fnClearToNormal(BRtxtInsuranceID);
        }
        else
        {
            if(BRtxtInsuranceID.getValue()!="")
            {
                fnSetErrorMsgColor();
                fnSetErrorColor(BRtxtInsuranceID);
                fnShowMsg('553010','red',false);           
                BRtxtInsuranceID.setFocus();
                return false;
            }
        }
    }
}

function txtInsuranceID_KeyDown(oEdit,newText,oEvent)
{
    if(BRtxtInsuranceID.IDControl_ID.Element.disabled==false)
    {
        fnShowMsg("");
        BRtxtInsuranceID.setControlStatusToFalse();
        if(newText != 113) return false;
        BRtxtInsuranceID.BrModule = "InsuranceID";
        BRtxtInsuranceID.F2KeyHelp();
    }
}

function fnAlphaNumKeyPressed(oEdit, keyCode, oEvent, obj)
{     
       if(keyCode>=97 && keyCode<=122)
       {
            oEvent.keyCode =keyCode-32;
            gE('txtPolicyNo').value += oEvent.keyCode ;
       }
       else if(keyCode>=65 && keyCode<=90)
       {
            gE('txtPolicyNo').value += oEvent.keyCode ;
       }
       else if((keyCode>=48 && keyCode<=57) || keyCode==8 || keyCode==9 ) 
            gE('txtPolicyNo').value += oEvent.keyCode ;     
       else
            oEvent.cancel=true;
}

function fnKeydown(oEdit,newText,oEvent)
{
    if(newText == 13)
    {
        fnbtnViewClick();
    }
    var  keyCode= newText;
    var tempshift;
    if(!document.all)
    {
        if(oEdit==1)
             tempshift=oEvent.shiftKey;
        else
             tempshift=oEvent.event.shiftKey; 
    }
    else
         tempshift=window.event.shiftKey; 
         
    if(keyCode == 9 ||(keyCode >31 && keyCode <41)|| (keyCode >44 && keyCode <47) || (keyCode == 8 || keyCode ==13) ||(keyCode >64 && keyCode<91))
        oEvent.cancel = false;
    else if((tempshift == false &&(keyCode > 47 && keyCode < 58)) ||(keyCode>95 && keyCode <106))
        oEvent.cancel = false;
    else if(newText == 113)       
    {   
		var strArrParam=new Array();
		var AdvFilterArr = new Array();   
        AdvFilterArr[0]="AccountID=\'"+ fnTrim(fnGetValue("hdnAccountID"))+ "\'" 
		strArrParam[0]= fnGetValue("txtPolicyNo");
        var search = new BRSearch(INIGetCaption('432003'),"AccountInsuranceID",strArrParam,AdvFilterArr); 
        var ret = search.Search();
        functionCallBack.ret_func = function (ret) {
            if (ret != null) {
                fnSetValue("txtPolicyNo", ret[0]);
                fnbtnViewClick();
            }
            else
                fnSetFocus("txtPolicyNo");
            return false;
        }
    } 
    else
        oEvent.cancel = true;
}

function f2Search(e)
{
//    if(fnGetControl("txtPolicyNo").disabled ==  false)
//         fnKeydown("","113",event.KeyDown);
      if(fnGetControl("txtPolicyNo").disabled ==  true)
    return false;
    if(document.all)
        fnKeydown("113","113",event.KeyDown);
    else
        fnKeydown(1,"113",e); 
}

function fnTextChangedNominee1()
{
 if(fnGetValue('txtNominee1')=="")
  {
    fnClearToNormal('cboRelationID1','txtShare1');
    fnDisableFields('cboRelationID1');
    fnSelectCombo('cboRelationID1');
    fnClearTextBox('txtShare1');
  }
  else  
    fnEnableFields('cboRelationID1','txtShare1');  
}

function fnTextChangedNominee2()
{
 if(fnGetValue('txtNominee2')=="")
  {
    fnClearToNormal('cboRelationID2','txtShare2');
    fnDisableFields('cboRelationID2');
    fnSelectCombo('cboRelationID2');
    fnClearTextBox('txtShare2');
  }
  else
    fnEnableFields('cboRelationID2','txtShare2');  
}

function fnTextChangedNominee3()
{
 if(fnGetValue('txtNominee3')=="")
  {
    fnClearToNormal('cboRelationID3','txtShare3');
    fnDisableFields('cboRelationID3');
    fnSelectCombo('cboRelationID3');
    fnClearTextBox('txtShare3');
  }
  else
    fnEnableFields('cboRelationID3','txtShare3');  
}

function fnDisableCtrls(value)
{
    Mode="NONE";
	fnClearImage();
	if(value)
	{
	    fnDisableFields("cboPremiumType","cboPremiumFrquency","txtPolicyNo","txtPolicyDate","cboInsuranceTypeID","txtPolicyExpiryDate","txtPolicyAmount",
	    "txtPremiumAmount","txtLastPremiumPaidDate","txtNextPremiumDueDate","txtRemarks",'txtNominee1','cboRelationID1','txtShare1','txtNominee2','cboRelationID2','txtShare2','txtNominee3','cboRelationID3','txtShare3');
	    BRtxtInsuranceID.setDisable();
	}
	else
	{
	    fnEnableFields("cboPremiumType","cboPremiumFrquency","txtPolicyNo","txtPolicyDate","cboInsuranceTypeID","txtPolicyExpiryDate","txtPolicyAmount",
	    "txtPremiumAmount","txtLastPremiumPaidDate","txtNextPremiumDueDate","txtRemarks",'txtNominee1','cboRelationID1','txtShare1','txtNominee2','cboRelationID2','txtShare2','txtNominee3','cboRelationID3','txtShare3');
	    BRtxtInsuranceID.setEnable();
	}
}

function fnBindData()
{
    if(dtBhsInsurance != null && dtBhsInsurance.Rows.length >0)
    {
        fnSetValue("txtLoanAmount",fnGetNumRegVal(dtBhsInsurance.Rows[0].SanctionedAmount));
        fnSetValue("txtTotalPolicyAmount",fnGetNumRegVal(dtBhsInsurance.Rows[0].TotalPolicyAmount));
	}
    if(dtAccInsurance != null && dtAccInsurance.Rows.length >0)
    {
        var drAccInsurance = dtAccInsurance.Rows[0];
        fnSetValue("txtPolicyNo",fnCheckNull(drAccInsurance.PolicyNo));
	    fnSetUIDate("txtPolicyDate",fnCheckNull(drAccInsurance.PolicyDate));
	    fnSetValue("cboInsuranceTypeID",fnCheckNull(drAccInsurance.LifeInsuranceTypeID));
	    BRtxtInsuranceID.setValue(fnCheckNull(drAccInsurance.InsuranceID));
	    BRtxtInsuranceID.setDescription(fnCheckNull(drAccInsurance.CompanyName));
	    fnSetUIDate("txtPolicyExpiryDate",fnCheckNull(drAccInsurance.PolicyMaturityDate));
	    fnSetValue("txtPolicyAmount",fnCheckNull(drAccInsurance.PolicyAmount));
	    fnSetValue("cboPremiumType",drAccInsurance.PremiumTypeID);
	    fnSetValue("cboPremiumFrquency",drAccInsurance.PremiumFrequencyID);
	    fnSetValue("txtPremiumAmount",fnCheckNull(drAccInsurance.PremiumAmount));
	    fnSetUIDate("txtLastPremiumPaidDate",fnCheckNull(drAccInsurance.LastPremiumPaidDate));
	    fnSetValue("txtNextPremiumDueDate",fnSetGridDate(drAccInsurance.NextPremiumDueDate));
	    
	    fnSetValue("txtNominee1",fnCheckNull(drAccInsurance.Nominee1));
	    fnSetValue("cboRelationID1",fnCheckNull(drAccInsurance.RelationID1));
	    fnSetValue("txtShare1",fnCheckNull(drAccInsurance.Share1));	    
	    
	    fnSetValue("txtNominee2",fnCheckNull(drAccInsurance.Nominee2));
	    fnSetValue("cboRelationID2",fnCheckNull(drAccInsurance.RelationID2));
	    fnSetValue("txtShare2",fnCheckNull(drAccInsurance.Share2));	 
	     
	    fnSetValue("txtNominee3",fnCheckNull(drAccInsurance.Nominee3));
	    fnSetValue("cboRelationID3",fnCheckNull(drAccInsurance.RelationID3));
	    fnSetValue("txtShare3",fnCheckNull(drAccInsurance.Share3));	 
	       
	    
	    fnSetValue("txtRemarks",fnCheckNull(drAccInsurance.Remarks));	    
	    fnSetValue("txtCreatedBy",fnCheckNull(drAccInsurance.CreatedBy));
	    fnSetValue("txtCreatedOn",fnSetGridDate(fnCheckNull(drAccInsurance.CreatedOn)));
	    fnSetValue("txtModifiedBy",fnCheckNull(drAccInsurance.ModifiedBy));
	    fnSetValue("txtModifiedOn",fnSetGridDate(fnCheckNull(drAccInsurance.ModifiedOn)));
	    fnSetValue("txtSupervisedBy",fnCheckNull(drAccInsurance.SupervisedBy));
	    fnSetValue("txtSupervisedOn",fnSetGridDate(fnCheckNull(drAccInsurance.SupervisedOn)));
	    if(fnGetValue("hdnSVUpdateCount") != "0")
             fnShowMsg("1010","Red",false);
	}
	else if(dtBhsInsurance == null && dtAccInsurance == null)
	{
	    fnClearCtrls();
	    fnDisableFields("btnView","btnAdd","btnEdit","btnDelete","btnSave","btnPrev","btnNext");
        fnEnableFields("btnBack","btnCancel");
	    fnShowMsg("432001","Red",false);
    	Mode="NONE";
	}
}

 function fnGetNumeric(ctrlValue)
{
        return parseFloat(fnCheckNull(ctrlValue)==""?0:fnCheckNull(ctrlValue));
}

function fnCmbPremiumType()
{
    if(fnGetValue("cboPremiumType") == "R")
    {
        fnEnableFields('cboPremiumFrquency');
        fnDisableFields('txtNextPremiumDueDate');
    }
    else
    {
        
        fnClearTextBox("txtNextPremiumDueDate");
        fnSelectCombo('cboPremiumFrquency');
        fnDisableFields('cboPremiumFrquency','txtNextPremiumDueDate');
        
    }
} 

function fnCmbPremiumFrequencyType()
{
  var oCombo = igdrp_getComboById("txtLastPremiumPaidDate");
  if(oCombo.getValue())
        FrequencyValue();
}

function FrequencyValue()
{
    Frequency = fnGetValue("cboPremiumFrquency");
    var oCombo = igdrp_getComboById("txtLastPremiumPaidDate");
    var tod_date = new Date(oCombo.getValue()); 
    var year = tod_date.getFullYear();   
    var mn=  tod_date.getMonth();
    var day =tod_date.getDay();
    var NetMonth = null;
    var NetFullDate= new Date();
    switch (Frequency) 
    {
        case(Frequency="H"): 
          NetMonth = mn+6;
           if(NetMonth>12)
           {
                NetMonth=NetMonth-12;
                tod_date.setMonth(NetMonth);
                tod_date.setFullYear(year+1);
           }
           else
           {
            tod_date.setMonth(NetMonth);
           }
         
          break;
        case(Frequency="M"): 
           NetMonth = mn+1;
           if(NetMonth>12)
           {
                NetMonth=NetMonth-12;
                tod_date.setMonth(NetMonth);
                tod_date.setFullYear(year+1);
           }
           else
           {
            tod_date.setMonth(NetMonth);
           }
           break;
        case(Frequency="Q"): 
           NetMonth = mn+3;
           if(NetMonth>12)
           {
                NetMonth=NetMonth-12;
                tod_date.setMonth(NetMonth);
                tod_date.setFullYear(year+1);
           }
           else
           {
            tod_date.setMonth(NetMonth);
           }
          
          break;
        case(Frequency="Y"): 
           NetMonth = mn+12;
           if(NetMonth>12)
           {
                NetMonth=NetMonth-12;
                tod_date.setMonth(NetMonth);
                tod_date.setFullYear(year+1);
           }
           else
           {
            tod_date.setMonth(NetMonth);
           }
          break;
    }
   if(fnGetValue("cboPremiumType")=="R")
    {
        fnSetValue('txtNextPremiumDueDate',fnSetGridDate(tod_date));
    }
    else
    {
         fnSetValue('txtNextPremiumDueDate',fnSetGridDate(tod_date));
         fnClearTextBox('txtNextPremiumDueDate');
    }     
    return tod_date;
    
}

function fnChkRemarkLength(event)
{
    var strReason=fnGetValue('txtRemarks');
    if(strReason.length > 254)
    event.keyCode="";
    return false;
}
   
function fnClearCtrls()
{
	fnClearToNormal("txtPolicyNo","txtPolicyDate","cboInsuranceTypeID","txtPolicyExpiryDate","txtPolicyAmount","cboPremiumType","cboPremiumFrquency",
	    "txtPremiumAmount","txtLastPremiumPaidDate","txtNextPremiumDueDate",BRtxtInsuranceID,'txtNominee1','cboRelationID1','txtShare1','txtNominee2','cboRelationID2','txtShare2','txtNominee3','cboRelationID3','txtShare3');
    fnClearTextBox("txtPolicyDate","txtPolicyExpiryDate","txtPolicyAmount",
	    "txtPremiumAmount","txtLastPremiumPaidDate","txtNextPremiumDueDate","txtRemarks",'txtNominee1','txtShare1','txtNominee2','txtShare2','txtNominee3','txtShare3');
    fnClearTextBox("txtCreatedBy","txtModifiedBy","txtSupervisedBy",
    "txtCreatedOn","txtModifiedOn","txtSupervisedOn");
    fnClearDate("txtLastPremiumPaidDate","txtPolicyDate","txtPolicyExpiryDate");
    BRtxtInsuranceID.setValue("");
    BRtxtInsuranceID.setDescription("");
    BRtxtInsuranceID.setDisable();
	fnSelectCombo("cboInsuranceTypeID",'cboRelationID1','cboRelationID2','cboRelationID3',"cboPremiumType","cboPremiumFrquency");
    fnDisableFields("cboInsuranceTypeID",'cboRelationID1','cboRelationID2','cboRelationID3',"cboPremiumType","cboPremiumFrquency");
    fnClearImage();
}


function fnUserRights(strEvent)
{
        if(fnGetValue ("hdnAccountStatusID")!= "A")
        { 
            fnShowMsg('430002','red',false);
            Mode = "NONE";         
            return false;
        }  
    Mode = strEvent;
    fnBtnDisable(Mode);
	frmAccountInsurance.UserRights(Mode,fnGetValue("hdnAccountID"),fnGetValue('hdnLoanSeries'),fnGetValue("txtPolicyNo"),
	    fnGetValue("hdnSVUpdateCount")==""?"0":fnGetValue("hdnSVUpdateCount"),fnGetValue("hdnOurBranchID"),fnRights_CallBack);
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
        fnSetValue("hdnIsSupervised",res);
        switch(Mode.toUpperCase())
        {
            case "ADD":
                fnClearCtrls();
                fnDisableCtrls(false);
                fnEnableFields("btnSave","btnCancel");
                fnDisableFields("btnAdd","btnDelete","btnEdit","btnBack","btnPrev","btnNext","txtPolicyNo");
                Mode="ADD";
                fnDisableFields('cboRelationID1','txtShare1');
                fnDisableFields('cboRelationID2','txtShare2'); 
                fnDisableFields('cboRelationID3','txtShare3');  
                fnSetFocus("txtPolicyDate");
                //SetInValid();
            break;
            case "EDIT":
                fnEnableFields("btnSave","btnCancel");
		        fnDisableCtrls(false);
		        fnDisableFields("btnAdd","btnDelete","btnEdit","btnPrev","btnNext","btnBack","txtPolicyNo");
                fnSetFocus("txtPolicyDate");
                Mode= "EDIT";
                if(fnGetValue('txtNominee1')=="")
                    fnDisableFields('cboRelationID1','txtShare1');
                if(fnGetValue('txtNominee2')=="")
                    fnDisableFields('cboRelationID2','txtShare2');  
                if(fnGetValue('txtNominee3')=="")
                    fnDisableFields('cboRelationID3','txtShare3'); 
                if(fnGetValue("cboPremiumType")=="O")
                   fnDisableFields("cboPremiumFrquency");          
                fnSetUIDate("txtPolicyDate",fnCheckNull(dtAccInsurance.Rows[0].PolicyDate));
        	    fnSetUIDate("txtPolicyExpiryDate",fnCheckNull(dtAccInsurance.Rows[0].PolicyMaturityDate));
	            fnSetUIDate("txtLastPremiumPaidDate",fnCheckNull(dtAccInsurance.Rows[0].LastPremiumPaidDate));
	            fnSetValue('txtNextPremiumDueDate',fnSetGridDate(dtAccInsurance.Rows[0].NextPremiumDueDate));
	            //SetInValid();
            break;
            case "DELETE":
                BRDialog(1, "1100", null, function (confirm) {
                    if (confirm) {
                        //SetInValid();
                        Mode = "DELETE";
                        fnbtnSaveClick();
                    }
                    else
                        fnBtnEnable("DELETE");
                });
                
            break;
            case "NONE":
                        //SetValid();
                        break;
        }
    }
    else
        fnBtnEnable(Mode);
}

function fnPageUnLoad()
{
    dtAccInsurance = null;
    dtBhsInsurance=null; 
    if(Mode == "EDIT")
    frmAccountInsurance.UserRights("NONE",fnGetValue("hdnAccountID"),fnGetValue("hdnLoanSeries"),fnGetValue("txtPolicyNo")==""?"0":fnGetValue("txtPolicyNo"),
	    fnGetValue("hdnSVUpdateCount")==""?"0":fnGetValue("hdnSVUpdateCount"),fnGetValue("hdnOurBranchID"));   
}




