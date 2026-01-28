var dtAccountDocument;
var dtDocumentClass;
var dsAccountDocument;
var dtDocClass;
var Direction;
var Mode;
var allow = true;
var strRemarks = null;
var OpeningDateD = null;
var WorkingDateD = null;

function fnPageLoad()
{
    //setHeightOpt("MainDiv");
    UrlQueryString = this.location.search;
    frmAccountDocuments.Data_Load(UrlQueryString, DataLoad_CallBack);
    return false;
}

function DataLoad_CallBack(response)
{
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);
    if (fnGetValue("lblMessage") == "")
    {
        OpeningDateD = OpeningDate;
        WorkingDateD = WorkingDate;
        fnEnableFields('btnView','btnBack');
        BRtxtDocumentID.setEnable();
        fnDisableFields('btnSave','btnCancel','btnShowImage','btnBrowse','btnAdd','btnEdit','btnDelete','btnPrev','btnNext','txtReceivedBy','cboDocumentType','txtReceivedDate','cboLocationID','txtDocumentImage','txtRemarks');
        fnSelectCombo('cboLocationID');
        fnSetFocus("btnView");
        BRtxtDocumentID.setFocus();
        popupElement = fnCreateElements(true, true, "fnReAssign");
    }
    else
    {
        fnEnableFields('btnBack');
        BRtxtDocumentID.setDisable();
        fnDisableFields('txtReceivedBy','cboDocumentType','txtReceivedDate','btnBrowse','cboLocationID','txtDocumentImage','txtRemarks');
        fnSetFocus("btnBack");
    }
}

function fnbtnViewClick(oButton,oEvent)
{
    fnShowMsg(null,null,false);
    fnSetValue("hdnEditMode","NONE");
    if(BRtxtDocumentID.getValue()!="")
    {
        var common = [new br_ctl_val([BRtxtDocumentID],"133003","T")];
        if(fnDoValidate(common) == false)
            return false;
    }
    Direction = 0;
    fnClearToNormal(BRtxtDocumentID);
    fnBtnDisable("VIEW");
    frmAccountDocuments.btnViewClick(fnGetValue("hdnOurBranchID"),fnGetValue("hdnAccountID"),fnTrim(BRtxtDocumentID.getValue()),0,fnbtnView_CallBack);
    return false;
}

