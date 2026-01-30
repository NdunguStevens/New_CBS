// JScript File
var Mode="";    
var direction;
var ApporVal;
var LmtVal;

function fnPageUnLoad() {
    Mode = "";

    return false;
}


function fnbtnGenerate()
{
    var AccountID=fnGetValue("txtAccountID");
    var LoanSeries=fnGetValue("txtLoanSeries");
    var TrxType=fnGetValue("cboTransaction");
    var RecoveryAccountID=fnGetValue("txtRecoveryAccountID");
    var RecoveredAmt=fnGetValue("txtRecoveredAmt");
    
    frmLoanRecovery.GenerateTrx(AccountID,LoanSeries,TrxType,RecoveryAccountID,RecoveredAmt,fnbtnGenerate_CallBack);
   
}

function TBLaddRow(content1,content2,content3)
{
         if (!document.getElementsByTagName) return;
         tabBody=document.getElementsByTagName("TBODY").item(0);
         row=document.createElement("TR");
         cell1 = document.createElement("TD");
         cell2 = document.createElement("TD");
	     cell3 = document.createElement("TD");
         textnode1=document.createTextNode(content1);
         textnode2=document.createTextNode(content2);
	     textnode3=document.createTextNode(content3);
         cell1.appendChild(textnode1);
         cell2.appendChild(textnode2);
	     cell3.appendChild(textnode3);
         row.appendChild(cell1);
         row.appendChild(cell2);
	     row.appendChild(cell3);
         tabBody.appendChild(row);
}

function fnbtnGenerate_CallBack(response)
{
    var ds = GetAJAXRespVal(response);
    var dt = null;  
    dt=ds[1];
    if(response.value == null)
    {
        fnShowMsg("1305",'Red',false); 
        fnBtnEnable("VIEW");           
        return false; 
    } 
    fnBindGrid(dt);
    //Loop through Dataset and Fill table
    TBLaddRow("123","456","100");
    
}


function fnBindGrid(dt)
{
    WendyGrid = new BRTable("Wendy"); 
    var WendyGridView = [["AccountID","200"],["OurBranchID","200"],["TrxAmount","300"],["TrxDescription","300"],["TrxType","300"]];
    WendyGrid.SetData(dt, WendyGridView);
    gE("divGrid").innerHTML = WendyGrid;
}

function fnbtnViewClick()
{
    Mode="";  
}

function fnbtnDeleteClick()
{
    Mode=""; 
}

function fnbtnSaveClick()
{
    var AccountID=fnGetValue("txtAccountID");
    var LoanSeries=fnGetValue("txtLoanSeries");
    var TrxType=fnGetValue("cboTransaction");
    var RecoveryAccountID=fnGetValue("txtRecoveryAccountID");
    var RecoveredAmt=fnGetValue("txtRecoveredAmt");
    var CurrencyID=fnGetValue("txtCurrencyID");
    var RecoveryGL=fnGetValue("txtRecoveryGL");
    if(RecoveredAmt=="" || RecoveredAmt==0)
    {
        fnShowMsg("001502",'Red',false); 
        return false; 
    }
    
    if(TrxType=="007" && RecoveryAccountID=="")
    {
        fnShowMsg("514021",'Red',false); 
        return false; 
    }
    
    if(RecoveryGL=="")
    {
        fnShowMsg("801034",'Red',false); 
        return false;
    }
    frmLoanRecovery.RecoveryTransaction(fnGetValue("hdnOurBranchID"), CurrencyID, AccountID, LoanSeries, TrxType, RecoveryAccountID, RecoveredAmt, RecoveryGL, fnbtnSave_CallBack);
    
    return false; 
}


function fnCurrencyChanged()
{
    
}



