// JScript File

var dtLoanUtilizationMain =null;
var dtLoanUtilizationLocal= null;
var dtLoanUtilization = null;
var dtUtilsLoan = null;

var txtAccountDesc_id;
var txtAccount_id;
var desc;
var IsF2Called = false;

var localMode = "";
var Mode = "";
//var oUtilGrid = null;
var iAmount = 0;
var iSLNo = 0;
var EventID="";
var iStartDate = null;
var MasterTable = null;
var row = null;
var cell = null;


function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoanUtilization.Data_Load(UrlQueryString, fnPageLoad_CallBack);
    return false;
}

function fnPageLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(res);    
    fnEnableFields("btnView");
    fnEnableFields("txtAccount");
    fnDisableFields("txtSLNo", "txtUtilizationAmount", "txtDescription", "txtDate", "cboUtilizationType");
    BRtxtVerifiedBy.setDisable();
    fnClearDate("txtDate");
    BRtxtClientID.setEnable();
    fnSetFocus("txtAccount");
    fnSetValue("hdnEditMode", "NONE");  
}
function fnbtnViewClick()
{ 
    fnClearToNormal(BRtxtBranchID,BRtxtClientID,'txtAccount','txtAccountDesc');
    if(fnGetValue("txtAccount") =="" && fnTrim(BRtxtClientID.getDescription())!="")
    {
       var Common = [new br_ctl_val([BRtxtBranchID],"1501","T"),
                    new br_ctl_val([BRtxtClientID],"1595","T")];
       if(fnDoValidate(Common) == false)
            return false;
    }
    else if(fnGetValue("txtAccount") !="" && fnTrim(BRtxtClientID.getDescription())=="")
    {
       var Common = [new br_ctl_val([BRtxtBranchID],"1501","T"),
                    new br_ctl_val("txtAccount","1520","T")];
      if(fnDoValidate(Common) == false)
            return false;
    } 
    else
    {
      var Common = [new br_ctl_val([BRtxtBranchID],"1501","T"),
                    new br_ctl_val("txtAccount","1520","T")];
       if(fnDoValidate(Common) == false)
            return false;         
    } 
    fnShowMsg(""); 
    fnBtnDisable("VIEW");
    frmLoanUtilization.btnViewClick(BRtxtBranchID.getValue(),BRtxtClientID.getValue(),fnGetValue("txtAccount"),btnView_CallBack);    
       return false;
}

function btnView_CallBack(response)
{
    var ds = GetAJAXRespVal(response);
    
        eval(ds[0]);
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("VIEW");
        return false; 
    }    
    if(response.value.bResponse == true)
    {
        fnSetValue("hdnEventID",ds[3]);
        if(parseInt(fnGetValue("hdnEventID")) != 5)
        {
            fnSetValue("hdnEditOperator",ds[2]);
            fnSetValue("hdnSVUpdateCount",ds[1]);
            dtUtilsLoan = DS_LoanUtilization.getDS_LoanUtilization().t_Loans;
            if(dtUtilsLoan.Rows.length > 0)
            {
                BRtxtClientID.setValue(dtUtilsLoan.Rows[0].ClientID);
                BRtxtClientID.setDescription(dtUtilsLoan.Rows[0].ClientName);
                fnSetValue("txtAccount",dtUtilsLoan.Rows[0].AccountID);
                fnSetValue("txtAccountDesc",dtUtilsLoan.Rows[0].AccountName);
                fnSetValue("txtLoanSeries",dtUtilsLoan.Rows[0].LoanSeries);
                fnSetValue("txtGroupID",dtUtilsLoan.Rows[0].GroupID);
                fnSetValue("txtDisbursedDate",fnSetGridDate(dtUtilsLoan.Rows[0].FirstDisbursementDate));
                fnSetValue("txtLoanAmount",dtUtilsLoan.Rows[0].DisbursedAmount);
                iStartDate = dtUtilsLoan.Rows[0].FirstDisbursementDate;
            }
            dtLoanUtilizationMain = DS_LoanUtilization.getDS_LoanUtilization().t_LoanUtilization;
            dtLoanUtilizationLocal = DS_LoanUtilization.getDS_LoanUtilization().t_LoanUtilization;
            dtLoanUtilization = DS_LoanUtilization.getDS_LoanUtilization().t_LoanUtilization;
            iSLNo = (parseInt(dtLoanUtilizationLocal.Rows.length) + parseInt(1));
            iSLNo = (dtLoanUtilizationLocal.Rows[dtLoanUtilizationLocal.Rows.length-1] != undefined) ? (parseInt(dtLoanUtilizationLocal.Rows[dtLoanUtilizationLocal.Rows.length-1].SLNo) + parseInt(1)) : (dtLoanUtilizationLocal.Rows.length + parseInt(1));
        }        
        fnSetValue("hdnEditMode","NONE");
        switch(parseInt(fnGetValue("hdnEventID")))
        {
             case 0:
                if(dtLoanUtilization.Rows.length >0) {

                    fnBindGrid(dtLoanUtilizationLocal);
//                    oUtilGrid.EnableSelection(true);
                    fnEnableFields("btnEdit","btnDelete","btnCancel");                            
                    fnDisableFields("btnView","txtAccount");
                    BRtxtClientID.setDisable();
                    BRtxtBranchID.setDisable();
                    fnSetFocus("btnEdit");                    
                }
                else {

                    fnShowMsg("1011","Red",false);
                    fnBindGrid(dtLoanUtilizationLocal);                    
                    fnEnableFields("btnAdd","btnCancel");
                    fnDisableFields("btnView","btnEdit","btnSave","btnDelete","txtAccount");
                    BRtxtClientID.setDisable();
                    BRtxtBranchID.setDisable();
                    fnSetFocus("btnAdd");
                }     
                Mode = "NONE";
                localMode = "NONE";           
                break;
             case 2:
                    fnShowMsg('1012','RED',false);
                    fnEnableFields("btnCancel");
                    fnDisableFields("btnEdit","btnAdd",'btnSave','btnView','btnDelete','txtAccount');
                    BRtxtClientID.setDisable();
                    BRtxtBranchID.setDisable();
                    fnSetFocus("btnCancel");
                    Mode = "NONE";
                    localMode = "NONE";                    
                    //fnBindGrid(dtLoanUtilizationLocal);                    
                    break;
             case 3:
                    fnShowMsg('1013','RED',false);        
                    fnEnableFields("btnCancel");
                    fnDisableFields("btnEdit","btnAdd",'btnSave','btnView','btnDelete','txtAccount');
                    BRtxtClientID.setDisable();
                    BRtxtBranchID.setDisable();
                    fnSetFocus("btnCancel");
                    Mode = "NONE";
                    localMode = "NONE";
                    fnBindGrid(dtLoanUtilizationLocal);
                    break;
             case 4:
                    fnEnableFields("btnCancel");
                    fnDisableFields("btnEdit","btnAdd",'btnSave','btnView','btnDelete','txtAccount');
                    BRtxtClientID.setDisable();
                    BRtxtBranchID.setDisable();
                    fnShowMsg('1014','RED',false);
                    fnSetFocus("btnCancel");
                    Mode = "NONE";
                    localMode = "NONE";
                    fnBindGrid(dtLoanUtilizationLocal);
                    break;
        }
    }
    else
         fnBtnEnable("VIEW");
         if(response.value.ErrorCode =="430002")
         {
             fnSetFocus('txtAccount');
             fnSetErrorColor('txtAccount');     
         }
}