function fnbtnView_CallBack(response)
{
    fnShowMsg(null,null,false);
    fnClearToNormal(BRtxtDocumentID);
    var ds = GetAJAXRespVal(response);
    if(response.value != null && response.value.bResponse == true)
    {
        fnSetValue("hdnEventID",ds[1]);
        if(fnGetValue("hdnEventID") != "5")
        {
            fnSetValue("hdnOperatorID",ds[2]);
            fnSetValue("hdnSupervisionUpdateCount",ds[3]);
            strDeleteData = ds[4];
            dtAccountDocument = _getTable("dt_AccountDocuments",ds[0]);
            dtDocumentClass = _getTable("dt_DocumentClasses",ds[0]);
            dtDocClass = _getTable("dt_AccDocClass",ds[0]);
            if(dtDocClass != null && dtDocClass.Rows.length > 0 && fnGetValue('hdnSupervisionUpdateCount')==0)
                DDCL_Add("DocumentClass",DS_AccountCustomersOptional.getDS_AccountCustomersOptional().t_AccDocClass.Columns[1][0],DS_AccountCustomersOptional.getDS_AccountCustomersOptional().t_AccDocClass.Columns[0][0], dtDocClass);
            else if(fnGetValue("hdnEventID") == "0")
            {
                fnShowMsg('133002','Red',false);
                BRtxtDocumentID.setFocus();
                return false;
            }
        }
        fnCboDisableAllChk("DocumentClass");
        switch(parseInt(fnGetValue("hdnEventID")))
        {
            case 0:
                if(dtAccountDocument == null || dtAccountDocument.Rows.length == 0)
                {
                    fnDisableFields("btnView","btnEdit","btnSave","btnDelete");
                    BRtxtDocumentID.setDisable();
                    fnEnableFields("btnAdd","btnCancel");
                    fnShowMsg("1011","Red",false);
                    fnSetFocus("btnAdd");                    
                }
                else
                    fnBindData();
                break;
            case 2:
                if(fnGetValue("hdnOperatorID") == fnGetValue("_OperatorID"))
                    fnBindData();
                    
                else
                {
                    fnShowMsg("1012","Red",false);
                    fnDisableFields("btnView");
                    BRtxtDocumentID.setDisable();
                    fnEnableFields("btnCancel","btnPrev","btnNext");
                    fnSetFocus("btnCancel");
                }
                break;
            case 3: 
                if(fnGetValue("hdnOperatorID") == fnGetValue("_OperatorID"))
                {
                    fnBindData();
                    fnEnableFields("btnShowImage");
                }
                else
                {
                    fnBindData();
                    fnDisableFields("btnEdit","btnDelete",'btnShowImage','btnBrowse');
                    fnShowMsg("1013","Red",false);
                    fnEnableFields("btnCancel",'btnBack');
                    fnSetFocus("btnCancel");
                }
                break;
            case 4:
                fnShowMsg("1014","Red",false);
                BRtxtDocumentID.setValue(strDeleteData);
                BRtxtDocumentID.setDisable();
                fnClearTextBox('txtRemarks','txtDocumentImage');
                fnSelectCombo("cboLocationID");
                fnClearDate('txtReceivedDate');
                fnDisableFields("btnView","btnEdit","btnDelete",'btnShowImage','btnBrowse','btnSave');
                fnEnableFields("btnPrev","btnNext","btnCancel",'btnBack');
                fnSetFocus("btnCancel");
                break;
            case 5:
                if(Direction == 1)
                {
                    fnShowMsg("1051",'Red',false); 
                    fnDisableFields("btnNext");
                    fnEnableFields("btnPrev");
                    fnSetFocusOnEOF();
                }
                if(Direction == -1)
                {
                    fnShowMsg("1050",'Red',false); 
                    fnDisableFields("btnPrev");
                    fnEnableFields("btnNext");
                    fnSetFocusOnEOF();
                }
                if(Direction == 0)
                {
                    fnDisableFields("btnAdd","btnEdit","btnSave","btnDelete","btnCancel");
                    fnEnableFields("btnView","btnBack");
                    fnShowMsg("203502","Red",false);
                    fnSetErrorColor(BRtxtDocumentID);
                    BRtxtDocumentID.setFocus();
                }
                break;
        }
    }
    else
      {
        if(response.value != null)
            fnBtnEnable("VIEW");
        else
          {
            fnShowMsg("1305",'Red',false);
            fnBtnEnable("VIEW");
          }
      }
     //fnClearImage(); //** does not want to clear any msg **//
}

function fnbtnPrevClick()
{
    fnShowMsg(null,null,false);
    fnSetValue("hdnEditMode","NONE");
    Direction = -1;
    var common = [new br_ctl_val([BRtxtDocumentID],"203502","T")];
    if(fnDoValidate(common) == false)
        return false;
    frmAccountDocuments.btnViewClick(fnGetValue("hdnOurBranchID"),fnGetValue("hdnAccountID"),fnTrim(BRtxtDocumentID.getValue()),-1,fnbtnView_CallBack);
}

function fnbtnNextClick()
{
    fnShowMsg(null,null,false);
    fnSetValue("hdnEditMode","NONE");
    Direction = 1;
    var common = [new br_ctl_val([BRtxtDocumentID],"203502","T")];
    if(fnDoValidate(common) == false)
        return false;
    frmAccountDocuments.btnViewClick(fnGetValue("hdnOurBranchID"),fnGetValue("hdnAccountID"),fnTrim(BRtxtDocumentID.getValue()),1,fnbtnView_CallBack);
}

function fnbtnShowImageClick()
{
    fnShowMsg(null,null,false);
    var ModuleID = fnGetValue("hdnModuleID");
    var ImageID = fnGetValue("hdnImageID");
    var SessionID = fnGetSessionID();
    var NameID = GetMessageById("133001");
    if(ImageID != 0)
    {
        allow = false; 
        var strDialog = "../General/frmShowImage.aspx?ModuleID~" + ModuleID + "^ImageID~" + ImageID + "^Name~" + NameID + "^SessionID~" + SessionID;
        showPopWin(strDialog, 600, 500, true, null);
    }
    else
        fnShowMsg("1694",'Red',false);
        return false;
}

