// JScript File
var dtAccFreeze=null;
var dtAccFreezeMain=null;
function fnPageLoad() {
    var UrlQueryString = this.location.search;
    Loans_frmReleaseFreezeInstruction.Data_Load(UrlQueryString, fnPageLoad_CallBack);
    return false;
}
function fnPageLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(res);
    fnEnableFields("btnView","btnBack");
    fnDisableFields("btnEdit","btnSave","btnCancel");
    fnSetValue("hdnEditMode","NONE");
    fnSetFocus("btnView");

}

function fnbtnViewClick()
{
    fnBtnDisable("VIEW"); 
    Loans_frmReleaseFreezeInstruction.btnViewClick(fnTrim(fnGetValue("hdnOurBranchID")),fnTrim(fnGetValue("hdnAccountID")),fnbtnView_CallBack);
    return false;
}
function fnbtnView_CallBack(response)
{
    var ds = GetAJAXRespVal(response);
    if(ds.length>0)
       eval(ds[0]);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("VIEW");
        return false; 
    }
    if(response.value.bResponse == true)
    {
       
        fnSetValue("hdnEventID",ds[2]);
        if(fnGetValue("hdnEventID") != "5")
        {
            fnSetValue("hdnEditOperator",ds[3]);
            fnSetValue("hdnSVUpdateCount",ds[4]);
            DataSet = DS_AccFreeze.getDS_AccFreeze();
            var DataSetMain =DS_AccFreeze.getDS_AccFreeze();
            dtAccFreeze = DataSet.t_AccFreeze;
            dtAccFreezeMain = DataSetMain.t_AccFreeze;
         
        }
         switch(parseInt(fnGetValue("hdnEventID")))
        {
            case 0:
               
                    if( dtAccFreeze.Rows.length>0)
                    {
                        
                        fnBindGridData(dtAccFreeze,false);
                        fnEnableFields("btnEdit","btnCancel","btnBack");
                        fnDisableFields("btnSave","btnView");
                        fnSetFocus("btnEdit");
                     
                    }
                    else
                    {
                       fnShowMsg('1011','red',false);
                       fnDisableFields("btnCancel","btnSave","btnView","btnEdit");
                       fnEnableFields("btnBack");
                       fnSetFocus("btnBack");
                    }
                
                
                break;
            
            case 3: 
                    
                    if(fnGetValue("hdnEditOperator") == fnGetValue("_OperatorID"))
                    {
                        fnBindGridData(dtAccFreeze,false);
                        fnSetValue( "txtReleaseReason",dtAccFreeze.Rows[0].Reason);
                        fnShowMsg('1010','red',false);
                        fnEnableFields("btnEdit","btnBack","btnCancel");
                        fnDisableFields("btnSave","btnView","txtReleaseReason");
                        fnSetFocus("btnEdit");
                    }
                    else
                    {  
                        fnShowMsg('1013','RED',false);
                        fnBindGridData(dtAccFreeze,false);
                       fnDisableFields("btnCancel","btnSave","btnView","btnEdit","txtReleaseReason");
                       fnEnableFields("btnBack");
                       fnSetFocus("btnBack");
                    }
                    break;     
           
         
        }
        fnDisableFields("btnView");
        fnEnableFields("btnBack");
    }
    else
        fnBtnEnable("VIEW");
}
 function fnbtnSaveClick()
{    
    fnShowMsg(null,null,false);
    fnClearToNormal("txtReleaseReason");
    var strRemarks;
    if( fnGetValue("txtReleaseReason") == "")
    {
      fnShowMsg('446001',"Red",false);      
      fnSetFocus("txtReleaseReason");
      fnSetErrorColor("txtReleaseReason");
      return false;
    }
   
     var dsAccFreeze=DS_AccFreeze.getDS_AccFreeze();
    var checkParameter=0;
    for(var i =0; i< dtAccFreeze.Rows.length ; i++)
    {   
        if(dtAccFreeze.Rows[i].IsSelected) 
        {   
            dsAccFreeze.t_AccFreeze.Rows[checkParameter]=new DS_AccFreeze.DR_AccFreeze();
            dsAccFreeze.t_AccFreeze.Rows[checkParameter].Description   = dtAccFreeze.Rows[i].Description;
            dsAccFreeze.t_AccFreeze.Rows[checkParameter].TableID       = dtAccFreeze.Rows[i].TableID;
            dsAccFreeze.t_AccFreeze.Rows[checkParameter].ReferenceID   = dtAccFreeze.Rows[i].ReferenceID;
            dsAccFreeze.t_AccFreeze.Rows[checkParameter].AccountID     = dtAccFreeze.Rows[i].AccountID;
            dsAccFreeze.t_AccFreeze.Rows[checkParameter].FreezedValue  = dtAccFreeze.Rows[i].FreezedValue;
            dsAccFreeze.t_AccFreeze.Rows[checkParameter].OurBranchID   = dtAccFreeze.Rows[i].OurBranchID;
             dsAccFreeze.t_AccFreeze.Rows[checkParameter].FreezedDate   = dtAccFreeze.Rows[i].FreezedDate;
              dsAccFreeze.t_AccFreeze.Rows[checkParameter].EffectiveDate   = dtAccFreeze.Rows[i].EffectiveDate;
               dsAccFreeze.t_AccFreeze.Rows[checkParameter].FreezeCategory   = dtAccFreeze.Rows[i].FreezeCategory;
                dsAccFreeze.t_AccFreeze.Rows[checkParameter].CreatedBy   = dtAccFreeze.Rows[i].CreatedBy;
               dsAccFreeze.t_AccFreeze.Rows[checkParameter].CreatedOn   = dtAccFreeze.Rows[i].CreatedOn;
            dsAccFreeze.t_AccFreeze.Rows[checkParameter].Reason        = fnGetValue("txtReleaseReason");
             dsAccFreeze.t_AccFreeze.Rows[checkParameter].LoanSeries =fnGetValue("hdnLoanSeries");
            dsAccFreeze.t_AccFreeze.Rows[checkParameter].IsSelected = true;
            checkParameter++;
        }        
    }  
    if(checkParameter==0 )
    {
        fnShowMsg("200201","Red",false);
        return false;
    }
    if (fnGetValue("hdnIsSupervised")=="1")
    {
        BRDialog(4, null, null, function (_strRemarks) {
            strRemarks = _strRemarks;
            if (strRemarks == null)
                return false;
        });
        
    }
      fnBtnDisable("SAVE");
    Loans_frmReleaseFreezeInstruction.btnSaveClick(PassToAjax(dsAccFreeze),Mode.toUpperCase(),strRemarks,fnTrim(fnGetValue("hdnAccountID")),fnGetValue("hdnSVUpdateCount")==""?0:fnGetValue("hdnSVUpdateCount"),fnGetValue("hdnIsSupervised"),fnbtnSave_CallBack);
   return false; 
}


