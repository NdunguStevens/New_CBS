<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanCloseOrOpening.aspx.cs" Inherits="frmLoanCloseOrOpening" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>

<html xmlns="http://www.w3.org/1999/xhtml" >
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" rel="stylesheet" type="text/css" />
    <script src="../js/br/Loans/frmLoanCloseOrOpening.js" type="text/javascript" language="javascript"></script>
    
</head>

<body style="height:100%; width:100%; margin-left:0; margin-top:0; margin-right:0; vertical-align:top;" onload="fnPageLoad();" onunload="fnPageUnload();" scroll="no">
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
            <asp:HiddenField ID="hdnAccountID" runat="server" />
            <asp:HiddenField ID="hdnLoanSeries" runat="server" />
            <asp:HiddenField ID="hdnBranchID" runat="server" />
            <asp:HiddenField ID="hdnEditOperator" runat="server" />
            <asp:HiddenField ID="hdnSVUpdateCount" runat="server" />
            <asp:HiddenField ID="hdnEventID" runat="server" />
            <asp:HiddenField ID="hdnEditMode" runat="server" />
            <asp:HiddenField ID="hdnIsSupervised" runat="server" />
        
        </div>
        <div id="MainDiv">
            <table id="tableID" border="0" cellpadding="1" cellspacing="0" style="width:100%; height:100%; vertical-align:top; " align="left" >
                <tr> 
                    <!-- Inner Form -->
                    <td width="85%" height="95%" valign="top"> 
                        <table id="t " width="100%" height="100%" border="0" cellpadding="1" cellspacing="0" style="vertical-align:top; padding-left:5px; padding-right:5px;">
                            <tr> <!-- Some space for before starting content -->
                                <td height="6px"></td>
                            </tr>
                            <tr>
                                <td id="Td1" width="100%" height="20%" align="left" valign="top">
                                    <table id="Table2" style="width:100%; height:100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr><td colspan="4" class="DataTableTitle"><asp:Label ID="lblCaption" Text="<%$ Resources:BRLabel, lblClosingDetails %>" runat="server"></asp:Label></td></tr>
                                        <tr>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                        </tr>
                                       <tr><td height="5%"></td></tr>
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblRemarks" runat="server" Text="<%$ Resources:BRLabel, lblRemarks %>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <asp:TextBox ID="txtRemarks" runat="server" CssClass="TextBox" Enabled="false" Width="95%" TextMode="MultiLine" MaxLength="255" EnableViewState="false">
                                                </asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr><td height="5%"></td></tr>
                                    </table>
                                </td>
                            </tr>
                            <tr><td height="50%"></td></tr>
                            <tr>
                                <td id="tdCharge1" width="100%" height="25%" align="left" valign="top">
                                    <table id="TChargeInner" style=" width:100%; height:100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr><td class="DataTableTitle" colspan="7" ><asp:Label ID="lblBHS" Text="<%$ Resources:BRLabel, lblBHS %>" runat="server"></asp:Label></td></tr>
                                       <tr>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                        </tr>
                                         <tr>
                                            <td class="tdAlign"><asp:Label ID="lblRemarks1" runat="server" Text="<%$ Resources:BRLabel, lblRemarks %>" CssClass="Label"></asp:Label></td>
                                            <td colspan="3">
                                                <asp:TextBox ID="txtRemarks1" runat="server" CssClass="TextBox" Width="95%" MaxLength="255" EnableViewState="false" Enabled="false">
                                                </asp:TextBox>
                                            </td>
                                        </tr>
                                         <tr>
                                            <td class="tdAlign"><asp:Label ID="lblLoanBalance" runat="server" Text="<%$ Resources:BRLabel, lblLoanBalance %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebCurrencyEdit ID="txtLoanBalance" runat="server"  width="95%" CssClass="TextBoxAlgnRgt" EnableViewState="false" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                            </td>
                                            <td class="tdAlign"><asp:Label ID="lblLoanStatus" runat="server" Text="<%$ Resources:BRLabel, lblLoanStatus %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtLoanStatus" runat="server" CssClass="StatusTextBox" ReadOnly="true" TabIndex="-1" Width="86%" EnableViewState="false">
                                                </asp:TextBox>
                                            </td>
                                        </tr>
                                         <tr>
                                            <td class="tdAlign"><asp:Label ID="lblFreezedAmount" runat="server" Text="<%$ Resources:BRLabel, lblFreezedAmount %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                 <igtxt:WebCurrencyEdit ID="txtFreezedAmount" runat="server"  width="95%" CssClass="TextBoxAlgnRgt" EnableViewState="false" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblClosedBy" runat="server" Text="<%$ Resources:BRLabel, lblClosedBy %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtClosedBy" runat="server" CssClass="TextBox" Width="95%" EnableViewState="false" Enabled="false">
                                                </asp:TextBox>
                                            </td>
                                            <td class="tdAlign"><asp:Label ID="lblClosedOn" runat="server" Text="<%$ Resources:BRLabel, lblClosedOn %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtClosedOn" runat="server" CssClass="TextBox" Width="86%" EnableViewState="false" Enabled="false">
                                                </asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr><td height="2%"></td></tr>
                                    </table>
                                </td> 
                            </tr>
                            <tr><td height="2%"></td></tr>
                        </table> 
                    </td>
                
                    <!-- Right Side Button -->                    
                    <td width="15%" height="100%" rowspan="2" valign="top" bgcolor="#CCCCCC"  align="center" class="RgtSideTable"> 
                        <table id="tRgtSideButtons" style="width:100%; height:100%;" border="0" cellpadding="3" cellspacing="0" align="center">
                            <tr>
                                <td width="100%" valign="bottom" align="center" colspan="2">
                                    <table id="tRgtSideButtonsBottom" style="width:100%; vertical-align:bottom;" border="0" cellpadding="3" cellspacing="0" align="center"   >
                                       
                                        <tr> 
                                            <td width="100%" class="ButtonText" >
                                                <button id="btnEdit" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                                            </td>
                                        </tr>
                                        <tr> 
                                            <td width="100%" class="ButtonText" >
                                                <button id="btnSave" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                                            </td>
                                        </tr>
                        
                                        <tr> 
                                            <td width="100%" class="ButtonText" >
                                                <button id="btnCancel" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                                            </td>
                                        </tr>
                                        <tr> 
                                            <td width="100%" class="ButtonText" >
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
                    <td width="85%"  height="5%"  class="BottomDisplayMsg" >
                        <table border="0" width="100%" cellspacing="0" cellpadding ="0">
                            <tr>
                                <td width="4%" align="center">
                                    <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)" align=left style="cursor:hand; visibility:hidden;"/>
                                </td>
                                <td  width="92%" align="left">
                                    <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red" CssClass="ErrMessage"></asp:Label>
                                </td>
                                <td  width="4%" align="center">
                                    <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" align=left style="cursor:hand; visibility:hidden;"/>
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