function fnbtnBrowseClick()
{
    fnShowMsg(null,null,false);
    allow = true; 
    document.getElementById('hdnByteArray').value = null;
    var strDialog = "../StaticData/ImageDialog.aspx";
    showPopWin(strDialog, 450, 270,false, null);
    return false;
}

function fnbtnSaveClick()
{
    fnShowMsg(null,null,false);
    if(fnGetValue("hdnEditMode").toUpperCase() != "DELETE")
    {
        if(fnIsValid() == false)
            return false;
    }

    frmAccountDocuments_btnAddEditDeleteClick = function ()
    {
    
        var dsAccountDocument = DS_AccountCustomersOptional.getDS_AccountCustomersOptional();
        if(fnGetValue("hdnEditMode").toUpperCase() == "EDIT")
        {	
            dsAccountDocument.t_AccountDocuments.Rows[0] = new DS_AccountCustomersOptional.DR_AccountDocuments();
            dsAccountDocument.t_AccountDocuments.Rows[0].DocumentTypeID = fnGetValue('cboDocumentType');
            dsAccountDocument.t_AccountDocuments.Rows[0].ReceivedBy = fnGetValue('txtReceivedBy');
            dsAccountDocument.t_AccountDocuments.Rows[0].ReceivedDate = fnGetUIDate('txtReceivedDate');
            dsAccountDocument.t_AccountDocuments.Rows[0].ImageID = fnGetValue('hdnImageID');
            dsAccountDocument.t_AccountDocuments.Rows[0].LocationID = fnGetValue('cboLocationID');
            dsAccountDocument.t_AccountDocuments.Rows[0].Remarks = fnGetValue('txtRemarks');
            dsAccountDocument.t_AccountDocuments.Rows[0].Description=BRtxtDocumentID.getDescription();
            dsAccountDocument.t_AccountDocuments.Rows[0].OurBranchID=fnGetValue('hdnOurBranchID');
            dsAccountDocument.t_AccountDocuments.Rows[0].AccountID=fnGetValue('hdnAccountID');
            dsAccountDocument.t_AccountDocuments.Rows[0].DocumentID=fnTrim(BRtxtDocumentID.getValue());
            dsAccountDocument.t_AccountDocuments.Rows[0].UpdateCount = dtAccountDocument.Rows[0].UpdateCount;
            dsAccountDocument.t_AccountDocuments.Rows[0].SVUpdateCount = gE("hdnSupervisionUpdateCount").value;
            dsAccountDocument.t_AccountDocuments.Rows[0].CreatedBy = dtAccountDocument.Rows[0].CreatedBy;
            if(fnGetValue("hdnIsSupervised") == "1")
                dsAccountDocument.t_AccountDocuments.Rows[0].CreatedOn=fnGetValue("txtCreatedOn");
        }   
        else if(fnGetValue("hdnEditMode").toUpperCase() == "ADD")
        {
            dsAccountDocument.t_AccountDocuments.Rows[0] = new DS_AccountCustomersOptional.DR_AccountDocuments();
            dsAccountDocument.t_AccountDocuments.Rows[0].DocumentTypeID = fnGetValue('cboDocumentType');
            dsAccountDocument.t_AccountDocuments.Rows[0].ReceivedBy = fnGetValue('txtReceivedBy');
            dsAccountDocument.t_AccountDocuments.Rows[0].ReceivedDate = fnGetUIDate('txtReceivedDate');
            dsAccountDocument.t_AccountDocuments.Rows[0].ImageID = 0;
            dsAccountDocument.t_AccountDocuments.Rows[0].LocationID = fnGetValue('cboLocationID');
            dsAccountDocument.t_AccountDocuments.Rows[0].Remarks = fnGetValue('txtRemarks');
            dsAccountDocument.t_AccountDocuments.Rows[0].CreatedBy = fnGetValue('_OperatorID');
            dsAccountDocument.t_AccountDocuments.Rows[0].Description=BRtxtDocumentID.getDescription();
            dsAccountDocument.t_AccountDocuments.Rows[0].OurBranchID=fnGetValue('hdnOurBranchID');
            dsAccountDocument.t_AccountDocuments.Rows[0].AccountID=fnGetValue('hdnAccountID');
            dsAccountDocument.t_AccountDocuments.Rows[0].DocumentID=fnTrim(BRtxtDocumentID.getValue());
            dsAccountDocument.t_AccountDocuments.Rows[0].UpdateCount = "0";
            dsAccountDocument.t_AccountDocuments.Rows[0].SVUpdateCount = gE("hdnSupervisionUpdateCount").value;
        }    
        var DocumentClassArr = fnGetSelectedValues("DocumentClass");
        for(var iDocumentClassCount = 0;iDocumentClassCount < DocumentClassArr.length; iDocumentClassCount++)
        {
            var  row = new DS_AccountCustomersOptional.DR_AccountDocuments();
            row.DocumentClassID = fnTrim(DocumentClassArr[iDocumentClassCount]);
            dsAccountDocument.t_DocumentClasses.Rows[iDocumentClassCount] = row;
        }
        if(fnGetValue("hdnIsSupervised") == "1")
        {
            var rowDoc = new DS_AccountCustomersOptional.DR_AccountDocuments();
            rowDoc.ID = dtDocClass.Rows[0].ID;
            rowDoc.Description = dtDocClass.Rows[0].Description;
            dsAccountDocument.t_AccDocClass.Rows[0] = rowDoc;
        }
        fnBtnDisable("SAVE");
        frmAccountDocuments.btnAddEditDeleteClick(PassToAjax(dsAccountDocument),fnGetValue("hdnEditMode"),strRemarks,fnGetValue('hdnSupervisionUpdateCount'),fnTrim(fnGetValue('hdnByteArray')),fnGetValue("hdnIsSupervised"),fnbtnSave_CallBack);
    
    }
    if (fnGetValue("hdnIsSupervised") == "1") {
        BRDialog(4, null, null, function (_strRemarks) {
            strRemarks = _strRemarks;
            if (strRemarks == null) {
                if (fnGetValue("hdnEditMode") == "DELETE") {
                    fnBtnEnable("DELETE");
                    return false;
                }
                return false;
            }

            frmAccountDocuments_btnAddEditDeleteClick();

        });
        
        
    }
    else {

        frmAccountDocuments_btnAddEditDeleteClick();
    }
    
    return false;
}