function fnbtnSave_CallBack(response)
{
    fnShowMsg(null,null,false);
    var res = GetAJAXRespVal(response);   
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable(Mode); 
        FlagsaveStatus=1;          
        return false; 
    }
    if(response.value.bResponse == true)
    {
        switch(fnGetValue("hdnEditMode").toUpperCase())
        {
          
          case "EDIT":
            if(fnGetValue("hdnIsSupervised") == "1")
            {
                fnShowMsg('1020','blue',false);
                fnEnableFields('btnView','btnBack');
                fnSetFocus('btnView');
              
            } 
            else
            {
                fnShowMsg('1021','blue',false);
                fnEnableFields('btnView','btnBack');
                fnSetFocus('btnView');
            }
                dtAccFreeze.Rows.length =0;
                dtAccFreezeMain.Rows.length =0;
                gE("divGdv").innerHTML="";
                fnClearTextBox("txtReleaseReason","txtReason","txtAccountID","txtReferenceID","txtFreezeDate","txtEffectiveDate","txtFreezeCatagory","txtFreezeValue","txtCreatedBy","txtCreatedOn","txtModifiedBy","txtModifiedOn","txtSupervisedBy","txtSupervisedOn");
                 fnSetValue("hdnEditMode","NONE");                
                 fnDisableFields("txtReleaseReason",'btnEdit','btnSave','btnCancel');
                Mode="NONE";
                
            break;
        
        }      
    }
    else
    {
        //Mode="NONE";
        //localMode ="NONE";
        fnBtnEnable(Mode); 
        FlagsaveStatus=1;
    }    
    response=null;
}



