var dtAccountClassification = null;
var strRemarks;
var dtSuperData;
var Hstatus = null;
var strRemarks = null;
var Mode;
var IDPrev;
var grid;
var SaveToMainTable = false;
var ClassificationSubCodeID;
var SelectedIndex = 0;
var ClassificationSubCodeID = '';
function fnPageLoad() {
    //setHeightOpt('Maindiv');
    UrlQueryString = this.location.search;
    frmNPALegal.Data_Load(UrlQueryString, DataLoad_CallBack);
    return false;
}

function DataLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(response.value.ResponseValue);
    ClassificationSubCodeID = '';
   
    Hstatus = true;
    var ID;
    fnShowMsg(null, null, false);
    fnSetValue("hdnEditMode", "NONE");
    
    fnEnableFields("btnAdd", "btnBack", "btnHistory");
    fnSetFocus("btnAdd");
   
    fnDisableFields("btnEdit", "btnDelete", "btnSave", "btnCancel");
    fnbtnViewClick();
    
    fnClearImage();
}

function fnbtnViewClick() {
    fnShowMsg("");
    ClassificationSubCodeID = '';
    frmNPALegal.btnViewClick(fnGetValue("hdnOurBranchID"),fnGetValue("hdnAccountID"),fnGetValue("hdnLoanSeries"), fnbtnView_CallBack);
    return false;
}

function fnbtnView_CallBack(response) {
    var res = GetAJAXRespVal(response);
    dtAccountClassification = _getTable("BrNames", res[0]);
    if (dtAccountClassification == null) {
        fnEnableFields("btnAdd", "btnBack");
        fnDisableFields("btnEdit", "btnDelete", "btnSave", "btnCancel");
       // fnDisableFields("cboClassificationCodeID", "cboClassificationSubCodeID");
        fnSetFocus("btnEdit");
    }
    else {
        fnShowMsg("");
        //grid  = new BRTable("DataFormatsOptional");         
        dtAccountClassification.Columns = new Array();
        dtAccountClassification.Columns[0] = new Array("ClassDescription", "String", "ClassID");
        dtAccountClassification.Columns[1] = new Array("SubClassDescription", "String", "Class SubID");
        for (var i = 0; i < dtAccountClassification.Rows.length ; i++) {
            var _remarks = dtAccountClassification.Rows[i].Remarks;
            if (_remarks.split("~").length > 0) {
                dtAccountClassification.Rows[i].Remarks = _remarks.split("~")[0];
                dtAccountClassification.Rows[i].CourtName = _remarks.split("~")[1];
                dtAccountClassification.Rows[i].CourtFileNumber = _remarks.split("~")[2];
            }            
        }
        
         updateGrid(dtAccountClassification, "RadGridClass");

        fnDisableFields("btnEdit", "btnDelete", "btnSave", "btnCancel");
        fnEnableFields("btnAdd", "btnBack");
        fnSetFocus("btnEdit");
        //SetValid();
    }
    //var dtAccountClassification = null;
}

function fnbtnSaveClick() {
   
    if (fnIsValid() == false)
        return false;
    else {
        fnShowMsg(null, null, false);

        
        
    }
    var _remarks = fnGetValue('txtReminder');
    _remarks = _remarks + "~" + fnGetValue('txtCourtName') + "~" + fnGetValue('txtCourtFileNumber');
    frmNPALegal.btnSaveClick(_remarks, fnGetUIDate('txtReminderEndDate'), fnGetValue('hdnAccountID'), fnGetValue('hdnLoanSeries'), fnGetValue('hdnRowID'), "ADD", fnbtnSave_CallBack)

    return false;
}

function fnbtnSave_CallBack(response) {
    fnShowMsg(null, null, false);
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable("SAVE");
        return false;
    }
    if (response.value.bResponse == true) {
        switch (fnGetValue("hdnEditMode").toUpperCase()) {
            case "ADD":
                if (fnGetValue("hdnIsSupervised") == "1") {
                    fnShowMsg("1020", 'Blue', false);
                }
                else {
                    fnShowMsg("1021", 'Blue', false);
                    SaveToMainTable = true;
                }
                break;
            case "EDIT":
                if (fnGetValue("hdnIsSupervised") == "1") {
                    fnShowMsg("1020", 'Blue', false);
                }
                else {
                    fnShowMsg("1021", 'Blue', false);
                    SaveToMainTable = true;
                }
                break;
            case "DELETE":
                fnbtnViewClick();
                SaveToMainTable = true; 
                fnShowMsg("1021", 'Blue', false);
                break;
        }
        //frmNPALegal.btnViewClick(fnGetValue("hdnOurBranchID"), fnGetValue("hdnRelevantID"), fnbtnView_CallBack);
        fnbtnViewClick();
        fnEnableFields("btnAdd", "btnBack");
        fnDisableFields("btnEdit", "btnSave", "btnCancel", "btnHistory");
        
        fnDisableFields("txtReminder");
        fnSetFocus("btnBack");
        Hstatus = false;

    }
    //SetValid();
    response = null;
    return false;
}