function fnbtnNewClick()
{
    fnShowMsg("");
    if(dtLoanUtilizationLocal!=null)
    {
        if(dtLoanUtilizationLocal.Rows.length >= 1)
        {}
        else
        {
             BRtxtVerifiedBy.setValue("");
             BRtxtVerifiedBy.setDescription("");
             fnClearDate('txtDate');
        }
    }
    fnClearTextBox("txtSLNo","txtUtilizationAmount","txtDescription","txtModifiedBy","txtModifiedOn","txtSupervisedBy","txtSupervisedOn","txtCreatedOn","txtCreatedBy");
    fnEnableFields("cboUtilizationType","btnClear","btnUpdate","txtUtilizationAmount","txtDescription","txtDate");
    BRtxtVerifiedBy.setEnable();
    fnSelectCombo('cboUtilizationType');
    fnDisableFields('btnSave','btnNew','btnRemove','btnAlter');
    fnSetFocus("txtDate");
    localMode = "NEW";
    fnSetValue("txtSLNo",iSLNo);
//    oUtilGrid.EnableSelection(false);
    return false;
}

function fnbtnAlterClick()
{
   fnShowMsg("");
   BRtxtVerifiedBy.setEnable();
   fnEnableFields("btnClear","btnUpdate","txtDate","txtUtilizationAmount","txtDescription","cboUtilizationType");
//   if (WorkingDate - fnGetDateObject('txtDate') > 0) 
//   {
//       fnShowMsg('220007','Red',false); 
//       return;
//   }
   fnDisableFields('btnSave','btnNew','btnRemove','btnAlter');
   fnSetFocus("txtDate");
   fnDisableFields('btnAlter','btnRemove','btnNew');
   localMode = "ALTER";
   //   oUtilGrid.EnableSelection(false);
   return false;
   
}

function fnbtnRemoveClick() {
    indx = GetSelectedIndex();

   if(dtLoanUtilizationLocal.Rows.length==1  && fnGetValue("hdnEditMode")=="EDIT")
   {
     fnShowMsg('443204','RED',false);
     fnSetFocus("btnCancel");
     return false;
   }
   BRDialog(1, "1100", null, function (confirm) {
       if (confirm == true) {

           var index = fnGetRowIndex(dtLoanUtilizationLocal, dtLoanUtilization);
           var operation = dtLoanUtilizationLocal.Rows[indx].ButtonMark;
           if (operation == "N") {

               var ind = dtLoanUtilizationLocal.Rows[indx].SLNo;
               for (var i = ind - 1; i < dtLoanUtilizationLocal.Rows.length; i++) {

                   dtLoanUtilizationLocal.Rows[i].SLNo = i;
               }
               iSLNo = i;
               dtLoanUtilizationLocal.Rows.splice(indx, 1);
               dtLoanUtilization.Rows.splice(index, 1);
               fnBindGrid(dtLoanUtilizationLocal);
               //            oUtilGrid.EnableSelection(true);
               for (var i = ind - 1; i < dtLoanUtilization.Rows.length; i++) {

                   dtLoanUtilization.Rows[i].SLNo = (i + 1);
               }
               if (dtLoanUtilizationLocal.Rows.length == 0) {
                   fnClearDate('txtDate');
                   BRtxtVerifiedBy.setEnable();
                   BRtxtVerifiedBy.setValue("");
                   BRtxtVerifiedBy.setDescription("");
                   fnSelectCombo('cboUtilizationType');
                   fnDisableFields('btnSave', 'btnAlter', 'btnUpdate', 'btnClear', 'btnRemove');
                   fnClearTextBox('txtSLNo', 'txtUtilizationAmount', 'txtDescription', 'txtCreatedBy', 'txtCreatedOn', 'txtModifiedBy', 'txtModifiedOn', 'txtSupervisedBy', 'txtSupervisedOn');
                   fnEnableFields('btnNew', 'btnCancel');
                   //fnEnableFields('btnNew','btnSave','btnCancel');
                   fnDisableFields('btnAdd', 'btnEdit');
                   fnSetFocus('btnNew');
               }
               else {
                   fnEnableFields('btnSave');
                   fnSetFocus('btnAlter');
               }
           }
           else {
               dtLoanUtilizationLocal.Rows.splice(indx, 1);
               fnUpdateRow(dtLoanUtilization, index, "R");
               fnBindGrid(dtLoanUtilizationLocal);
               //            oUtilGrid.EnableSelection(true);
               fnSetFocus('btnAlter');
           }
           //        iAmount = 0;
           //        for (var i = 0; i<dtLoanUtilizationLocal.Rows.length; i++)
           //        {
           //            iAmount = (parseInt(iAmount) + parseInt(dtLoanUtilizationLocal.Rows[i].InstallmentAmount));
           //        }
           //        fnSetValue('txtRepaymentAmount',iAmount); 
       }
   });
   
   return false;
}

function fnUpdateSLNo()
{
    for (var i = 0; i<dtLoanUtilization.Rows.length; i++)
    {
        dtLoanUtilizationLocal.Rows[i].SLNo = i;
    }
    iSLNo = parseInt(i) + parseInt(1);
}