function fnBindGridData(dt,val)
{
    grid = new BRTable("AccFreeze");
    var gridView = [["IsSelected","35"],["ReferenceID","65"],["OurBranchID","75"],["AccountID","120"],["Name","100"],["FreezeCategory","150"],["FreezedValue","75"]];
    grid.SetData(dt,gridView);
    grid.EnableSelection(true);
    if(val)
        grid.EnableEditing(["IsSelected"]);                                                                                                                                                                                                                                                                                                                                                                                                                                                    
    grid.RegisterControlIndex([["txtReason","FreezedReason"],["txtAccountID","AccountID"],["txtReferenceID","ReferenceID"],["txtFreezeCatagory","FreezeCategory"],["txtFreezeValue","FreezedValue"],["txtCreatedBy","CreatedBy"],["txtModifiedBy","ModifiedBy"],["txtSupervisedBy","SupervisedBy"]]);
    grid.CallOnSelection = fnselectRecord;
    grid.CallOnCheckedChanged = fnCheckSelect;
    gE("divGdv").innerHTML=grid;  
    grid.Disable(false);
    grid.SetSelection(0);
    fnselectRecord();
}

function fnCheckSelect()
{
    if(arguments[0].checked==true)
    {
        dtAccFreeze.Rows[grid.SelectedIndex].IsSelected=true;
    }
    else
    {
        dtAccFreeze.Rows[grid.SelectedIndex].IsSelected=false;
    }
}
function fnselectRecord()
{
fnSetValue("txtCreatedOn",fnSetGridDate(dtAccFreeze.Rows[grid.SelectedIndex].CreatedOn));
fnSetValue("txtModifiedOn",fnSetGridDate(dtAccFreeze.Rows[grid.SelectedIndex].ModifiedOn));
fnSetValue("txtSupervisedOn",fnSetGridDate(dtAccFreeze.Rows[grid.SelectedIndex].SupervisedOn));
fnSetValue("txtFreezeDate",fnSetGridDate(dtAccFreeze.Rows[grid.SelectedIndex].FreezedDate));
fnSetValue("txtEffectiveDate",fnSetGridDate(dtAccFreeze.Rows[grid.SelectedIndex].EffectiveDate));
}


