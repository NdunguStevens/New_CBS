<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmDynamicView.aspx.cs" Inherits="General_frmDynamicView" EnableViewState="False" %>

<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title></title>
    <link href="../../css/BRClientStyle.css" type="text/css" rel="stylesheet" />
    <%--  
       
        <link href="../../css/BRGrid.css" type="text/css" rel="stylesheet"/>
    --%>
    <script type="text/javascript" src="../../ig_common/20052/scripts/ig_shared.js"></script>
    <script type="text/javascript" src="../../ig_common/20052/scripts/ig_edit.js"></script>
    <script type="text/javascript" src="../../ig_common/20052/scripts/ig_calendar.js"></script>
    <script type="text/javascript" src="../../ig_common/20052/scripts/ig_webdropdown.js"></script>
    <script type="text/javascript" src="../../ig_common/20052/scripts/ig_button.js"></script>
    <script type="text/javascript" src="../../ig_common/20052/scripts/ig_webtab.js"></script>
    <script type="text/javascript" src="../../ig_common/20052/scripts/ig_weblistbar2_2.js"></script>
    <script type="text/javascript" src="../../ig_common/20052/scripts/ig_webtree.js"></script>
    <script type="text/javascript" src="../../ig_common/20052/scripts/ig_webmenu.js"></script>
    <script type="text/javascript" src="../../js/json.js"></script>
    <script type="text/javascript" src="../../js/validations.js"></script>
    <%-- <script type="text/javascript" src="../../js/BRPageGrid.js"></script>--%>

    <%--  
        <script type="text/javascript" src="../../js/BRSearch.js"></script>
        <script type="text/javascript" src="../../js/BRSessionValidator.js"></script>
        <script type="text/javascript" src="../../js/BRGrid.js"></script>
        <script type="text/javascript" src="../../js/BRIDDescription.js"></script>
        <script type="text/javascript" src="../../js/BRDropDownList.js"></script>
        <script type="text/javascript" src="../../js/domdrag.js"></script>
        <script type="text/javascript" src="../../js/BRModalDialog.js"></script>
    --%>
    <script type="text/javascript" src="../../js/br/General/frmDynOpPage.js"></script>
    <script type="text/javascript" src="../../js/br/Custom/General/frmDynamicView.js"></script>
</head>

