<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanMaintenance.aspx.cs" Inherits="frmLoanMaintenance" EnableViewState="False" %>

<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>

<%@ Register TagPrefix="igtab" Namespace="Infragistics.WebUI.UltraWebTab" Assembly="Infragistics2.WebUI.UltraWebTab.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>

<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>

<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" type="text/css" rel="stylesheet" />
    <script type="text/javascript" src="../js/br/Loans/frmLoanMaintenance.js"></script>
    <script type="text/javascript" src="../../js/br/Loans/frmLoanInitiationPopup.js"></script>
</head>

<body onload="fnPageLoad();" scroll="no" style="width: 100%; margin-left: 0; margin-top: 0; margin-right: 0; vertical-align: top;" onunload="fnPageUnLoad();">
    <form id="frmLoan" runat="server">
        <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="false">
        </telerik:RadWindowManager>
        <div>
            <asp:HiddenField ID="hdnApplicationID" runat="server" />
            <asp:HiddenField ID="hdnEventID" runat="server" />
            <asp:HiddenField ID="hdnIsSupervised" runat="server" />
            <asp:HiddenField ID="hdnSVUpdateCount" runat="server" />
            <asp:HiddenField ID="hdnEditOperatorID" runat="server" />
            <asp:HiddenField ID="hdnUpdateCount" runat="server" />
            <asp:HiddenField ID="hdnStatusID" runat="server" />
            <asp:HiddenField ID="hdnClientIDLength" runat="server" />
            <asp:HiddenField ID="hdnAccountIDLength" runat="server" />
            <asp:HiddenField ID="hdnApplicationStatusID" runat="server" />
            <asp:HiddenField ID="hdnLegalOfficerName" runat="server" />

        </div>
        <div style="visibility: hidden; position: absolute; z-index: -1; left: 50px; top: 50px">
            <igsch:WebDateChooser ID="WebGridDate" runat="server">
            </igsch:WebDateChooser>
        </div>
        <div id='MainDiv'>
            <table id="tLoanMaintenance" class="DataTable"
                border="0" cellpadding="1" cellspacing="0"
                style="width: 100%; vertical-align: top; text-align: left;">
                <tr>

                    <td width="15%" valign="top" class="LftSideTable" align="center" rowspan="2">
                        <telerik:RadPanelBar ID="RadPanelBar1" runat="server" Width="100%"
                            ExpandMode="SingleExpandedItem" OnClientItemClicked="ClientItemClicked">
                            <Items>
                            </Items>
                        </telerik:RadPanelBar>
                    </td>

                    <!-- Inner Form -->
                    <td width="70%" valign="top">
                        <table id="tLoanMaintenanceInner" border="0" cellpadding="1" cellspacing="0" style="width: 100%; vertical-align: top; padding-left: 5px; padding-right: 5px;">
                            <tr>
                                <!-- Some space for before starting content -->
                                <td style="height: 3px;"></td>
                            </tr>
                            <tr>
                                <td style="width: 100%;" align="left" valign="top">
                                    <table style="width: 100%; text-align: left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                        <tr>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 24%;"></td>
                                            <td style="width: 1%;"></td>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 25%;"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblOurBranchID" runat="server" Text="<%$ Resources:BRLabel,lblBranchID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="4">
                                                <BRtxtCnt:BRIDDescription ID="txtOurBranchID" runat="server" Width="100%" MaxLength="6" ControlType="BranchID" validationType="Default" TabIndex="2">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblClientID" runat="server" Text="<%$ Resources:BRLabel,lblClientID %>" CssClass="Label"></asp:Label></td>
                                            <td colspan="4">
                                                <BRtxtCnt:BRIDDescription ID="txtClientID" runat="server" Width="100%" MaxLength="20" ControlType="ClientID" validationType="Default" TabIndex="3">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblAccountID" runat="server" Text="<%$ Resources:BRLabel,lblAccountID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="4">
                                                <BRtxtCnt:BRIDDescription ID="txtAccountID" runat="server" Width="100%" MaxLength="20" validationType="Default" TabIndex="4">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLoanSeries" runat="server" Text="<%$ Resources:BRLabel,lblLoanSeries%>" CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <%--    <igtxt:WebTextEdit ID="txtLoanSeries" runat="server" CssClass="TextBox" Width="93%" TabIndex="5" MaxLength="4">
                                            <ClientSideEvents KeyDown="fnKeyDown" KeyPress="fnAcceptOnlyNumbers"/>  
                                        </igtxt:WebTextEdit>--%>
                                                <igtxt:WebTextEdit ID="txtLoanSeries" CssClass="TextBoxAlgnRgt" runat="server" Width="97%" MaxLength="5" TabIndex="5">
                                                    <ClientSideEvents KeyDown="fnKeyDown" KeyPress="txtLoanSeries_KeyPress" />
                                                </igtxt:WebTextEdit>
                                            </td>
                                            <td style="padding-right: 7px;">
                                                <img src="../Images/CS_Find.gif" onclick="f2Search(event)" align="middle" style="cursor: hand; cursor: pointer" />
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLoanRefNo" runat="server" Text="<%$ Resources:BRLabel,lblLoanRefNo%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebTextEdit ID="txtLoanRefNo" runat="server" CssClass="TextBoxAlgnRgt" Width="82%" TabIndex="6" MaxLength="5">
                                                    <ClientSideEvents KeyDown="fnAlphaNumKeyPress" />
                                                </igtxt:WebTextEdit>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="ldlRepaymentAccountID" runat="server" Text="<%$Resources:BRLabel,lblRepaymentAccountID%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <%--<asp:TextBox ID="txtRepaymentAccountID" runat="server" CssClass="TextBox" Width="97%" TabIndex="7" onkeydown="RepaymentAccount_KeyDown"></asp:TextBox>--%>
                                                <igtxt:WebTextEdit ID="txtRepaymentAccountID" runat="server" EnableViewState="False" Width="97%"
                                                    CssClass="TextBox">
                                                    <ClientSideEvents KeyDown="RepaymentAccount_KeyDown" />
                                                </igtxt:WebTextEdit>

                                            </td>
                                            <td style="padding-right: 7px;">
                                                <img src="../Images/CS_Find.gif" onclick="RepaymentAccountf2Search(event)" align="middle" style="cursor: hand; cursor: pointer" />
                                            </td>

                                            <td class="tdAlign">
                                                <asp:Label ID="lblFileNumber" runat="server" Text="<%$Resources:BRLabel,lblFileNumber%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtFileNumber" runat="server" CssClass="TextBox" Width="82%" TabIndex="7"></asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="height: 1px;"></td>
                                        </tr>
                                        <tr>
                                            <td colspan="5">
                                                <hr />
                                            </td>
                                            <%--<td style="height: 1px; background-color: Gray;" colspan="5"></td>--%>
                                        </tr>
                                        <tr>
                                            <td style="height: 1px;"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblPurposeCodeID" runat="server" Text="<%$Resources:BRLabel,lblLoanPurpose%>" CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <asp:DropDownList ID="cboPurposeCodeID" runat="server" Width="100%" CssClass="ComboBox" TabIndex="8">
                                                </asp:DropDownList>
                                            </td>
                                            <td class="tdAlign" colspan="2">
                                                <asp:Label ID="Label8" runat="server" Text="<%$Resources:BRLabel,lblHealthCode%>" CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <asp:DropDownList ID="cboHealthCodeID" runat="server" Width="84%" CssClass="ComboBox" TabIndex="9">
                                                </asp:DropDownList>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblOfficerID" runat="server" Text="<%$Resources:BRLabel,lblCreditOfficer%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtOfficerID" runat="server" CssClass="TextBox" Width="98%" Enabled="false"></asp:TextBox>
                                            </td>
                                            <td class="tdAlign" colspan="2">
                                                <asp:Label ID="lblLoanType" runat="server" Text="<%$Resources:BRLabel,lblLoanType%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtLoanType" runat="server" CssClass="TextBox" Width="81%" Enabled="false"></asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblRepaymentMethodID" runat="server" Text="<%$Resources:BRLabel,lblRepaymentMethod%>" CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <asp:DropDownList ID="cboRepaymentMethodID" runat="server" Width="100%" CssClass="ComboBox" TabIndex="11">
                                                </asp:DropDownList>
                                            </td>
                                            <td class="tdAlign" colspan="2">
                                                <asp:Label ID="lblStopInterestAccrual" runat="server" CssClass="Label" Text="Stop Interest Accrual"
                                                    EnableViewState="False"></asp:Label>
                                            </td>
                                            <td>
                                                <asp:CheckBox ID="chkStopInterestAccrual" runat="server" EnableViewState="true" />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLineOfBusiness" runat="server" Text="<%$Resources:BRLabel,lblLineOfBusiness %>" CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <asp:DropDownList ID="cboLineOfBusiness" Enabled="false" runat="server" Width="100%" CssClass="ComboBox">
                                                </asp:DropDownList>
                                            </td>
                                            <td colspan="1"></td>

                                            <td class="tdAlign">
                                                <asp:Label ID="Label2" runat="server" CssClass="Label" Text="Legal Officer"
                                                    EnableViewState="False"></asp:Label>
                                            </td>
                                            <td>
                                                <BRtxtCnt:BRIDDescription ID="txtLegalOfficer" ControlType="ActiveOfficerID" validationType="AlphaNumeric" MaxLength="25" runat="server" Width="99%">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>     
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLegalStatusID" runat="server" Text="Legal Status" CssClass="Label"></asp:Label></td>
                                            <td>

                                             
                                                  <asp:DropDownList ID="cboLegalStatusID" Enabled="false" runat="server" Width="100%" CssClass="ComboBox">
                                                </asp:DropDownList>
                                            
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblFundTypeID" runat="server" Text="<%$Resources:BRLabel,lblFundID%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="4">
                                                <BRtxtCnt:BRIDDescription ID="txtFundID" runat="server" Width="100%" ControlType="fundID" MaxLength="10" validationType="Default" TabIndex="12">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="height: 2px;"></td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td style="height: 3px;"></td>
                            </tr>
                            <tr>
                                <td style="width: 100%;" align="left" valign="top">
                                    <table style="width: 100%; vertical-align: top; text-align: left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="4">
                                                <asp:Label ID="lblBHS" runat="server" Text="<%$Resources:BRLabel,lblBHS%>"> </asp:Label>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="height: 2px;"></td>
                                        </tr>
                                        <tr>
                                            <td style="height: 90%; width: 95%; padding-left: 10px; padding-right: 10px; text-align: left; vertical-align: top;">
                                                <igtab:UltraWebTab ID="tabLoan" runat="server"
                                                    DummyTargetUrl="" Font-Bold="False" Font-Italic="False" Font-Overline="False"
                                                    Font-Strikeout="False" Font-Underline="False" Height="95%"
                                                    JavaScriptFileName="../ig_common/20052/scripts/ig_webtab.js"
                                                    meta:resourcekey="UltraWebTab1Resource1" EnableViewState="False"
                                                    Width="100%" BarHeight="0" BorderColor="White" BorderWidth="0px" ThreeDEffect="False">
                                                    <DefaultTabStyle Height="22px" Width="20%" BackColor="White" Font-Names="Microsoft Sans Serif"
                                                        Font-Size="8pt" ForeColor="Black">
                                                    </DefaultTabStyle>
                                                    <ClientSideEvents AfterSelectedTabChange="fnafterSelectEvent"></ClientSideEvents>

                                                    <Tabs>
                                                        <igtab:Tab ImageAlign="Middle">
                                                            <ContentTemplate>
                                                                <table style="width: 100%; text-align: left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                                                    <tr>
                                                                        <td class="DataTableTitle" colspan="5">
                                                                            <asp:Label ID="lblCurrent" runat="server" Text="<%$Resources:BRLabel,lblCurrentStatus%>"> </asp:Label></td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td style="width: 25%;"></td>
                                                                        <td style="width: 15%;"></td>
                                                                        <td style="width: 10%;"></td>
                                                                        <td style="width: 25%;"></td>
                                                                        <td style="width: 25%;"></td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblLoanBalance" runat="server" Text="<%$ Resources:BRLabel,lblLoanBalance%>" CssClass="Label"></asp:Label></td>
                                                                        <td colspan="2">
                                                                            <igtxt:WebCurrencyEdit ID="txtLoanBalance" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblLoanAmount" runat="server" Text="<%$ Resources:BRLabel,lblLoanAmount%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtLoanAmount" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblDisbursedAmount" runat="server" Text="<%$ Resources:BRLabel,lblDisbursedAmount%>" CssClass="Label"></asp:Label></td>
                                                                        <td colspan="2">
                                                                            <igtxt:WebCurrencyEdit ID="txtDisbursedAmount" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblDisbursedDate" runat="server" Text="<%$ Resources:BRLabel,lblDisbursedDate1st%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtDisbursedDate" runat="server" class="TextBox" style="width: 93%" disabled="disabled" />
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblUnearnedInterest" runat="server" Text="<%$ Resources:BRLabel,lblUnearnedInterest%>" CssClass="Label"></asp:Label></td>
                                                                        <td colspan="2">
                                                                            <igtxt:WebCurrencyEdit ID="txtUnearnedInterest" runat="server" CssClass="TextBoxAlgnRgt" Style="width: 93%;" Enabled="false" MinDecimalPlaces="two"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblOutstandingPrincipal" runat="server" Text="Outstanding Principal" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtOutstandingPrincipal" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblInterestReceivable" runat="server" Text="<%$ Resources:BRLabel,lblInterestReceivable%>" CssClass="Label"></asp:Label></td>
                                                                        <td colspan="2">
                                                                            <igtxt:WebCurrencyEdit ID="txtInterestReceivable" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblOutstandingInterest" runat="server" Text="<%$ Resources:BRLabel,lblOutstandingInterest%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtOutstandingInterest" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblClearBalance" runat="server" Text="<%$ Resources:BRLabel,lblIntOverdueReceivable%>" CssClass="Label"></asp:Label></td>
                                                                        <td colspan="2">
                                                                            <igtxt:WebCurrencyEdit ID="txtIntOverdueReceivable" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblPenaltyReceivable" runat="server" Text="<%$ Resources:BRLabel,lblPenaltyReceivable%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtPenaltyReceivable" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblLossProvisionAmount" runat="server" Text="<%$ Resources:BRLabel,lblLossProvisionAmount%>" CssClass="Label"></asp:Label></td>
                                                                        <td colspan="2">
                                                                            <igtxt:WebCurrencyEdit ID="txtLossProvisionAmount" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblInterestSuspended" runat="server" Text="<%$ Resources:BRLabel,lblInterestSuspended%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtSuspendedInterest" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblLastRescheduledOn" runat="server" Text="<%$ Resources:BRLabel,lblLastRescheduledOn%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebTextEdit ID="txtLastRescheduledOn" runat="server" Width="94%" CssClass="TextBox" Enabled="false"></igtxt:WebTextEdit>
                                                                        </td>
                                                                        <td>
                                                                            <igtxt:WebTextEdit ID="txtNoofReschedule" runat="server" Width="82%" CssClass="TextBoxAlgnRgt" Enabled="false"></igtxt:WebTextEdit>
                                                                        </td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblLoanStatusID" runat="server" Text="<%$ Resources:BRLabel,lblLoanStatus%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <asp:Label ID="txtLoanStatus" runat="server" CssClass="StatusTextBox" Width="94%" TabIndex="-1"></asp:Label></td>

                                                                    </tr>

                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblArrearDays" runat="server" Text="<%$ Resources:BRLabel,lblArrearDays%>" CssClass="Label"></asp:Label></td>
                                                                        <td colspan="2">
                                                                            <igtxt:WebTextEdit ID="txtArrearDays" runat="server" Width="94%" CssClass="TextBox" Enabled="false"></igtxt:WebTextEdit>
                                                                        </td>

                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblArrearAmount" runat="server" Text="<%$ Resources:BRLabel,lblArrearsAmount%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtArrearAmount" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>

                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td style="height: 1px;"></td>
                                                                    </tr>
                                                                    <tr>
                                                                        <%--<td style="height: 1px; background-color: Gray;" colspan="5"></td>--%>
                                                                        <td colspan="5">
                                                                            <hr />
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td style="height: 2%;"></td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td style="width: 100%;" align="left" valign="top" colspan="5">
                                                                            <table id="Table1" style="width: 100%; text-align: left;" border="0" cellpadding="1" cellspacing="0">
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
                                                                                        <asp:Label ID="lblCreatedBy" runat="server" Text="<%$ Resources:BRLabel,lblCreatedBy%>" CssClass="Label"></asp:Label></td>
                                                                                    <td>
                                                                                        <input id="txtCreatedBy" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                                                                    <td class="tdAlign">
                                                                                        <asp:Label ID="lblModifiedBy" runat="server" Text="<%$ Resources:BRLabel,lblModifiedBy%>" CssClass="Label"></asp:Label></td>
                                                                                    <td>
                                                                                        <input id="txtModifiedBy" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                                                                    <td class="tdAlign">
                                                                                        <asp:Label ID="lblSupervisedBy" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedBy%>" CssClass="Label"></asp:Label></td>
                                                                                    <td>
                                                                                        <input id="txtSupervisedBy" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                                                                </tr>
                                                                                <tr>
                                                                                    <td class="tdAlign">
                                                                                        <asp:Label ID="lblCreatedOn" runat="server" Text="<%$ Resources:BRLabel,lblCreatedOn%>" CssClass="Label"></asp:Label></td>
                                                                                    <td>
                                                                                        <input id="txtCreatedOn" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                                                                    <td class="tdAlign">
                                                                                        <asp:Label ID="lblModifiedOn" runat="server" Text="<%$ Resources:BRLabel,lblModifiedOn%>" CssClass="Label"></asp:Label></td>
                                                                                    <td>
                                                                                        <input id="txtModifiedOn" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                                                                    <td class="tdAlign">
                                                                                        <asp:Label ID="lblSupervisedOn" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedOn%>" CssClass="Label"></asp:Label></td>
                                                                                    <td>
                                                                                        <input id="txtSupervisedOn" runat="server" class="TextBox" style="width: 95%" disabled="disabled" /></td>
                                                                                </tr>
                                                                            </table>
                                                                        </td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td style="height: 1px;"></td>
                                                                    </tr>
                                                                </table>
                                                            </ContentTemplate>
                                                        </igtab:Tab>
                                                    </Tabs>

                                                    <Tabs>
                                                        <igtab:Tab ImageAlign="Middle">
                                                            <ContentTemplate>
                                                                <table style="width: 100%; text-align: left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                                                    <tr>
                                                                        <td class="DataTableTitle" colspan="4">
                                                                            <asp:Label ID="lblLoanDetails" runat="server" Text="<%$ Resources:BRLabel,lblLoanDetails%>"> </asp:Label></td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td style="width: 25%;"></td>
                                                                        <td style="width: 25%;"></td>
                                                                        <td style="width: 25%;"></td>
                                                                        <td style="width: 25%;"></td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblProductID" runat="server" Text="<%$ Resources:BRLabel,lblProductID%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtProductID" runat="server" class="TextBox" style="width: 93%;" disabled="disabled" /></td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblInterestTypeID" runat="server" Text="<%$ Resources:BRLabel,lblInterestRateType%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtInterestTypeID" runat="server" class="TextBox" style="width: 93%;" disabled="disabled" /></td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblCurrencyID" runat="server" Text="<%$ Resources:BRLabel,lblCurrencyID%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtCurrencyID" runat="server" class="TextBox" style="width: 93%;" disabled="disabled" /></td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblMarkingRate" runat="server" Text="<%$ Resources:BRLabel,lblMarkUpRate%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtMarkingRate" runat="server" Width="80%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                            &nbsp;<asp:Label ID="lblSpreadSign" runat="server" Text="()" CssClass="Label"></asp:Label></td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblSanctionedAmount" runat="server" Text="<%$ Resources:BRLabel,lblSanctionAmount%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtSanctionedAmount" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>


                                                                        <td class="tdAlign" colspan="2">
                                                                            <table style="width: 100%; text-align: left;" border="0" cellpadding="1" cellspacing="0">
                                                                                <tr>
                                                                                    <td style="width: 30%;"></td>
                                                                                    <td style="width: 15%;"></td>
                                                                                    <td style="width: 20%;"></td>
                                                                                    <td style="width: 15%;"></td>
                                                                                    <td style="width: 1%;"></td>
                                                                                </tr>
                                                                                <tr>
                                                                                    <td class="tdAlign">
                                                                                        <asp:Label ID="lblInterestRate" runat="server" Text="<%$ Resources:BRLabel,lblInterestRate%>" CssClass="Label"></asp:Label></td>
                                                                                    <td>
                                                                                        <igtxt:WebCurrencyEdit ID="txtInterestRate" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>

                                                                                        <td class="tdAlign">
                                                                                            <asp:Label ID="lblPenaltyRate" runat="server" Text="<%$ Resources:BRLabel,lblPenaltyRate%>" CssClass="Label"></asp:Label></td>
                                                                                        <td>
                                                                                            <igtxt:WebCurrencyEdit ID="txtPenaltyInterest" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                                        </td>
                                                                                </tr>
                                                                            </table>


                                                                        </td>

                                                                        <%--             <td class="tdAlign">
                                                                                        <asp:Label ID="Label1" runat="server" Text="<%$ Resources:BRLabel,lblInterestRate%>" CssClass="Label"></asp:Label></td>
                                                                                    <td>
                                                                                        <igtxt:WebCurrencyEdit ID="WebCurrencyEdit1" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                                        </td>
                                                                        --%>
                                                                          </td>
                                                                            
                                                                        
                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblSanctionDate" runat="server" Text="<%$ Resources:BRLabel,lblSanctionDate%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtSanctionDate" runat="server" class="TextBox" style="width: 93%;" disabled="disabled" /></td>

                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblInstallmentStartDate" runat="server" Text="<%$ Resources:BRLabel,lblInstallmentStartDate%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtInstallmentStartDate" runat="server" class="TextBox" style="width: 93%;" disabled="disabled" /></td>


                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblBookedAmount" runat="server" Text="<%$ Resources:BRLabel,lblBookedAmount%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtBookedAmount" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblValueDate" runat="server" Text="<%$ Resources:BRLabel,lblValueDate%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtValueDate" runat="server" class="TextBox" style="width: 93%;" disabled="disabled" /></td>



                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblTerms" runat="server" Text="<%$ Resources:BRLabel,lblTerm%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtTerms" runat="server" class="TextBox" style="width: 93%; text-align: right;" disabled="disabled" /></td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblMaturityDate" runat="server" Text="<%$ Resources:BRLabel,lblMaturityDate%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtMaturityDate" runat="server" class="TextBox" style="width: 93%;" disabled="disabled" /></td>

                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblRepaymentTerms" runat="server" Text="<%$ Resources:BRLabel,lblRepaymentTerm%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtRepaymentTerms" runat="server" class="TextBox" style="width: 93%; text-align: right;" disabled="disabled" /></td>

                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblInstallmentAmount" runat="server" Text="<%$ Resources:BRLabel,lblInstallmentAmount%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtInstallmentAmount" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>

                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblRepaymentFrequencyID" runat="server" Text="<%$ Resources:BRLabel,lblRepaymentFrequency%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtRepaymentFrequencyID" runat="server" class="TextBox" style="width: 93%;" disabled="disabled" /></td>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblLastInstallmentAmount" runat="server" Text="<%$ Resources:BRLabel,lblLastInstallmentAmount%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtLastInstallmentAmount" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>

                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblCalculationMethodID" runat="server" Text="<%$ Resources:BRLabel,lblCalculationMethod%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtCalculationMethodID" runat="server" class="TextBox" style="width: 93%;" disabled="disabled" /></td>


                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblGraceDays" runat="server" Text="<%$ Resources:BRLabel,lblGraceDays%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtGraceDays" runat="server" class="TextBoxAlgnRgt" style="width: 93%;" disabled="disabled" /></td>




                                                                    </tr>
                                                                    <tr>
                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblNetCollateralValue" runat="server" Text="<%$ Resources:BRLabel,lblNetCollateralValue%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <igtxt:WebCurrencyEdit ID="txtNetCollateralValue" runat="server" Width="93%" CssClass="TextBoxAlgnRgt" MinDecimalPlaces="Two" Enabled="false"></igtxt:WebCurrencyEdit>
                                                                        </td>

                                                                        <td class="tdAlign">
                                                                            <asp:Label ID="lblGracePeriod" runat="server" Text="<%$ Resources:BRLabel,lblGracePeriod%>" CssClass="Label"></asp:Label></td>
                                                                        <td>
                                                                            <input id="txtGracePeriod" runat="server" class="TextBoxAlgnRgt" style="width: 93%;" disabled="disabled" /></td>
                                                                    </tr>


                                                                    <tr>
                                                                        <td style="height: 1px;"></td>
                                                                    </tr>
                                                                </table>
                                                            </ContentTemplate>
                                                        </igtab:Tab>
                                                    </Tabs>

                                                    <ScrollButtons AllowScrollToLastTab="True" Visibility="OnLeft">
                                                        <PressedStyle BackColor="#E1EDFF" />
                                                        <HoverStyle BackColor="#FFC0FF" BorderStyle="Inset" />
                                                        <Style Font-Names="Microsoft Sans Serif" Font-Size="8pt" Height="25px" />
                                                    </ScrollButtons>

                                                    <RoundedImage FillStyle="LeftMergedWithCenter" HoverImage="~/ig_common/images/ig_tab_winXPs2.gif" LeftSideWidth="7"
                                                        NormalImage="~/ig_common/images/ig_tab_winXPs3.gif" RightSideWidth="6" SelectedImage="~/ig_common/images/ig_tab_winXPs1.gif"
                                                        ShiftOfImages="2" />
                                                </igtab:UltraWebTab>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="height: 2px;"></td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td style="height: 1px;"></td>
                            </tr>
                        </table>
                    </td>


                    <!-- Right Side Button -->
                    <td style="width: 15%;" rowspan="2" valign="bottom" align="center" class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%; text-align: center;" border="0" cellpadding="3" cellspacing="0">
                            <tr>
                                <td style="height: 1px;"></td>
                            </tr>
                            <tr>
                                <td width="5%"></td>
                                <td width="25%">
                                    <igtxt:WebImageButton ID="btnPrevAccount" runat="server" ImageDirectory="../ig_common/images/"
                                        JavaScriptFileName="../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="85%" AutoSubmit="False" meta:resourcekey="btnPrevRecResource2" EnableViewState="False" Enabled="False">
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
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False" Font-Underline="False" />
                                        </DisabledAppearance>
                                        <Appearance>
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False"
                                                Font-Underline="False" />
                                            <Image Url="../Images/ButtonIcons/CS-Previous.gif" />
                                        </Appearance>
                                    </igtxt:WebImageButton>
                                </td>
                                <td width="40%" align="Center">
                                    <asp:Label ID="lblbtnAccount" runat="server" Text="Account" CssClass="Label"></asp:Label></td>
                                <td width="25%" align="right">
                                    <igtxt:WebImageButton ID="btnNextAccount" runat="server" ImageDirectory="../ig_common/images/"
                                        JavaScriptFileName="../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="85%" AutoSubmit="False" EnableViewState="False" Enabled="False">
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
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False" Font-Underline="False" />
                                        </DisabledAppearance>
                                        <Appearance>
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False"
                                                Font-Underline="False" />
                                            <Image Url="../Images/ButtonIcons/CS-Next.gif" />
                                        </Appearance>
                                    </igtxt:WebImageButton>
                                </td>
                                <td width="5%"></td>
                            </tr>
                            <tr>
                                <td width="5%"></td>
                                <td width="25%">
                                    <igtxt:WebImageButton ID="btnPrevSeries" runat="server" ImageDirectory="../ig_common/images/"
                                        JavaScriptFileName="../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="85%" AutoSubmit="False" meta:resourcekey="btnPrevRecResource2" EnableViewState="False" Enabled="False">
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
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False" Font-Underline="False" />
                                        </DisabledAppearance>
                                        <Appearance>
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False"
                                                Font-Underline="False" />
                                            <Image Url="../Images/ButtonIcons/CS-Previous.gif" />
                                        </Appearance>
                                    </igtxt:WebImageButton>
                                </td>
                                <td width="40%" align="Center">
                                    <asp:Label ID="lblSeries" runat="server" Text="Series" CssClass="Label"></asp:Label></td>
                                <td width="25%" align="right">
                                    <igtxt:WebImageButton ID="btnNextSeries" runat="server" ImageDirectory="../ig_common/images/"
                                        JavaScriptFileName="../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="85%" AutoSubmit="False" EnableViewState="False" Enabled="False">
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
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False" Font-Underline="False" />
                                        </DisabledAppearance>
                                        <Appearance>
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False"
                                                Font-Underline="False" />
                                            <Image Url="../Images/ButtonIcons/CS-Next.gif" />
                                        </Appearance>
                                    </igtxt:WebImageButton>
                                </td>
                                <td width="5%"></td>
                            </tr>
                            <tr>
                                <td></td>
                                <td>
                                    <igtxt:WebImageButton ID="btnPrevRef" runat="server" ImageDirectory="../ig_common/images/"
                                        JavaScriptFileName="../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="85%" AutoSubmit="False" meta:resourcekey="btnPrevRecResource2" EnableViewState="False" Enabled="False">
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
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False" Font-Underline="False" />
                                        </DisabledAppearance>
                                        <Appearance>
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False"
                                                Font-Underline="False" />
                                            <Image Url="../Images/ButtonIcons/CS-Previous.gif" />
                                        </Appearance>
                                    </igtxt:WebImageButton>
                                </td>
                                <td align="Center">
                                    <asp:Label ID="lblbtnRefNo" runat="server" Text="Ref No" CssClass="Label"></asp:Label></td>
                                <td align="right">
                                    <igtxt:WebImageButton ID="btnNextRef" runat="server" ImageDirectory="../ig_common/images/"
                                        JavaScriptFileName="../ig_common/20052/scripts/ig_button.js" UseBrowserDefaults="False" Width="85%" AutoSubmit="False" EnableViewState="False" Enabled="False">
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
                                            <Style Font-Bold="False" Font-Italic="False" Font-Overline="False" Font-Strikeout="False" Font-Underline="False" />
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
                                                 <td > </td>
                                                 <td class="ButtonText" colspan="3" align="center">
                                                    <button id="btnprintContract" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled" tabindex="18"></button>   
                                                 </td>
                                                 <td></td>
                                            </tr>
                            <tr>
                                <td height="340px"></td>
                            </tr>
                            <tr>
                                <td height="10px" width="100%" align="center" colspan="5">
                                    <img id="imgClosed" style="visibility: hidden;" />
                                </td>
                            </tr>
                            <tr>
                                <td style="width: 100%;" valign="bottom" align="center" colspan="5">
                                    <table id="tRgtSideButtonsBottom" style="width: 100%; vertical-align: bottom; text-align: center;" border="0" cellpadding="3" cellspacing="0">
                                        <tr>
                                            <td style="width: 100%;" class="ButtonText">
                                                <button id="btnView" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled" tabindex="15"></button>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td style="width: 100%;" class="ButtonText">
                                                <button id="btnEdit" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled" tabindex="16"></button>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td style="width: 100%;" class="ButtonText">
                                                <button id="btnSave" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled" tabindex="17"></button>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td style="width: 100%;" class="ButtonText">
                                                <button id="btnCancel" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled" tabindex="18"></button>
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
                    <td style="width: 70%" class="BottomDisplayMsg">
                        <table border="0" width="100%" cellspacing="0" cellpadding="0">
                            <tr>
                                <td style="width: 4%;" align="center">
                                    <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)" style="cursor: hand; cursor: pointer; visibility: hidden;" />
                                </td>
                                <td style="width: 92%;" align="left">
                                    <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red" CssClass="ErrMessage"></asp:Label>
                                </td>
                                <td style="width: 4%;" align="center">
                                    <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" style="cursor: hand; cursor: pointer; visibility: hidden;" />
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
