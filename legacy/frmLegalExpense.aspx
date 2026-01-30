<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoansExpense.aspx.cs" Inherits="frmLoansExpense" EnableViewState="False" %>

<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb"
    Namespace="Infragistics.WebUI.WebSchedule" TagPrefix="igsch" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>
<%@ Register TagPrefix="igtab" Namespace="Infragistics.WebUI.UltraWebTab" Assembly="Infragistics2.WebUI.UltraWebTab.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" rel="stylesheet" type="text/css" />
    <script type="text/javascript" language="javascript" src="../js/br/Transaction/frmLoansExpense.js"></script>
</head>

<body style="width: auto; height: auto; margin-left: 0; margin-top: 0; margin-right: 0; vertical-align: top;" scroll="yes" onload="fnPageLoad();" onunload="fnPageUnLoad()">
    <form id="form1" runat="server">

        <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="true">
        </telerik:RadWindowManager>

        <div>
            <asp:HiddenField ID="hdnClientID" runat="server" />
            <asp:HiddenField ID="hdnAccountID" runat="server" />
            <asp:HiddenField ID="hdnAccountName" runat="server" />
            <asp:HiddenField ID="hdnClientName" runat="server" />
            <asp:HiddenField ID="hdnLoanSeries" runat="server" />
            <asp:HiddenField ID="hdnLoanLegalExpence" runat="server" />
        </div>
        <div style="visibility: hidden; position: absolute; z-index: -1; left: 50px; top: 50px">
            <igsch:WebDateChooser ID="WebGridDate" runat="server">
            </igsch:WebDateChooser>
        </div>
        <div id="MainDiv">
            <table id="tableID" class="DataTable" border="0" cellpadding="1" cellspacing="0" style="width: 100%; vertical-align: top;" align="left">
                <tr>
                    <!-- Inner Form -->
                    <td width="85%" valign="top">
                        <table id="NewForm" width="100%" border="0" cellpadding="1" cellspacing="0" style="vertical-align: top; padding-left: 5px; padding-right: 5px;">
                            <tr>
                                <td style="height: 5px;"></td>
                            </tr>
                            <tr style="margin: 0px; padding: 0px">
                                <td id="Td2" width="100%" align="left" valign="top">
                                    <table id="Table1" style="width: 100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                        </tr>
                                        <tr>
                                            <td class="DataTableTitle" colspan="6">
                                                <asp:Label ID="Label1" runat="server" Text="<%$Resources:BRLabel,lblAccount %>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblBranchID" runat="server" Text="<%$Resources:BRLabel,lblBranchID%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtBranchID" runat="server" Width="100%" MaxLength="20">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblClientID" runat="server" Text="<%$Resources:BRLabel,lblClientID%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtClientID" runat="server" Width="100%" MaxLength="20" validationType="AlphaNumeric">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblAccountID" runat="server" Text="<%$Resources:BRLabel,lblAccountID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtAccountID" runat="server" Width="100%" MaxLength="20" validationType="AlphaNumeric">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLoanSeries" runat="server" Text="<%$Resources:BRLabel,lblLoanSeries %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtLoanSeries" runat="server" CssClass="TextBoxAlgnRgt" Width="95%" EnableViewState="False">
                                                </asp:TextBox>
                                            </td>

                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblTotalLoanExpense" runat="server" Text="Total Legal Expense" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtTotalLoanExpense" runat="server" CssClass="TextBoxAlgnRgt" Width="95%" EnableViewState="False">
                                                </asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                <tr>
                    <td>
                        <table id="Table5" width="100%" height="100%" border="0" cellpadding="1" cellspacing="0"
                            align="left" class="DataTable">
                            <tr>
                                <td class="DataTableTitle" colspan="6">
                                    <asp:Label ID="Label3" runat="server" Text="<%$Resources:BRLabel,lblTransactionDetails%>"></asp:Label></td>
                            </tr>
                            <tr>
                                <td width="25%"></td>
                                <td width="25%"></td>
                                <td width="25%"></td>
                                <td width="25%"></td>
                            </tr>
                            <tr>
                                <td class="tdAlign">
                                    <asp:Label ID="lblTransferType" runat="server" Text="<%$Resources:BRLabel,lblTransferType%>"
                                        CssClass="Mandatory"></asp:Label></td>
                                <td>
                                    <asp:DropDownList ID="cboTransferType" runat="server" Width="97%" CssClass="ComboBox"
                                        Enabled="false">
                                        <asp:ListItem></asp:ListItem>
                                    </asp:DropDownList>
                                </td>
                                <td class="tdAlign">
                                    <asp:Label ID="lblTillID" runat="server" Text="<%$Resources:BRLabel,lblTill%>" CssClass="Label"></asp:Label></td>
                                <td>
                                    <asp:TextBox ID="txtTill" runat="server" CssClass="TextBox" Width="83%" Enabled="false"></asp:TextBox>
                                </td>
                            </tr>
                            <tr>
                                <td class="tdAlign">
                                    <asp:Label ID="lblTransactionType" runat="server" Text="<%$Resources:BRLabel,lblTransactionType%>" CssClass="Mandatory"></asp:Label></td>
                                <td>
                                    <asp:DropDownList ID="cboTransactionType" runat="server" Width="98%" CssClass="ComboBox" Enabled="false">
                                        <asp:ListItem></asp:ListItem>
                                    </asp:DropDownList>
                                </td>
                                <td class="tdAlign">
                                    <asp:Label ID="lblAccountType" runat="server" Text="<%$Resources:BRLabel,lblAccountType%>"
                                        CssClass="Mandatory"></asp:Label></td>
                                <td>
                                    <asp:DropDownList ID="cboAccountType" runat="server" Width="83%" CssClass="ComboBox"
                                        Enabled="false">
                                        <asp:ListItem></asp:ListItem>
                                    </asp:DropDownList>
                                </td>
                            </tr>
                            <tr>
                                <td class="tdAlign">
                                    <asp:Label ID="Label2" runat="server" Text="<%$ Resources:BRLabel,lblBranchID%>"
                                        CssClass="CondMandatory"></asp:Label></td>
                                <td colspan="3">
                                    <BRtxtCnt:BRIDDescription ID="txtContraBranchID" runat="server" Width="100%" ControlType="BranchID"
                                        MaxLength="6" validationType="Default">
                                    </BRtxtCnt:BRIDDescription>
                                </td>
                            </tr>
                            <tr>
                                <td class="tdAlign">
                                    <asp:Label ID="lblContraAccountID" runat="server" Text="<%$Resources:BRLabel,lblAccountID%>"
                                        CssClass="CondMandatory"></asp:Label></td>
                                <td colspan="3">
                                    <BRtxtCnt:BRIDDescription ID="txtContraAccountID" runat="server" Width="100%" MaxLength="20"
                                        validationType="Default">
                                    </BRtxtCnt:BRIDDescription>
                                </td>
                            </tr>
                            <tr>
                                <td class="tdAlign">
                                    <asp:Label ID="lblSettlementAmount" runat="server" Text="<%$Resources:BRLabel,lblFixedAmount%>"
                                        CssClass="Mandatory"></asp:Label></td>
                                <td>
                                    <igtxt:WebNumericEdit ID="txtNetAmount" runat="server" CssClass="TextBox" Style="width: 95.5%"
                                        Enabled="false" MaxLength="15" MinDecimalPlaces="two" HorizontalAlign="Right">
                                        <ClientSideEvents Blur="fnCalculateTrxLocalAmount" KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimalsAmount" />
                                    </igtxt:WebNumericEdit>
                                </td>
                                <td class="tdAlign">
                                    <asp:Label ID="lblExchangeRate" runat="server" Text="<%$Resources:BRLabel,lblExchangeRate%>"
                                        CssClass="CondMandatory"></asp:Label></td>
                                <td colspan="5">
                                    <igtxt:WebNumericEdit ID="txtExchangeRate" runat="server" CssClass="TextBox" Style="width: 83%"
                                        Enabled="false" MinDecimalPlaces="Six" HorizontalAlign="Right" MaxLength="15">
                                        <ClientSideEvents KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimalsAmount" Blur="fnOnExchangeRate" />
                                    </igtxt:WebNumericEdit>
                                </td>
                            </tr>
                            <tr>
                                <td class="tdAlign">
                                    <asp:Label ID="lblLocalAmount" runat="server" Text="<%$Resources:BRLabel,lblLocalAmount%>"
                                        CssClass="Label"></asp:Label></td>
                                <td>
                                    <igtxt:WebNumericEdit ID="txtLocalAmount" runat="server" CssClass="TextBox" Style="width: 95.5%"
                                        Enabled="false" MinDecimalPlaces="two" HorizontalAlign="Right" MaxLength="15">
                                    </igtxt:WebNumericEdit>
                                </td>
                                <td class="tdAlign">
                                    <asp:Label ID="lblRef" runat="server" Text="<%$Resources:BRLabel,lblRefNo%>" CssClass="Label"></asp:Label></td>
                                <td>
                                    <asp:TextBox ID="txtRef" runat="server" CssClass="TextBox" Width="83%" MaxLength="15"
                                        Enabled="false">
                                    </asp:TextBox>
                                </td>
                            </tr>
                            <tr>
                                <td class="tdAlign">
                                    <asp:Label ID="lblForexGainLoss" runat="server" Text="<%$Resources:BRLabel,lblForexGainLoss%>"
                                        CssClass="Label"></asp:Label></td>
                                <td colspan="5">
                                    <igtxt:WebNumericEdit ID="txtForexGainLoss" runat="server" CssClass="TextBox" Style="width: 32.5%"
                                        ReadOnly="true" Enabled="false" BackColor="white" MinDecimalPlaces="two" HorizontalAlign="Right"
                                        TabIndex="-1">
                                    </igtxt:WebNumericEdit>
                                </td>
                            </tr>
                            <tr>
                                <td class="tdAlign">
                                    <asp:Label ID="lblNarration" runat="server" Text="<%$Resources:BRLabel,lblNarration%>"
                                        CssClass="Mandatory"></asp:Label></td>
                                <td colspan="5">
                                    <asp:TextBox ID="txtNarration" runat="server" CssClass="TextBox" Width="95.2%" MaxLength="100"
                                        Enabled="false">
                                    </asp:TextBox>
                                </td>
                            </tr>
                            <tr>
                                <td width="22%"></td>
                                <td colspan="5" width="100%" align="left" valign="middle">
                                    <table width="80%" border="0" cellpadding="1" cellspacing="0">
                                        <tr>
                                            <td width="12%">
                                                <button id="btnNew" runat="server" class="Button" enableviewstate="false" disabled="disabled">
                                                </button>
                                            </td>
                                            <td width="12%">
                                                <button id="btnAlter" type="button" runat="server" class="Button" enableviewstate="false" disabled="disabled">
                                                </button>
                                            </td>
                                            <td width="12%">
                                                <button id="btnRemove" type="button" runat="server" class="Button" enableviewstate="false"
                                                    disabled="disabled">
                                                </button>
                                            </td>
                                            <td width="12%">
                                                <button id="btnUpdate" type="button" runat="server" class="Button" enableviewstate="false"
                                                    disabled="disabled">
                                                </button>
                                            </td>
                                            <td width="12%">
                                                <button id="btnClear" type="button" runat="server" class="Button" enableviewstate="false" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td colspan="6" align="left" style="height: 22% ! important; min-height: 22%">
                                    <table border="0" cellspacing="0" cellpadding="0" style="height: 100%; width: 100%;">
                                        <tr>
                                            <td>
                                                <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False"
                                                    Height="100px" Width="100%" AllowPaging="True" AutoGenerateColumns="False"
                                                    CellSpacing="0" GridLines="None" scroll="yes">
                                                    <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true">
                                                        <ItemStyle Wrap="false"></ItemStyle>
                                                        <NoRecordsTemplate>
                                                            <div style="margin-left: 5px;">
                                                                No records to display.
                                                            </div>
                                                        </NoRecordsTemplate>
                                                        <Columns>
                                                            <telerik:GridBoundColumn HeaderStyle-Width="7%" DataField="ContraBranchID" HeaderText="ContraBranchID" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="7%" DataField="TrxType" HeaderText="TrxType" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="AccountType" HeaderText="AccountType" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="ContraAccountID" HeaderText="ContraAccountID" Resizable="true" />
                                                            <%-- <telerik:GridBoundColumn HeaderStyle-Width="17%" DataField="Name" HeaderText="Name" Resizable="true" />--%>
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="Amount" HeaderText="Amount" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="LocalAmount" HeaderText="LocalAmount" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="ExchangeRate" HeaderText="ExchangeRate" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="7%" DataField="ReferenceNo" HeaderText="ReferenceNo" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="TrxDescription" HeaderText="TrxDescription" Resizable="true" />
                                                        </Columns>
                                                    </MasterTableView>
                                                    <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True">
                                                        <Selecting AllowRowSelect="True" />
                                                        <ClientEvents OnRowCreated="TopRowSelected1" />
                                                        <ClientEvents OnRowSelected="RowSelected1" />
                                                        <Scrolling AllowScroll="True" UseStaticHeaders="False" SaveScrollPosition="True" />
                                                    </ClientSettings>
                                                </telerik:RadGrid>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td colspan="6" bgcolor="gray"></td>
                            </tr>
                            <tr>
                                <td width="22%" class="tdAlign">
                                    <asp:Label ID="lblUnpostedAmount" runat="server" Text="Unposted Amount"></asp:Label>
                                </td>
                                <td colspan="5" width="100%" align="left" valign="middle">
                                    <table width="80%" border="0" cellpadding="1" cellspacing="1">
                                        <tr>
                                            <td width="24%">
                                                <igtxt:WebNumericEdit ID="txtUnpostedAmount" runat="server" CssClass="TextBox" Style="width: 95%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign="Right">
                                                </igtxt:WebNumericEdit>
                                            </td>
                                            <td width="12%"></td>
                                            <td width="12%"></td>
                                            <td width="12%">
                                                <button id="btnProceed" type="button" runat="server" class="Button" enableviewstate="false"
                                                    disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
                </table>
                    </td>
                    <!-- Right Side Button -->
                <td width="15%" rowspan="2" valign="bottom" bgcolor="#CCCCCC" align="center" class="RgtSideTable">
                    <table id="tRgtSideButtons" style="width: 100%;" border="0" cellpadding="3"
                        cellspacing="0" align="center">
                        <tr>
                            <td width="100%" valign="bottom" align="center">
                                <table id="tRgtSideButtonsBottom" style="width: 100%; vertical-align: bottom;" border="0" cellpadding="3" cellspacing="0" align="center">
                                    <tr>
                                        <td width="100%" class="ButtonText">
                                            <button id="btnDenomination" type="button" runat="server" enableviewstate="false" class="Button"
                                                disabled="disabled">
                                            </button>
                                        </td>
                                    </tr>
                                    <%--<tr>
                                            <td width="100%">
                                                <button id="btnView" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>--%>
                                    <tr>
                                        <td width="100%" class="ButtonText">
                                            <button id="btnAdd" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                            </button>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td width="100%" class="ButtonText">
                                            <button id="btnSave" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                            </button>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td width="100%" class="ButtonText">
                                            <button id="btnCancel" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled">
                                            </button>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td width="100%">
                                            <button id="btnBack" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled">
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
                    <td width="85%" class="BottomDisplayMsg">
                        <table border="0" width="100%" cellspacing="0" cellpadding="1">
                            <tr>
                                <td width="4%" align="center">
                                    <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)"
                                        align="left" style="cursor: hand; cursor: pointer; visibility: hidden;" />
                                </td>
                                <td width="92%" align="left">
                                    <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red"
                                        CssClass="ErrMessage"></asp:Label>
                                </td>
                                <td width="4%" align="center">
                                    <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" align="left"
                                        style="cursor: hand; cursor: pointer; visibility: hidden;" />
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