function fnbtnUpdateClick() {
    
    indx = GetSelectedIndex();

    fnClearToNormal('txtDate','cboUtilizationType','txtUtilizationAmount','txtDescription');
    if(fnIsValid() == false)
        return false;   
    if(fnGetValue("txtUtilizationAmount") <= 0)
    {
        fnShowMsg('190507','Red',false);
        fnSetErrorColor("txtUtilizationAmount");
        fnSetFocus("txtUtilizationAmount");
        return false;
    }         
    fnShowMsg("");
    if(localMode =="ALTER")
    {      
         var index=fnGetRowIndex(dtLoanUtilizationLocal,dtLoanUtilization);
         var operation = dtLoanUtilizationLocal.Rows[indx].ButtonMark;
         if(operation=="N")
         {
            fnUpdateRow(dtLoanUtilizationLocal,indx,"N");
            fnUpdateRow(dtLoanUtilization,index,"N");
         }
         else
         {
           fnUpdateRow(dtLoanUtilizationLocal,indx,"A");
           fnUpdateRow(dtLoanUtilization,index,"A");
        }
    }
    else
         AddNewRow(dtLoanUtilizationLocal,dtLoanUtilization,"N");
//    iAmount = 0;
//    for (var i = 0; i<dtLoanUtilization.Rows.length; i++)
//    {
//        iAmount = (parseInt(iAmount) + parseInt(dtLoanUtilization.Rows[i].InstallmentAmount));
//    }
//    fnSetValue('txtRepaymentAmount',iAmount);         
    fnSelectCombo('cboUtilizationType');
    fnBindGrid(dtLoanUtilizationLocal);
    BRtxtVerifiedBy.setDisable();
 
    fnDisableFields('btnUpdate','btnClear','txtDate','cboUtilizationType','txtUtilizationAmount','txtDescription');
    fnEnableFields('btnNew','btnSave','btnAlter','btnRemove');
//    oUtilGrid.EnableSelection(true);
//    oUtilGrid.Disable(false);
    fnSetFocus('btnAlter');
    localMode = "NONE";
    return false;   
}
function fnbtnClearClick()
{
    fnShowMsg("");
    BRDialog(1, "1100", null, function (confirm) {

        if (confirm == true) {
            if (dtLoanUtilizationLocal.Rows.length == 0) {
                fnClearTextBox('txtSLNo', 'txtUtilizationAmount', 'txtDescription');
                fnClearDate('txtDate');
                BRtxtVerifiedBy.setValue("");
                BRtxtVerifiedBy.setDescription("");
                BRtxtVerifiedBy.setDisable();
                fnEnableFields('btnNew', 'btnCancel');
                //fnEnableFields('btnNew','btnSave','btnCancel');
                fnDisableFields('btnSave', 'cboUtilizationType', 'txtDate', 'btnAlter', 'btnUpdate', 'btnRemove', 'btnClear');
                fnShowMsg(null, null, false);
                fnClearToNormal('txtDate', "cboUtilizationType", 'txtUtilizationAmount', 'txtDescription');
                fnSelectCombo('cboUtilizationType');
                fnSetFocus('btnNew');
                return false;
            }
            fnShowMsg(null, null, false);
            fnClearDate('txtDate');
            fnClearTextBox('txtSLNo', 'txtUtilizationAmount', 'txtDescription');
            BRtxtVerifiedBy.setDisable();
            fnDisableFields('cboUtilizationType', 'txtDate', 'btnClear', 'btnUpdate');
            fnEnableFields('btnSave', 'btnAlter', 'btnRemove', 'btnNew');
            fnSetFocus('btnAlter');
            //        oUtilGrid.SetSelection(0); 
            localMode = "NONE";
            //        oUtilGrid.EnableSelection(true);
            fnClearToNormal('txtDate', 'cboUtilizationType', 'txtUtilizationAmount', 'txtDescription');
        }
    });

    return false;
}

function fnbtnSaveClick()
{    
    fnShowMsg(null,null,false);
    if(fnIsValid() == false)
        return false;  
        
    if(dtLoanUtilization)
    {
        iAmount = 0;
        for (var i = 0; i<dtLoanUtilization.Rows.length; i++)
        {
            if(dtLoanUtilization.Rows[i] && dtLoanUtilization.Rows[i].SLNo != fnGetValue("txtSLNo"))
            {  
                iAmount = (parseInt(iAmount) + parseFloat(dtLoanUtilization.Rows[i].UtilizeAmount));
            }
        }
        if(!ParseToBool(AllowGrtLA))
        {
            if((iAmount + parseFloat(fnGetValue("txtUtilizationAmount"))) > fnGetValue('txtLoanAmount'))
            {
                fnShowMsg('850501','Red',false);
                //fnSetErrorColor("txtUtilizationAmount");
                //fnSetFocus("txtUtilizationAmount");
                return false; 
            }
        }
    }
    else
    {
        if(!ParseToBool(AllowGrtLA))
        {
            if(fnGetValue("txtUtilizationAmount") > fnGetValue('txtLoanAmount'))
            {
                fnShowMsg('800008','Red',false);
                //fnSetErrorColor("txtUtilizationAmount");
                //fnSetFocus("txtUtilizationAmount");
                return false; 
            }
        }
    }    
    fnShowMsg("");
    bAllowSave = false;
    for(var i=0;i< dtLoanUtilization.Rows.length;i++)
    {
        if(dtLoanUtilization.Rows[i].ButtonMark == "N" || dtLoanUtilization.Rows[i].ButtonMark == "A" || dtLoanUtilization.Rows[i].ButtonMark == 'D' || dtLoanUtilization.Rows[i].ButtonMark != undefined)
            bAllowSave = true; 
    }
    if(bAllowSave == false)
    {
        fnShowMsg('1022','RED',false);
        return false ;
    } 
    var strRemarks;
    if (fnGetValue("hdnIsSupervised") == "1")
    {
        BRDialog(4, null, null, function (_strRemarks) {
            strRemarks = _strRemarks;
            if (strRemarks == null) return false;

            var DataSet = DS_LoanUtilizationSave.getDS_LoanUtilizationSave();
            DataSet.t_LoanUtilization = dtLoanUtilization;
            if (Mode == "EDIT") {
                DataSet.t_LoanUtilization.Rows[0].ModifiedBy = fnGetValue('_OperatorID');
                //DataSet.t_LoanUtilization.Rows[0].ModifiedOn = fnSetGridDate(WorkingDate);
            }
            fnBtnDisable("SAVE");
            frmLoanUtilization.btnSaveClick(PassToAjax(DataSet), Mode.toUpperCase(), strRemarks, fnGetValue("hdnSVUpdateCount") == "" ? 0 : fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnIsSupervised"), fnbtnSave_CallBack);
        });
       
    }    
    var DataSet = DS_LoanUtilizationSave.getDS_LoanUtilizationSave();
    DataSet.t_LoanUtilization = dtLoanUtilization;     
    if(Mode == "EDIT")
    {
        DataSet.t_LoanUtilization.Rows[0].ModifiedBy = fnGetValue('_OperatorID');
        //DataSet.t_LoanUtilization.Rows[0].ModifiedOn = fnSetGridDate(WorkingDate);
    }
    fnBtnDisable("SAVE");
    frmLoanUtilization.btnSaveClick(PassToAjax(DataSet),Mode.toUpperCase(),strRemarks,fnGetValue("hdnSVUpdateCount")==""?0:fnGetValue("hdnSVUpdateCount"),fnGetValue("hdnIsSupervised"),fnbtnSave_CallBack);
    return false;
}  

function fnbtnSave_CallBack(response)
{
    fnShowMsg(null,null,false);
    var res = GetAJAXRespVal(response);   
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable(Mode.toUpperCase()=="DELETE"?Mode.toUpperCase():"SAVE");            
        return false; 
    }
    if(response.value.bResponse == true)
    {
        dtLoanUtilization.Rows.length =0;
        dtLoanUtilizationLocal.Rows.length =0;
        dtLoanUtilizationMain.Rows.length = 0;
        fnBindGrid(dtLoanUtilizationLocal);   
        fnClearFields();        
        switch(Mode.toUpperCase())
        {
          case "ADD":
          case "EDIT":
            if(fnGetValue("hdnIsSupervised") == "1")
                fnShowMsg('1020','blue',false);
            else
                fnShowMsg('1021','blue',false);                       
            break;   
         case "DELETE":
            if(fnGetValue("hdnIsSupervised")=="1")
                fnShowMsg('1030','blue',false);
            else
                fnShowMsg('1031','blue',false);
            break;
        } 
        fnSetFocus("txtAccount");
        Mode = "NONE";
        localMode ="NONE";     
    }
    else
        fnBtnEnable(Mode.toUpperCase()=="DELETE"?Mode.toUpperCase():"SAVE");
}