function fnbtnCancelClick() {
    ClassificationSubCodeID = '';
    switch (fnGetControl("hdnEditMode").value.toUpperCase()) {
        case "ADD":
            BRDialog(1, "1100",null,function(confirm){
                if (!confirm)
                    return false;
                fnShowMsg(null, null, false);
                fnSetValue("hdnEditMode", "NONE");
                fnUserRights("NONE");
                if (fnGetValue("hdnAccountStatusID").toUpperCase() == "AC") {
                    fnDisableFields("btnEdit", "btnDelete", "btnSave", "btnHistory", "btnCancel");
                    fnClearToNormal("txtReminder");
                    fnDisableFields("txtReminder");
                    fnEnableFields("btnAdd", "btnBack");
                    fnSetFocus("btnBack");
                }
                else {
                    fnDisableFields("btnDelete", "btnCancel", "btnSave");
                    fnEnableFields("btnBack", "btnAdd", "btnHistory");
                   
                    fnClearToNormal("txtReminder");
                    fnDisableFields("txtReminder");
                    
                    fnSetFocus("btnBack");
                    Hstatus = true;
                }
            
            });
            
            break;
        case "EDIT":
            BRDialog(1, "1100",null,function(confirm){
            
                if (!confirm)
                return false;
                fnShowMsg(null, null, false);
                fnSetValue("hdnEditMode", "NONE");
                fnUserRights("NONE");
                if (fnGetValue("hdnAccountStatusID").toUpperCase() == "AC") {
                    fnDisableFields("btnEdit", "btnDelete", "btnSave", "btnHistory", "btnCancel");
                    fnClearToNormal("txtReminder");
                    fnDisableFields("txtReminder");
                    fnEnableFields("btnAdd", "btnBack");
                    fnSetFocus("btnBack");
                }
                else {
                    fnDisableFields("btnCancel", "btnSave");
                    fnEnableFields("btnBack", "btnEdit", "btnHistory");
                    
                    fnClearToNormal("txtReminder");
                  //  fnDisableFields("txtReminder", "txtLastReminderDate");
                  
                    fnSetFocus("btnEdit");
                    Hstatus = true;
                }
            })
            
            break;
        case "DELETE":
        case "NONE":
            fnShowMsg(null, null, false);
            fnSetValue('hdnEditMode', "NONE");
            fnDisableFields("btnCancel", "btnSave");
            fnEnableFields("btnBack", "btnEdit", "btnHistory");
            fnClearTextBox("txtReminder", 'txtCreatedBy', 'txtCreatedOn', 'txtSupervisedBy', 'txtSupervisedOn');
            fnDisableFields("txtReminder");
          
            fnSetFocus("btnEdit");
            Hstatus = true;
            //SetValid();
            break;
    }
    return false;
}
/*
function fnbtnHistoryClick()
{
    fnShowMsg(null,null,false);
    if (fnGetControl("divHistory").style.display == "none")
    {
        fnGetControl("divGdv").style.display = "none";
        fnGetControl("divHistory").style.display = "block";
        gE('btnHistory').style.display='none';
        gE('btnHide').style.display='block';
        fnDisableFields("btnEdit","btnSave","btnCancel","btnBack");
        frmNPALegal.btnViewHistoryClick(fnGetValue("hdnOurBranchID"),fnGetValue("hdnModuleTypeID"),fnGetValue("hdnRelevantID"),1,fnbtnViewHistory_CallBack);
        return false;
    }
}
*/
function fnbtnHideClick() {
    fnGetControl("divGdv").style.display = "block";
    fnGetControl("divHistory").style.display = "none";
    gE('btnHide').style.display = 'none';
    gE('btnHistory').style.display = 'block';
    if (Hstatus == true) {
        fnDisableFields("txtReminder");
        fnEnableFields("btnEdit", "btnHistory", "btnBack");
        fnDisableFields("btnSave", "btnCancel");
        fnSetFocus("btnEdit");
    }
    else {
        fnEnableFields("btnBack", "btnHistory");
        fnDisableFields("btnEdit", "btnSave", "btnCancel");
        fnSetFocus("btnHistory");
    }
    return false;
}
/*
function fnbtnViewHistory_CallBack(response)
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
        dtAccountClassification = DS_AccountCustomersOptional.getDS_AccountCustomersOptional().t_AccountClassification;
        oBDGrid = new BRTable("blocked");
        var oBDGridView = null;
        oBDGridView = ["BlockedDate", "BlockedReason" , "BlockedDescription" ,"BlockedInstructionBy" ,"UnBlockedDate", "UnBlockedReason" , "ClassificationSubCodeID" ,"UnBlockedInstructionBy"];
        oBDGrid.SetData(dtAccountClassification,oBDGridView);
        oBDGrid.EnableSelection(true);
        gE("dvBlockedDetails").innerHTML = oBDGrid;
        gE("dvBlockedDetails").style.width = screen.width - ( screen.width * 30 ) / 100;
        oBDGrid.SetSelection(0);
      }
     response = null;
}
*/
function fnStatus() {
    if (fnGetValue("hdnAccountStatusID").toUpperCase() == "AC" || fnGetValue("hdnAccountStatusID").toUpperCase() == "AD") {
        //fnDisableFields("btnEdit","btnSave","btnHistory","btnCancel");
        //fnDisableFields("cboClassificationCodeID","cboClassificationSubCodeID","txtInstructionBy");
        //fnEnableFields("btnBack");
        //fnSetFocus("btnBack");
        fnShowMsg("141003", 'Red', false);
        return false;
    }
    else return true;
}