function fnbtnSave_CallBack(response)
{
    fnShowMsg(null,null,false);
    var res = GetAJAXRespVal(response);
    if (response.value != null && response.value.bResponse == true)
    {
        switch(fnGetControl("hdnEditMode").value.toUpperCase())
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
        fnSetValue("hdnEditMode","NONE");
        fnDisableFields('btnSave','btnEdit','btnAdd','btnDelete',"btnPrev","btnNext","btnBrowse","btnShowImage",'btnCancel');
        fnEnableFields('btnView','btnBack');
        fnClearTextBox('txtRemarks','txtDocumentImage','txtReceivedBy','txtCreatedBy','txtCreatedOn','txtModifiedBy','txtModifiedOn','txtSupervisedBy','txtSupervisedOn');
        fnSelectCombo("cboLocationID","cboDocumentType");
        fnClearDate('txtReceivedDate');
        BRtxtDocumentID.setEnable();
        BRtxtDocumentID.setValue("");
        BRtxtDocumentID.setDescription("");
        fnCboDeselectAllChk('DocumentClass',dtDocumentClass); 
        fnCboDisableAllChk("DocumentClass");
        fnClearToNormal('cboDocumentType','txtReceivedBy','txtRemarks','txtDocumentImage','txtReceivedDate');
        fnDisableFields('txtReceivedBy','cboDocumentType','txtReceivedDate','cboLocationID','txtDocumentImage','txtRemarks');
        BRtxtDocumentID.setFocus();
    }
    else
    {
        if(response.value != null)
            fnBtnEnable(fnGetValue("hdnEditMode").toUpperCase()=="DELETE"?fnGetValue("hdnEditMode").toUpperCase():"SAVE");
        else
          {
            fnShowMsg("1305",'Red',false);
            fnBtnEnable(fnGetValue("hdnEditMode").toUpperCase()=="DELETE"?fnGetValue("hdnEditMode").toUpperCase():"SAVE");
          }
    }
    response = null;
}