<body style="width: 100%; margin-left: 0; margin-top: 0; margin-right: 0; vertical-align: top; overflow: hidden;" scroll="no" onload="fnOnload();" onunload="fnOnUnLoad();">
    <form id="frmstatementview" runat="server">
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="false">
        </telerik:RadWindowManager>
        <div>
            <asp:HiddenField ID="hdnOurBranchID" runat="server" />
            <asp:HiddenField ID="hdnModuleID" runat="server" />
            <asp:HiddenField ID="hdnAccountTypeID" runat="server" />
            <asp:HiddenField ID="K1" runat="server" />
            <asp:HiddenField ID="V1" runat="server" />
            <asp:HiddenField ID="K2" runat="server" />
            <asp:HiddenField ID="V2" runat="server" />
            <asp:HiddenField ID="K3" runat="server" />
            <asp:HiddenField ID="V3" runat="server" />
            <asp:HiddenField ID="K4" runat="server" />
            <asp:HiddenField ID="V4" runat="server" />
            <asp:HiddenField ID="K5" runat="server" />
            <asp:HiddenField ID="V5" runat="server" />
            <asp:HiddenField ID="hdnIsMatch" runat="server" />
            <asp:HiddenField ID="hdnAccountID" runat="server" />
            <asp:HiddenField ID="hdnAccountName" runat="server" />
            <asp:HiddenField ID="hdnProductTypeID" runat="server" />
            <asp:HiddenField ID="hdnBankName" runat="server" />
            <asp:HiddenField ID="hdnBranchName" runat="server" />
            <asp:HiddenField ID="hdnReportType" runat="server" />
            <asp:HiddenField ID="hdnReportName" runat="server" />
            <asp:HiddenField ID="WorkingDate" runat="server" />
            <asp:HiddenField ID="HdnIsMFOSacco" runat="server" />
        </div>
        <div style="visibility: hidden; position: absolute; z-index: -1; left: 50px; top: 50px">
            <igsch:WebDateChooser ID="WebGridDate" runat="server">
            </igsch:WebDateChooser>
        </div>
        <div style="visibility: hidden; position: absolute; z-index: -1; left: 50px; top: 50px">
            <%--<igtxt:WebCurrencyEdit ID="WebGridCurrencyEdit" runat="server">
                </igtxt:WebCurrencyEdit>  --%>
            <%-- <igtxt:WebNumericEdit ID="WebGridNumericEdit" runat="server">
                </igtxt:WebNumericEdit>--%>
            <%--   <asp:HiddenField ID="hdnPageCaption" runat="server"/>
                <asp:HiddenField ID="hdnisValid" runat="server"/> --%>
        </div>

        <telerik:RadScriptManager ID="RadScriptManager1" runat="server">
        </telerik:RadScriptManager>
        <div id="MainDiv">
            <table id="tStatementView" border="0" cellpadding="1" cellspacing="0" style="width: 100%; vertical-align: top;" align="left" class="DataTable">
                <tr>
                    <!-- Inner Form -->
                    <td style="width: 85%" valign="top">
                        <table id="tStatementViewInner" width="100%" border="0" cellpadding="1" cellspacing="0" style="vertical-align: top; padding-left: 5px; padding-right: 5px;">
                            <tr>
                                <td style="height: 4px" colspan="6"></td>
                            </tr>
                            <tr>
                                <td style="width: 22%" class="tdAlign">
                                    <asp:Label ID="lblReportFor" runat="server" Text="<%$ Resources:BRLabel, lblReportFor %>" CssClass="Mandatory" Style="visibility: hidden"></asp:Label></td>
                                <td style="width: 23%">
                                    <asp:DropDownList ID="cboReportFor" runat="server" Width="95%" Style="visibility: hidden"></asp:DropDownList></td>
                                <td colspan="4"></td>
                            </tr>
                            <tr>
                                <td style="width: 22%" class="tdAlign">
                                    <asp:Label ID="lblFromDate" runat="server" Text="<%$ Resources:BRLabel, lblFromDate %>" CssClass="Mandatory" Style="visibility: hidden"></asp:Label></td>
                                <td style="width: 23%">
                                    <igsch:WebDateChooser ID="dtFromDate" runat="server" BackColor="white" CalendarJavaScriptFileName="../../ig_common/20052/scripts/ig_calendar.js" Width="95%"
                                        JavaScriptFileName="../../ig_common/20052/scripts/ig_webdropdown.js"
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
                                    <asp:Label ID="lblToDate" runat="server" Text="<%$ Resources:BRLabel, lblToDate %>" CssClass="Mandatory" Style="visibility: hidden"></asp:Label></td>
                                <td style="width: 23%">
                                    <igsch:WebDateChooser ID="dtToDate" runat="server" BackColor="white" CalendarJavaScriptFileName="../../ig_common/20052/scripts/ig_calendar.js" Width="87%"
                                        JavaScriptFileName="../../ig_common/20052/scripts/ig_webdropdown.js"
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
                                    <igtxt:WebImageButton ID="btnPrev" runat="server" AccessKey="P" ImageDirectory="../../ig_common/images/"
                                        JavaScriptFileName="../../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="80%" AutoSubmit="False" EnableViewState="False">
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
                                            <Image Url="../../Images/ButtonIcons/CS-Previous.gif" />
                                        </Appearance>
                                    </igtxt:WebImageButton>
                                </td>

                                <td align="left" id='tdNext' style="width: 5%; visibility: hidden">
                                    <igtxt:WebImageButton ID="btnNext" runat="server" AccessKey="N" ImageDirectory="../../ig_common/images/"
                                        JavaScriptFileName="../../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="80%" AutoSubmit="False" EnableViewState="False">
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
                                            <Image Url="../../Images/ButtonIcons/CS-Next.gif" />
                                        </Appearance>
                                    </igtxt:WebImageButton>
                                </td>
                            </tr>
                            <tr>
                                <td height="3px" colspan="6"></td>
                            </tr>
                            <tr>
                                <td align="left" colspan="6" valign="top">
                                    <table id="Table4" style="width: 100%; height: 400px; text-align: left; table-layout: fixed; overflow: auto;" border="0" cellpadding="1" cellspacing="0">
                                        <tr>
                                            <%--<td width="100%" height="480px" style="padding:5px 5px 5px 5px; overflow:hidden;" align="left" valign="top">
                                                    <div id="divGdv" style="width:100%; height:480px;vertical-align:top;overflow:hidden;" ></div> 
                                                </td>--%>
                                            <td style="width: 100%" align="left" valign="top">



                                                <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False" Height="420px" AllowMultiRowSelection="True"
                                                    AllowPaging="False" PageSize="15" AutoGenerateColumns="False" CellSpacing="0" GridLines="None">



                                                    <PagerStyle Mode="NumericPages" />
                                                    <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true" Width="100%" TableLayout="Fixed">
                                                        <ItemStyle Wrap="false"></ItemStyle>
                                                        <NoRecordsTemplate>
                                                            <div style="margin-left: 5px;">
                                                                No records to display.
                                                            </div>
                                                        </NoRecordsTemplate>

                                                        <Columns>
                                                            <telerik:GridBoundColumn Visible="false" DataField="OurBranchID" HeaderStyle-Width="60px" HeaderText="<%$ Resources:BRLabel,lblTrxBranchID %>" />
                                                            <telerik:GridDateTimeColumn DataField="TrxDate" DataType="System.DateTime" Visible="false" DataFormatString="{0:dd/MMM/yyyy}" ItemStyle-Width="80px" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblTransactionDate %>" />
                                                            <telerik:GridDateTimeColumn DataField="ValueDate" Visible="false" DataFormatString="{0:dd/MMM/yyyy}" ItemStyle-Width="80px" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblValueDate %>" />
                                                            <telerik:GridBoundColumn DataField="Particulars" Visible="false" HeaderStyle-Width="260px" ItemStyle-Width="260px" HeaderText="<%$ Resources:BRLabel,lblParticulars %>" />
                                                            <telerik:GridBoundColumn DataField="Debit" Visible="false" HeaderStyle-HorizontalAlign="Right" ItemStyle-Width="260px" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblDebit %>" />
                                                            <telerik:GridBoundColumn DataField="Credit" HeaderStyle-HorizontalAlign="Right" Visible="false" ItemStyle-Width="100px" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblCredit %>" />
                                                            <telerik:GridBoundColumn DataField="Closing" HeaderStyle-HorizontalAlign="Right" Visible="false" ItemStyle-Width="100px" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblClosing %>" />
                                                            <telerik:GridBoundColumn DataField="OperatorID" Visible="false" HeaderStyle-Width="90px" ItemStyle-Width="90px" HeaderText="<%$ Resources:BRLabel,lblOperatorID %>" />
                                                            <telerik:GridBoundColumn DataField="SupervisorID" Visible="false" HeaderStyle-Width="90px" ItemStyle-Width="90px" HeaderText="<%$ Resources:BRLabel,lblSupervisorID %>" />
                                                            <telerik:GridBoundColumn DataField="ChequeID" Visible="false" HeaderStyle-Width="60px" ItemStyle-Width="60px" HeaderText="<%$ Resources:BRLabel,lblChequeID %>" />
                                                            <telerik:GridDateTimeColumn DataField="Date" Visible="false" DataFormatString="{0:yyyy/MM/dd}" HeaderStyle-Width="60px" HeaderText="<%$ Resources:BRLabel,lblDate %>" />
                                                            <telerik:GridBoundColumn DataField="Balance" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblBalance %>" />                                                          
                                                            <telerik:GridBoundColumn DataField="Cummulative" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblCumulative %>" />

                                                            <telerik:GridDateTimeColumn DataField="InstallmentDueDate" Visible="false" DataFormatString="{0:dd/MMM/yyyy}" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblInstallmentDueDate %>" />
                                                            <telerik:GridBoundColumn DataField="InstallmentAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInstallmentAmount %>" />
                                                            <telerik:GridBoundColumn DataField="LoanBalance" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblLoanBalance %>" />
                                                            <telerik:GridBoundColumn DataField="PrincipalBalance" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblPrincipalBalance %>" />
                                                            <telerik:GridBoundColumn DataField="PrincipalDue" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblPrincipalDue %>" />
                                                            <telerik:GridBoundColumn DataField="InterestRate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestRate %>" />
                                                            <telerik:GridBoundColumn DataField="InterestDue" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestDue %>" />
                                                            <telerik:GridBoundColumn DataField="Others" Visible="false" HeaderStyle-Width="80px" HeaderText="MonitoringFee" />
                                                            <telerik:GridBoundColumn DataField="Tax" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblTax %>" />
                                                            <telerik:GridBoundColumn DataField="PaidStatus" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblPaidStatus %>" />

                                                            <telerik:GridBoundColumn DataField="LoanSeries" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblLoanSeries %>" />
                                                            <telerik:GridBoundColumn DataField="FileNumber" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblFileNumber %>" />
                                                            <telerik:GridBoundColumn DataField="ApplicationID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblApplicationID %>" />
                                                            <telerik:GridBoundColumn DataField="SanctionedAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblSanctionedAmount %>" />
                                                            <telerik:GridBoundColumn DataField="DisbursedAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDisbursedAmount %>" />
                                                            <telerik:GridDateTimeColumn DataField="FirstDisbursementDate" Visible="false" DataFormatString="{0:dd/MMM/yyyy}" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblFirstDisbursementDate %>" />

                                                            <telerik:GridBoundColumn DataField="Term" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblTerm %>" />
                                                            <telerik:GridBoundColumn DataField="InterestRate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestRate %>" />
                                                            <telerik:GridBoundColumn DataField="InterestRate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestRate %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="ClosedDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblClosedDate %>" />
                                                            <telerik:GridBoundColumn DataField="GuarantorID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblGuarantorID %>" />
                                                            <telerik:GridBoundColumn DataField="GuarantorName" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblGuarantorName %>" />
                                                            <telerik:GridBoundColumn DataField="GuaranteeAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblGuaranteeAmount %>" />
                                                            <telerik:GridBoundColumn DataField="GuarantorType" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblGuarantorType %>" />
                                                            <telerik:GridBoundColumn DataField="GuaranteeSignedBy" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblGuaranteeSignedBy %>" />
                                                            <telerik:GridBoundColumn DataField="Networth" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblNetworth %>" />
                                                            <telerik:GridBoundColumn DataField="Liability" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblLiability %>" />

                                                            <telerik:GridBoundColumn DataField="RepaymentAccountID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblRepaymentAccountID %>" />
                                                            <telerik:GridBoundColumn DataField="OutstandingPrincipal" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblOutstandingPrincipal %>" />
                                                            <telerik:GridBoundColumn DataField="OutstandingInterest" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblOutstandingInterest %>" />
                                                            <telerik:GridBoundColumn DataField="PenaltyDue" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblPenaltyDue %>" />
                                                            <telerik:GridBoundColumn DataField="OutstandingPenalty" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblOutstandingPenalty %>" />
                                                            <telerik:GridBoundColumn DataField="PaidStatus" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblPaidStatus %>" />

                                                            <telerik:GridBoundColumn DataField="AccountID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblRepaymentAccountID %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="Date" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDate %>" />
                                                            <telerik:GridBoundColumn DataField="ClearBalance" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblClearBalance %>" />
                                                            <telerik:GridBoundColumn DataField="PrincipalBalance" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblPrincipalBalance %>" />
                                                            <telerik:GridBoundColumn DataField="InterestAccrued" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestAccrued %>" />
                                                            <telerik:GridBoundColumn DataField="LoanAmountDue" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblLoanAmountDue %>" />
                                                            <telerik:GridBoundColumn DataField="PenaltyAccrued" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblPenaltyAccrued %>" />
                                                            <telerik:GridBoundColumn DataField="Cummulative" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCummulative %>" />

                                                            <telerik:GridBoundColumn DataField="ReceiptID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblReceiptID %>" />
                                                            <telerik:GridBoundColumn DataField="ReceiptAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblAmount %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="StartDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblStart %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="EndDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblEnd %>" />
                                                            <telerik:GridBoundColumn DataField="Days" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDays %>" />
                                                            <telerik:GridBoundColumn DataField="InterestAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestAmount %>" />
                                                            <telerik:GridBoundColumn DataField="InterestPaid" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestPaid %>" />
                                                            <telerik:GridBoundColumn DataField="NetInterest" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblNetInterest %>" />
                                                            <telerik:GridBoundColumn DataField="TaxAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblTax %>" />
                                                            <telerik:GridBoundColumn DataField="TaxPaid" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblTaxPaid %>" />
                                                            <telerik:GridBoundColumn DataField="NetTax" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblNetTax %>" />
                                                            <telerik:GridBoundColumn DataField="NetInterestAfterTax" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblNetInterestAfterTax %>" />
                                                            <telerik:GridBoundColumn DataField="AccruedInterest" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblAccruedInterest %>" />
                                                            <telerik:GridBoundColumn DataField="AccruedTax" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblAccruedTax %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="CloseDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCloseDate %>" />
                                                            <telerik:GridBoundColumn DataField="Status" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblStatus %>" />

                                                            <telerik:GridBoundColumn DataField="RefNo" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblRefNo %>" />
                                                            <telerik:GridBoundColumn DataField="CollateralID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCollateralID %>" />
                                                            <telerik:GridBoundColumn DataField="Description" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDescription %>" />
                                                            <telerik:GridBoundColumn DataField="OwnerClientID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblOwnerClientID %>" />
                                                            <telerik:GridBoundColumn DataField="OwnerClientName" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblOwnerClientName %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="AssignedDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblAssignedDate %>" />
                                                            <telerik:GridBoundColumn DataField="CurrencyID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCurrencyID %>" />
                                                            <telerik:GridBoundColumn DataField="CollateralValue" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCollateralValue %>" />
                                                            <telerik:GridBoundColumn DataField="ValueAssignedToTheLoan" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblValueAssignedToTheLoan %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="WithDrawnDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblWithdrawnDate %>" />
                                                            <telerik:GridBoundColumn DataField="WithDrawnReason" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblWithdrawnReason %>" />

                                                            <telerik:GridBoundColumn DataField="SCReceiptID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblReceiptID %>" />
                                                            <telerik:GridBoundColumn DataField="SCReceiptAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblAmount %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="SCStartDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblStart %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="SCMatureDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblEnd %>" />
                                                            <telerik:GridBoundColumn DataField="SCRate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestRate %>" />
                                                            <telerik:GridBoundColumn DataField="SCInterest" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterest %>" />
                                                            <telerik:GridBoundColumn DataField="SCAccruedInterest" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblAccruedInterest %>" />
                                                            <telerik:GridBoundColumn DataField="SCInterestPaid" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestPaid %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="SCCloseDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCloseDate %>" />
                                                            <telerik:GridBoundColumn DataField="SCStatus" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblStatus %>" />

                                                            <telerik:GridBoundColumn DataField="DepositAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDepositAmount %>" />
                                                            <telerik:GridBoundColumn DataField="DueDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDueDate %>" />
                                                            <telerik:GridBoundColumn DataField="PaidAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblPA %>" />
                                                            <telerik:GridBoundColumn DataField="PaidDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDate %>" />
                                                            <telerik:GridBoundColumn DataField="lblDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDate %>" />

                                                            <telerik:GridBoundColumn DataField="SCInterestRate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterestRate %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="SCStart" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblStart %>" />
                                                            <telerik:GridDateTimeColumn DataFormatString="{0:dd/MMM/yyyy}" DataField="SCEnd" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblEnd %>" />
                                                            <telerik:GridBoundColumn DataField="SCDays" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDays %>" />
                                                            <telerik:GridBoundColumn DataField="SCInterestAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInterest %>" />
                                                            <telerik:GridBoundColumn DataField="SCTaxAmount" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblTax %>" />
                                                            <telerik:GridBoundColumn DataField="SCNetInterest" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblNetInterest %>" />
                                                            <telerik:GridBoundColumn DataField="Currency" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCurrencyID %>" />

                                                            <telerik:GridBoundColumn DataField="Currency" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCurrencyID %>" />
                                                            <telerik:GridBoundColumn DataField="Description" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDescription %>" />
                                                            <telerik:GridBoundColumn DataField="ValueOfCurrency" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblValueOfCurrency %>" />
                                                            <telerik:GridBoundColumn DataField="CurrencyType" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCurrencyType %>" />
                                                            <telerik:GridBoundColumn DataField="ItemsOnHand" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblItemsOnHand %>" />
                                                            <telerik:GridBoundColumn DataField="TotalValueOfCurrency" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblTotalValueOfCurrency %>" />

                                                            <telerik:GridBoundColumn DataField="InstallmentNo" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblInstallmentNo %>" />
                                                            <telerik:GridBoundColumn DataField="CouponDate" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCouponDate %>" />
                                                            <telerik:GridBoundColumn DataField="Interest" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblInterest %>" />

                                                            <telerik:GridBoundColumn DataField="ComponentID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblComponentID %>" />
                                                            <telerik:GridBoundColumn DataField="CrAccountID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCrAccountID %>" />
                                                            <telerik:GridBoundColumn DataField="CrAccountName" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblCrAccountName %>" />
                                                            <telerik:GridBoundColumn DataField="CrAccountTagID" Visible="false" HeaderStyle-Width="80px" HeaderText="lblCrAccountTagID" />
                                                            <telerik:GridBoundColumn DataField="CrAccountTypeID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblCrAccountTypeID %>" />
                                                            <telerik:GridBoundColumn DataField="CrTrxDescriptionID" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblCrTrxDescriptionID %>" />
                                                            <telerik:GridBoundColumn DataField="DrAccountID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDrAccountID %>" />
                                                            <telerik:GridBoundColumn DataField="DrAccountName" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblDrAccountName %>" />
                                                            <telerik:GridBoundColumn DataField="DrAccountTagID" Visible="false" HeaderStyle-Width="80px" HeaderText="DrAccountTagID" />
                                                            <telerik:GridBoundColumn DataField="DrAccountTypeID" Visible="false" HeaderStyle-Width="80px" HeaderText="<%$ Resources:BRLabel,lblDrAccountTypeID %>" />
                                                            <telerik:GridBoundColumn DataField="DrTrxDescriptionID" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblDrTrxDescriptionID %>" />
                                                            <telerik:GridBoundColumn DataField="Amount" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblAmount %>" />
                                                            <telerik:GridBoundColumn DataField="Narration" Visible="false" HeaderStyle-Width="100px" HeaderText="<%$ Resources:BRLabel,lblNarration %>" />


                                                        </Columns>
                                                    </MasterTableView>
                                                    <ClientSettings AllowColumnsReorder="False" ReorderColumnsOnClient="False">
                                                        <Selecting AllowRowSelect="True" />
                                                        <ClientEvents OnRowDblClick="DbClickRow" />
                                                        <ClientEvents OnDataBound="DataBound" />
                                                        <ClientEvents OnRowSelected="RowSelected" />
                                                        <Scrolling AllowScroll="True" UseStaticHeaders="True" SaveScrollPosition="True" />
                                                    </ClientSettings>
                                                </telerik:RadGrid>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </td>

                    <!-- Right Side Button -->
                    <td style="width: 15%" rowspan="2" valign="bottom" align="center" class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%;" border="0" cellpadding="3" cellspacing="0" align="center">
                            <tr>
                                <td valign="top">
                                    <table id="tRgtSideButtonstop" style="width: 100%; vertical-align: top;" border="0" cellpadding="3" cellspacing="0" align="center">
                                        <tr>
                                            <td style="width: 100%">
                                                <asp:Label ID="lblMsg" runat="server" Height="30px" Font-Bold="true" ForeColor="red" Text="" CssClass="Label">
                                                </asp:Label>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="width: 150px;"></td>
                                        </tr>
                                        <tr>
                                            <td style="width: 100%" class="ButtonText">
                                                <button id="btnView" runat="server" class="Button" enableviewstate="false"></button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="width: 100%" class="ButtonText">
                                                <button id="btnPrint" runat="server" class="Button" enableviewstate="false"></button>
                                            </td>
                                        </tr>
                                        <tr> 
                                            <td style="width:100%;">
                                                <button id="btnRepresent" runat="server" class="Button" type="button" enableviewstate="false"  disabled="disabled" onclick="return fnRejectClick();"></button>
                                            </td>
                                            </tr>
                                        <tr>
                                            <td style="width: 100%;" class="ButtonText">
                                                <button id="btnUnpay" runat="server" enableviewstate="false" class="Button"></button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="width: 100%;" class="ButtonText">
                                                <button id="btnImage" runat="server" enableviewstate="false" class="Button"></button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="width: 100%;" class="ButtonText">
                                                <button id="btnReverseTransaction" class="Button" runat="server" type="button" enableviewstate="false" disabled="disabled"></button>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>

                            <tr>
                                <td style="width: 100%" valign="bottom" align="center">
                                    <table id="tRgtSideButtonsBottom" style="width: 100%; vertical-align: bottom;" border="0" cellpadding="3" cellspacing="0" align="center">
                                        <tr>
                                            <td style="width: 100%" class="ButtonText">
                                                <button id="btnCancel" runat="server" enableviewstate="false" class="Button"></button>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td style="width: 100%" class="ButtonText">
                                                <button id="btnBack" runat="server" type="button" enableviewstate="false" class="Button"></button>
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
                    <td style="width: 85%" class="BottomDisplayMsg">
                        <asp:Label ID="lblMessage" runat="server" Text=" " CssClass="Label">
                        </asp:Label>
                    </td>
                </tr>
            </table>
        </div>
    </form>

    <%--Added By Ravi Reports--%>

    <iframe tabindex="-1" src="../../General/loading.html" style="z-index: 500; overflow: hidden; width: 100%; background-color: transparent; display: none;" frameborder="0" allowtransparency="true" id="hdnReportFrame" name="hdnReportFrame" width="100%"></iframe>
    <%--Added By Ravi for Reports--%>
</body>
</html>
