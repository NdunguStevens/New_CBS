<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanRepayReversal.aspx.cs" Inherits="frmLoanRepayReversal" EnableViewState="False" %>

<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb"
    Namespace="Infragistics.WebUI.WebSchedule" TagPrefix="igsch" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" rel="stylesheet" type="text/css" />
    <script type="text/javascript" language="javascript" src="../js/br/Transaction/frmLoanRepayReversal.js"></script>
</head>

<body style="width: 100%; margin-left: 0; margin-top: 0; margin-right: 0; vertical-align: top;"
    scroll="no" onload="fnPageLoad();" onunload="fnPageUnLoad()">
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
                            <tr>
                                <td id="Td2" width="100%" align="left" valign="top">
                                    <table id="Table1" style="width: 100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="6">
                                                <asp:Label ID="Label1" runat="server" Text="<%$Resources:BRLabel,lblAccount %>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td style="width: 25%; height: 2px;"></td>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 25%;"></td>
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
                                        <%--                                <tr>
                                            <td class="tdAlign"><asp:Label ID="lblLoanSeries" runat="server" Text="<%$Resources:BRLabel,lblLoanSeries%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="3">
                                                <igtxt:WebNumericEdit ID="txtLoanSeries" CssClass="TextBox" Width="32%" runat="server" Enabled="false"></igtxt:WebNumericEdit>
                                            </td>
                                            <td></td>
                                        </tr>--%>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblFromDate" runat="server" Text="<%$ Resources:BRLabel, lblFromDate %>" CssClass="Mandatory"></asp:Label></td>
                                            <td style="width: 23%">
                                                <igsch:WebDateChooser ID="dtFromDate" runat="server" BackColor="white" CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js" Width="95%"
                                                    JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js"
                                                    NullDateLabel="--Select--" CssClass="ComboBox">
                                                    <CalendarLayout MaxDate="" CellPadding="1" NextMonthText="&gt; " PrevMonthText=" &lt;">
                                                        <CalendarStyle CssClass="CalendarLayoutStyle" BorderWidth="0px" />
                                                        <DayHeaderStyle CssClass="CalendarDayHeaderStyle" Cursor="Text" />
                                                        <FooterStyle CssClass="CalendarFooterStyle" />
                                                        <OtherMonthDayStyle CssClass="CalendarOtherMonthDayStyle" />
                                                        <DayStyle CssClass="CalendarDayStyle" />
                                                        <TitleStyle CssClass="CalendarMainHeading" />
                                                        <SelectedDayStyle CssClass="CalendarSelectedDayStyle" />
                                                        <TodayDayStyle />
                                                    </CalendarLayout>
                                                </igsch:WebDateChooser>
                                            </td>
                                            <td style="width: 22%" class="tdAlign">
                                                <asp:Label ID="lblToDate" runat="server" Text="<%$ Resources:BRLabel, lblToDate %>" CssClass="Mandatory"></asp:Label></td>
                                            <td style="width: 23%">
                                                <igsch:WebDateChooser ID="dtToDate" runat="server" BackColor="white" CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js" Width="87%"
                                                    JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js"
                                                    NullDateLabel="--Select--" CssClass="ComboBox">
                                                    <CalendarLayout MaxDate="" CellPadding="1" NextMonthText="&gt; " PrevMonthText=" &lt;">
                                                        <CalendarStyle CssClass="CalendarLayoutStyle" BorderWidth="0px" />
                                                        <DayHeaderStyle CssClass="CalendarDayHeaderStyle" Cursor="Text" />
                                                        <FooterStyle CssClass="CalendarFooterStyle" />
                                                        <OtherMonthDayStyle CssClass="CalendarOtherMonthDayStyle" />
                                                        <DayStyle CssClass="CalendarDayStyle" />
                                                        <TitleStyle CssClass="CalendarMainHeading" />
                                                        <SelectedDayStyle CssClass="CalendarSelectedDayStyle" />
                                                        <TodayDayStyle />
                                                    </CalendarLayout>
                                                </igsch:WebDateChooser>
                                            </td>
                                            <td align="right" id='tdPrev' style="width: 5%; visibility: hidden;">
                                                <igtxt:WebImageButton ID="btnPrev" runat="server" AccessKey="P" ImageDirectory="../ig_common/images/"
                                                    JavaScriptFileName="../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="80%" AutoSubmit="False" EnableViewState="False">
                                                    <FocusAppearance>
                                                        <Style BackColor="#FCE6AB" Font-Bold="False" Font-Italic="False" Font-Overline="False"
                                                            Font-Strikeout="False" Font-Underline="False" />
                                                    </FocusAppearance>
                                                    <HoverAppearance>
                                                        <Style BackColor="#F9DA9B" Font-Bold="False" Font-Italic="False" Font-Overline="False"
                                                            Font-Strikeout="False" Font-Underline="False" />
                                                    </HoverAppearance>
                                                    <RoundedCorners DisabledImageUrl="ig_butXP5s.gif" FocusImageUrl="ig_butXP3s.gif"
                                                        HoverImageUrl="ig_butXP2s.gif" ImageUrl="ig_butXP1s.gif" MaxHeight="80" MaxWidth="400"
                                                        PressedImageUrl="ig_butXP4s.gif" RenderingType="FileImages" />
                                                    <DisabledAppearance>
                                                        <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False"
                                                            Font-Underline="False" />
                                                    </DisabledAppearance>
                                                    <Appearance>
                                                        <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False"
                                                            Font-Underline="False" />
                                                        <Image Url="../Images/ButtonIcons/CS-Previous.gif" />
                                                    </Appearance>
                                                </igtxt:WebImageButton>
                                            </td>

                                            <td align="left" id='tdNext' style="width: 5%; visibility: hidden">
                                                <igtxt:WebImageButton ID="btnNext" runat="server" AccessKey="N" ImageDirectory="../ig_common/images/"
                                                    JavaScriptFileName="../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="80%" AutoSubmit="False" EnableViewState="False">
                                                    <FocusAppearance>
                                                        <Style BackColor="#FCE6AB" Font-Bold="False" Font-Italic="False" Font-Overline="False"
                                                            Font-Strikeout="False" Font-Underline="False" />
                                                    </FocusAppearance>
                                                    <HoverAppearance>
                                                        <Style BackColor="#F9DA9B" Font-Bold="False" Font-Italic="False" Font-Overline="False"
                                                            Font-Strikeout="False" Font-Underline="False" />
                                                    </HoverAppearance>
                                                    <RoundedCorners DisabledImageUrl="ig_butXP5s.gif" FocusImageUrl="ig_butXP3s.gif"
                                                        HoverImageUrl="ig_butXP2s.gif" ImageUrl="ig_butXP1s.gif" MaxHeight="80" MaxWidth="400"
                                                        PressedImageUrl="ig_butXP4s.gif" RenderingType="FileImages" />
                                                    <DisabledAppearance>
                                                        <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False"
                                                            Font-Underline="False" />
                                                    </DisabledAppearance>
                                                    <Appearance>
                                                        <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False"
                                                            Font-Underline="False" />
                                                        <Image Url="../Images/ButtonIcons/CS-Next.gif" />
                                                    </Appearance>
                                                </igtxt:WebImageButton>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="height: 3px;"></td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td id="Td3" width="100%" align="left" valign="top">
                                    <table id="Table3" style="width: 100%;" border="0" cellpadding="1" cellspacing="0" align="center" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle">
                                                <asp:Label ID="lblAD" runat="server" Text="<%$Resources:BRLabel,lblReceiptDetails %>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td width="100%" align="left">
                                                <%--<div id="divGrid" style="height: 285px; width: 100%;"></div>--%>
                                                <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False" Height="170px" Width="100%" AllowPaging="True" AutoGenerateColumns="False" AllowMultiRowSelection="True" CellSpacing="0" GridLines="None">
                                                    <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true">
                                                        <ItemStyle Wrap="false"></ItemStyle>
                                                        <NoRecordsTemplate>
                                                            <div style="margin-left: 5px;">
                                                                No records to display.
                                                            </div>
                                                        </NoRecordsTemplate>
                                                        <Columns>
                                                            <telerik:GridClientSelectColumn UniqueName="SerialID" HeaderStyle-Width="5%" HeaderText="<%$ Resources:BRLabel,lblSerialID %>" DataType="System.Boolean" />
                                                            <%--  <telerik:GridBoundColumn DataField="TrxCurrencyID" HeaderText="<%$ Resources:BRLabel,lblTrxCurrencyID %>" />
                                                            <telerik:GridBoundColumn DataField="TrxAmount" HeaderText="<%$ Resources:BRLabel,lblTransactionAmount %>" />
                                                            <telerik:GridBoundColumn DataField="CreatedBy" HeaderText="<%$ Resources:BRLabel,lblCreatedBy %>" />
                                                            <telerik:GridBoundColumn DataField="SupervisedBy" HeaderText="<%$ Resources:BRLabel,lblSupervisedBy %>" />--%>
                                                            <telerik:GridBoundColumn DataField="Amount" HeaderStyle-Width="20%" HeaderText="<%$ Resources:BRLabel,lblTransactionAmount %>" />
                                                            <telerik:GridBoundColumn DataField="ValueDate" HeaderStyle-Width="20%" HeaderText="<%$ Resources:BRLabel,lblValueDate %>" />
                                                            <telerik:GridBoundColumn DataField="TrxDate" HeaderStyle-Width="20%" HeaderText="<%$ Resources:BRLabel,lblTrxDate %>" />
                                                            <telerik:GridBoundColumn DataField="TrxDescription" HeaderStyle-Width="20%" HeaderText="<%$ Resources:BRLabel,lblDescription %>" />
                                                            <telerik:GridBoundColumn DataField="TrxBatchID" HeaderStyle-Width="15%" HeaderText="<%$ Resources:BRLabel,lblTrxBatchID %>" />
                                                        </Columns>
                                                    </MasterTableView>
                                                    <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True">
                                                        <Selecting AllowRowSelect="True" UseClientSelectColumnOnly="true" />
                                                        <ClientEvents OnRowSelected="RowSelected" />
                                                        <ClientEvents OnRowDeselected="RowDeselected" />
                                                        <ClientEvents OnDataBound="onDataBound" />
                                                        <Scrolling AllowScroll="True" UseStaticHeaders="False" SaveScrollPosition="True" />
                                                        <%--<Scrolling AllowScroll="true" ScrollHeight="300px" UseStaticHeaders="true" />--%>
                                                        <Resizing AllowColumnResize="True" EnableRealTimeResize="False" ResizeGridOnColumnResize="true" />
                                                    </ClientSettings>
                                                    <FilterMenu EnableImageSprites="False"></FilterMenu>
                                                </telerik:RadGrid>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td style="width: 100%;" align="left" valign="bottom">
                                    <table id="Table4" style="width: 100%; text-align: left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="4">
                                                <asp:Label ID="lblBHScene" runat="server" Text="<%$Resources:BRLabel,lblBHS %>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 25%;"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblCurrencyID" runat="server" Text="<%$Resources:BRLabel,lblCurrencyID%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtCurrencyID" runat="server" Enabled="false" CssClass="TextBox" Width="95%"></asp:TextBox></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblSystemDate" runat="server" Text="<%$Resources:BRLabel,lblSystemDate%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtSystemDate" Enabled="false" runat="server" CssClass="TextBox" Width="95%"></asp:TextBox></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblProductID" runat="server" Text="<%$Resources:BRLabel,lblProductID%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtProductID" runat="server" Enabled="false" CssClass="TextBox" Width="95%"></asp:TextBox></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblDayStatus" runat="server" Text="<%$Resources:BRLabel,lblDayStatus %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:Label ID="lblDayStatus1" runat="server" Text="" CssClass="Label" Width="95%"></asp:Label></td>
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
                                            <td width="100%">
                                                <button id="btnView" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%">
                                                <button id="btnReverseTransaction" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled">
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
    <!--

-->

</body>
</html>