function fnDelete()
{
    BRDialog(1, "1100", null, function (confirm) {
        if (confirm == true) {
            var strRemarks = null;
            if (fnGetValue("hdnIsSupervised") == "1") {
                strRemarks = BRDialog(4);
                if (strRemarks == null) {
                    if (Mode == "DELETE")
                        fnBtnEnable("DELETE");
                    return false;
                }

            }
            fnSetValue("hdnRemarks", strRemarks);
            frmLoanUtilization.btnSaveClick(PassToAjax(null), Mode.toUpperCase(), strRemarks, fnGetValue("hdnSVUpdateCount") == "" ? 0 : fnGetValue("hdnSVUpdateCount"), fnGetValue("hdnIsSupervised"), fnbtnSave_CallBack);
        }
        else
            fnBtnEnable("DELETE");
    });
    
}
function fnbtnCancelClick()
{
    switch(fnGetValue("hdnEditMode").toUpperCase())
    {
        case "ADD":
            BRDialog(1, "1100", null, function (confirm) {
                if (!confirm)
                    return false;
                dtLoanUtilization.Rows.length = 0;
                dtLoanUtilizationLocal.Rows.length = 0;
                dtLoanUtilizationMain.Rows.length = 0;
                fnClearFields();
                //            gE("GridDiv").innerHTML ="";
                Mode = "NONE";
                localMode = "NONE";
                fnSetValue("hdnEditMode", "NONE");
            });
          
            break;
        case "EDIT":
            BRDialog(1, "1100", null, function (confirm) {
                if (!confirm)
                    return false;
                fnEnableFields("btnCancel", "btnDelete", "btnEdit");
                fnDisableFields('btnRemove', 'btnNew', 'btnAlter', "btnAdd", "btnClear", "btnUpdate", 'cboUtilizationType', "txtDate", "txtUtilizationAmount", "btnSave", "txtDescription");
                BRtxtVerifiedBy.setDisable();
                fnSelectCombo('cboUtilizationType');
                fnRecoverData();
                fnBindGrid(dtLoanUtilizationLocal);
                //            oUtilGrid.EnableSelection(true); 
                fnSetFocus("btnEdit");
                fnUserRights("NONE");
            });
                               
            break;
       case "DELETE":
            fnClearFields();
//            gE("GridDiv").innerHTML ="";
            fnSetFocus("txtAccount");
            break;
       case "NONE":
            fnClearFields();
//            gE("GridDiv").innerHTML ="";
            fnSetFocus("txtAccount");
            break;
     }
     fnShowMsg("");
     iSLNo = (parseInt(dtLoanUtilizationLocal.Rows.length) + parseInt(1));
     fnClearToNormal("txtDate","cboUtilizationType","txtUtilizationAmount","txtDescription");
     return false;
}
function fnOnKeyDown(event)
{
    fnShowMsg("");
    if(event.keyCode == 13)
        fnbtnViewClick();
}
function fnAlphaNumKeyPressed(oEdit, keyCode, oEvent, obj)
{     
    if(keyCode >= 97 && keyCode <= 122)
    {
        oEvent.keyCode =keyCode-32;
        gE('txtGLSubAccountTypeID').value += oEvent.keyCode;
    }
}

function fnBindGrid(dt)
{
    if (dt != null) {
        updateGrid(dt);
    }
//    oUtilGrid  = new BRTable("LnUtilize");
//    var SubACView = ["SLNo","UtilizeDate", "VerifiedBy", "OfficerName" ,"UtilizeType","UtilizeAmount","Description"];
//    oUtilGrid.SetData(dt,SubACView); 
//    oUtilGrid.RegisterControlIndex([["txtSLNo", "SLNo"],["txtDate" , "UtilizeDate"],[BRtxtVerifiedBy,'VerifiedBy','OfficerName'],["cboUtilizationType" ,"UtilizeTypeID"],["txtUtilizationAmount" ,"UtilizeAmount"],["txtDescription" ,"Description"],["hdnUpdateCount", "UpdateCount"]]);
//    oUtilGrid.CallOnSelection = fnOnRowClick;
//    gE("GridDiv").innerHTML = oUtilGrid;
//    gE("GridDiv").style.width = screen.width - ( screen.width * 17 ) / 100;
//    oUtilGrid.EnableSelection(false);
//    oUtilGrid.SetSelection(0);
//    fnOnRowClick();
}