function fnbtnSave_CallBack(response) 
{
    fnShowMsg("");
    var res = GetAJAXRespVal(response);
    if(response.value == null)
    {
        fnShowMsg("314008",'Red',false); 
        return false;
    }
    
    if (response.value.bResponse == true)
    {
        fnShowMsg("817101",'Blue',false); 
        fnDisableFields("btnSave","btnCancel")
        fnDisableFields("txtRemarks","txtRecoveredAmt","txtRecoveryAccountID","cboTransaction","txtRecoveryGL","txtRecoveryGLName","txtRecoveryAccountName")
        fnEnableFields("btnBack","btnAdd");
        fnClearToNormal('txtRemarks','txtRecoveredAmt','txtRecoveryAccountID','txtRecoveryGL','txtRecoveryGLName','txtRecoveryAccountName','txtRecoveredAmt');
        fnSetFocus("btnAdd");
        fnSetValue("txtRemarks", "");
        fnSetValue("txtRecoveredAmt", "");
        fnSetValue("txtRecoveryAccountID", "");
        fnSetValue("txtRecoveryGL", "");
        fnSetValue("txtRecoveryGLName", "");
        fnSetValue("txtRecoveryAccountName", "");
        fnSetValue("txtRecoveredAmt", "0");
        return true;
    } else {
        fnSetMessage(response.value.ErrorMessage);
    }
    
}
function fnbtnCancelClick()
{
        fnDisableFields("btnSave","btnCancel")
        fnDisableFields("txtRemarks",'txtRecoveredAmt',"txtRecoveryAccountID","cboTransaction","txtRecoveryGL","txtRecoveryGLName","txtRecoveryAccountName")
        fnEnableFields("btnBack","btnAdd");
        fnClearToNormal('txtRemarks','txtRecoveredAmt','txtRecoveryAccountID','txtRecoveryGL','txtRecoveryGLName','txtRecoveryAccountName');
        fnSetFocus("btnAdd");
        fnSetValue("txtRemarks","");
        fnSetValue("txtRecoveredAmt","");
        fnSetValue("txtRecoveryAccountID","");
        fnSetValue("txtRecoveryGL","");
        fnSetValue("txtRecoveryGLName","");
        fnSetValue("txtRecoveryAccountName","");
        fnSetValue("txtRecoveredAmt","0");
}

function fnUserRights(strEvent)
{
    Mode = strEvent;
}
function fnPageLoad() {
    var UrlQueryString = this.location.search;
    frmLoanRecovery.Data_Load(UrlQueryString, fnPageLoad_CallBack);
    return false;
}
function fnPageLoad_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;
    eval(res);
  
    fnSetValue("txtWriteOffDate", fnSetGridDate(WorkingDate));
    fnSetValue("txtLoanSeries", fnGetValue("hdnLoanLoanSeries"));
    fnSetValue("txtAccountID", fnGetValue("hdnLoanAccountID"));
    fnSetValue("txtAccountName", AccountName);
    fnSetValue("txtAdvancedAmount", DisbursedAmount);
    fnDisableFields("txtAccountID","txtAccountName","txtAdvancedAmount","txtLastRecoveryDate","txtLoanSeries","txtRecoveredAmount","txtWriteoffAmount", "txtWriteoffBal","txtWriteOffDate","cboTransaction");
    fnDisableFields("btnSave", "btnCancel", "txtCurrencyID", "txtCurrency")
    fnDisableFields("txtRemarks","txtRecoveredAmt","txtRecoveryAccountID","cboTransaction","txtRecoveryGL","txtRecoveryGLName","txtRecoveryAccountName")
    fnEnableFields("btnBack","btnAdd","btnGenerate");
    fnSetFocus("btnAdd");

    LoadRecoveryDetails();

}

function LoadRecoveryDetails() {
    frmLoanRecovery.GetLoanRecovery(fnGetValue("hdnOurBranchID"), fnGetValue("txtAccountID"), fnGetValue("txtLoanSeries"), fnLoanRecovery_CallBack);
}

function fnLoanRecovery_CallBack(response) {
    var res = GetAJAXRespVal(response);
    if (res == false)
        return false;

    if (response.value.bResponse == true) {
        var dtLoanRecovery = _getTable("dt_LoanRecovery", res[0]);
        if (dtLoanRecovery != null) {
            fnSetValue("txtWriteOffDate",fnSetGridDate( dtLoanRecovery.Rows[0].WriteOffDate));
            fnSetValue("txtCurrencyID", dtLoanRecovery.Rows[0].CurrencyID);
            fnSetValue("txtCurrency", dtLoanRecovery.Rows[0].CurrencyName);
            fnSetValue("txtWriteoffBal", dtLoanRecovery.Rows[0].WriteOffBalance);
            fnSetValue("txtWriteoffAmount", dtLoanRecovery.Rows[0].WriteoffAmount);
            fnSetValue("lblLastRecoveryDate", fnSetGridDate(dtLoanRecovery.Rows[0].LastRecoveryDate));
            fnSetValue("txtRecoveredAmount", dtLoanRecovery.Rows[0].RecoveredAmount);
           // fnSetValue("txtRecoveredAmt", dtLoanRecovery.Rows[0].RecoveredAmount);
       }
    }
}

function fnbtnAddNewClick()
{
    var WriteoffDate="";
    WriteoffDate=fnGetValue("txtWriteOffDate");
    if(WriteoffDate != "")
    {
        fnEnableFields("btnBack","btnCancel");
        fnDisableFields("btnAdd");
        fnEnableFields("cboTransaction");
        fnEnableFields('btnSave');
        fnEnableFields('txtRemarks','txtRecoveredAmt','txtRecoveryAccountID','cboTransaction','txtRecoveryGL')
    }    
}


function f2Search(e)
{
    //Search Image Click 
    if(fnGetControl("txtRecoveryAccountID").disabled ==  false)
    {
         if(isIE6)
            fntxtRecoveryAccountID_Keydown("","113",e.KeyDown,null);
         else
            fntxtRecoveryAccountID_Keydown("","113","",null); 
    }
} 

