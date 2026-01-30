    <%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanPreClosePosting.aspx.cs" Inherits="frmLoanPreClosePosting" EnableViewState="False" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb"
    Namespace="Infragistics.WebUI.WebSchedule" TagPrefix="igsch" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register TagPrefix="igtab" Namespace="Infragistics.WebUI.UltraWebTab" Assembly="Infragistics2.WebUI.UltraWebTab.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml" style="height:100%;">
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" rel="stylesheet" type="text/css" />
    <script language="javascript" src="../js/br/Loans/frmLoanPreClosePosting.js"></script>
</head>

<body style="height:100%; width:100%; margin-left:0; margin-top:0; margin-right:0; vertical-align:top;" scroll="no" onload="fnPageLoad();" onunload="fnPageUnload();">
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
            <asp:HiddenField ID="hdnRemarks" runat="server" Value="" />
            <asp:HiddenField ID="hdnIsSupervised" runat="server" Value="0" />
            <asp:HiddenField ID="hdnBankName" runat="server" />
            <asp:HiddenField ID="hdnVoucherFormatType" runat="server" />
            <asp:HiddenField ID="hdnstrLanguage" runat="server" />
            <asp:HiddenField ID="hdnEditMode" runat="server" />
            <asp:HiddenField ID="hdnSerialID" runat="server"/>
        </div>
        <div id="MainDiv">
            <table id="tableID" border="0" class="DataTable" cellpadding="1" cellspacing="0" style="width: 100%; height: 100%; vertical-align: top;" align="left">
                <tr>
                    <!-- Inner Form -->
                    <td width="87%" valign="top">
                        <table id="NewForm" width="100%" height="100%" border="0" cellpadding="1" cellspacing="0" style="vertical-align: top; padding-left: 5px; padding-right: 5px;">
                            <tr>
                                <!-- Some space for before starting content -->
                                <td>
                                </td>
                               
                            </tr>
                            
                            <tr style="margin:0px; padding:0px">
                                <td id="Td1" style="padding:0px; margin:0px; important" width="100%"  align="left" valign="top">
                                    <table id="Table2" style="width: 100%; height: 100%;margin :0px; padding : 0px" border="0" cellpadding="1" cellspacing="0" align="left"
                                            class="DataTable">
                                        <tr>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                                                                     
                                        </tr>
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblBranchID" runat="server" Text="<%$Resources:BRLabel,lblBranchID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtBranchID" runat="server" Width="100%" MaxLength="6" validationType="Default">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>                                                                                     
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblClientID" runat="server" Text="<%$Resources:BRLabel,lblClientID%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtClientID" runat="server" Width="100%" MaxLength="20" validationType="Default">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblAccountID" runat="server" Text="<%$Resources:BRLabel,lblAccountID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtAccountID" runat="server" Width="100%" MaxLength="20" validationType="Default">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblLoanSeries" runat="server" Text="<%$Resources:BRLabel,lblLoanSeries%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="1">                                                
                                                <asp:TextBox ID="txtLoanSeries" runat="server" CssClass="TextBoxAlgnRgt" Width="95%" EnableViewState="False">
                                                </asp:TextBox>
                                            </td>  
                                            <td class="tdAlign"><asp:Label ID="lblValueDate" runat="server" Text="<%$Resources:BRLabel,lblValueDate%>" CssClass="Label" hidden="hidden"></asp:Label></td>
                                            <td>                                                
                                                <igsch:WebDateChooser ID="txtValueDate" runat="server" BackColor="white" Enabled="false" hidden="hidden"
                                                                    CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js" JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js"
                                                                    Width="58%" CssClass="ComboBox" NullDateLabel="--Select--" MaxDate="12/31/2050"
                                                                    MinDate="1/1/1900">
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
                                            <td><asp:Label ID="lblDisplay" runat="server" Text="" CssClass="Label"></asp:Label></td>
                                        </tr>
                                        <tr><td></td></tr>
                                    </table>
                                </td>
                            </tr>
                          
                            <tr >
                                <td id="TDHeight" style= width="100%" align="left" >
                                   <%-- <igtab:UltraWebTab ID="tabPreClosePosting" runat="server" DummyTargetUrl="" Font-Bold="False"
                                        Font-Italic="False" Font-Overline="False" Font-Strikeout="False" Font-Underline="False"
                                        Height="100%" JavaScriptFileName="../ig_common/20052/scripts/ig_webtab.js" EnableViewState="False"
                                        Width="100%" BarHeight="0" BorderColor="White" BorderWidth="0px" ThreeDEffect="False">--%>
                                       
                                    <igtab:UltraWebTab ID="tabPreClosePosting" runat="server" DummyTargetUrl="" Font-Bold="False"
                                    Font-Italic="False" Font-Overline="False" Font-Strikeout="False" Font-Underline="False"
                                    Height="95%" ImageDirectory="../ig_common/images/" JavaScriptFileName="../ig_common/20052/scripts/ig_webtab.js"
                                    meta:resourcekey="UltraWebTab1Resource1" EnableViewState="False" Width="100%"
                                    BarHeight="0" BorderColor="White" BorderWidth="0px" ThreeDEffect="False">
                                       
                                        <DefaultTabStyle Height="22px" Width="12%" BackColor="GhostWhite" Font-Names="Microsoft Sans Serif"
                                            Font-Size="8pt" ForeColor="Black">
                                        </DefaultTabStyle>
                                        <Tabs>
                                            <igtab:TabSeparator Tag="preset">
                                                <%--<Style Width="0px" />--%>
                                            </igtab:TabSeparator>
                                            <igtab:Tab Text="<%$Resources:BRLabel,lblPayoffComponents%>" ImageAlign="Middle">
                                      <ContentTemplate>
                                     <table id="Table6" style="width: 100%; height: 100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                         <tr><td class="DataTableTitle" ></td></tr>
                                        <tr>
                                            <td width="100%" valign="top" align="left" style="padding:5px 10px 5px 10px;">
                                                      <telerik:RadGrid runat="server" ID="RadGrid3" EnableViewState="False" 
                                                        Height = "332px" Width ="100%" AllowPaging="True" AutoGenerateColumns="False" 
                                                        CellSpacing="0" GridLines="None">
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
                                            <Columns >
                                                <telerik:GridBoundColumn HeaderStyle-Width="50%" DataField="Component" HeaderText="<%$ Resources:BRLabel,lblComponent %>" Resizable="true"/>
                                                <telerik:GridBoundColumn HeaderStyle-Width="50%" DataField="ActualAmount" HeaderText="<%$ Resources:BRLabel,lblActualAmount %>" Resizable="true"/>
                                            </Columns>
                                        </MasterTableView>
                                        <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True" >
                                             <ClientEvents OnRowCreated="TopRowSelected"/>
                                             <ClientEvents OnRowSelected="RowSelected"/>
                                             <Selecting AllowRowSelect="True" />                                            
                                             <Scrolling AllowScroll="True" ScrollHeight="150px" UseStaticHeaders="True" />
                                             <Resizing AllowColumnResize="True" EnableRealTimeResize="False" ResizeGridOnColumnResize="true" />
                                        </ClientSettings>
                                        <FilterMenu EnableImageSprites="False"></FilterMenu>

                                </telerik:RadGrid>
                                            </td>
                                        </tr>
                                    </table>
                                   </ContentTemplate>
                                            </igtab:Tab>
                                            <igtab:Tab Text="<%$Resources:BRLabel,lblPayoffDetails%>" ImageAlign="Middle">
                                                <ContentTemplate>
                                                   <%-- <table id="Table4" style="width: 100%; height: 100%; vertical-align: middle;" border="0"
                                                        cellpadding="1" cellspacing="0" align="left" class="DataTable" >--%>
                                                         <table bgcolor="white" id="Table4" height="100%" width="100%" border="0" cellpadding="1" cellspacing="0" style="vertical-align: top">
                                                        <%--<tr>
                                                            <td class="DataTableTitle" colspan="6">
                                                                <asp:Label ID="lblPreCloseDetails" runat="server" Text="Preclosure Details"></asp:Label>
                                                            </td>
                                                        </tr>--%>
                                                        <tr>
                                                         <td width="100%" align="left" valign="top">
                                                            <table id="Table5" width="100%" height="100%" border="0" cellpadding="1" cellspacing="0"
                                                                align="left" class="DataTable">
                                                                <tr><td class="DataTableTitle" colspan="6"></td></tr>
                                                        <tr>
                                                            <td width="25%" ></td>
                                                            <td width="25%"></td>
                                                            <td width="25%"> </td>
                                                            <td width="25%"></td>
                                                           
                                                        </tr>
                                                        <tr>
                                                            <td class="tdAlign">
                                                                <asp:Label ID="lblTransactionType" runat="server" Text="<%$Resources:BRLabel,lblTransactionType%>"
                                                                    CssClass="Mandatory"></asp:Label></td>
                                                            <td>
                                                                <asp:DropDownList ID="cboTransactionType" runat="server" Width="97%" CssClass="ComboBox"
                                                                    Enabled="false">
                                                                    <asp:ListItem></asp:ListItem>
                                                                </asp:DropDownList>
                                                            </td>
                                                            <td>
                                                            
                                                            </td>
                                                            <td class="tdAlign">
                                                                <asp:Label ID="lblTillID" runat="server" Text="<%$Resources:BRLabel,lblTill%>" CssClass="Label"></asp:Label></td>
                                                            <td >
                                                                <asp:TextBox ID="txtTill" runat="server" CssClass="TextBox" Width="68%" Enabled="false"></asp:TextBox>
                                                            </td>
                                                            
                                                        </tr>
                                                      
                                                        <tr>
                                                            <td class="tdAlign">
                                                                <asp:Label ID="Label1" runat="server" Text="<%$ Resources:BRLabel,lblContraBranchID%>"
                                                                    CssClass="CondMandatory"></asp:Label></td>
                                                            <td colspan="3">
                                                                <BRtxtCnt:BRIDDescription ID="txtContraBranchID" runat="server" Width="100%" ControlType="BranchID"
                                                                    MaxLength="6" validationType="Default">
                                                                </BRtxtCnt:BRIDDescription>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td class="tdAlign">
                                                                <asp:Label ID="lblAccountType" runat="server" Text="<%$Resources:BRLabel,lblAccountType%>"
                                                                    CssClass="Mandatory"></asp:Label></td>
                                                            <td>
                                                                <asp:DropDownList ID="cboAccountType" runat="server" Width="97%" CssClass="ComboBox"
                                                                    Enabled="false">
                                                                    <asp:ListItem></asp:ListItem>
                                                                </asp:DropDownList>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td class="tdAlign">
                                                                <asp:Label ID="lblContraAccountID" runat="server" Text="<%$Resources:BRLabel,lblContraAccountID%>"
                                                                    CssClass="CondMandatory"></asp:Label></td>
                                                            <td colspan="3">
                                                                <BRtxtCnt:BRIDDescription ID="txtContraAccountID" runat="server" Width="100%" MaxLength="20"
                                                                    validationType="Default">
                                                                </BRtxtCnt:BRIDDescription>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            
                                                            <td class="tdAlign">
                                                                <asp:Label ID="lblRef" runat="server" Text="<%$Resources:BRLabel,lblRefNo%>" CssClass="Label"></asp:Label></td>
                                                            <td>
                                                                <asp:TextBox ID="txtRef" runat="server" CssClass="TextBox" Width="95.5%" MaxLength="15"
                                                                    Enabled="false" >
                                                                </asp:TextBox>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td class="tdAlign">
                                                                <asp:Label ID="lblSettlementAmount" runat="server" Text="<%$Resources:BRLabel,lblFixedAmount%>"
                                                                    CssClass="Mandatory"></asp:Label></td>
                                                            <td>
                                                                <igtxt:WebNumericEdit ID="txtNetAmount" runat="server" CssClass="TextBox" Style="width: 95.5%"
                                                                    Enabled="false" MaxLength="15" MinDecimalPlaces="two" HorizontalAlign="Right">
                                                                    <ClientSideEvents Blur="fnCalculateTrxLocalAmount" KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimalsAmount"  />
                                                                </igtxt:WebNumericEdit>
                                                            </td>
                                                            <td class="tdAlign">
                                                                <asp:Label ID="lblExchangeRate" runat="server" Text="<%$Resources:BRLabel,lblExchangeRate%>"
                                                                    CssClass="CondMandatory"></asp:Label></td>
                                                            <td colspan="5">
                                                                <igtxt:WebNumericEdit ID="txtExchangeRate" runat="server" CssClass="TextBox" Style="width: 90%"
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
                                                                <asp:Label ID="lblForexGainLoss" runat="server" Text="<%$Resources:BRLabel,lblForexGainLoss%>"
                                                                    CssClass="Label"></asp:Label></td>
                                                            <td colspan="5">
                                                                <igtxt:WebNumericEdit ID="txtForexGainLoss" runat="server" CssClass="TextBox" Style="width: 90%"
                                                                    ReadOnly="true" Enabled="false" BackColor="white" MinDecimalPlaces="two" HorizontalAlign="Right"
                                                                    TabIndex="-1">
                                                                </igtxt:WebNumericEdit>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td class="tdAlign">
                                                                <asp:Label ID="lblNarration" runat="server" Text="<%$Resources:BRLabel,lblNarration%>"
                                                                    CssClass="Label"></asp:Label></td>
                                                            <td colspan="5">
                                                                <asp:TextBox ID="txtNarration" runat="server" CssClass="TextBox" Width="95.2%" MaxLength="100"
                                                                    Enabled="false">
                                                                </asp:TextBox>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                                                                             
                                                            <td width="22%">
                                                            </td>
                                                            <td colspan="5" width="100%" align="left" valign="middle">
                                                                <table width="80%" border ="0" cellpadding="1" cellspacing="0">
                                                                    <tr>
                                                                        <td width="12%" >
                                                                            <button id="btnNew" runat="server" class="Button"   enableviewstate="false" disabled="disabled">                                                                            
                                                                            </button>
                                                                        </td>
                                                                        <td width="12%" >
                                                                            <button id="btnAlter" type="button" runat="server" class="Button" enableviewstate="false" disabled="disabled">
                                                                            </button>
                                                                        </td>
                                                                        <td width="12%" >
                                                                            <button id="btnRemove" type="button" runat="server" class="Button" enableviewstate="false"
                                                                                disabled="disabled">
                                                                            </button>
                                                                        </td>
                                                                        <td width="12%" >
                                                                            <button id="btnUpdate" type="button" runat="server" class="Button" enableviewstate="false"
                                                                                disabled="disabled">
                                                                            </button>
                                                                        </td>                                                                        
                                                                        <td width="12%" >
                                                                            <button id="btnClear" type="button" runat="server" class="Button" enableviewstate="false" disabled="disabled">
                                                                            </button>
                                                                        </td>
                                                                    </tr>
                                                                </table>
                                                            </td>
                                                            
                                                        </tr>
                                                   
                                                        <tr >
                                                            <td colspan="6" align="left" style="height:22% ! important;min-height:22%">
                                                                <table border="0" cellspacing="0" cellpadding ="0" style="height:100%; width:100%;">
                                                                    <tr>
                                                                        <td>


                                                             <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False" 
                                                                Height = "100px" Width ="100%" AllowPaging="True" AutoGenerateColumns="False" 
                                                                CellSpacing="0" GridLines="None">
                                                                    <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true">
                                                                    <ItemStyle Wrap="false"></ItemStyle>
                                                                    <NoRecordsTemplate>
                                                                        <div style="margin-left: 5px;">
                                                                            No records to display.
                                                                        </div>
                                                                    </NoRecordsTemplate>
                                                                    <Columns >
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="7%" DataField="ContraBranchID" HeaderText="ContraBranchID" Resizable="true"/>
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="7%" DataField="TrxType" HeaderText="TrxType" Resizable="true"/>
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="AccountType" HeaderText="AccountType" Resizable="true"/>
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="ContraAccountID" HeaderText="ContraAccountID" Resizable="true"/>
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="17%" DataField="Name" HeaderText="Name" Resizable="true"/>
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="Amount" HeaderText="Amount" Resizable="true"/>
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="LocalAmount" HeaderText="LocalAmount" Resizable="true"/>
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="ExchangeRate" HeaderText="ExchangeRate" Resizable="true"/>
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="7%" DataField="ReferenceNo" HeaderText="ReferenceNo" Resizable="true"/>
                                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="TrxDescription" HeaderText="TrxDescription" Resizable="true"/>
                                                                    </Columns>
                                                                </MasterTableView>

                                                                <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True" >
                                                                    <Selecting AllowRowSelect="True" />
                                                                      <ClientEvents OnRowCreated="TopRowSelected1"/>
                                                                      <ClientEvents OnRowSelected="RowSelected1"/>
                                                                     <Scrolling AllowScroll="True" UseStaticHeaders="False" SaveScrollPosition="True"/>
                                                                </ClientSettings>
                                                            </telerik:RadGrid>


                                                                        </td>
                                                                    </tr>
                                                                </table>
                                                            </td>
                                                        </tr>
                                                 
                                                        <tr>
                                                            <td colspan="6" bgcolor="gray">
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td width="22%"  class="tdAlign">
                                                                <asp:Label ID="lblUnpostedAmount" runat="server" Text="Unposted Amount"></asp:Label>
                                                            </td>
                                                            <td colspan="5" width="100%" align="left" valign="middle" >
                                                                <table width="80%" border="0" cellpadding="1" cellspacing="1" >
                                                                    <tr>
                                                                        <td  width="24%" >
                                                                            <igtxt:WebNumericEdit ID="txtUnpostedAmount" runat="server" CssClass="TextBox" style="width:95%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign="Right">
                                                                            </igtxt:WebNumericEdit>
                                                                        </td>                                                                                                                                            
                                                                        <td width="12%"></td>
                                                                        <td width="12%"></td>
                                                                        <td width="12%">
                                                                            <button id="btnProceed" type="button" runat="server" class="Button" enableviewstate="false"
                                                                                disabled="disabled">
                                                                            </button>
                                                                        </td >
                                                                      
                                                                    </tr>
                                                                </table>
                                                            </td>
                                                        </tr>
                                                        </table>
                                                        </td>
                                                        </tr>
                                                    </table>
                                                </ContentTemplate>
                                            </igtab:Tab>
                                            <igtab:Tab Text="<%$Resources:BRLabel,lblPayoffTrxDetails%>" ImageAlign="Middle">
                                                <ContentTemplate>
                                                    <table id="Table1" style="width: 100%; height: 100%;" border="0" cellpadding="1"
                                                        cellspacing="0" align="left" class="DataTable">
                                                        <tr>
                                                            <td class="DataTableTitle">
                                                                <asp:Label ID="lblTD" runat="server" Text="<%$Resources:BRLabel,lblTD%>"></asp:Label></td>
                                                        </tr>
                                                        <tr>
                                                            <td width="100%" valign="top" align="left" style="padding: 5px 10px 5px 10px;">



                                                      <telerik:RadGrid runat="server" ID="RadGrid2" EnableViewState="False" 
                                                        Height = "332px" Width ="100%" AllowPaging="True" AutoGenerateColumns="False" 
                                                        CellSpacing="0" GridLines="None">
                                                            <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true">
                                                            <ItemStyle Wrap="false"></ItemStyle>
                                                            <NoRecordsTemplate>
                                                                <div style="margin-left: 5px;">
                                                                    No records to display.
                                                                </div>
                                                            </NoRecordsTemplate>
                                                            <Columns >
                                                                <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="AccountTypeID" HeaderText="<%$ Resources:BRLabel,lblAccountType %>" Resizable="true"/>
                                                                <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="OurBranchID" HeaderText="<%$ Resources:BRLabel,lblOurBranchID %>" Resizable="true"/>
                                                                <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="AccountID" HeaderText="<%$ Resources:BRLabel,lblAccountID %>" Resizable="true"/>
                                                                <telerik:GridBoundColumn HeaderStyle-Width="25%" DataField="Name" HeaderText="<%$ Resources:BRLabel,lblName %>" Resizable="true"/>
                                                                <telerik:GridBoundColumn HeaderStyle-Width="30%" DataField="TrxDescription" HeaderText="<%$ Resources:BRLabel,lblTrxDescription %>" Resizable="true"/>
                                                                <telerik:GridBoundColumn HeaderStyle-Width="5%" DataField="TrxTypeID" HeaderText="<%$ Resources:BRLabel,lblTrxType %>" Resizable="true"/>
                                                                <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="Amount" HeaderText="<%$ Resources:BRLabel,lblAmount %>" Resizable="true"/>
                                                            </Columns>
                                                        </MasterTableView>

                                                        <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True" >
                                                            <Selecting AllowRowSelect="True" />
                                                             <ClientEvents OnRowCreated="TopRowSelected"/>
                                                             <ClientEvents OnRowSelected="RowSelected"/>
                                                             <ClientEvents OnDataBound="DataBound"/>
                                                             <Scrolling AllowScroll="True" UseStaticHeaders="False" SaveScrollPosition="True"/>
                                                        </ClientSettings>
                                                    </telerik:RadGrid>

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
                            <%--<tr><td height="1%"></td></tr>--%>
                            <tr>
                                 <td id="Td3" width="100%" style="height:17%! important" align="left" valign="top">
                                    <table id="Table3" style="width:100%; height:100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr><td class="DataTableTitle" colspan="7"><asp:Label ID="lblBHS" runat="server" Text="<%$Resources:BRLabel,lblBHS%>"></asp:Label></td></tr>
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
                                            <td class="tdAlign" ><asp:Label ID="lblLoanAmount" runat="server" Text="<%$Resources:BRLabel,lblLoanAmount%>" CssClass="Label"></asp:Label></td>
                                            <td ><igtxt:WebNumericEdit ID="txtLoanAmount" runat="server" CssClass="TextBox" style="width:95%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign=Right></igtxt:WebNumericEdit></td>
                                            <td class="tdAlign" ><asp:Label ID="lblLoanBalance" runat="server" Text="<%$Resources:BRLabel,lblLoanBalance%>" CssClass="Label"></asp:Label></td>
                                            <td ><igtxt:WebNumericEdit ID="txtLoanBalance" runat="server" CssClass="TextBox" style="width:95%" Enabled="false" MinDecimalPlaces="two" HorizontalAlign=Right></igtxt:WebNumericEdit></td>
                                            <td class="tdAlign" ><asp:Label ID="lblPreclosureStatus" runat="server" Text="<%$Resources:BRLabel,lblPreclosureStatus%>" CssClass="Label"></asp:Label></td>
                                            <td ><asp:TextBox ID="txtPreclosureStatus" runat="server" CssClass="StatusTextBox" ReadOnly="True" Width="96%" EnableViewState="False" Enabled="false" BackColor="white" TabIndex="-1"></asp:TextBox></td> 
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblBHSNetAmount" runat="server" Text="<%$Resources:BRLabel,lblNetAmount%>" CssClass="Label"></asp:Label></td>
                                            <td ><igtxt:WebNumericEdit ID="txtBHSNetAmount" runat="server" CssClass="TextBox" style="width:95%" Enabled=false MinDecimalPlaces="two" HorizontalAlign=Right></igtxt:WebNumericEdit></td>
                                            <td class="tdAlign" ><asp:Label ID="lblProductID" runat="server" Text="<%$Resources:BRLabel,lblProductID%>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtProductID" runat="server" class="TextBox" style="width:95%" disabled="disabled" /></td>
                                            <td class="tdAlign" ><asp:Label ID="lblCurrencyID" runat="server" Text="<%$Resources:BRLabel,lblCurrencyID%>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtCurrencyID" runat="server" class="TextBox" style="width:95%" disabled="disabled"/></td>
                                        </tr>
                                        <tr><td></td></tr>
                                        <tr><td colspan="7" bgcolor="gray"></td></tr>
                                        <tr><td></td></tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblCreatedBy" runat="server" Text="<%$Resources:BRLabel,lblCreatedBy %>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtCreatedBy" runat="server" class="TextBox" style="width:95%" disabled="disabled" /></td>
                                            <td class="tdAlign" ><asp:Label ID="lblModifiedBy" runat="server" Text="<%$Resources:BRLabel,lblModifiedBy %>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtModifiedBy" runat="server" class="TextBox" style="width:95%" disabled="disabled" /></td>
                                            <td class="tdAlign"><asp:Label ID="lblSupervisedBy" runat="server" Text="<%$Resources:BRLabel,lblSupervisedBy %>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtSupervisedBy" runat="server" class="TextBox" style="width:95%" disabled="disabled" /></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblCreatedOn" runat="server" Text="<%$Resources:BRLabel,lblCreatedOn %>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtCreatedOn" runat="server" class="TextBox" style="width:95%" disabled="disabled" /></td>
                                            <td class="tdAlign" ><asp:Label ID="lblModifiedOn" runat="server" Text="<%$Resources:BRLabel,lblModifiedOn %>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtModifiedOn" runat="server" class="TextBox" style="width:95%" disabled="disabled" /></td>
                                            <td class="tdAlign"><asp:Label ID="lblSupervisedOn" runat="server" Text="<%$Resources:BRLabel,lblSupervisedOn %>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtSupervisedOn" runat="server" class="TextBox" style="width:95%" disabled="disabled" /></td>
                                        </tr>
                                        <tr><td></td></tr>
                                    </table>
                                </td>
                            </tr>
                        <%--    <tr><td height="1%"></td></tr>--%>
                        </table>
                    </td>
                    <!-- Right Side Button -->
                    <td width="13%" rowspan="2" valign="bottom" bgcolor="#CCCCCC" align="center" class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%; height: 100%;" border="0" cellpadding="3"
                            cellspacing="0" align="center">
                            <tr>
                                <td width="100%" class="ButtonText">
                                    <button id="btnDenomination" type="button" runat="server" enableviewstate="false" class="Button"
                                        disabled="disabled">
                                    </button>
                                </td>
                                
                            </tr>
                            <tr>
                                            <td style="width: 100%;">
                                                <button id="btnPrint" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled" tabindex="98"></button>
                                            </td>
                                        </tr>
                            <tr><td height="370px;"></td></tr>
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
                    <td width="87%" class="BottomDisplayMsg" >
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