//var rowIndex = 0;
//var SelectedRow = 0;

function RowSelected(sender, eventArgs) {
    grid = sender;
    MasterTable = grid.get_masterTableView();
    row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
    SelectedRow = row._dataItem;
    OnRowSelection(SelectedRow);
}

function OnRowSelection(SelectedRow) {
    if (dtLoanUtilization != null && dtLoanUtilization.Rows.length > 0) {
        fnSetValue('txtSLNo', fnCheckNull(SelectedRow.SLNo));
        fnSetValue('txtDate', fnSetGridDate(SelectedRow.UtilizeDate));
        BRtxtVerifiedBy.setValue(fnCheckNull((SelectedRow.VerifiedBy == undefined ? "" : SelectedRow.VerifiedBy)), fnCheckNull((SelectedRow.OfficerName == undefined ? "" : SelectedRow.OfficerName)));
        fnSetValue('cboUtilizationType', fnCheckNull(SelectedRow.UtilizeTypeID));
        fnSetValue('txtDescription', fnCheckNull(SelectedRow.Description));
        fnSetValue('hdnUpdateCount', fnCheckNull(SelectedRow.UpdateCount));
    }
    //
    fnOnRowClick();
}

function GetSelectedIndex() {
    if (row == null) {
        if (MasterTable != null)
            row = MasterTable.get_dataItems()[0];
    }
    j = row != undefined && row != null ? row._itemIndexHierarchical : 0;

    return j;
}

//function RowSelected(sender, eventArgs) {
//    var grid = sender;
//    var MasterTable = grid.get_masterTableView();
//    var row = MasterTable.get_dataItems()[eventArgs.get_itemIndexHierarchical()];
//    SelectedRow = row._dataItem;
//    rowIndex = parseInt(row._itemIndexHierarchical);

//    OnRowSelection(SelectedRow);
//}

//function OnRowSelection(SelectedRow) {
//    if (dtLoanUtilization != null && dtLoanUtilization.Rows.length > 0) {
////        oUtilGrid.RegisterControlIndex([["txtSLNo", "SLNo"], ["txtDate", "UtilizeDate"], [BRtxtVerifiedBy,
////        'VerifiedBy', 'OfficerName'], ["cboUtilizationType", "UtilizeTypeID"],
////         ["txtUtilizationAmount", "UtilizeAmount"], ["txtDescription", "Description"],
////          ["hdnUpdateCount", "UpdateCount"]]);

//        fnSetValue('txtSLNo', fnCheckNull(SelectedRow.SLNo));
//        fnSetValue('txtDate', fnSetGridDate(SelectedRow.UtilizeDate));
//        BRtxtVerifiedBy.setValue(fnCheckNull((SelectedRow.VerifiedBy == undefined ? "" : SelectedRow.VerifiedBy)), fnCheckNull((SelectedRow.OfficerName == undefined ? "" : SelectedRow.OfficerName)));
//        fnSetValue('cboUtilizationType', fnCheckNull(SelectedRow.UtilizeTypeID));
//        fnSetValue('txtDescription', fnCheckNull(SelectedRow.Description));
//        fnSetValue('hdnUpdateCount', fnCheckNull(SelectedRow.UpdateCount));


////        fnSetValue('txtSupervisedBy', fnCheckNull((SelectedRow.SupervisedBy == undefined ? "" : SelectedRow.SupervisedBy)));
////        fnSetValue('txtSupervisedOn', fnSetGridDate((SelectedRow.SupervisedOn == undefined ? "" : SelectedRow.SupervisedOn)));
////        fnSetValue('hdnUpdateCount', (SelectedRow.UpdateCount == undefined ? "1" : SelectedRow.UpdateCount));
////        fnSetValue('cboWorkflowStage', fnCheckNull((SelectedRow.WFAdvStageID == undefined ? "" : SelectedRow.WFAdvStageID)));
////        //fnSetValue('BRtxtContractFormatID', fnCheckNull((SelectedRow.ContractFormatID == undefined ? "" : SelectedRow.ContractFormatID)));
////        BRtxtContractFormatID.setValue(fnCheckNull((SelectedRow.ContractFormatID == undefined ? "" : SelectedRow.ContractFormatID)));
////        BRtxtContractFormatID.setDescription(fnCheckNull((SelectedRow.Description == undefined ? "" : SelectedRow.Description)));
//    }
//}

function fnOnRowClick() {
    indx = GetSelectedIndex();

    if(dtLoanUtilizationLocal.Rows.length > 0 ) {

        fnSetValue("txtCreatedOn", fnSetGridDate(dtLoanUtilizationLocal.Rows[indx].CreatedOn));
        fnSetValue("txtCreatedBy", fnCheckNull(dtLoanUtilizationLocal.Rows[indx].CreatedBy));
        fnSetValue("txtModifiedBy", fnCheckNull(dtLoanUtilizationLocal.Rows[indx].ModifiedBy));
        fnSetValue("txtModifiedOn", fnSetGridDate(dtLoanUtilizationLocal.Rows[indx].ModifiedOn));
        fnSetValue("txtSupervisedBy", fnCheckNull(dtLoanUtilizationLocal.Rows[indx].SupervisedBy));
        fnSetValue("txtSupervisedOn", fnSetGridDate(dtLoanUtilizationLocal.Rows[indx].SupervisedOn));
        fnSetValue("hdnUpdateCount", dtLoanUtilizationLocal.Rows[indx].UpdateCount);
        if(fnGetControl('btnAlter').isDisabled == false)
            fnSetFocus('btnAlter');
    }
}