function fnbtnCancelClick()
{
    if(fnGetValue("hdnEditMode")=="EDIT")
    {
        BRDialog(1, "1100", null, function (confirm) {

            if (confirm == true) {
                fnShowMsg(null, null, false);

                if (dtAccFreeze.Rows.length > 0)
                    dtAccFreeze.Rows.splice(0, dtAccFreeze.Rows.length);
                for (var len = 0; len < dtAccFreezeMain.Rows.length; len++) {
                    dtAccFreeze.Rows[len] = new DS_AccFreezeCancel.DR_AccFreeze();
                    dtAccFreeze.Rows[len].IsSelected = dtAccFreezeMain.Rows[len].IsSelected;
                    dtAccFreeze.Rows[len].ReferenceID = dtAccFreezeMain.Rows[len].ReferenceID;
                    dtAccFreeze.Rows[len].OurBranchID = dtAccFreezeMain.Rows[len].OurBranchID;
                    dtAccFreeze.Rows[len].AccountID = dtAccFreezeMain.Rows[len].AccountID;
                    dtAccFreeze.Rows[len].Name = dtAccFreezeMain.Rows[len].Name;
                    dtAccFreeze.Rows[len].FreezedDate = dtAccFreezeMain.Rows[len].FreezedDate;
                    dtAccFreeze.Rows[len].EffectiveDate = dtAccFreezeMain.Rows[len].EffectiveDate;
                    dtAccFreeze.Rows[len].FreezeCategoryID = dtAccFreezeMain.Rows[len].FreezeCategoryID;
                    dtAccFreeze.Rows[len].FreezeCategory = dtAccFreezeMain.Rows[len].FreezeCategory;
                    dtAccFreeze.Rows[len].FreezedReason = dtAccFreezeMain.Rows[len].FreezedReason;
                    dtAccFreeze.Rows[len].FreezedValue = dtAccFreezeMain.Rows[len].FreezedValue;
                    dtAccFreeze.Rows[len].CreatedBy = dtAccFreezeMain.Rows[len].CreatedBy;
                    dtAccFreeze.Rows[len].CreatedOn = dtAccFreezeMain.Rows[len].CreatedOn;
                    dtAccFreeze.Rows[len].ModifiedBy = dtAccFreezeMain.Rows[len].ModifiedBy;
                    dtAccFreeze.Rows[len].ModifiedOn = dtAccFreezeMain.Rows[len].ModifiedOn;
                    dtAccFreeze.Rows[len].SupervisedBy = dtAccFreezeMain.Rows[len].SupervisedBy;
                    dtAccFreeze.Rows[len].SupervisedOn = dtAccFreezeMain.Rows[len].SupervisedOn;
                    dtAccFreeze.Rows[len].UpdateCount = dtAccFreezeMain.Rows[len].UpdateCount;
                    dtAccFreeze.Rows[len].Reason = dtAccFreezeMain.Rows[len].Reason;
                }
                fnBindGridData(dtAccFreeze, false);
                fnClearToNormal("txtReleaseReason");
                fnSetValue("txtReleaseReason", dtAccFreeze.Rows[0].Reason);
                fnEnableFields("btnEdit", "btnBack", "btnCancel");
                fnDisableFields("btnView", "btnSave", "txtReleaseReason");
                fnSetFocus("btnEdit");
                fnSetValue("hdnEditMode", "NONE");

            }
        });
          
            
             return false;
    }
    if(fnGetValue("hdnEditMode")=="NONE")
    {
        fnUserRights("NONE");
        return false;
    }
    return false;
}
function fnUserRights(strEvent) 
{    
    if(fnGetValue ("hdnAccountStatusID")!= "A" && fnGetValue ("hdnAccountStatusID")!="N")
    { 
        fnShowMsg('446002','red',false);
        fnSetValue("hdnEditMode","NONE");
        return false;
    }  
    Mode = strEvent;
    fnBtnDisable(Mode);
    Loans_frmReleaseFreezeInstruction.UserRights(Mode,fnTrim(fnGetValue("hdnOurBranchID")),fnTrim(fnGetValue("hdnAccountID")),fnGetValue("hdnLoanSeries"),fnGetValue("hdnSVUpdateCount")==""?0:fnGetValue("hdnSVUpdateCount"),fnRights_CallBack);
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
    if (response.value.bResponse)
    {
        fnSetValue("hdnIsSupervised",res);
        switch(Mode.toUpperCase())
        {
            
             case "EDIT": 
                fnBindGridData(dtAccFreeze,true);
                gE("AccFreeze_chkbox_item_0_item_24").focus();
                fnEnableFields("btnSave","btnCancel","txtReleaseReason");
                fnDisableFields("btnView","btnEdit","btnBack");
                fnSetValue("hdnEditMode","EDIT");
                fnselectRecord(); 
             break;
            case "NONE":
                 gE("divGdv").innerHTML="";
                 dtAccFreezeMain.Rows.length=0;
                 dtAccFreeze.Rows.length=0;
                 fnClearTextBox("txtReleaseReason","txtReason","txtAccountID","txtReferenceID","txtFreezeDate","txtEffectiveDate","txtFreezeCatagory","txtFreezeValue","txtCreatedBy","txtCreatedOn","txtModifiedBy","txtModifiedOn","txtSupervisedBy","txtSupervisedOn");
                 fnDisableFields("txtReleaseReason");
                 fnDisableFields("btnSave","btnCancel","btnEdit");
                 fnEnableFields("btnView","btnBack");
                 fnSetValue("hdnEditMode","NONE");
                 fnSetFocus("btnView");
               
            break;
        }
    }
    else
    {
        fnBtnEnable(Mode);        
    }
}

function fnChkRemarkLength(e)
{
    var strReason=fnGetValue('txtReleaseReason');
    if(strReason.length >= 255 )
    {
       if(document.all)
            window.event.keyCode="";
        else if(!(e.which==8 || e.which==9 || e.which==37 || e.which==39 || e.which==46))
            e.preventDefault();//return false;    
    }    
    return false;
}


function fnPageUnLoad()
{
 if(fnGetValue("hdnEditMode")=="EDIT")
        fnUserRights("NONE");
 dtAccFreeze=null;
 dtAccFreezeMain=null;
}
