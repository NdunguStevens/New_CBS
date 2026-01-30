<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanRecovery.aspx.cs" Inherits="frmLoanRecovery" EnableViewState="False" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.Label" TagPrefix="br" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">

<html xmlns="http://www.w3.org/1999/xhtml" >
<head runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" type="text/css" rel="stylesheet" />
    <script type="text/javascript" language="javascript" src="../js/br/Loans/frmLoanRecovery.js"></script>
</head>
<body onload="fnPageLoad();"  onunload="fnPageUnLoad();">
    <form id="form1" runat="server">
         <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="true">
        </telerik:RadWindowManager>
     <div style="visibility:hidden;position:absolute;z-index:-1;left:50px;top:50px">
    <igsch:WebDateChooser ID="WebGridDate" runat="server">
    </igsch:WebDateChooser>
    </div>
    <div>
        <asp:HiddenField ID="hdnOurBranchID" runat="server" />
        <asp:HiddenField ID="hdnClientID" runat="server" />
        <asp:HiddenField ID="hdnAccountID" runat="server" />
        <asp:HiddenField ID="hndProductID" runat="server" />
        <asp:HiddenField ID="hdnLoanSeries" runat="server" />
        <asp:HiddenField ID="hdnIsSupervised" runat="server" />
        <asp:HiddenField ID="hdnLoanBranchID" runat="server" />
        <asp:HiddenField ID="hdnLoanAccountID" runat="server" />
        <asp:HiddenField ID="hdnLoanLoanSeries" runat="server" />
       
    </div>
    <div id="MainDiv">
        <table id="tLoanRecovery" class="DataTable" border="0" cellpadding="1" cellspacing="0" style="width:100%; vertical-align:top; text-align:left;" >
            <tr>
                <!-- Inner Form -->
                <td style="width:85%;" valign="top"> 
                    <table id="tLoanRecoveryInner" border="0" cellpadding="1" cellspacing="0" style="width:100%; vertical-align:top; padding-left:10px; padding-right:10px;">
                        <tr> <!-- Some space for before starting content -->
                            <td style="height:3px;" > </td>
                        </tr>
                        <tr>
                            <td style="width:100%;" align="left" valign="top">
                                <table id=" " style="width:100%; text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                    <tr><td class="DataTableTitle" colspan="5"></td></tr>
                                    <tr>
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" style="height: 22px" ><asp:Label ID="Label2" runat="server" Text="<%$ Resources:BRLabel,lblCurrency%>" CssClass="Mandatory"></asp:Label></td>
                                        <td style="height: 22px"><asp:TextBox ID="txtCurrencyID" Runat="server" CssClass="TextBox"  Enabled="True" Width="96%">
                                        </asp:TextBox></td>
                                        <td colspan="2" style="height: 22px">
                                            &nbsp;<asp:TextBox ID="txtCurrency" Runat="server" CssClass="TextBox"  Enabled="True" Width="97%">
                                            </asp:TextBox></td>
                                    </tr> 
                                                                        
                                    <tr>
                                        <td class="tdAlign" style="height: 22px" ><asp:Label ID="lblAccountID" runat="server" Text="<%$ Resources:BRLabel,lblAccountID%>" CssClass="Mandatory"></asp:Label></td>
                                        <td style="height: 22px"><asp:TextBox ID="txtAccountID" Runat="server" CssClass="TextBox"  Enabled="True" Width="96%">
                                        </asp:TextBox></td>
                                        <td colspan="2" style="height: 22px">
                                            &nbsp;<asp:TextBox ID="txtAccountName" Runat="server" CssClass="TextBox"  Enabled="True" Width="97%">
                                            </asp:TextBox></td>
                                        
                                    </tr> 
                                    <tr>
                                        <td class="tdAlign" style="height: 17px">
                                            <asp:Label ID="lblLoanSeries" runat="server" Text="<%$ Resources:BRLabel,lblLoanSeries%>" CssClass="Mandatory"></asp:Label></td>
                                        <td style="height: 17px">
                                            <asp:TextBox ID="txtLoanSeries" Runat="server"  CssClass="TextBox" Enabled="True" Width="96%">
                                            </asp:TextBox>  
                                        </td>
                                        <td style="height: 17px; text-align: right">
                                            <asp:Label ID="lblDisbursedAmount" runat="server" Text="<%$ Resources:BRLabel,lblDisbursedAmount%>" CssClass="Label"></asp:Label>&nbsp;</td>
                                        <td style="height: 17px">
                                            <igtxt:WebCurrencyEdit ID="txtAdvancedAmount" Runat="server"  CssClass="TextBoxAlgnRgt" Enabled="True" Width="96%">
                                            </igtxt:WebCurrencyEdit></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" style="height: 16px">
                                            <asp:Label ID="lblWriteoffBal" runat="server"  Text="<%$ Resources:BRLabel,lblWriteoffBal %>"></asp:Label></td>
                                        <td style="height: 16px">
                                            <igtxt:WebCurrencyEdit ID="txtWriteoffBal" Runat="server" CssClass="TextBoxAlgnRgt"  Enabled="True" Width="96%">
                                            </igtxt:WebCurrencyEdit></td>
                                        <td style="height: 16px">
                                        </td>
                                        <td style="height: 16px">
                                        </td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" style="height: 16px">
                                            <asp:Label ID="lblWriteoffAmount" runat="server"  Text="<%$ Resources:BRLabel,lblWriteoffAmount %>"></asp:Label></td>
                                        <td style="height: 16px">
                                            <igtxt:WebCurrencyEdit ID="txtWriteoffAmount" Runat="server" CssClass="TextBoxAlgnRgt" Enabled="True" Width="96%">
                                            </igtxt:WebCurrencyEdit></td>
                                        <td style="height: 16px; text-align: right">
                                            <asp:Label ID="lblWriteOffDate" runat="server"  Text="<%$ Resources:BRLabel,lblWriteOffDate %>"></asp:Label>&nbsp;</td>
                                        <td style="height: 16px">
                                            <asp:TextBox ID="txtWriteOffDate" Runat="server" CssClass="TextBox"  Enabled="True" Width="96%">
                                            </asp:TextBox></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign">
                                            <asp:Label ID="lblRecoveredAmount" runat="server"  Text="<%$ Resources:BRLabel,lblRecoveredAmount %>"></asp:Label></td>
                                        <td><igtxt:WebCurrencyEdit ID="txtRecoveredAmount" Runat="server" CssClass="TextBoxAlgnRgt"  Enabled="True" Width="96%">
                                        </igtxt:WebCurrencyEdit></td>
                                        <td style="text-align: right">
                                            <asp:Label ID="lblLastRecoveryDate" runat="server"  Text="<%$ Resources:BRLabel,lblLastRecoveryDate %>"></asp:Label>&nbsp;</td>
                                        <td>
                                            <asp:TextBox ID="txtLastRecoveryDate" Runat="server" CssClass="TextBox"  Enabled="True" Width="96%">
                                            </asp:TextBox></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign">
                                        </td>
                                        <td>
                                        </td>
                                        <td>
                                        </td>
                                        <td>
                                        </td>
                                    </tr>
                                   </table>
                                    <table id="Table1" style="width:100%; text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                        <tr><td class="DataTableTitle" colspan="5"></td></tr>
                                        <tr>
                                            <td style="width:25%; height:17px;"></td>
                                            <td style="width:25%; height: 17px;"></td>
                                            <td style="width:145px; height: 17px;"></td>
                                            <td style="width:25%; height: 17px;"></td>
                                        </tr>
                                        <tr>
                                            <td style="text-align: right">
                                                <asp:Label ID="lblTransaction" runat="server" Text="<%$ Resources:BRLabel,lblTransaction %>"></asp:Label>&nbsp;</td>
                                            <td>
                                                <asp:DropDownList ID="cboTransaction" runat="server" Width="96%" CssClass="ComboBox" TabIndex="8"> 
                                                    <asp:ListItem></asp:ListItem>
                                                </asp:DropDownList>
                                            </td>
                                            <td style="width: 145px"></td>
                                            <td></td>
                                        </tr>
                                        
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblRecoveryAccountID" runat="server" Text="<%$ Resources:BRLabel, lblAccountID%>"></asp:Label></td>
                                            <td>
                                                  <igtxt:WebTextEdit ID="txtRecoveryAccountID" runat="server" EnableViewState="False" Width="95%"
                                                        CssClass="TextBox" MaxLength="20">
                                                        <ClientSideEvents KeyDown="fntxtRecoveryAccountID_Keydown" KeyPress="fnTextChanged" />
                                                  </igtxt:WebTextEdit>
                                                 <%-- <asp:TextBox ID="txtVendorID" runat="server" CssClass="TextBox" Width="95%" MaxLength="10"></asp:TextBox>--%>
                                            </td>
                                            <td  colspan="2" >
                                            <asp:TextBox ID="txtRecoveryAccountName" CssClass="TextBox" runat="server"  Width="90%"></asp:TextBox>
                                            <img alt="" src="../Images/CS_Find.gif"  onclick="f2Search(event)" style="cursor:hand; cursor:pointer"/></td>
                                        </tr>
                                        
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblRecoveryGL" runat="server" Text="<%$ Resources:BRLabel, lblRecoveryGL%>" CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                  <igtxt:WebTextEdit ID="txtRecoveryGL" runat="server" EnableViewState="False" Width="95%"
                                                        CssClass="TextBox" MaxLength="20">
                                                        <ClientSideEvents KeyDown="fntxtRecoveryGL_Keydown" KeyPress="fnRecoveryChanged" />
                                                  </igtxt:WebTextEdit>
                                                 <%-- <asp:TextBox ID="txtVendorID" runat="server" CssClass="TextBox" Width="95%" MaxLength="10"></asp:TextBox>--%>
                                            </td>
                                            <td  colspan="2" >
                                            <asp:TextBox ID="txtRecoveryGLName" CssClass="TextBox" runat="server"  Width="90%"></asp:TextBox>
                                            <img alt="" src="../Images/CS_Find.gif"  onclick="f2RecoverySearch(event)" style="cursor:hand; cursor:pointer"/></td>
                                        </tr>
                                        
                                        
                                        <tr>
                                            <td style="text-align: right">
                                                <asp:Label ID="lblRemarks" runat="server" Text="<%$ Resources:BRLabel,lblRemarks %>"></asp:Label>&nbsp;</td>
                                            <td colspan="3" valign="top"><asp:TextBox ID="txtRemarks" CssClass="TextBox" runat="server"  Width="95%"></asp:TextBox></td>
                                        </tr>
                                        <tr>
                                            <td style="text-align: right">
                                                <asp:Label ID="lblRecoveryRecoveredAmount" runat="server" Text="<%$ Resources:BRLabel,lblRecoveredAmount %>"></asp:Label>&nbsp;</td>
                                            <td><igtxt:WebCurrencyEdit ID="txtRecoveredAmt" Runat="server" CssClass="TextBoxAlgnRgt"  Enabled="True" Width="96%">
                                        </igtxt:WebCurrencyEdit></td>
                                            <td style="width: 145px">
                                                <button id="btnGenerate" visible="false" type="button" runat="server" enableviewstate="false" style="width: 75%" disabled="disabled" onclick='TBLaddRow("123","456","100");return false;'>
                                                </button>
                                            </td>
                                            <td></td>
                                        </tr>
                                      <%--  <tr>
                                            <td colspan="4">
                                                <div id="divTransactions" style="width:99%;">
                                                    <table border='1' id='mytable' style="width:99%">
                                                    <tbody>
                                                    </tbody>
                                                    </table>
                                                </div> 
                                            </td>
                                        </tr>--%>
                                        
                                        <tr>
                                            <td>
                                            </td>
                                            <td>
                                            </td>
                                            <td style="width: 145px">
                                            </td>
                                            <td>
                                            </td>
                                        </tr>
                                     </table>
                                </td>
                              </tr>  
                              
                              <tr>
                                <td style="width:100%;" align="left" valign="top">
                                   </td>
                              </tr> 
                              
                              <tr>
                                        <td style="width:100%;" align="left" valign="top" colspan="4">
                                            <table style="width:100%; text-align:left;" border="0" cellpadding="1" cellspacing="0">
                                                <tr>
                                                    <td style="width:22%;"></td>
                                                    <td style="width:14%;"></td>
                                                    <td style="width:17%;"></td>
                                                    <td style="width:14%;"></td>
                                                    <td style="width:18%;"></td>
                                                    <td style="width:14%;"></td>
                                                    <td style="width:1%;"></td>
                                                </tr>
                                                <tr>
                                                    <td class="tdAlign" ><asp:Label ID="lblCreatedBy" runat="server" Text="<%$ Resources:BRLabel,lblCreatedBy %>" CssClass="Label"></asp:Label></td>
                                                    <td><asp:TextBox ID="txtCreatedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblModifiedBy" runat="server" Text="<%$ Resources:BRLabel,lblModifiedBy %>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtModifiedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                    <td class="tdAlign"><asp:Label ID="lblSupervisedBy" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedBy%>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtSupervisedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                </tr>
                                                <tr>
                                                    <td class="tdAlign"><asp:Label ID="lblCreatedOn" runat="server" Text="<%$ Resources:BRLabel,lblCreatedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td><asp:TextBox ID="txtCreatedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblModifiedOn" runat="server" Text="<%$ Resources:BRLabel,lblModifiedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtModifiedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                    <td class="tdAlign"><asp:Label ID="lblSupervisedOn" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td><asp:TextBox ID="txtSupervisedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                  
                    </table>
                  </td>
                  
                   
                  
                   <!-- Right Side Button -->
                <td style="width:15%;" rowspan="2" valign="bottom" align="center" class="RgtSideTable"> 
                     <table id="tRgtSideButtons" style="width:100%; text-align:center;" border="0" cellpadding="3" cellspacing="0">
                     
                          <tr>
                                <td align="left" class="ButtonText">
                                    &nbsp;</td>
                            
                                <td align="right" class="ButtonText">
                                    &nbsp;</td>
                            </tr>
                        
                        <tr> 
                            <td style="width:100%; vertical-align:middle;"  class="ButtonText" colspan="2" >
                                &nbsp;</td>
                        </tr>
                        
                        <tr>
                            <td style="width:100%;"  valign="bottom" align="center" colspan="2" >
                                <table id="tRgtSideButtonsBottom" style="width:100%; vertical-align:bottom; text-align:center;" border="0" cellpadding="3" cellspacing="0"  >
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnAdd" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                                        </td>
                                    </tr>
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnSave" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled"> </button>
                                        </td>
                                    </tr>
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnCancel" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled"> </button>
                                        </td>
                                    </tr>
                                     <tr>
                                        <td style="width:100%;" class="ButtonText" >
 	                                         <button id="btnBack" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled"> </button>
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
                                <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" alt="" onclick="fnErrorNavi(-1)" style="cursor:hand; visibility:hidden;"/>
                            </td>
                            <td style="width:92%;" align="left">
                                <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red" CssClass="ErrMessage"></asp:Label>
                            </td>
                            <td style="width:4%;" align="center">
                                <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" alt="" onclick="fnErrorNavi(1)" style="cursor:hand; visibility:hidden;"/>
                            </td>
                        </tr>
                     </table>
                </td> 
            </tr>
        </table>
    </div>        
    </form>
<!--

-->

</body>
</html>