function fnClearFields()
{
    fnEnableFields('btnView','txtAccount');
    BRtxtClientID.setEnable();
    BRtxtBranchID.setEnable();
    fnSetValue(BRtxtBranchID,fnGetValue("_BranchID"),fnGetValue("_BranchName"));
    fnDisableFields('btnAdd','btnEdit','btnDelete','btnSave','btnCancel','btnNew','btnAlter','btnRemove','btnUpdate','btnClear');    
    fnClearDate("txtDate");
    fnClearTextBox("txtAccountDesc","txtAccount","txtLoanAmount","txtDisbursedDate","txtLoanSeries","txtGroupID","txtSLNo","txtUtilizationAmount","txtDescription","txtModifiedBy","txtModifiedOn","txtSupervisedBy","txtSupervisedOn","txtCreatedOn","txtCreatedBy");
    fnSelectCombo('cboUtilizationType');
    BRtxtVerifiedBy.setValue("");
    BRtxtVerifiedBy.setDescription("");
    BRtxtClientID.setValue("");
    BRtxtClientID.setDescription("");
    fnClearToNormal(BRtxtVerifiedBy);
    fnEnableFields("btnView");
    fnEnableFields("txtAccount");     
    fnDisableFields("txtSLNo","txtUtilizationAmount","txtDescription","txtDate","cboUtilizationType");
    BRtxtVerifiedBy.setDisable();
    BRtxtClientID.setEnable();
    fnSetValue("hdnEditMode","NONE");  
    fnSetFocus('txtAccount');    
}
function fnGetRowIndex(dtLoanUtilizationLocal, dtLoanUtilization) {
    indx = GetSelectedIndex();

    for(var i=0;i<dtLoanUtilization.Rows.length;i++)
    {
        if (dtLoanUtilizationLocal.Rows[indx].SLNo == dtLoanUtilization.Rows[i].SLNo)
        return i;
    }
}
function fnUpdateRow(dt,index,Operation)
{
    var row = dt.Rows[index];
    row = new DS_LoanUtilization.DR_LoanUtilization();    
    row.OurBranchID       =   BRtxtBranchID.getValue();
    row.AccountID         =   fnGetValue('txtAccount');
    row.LoanSeries        =   fnGetValue('txtLoanSeries');
    row.SLNo              =   fnGetValue('txtSLNo');
    row.UtilizeDate       =   fnGetUIDate("txtDate");
    row.UtilizeTypeID     =   fnGetValue("cboUtilizationType");
    row.UtilizeType       =   fnGetComboText("cboUtilizationType");
    row.UtilizeAmount     =   fnGetValue("txtUtilizationAmount");
    row.VerifiedBy        =   BRtxtVerifiedBy.getValue();
    row.Description       =   fnGetValue("txtDescription");
    row.OfficerName       =   BRtxtVerifiedBy.getDescription();;
    row.ButtonMark        =   Operation;
    row.UpdateCount       =   fnGetValue('hdnUpdateCount');
    if(Operation == "N")
    {
        row.CreatedBy     =   fnGetValue('_OperatorID');
        row.CreatedOn     =   formatDateString(WorkingDate);
        row.UpdateCount   =   "1";
    }
    else
    {
        row.CreatedBy     =  fnGetValue('txtCreatedBy');
        row.CreatedOn     =  fnGetValue("txtCreatedOn");
        row.ModifiedBy    =  fnGetValue('_OperatorID');
        row.ModifiedOn    =  formatDateString(WorkingDate);
    }
    dt.Rows[index] = row;
}
function AddNewRow(dtLoanUtilizationLocal,dtLoanUtilization,operation)
{
    fnAssignData(dtLoanUtilizationLocal,operation);
    fnAssignData(dtLoanUtilization,operation);
    iSLNo = parseInt(iSLNo) + parseInt(1);
}
function fnAssignData(dt,operation)
{
    var row = dt.Rows[dt.Rows.length];
    row = new DS_LoanUtilization.DR_LoanUtilization();  
    row.OurBranchID       =   BRtxtBranchID.getValue();
    row.AccountID         =   fnGetValue('txtAccount');
    row.LoanSeries        =   fnGetValue('txtLoanSeries');
    row.SLNo              =   fnGetValue('txtSLNo');
    row.UtilizeDate       =   fnGetUIDate("txtDate");
    row.UtilizeTypeID     =   fnGetValue("cboUtilizationType");
    row.UtilizeType       =   fnGetComboText("cboUtilizationType");
    row.UtilizeAmount     =   fnGetValue("txtUtilizationAmount");
    row.VerifiedBy        =   BRtxtVerifiedBy.getValue();
    row.Description       =   fnGetValue("txtDescription");
    row.OfficerName       =   BRtxtVerifiedBy.getDescription();;
    row.ButtonMark        =   operation;
    row.UpdateCount       =   fnGetValue('hdnUpdateCount');
    row.CreatedBy         =   fnGetValue('_OperatorID');
    row.CreatedOn         =   fnSetGridDate(WorkingDate);
    if(localMode == "NEW")
    {
         row.UpdateCount = "1";
    }
    else
    {
        row.UpdateCount = fnGetValue('hsdnUpdateCount');
    }          
    dt.Rows[dt.Rows.length] = row;   
}
function fnRecoverData()
{
    if(dtLoanUtilizationLocal.Rows.length > 0)
        dtLoanUtilizationLocal.Rows.splice(0,dtLoanUtilizationLocal.Rows.length);
    if(dtLoanUtilization.Rows.length > 0)
        dtLoanUtilization.Rows.splice(0,dtLoanUtilization.Rows.length);
    fnCopyData(dtLoanUtilizationLocal,dtLoanUtilizationMain);
    fnCopyData(dtLoanUtilization,dtLoanUtilizationMain);
}
function fnCopyData(dtDestination,dtSource)
{
    for( var len=0; len < dtSource.Rows.length; len++)
    {
        dtDestination.Rows[len] = new DS_LoanUtilizationCancel.DR_LoanUtilization();        
        dtDestination.Rows[len].OurBranchID  = dtSource.Rows[len].OurBranchID;
        dtDestination.Rows[len].AccountID = dtSource.Rows[len].AccountID;
        dtDestination.Rows[len].SLNo = dtSource.Rows[len].SLNo;
        dtDestination.Rows[len].UtilizeDate = dtSource.Rows[len].UtilizeDate;
        dtDestination.Rows[len].UtilizeTypeID = dtSource.Rows[len].UtilizeTypeID;
        dtDestination.Rows[len].UtilizeType = dtSource.Rows[len].UtilizeType;
        dtDestination.Rows[len].UtilizeAmount = dtSource.Rows[len].UtilizeAmount;
        dtDestination.Rows[len].VerifiedBy = dtSource.Rows[len].VerifiedBy;
        dtDestination.Rows[len].Description = dtSource.Rows[len].Description;
        dtDestination.Rows[len].OfficerName = dtSource.Rows[len].OfficerName;
        dtDestination.Rows[len].ButtonMark   = dtSource.Rows[len].ButtonMark;
        dtDestination.Rows[len].CreatedBy    = dtSource.Rows[len].CreatedBy;
        dtDestination.Rows[len].CreatedOn    = dtSource.Rows[len].CreatedOn; 
        dtDestination.Rows[len].ModifiedBy    = dtSource.Rows[len].ModifiedBy;
        dtDestination.Rows[len].ModifiedOn    = dtSource.Rows[len].ModifiedOn;       
        dtDestination.Rows[len].SupervisedBy    = dtSource.Rows[len].SupervisedBy;
        dtDestination.Rows[len].SupervisedOn   = dtSource.Rows[len].SupervisedOn;       
    }
}
function fnIsValidBranch()
{
     var Common = [new br_ctl_val([BRtxtBranchID],"1501","T")];
         if(fnDoValidate(Common) == false)
                return false;
         return true;     
}
function f2Search(e)
{
//   if(!fnGetControl("txtAccount").disabled)
//       fnGetAccounts("","113",event.KeyDown);
     if(fnGetControl("txtAccount").disabled ==  true)
    return;
    if(document.all)
        fnGetAccounts("","113",event.KeyDown);
    else
        fnGetAccounts("","113",e);
} 
function txtClientID_KeyDown(oEdit,oNewText,oEvent)
{
    
    if(BRtxtClientID.IDControl_ID.Element.disabled==false)
    {
    if(fnIsValidBranch()==false)
        return false;
    if(BRtxtClientID.getValue()!="") 
        fnShowMsg("");
    BRtxtClientID.setControlStatusToFalse(oNewText);  
    var AdvFilter = new Array();
    //AdvFilter[0] = "OurBranchID=\'"+ BRtxtBranchID.getValue()+"\'"; 
    if(oNewText == 113)
    {   
        if(EventID.toUpperCase()=='ADD')
            BRtxtClientID.BrModule = "ClientActiveID";    
        else               
            BRtxtClientID.BrModule = "ClientID";               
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
        if(EventID.toUpperCase()=='ADD')
            BRtxtClientID.BrModule = "ClientActiveID";    
        else  
            BRtxtClientID.ControlType = "ClientID"; 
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
            fnShowMsg('000290','red',false);
            BRtxtClientID.setFocus();
        } 
    }        
}

