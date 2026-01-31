<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmRescheduleTrxPosting.aspx.cs" Inherits="frmRescheduleTrxPosting" %>

<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb"
    Namespace="Infragistics.WebUI.WebSchedule" TagPrefix="igsch" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml" style="height: 100%;">
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" rel="stylesheet" type="text/css" />
    <script language="javascript" src="../js/br/Loans/frmRescheduleTrxPosting.js"></script>
</head>

<body style="height: 100%; width: 100%; margin-left: 0; margin-top: 0; margin-right: 0; vertical-align: top;" class="DataTable" scroll="no" onload="fnPageLoad();" onunload="fnPageUnload();">
    <form id="form1" runat="server">
         <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="true">
        </telerik:RadWindowManager>
       
        <div style="visibility: hidden; position: absolute; z-index: -1; left: 50px; top: 50px">
            <igsch:WebDateChooser ID="WebGridDate" runat="server">
            </igsch:WebDateChooser>
        </div>


        <div id="MainDiv">
            <table id="tableID" border="0" cellpadding="1" cellspacing="0" style="width: 100%; height: 100%; vertical-align: top;" align="left">
                <tr>
                    <!-- Inner Form -->
                    <td width="85%" valign="top">
                        <table id="NewForm" width="100%" height="100%" border="0" cellpadding="1" cellspacing="0" style="vertical-align: top; padding-left: 5px; padding-right: 5px;">
                            <tr>
                                <!-- Some space for before starting content -->
                                <td></td>
                            </tr>
                            <tr>
                                <td id="Td1" width="100%" align="left" valign="top">
                                    <table id="Table2" style="width: 100%; height: 100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblBranchID" runat="server" Text="<%$Resources:BRLabel,lblBranchID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtBranchID" runat="server" Width="100%" MaxLength="6" validationType="Default">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblClientID" runat="server" Text="<%$Resources:BRLabel,lblClientID%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtClientID" runat="server" Width="100%" MaxLength="20"
                                                    validationType="AlphaNumeric">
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
                                                <asp:Label ID="lblLoanSeries" runat="server" Text="<%$Resources:BRLabel,lblLoanSeries%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtLoanSeries" runat="server" CssClass="TextBoxAlgnRgt" Width="95%" EnableViewState="False">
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
                                <td></td>
                            </tr>
                            <tr>
                                <td id="Td4" width="100%" align="left" valign="top">
                                    <table id="Table4" style="width: 100%; height: 100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="24%"></td>
                                            <td width="1%"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblClientContribution" runat="server" Text="<%$Resources:BRLabel,lblClientContribution%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebNumericEdit ID="txtClientContribution" runat="server" CssClass="TextBox" Style="width: 75%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign="Right"></igtxt:WebNumericEdit>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblExchangeRate" runat="server" Text="<%$Resources:BRLabel,lblExchangeRate%>" CssClass="CondMandatory"></asp:Label></td>
                                            <td>
                                                <igtxt:WebNumericEdit ID="txtExchangeRate" runat="server" CssClass="TextBox" Style="width: 78%" Enabled="false" MinDecimalPlaces="Four" HorizontalAlign="Right" MaxLength="15">
                                                    <ClientSideEvents KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimalsAmount" Blur="fnOnExchangeRate" />
                                                </igtxt:WebNumericEdit>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLocalAmount" runat="server" Text="<%$Resources:BRLabel,lblLocalAmount%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebNumericEdit ID="txtLocalAmount" runat="server" CssClass="TextBox" Style="width: 95%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign="Right" MaxLength="15"></igtxt:WebNumericEdit>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblForexGainLoss" runat="server" Text="<%$Resources:BRLabel,lblForexGainLoss%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebNumericEdit ID="txtForexGainLoss" runat="server" CssClass="TextBox" Style="width: 78%" ReadOnly="true" MinDecimalPlaces="two" HorizontalAlign="Right" TabIndex="-1"></igtxt:WebNumericEdit>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblTransactionType" runat="server" Text="<%$Resources:BRLabel,lblTransactionType%>" CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <asp:DropDownList ID="cboTransactionType" runat="server" Width="97%" CssClass="ComboBox" Enabled="false">
                                                    <asp:ListItem></asp:ListItem>
                                                </asp:DropDownList>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblTillID" runat="server" Text="<%$Resources:BRLabel,lblTill%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtTill" runat="server" CssClass="TextBox" Width="78%" Enabled="false"></asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblAccountType" runat="server" Text="<%$Resources:BRLabel,lblAccountType%>" CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <asp:DropDownList ID="cboAccountType" runat="server" Width="97%" CssClass="ComboBox" Enabled="false">
                                                    <asp:ListItem></asp:ListItem>
                                                </asp:DropDownList>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblContraAccountID" runat="server" Text="<%$Resources:BRLabel,lblContraAccountID%>" CssClass="CondMandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtContraAccountID" runat="server" Width="98%" MaxLength="20" validationType="AlphaNumeric">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblValueDate" runat="server" Text="<%$Resources:BRLabel,lblValueDate %>" CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <igsch:WebDateChooser ID="txtValueDate" runat="server" BackColor="white" CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js"
                                                    ImageDirectory="../ig_common/images/" JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js" Enabled="false"
                                                    Width="97%" NullDateLabel="--Select--" CssClass="ComboBox" MinDate="1/1/1900" MaxDate="12/31/2050">
                                                    <CalendarLayout CellPadding="1" NextMonthText="&gt; " PrevMonthText=" &lt;">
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
                                            <td class="tdAlign">
                                                <asp:Label ID="lblRef" runat="server" Text="<%$Resources:BRLabel,lblRefNo%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebTextEdit ID="txtRef" runat="server" CssClass="TextBox" Width="77%" MaxLength="15" Enabled="false"></igtxt:WebTextEdit>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblNarration" runat="server" Text="<%$Resources:BRLabel,lblNarration%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="3">
                                                <asp:TextBox ID="txtNarration" runat="server" CssClass="TextBox" Width="92%" MaxLength="100" Enabled="false">
                                                </asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                            <td></td>
                                            <td></td>
                                             <td align="center">
                                                <button id="btnProceed" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td></td>
                            </tr>
                            <tr>
                                <td id="Td2" width="100%" align="left" valign="top">
                                    <table id="Table1" style="width: 100%; height: 100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="6">
                                                <asp:Label ID="lblTD" runat="server" Text="<%$Resources:BRLabel,lblTD%>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td width="100%" colspan="6" valign="top" align="left" style="padding: 5px 10px 5px 10px;">
                                                <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False"
                                                    Height="230px" Width="100%" AllowPaging="True" AutoGenerateColumns="False"
                                                    CellSpacing="0" GridLines="None" CanUserResizeColumns="True">
                                                    <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true">
                                                        <EditFormSettings>
                                                            <EditColumn FilterControlAltText="Filter EditCommandColumn column"></EditColumn>
                                                        </EditFormSettings>
                                                        <ItemStyle Wrap="false"></ItemStyle>
                                                        <NoRecordsTemplate>
                                                            <div style="margin-left: 5px;">
                                                                No records to display.
                                                            </div>
                                                        </NoRecordsTemplate>
                                                        <CommandItemSettings ExportToPdfText="Export to PDF"></CommandItemSettings>
                                                        <RowIndicatorColumn Visible="True" FilterControlAltText="Filter RowIndicator column"></RowIndicatorColumn>
                                                        <ExpandCollapseColumn Visible="True" FilterControlAltText="Filter ExpandColumn column"></ExpandCollapseColumn>
                                                        <Columns>
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="AccountType" HeaderText="<%$ Resources:BRLabel,lblAccountType %>" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="OurBranchID" HeaderText="<%$ Resources:BRLabel,lblOurBranchID %>" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="AccountID" HeaderText="<%$ Resources:BRLabel,lblAccountID %>" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="25%" DataField="Name" HeaderText="<%$ Resources:BRLabel,lblName %>" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="30%" DataField="TrxDescription" HeaderText="<%$ Resources:BRLabel,lblTrxDescription %>" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="5%" DataField="TrxType" HeaderText="<%$ Resources:BRLabel,lblTrxType %>" Resizable="true" />
                                                            <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="Amount" HeaderText="<%$ Resources:BRLabel,lblAmount %>" Resizable="true" />
                                                        </Columns>
                                                    </MasterTableView>
                                                    <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True">
                                                        <%--                                             <ClientEvents OnRowCreated="TopRowSelected"/>
                                             <ClientEvents OnRowSelected="RowSelected"/>--%>
                                                        <Selecting AllowRowSelect="True" />
                                                        <Scrolling AllowScroll="True" ScrollHeight="150px" UseStaticHeaders="True" />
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
                                <td></td>
                            </tr>
                            <tr>
                                <td id="Td3" width="100%" align="left" valign="top">
                                    <table id="Table3" style="width: 100%; height: 100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="7">
                                                <asp:Label ID="lblBHS" runat="server" Text="<%$Resources:BRLabel,lblBHS%>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td style="width: 22%;"></td>
                                            <td style="width: 14%;"></td>
                                            <td style="width: 17%;"></td>
                                            <td style="width: 14%;"></td>
                                            <td style="width: 18%;"></td>
                                            <td style="width: 14%;"></td>
                                            <td style="width: 1%;"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLoanAmount" runat="server" Text="<%$Resources:BRLabel,lblLoanAmount%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebNumericEdit ID="txtLoanAmount" runat="server" CssClass="TextBox" Style="width: 95%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign="Right"></igtxt:WebNumericEdit>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLoanBalance" runat="server" Text="<%$Resources:BRLabel,lblLoanBalance%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebNumericEdit ID="txtLoanBalance" runat="server" CssClass="TextBox" Style="width: 95%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign="Right"></igtxt:WebNumericEdit>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblProposedAmount" runat="server" Text="<%$Resources:BRLabel,lblProposedAmount%>" CssClass="Label"></asp:Label>
                                            </td>
                                            <td>
                                                <igtxt:WebNumericEdit ID="txtProposedAmount" runat="server" CssClass="TextBox" Style="width: 95%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign="Right"></igtxt:WebNumericEdit>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblBHSNetAmount" runat="server" Text="<%$Resources:BRLabel,lblNetAmount%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebNumericEdit ID="txtBHSNetAmount" runat="server" CssClass="TextBox" Style="width: 95%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign="Right"></igtxt:WebNumericEdit>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblProductID" runat="server" Text="<%$Resources:BRLabel,lblProductID%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtProductID" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblStatus" runat="server" Text="<%$Resources:BRLabel,lblStatus%>" CssClass="Label"></asp:Label>
                                            </td>
                                            <td>
                                                <asp:TextBox ID="txtStatus" runat="server" CssClass="StatusTextBox" ReadOnly="True" Width="96%" EnableViewState="False" TabIndex="-1"></asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                        <tr>
                                            <td colspan="7" bgcolor="gray"></td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblCreatedBy" runat="server" Text="<%$Resources:BRLabel,lblCreatedBy %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtCreatedBy" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblModifiedBy" runat="server" Text="<%$Resources:BRLabel,lblModifiedBy %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtModifiedBy" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblSupervisedBy" runat="server" Text="<%$Resources:BRLabel,lblSupervisedBy %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtSupervisedBy" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblCreatedOn" runat="server" Text="<%$Resources:BRLabel,lblCreatedOn %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtCreatedOn" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblModifiedOn" runat="server" Text="<%$Resources:BRLabel,lblModifiedOn %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtModifiedOn" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblSupervisedOn" runat="server" Text="<%$Resources:BRLabel,lblSupervisedOn %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtSupervisedOn" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                        </tr>
                                        <tr>
                                            <td></td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td></td>
                            </tr>
                        </table>
                    </td>
                    <!-- Right Side Button -->
                    <td width="15%" rowspan="2" valign="top" bgcolor="#CCCCCC" align="center" class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%;" border="0" cellpadding="3"
                            cellspacing="0" align="center">
                            <tr>
                                <td width="100%" class="ButtonText">
                                    <button id="btnDenomination" type="button" runat="server" enableviewstate="false" class="Button"
                                        disabled="disabled">
                                    </button>
                                </td>
                            </tr>
                          <%--  <tr>
                                <td class="ButtonText">
                                    <button id="btnProceed" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                    </button>
                                </td>
                            </tr>--%>
                            <tr>
                                <td height="380px;"></td>
                            </tr>
                            <tr>
                                <td width="100%" valign="bottom" align="center">
                                    <table id="tRgtSideButtonsBottom" style="width: 100%; vertical-align: bottom;" border="0" cellpadding="3" cellspacing="0" align="center">
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnView" type="button" runat="server" enableviewstate="false" class="Button"
                                                    disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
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
                                                <button id="btnCancel" type="button" runat="server" enableviewstate="false" class="Button"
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
                    <td width="85%" class="BottomDisplayMsg">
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
</body>
</html>