function fnUserRights(strEvent) {
    Mode = strEvent;
    fnBtnDisable(Mode);
    ClassificationSubCodeID = '';
    frmNPALegal.UserRights(Mode, fnGetValue("hdnOurBranchID"), fnGetValue("hdnModuleTypeID"), fnGetValue("hdnAccountID"), fnGetValue("hdnLoanSeries"), fnGetValue("hdnSupervisionUpdateCount") == "" ? "0" : fnGetValue("hdnSupervisionUpdateCount"), fnRights_CallBack);
    return false;
}

function fnRights_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (response.value == null) {
        fnShowMsg("1305", 'Red', false);
        fnBtnEnable(Mode);
        return false;
    }
    if (response.value.bResponse == true) {
        fnSetValue("hdnIsSupervised", res);
        switch (Mode.toUpperCase()) {
            case "ADD": if (!fnStatus()) return false;
                Hstatus = false;
                fnSetValue("hdnEditMode", "ADD");
                fnEnableFields("txtReminder");
                fnEnableFields("btnSave", "btnCancel");
                fnDisableFields("btnEdit", "btnBack", "btnDelete", "btnHistory");
                fnSetValue("txtReminder", "");
                fnSetValue("txtReminderEndDate", "");

                //fnSetFocus("cboClassificationCodeID");
                //SetInValid();
                break;
            case "EDIT": if (!fnStatus()) return false;
                Hstatus = false;
                fnSetValue("hdnEditMode", "EDIT");
               // fnEnableFields("cboClassificationSubCodeID");
                fnEnableFields("btnSave", "btnCancel");
                fnDisableFields("btnEdit", "btnBack", "btnDelete", "btnHistory");
              //  fnSetFocus("cboClassificationCodeID");
                //SetInValid();
                break;
            case "DELETE": if (!fnStatus()) return false;
                BRDialog(1, "1110",null,function(confirm){
                    if (!confirm)
                        return false;
                    Hstatus = false;
                    fnSetValue("hdnEditMode", "DELETE");
                    
                    frmNPALegal.btnSaveClick(fnGetValue('txtReminder'), fnGetUIDate('txtReminderEndDate'), fnGetValue('hdnAccountID'), fnGetValue('hdnLoanSeries'), fnGetValue('hdnRowID'),"DELETE", fnbtnSave_CallBack)

                    fnEnableFields("btnSave", "btnCancel");
                    fnSetFocus("btnSave");
                    //SetInValid();
                })
                
                break;
            case "NONE":
                fnSetValue("hdnEditMode", "NONE");
                break;
        }
    }
    else
        fnBtnEnable(Mode);
}