function txtBranchID_KeyDown(oEdit,newText,oEvent)
{
    if(BRtxtBranchID.IDControl_ID.Element.disabled==false)
    {
    if(BRtxtBranchID.getValue()!="")
        fnShowMsg("");
    BRtxtBranchID.setControlStatusToFalse(newText);
    if(newText != 113)return false; 
    BRtxtBranchID.BrModule = "BranchID";  
    BRtxtBranchID.F2KeyHelp();
    } 
}
function txtBranchID_GetDescription(oEdit,newText,oEvent)
{ 
    if (!BRtxtBranchID.checkValidControl())
    {
        if(BRtxtBranchID.getValue() == "")
        {
            BRtxtBranchID.setDescription("");
            return false;
        }
        var response=frmLoanUtilization.GetBranchDetails("L",BRtxtBranchID.getValue());
        var res = GetAJAXRespVal(response);
        if(response.value == null)
        {
            fnShowMsg("1305",'Red',false);
            return false;
        }
        if(response.value.bResponse)
        {
            eval(res);
            if(!isValidBranch)
            {
                BRtxtBranchID.setDescription("");
                fnShowMsg("1501","Red",false);
                fnSetErrorColor(BRtxtBranchID);
                BRtxtBranchID.setFocus();
                return false;
            }
            else
            {
                fnShowMsg("");
                fnClearToNormal(BRtxtBranchID);
                WorkingDate = LWorkingDate;
            }
        }
    }
}

function txtVerifiedBy_KeyDown(oEdit,oNewText,oEvent)
{
    if(BRtxtVerifiedBy.IDControl_ID.Element.disabled==false)
    {
    if(BRtxtVerifiedBy.getValue()!="")
        fnShowMsg("");        
    var advFilter=new Array(); 
    advFilter[0]= "ReportingBranchID=\'"+fnTrim(BRtxtBranchID.getValue())+"\'";  
    BRtxtVerifiedBy.setControlStatusToFalse(oNewText);   
    if(oNewText == 113)
    {             
        BRtxtVerifiedBy.BrModule = "ActiveOfficerID";
        BRtxtVerifiedBy.F2KeyHelp(advFilter);
        return false;
    }
   }
}

function txtVerifiedBy_GetDescription(oEdit,oNewText,oEvent)
{
    if(BRtxtVerifiedBy.getValue()!="")
       fnClearToNormal(BRtxtVerifiedBy);
    if (!BRtxtVerifiedBy.checkValidControl())
    {  
        BRtxtVerifiedBy.BranchID = fnTrim(BRtxtBranchID.getValue());
        BRtxtVerifiedBy.ControlType = "ActiveOfficerID"; 
        gE('lblMessage').innerHTML="";
        var ret = BRtxtVerifiedBy.GetDescription();
        if(gE('lblMessage').innerHTML!="")  
        {
            fnSetErrorColor(BRtxtVerifiedBy);
            BRtxtVerifiedBy.setFocus();  
            fnClearImage();                
            return false;
        }
        if(ret)        
        { 
           fnClearToNormal(BRtxtVerifiedBy);      
           fnShowMsg(null,null,false);           
        }
        else
        {
            if(BRtxtVerifiedBy.getValue()!="")
            {
                fnSetErrorColor(BRtxtVerifiedBy);
                fnShowMsg('442504','Red',false);
                BRtxtVerifiedBy.setFocus();            
            }
        } 
    }        
}