function fnbtnCancelClick()
{
    if(fnGetValue("hdnEditMode").toUpperCase() == "EDIT")
    {
        BRDialog(1, "1100", null, function (confirm) {
            if (!confirm)
                return false;
            fnShowMsg(null, null, false);
            fnUserRights("NONE");
            fnCboDeselectAllChk('DocumentClass', dtDocumentClass);
            fnCboDisableAllChk("DocumentClass");
            fnClearTextBox('txtDocumentImage');
            fnClearToNormal('txtReceivedDate', 'cboDocumentType', 'txtReceivedBy', 'DocumentClass');
            fnBindData();
        });
     
    }
    else if(fnGetValue("hdnEditMode").toUpperCase() == "ADD")
    {
        BRDialog(1, "1100", null, function (confirm) {
            if (!confirm)
                return false;
            fnShowMsg(null, null, false);
            fnCboDeselectAllChk('DocumentClass', dtDocumentClass);
            fnCboDisableAllChk("DocumentClass");
            fnDisableFields('cboDocumentType', 'btnSave', 'btnEdit', 'btnAdd', 'btnDelete', "btnPrev", "btnNext", 'btnShowImage', 'btnCancel', "btnBrowse");
            fnEnableFields('btnView', 'btnBack');
            fnClearTextBox('txtRemarks', 'txtDocumentImage', 'txtReceivedBy', 'txtCreatedBy', 'txtCreatedOn', 'txtModifiedBy', 'txtModifiedOn', 'txtSupervisedBy', 'txtSupervisedOn');
            fnSelectCombo("cboLocationID", "cboDocumentType");
            fnClearDate('txtReceivedDate');
            fnClearToNormal('cboDocumentType', 'txtReceivedBy', 'txtRemarks', 'txtDocumentImage', 'txtReceivedDate', 'DocumentClass');
            BRtxtDocumentID.setEnable();
            BRtxtDocumentID.setValue("");
            BRtxtDocumentID.setDescription("");
            BRtxtDocumentID.setFocus();
            fnDisableFields('txtReceivedDate', 'cboLocationID', 'txtDocumentImage', 'txtRemarks');

        });
        
        
    }
    else
    {
        fnShowMsg(null,null,false);
        fnCboDeselectAllChk('DocumentClass',dtDocumentClass);  
        fnCboDisableAllChk("DocumentClass");
        fnDisableFields('cboDocumentType','btnSave','btnEdit','btnAdd','btnDelete',"btnPrev","btnNext",'btnShowImage','btnCancel',"btnBrowse");
        fnEnableFields('btnView','btnBack');
        fnClearTextBox('txtRemarks','txtDocumentImage','txtReceivedBy','txtCreatedBy','txtCreatedOn','txtModifiedBy','txtModifiedOn','txtSupervisedBy','txtSupervisedOn');
        fnSelectCombo("cboLocationID","cboDocumentType");
        fnClearDate('txtReceivedDate');
        BRtxtDocumentID.setEnable();
        BRtxtDocumentID.setValue("");
        BRtxtDocumentID.setDescription("");
        fnClearToNormal('txtRemarks','txtDocumentImage','txtReceivedDate','cboDocumentType','txtReceivedBy','DocumentClass');
        fnDisableFields('txtReceivedDate','cboLocationID','txtDocumentImage','txtRemarks');
        BRtxtDocumentID.setFocus();
    }
    fnShowMsg("");
    return false;
}

