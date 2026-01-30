<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanUtilization.aspx.cs"
    Inherits="frmLoanUtilization" EnableViewState="False" %>

<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<html xmlns="http://www.w3.org/1999/xhtml">

<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" rel="stylesheet" type="text/css" />
    <script type="text/javascript" src="../js/br/Loans/frmLoanUtilization.js"></script>

</head>
<body onload="fnPageLoad()" onunload="fnPageUnload()" style=" width: 100%;
    margin-left: 0; margin-top: 0; margin-right: 0; vertical-align: top;" scroll="no">
    <form id="form1" runat="server">
     <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="true">
        </telerik:RadWindowManager>
        <div>
            <asp:HiddenField ID="hdnUpdateCount" runat="server" />
            <asp:HiddenField ID="hdnIsSupervised" runat="server" />
            <asp:HiddenField ID="hdnIsSystem" runat="server" />
            <asp:HiddenField ID="hdnRemarks" runat="server" />
            <asp:HiddenField ID="hdnSVUpdateCount" runat="server" />
            <asp:HiddenField ID="hdnSaveData" runat="server" />
            <asp:HiddenField ID="hdnAlterMode" runat="server" />
            <asp:HiddenField ID="hdnEditMode" runat="server" />
            <asp:HiddenField ID="hdnBankID" runat="server" />
            <asp:HiddenField ID="hdnBranchID" runat="server" />
            <asp:HiddenField ID="hdnEventID" runat="server" />
            <asp:HiddenField ID="hdnFundID" runat="server" />
        </div>
        <div style="visibility: hidden; position: absolute; z-index: -1; left: 50px; top: 50px">
            <igsch:WebDateChooser ID="WebGridDate" runat="server">
            </igsch:WebDateChooser>
        </div>
        <div id="MainDiv">
            <table id="tableID" border="0" cellpadding="1" cellspacing="0" style="width: 100%; vertical-align: top;" 
                align="left" class="DataTable">
                <tr>
                    <!-- Inner Form -->
                    <td width="85%"  valign="top">
                        <table id="t " width="100%" border="0" cellpadding="1" cellspacing="0"
                            style="vertical-align: top; padding-left: 10px; padding-right: 10px;">
                            <tr>
                                <!-- Some space for before starting content -->
                                <td height="3px">
                                </td>
                            </tr>
                            <tr>
                                <td id="Td1" width="100%"  align="left" valign="top">
                                    <table id="Table2" style="width: 100%; " border="0" cellpadding="1"
                                        cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="5">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="25%">
                                            </td>
                                            <td width="25%">
                                            </td>
                                            <td width="25%">
                                            </td>
                                            <td width="24%">
                                            </td>
                                            <td width="1%">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblBranchID" runat="server" Text="<%$Resources:BRLabel,lblBranchID%>"
                                                    CssClass="Mandatory"></asp:Label>
                                            </td>
                                            <td colspan="4">
                                                <BRtxtCnt:BRIDDescription MaxLength="6" ID="txtBranchID" runat="server" Width="100%">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblClientID" runat="server" Text="<%$Resources:BRLabel,lblClientID%>"
                                                    CssClass="Mandatory"></asp:Label>
                                            </td>
                                            <td colspan="4">
                                                <BRtxtCnt:BRIDDescription ID="txtClientID" MaxLength="20" runat="server" Width="100%">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblAccountID" runat="Server" Text="<%$Resources:BRLabel,lblAccountID%>"
                                                    CssClass="Mandatory" meta:resourcekey="lblAccountIDResource2" EnableViewState="False"></asp:Label></td>
                                            <td style="padding-left: 1px;">
                                                <igtxt:WebTextEdit Width="99.8%" ID="txtAccount" runat="server" CssClass="TextBox">
                                                    <ClientSideEvents KeyDown="fnGetAccounts" Initialize="txtAccount_init" Blur="fnGetAccountDescription"
                                                        KeyPress="fnAccountKeypress" />
                                                </igtxt:WebTextEdit>
                                            </td>
                                            <td colspan="2">
                                                <igtxt:WebTextEdit Width="97.6%" ID="txtAccountDesc" runat="server" CssClass="TextBox"
                                                    MaxLength="100" Enabled="false">
                                                    <ClientSideEvents Initialize="txtAccountDesc_init" />
                                                </igtxt:WebTextEdit>
                                            </td>
                                            <td id="imgid" align="left" style="padding-left: 6px;">
                                                <img src="../Images/CS_Find.gif" onclick="f2Search(event)" style="cursor: hand; cursor: pointer"
                                                    align="left" /></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLoanSeries" runat="server" Text="<%$Resources:BRLabel,lblLoanSeries%>"
                                                    CssClass="Label"></asp:Label>
                                            </td>
                                            <td>
                                                <asp:TextBox ID="txtLoanSeries" runat="server" Width="97%" CssClass="TextBoxAlgnRgt" Enabled="false" />
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblGroupID" runat="server" Text="<%$Resources:BRLabel,lblGroupID%>"
                                                    CssClass="Label"></asp:Label>
                                            </td>
                                            <td colspan="2">
                                                <asp:TextBox ID="txtGroupID" runat="server" Width="83%" CssClass="TextBox" Enabled="false" />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td height="1px" bgcolor="gray" colspan="5">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblSLNo" runat="server" Text="<%$Resources:BRLabel,lblSLNo%>" CssClass="Label"></asp:Label>
                                            </td>
                                            <td>
                                                <asp:TextBox ID="txtSLNo" runat="server" Width="96.5%" CssClass="TextBoxAlgnRgt"></asp:TextBox></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblDate" runat="server" Text="<%$Resources:BRLabel,lblDate%>" CssClass="Mandatory"></asp:Label>
                                            </td>
                                            <td>
                                                <igsch:WebDateChooser ID="txtDate" runat="server" BackColor="white" CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js"
                                                    ImageDirectory="../ig_common/images/" JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js"
                                                    Width="98.5%" NullDateLabel="" Value="" CssClass="ComboBox" AllowNull="true"
                                                    MinDate="1/1/1900" MaxDate="12/31/2050">
                                                    <CalendarLayout MaxDate="" cellpadding="1" NextMonthText="&gt; " PrevMonthText=" &lt;">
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
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblVerifiedBy" runat="server" Text="<%$Resources:BRLabel,lblVerifiedBy%>"
                                                    CssClass="Mandatory"></asp:Label>
                                            </td>
                                            <td colspan="4">
                                                <BRtxtCnt:BRIDDescription ID="txtVerifiedBy" MaxLength="25" runat="server" Width="100%">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblUtilizationType" runat="server" Text="<%$Resources:BRLabel,lblUtilizationType%>"
                                                    CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <asp:DropDownList ID="cboUtilizationType" runat="server" CssClass="ComboBox" Width="99%">
                                                </asp:DropDownList>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblUtilizationAmount" runat="server" Text="<%$Resources:BRLabel,lblUtilizationAmount%>"
                                                    CssClass="Mandatory"></asp:Label>
                                            </td>
                                            <td colspan="2">
                                                <igtxt:WebCurrencyEdit ID="txtUtilizationAmount" CssClass="TextBox" runat="server"
                                                    Width="83%" MaxLength="15" MinDecimalPlaces="two" EnableViewState="false" Enabled="false"
                                                    HorizontalAlign="Right">
                                                    <ClientSideEvents KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimalsAmount" />
                                                    <%--<ClientSideEvents KeyPress="fnRestrictDecimalsAmount" />--%>
                                                </igtxt:WebCurrencyEdit>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblDescription" runat="server" Text="<%$Resources:BRLabel,lblDescription%>"
                                                    CssClass="Label"></asp:Label>
                                            </td>
                                            <td colspan="4">
                                                <asp:TextBox ID="txtDescription" MaxLength="255" runat="server" Width="95%" CssClass="TextBox" />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%"  colspan="5" valign="top" align="left">
                                                <table width="100%" border="0" cellpadding="1" cellspacing="0">
                                                    <tr>
                                                        <td width="24%">
                                                        </td>
                                                        <td width="12%" align="center">
                                                            <button id="btnNew" type="button" runat="server" enableviewstate="false" style="width: 85%" disabled="disabled" class="Button">
                                                            </button>
                                                        </td>
                                                        <td width="12%" align="center">
                                                            <button id="btnAlter" type="button" runat="server" enableviewstate="false" style="width: 85%" disabled="disabled" class="Button">
                                                            </button>
                                                        </td>
                                                        <td width="12%" align="center">
                                                            <button id="btnRemove" type="button" runat="server" enableviewstate="false" style="width: 85%" class="Button"
                                                                disabled="disabled">
                                                            </button>
                                                        </td>
                                                        <td width="12%" align="center">
                                                            <button id="btnUpdate" type="button" runat="server" enableviewstate="false" style="width: 85%" class="Button"
                                                                disabled="disabled">
                                                            </button>
                                                        </td>
                                                        <td width="12%" align="center">
                                                            <button id="btnClear" type="button" runat="server" enableviewstate="false" style="width: 85%" disabled="disabled" class="Button">
                                                            </button>
                                                        </td>
                                                        <td width="24%">
                                                        </td>
                                                    </tr>
                                                </table>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                </td>
                            </tr>
                            <tr>
                                <td height="150px" width="100%" align="left" valign="top">
                                        <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False" Height = "340px" Width ="100%" AllowPaging="True" AutoGenerateColumns="False" 
                                        AllowMultiRowSelection="True" CellSpacing="0" GridLines="None">
                                            <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true"  PageSize="10">
                                                <ItemStyle Wrap="false"></ItemStyle>
                                                <NoRecordsTemplate>
                                                    <div style="margin-left: 5px;">
                                                        <asp:Label ID="lblNoRecordsToDisplay" runat="server" Text="<%$Resources:BRLabel,lblNoRecordsToDisplay %>" CssClass="Label"></asp:Label>
                                                    </div>
                                                </NoRecordsTemplate>
                                            <Columns>
                                                <telerik:GridBoundColumn DataField="SLNo" HeaderText="lblSLNo"/>
                                                <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="UtilizeDate" HeaderText="<%$ Resources:BRLabel,lblUtilizeDate %>"/>
                                                <telerik:GridBoundColumn DataField="VerifiedBy" HeaderText="<%$ Resources:BRLabel,lblVerifiedBy %>"/>
                                                <telerik:GridBoundColumn DataField="OfficerName" HeaderText="<%$ Resources:BRLabel,lblOfficerName %>"/>
                                                <telerik:GridBoundColumn DataField="UtilizeType" HeaderText="<%$ Resources:BRLabel,lblUtilizeType %>"/>
                                                <telerik:GridBoundColumn DataField="UtilizeAmount" HeaderText="<%$ Resources:BRLabel,lblAmount %>"/>
                                                <telerik:GridBoundColumn DataField="Description" HeaderText="<%$ Resources:BRLabel,lblDescription %>"/>
                                            </Columns>
                                            </MasterTableView>
                                            <ClientSettings AllowColumnsReorder="False" ReorderColumnsOnClient="False">
                                                <Selecting AllowRowSelect="True"/>
                                                <ClientEvents OnRowSelected="RowSelected" />
                                                <ClientEvents OnDataBound="onDataBound" />
                                            </ClientSettings>
                                            <FilterMenu EnableImageSprites="False"></FilterMenu>
                                        </telerik:RadGrid>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                </td>
                            </tr>
                            <tr>
                                <td id="tdLoan" width="100%" align="left" valign="top">
                                    <table id="TLoan" style="width: 100%; " border="0" cellpadding="1" cellspacing="0"
                                        align="left" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="7">
                                                <asp:Label ID="lblBHS" runat="server" Text="<%$Resources:BRLabel,lblBHS%>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td style="width: 22%;">
                                            </td>
                                            <td style="width: 14%;">
                                            </td>
                                            <td style="width: 17%;">
                                            </td>
                                            <td style="width: 14%;">
                                            </td>
                                            <td style="width: 18%;">
                                            </td>
                                            <td style="width: 14%;">
                                            </td>
                                            <td style="width: 1%;">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLoanAmount" runat="server" Text="<%$Resources:BRLabel,lblLoanAmount%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebCurrencyEdit ID="txtLoanAmount" CssClass="TextBox" runat="server" Width="95%"
                                                    MaxLength="15" MinDecimalPlaces="two" EnableViewState="false" Enabled="false"
                                                    HorizontalAlign="Right">
                                                    <ClientSideEvents KeyDown="fnBlockNegative" />
                                                    <ClientSideEvents KeyPress="fnRestrictDecimals" />
                                                </igtxt:WebCurrencyEdit>
                                            </td>
                                            <td class="tdAlign" colspan="3">
                                                <asp:Label ID="lblDisbursedDate" runat="server" Text="<%$Resources:BRLabel,lblDisbursedDate%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtDisbursedDate" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                        </tr>
                                        <tr>
                                            <td height="2px">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td height="1px" colspan="7" bgcolor="gray">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblCreatedBy" runat="server" Text="<%$Resources:BRLabel,lblCreatedBy%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtCreatedBy" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblModifiedBy" runat="server" Text="<%$Resources:BRLabel,lblModifiedBy%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtModifiedBy" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblSupervisedBy" runat="server" Text="<%$Resources:BRLabel,lblSupervisedBy%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtSupervisedBy" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblCreatedOn" runat="server" Text="<%$Resources:BRLabel,lblCreatedOn%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtCreatedOn" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblModifiedOn" runat="server" Text="<%$Resources:BRLabel,lblModifiedOn%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtModifiedOn" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblSupervisedOn" runat="server" Text="<%$Resources:BRLabel,lblSupervisedOn%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtSupervisedOn" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                        </tr>
                                        <tr>
                                            <td height="2px">
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td height="2px;">
                                </td>
                            </tr>
                        </table>
                    </td>
                    <!-- Right Side Button -->
                    <td width="15%" rowspan="2" valign="top" bgcolor="#CCCCCC" align="center"
                        class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%; " border="0" cellpadding="3"
                            cellspacing="0" align="center">
                            <tr>
                                <td width="100%" valign="bottom" align="center">
                                    <table id="tRgtSideButtonsBottom" style="width: 100%; vertical-align: bottom;" border="0"
                                        cellpadding="3" cellspacing="0" align="center">
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnView" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnAdd" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnEdit" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnDelete" type="button" class="Button" runat="server" enableviewstate="false" 
                                                    disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnSave" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnCancel" type="button" class="Button" runat="server" enableviewstate="false" 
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
                <!-- Err display Message -->
                <tr>
                    <td width="85%"  class="BottomDisplayMsg">
                        <table border="0" width="100%" cellspacing="0" cellpadding="1">
                            <tr>
                                <td width="4%" align="center">
                                    <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)"
                                        align="left" style="cursor: pointer; cursor:hand; visibility: hidden;" />
                                </td>
                                <td width="92%" align="left">
                                    <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red"
                                        CssClass="ErrMessage"></asp:Label>
                                </td>
                                <td width="4%" align="center">
                                    <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" align="left"
                                        style="cursor: pointer; cursor:hand; visibility: hidden;" />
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