function fnGetAccounts(oEdit,oNewText,oEvent)
{
    if (oNewText== 13) 
    {
        fnbtnViewClick();
        return false;
    }
   // var tempshift;
//    if(document.all)
//    {
//        //if(oEdit==1)
//             //tempshift=oEvent.shiftKey;
//        //else
//             tempshift=oEvent.event.shiftKey; 
//    }
//    else
//         tempshift=window.event.shiftKey; 
    if(oNewText == 113)
    {   
        IsF2Called = true;
        var ParameterArray = new Array();
        var strBranch = "";
        var strClient = "";        
        var strProduct = "";
        strBranch = strBranch+fnTrim(BRtxtBranchID.getValue());
        strClient = strClient+fnTrim(BRtxtClientID.getValue());
        ParameterArray[0] =  fnTrim(fnGetValue('txtAccount'));
        var AdvFilterArr = new Array();
        var i=-1;
        if (strBranch!="")
            AdvFilterArr[++i] = "OurBranchID=\'"+strBranch+"\'";       
        if (strClient!="")
            AdvFilterArr[++i] = "ClientID=\'"+strClient+"\'";       
        var search = new BRSearch(INIGetCaption('130033') , "AccountLoanID", ParameterArray,AdvFilterArr);//Account Search
        var ret = search.Search();
        if(ret)
        {
            fnSetValue("txtAccount",ret[0]);
            fnSetValue("txtAccountDesc",ret[1]);
            fnbtnViewClick();
        }
        IsF2Called = false;
        fnSetFocus("txtAccount");
    }
    else if(oNewText == 9 ||(oNewText >31 && oNewText <41)|| (oNewText >44 && oNewText <47) || (oNewText == 8 || oNewText == 13) ||(oNewText >64 && oNewText<91) || (oNewText == 113))
            oEvent.cancel = false; 
    else if((oEvent.event.shiftKey == false &&(oNewText > 47 && oNewText < 58)) ||(oNewText>95 && oNewText <106) || oNewText == 109 || oNewText == 189 ||  oNewText == 46 ||  oNewText == 8)
            oEvent.cancel = false;
    else     
        oEvent.cancel = true;
}

function txtAccount_init(oEdit)
{
    txtAccount_id = oEdit;
}

function txtAccountDesc_init(oEdit)
{
    txtAccountDesc_id = oEdit;
}

function fnGetAccountDescription(oEdit,oNewText,oEvent)
{
    if(IsF2Called) return;
//    if(!desc)
//    {
//        desc = new BRIDDescriptionControl(fnTrim(BRtxtBranchID.getValue()),"strBankID","AccountID","",fnGetSessionID(),"");
//        desc.IDControl_ID = txtAccount_id;
//        desc.DescriptionControl_ID = txtAccountDesc_id;
//    }
}
function fnAccountKeypress(oEdit, keyCode, oEvent, obj)
{   
    if(keyCode>=97 && keyCode<123) 
    {
        oEvent.keyCode =keyCode-32;
        gE('txtAccount').value += oEvent.keyCode ;
    }
    else if((keyCode>=65 && keyCode<91) || (keyCode>=48 && keyCode<58)) 
        gE('txtAccount').value += oEvent.keyCode ;     
    else
        oEvent.cancel=true;
}


//function fnAccountKeypress(oEdit, keyCode, oEvent, obj)
//{   
//    if(keyCode>=97 && keyCode<=122)
//    {
//        oEvent.keyCode =keyCode-32;
//        gE('txtAccount').value += oEvent.keyCode ;
//    }
//    else if((keyCode>=65 && keyCode<=91) || (keyCode>=48 && keyCode<=57) || 
//                    (keyCode==8) || (keyCode==46) || keyCode==37 || keyCode==39 || keyCode==9 || keyCode==45) 
//        gE('txtAccount').value += oEvent.keyCode ;     
//    else
//        oEvent.cancel=true;
//}

function fnIsValid()
{//
   var Common = [  new br_ctl_val("txtDate",["221209","850505"],"T","D",3,WorkingDate),
                   new br_ctl_val([BRtxtVerifiedBy],"442504","T"),
                   new br_ctl_val("cboUtilizationType" ,"442501","T"),
                   new br_ctl_val("txtUtilizationAmount","190507","T")];
   if(fnDoValidate(Common) == false)
        return false;     
        
   fnSetUIDate("WebGridDate",fnGetValue("txtDisbursedDate"));
   if(fnGetDateObject("txtDate")< fnGetDateObject("WebGridDate"))
   {
        fnShowMsg('442503','Red',false);
        fnSetErrorColor("txtDate"); 
        fnSetFocus("txtDate"); 
        return false;
   }
}

function fnUserRights(strEvent)
{
    Mode = strEvent;
    fnBtnDisable(Mode);
	frmLoanUtilization.UserRights(Mode,BRtxtBranchID.getValue(),fnGetValue("txtAccount"),fnGetValue("txtLoanSeries"),fnGetValue("hdnSVUpdateCount")==""?0:fnGetValue("hdnSVUpdateCount"),fnRights_CallBack);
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
    if (response.value.bResponse == true)
    {
        fnSetValue('hdnIsSupervised',res);
        switch(Mode.toUpperCase())
        {
            case "ADD":               
                        fnDisableFields("btnAdd","btnEdit","btnDelete");
                        fnEnableFields("btnCancel");
                        //fnEnableFields("btnSave","btnCancel");
                        fnbtnNewClick();
                        fnSetValue("hdnEditMode","ADD");
                        Mode="ADD";
                        break;
            case "EDIT" :
//                        if(fnCheckNull(dtLoanUtilization.Rows[0].GLAccountTypeID).toUpperCase()=="R")
//                        {
//                            fnShowMsg('801058','Red',false);
//                            fnUserRights("NONE");
//                            return false;
//                        }
                        fnDisableFields('btnView','btnAdd','btnEdit','btnUpdate',"btnClear","btnDelete");
                        fnEnableFields('btnSave','btnNew','btnAlter','btnRemove','btnCancel');   
                        fnSetValue("hdnEditMode","EDIT");                        
                        Mode="EDIT";
                        fnSetFocus("btnAlter");
                        break;
            case "DELETE" :
//                        if(fnCheckNull(dtLoanUtilization.Rows[0].GLAccountTypeID).toUpperCase()=="R")
//                        {
//                            fnShowMsg('800012','Red',false);
//                            fnUserRights("NONE"); 
//                            return false;
//                        }
                        Mode = "DELETE";
                        fnSetValue("hdnEditMode","DELETE");
                        fnDelete();
                        break;
            case "NONE":
                        fnSetValue("hdnEditMode","NONE");
                        Mode="NONE";
                        break;
        }
   }
   else
        fnBtnEnable(Mode);
}

function fnPageUnload()
{
    if(Mode=="EDIT")
        fnUserRights("NONE");
//    oUtilGrid = null;
    strRemarks=null;    
}

