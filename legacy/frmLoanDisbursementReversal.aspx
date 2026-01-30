<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanReversal.aspx.cs" Inherits="frmLoanReversal" EnableViewState="False" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb"
    Namespace="Infragistics.WebUI.WebSchedule" TagPrefix="igsch" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" rel="stylesheet" type="text/css" />
    <script type="text/javascript" src="../js/br/Loans/frmLoanReversal.js"></script>
</head>

<body style="width:100%; margin-left:0; margin-top:0; margin-right:0; vertical-align:top;" scroll="no" onload="fnPageLoad();" onunload="fnPageUnload();">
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
            <asp:HiddenField ID="hdnUpdateCount" runat="server" />
            <asp:HiddenField ID="hdnRemarks" runat="server" />
            <asp:HiddenField ID="hdnIsSupervised" runat="server" />
            <asp:HiddenField ID="hdnSVUpdateCount" runat="server" />      
            <asp:HiddenField ID="hdnEditOperatorID" runat="server" />
            <asp:HiddenField ID="hdnEventID" runat="server" />
        </div>
        <div id="MainDiv">
            <table id="tableID" class="DataTable" border="0" cellpadding="1" cellspacing="0" style="width: 100%; vertical-align: top;" align="left">
                <tr>
                    <!-- Inner Form -->
                    <td width="87%" valign="top">
                        <table id="NewForm" width="100%" border="0" cellpadding="1" cellspacing="0" style="vertical-align: top; padding-left: 5px; padding-right: 5px;">
                            <tr>
                                <!-- Some space for before starting content -->
                                <td height="5px">
                                </td>
                            </tr>
                            <tr>
                                <td id="Td1" width="100%" align="left" valign="top">
                                    <table id="Table2" style="width: 100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblBranchID" runat="server" Text="<%$Resources:BRLabel,lblBranchID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtBranchID" runat="server" Width="100%" ControlType="BranchID" MaxLength="6" validationType="Default"> 
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblClientID" runat="server" Text="<%$Resources:BRLabel,lblClientID%>" CssClass="Label"></asp:Label></td> 
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtClientID" runat="server" Width="100%" ControlType="ClientID" MaxLength="20" validationType="Default"> 
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblAccountID" runat="server" Text="<%$Resources:BRLabel,lblAccountID%>" CssClass="Mandatory"></asp:Label></td> 
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtAccountID" runat="server" Width="100%" ControlType="AccountID" MaxLength="20" validationType="Default"> 
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblLoanSeries" runat="server" Text="<%$Resources:BRLabel,lblLoanSeries%>" CssClass="Label"></asp:Label></td>
                                            <td ><asp:TextBox ID="txtLoanSeries" runat="server" Enabled="false" CssClass="TextBoxAlgnRgt" Width="80%"></asp:TextBox></td>
                                        </tr>
                                        <tr><td></td></tr>
                                         <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>

                                         <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                         
                                    </table>
                                </td>
                            </tr>
                            <tr><td></td></tr>
                            <tr>
                                <td style="width:100%;" align="left" valign="bottom">
                                    <table id="Table3"  style="width:100%; text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                        <tr><td class="DataTableTitle" colspan="4" ><asp:Label ID="lblCRD" runat="server" Text="<%$Resources:BRLabel,lblCRD%>"></asp:Label></td></tr>
                                        <tr>
                                            <td style="width:25%;"></td>
                                            <td style="width:25%;"></td>
                                            <td style="width:50%;"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblReason" runat="server" Text="<%$Resources:BRLabel,lblReason%>" CssClass="Mandatory"></asp:Label></td>
                                            <td >
                                                <asp:DropDownList ID="cboReason" runat="server" Width="82%" CssClass="ComboBox"> 
                                                </asp:DropDownList>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblRemarks" runat="server" Text="<%$Resources:BRLabel,lblRemarks%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="2"><asp:TextBox ID="txtRemarks" runat="server" MaxLength="255" Enabled="false" CssClass="TextBox" Width="93.5%" ></asp:TextBox></td>
                                        </tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>

                                         <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                           
                                    </table>
                                </td>
                            </tr>
                            <tr><td></td></tr>
                            <tr>
                                <td style="width:100%;" align="left" valign="bottom">
                                    <table id="Table1"  style="width:100%; text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                        <tr><td class="DataTableTitle" colspan="4" ><asp:Label ID="lblBHScene" runat="server" Text="<%$Resources:BRLabel,lblBHS%>"></asp:Label></td></tr>
                                        <tr>
                                            <td style="width:25%;"></td>
                                            <td style="width:25%;"></td>
                                            <td style="width:25%;"></td>
                                            <td style="width:25%;"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblLoanAmount" runat="server" Text="<%$Resources:BRLabel,lblLoanAmount%>" CssClass="Label"></asp:Label></td>
                                            <td ><igtxt:WebCurrencyEdit ID="txtLoanAmount" runat="server" CssClass="TextBox" Width="80%"  Enabled="false"  HorizontalAlign="Right" >
                                                </igtxt:WebCurrencyEdit></td>
                                            <td class="tdAlign" ><asp:Label ID="lblLoanBalance" runat="server" Text="<%$Resources:BRLabel,lblLoanBalance%>" CssClass="Label"></asp:Label></td>
                                            <td ><igtxt:WebCurrencyEdit ID="txtLoanBalance" runat="server" CssClass="TextBox" Width="80%"  Enabled="false"  HorizontalAlign="Right" >
                                                </igtxt:WebCurrencyEdit></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblProductID" runat="server" Text="<%$Resources:BRLabel,lblProductID%>" CssClass="Label"></asp:Label></td>
                                            <td ><asp:TextBox ID="txtProductID" Enabled="false" runat="server" CssClass="TextBox" Width="80%" ></asp:TextBox></td>
                                            <td class="tdAlign" ><asp:Label ID="lblCurrencyID" runat="server" Text="<%$Resources:BRLabel,lblCurrencyID%>" CssClass="Label"></asp:Label></td>
                                            <td ><asp:TextBox ID="txtCurrencyID" Enabled="false" runat="server" CssClass="TextBox" Width="80%" ></asp:TextBox></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblMaturityDate" runat="server" Text="<%$Resources:BRLabel,lblMaturityDate%>" CssClass="Label"></asp:Label></td>
                                            <td ><asp:TextBox ID="txtMaturityDate" runat="server" Enabled="false" CssClass="TextBox" Width="80%"></asp:TextBox></td>
                                            <td class="tdAlign" ><asp:Label ID="lblLoanStatus" runat="server" Text="<%$Resources:BRLabel,lblLoanStatus%>" CssClass="Label"></asp:Label></td>
                                            <td ><asp:TextBox ID="txtLoanStatus" runat="server" CssClass="StatusTextBox" ReadOnly="True" Width="80%" TabIndex="-1" Enabled="false" BackColor="white"></asp:TextBox></td> 
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblLastDisbursementDate" runat="server" Text="<%$Resources:BRLabel,lblLastDisbursementDate%>" CssClass="Label"></asp:Label></td>
                                            <td ><asp:TextBox ID="txtLastDisbursementDate" Enabled="false" runat="server" CssClass="TextBox" Width="80%" ></asp:TextBox></td>
                                            <td class="tdAlign" ><asp:Label ID="lblDisbursedBy" runat="server" Text="<%$Resources:BRLabel,lblDisbursedBy%>" CssClass="Label"></asp:Label></td>
                                            <td ><asp:TextBox ID="txtDisbursedBy" Enabled="false" runat="server" CssClass="TextBox" Width="80%" ></asp:TextBox></td>
                                        </tr>
                                         <tr>
                                            <td class="tdAlign" ><asp:Label ID="Label1" runat="server" Text="<%$Resources:BRLabel,lblReversalType%>" CssClass="Label"></asp:Label></td>
                                            <td ><asp:TextBox ID="txtReversalType" EnableViewState="False" ReadOnly="true" runat="server" CssClass="StatusTextBox" Width="80%" TabIndex="-1" Enabled="false" BackColor="white"></asp:TextBox></td>
                                           <td class="tdAlign"><asp:Label ID="lblLoanType" runat="server" Text="<%$Resources:BRLabel, lblLoanType%>" CssClass="Label"></asp:Label></td>
                                            <td><asp:TextBox ID="txtLoanType" runat="server" CssClass="TextBox" Width="80%" Enabled="false"></asp:TextBox></td>
                                        </tr>
                                        <tr><td></td></tr>
                                         <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>

                                         <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                          <tr><td></td></tr>
                                            <tr><td></td></tr>
                                          
                                    </table>
                                </td>
                            </tr>
                            <tr><td></td></tr>
                        </table>
                    </td>
                    <!-- Right Side Button -->
                    <td width="13%" rowspan="2" valign="bottom" bgcolor="#CCCCCC" align="center" class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%;" border="0" cellpadding="3"
                            cellspacing="0" align="center">
                            <tr>
                                <td width="100%" valign="bottom" align="center">
                                    <table id="tRgtSideButtonsBottom" style="width: 100%; vertical-align: bottom;" border="0" cellpadding="1" cellspacing="3" align="center">
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnView" class="Button" type="button" runat="server" enableviewstate="false" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnEdit" class="Button" type="button" runat="server" enableviewstate="false" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                         <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnSave" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                         <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnCancel" type="button" runat="server" class="Button" enableviewstate="false" disabled="disabled">
                                                </button>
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
                    <td width="87%" class="BottomDisplayMsg">
                        <table border="0" width="100%" cellspacing="0" cellpadding="1">
                            <tr>
                                <td width="4%" align="center">
                                    <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)"
                                        align="left" style="cursor: hand; visibility: hidden;" />
                                </td>
                                <td width="92%" align="left">
                                    <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red"
                                        CssClass="ErrMessage"></asp:Label>
                                </td>
                                <td width="4%" align="center">
                                    <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" align="left"
                                        style="cursor: hand; visibility: hidden;" />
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