function fnPointReject(oEdit, keyCode, oEvent, obj)
{    
    if(keyCode == 109 || keyCode == 190 || keyCode == 189 || keyCode == 110 ||( oEvent.event.shiftKey == true && keyCode == 57))
        oEvent.cancel = true;
    return;
}
function txtDocumentID_KeyDown(oEdit,oNewText,oEvent)
{    
    if(BRtxtDocumentID.IDControl_ID.Element.disabled==false)
    {
    BRtxtDocumentID.setControlStatusToFalse(oNewText);
    if (oNewText == 13) 
    {
        txtDocumentID_GetDescription(oEdit,oNewText,oEvent);
        fnbtnViewClick();
        return false;
    }
    if(oNewText != 113)
         return false;
    var AdvFilterArr = new Array();
    var UnsuperviseKey = "[OurBranchID:" + fnGetValue('hdnOurBranchID')+ "][AccountID:" + fnGetValue('hdnAccountID')+ "]";
    AdvFilterArr[0] = "BankID=\'"+ fnGetValue('_BankID')+"\'";
    BRtxtDocumentID.BrModule = "DocumentID"; 
    BRtxtDocumentID.F2KeyHelp(AdvFilterArr,UnsuperviseKey);
   }
}
function txtDocumentID_GetDescription(oEdit,oNewText,oEvent)
{
    if(!BRtxtDocumentID.checkValidControl())
    {
        gE('lblMessage').innerHTML="";
        var ret = BRtxtDocumentID.GetDescription();
        if(gE('lblMessage').innerHTML!="")  
        {
            fnSetErrorColor(BRtxtDocumentID);
            BRtxtDocumentID.setFocus();  
            fnClearImage();                
            return false;
        }
        if(ret)
        {
            fnShowMsg("");
            fnClearToNormal(BRtxtDocumentID);
        }
        else
        {
            if(BRtxtDocumentID.getValue()!="")
            {
                fnSetErrorColor(BRtxtDocumentID);
                fnShowMsg(null,'red',false);
                BRtxtDocumentID.setFocus();
            }
        } 
    }
}
function fnBindData()
{
    if(dtAccountDocument != null && dtAccountDocument.Rows.length > 0)
    {       
        BRtxtDocumentID.setValue(dtAccountDocument.Rows[0].DocumentID);
        BRtxtDocumentID.setDescription(dtAccountDocument.Rows[0].Description);
        fnSetValue("cboDocumentType",dtAccountDocument.Rows[0].DocumentTypeID);
        fnSetValue("txtReceivedBy",dtAccountDocument.Rows[0].ReceivedBy);
        fnSetUIDate("txtReceivedDate",fnCheckNull(dtAccountDocument.Rows[0].ReceivedDate));
        fnSetValue("cboLocationID",dtAccountDocument.Rows[0].LocationID);
        fnSetValue('txtRemarks' ,dtAccountDocument.Rows[0].Remarks);
        fnSetValue('hdnUpdateCount' ,dtAccountDocument.Rows[0].UpdateCount);
        fnSetValue('hdnImageID',fnCheck(dtAccountDocument.Rows[0].ImageID));
        if(dtDocumentClass != null)
            fnChkSelectedValues('DocumentClass',dtDocumentClass);
        fnSetValue("txtCreatedBy",dtAccountDocument.Rows[0].CreatedBy);
        fnSetValue("txtModifiedBy",dtAccountDocument.Rows[0].ModifiedBy);
        fnSetValue("txtSupervisedBy",dtAccountDocument.Rows[0].SupervisedBy);
        fnSetValue('txtCreatedOn',fnSetGridDate(dtAccountDocument.Rows[0].CreatedOn));
        fnSetValue('txtModifiedOn',fnSetGridDate(dtAccountDocument.Rows[0].ModifiedOn));
        fnSetValue('txtSupervisedOn',fnSetGridDate(dtAccountDocument.Rows[0].SupervisedOn));
    }
    BRtxtDocumentID.setDisable();
    fnDisableFields("btnAdd","btnView","btnSave",'btnBrowse','txtReceivedBy','cboDocumentType','txtReceivedDate','cboLocationID','txtRemarks');
    fnEnableFields("btnEdit","btnDelete","btnCancel","btnBack","btnPrev","btnNext",'btnShowImage');
    fnSetFocus("btnEdit");
    if(fnGetValue("hdnSupervisionUpdateCount") != "0")
    {
       fnShowMsg("1010",'Red',false);
       fnDisableFields("btnShowImage");
    }
    if(dtAccountDocument.Rows[0].ImageID == 0)
        fnDisableFields("btnShowImage");
}  
function fnIsValid()
{
    fnClearToNormal(BRtxtDocumentID);
    var Check = [new br_ctl_val([BRtxtDocumentID],"203502","T")];  
    if(fnDoValidate(Check) == false)
        return false;
    var Check = [new br_ctl_val("cboDocumentType","705004","T"),                                  
                 new br_ctl_val("DocumentClass","705008","T","chkList",0,0,0,"DocumentClass"),  
                 new br_ctl_val("txtReceivedBy","705003","T"),
                 new br_ctl_val("txtReceivedDate",["133005","133015"],"T","D",3,WorkingDateD)];  
    if(fnDoValidate(Check) == false)
      return false;
    if(OpeningDateD - fnGetDateObject('txtReceivedDate') > 0)
    {
        fnShowMsg("133015","Red",false);
        fnSetFocus("txtReceivedDate");
        fnSetErrorColor("txtReceivedDate");
        return false;
    }
    return true;           
}
//function fnRemarks(event)
//{
//    if(event.keyCode==27)
//       event.keyCode="";
//    else
//       return false;
//}
function fnRemarks(e)
{
    var strReason=fnGetValue("txtRemarks");
    if(strReason.length >= 255)
    {
        if(document.all)
            window.event.keyCode="";
        else if(!(e.which==8 || e.which==9 || e.which==37 || e.which==39 || e.which==46))
            e.preventDefault();//return false;    
    }    
    return false;
}

