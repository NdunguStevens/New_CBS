<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanRescheduleInitiation.aspx.cs" Inherits="frmLoanRescheduleInitiation" %>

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

    <script language="javascript" src="../js/br/Loans/frmLoanRescheduleInitiation.js" ></script>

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
     <div style="visibility:hidden;position:absolute;z-index:-1;left:50px;top:50px">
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
                                                <asp:Label ID="lblRescheduleBy" runat="server" Text="<%$Resources:BRLabel,lblRescheduleBy%>" CssClass="Label"></asp:Label></td>
                                            <td align="right">
                                                <asp:CheckBox ID="chkChangeTerm" runat="server" CssClass="Label" /></td>
                                            <td align="left">
                                                <asp:Label ID="lblChangeTerm" runat="server" Text="<%$Resources:BRLabel,lblChangeTerm%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="2" align="right">
                                                <asp:CheckBox ID="ChkChangeRate" runat="server" CssClass="Label" /></td>
                                            <td colspan="2" align="left">
                                                <asp:Label ID="lblChangeRate" runat="server" Text="<%$Resources:BRLabel,lblChangeRate%>" CssClass="Label"></asp:Label></td>
                                            <td class="tdAlign" colspan="3">
                                                <asp:Label ID="lblProposedInterestRate" runat="server" Text="<%$Resources:BRLabel,lblProposedInterestRate%>"
                                                    CssClass="CondMandatory"></asp:Label></td>                                           
                                             <td>
                                                <igtxt:WebNumericEdit ID="txtProposedInterestRate" Enabled="false" CssClass="TextBox" runat="server" Width=80%  MaxLength="6" EnableViewState="false"  HorizontalAlign="Right"  MinDecimalPlaces="TWO">
                                                    <ClientSideEvents KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimalsAmount"/> 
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
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblFromInstallmentNo" runat="server" Text="<%$Resources:BRLabel,lblFromInstallmentNo%>" CssClass="CondMandatory"></asp:Label></td>
                                            <td colspan="2">
                                                <%--<igtxt:WebNumericEdit ID="txtFromInstallmentNo" MaxLength="2" Enabled="false" runat="server" HorizontalAlign="Right"  CssClass="TextBox"  Width="90%">
                                                    <ClientSideEvents KeyDown="fnAcceptOnlyNumbers"/>
                                                </igtxt:WebNumericEdit>--%>
                                                <%--<igtxt:WebTextEdit ID="txtFromInstallmentNo" MaxLength="3" Enabled="false" runat="server" HorizontalAlign="Right" CssClass="TextBox" Width="90%">
                                                <ClientSideEvents KeyDown="fnAcceptOnlyNumbers" KeyPress="fnRestrictDecimalsAmount" />
                                                </igtxt:WebTextEdit>--%>
                                                <asp:TextBox ID="txtFromInstallmentNo" Enabled="false"  style="text-align:right" CssClass="TextBox" runat="server" Width="90%" MaxLength="3" EnableViewState="false" ></asp:TextBox>
                                                
                                            </td>
                                            <td class="tdAlign" colspan="4">
                                                <asp:Label ID="lblPostponeOverdueInstallments" runat="server" Text="<%$Resources:BRLabel,lblPostponeOverdueInstallments%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:CheckBox ID="chkPostponeOverdueInstallments" runat="server" CssClass="Label" /></td>
                                            <td class="tdAlign"  >
                                                <asp:Label ID="lblRescheduleStartDate" runat="server" Text="<%$Resources:BRLabel,lblRescheduleStartDate%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="2">
                                                <igsch:WebDateChooser ID="txtRescheduleStartDate" runat="server" BackColor="white" Enabled="false" CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js"
                                                    JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js" Width="80%"
                                                    NullDateLabel="-Select-" CssClass="ComboBox" MinDate="1/1/1900"
                                                    MaxDate="12/31/2050" style="line-height: 5px;">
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
                                            <td>
                                            </td>
                                            
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblWithBreakPeriod" runat="server" Text="<%$Resources:BRLabel,lblWithBreakPeriod%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:CheckBox ID="chkWithBreakPeriod" runat="server" CssClass="Label" /></td>
                                            <td>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblTerm" runat="server" Text="<%$Resources:BRLabel,lblTerm %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                 <%--<igtxt:WebNumericEdit ID="txtTerm" Enabled="false" CssClass="TextBox" runat="server" Width="90%"  MaxLength="3" EnableViewState="false" HorizontalAlign="Right">
                                                    <ClientSideEvents KeyDown="fnAcceptOnlyNumbers" Blur="OnBreakPeriodTermBlur" /> 
                                                </igtxt:WebNumericEdit> --%>
                                                <%--<igtxt:WebTextEdit ID="txtTerm" Enabled="false" CssClass="TextBox" runat="server" Width="90%" MaxLength="3" EnableViewState="false" HorizontalAlign="Right">
                                                 <ClientSideEvents KeyDown="fnAcceptOnlyNumbers" KeyPress="fnRestrictDecimalsAmount" />
                                                </igtxt:WebTextEdit>--%>
                                                <asp:TextBox ID="txtTerm" Enabled="false" CssClass="TextBox" style="text-align:right" runat="server" Width="90%" MaxLength="3" EnableViewState="false" ></asp:TextBox>
                                             </td>
                                                
                                            <td class="tdAlign" colspan="4" ><asp:Label ID="lblCollectInterestduringBreakPeriod" runat="server" Text="<%$Resources:BRLabel,lblCollectInterestduringBreakPeriod %>" CssClass="Label"></asp:Label></td>
                                             <td><asp:CheckBox ID="chkCollectInterestduringBreakPeriod" runat="server" CssClass="Label" /></td>
                                            
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblRescheduleTermType" runat="server" Text="<%$Resources:BRLabel,lblRescheduleTermType%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="2">
                                                <asp:DropDownList ID="cboRescheduleTermType" Enabled="false" runat="server" CssClass="ComboBox" Width="90%">
                                                </asp:DropDownList>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblTerm1" runat="server" Text="<%$Resources:BRLabel,lblTerm%>" CssClass="CondMandatory"></asp:Label></td>
                                            <td>
                                                <%--<igtxt:WebNumericEdit ID="txtTerm1" Enabled="false" CssClass="TextBox" runat="server" Width="90%"  MaxLength="3" EnableViewState="false" HorizontalAlign="Right">
                                                    <ClientSideEvents KeyDown="fnAcceptOnlyNumbers" Blur="OnRescheduleTermBlur" /> 
                                                </igtxt:WebNumericEdit> --%>
                                                <asp:TextBox ID="txtTerm1" Enabled="false" CssClass="TextBox" style="text-align:right" runat="server" Width="90%" MaxLength="3" EnableViewState="false" ></asp:TextBox>
                                            <td>
                                            </td>
                                            <td class="tdAlign" colspan="2">
                                                <asp:Label ID="lblProposedTerm" runat="server" Text="<%$Resources:BRLabel,lblProposedTerm%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <input id="txtProposedTerm" runat="server" class="TextBoxAlgnRgt" style="width: 90%"
                                                    disabled="disabled" /></td>
                                            
                                        </tr>
                                        <tr>
                                       
                                            <td class="tdAlign">
                                                <asp:Label ID="lblRepaymentFrequency" runat="server" Text="<%$ Resources:BRLabel,lblRepaymentFrequency %>"
                                                    CssClass="Label"></asp:Label>
                                            </td>
                                            <td colspan="2">
                                                <asp:DropDownList ID="cboRepaymentFrequency" runat="server" CssClass="TextBox" Width="95%"
                                                    Enabled="false">
                                                </asp:DropDownList>
                                            </td>

                                            <td class="tdAlign" colspan="2" ><asp:Label ID="lblPayInterest" runat="server" Text="Pay Interest" CssClass="Label"></asp:Label></td>
                                             <td><asp:CheckBox ID="chkPayInterest" runat="server" CssClass="Label" /></td>

                                            <td class="tdAlign" colspan="2" ><asp:Label ID="lblPayPenalty" runat="server" Text="Pay Penalty" CssClass="Label"></asp:Label></td>
                                             <td><asp:CheckBox ID="chkPayPenalty" runat="server" CssClass="Label" /></td>

                                            <td align="left" colspan="2">
                                                <button id="btnProceed" type="button" runat="server" enableviewstate="false" class="Button"
                                                    disabled="disabled">
                                                </button>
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
                                <td id="Td4" width="100%" align="left" valign="top">
                                    <table id="Table4" style="width: 100%; height: 100%;" border="0" cellpadding="1"
                                        cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td width="25%">
                                            </td>
                                            <td width="12%">
                                            </td>
                                            <td width="12%">
                                            </td>
                                            <td width="15%">
                                            </td>
                                            <td width="19%">
                                            </td>
                                            <td width="17%">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblComponent" runat="server" Text="<%$Resources:BRLabel,lblComponent%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="4">
                                                <input id="txtComponent" runat="server" class="TextBox" style="width: 70%"
                                                    disabled="disabled" />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblActualAmount" runat="server" Text="<%$Resources:BRLabel,lblActualAmount%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="2">
                                                <igtxt:WebCurrencyEdit ID="txtActualAmount" runat="server" CssClass="TextBox" style="width:75%" Enabled=false HorizontalAlign="Right" MinDecimalPlaces ="Two"></igtxt:WebCurrencyEdit>
                                            </td>
                                            <td></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblProposedAmount" runat="server" Text="<%$Resources:BRLabel,lblProposedAmount%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                 <igtxt:WebCurrencyEdit ID="txtProposedAmount" runat="server" EnableViewState="False"  CssClass="TextBox" Enabled=false
                                                    MaxLength="15" Width="78%" MinDecimalPlaces ="two" JavaScriptFileName="../ig_common/20052/scripts/ig_edit.js" >
                                                    <ClientSideEvents KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimals"/>
                                                </igtxt:WebCurrencyEdit> 
                                                
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                            <td class="ButtonText" align="center">
                                                <button id="btnAlter" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                            <td class="ButtonText">
                                                <button id="btnUpdate" type="button" runat="server" enableviewstate="false" class="Button"
                                                    disabled="disabled">
                                                </button>
                                            </td>
                                            <td align="left">
                                                <button id="btnClear" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                            <td>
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
                                <td id="Td2" width="100%" align="left" valign="top">
                                    <table id="Table1" style="width: 100%; height: 100%;" border="0" cellpadding="1"
                                        cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td width="100%" valign="top" align="left" style="padding: 5px 10px 5px 10px;">
                                            <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False" 
                                                Height = "100px" Width ="100%" AllowPaging="True" AutoGenerateColumns="False" 
                                                CellSpacing="0" GridLines="None" CanUserResizeColumns="True" >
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
                                                <telerik:GridBoundColumn HeaderStyle-Width="20%" DataField="Component" HeaderText="<%$ Resources:BRLabel,lblComponent %>" Resizable="true"/>
                                                <telerik:GridBoundColumn HeaderStyle-Width="40%" DataField="ActualAmount" HeaderText="<%$ Resources:BRLabel,lblActualAmount %>" Resizable="true"/>
                                                <telerik:GridBoundColumn HeaderStyle-Width="40%" DataField="ProposedAmount" HeaderText="<%$ Resources:BRLabel,lblProposedAmount %>" Resizable="true"/>                                                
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
                                </td>
                            </tr>
                            <tr>
                                <td>
                                </td>
                            </tr>
                            <tr>
                                <td id="Td5" width="100%" align="left" valign="top">
                                    <table id="Table5" style="width: 100%; height: 100%;" border="0" cellpadding="1"
                                        cellspacing="0" align="left">
                                        <tr>
                                            <td class="tdAlign" width="60%">
                                                <asp:Label ID="lblOutstandingAmount" runat="server" Text="<%$Resources:BRLabel,lblOutstandingAmount%>" CssClass="Label"></asp:Label></td>
                                            <td width="20%">
                                                <igtxt:WebCurrencyEdit ID="txtOutstandingAmount" runat="server" EnableViewState="False"  CssClass="TextBox" Enabled=false
                                                    MaxLength="15" Width="90%" MinDecimalPlaces ="two" JavaScriptFileName="../ig_common/20052/scripts/ig_edit.js" >
                                                    <ClientSideEvents KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimals"/>
                                                </igtxt:WebCurrencyEdit> 
                                            </td>
                                            <td width="20%">
                                                    <igtxt:WebCurrencyEdit ID="txtOutstandingAmount1" runat="server" EnableViewState="False"  CssClass="TextBox" Enabled=false
                                                        MaxLength="15" Width="85%" MinDecimalPlaces ="two" JavaScriptFileName="../ig_common/20052/scripts/ig_edit.js" >
                                                        <ClientSideEvents KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimals"/>
                                                    </igtxt:WebCurrencyEdit> 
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
                                                <asp:TextBox ID="txtStatus" runat="server" CssClass="StatusTextBox" ReadOnly="True" Width="90%" EnableViewState="False" TabIndex="-1"></asp:TextBox>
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
                        </table>
                    </td>
                    <!-- Right Side Button -->
                    <td width="15%" rowspan="2" valign="top" bgcolor="#CCCCCC" align="center"
                        class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%; height: 100%;" border="0" cellpadding="3"
                            cellspacing="0" align="center">
                            <tr>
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
                            </tr>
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
                                        <tr>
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