function fnTextChanged(oEdit, keyCode, oEvent, obj)
{
      if(keyCode>=97 && keyCode<123) 
        {
            oEvent.keyCode =keyCode-32;
            gE('txtRecoveryAccountID').value += oEvent.keyCode ;
        }
        else if((keyCode>=65 && keyCode<91) || (keyCode>=48 && keyCode<58)) 
            gE('txtRecoveryAccountID').value += oEvent.keyCode ;     
        else
            oEvent.cancel=true;   
}

function f2RecoverySearch(e)
{

  //Search Image Click 
    if(fnGetControl("txtRecoveryAccountID").disabled ==  false)
    {
         if(isIE6)
            fntxtRecoveryGL_Keydown("","113",e.KeyDown,null);
         else
            fntxtRecoveryGL_Keydown("","113","",null); 
    }
}


function fnRecoveryChanged(oEdit, keyCode, oEvent, obj)
{
      if(keyCode>=97 && keyCode<123) 
        {
            oEvent.keyCode =keyCode-32;
            gE('txtRecoveryGL').value += oEvent.keyCode ;
        }
        else if((keyCode>=65 && keyCode<91) || (keyCode>=48 && keyCode<58)) 
            gE('txtRecoveryGL').value += oEvent.keyCode ;     
        else
            oEvent.cancel=true;   
}

function fntxtRecoveryGL_Keydown(oEdit,keyCode,oEvent, obj)
{
     
    if(keyCode==113)
    {
        var ParameterArray = new Array();
        var AdvFilterArr = new Array();
        var strBank=fnGetValue("_BankID");
        ParameterArray[0] = fnGetValue("txtRecoveryGL");
        if (strBank!="")
        // filter for the Search ID
        AdvFilterArr[0]=   "ProductID=\'"+fnGetValue("hndProductID")+"\'";
        // NameID is Search Id for the control and this will open the window
        var search = new BRSearch(INIGetCaption('W104'), "WriteoffGL", ParameterArray,AdvFilterArr);
        var ret = search.Search();
        functionCallBack.ret_func = function (ret) {
            fnSetFocus("txtRecoveryGL");
            if (ret) {
                fnGetControl('txtRecoveryGL').value = ret[0];
                fnGetControl('txtRecoveryGLName').value = ret[1];
                fnDisableFields("txtRecoveryGLName");
                fnSetFocus("txtRemarks");
            }
        }
    }
}

function fntxtRecoveryAccountID_Keydown(oEdit,keyCode,oEvent, obj)
{   
    if (keyCode==13) 
    {
        fnbtnViewClick();
        return false;
    }        
    if(keyCode==113)
    {
        var ParameterArray = new Array();
        var AdvFilterArr = new Array();
        var strBank=fnGetValue("_BankID");
        ParameterArray[0] = fnGetValue("txtRecoveryAccountID");
        if (strBank!="")
        // filter for the Search ID
        AdvFilterArr[0]=   "OurBranchID=\'"+fnGetValue("hdnOurBranchID")+"\'";
        AdvFilterArr[1]=   "ClientID=\'"+fnGetValue("hdnClientID")+"\'";
        // NameID is Search Id for the control and this will open the window
        var search = new BRSearch(INIGetCaption('W104'), "AccountID", ParameterArray,AdvFilterArr);
        var ret = search.Search();
        functionCallBack.ret_func = function (ret) {
            fnSetFocus("txtRecoveryAccountID");
            if (ret) {
                fnGetControl('txtRecoveryAccountID').value = ret[0];
                fnGetControl('txtRecoveryAccountName').value = ret[1];
                fnDisableFields("txtRecoveryAccountName");
                fnSetFocus("txtRecoveryGL");
            }
        }
    }
}

function fnGetTransactionAccount()
{
    frmLoanTransaction.GetTransactionAccountID();

}

function fnPopulateCondCombo(cboList,tableName,selectText,dt,trxType)
{
    try
    {
        var cboID = gE(brGetControlId(cboList));
        var iCboIndex = 0;       
        cboID.options.innerHTML="";
        if(selectText)
        {
            iCboIndex = 1;
            cboID.options[0] = new Option(INIGetMessageById("1403"));
            cboID.options[0].value = 'CBOSELECT'; //Combo Text -- Select -- then Value CBOSELECT
        }
        for(var i = 0;i < dt.Rows.length; i++)
        { 
            cboID.options[iCboIndex] = new Option(dt.Rows[i]["Description"]);
            cboID.options[iCboIndex].value = dt.Rows[i]["SubCodeID"];                
            iCboIndex++;           
        } 
    }
    catch(ex)
    {
        return false;
    }     
}