function fnValidate(ctl)
{
  var strValue = fnTrim(fnGetValue(ctl));
  if(strValue <= 0 || strValue > 255)
  {
     return false;
  }
  return true;
}

function fnStatus()
{
    if(fnGetValue('hdnAccountStatusID').toUpperCase() != "AA")
    {
        switch(fnGetValue('hdnAccountStatusID').toUpperCase())
        {
            case "AC":
            case "AB":
                fnShowMsg('141003','RED',false);break;
            case "AD":fnShowMsg('141006','RED',false);break;
        }
        return false;
    }
    else return true;
}

function fnUserRights(strEvent)
{
    Mode = strEvent;
    fnBtnDisable(Mode);
	frmAccountDocuments.UserRights(Mode,fnGetValue("hdnOurBranchID"),fnGetValue("hdnAccountID"),fnTrim(BRtxtDocumentID.getValue()),0,fnRights_CallBack);
    return false;
}
function fnRights_CallBack(response)
{
    var res = GetAJAXRespVal(response);
    if (response.value != null && response.value.bResponse == true)
    {
        fnSetValue("hdnIsSupervised",res);
        switch(Mode.toUpperCase())
        {
            case "ADD": if(!fnStatus()) 
                        {
                            fnBtnEnable(Mode);
                            return false;
                        }
                fnSetValue('hdnEditMode','ADD');
                fnClearTextBox('txtRemarks','txtCreatedBy','txtCreatedOn','txtModifiedBy','txtModifiedOn','txtSupervisedBy','txtSupervisedOn');
                fnSelectCombo('cboLocationID');
                fnCboEnableAllChk("DocumentClass");
                fnEnableFields('btnSave','btnCancel','btnBrowse','txtReceivedBy','cboDocumentType','txtReceivedDate','cboLocationID','txtRemarks');
                fnDisableFields('btnView','btnEdit','btnDelete','btnAdd','btnBack','btnShowImage','txtDocumentImage');
                BRtxtDocumentID.setDisable();
                fnClearDate('txtReceivedDate');
                fnSetFocus("cboDocumentType");
                break;
            case "EDIT":
                if(!fnStatus())
                {
                    fnBtnEnable(Mode);
                    frmAccountDocuments.UserRights("NONE",fnGetValue('hdnOurBranchID'),fnGetValue('hdnAccountID'),fnTrim(BRtxtDocumentID.getValue()));
                    return false;
                }
                fnShowMsg(null,null,false);
                fnSetValue('hdnEditMode','EDIT');
                fnCboEnableAllChk("DocumentClass");
                fnEnableFields('btnSave','btnCancel','btnBrowse','cboDocumentType','txtReceivedBy','txtReceivedDate','cboLocationID','txtRemarks');
                fnDisableFields('btnEdit','btnDelete','btnAdd','btnBack','btnPrev','btnNext','btnShowImage','txtDocumentImage');
                BRtxtDocumentID.setDisable();
                fnSetFocus('cboDocumentType');
	            break;
	        case "DELETE":if(!fnStatus())
	                      {
	                         fnBtnEnable(Mode);
	                         return false;
	        }
	            BRDialog(1, "1110", null, function (strCheck) {
	                if (strCheck == true) {
	                    fnSetValue("hdnEditMode", "DELETE");
	                    fnbtnSaveClick();
	                }
	                else
	                    fnBtnEnable(Mode);
	            });
	            
	            
	            break;
	        case "NONE":
                fnSetValue("hdnEditMode","NONE");
                break;
        }
    }
    else
    {
        if(response.value != null)
            fnBtnEnable(Mode);
        else
         {
            fnShowMsg("1305",'Red',false);
            fnBtnEnable(Mode);
         }
    }
}

