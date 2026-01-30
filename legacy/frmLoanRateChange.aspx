<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanRateChange.aspx.cs" Inherits="Charges_frmLoanRateChange" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb"
    Namespace="Infragistics.WebUI.WebSchedule" TagPrefix="igsch" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>
<%@ Register TagPrefix="igtab" Namespace="Infragistics.WebUI.UltraWebTab" Assembly="Infragistics2.WebUI.UltraWebTab.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>


<!DOCTYPE html> 

<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title></title>  
    <link href="../css/BRClientStyle.css" rel="stylesheet" type="text/css" />

    <script language="javascript" src="../js/br/Charges/frmLoanRateChange.js" ></script>
</head>
<body style="height: 100%; width: 100%; margin-left: 0; margin-top: 0; margin-right: 0;
    vertical-align: top;" onload="fnPageLoad()" onunload="fnPageUnload()"  scroll="no">
    <form id="form1" runat="server">
        <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="true">
        </telerik:RadWindowManager>
     <div style="visibility:hidden;position:absolute;z-index:-1;left:auto;top:auto">
        <igsch:WebDateChooser ID="WebGridDate" runat="server">
        </igsch:WebDateChooser>
    </div>
    <div>
        <asp:HiddenField ID="hdnIsEditable" runat="server" />
        <asp:HiddenField ID="hdnUpdateCount" runat="server" />    
        <asp:HiddenField ID="hdnIsSupervision" runat="server" />  
        <asp:HiddenField ID="hdnRescheduleStartDate" runat="server" />    
    </div>
        <div id="MainDiv">
            <table id="tableID" border="0" cellpadding="1" cellspacing="0" style="width: 100%;
                height: 100%; vertical-align: top;" align="left" class="DataTable">
                <tr>
                    <!-- Inner Form -->
                    <td width="85%" valign="top">
                        <table id="NewForm" width="100%" height="100%" border="0" cellpadding="1" cellspacing="0"
                            style="vertical-align: top; padding-left: 5px; padding-right: 5px;">
                            <tr>
                                <!-- Some space for before starting content -->
                                <td>
                                </td>
                            </tr>
                            <tr>
                                <td id="Td1" width="100%" align="left" valign="top">
                                    <table id="Table2" style="width: 100%; height: 100%;" border="0" cellpadding="1"
                                        cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td width="25%">
                                            </td>
                                            <td width="25%">
                                            </td>
                                            <td width="25%">
                                            </td>
                                            <td width="25%">
                                            </td>
                                        </tr>
                                         <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblBranchID" runat="server" Text="<%$Resources:BRLabel,lblBranchID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtBranchID"   runat="server" Width="100%" MaxLength="6"
                                                    validationType="default">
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
                                                <asp:Label ID="lblAccountID" runat="server" Text="<%$Resources:BRLabel,lblAccountID %>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtAccountID" runat="server" Width="100%" MaxLength="20"
                                                    validationType="AlphaNumeric">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLoanSeries" runat="server" Text="<%$Resources:BRLabel,lblLoanSeries %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtLoanSeries" Enabled="false" runat="server" CssClass="TextBoxAlgnRgt" Width="70%"
                                                    EnableViewState="False">
                                                </asp:TextBox>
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
                                <td id="Td6" width="100%" align="left" valign="top">
                                    <table id="Table6" style="width: 100%; height: 100%;" border="0" cellpadding="1"
                                        cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td width="25%">
                                            </td>
                                            <td width="3%">
                                            </td>
                                            <td width="15%">
                                            </td>
                                            <td width="5%">
                                            </td>
                                            <td width="5%">
                                            </td>
                                            <td width="3%">
                                            </td>
                                            <td width="7%">
                                            </td>
                                            <td width="5%">
                                            </td>
                                            <td width="5%">
                                            </td>
                                            <td width="10%">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblRescheduleBy" runat="server" Text="Change Interst Rate" CssClass="Label" Visible ="false"></asp:Label></td>
                                            <td align="right">
                                                <asp:CheckBox ID="chkChangeTerm" runat="server" CssClass="Label" Checked ="true" Visible="false" /></td>
                                            <td align="left">
                                                <asp:Label ID="lblChangeTerm" runat="server" Text="Retain Installment" CssClass="Label" Visible ="false"></asp:Label></td>
                                            <td colspan="2" align="right">
                                                <asp:CheckBox ID="ChkChangeRate" runat="server" CssClass="Label" Checked="true" Visible ="false" /></td>
                                            <td colspan="2" align="left">
                                                <asp:Label ID="lblChangeRate" runat="server" Text="<%$Resources:BRLabel,lblChangeRate%>" CssClass="Label"></asp:Label></td>
                                            <td class="tdAlign" colspan="3">
                                                <asp:Label ID="lblProposedInterestRate" runat="server" Text="<%$Resources:BRLabel,lblProposedInterestRate%>"
                                                    CssClass="CondMandatory"></asp:Label></td>                                           
                                             <td>
                                                <igtxt:WebNumericEdit ID="txtProposedInterestRate" Enabled="false" CssClass="TextBox" runat="server" Width=80%  MaxLength="6" EnableViewState="false"  HorizontalAlign="Right"  MinDecimalPlaces="TWO">
                                                    <ClientSideEvents KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimalsAmount" Blur="fnpopulatenewschedule"/> 
                                                </igtxt:WebNumericEdit>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td colspan="12"><hr /></td>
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
                                <td id="Td3" width="100%" align="left" valign="top">
                                    <table id="Table3" style="width: 100%; height: 100%;" border="0" cellpadding="1"
                                        cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="8">
                                                <asp:Label ID="Label1" runat="server" Text="<%$Resources:BRLabel,lblBHS %>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td style="width: 15%;">
                                            </td>
                                            <td style="width: 15%;">
                                            </td>
                                            <td style="width: 2%;">
                                            </td>
                                            <td style="width: 19%;">
                                            </td>
                                            <td style="width: 15%;">
                                            </td>
                                            <td style="width: 15%;">
                                            </td>
                                            <td style="width: 15%;">
                                            </td>
                                            <td style="width: 4%;">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblLoanAmount" runat="server" Text="<%$Resources:BRLabel,lblLoanAmount%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                 <igtxt:WebNumericEdit ID="txtLoanAmount" runat="server" CssClass="TextBox" style="width:80%" Enabled=false HorizontalAlign="Right" MinDecimalPlaces ="Two"></igtxt:WebNumericEdit>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblCurrency" runat="server" CssClass="Label"></asp:Label></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblOutstandingPrincipal" runat="server" Text="<%$Resources:BRLabel,lblOutstandingPrincipal%>"
                                                    CssClass="Label"></asp:Label>
                                            </td>
                                            <td>
                                                 <igtxt:WebNumericEdit ID="txtOutstandingPrincipal" runat="server" CssClass="TextBox" style="width:80%" Enabled=false HorizontalAlign="Right" MinDecimalPlaces ="Two"></igtxt:WebNumericEdit>                                                    
                                            </td>
                                                    
                                            <td class="tdAlign">
                                                <asp:Label ID="lblTotalTerm" runat="server" Text="<%$Resources:BRLabel,lblTotalTerm%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="2">
                                                <input id="txtTotalTerm" runat="server" class="TextBoxAlgnRgt" style="width: 60%"
                                                    disabled="disabled" />
                                                <asp:Label ID="lblTotalTermvalue" runat="server" CssClass="Label"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblProductID" runat="server" Text="<%$Resources:BRLabel,lblProductID%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtProductID" runat="server" class="TextBox" style="width: 80%" disabled="disabled" /></td>
                                            <td>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblOverduePrincipal" runat="server" Text="<%$Resources:BRLabel,lblOverduePrincipal%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                 <igtxt:WebNumericEdit ID="txtOverduePrincipal" runat="server" CssClass="TextBox" style="width:80%" Enabled=false HorizontalAlign="Right" MinDecimalPlaces ="Two"></igtxt:WebNumericEdit>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblBalanceTerm" runat="server" Text="<%$Resources:BRLabel,lblBalanceTerm%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="2">
                                                <input id="txtBalanceTerm" runat="server" class="TextBoxAlgnRgt" style="width: 60%"
                                                    disabled="disabled" />
                                                <asp:Label ID="lblBalanceTermValue" runat="server" CssClass="Label"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblMaturityDate" runat="server" Text="<%$Resources:BRLabel,lblMaturityDate%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtMaturityDate" runat="server" class="TextBox" style="width: 80%" disabled="disabled" /></td>
                                            <td>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblOverdueInterest" runat="server" Text="<%$Resources:BRLabel,lblOverdueInterest%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <igtxt:WebNumericEdit ID="txtOverdueInterest" runat="server" CssClass="TextBox" style="width:80%" Enabled=false HorizontalAlign="Right" MinDecimalPlaces ="Two"></igtxt:WebNumericEdit>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblStatus" runat="server" Text="<%$Resources:BRLabel,lblStatus%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="2">                                                
                                                <asp:TextBox ID="txtStatus" runat="server" CssClass="StatusTextBox" ReadOnly="True" Width="60%" EnableViewState="False" TabIndex="-1"></asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblCurrentintrate" runat="server" Text="Current Intereat Rate" CssClass="Label"></asp:Label></td>
                                            <td colspan="2">                                                
                                               <input id="txtCurrentintrate" runat="server" class="TextBox" style="width: 70%" disabled="disabled" /></td>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblCurrentInstallment" runat="server" Text="Current Installment" CssClass="Label"></asp:Label></td>
                                            <td colspan="2">                                                
                                                <input id="txtCurrentInstallment" runat="server" class="TextBox" style="width: 40%" disabled="disabled" /></td>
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
                                <td>
                                 <igtab:UltraWebTab ID="tabClientMaster" runat="server" DummyTargetUrl="" Font-Bold="False"
                                        Font-Italic="False" Font-Overline="False" Font-Strikeout="False" Font-Underline="False"
                                        JavaScriptFileName="../ig_common/20052/scripts/ig_webtab.js" EnableViewState="False"
                                        Width="100%" Height="450px" BarHeight="0" BorderColor="White" BorderWidth="0px" ThreeDEffect="False">
                                      <ClientSideEvents BeforeSelectedTabChange="fnAddressHide" />    
                                      <DefaultTabStyle Height="22px" BackColor="GhostWhite" Font-Names="Microsoft Sans Serif"
                                            Font-Size="8pt" ForeColor="Black">
                                        </DefaultTabStyle>
                                        <Tabs>
                                            <%-- Corporate START --%>
                                            <igtab:Tab ImageAlign="Middle" Text="Current Schedule">
                                                <ContentTemplate>
                                                     <table border="0" cellpadding="1" cellspacing="0" bgcolor="white" height="100%" width="100%"
                                                        class="DataTable" style="vertical-align: middle;">
                                                        <tr>
                                                            <td valign="middle" class="DataTableTitle" colspan="4" style="width: 100%;">
                                                                <asp:Label ID="lblCorporate" runat="server" Text="Old Schedule"></asp:Label>
                                                            </td>
                                                        </tr>
                                                         <tr>
                                <td width="100%" align="left">
                                    <div style="width: 100%;" id="div1">
                                        <telerik:RadGrid runat="server" ID="RadGrid2" EnableViewState="False"
                                            Height="300px" Width="100%" AllowPaging="True" AutoGenerateColumns="False"
                                            CellSpacing="0" GridLines="None">
                                            <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true">
                                                <ItemStyle Wrap="false"></ItemStyle>
                                                <NoRecordsTemplate>
                                                    <div style="margin-left: 5px;">
                                                        No records to display.
                                                    </div>
                                                </NoRecordsTemplate>
                                                <Columns>
                                                    <telerik:GridBoundColumn DataField="InstNo" HeaderText="<%$ Resources:BRLabel, lblInstNo%>" />
                                                    <telerik:GridBoundColumn DataField="InstDate" HeaderText="Installment Date" />
                                                    <telerik:GridBoundColumn DataField="LoanBalance" HeaderText="Loan Balance" />
                                                    <telerik:GridBoundColumn DataField="InstAmount" HeaderText="<%$ Resources:BRLabel, lblInstAmount%>" />
                                                    <telerik:GridBoundColumn DataField="PrnAmount" HeaderText="<%$ Resources:BRLabel, lblPrnAmount%>" />
                                                    <telerik:GridBoundColumn DataField="IntAmount" HeaderText="<%$ Resources:BRLabel, lblIntAmount%>" />
                                                </Columns>
                                            </MasterTableView>
                                            <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True">
                                                <Selecting AllowRowSelect="True" />
                                                <Scrolling AllowScroll="True" UseStaticHeaders="False" SaveScrollPosition="True" />
                                            </ClientSettings>
                                        </telerik:RadGrid>
                                    </div>

                                </td>
                            </tr>
                                                           </table>
                                                </ContentTemplate>
                                            </igtab:Tab>
                                            <igtab:Tab ImageAlign="Top" Text ="New Schedule">
                                                <ContentTemplate>
                                                    <table cellspacing="0" cellpadding="1" border="0" bgcolor="white"
                                                        class="DataTable" style="height: 100%; width: 100%; vertical-align: top">
                                                        <tr>
                                                            <td valign="middle" class="DataTableTitle" style="width: 100%;">
                                                                <asp:Label ID="lblPersonal" runat="server" Text="New Schedule"></asp:Label>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                <td width="100%" align="left">
                                    <div style="width: 100%;" id="divLoanCalculator">
                                        <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False"
                                            Height="300px" Width="100%" AllowPaging="True" AutoGenerateColumns="False"
                                            CellSpacing="0" GridLines="None">
                                            <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true">
                                                <ItemStyle Wrap="false"></ItemStyle>
                                                <NoRecordsTemplate>
                                                    <div style="margin-left: 5px;">
                                                        No records to display.
                                                    </div>
                                                </NoRecordsTemplate>
                                                <Columns>
                                                    <telerik:GridBoundColumn DataField="InstNo" HeaderText="<%$ Resources:BRLabel, lblInstNo%>" />
                                                    <telerik:GridBoundColumn DataField="InstDate" HeaderText="Installment Date" />
                                                    <telerik:GridBoundColumn DataField="LoanBalance" HeaderText="Loan Balance" />
                                                    <telerik:GridBoundColumn DataField="InstAmount" HeaderText="<%$ Resources:BRLabel, lblInstAmount%>" />
                                                    <telerik:GridBoundColumn DataField="PrnAmount" HeaderText="<%$ Resources:BRLabel, lblPrnAmount%>" />
                                                    <telerik:GridBoundColumn DataField="IntAmount" HeaderText="<%$ Resources:BRLabel, lblIntAmount%>" />
                                                </Columns>
                                            </MasterTableView>
                                            <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True">
                                                <Selecting AllowRowSelect="True" />
                                                <Scrolling AllowScroll="True" UseStaticHeaders="False" SaveScrollPosition="True" />
                                            </ClientSettings>
                                        </telerik:RadGrid>
                                    </div>

                                </td>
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
                                        <RoundedImage FillStyle="LeftMergedWithCenter" HoverImage="~/ig_common/images/ig_tab_winXPs2.gif"
                                            LeftSideWidth="7" NormalImage="~/ig_common/images/ig_tab_winXPs3.gif" RightSideWidth="6"
                                            SelectedImage="~/ig_common/images/ig_tab_winXPs1.gif" ShiftOfImages="2" />
                                    </igtab:UltraWebTab>
                                </td>
                            </tr>
                        </table>
                    </td>
                    <!-- Right Side Button -->
                    <td width="15%" rowspan="2" valign="top" bgcolor="#CCCCCC" align="center"
                        class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%; height: 100%;" border="0" cellpadding="3"
                            cellspacing="0" align="center">
                            <%--<tr>
                                <td width="100%" class="ButtonText">
                                    <button id="btnSupervise" type="button" runat="server" enableviewstate="false" class="Button"
                                        disabled="disabled">
                                    </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                </td>
                            </tr>
                            <tr>
                                <td width="100%" class="ButtonText">
                                    <button id="btnSchedule" type="button" runat="server" enableviewstate="false" class="Button"
                                        disabled="disabled">
                                    </button>
                                </td>
                                </tr>
                                <tr>
                                <td width="100%" class="ButtonText">
                                    <button id="btnPayment" type="button" runat="server" enableviewstate="false" class="Button"
                                        disabled="disabled">
                                    </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                </td>
                            </tr>
                            <tr>
                                <td width="100%" class="ButtonText">
                                    <button id="btnNewSchedule" type="button" runat="server" enableviewstate="false" class="Button"
                                        disabled="disabled">
                                    </button>
                                </td>
                            </tr>--%>
                            <tr><td height="200px;"></td></tr>
                            <tr>
                                <td width="100%" valign="bottom" align="center">
                                    <table id="tRgtSideButtonsBottom" style="width: 100%; vertical-align: bottom;" border="0"
                                        cellpadding="3" cellspacing="0" align="center">
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnView" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnAdd" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <%--<tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnEdit" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnDelete" type="button" runat="server" enableviewstate="false" class="Button"
                                                    disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>--%>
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