function fnIsValid() {
    fnClearToNormal("txtReminder");
   
    var Common = [new br_ctl_val("txtReminderEndDate", "144024", "T", "D", 2, WorkingDate)];
    if(fnDoValidate(Common) == false)
        return false;

    if (fnGetValue('txtReminder') == "")
    {
        fnSetErrorColor('txtReminder');
        return false;
    } 
    return true;
}

function fnBindData() {
    if (fnGetValue("hdnAccountStatusID").toUpperCase() == "AB") {
        //fnSetValue("cboClassificationCodeID", dtAccountClassification.Rows[0].ClassificationCodeID);
        fnSetValue("txtReminder", dtAccountClassification.Rows[0].ClassificationSubCodeID);

    }
    else if (fnGetValue("hdnAccountStatusID").toUpperCase() == "AA" || fnGetValue("hdnAccountStatusID").toUpperCase() == "AS") {
        fnSetValue("txtReminder", dtAccountClassification.Rows[0].ClassificationSubCodeID);
        //fnSetValue("cboClassificationCodeID", dtAccountClassification.Rows[0].ClassificationCodeID);
        //fnSetValue("cboClassificationSubCodeID", dtAccountClassification.Rows[0].ClassificationSubCodeID);
    }
    if (dtAccountClassification != null && dtAccountClassification.Rows.length > 0) {
        fnSetValue('txtCreatedBy', dtAccountClassification.Rows[0].CreatedBy);
        fnSetValue('txtCreatedOn', fnSetGridDate(dtAccountClassification.Rows[0].CreatedOn));
        fnSetValue('txtSupervisedBy', dtAccountClassification.Rows[0].SupervisedBy);
        fnSetValue('txtSupervisedOn', fnSetGridDate(dtAccountClassification.Rows[0].SupervisedOn));
    }
}


function fnPageUnLoad() {
    dtAccountClassification = null;
    strRemarks = null;
    dtSuperData = null;
    Hstatus = null;
    fnClearImage();
    fnUserRights("NONE");
    if (SaveToMainTable == true) {
        window.returnValue = "ViewToCall";
    }
}


function fnDbClick() {
    var i = grid.SelectedIndex;
    var ClassID;
   
    return false;
}

function RowSelected(sender, eventArgs) {
    grid = sender;
    MasterTable = grid.get_masterTableView();
    SelectedIndex = eventArgs.get_itemIndexHierarchical()
    row = MasterTable.get_dataItems()[SelectedIndex];
    SelectedRow = row._dataItem;
    fnRowClick();
}

function fnRowClick() {
    var i = SelectedIndex;
    var ClassID;
    ClassID = dtAccountClassification.Rows[i].ClassificationCodeID;
  //  fnSetValue("cboClassificationCodeID", dtAccountClassification.Rows[i].ClassificationCodeID);
 //   ClassificationSubCodeID = dtAccountClassification.Rows[i].ClassificationSubCodeID;
   
    fnSetValue('txtCreatedBy', dtAccountClassification.Rows[i].CreatedBy);
    fnSetValue('txtCreatedOn', fnSetGridDate(dtAccountClassification.Rows[i].CreatedOn));

    fnSetValue('txtReminder', dtAccountClassification.Rows[i].Remarks);
    fnSetValue('txtCourtName', dtAccountClassification.Rows[i].CourtName);
    fnSetValue('txtCourtFileNumber', dtAccountClassification.Rows[i].CourtFileNumber);
    fnSetValue('txtReminderEndDate', fnSetGridDate(dtAccountClassification.Rows[i].RemarkDate));

    fnSetValue('txtModifiedBy', dtAccountClassification.Rows[i].ModifiedBy);
    fnSetValue('txtModifiedOn', fnSetGridDate(dtAccountClassification.Rows[i].ModifiedOn));
    fnSetValue('hdnRowID', (dtAccountClassification.Rows[i].RowID));

    fnSetValue('txtSupervisedBy', dtAccountClassification.Rows[i].SupervisedBy);
    fnSetValue('txtSupervisedOn', fnSetGridDate(dtAccountClassification.Rows[i].SupervisedOn));
    ClassificationSubCodeID = dtAccountClassification.Rows[i].ClassificationSubCodeID;
    fnEnableFields("btnAdd", "btnEdit", "btnBack", "btnDelete", "btnCancel")
    fnDisableFields("btnSave")
    return false;
}