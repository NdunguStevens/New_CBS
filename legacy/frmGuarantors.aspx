<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmAccountGuarantors.aspx.cs" Inherits="frmAccountGuarantor" EnableViewState="False" %>
  
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>    
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register TagPrefix="telerik" Namespace="Telerik.Web.UI" Assembly="Telerik.Web.UI" %>        
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %> 

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">

<html xmlns="http://www.w3.org/1999/xhtml" >
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" type="text/css" rel="stylesheet" />
    <script type="text/javascript" language="javascript" src="../js/br/Overdraft/frmAccountGuarantors.js"> </script>
   
</head>

<body onload="fnPageLoad();" onunload="fnpageUnload();" >
    <form id="form1" runat="server">
  <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="true">
        </telerik:RadWindowManager>
    <div>
        <asp:HiddenField ID="hdnEditMode" runat="server" />
        <asp:HiddenField ID="hdnUpdateCount" runat="server" />
        <asp:HiddenField ID="hdnIsSupervised" runat="server" Value = "0"/>
        <asp:HiddenField ID="hdnEventID" runat="server"/>
        <asp:HiddenField ID="hdnSVUpdateCount" runat="server"/>
        <asp:HiddenField ID="hdnEditOperator" runat="server"/>
        <asp:HiddenField ID="hdnOurBranchID" runat="server"/>
        <asp:HiddenField ID="hdnAccountID" runat="server"/>
        <asp:HiddenField ID="hdnAccountSeries" runat="server"/>
        <asp:HiddenField ID="hdnClientID" runat="server"/>
        <asp:HiddenField ID="hdnODstautsID" runat="server" />
        <asp:HiddenField ID="hdnAccountStatusID" runat="server"/>
        <asp:HiddenField ID="hdnloanAccountStatusID" runat="server" />
    </div>
    <div style="visibility:hidden;position:absolute;z-index:-1;left:50px;top:50px">
    <igsch:WebDateChooser ID="WebGridDate" runat="server">
    </igsch:WebDateChooser>
    </div>
            
    <div id='MainDiv'>
        <table id="tGuarantors" class="DataTable" border="0" cellpadding="1" cellspacing="0" style="width:100%;  vertical-align:top; text-align:left;" >
        
            <tr> 
                <!-- Inner Form -->
                <td style="width:85%;" valign="top"> 
                    <table id="tGuarantorsInner" border="0" cellpadding="1" cellspacing="0" style="width:100%; vertical-align:top; padding-left:5px; padding-right:5px;">
                        <tr> <!-- Some space for before starting content -->
                            <td style="height:2px;" > </td>
                        </tr>
                        <tr>
                            <td style="width:100%;" align="left" valign="top">
                                <table style="width:100%;text-align:left;" border="0" cellpadding="1" cellspacing="2" class="DataTable">
                                    <tr><td class="DataTableTitle" colspan="54" ><asp:Label ID="Label1" runat="server" Text="<%$ Resources:BRLabel, lblGuarantorDetails %>"></asp:Label></td></tr>
                                    <tr>
                                        <td style="width:25%; height:6px;"></td>
                                        <td style="width:25%;" ></td>
                                       
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign"><asp:Label ID="lblGuarantorType" runat="server" Text="<%$ Resources:BRLabel, lblGuarantorType %>" CssClass="Mandatory"></asp:Label></td>
                                        <td colspan="2">
                                            <asp:DropDownList ID="cboGuarantorTypeID" Enabled="false" runat="server" 
                                                Width="100%" CssClass="ComboBox" 
                                                onselectedindexchanged="cboGuarantorTypeID_SelectedIndexChanged"> 
                                            </asp:DropDownList>
                                        </td>
                                    </tr> 
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblGuarantorID" runat="server" Text="<%$ Resources:BRLabel, lblGuarantorID %>" CssClass="Mandatory"></asp:Label></td>
                                        <td colspan="2"><%--<asp:TextBox ID="txtGuarantorID" runat="server" CssClass="TextBox" Width="92%" MaxLength="1" ></asp:TextBox>--%>
                                        <igtxt:WebTextEdit ID="txtGuarantorID" runat="server" CssClass="TextBox" Width="99%" MaxLength="25" TabIndex="2">
                                         <ClientSideEvents KeyPress="fnGuarantorKeyPress" KeyDown="fntxtGuarantorID_KeyDown" Blur="fnGuarantorBlur"/>
                                        </igtxt:WebTextEdit></td>
                                        <td align="left" style="padding-left:2px;"><img src="../Images/CS_Find.gif"  onclick="f2Search(event)"  style = "cursor:hand; cursor:pointer"/></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblGuarantorReleventID" runat="server" Text="<%$ Resources:BRLabel, lblGuarantorClientID %>" CssClass="Label"></asp:Label></td>
                                        <td><asp:TextBox ID="txtGuarantorReleventID" runat="server" CssClass="TextBox" Width="100%" MaxLength="25" TabIndex="3"></asp:TextBox></td>
                                        <td colspan="3"><asp:TextBox ID="txtGuarantorReleventIDDesc" runat="server" CssClass="TextBox" Width="96%" TabIndex="4" ></asp:TextBox></td>
                                    </tr>
                          
                                </table>
                            </td>
                        </tr>
                        <tr><td style="height:1px;"></td></tr>
                        <tr>
                            <td style="width:100%;" align="left" valign="top">
                                <table style="width:100%;text-align:left;" border="0" cellpadding="1" cellspacing="0" >
                                    <tr>
                                        <td style="width:25%; height:1px;"></td>
                                        <td style="width:25%;"></td>
                                        
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblGuaranteeAmount" runat="server" Text="<%$ Resources:BRLabel, lblGuaranteeAmount %>" CssClass="Mandatory"></asp:Label></td>
                                        <td colspan="2">
                                        <igtxt:WebCurrencyEdit ID="txtGuaranteeAmount" runat="server" CssClass="TextBox" Width="100%" MaxLength="15" MinDecimalPlaces="Two" TabIndex="5">
                                        <ClientSideEvents KeyDown="fnRejected"  KeyPress="fnRestrictDecimalsAmount"/>
                                        </igtxt:WebCurrencyEdit>
                                       </td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblRemarks" runat="server" Text="<%$ Resources:BRLabel, lblRemarks %>" CssClass="Label"></asp:Label></td>
                                        <td colspan="2">
                                        <asp:TextBox ID="txtRemarks" runat="server" CssClass="TextBox" Width="100%" TextMode="multiLine" Height="40px" Font-Names="Arial, Verdana, Helvetica, sans-serif" Font-Size="12px"  ToolTip="Comments should have maxlength 255" TabIndex="6">
                                        </asp:TextBox></td>
                                    </tr>
                              
                                </table>
                            </td>
                        </tr>
                        <tr><td style="height:2px">&nbsp;</td></tr>
                        <tr>
                            <td colspan="4">
                                <table border="0" cellspacing="0" cellpadding ="0" style="width:100%;">
                                    <tr>
                                    <td>
                                
                                    <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False" height="100px" Width ="100%" 
                                    AutoGenerateColumns="False" CellSpacing="0" GridLines="None" >
                                    <PagerStyle Mode="NumericPages" />
                                        <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true" Width="100%">
                                            <ItemStyle Wrap="false"></ItemStyle>
                                            <NoRecordsTemplate>
                                                <div style="margin-left: 5px;">
                                                    No records to display.
                                                </div>
                                            </NoRecordsTemplate>
                                            <Columns>
                                                <%--<telerik:GridBoundColumn DataField="TrxBatchID" HeaderText="TrxBatchID"/>--%>
                                                 <telerik:GridBoundColumn DataField="GuarantorID" HeaderStyle-Width="11%" HeaderText="<%$ Resources:BRLabel,lblGuarantorID %>"/>
                                                  <telerik:GridBoundColumn DataField="GuarantorName" HeaderStyle-Width="11%" HeaderText="<%$ Resources:BRLabel,lblGuarantorName %>"/>
                                                  <telerik:GridBoundColumn DataField="GuaranteeAmount" HeaderStyle-Width="11%" HeaderText="<%$ Resources:BRLabel,lblGuaranteeAmount %>"/>
                                                                                             
                                            </Columns>
                                        </MasterTableView>
                                        <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True">
                                            <Scrolling  AllowScroll="True" UseStaticHeaders="True" SaveScrollPosition="True"></Scrolling>
                                            <Selecting AllowRowSelect="True" />
                                             
                                            <ClientEvents OnRowCreated="TopRowSelected"/>
                                            <ClientEvents OnDataBound="TopRowSelected"/>
                                            <ClientEvents OnRowSelected="OnRowSelected" />                                                                                    

                                        </ClientSettings>
                                    </telerik:RadGrid>
                                    </td>
                                    </tr>
                                    </table>
                                </td>
                              </tr>
                        <tr>
                            <td style="width:100%;" align="left" valign="top">
                                <table style="width:100%; text-align:left;" border="0" cellpadding="1" cellspacing="2" class="DataTable">
                                    <tr><td class="DataTableTitle" colspan="5" ><asp:Label ID="lblBHS" runat="server" Text="<%$ Resources:BRLabel, lblBHS %>"></asp:Label></td></tr>
                                    <tr>
                                        <td style="width:28%; "></td>
                                        <td style="width:190px;"></td>
                                        <td style="width:22%;"></td>
                                        <td style="width:23%;"></td>
                                        <td style="width:4%;"></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" style="height: 23px"  colspan="3"><asp:Label ID="lblGuaranteeSignedBy" runat="server" Text="<%$ Resources:BRLabel, lblSignedBy %>" CssClass="Label"></asp:Label></td>
                                        <td style="height: 23px" ><input ID="txtGuaranteeSignedBy" runat="server" Class="TextBox" style="Width:95%;" MaxLength="1" disabled="disabled" /></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblTotalExposure" runat="server" Text="<%$ Resources:BRLabel, lblGuaranteeAmount %>" CssClass="Label"></asp:Label></td>
                                        <td >
                                            <igtxt:WebCurrencyEdit ID="txtAlreadyGuaranteedAmount" runat="server" Enabled="false" class="TextBox" Width="94%" MinDecimalPlaces="Two" HorizontalAlign="Right" style="height:12px;">
                                            </igtxt:WebCurrencyEdit>
                                        </td>
                                        <td class="tdAlign"><%----%>
                                            <asp:Label ID="lblMaxGuaranteeAmount" runat="server" Text="<%$ Resources:BRLabel, lblMaxGuaranteeAmount %>" CssClass="Label"></asp:Label></td>
                                        <td style="width: 190px" >
                                            <igtxt:WebCurrencyEdit ID="txtMaxGuaranteeAmount" runat="server" Enabled="false" class="TextBox" Width="94%" MinDecimalPlaces="Two" HorizontalAlign="Right" style="height:12px;">
                                            </igtxt:WebCurrencyEdit>
                                        </td>
                                        <td class="ButtonText">
                                            <button id="btnPlus" runat="server" type="button" enableviewstate="false" style="width:70%; visibility:hidden;" > +</button>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign"><%----%> 
                                            <asp:Label ID="lblNoOfLoansAlreadyGuaranteed" runat="server" Text="<%$ Resources:BRLabel, lblNoOfLoansAlreadyGuaranteed %>" CssClass="Label"></asp:Label>
                                        </td>
                                        <td>
                                            <input ID="txtNoOfLoansAlreadyGuaranteed" runat="server" Class="TextBox" disabled="disabled" style="Width:95.5%; text-align:right;" maxlength="1"/>
                                        </td>
                                        <td class="tdAlign">
                                            <asp:Label ID="lblMaxNoOfLoans" runat="server" Text="<%$ Resources:BRLabel, lblMaxLoans %>" CssClass="Label"></asp:Label>
                                        </td>
                                        <td style="width: 190px" >
                                            <input ID="txtMaxNoOfLoans" runat="server" Class="TextBox" disabled="disabled" style="Width:95.5%; text-align:right;" maxlength="1"/>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign"><asp:Label ID="lblNetworth" runat="server" Text="<%$ Resources:BRLabel, lblNetworth %>" CssClass="Label"></asp:Label></td>
                                        <td style="width: 190px" ><igtxt:WebCurrencyEdit ID="txtNetworth" runat="server" class="TextBox" Enabled="false" Width="94%" MinDecimalPlaces="Two" HorizontalAlign="Right" style="height:12px;"></igtxt:WebCurrencyEdit></td>
                                        <td class="tdAlign" ><asp:Label ID="lblLiability" runat="server" Text="Liability" CssClass="Label"></asp:Label></td>
                                        <td ><igtxt:WebCurrencyEdit ID="txtLiability" runat="server" class="TextBox" Width="94%" Enabled="false" MinDecimalPlaces="Two" HorizontalAlign="Right" style="height:12px;"></igtxt:WebCurrencyEdit></td>
                                    </tr>
                                
                                    <tr><td style="height:1px; background-color:Gray;" colspan="5"></td></tr>
                                    
                                    
                                    <tr>
                                        <td style="width:100%;" align="left" valign="top" colspan="5" >
                                            <table id="Table1"  style="width:100%; text-align:left;" border="0" cellpadding="1" cellspacing="2" >
                                                <tr>
                                                    <td style="width:22%; height:2px;"></td>
                                                    <td style="width:14%;"></td>
                                                    <td style="width:17%;"></td>
                                                    <td style="width:14%;"></td>
                                                    <td style="width:18%;"></td>
                                                    <td style="width:14%;"></td>
                                                    <td style="width:1%;"></td>
                                                </tr>
                                                <tr>
                                                    <td class="tdAlign" ><asp:Label ID="lblCreatedBy" runat="server" Text="<%$ Resources:BRLabel, lblCreatedBy %>" CssClass="Label"></asp:Label></td>
                                                    <td ><input ID="txtCreatedBy" runat="server" Class="TextBox" style="Width:95%;" MaxLength="1" disabled="disabled" /></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblModifiedBy" runat="server" Text="<%$ Resources:BRLabel, lblModifiedBy %>" CssClass="Label"></asp:Label></td>
                                                    <td ><input ID="txtModifiedBy" runat="server" Class="TextBox" style="Width:95%;" MaxLength="1" disabled="disabled" /></td> 
                                                    <td class="tdAlign" ><asp:Label ID="lblSupervisedBy" runat="server" Text="<%$ Resources:BRLabel, lblSupervisedBy %>" CssClass="Label"></asp:Label></td>
                                                    <td ><input ID="txtSupervisedBy" runat="server" Class="TextBox" style="Width:95%;" MaxLength="1" disabled="disabled" /></td>
                                                </tr>
                                                <tr>
                                                    <td class="tdAlign" ><asp:Label ID="lblCreatedOn" runat="server" Text="<%$ Resources:BRLabel, lblCreatedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td ><input ID="txtCreatedOn" runat="server" Class="TextBox" style="Width:95%;" MaxLength="1" disabled="disabled" /></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblModifiedOn" runat="server" Text="<%$ Resources:BRLabel, lblModifiedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td ><input ID="txtModifiedOn" runat="server" Class="TextBox" style="Width:95%;" MaxLength="1" disabled="disabled" /></td> 
                                                    <td class="tdAlign" ><asp:Label ID="lblSupervisedOn" runat="server" Text="<%$ Resources:BRLabel, lblSupervisedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td ><input ID="txtSupervisedOn" runat="server" Class="TextBox" style="Width:95%;" MaxLength="1" disabled="disabled" /></td>
                                                </tr> 
                                            </table>
                                        </td>
                                    </tr>
                                    
                                  
                                </table>
                            </td>
                        </tr>
                        
                        <tr><td style="height:2px;"></td></tr>
                    </table>    
                </td>
                
                
                <!-- Right Side Button -->
                <td style="width:15%;" rowspan="2" valign="top" align="center" class="RgtSideTable"> 
                    <table id="tRgtSideButtons" style="width:100%; text-align:center;" border="0" cellpadding="3" cellspacing="0">
                       <tr><td></td></tr>
                        <tr style="height:130px;">
                                
                            </tr>
                        
                        <tr>
                            <td style="width:100%;" valign="bottom" align="center" colspan="2" >
                                <table id="tRgtSideButtonsBottom" style="width:100%; vertical-align:bottom; text-align:center;" border="0" cellpadding="3" cellspacing="0"  >
                                  <%--  <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnView" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled" tabindex="7"> </button>
                                        </td>
                                    </tr>
                        --%>
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnAdd" runat="server" type="button" enableviewstate="false"  class="Button" disabled="disabled" tabindex="8"> </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnEdit" runat="server" enableviewstate="false"  class="Button" disabled="disabled" tabindex="9"> </button>
                                        </td>
                                    </tr>
                                    
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnSave" runat="server" type="button" enableviewstate="false"  class="Button" disabled="disabled" tabindex="10"> </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnCancel" runat="server" type="button" enableviewstate="false"  class="Button" disabled="disabled" tabindex="11"> </button>
                                        </td>
                                    </tr>
                                    
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnBack" runat="server" type="button"  enableviewstate="false"  class="Button" disabled="disabled" tabindex="12"> </button>
                                        </td>
                                    </tr>
                        
                                </table>
                            </td>
                        </tr>
                     </table>
                </td>
            </tr>
            
            
            <!-- Err display Message -->
            <tr> 
                <td  style="width:85%;"  class="BottomDisplayMsg" >
                    <table border="0" width="100%" cellspacing="0" cellpadding ="0">
                        <tr>
                            <td style="width:4%;" align="center">
                                <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)" style="cursor:hand; cursor:pointer; visibility:hidden;"/>
                            </td>
                            <td style="width:92%;" align="left">
                                <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red" CssClass="ErrMessage"></asp:Label>
                            </td>
                            <td style="width:4%;" align="center">
                                <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" style="cursor:hand; cursor:pointer; visibility:hidden;"/>
                            </td>
                        </tr>
                     </table>
                </td> 
            </tr>
            
        </table>
    </div>
    </form>
</body>
</html>