function fnAssignPath()
{
    var strpath = fnGetValue("hdnPath");
    fnSetValue('txtDocumentImage',strpath);
    fnDisableFields('txtDocumentImage');
    fnSetFocus('txtRemarks');
    fnSetTabIndex(BRtxtDocumentID,'txtReceivedDate','cboLocationID','btnBrowse','txtRemarks','btnView','btnAdd','btnEdit','btnDelete','btnSave','btnSave','btnCancel','btnBack','btnPrev','btnNext','btnShowImage');
}

function fnReAssign()
{
    if(allow)
    {
        fnEnableFields('txtRemarks');
        fnSetFocus('txtRemarks');
    }
    else
    {
        fnEnableFields('btnEdit');
        fnSetFocus('btnEdit');
    }
    fnSetTabIndex(BRtxtDocumentID,'txtReceivedDate','cboLocationID','btnBrowse','txtRemarks','btnView','btnAdd','btnEdit','btnDelete','btnSave','btnSave','btnCancel','btnBack','btnPrev','btnNext','btnShowImage');
    return false;
}

function fnSetTabIndex()
{
    for (var i=0; i<arguments.length; i++) 
    {
        if(typeof(arguments[i]) == "string")
        {
            fnGetControl(arguments[i]).tabIndex = i+2;
        }
        else
        {
            arguments[0].IDControl_ID.Element.tabIndex = i+2;
        }
    }
}

function fnChkSelectedValues(cboId , dtDocumentClass)
{
    // To Select Custom COmbo values
    var cboCnt = gE(cboId).rows.length;
    for(i = 0;i<cboCnt;i++)
    {   
        for(j=0;j<dtDocumentClass.Rows.length;j++)
        {   
            if(gE(cboId+"_"+i).value == dtDocumentClass.Rows[j].DocumentClassID)
            {
                if(dtDocumentClass.Rows[j].IsSelected)
                    gE(cboId+"_"+i).checked = true;
            }
        }
    }
    var obj = DDCL_GetObject(cboId);
    obj.DisplayCheckedItems();
}

function fnCheck(itemValue)
{
    if(itemValue == null || itemValue == 'null' || itemValue == 'undefined' || itemValue == undefined || itemValue == 'Null')
        return "0";
    else
        return itemValue;
}

function fnpageUnload()
{
    if(fnGetValue('hdnEditMode').toUpperCase()=='EDIT')
    {
        frmAccountDocuments.UserRights("NONE",fnGetValue('hdnOurBranchID'),fnGetValue('hdnAccountID'),fnTrim(BRtxtDocumentID.getValue()));
    }
    dtAccountDocument = null;
    dsAccountDocument = null;
    strRemarks = null;
    Mode = "";
    fnClearImage();
    obj = null;
    ddcl_Objects = new Array();
}

