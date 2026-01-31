<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanWaiver.aspx.cs" Inherits="frmLoanWaiver" EnableViewState="False" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb"
    Namespace="Infragistics.WebUI.WebSchedule" TagPrefix="igsch" %> 
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml" style="height:100%;">
<head id="Head1" runat="server">
    <title></title>
     <link href="../css/BRClientStyle.css" type="text/css" rel="stylesheet" />
     <script language="javascript"   src="../js/br/Loans/frmLoanWaiver.js"></script> 
</head>

<body style="height:100%; width:100%; margin-left:0; margin-top:0; margin-right:0; vertical-align:top;" scroll="no" onload ="fnPageLoad();" onunload="fnpageUnload();">
    <form id="form1" runat="server">
      <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="true">
        </telerik:RadWindowManager>
     <div>
        <asp:HiddenField ID="hdnAddMode" runat="server" /> 
        <asp:HiddenField ID="hdnIsHeadOffice" runat="server" />
           <asp:HiddenField ID="hdnIsSupervised" runat="server" />
    </div>
    <div style="visibility:hidden;position:absolute;z-index:-1;left:50px;top:50px">
    <igsch:WebDateChooser ID="WebGridDate" runat="server">
    </igsch:WebDateChooser> 
    </div>
        <div id="MainDiv">
            <table id="tableID" border="0" cellpadding="1" cellspacing="0" style="width: 100%; height: 100%; vertical-align: top;" class="DataTable" align="left">
                <tr>
                    <!-- Inner Form -->
                    <td width="87%" valign="top">
                        <table id="NewForm" width="100%" height="100%" border="0" cellpadding="1" cellspacing="0" style="vertical-align: top; padding-left: 10px; padding-right: 10px;">
                            <tr>
                                <!-- Some space for before starting content -->
                                <td>
                                </td>
                            </tr>
                            <tr>
                                <td id="Td1" width="100%" height="18%" align="left" valign="top">
                                    <table id="Table2" style="width: 100%; height: 100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                            <td width="25%"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblBranchID" runat="server" Text="<%$Resources:BRLabel,lblBranchID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtBranchID" runat="server" Width="100%" MaxLength="6" validationType="Default" ControlType="branchid">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>                                                                                     
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblClientID" runat="server" Text="<%$Resources:BRLabel,lblClientID%>" CssClass="Label"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtClientID" runat="server" Width="100%" MaxLength="20" validationType="AlphaNumeric" ControlType="clientaccountid" >
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblAccountID" runat="server" Text="<%$Resources:BRLabel,lblAccountID%>" CssClass="Mandatory"></asp:Label></td>
                                            <td colspan="3">
                                                <BRtxtCnt:BRIDDescription ID="txtAccountID" runat="server" Width="100%" MaxLength="20" validationType="AlphaNumeric" ControlType="accountid">
                                                </BRtxtCnt:BRIDDescription>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign"><asp:Label ID="lblLoanSeries" runat="server" Text="<%$Resources:BRLabel,lblLoanSeries%>" CssClass="Label"></asp:Label></td>
                                            <td>                                                
                                                <asp:TextBox ID="txtLoanSeries" runat="server" CssClass="TextBoxAlgnRgt" Width="67%" EnableViewState="False" Enabled="false">
                                                </asp:TextBox>
                                            </td>   
                                        </tr>
                                        <tr><td></td></tr>
                                    </table>
                                </td>
                            </tr>
                            <tr><td></td></tr>
                            <tr>
                                <td id="Td2" width="100%" height="20%" align="left" valign="top">
                                    <table id="Table1" style="width:100%; height:100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr><td class="DataTableTitle" colspan="4"><asp:Label ID="Label1" runat="server" Text="<%$Resources:BRLabel,lblLoanWaiverComponentDetails%>"></asp:Label></td></tr>
                                        <tr> 
                                            <td width="100%" valign="top" align="left" style="padding:5px 10px 5px 10px;">
                                                <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False" 
                                                Height = "125px" Width ="100%" AllowPaging="True" AutoGenerateColumns="False" 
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
                                                <telerik:GridBoundColumn HeaderStyle-Width="0%" DataField="ComponentID" HeaderText="<%$ Resources:BRLabel,lblComponent %>" Resizable="true"/>
                                                <telerik:GridBoundColumn HeaderStyle-Width="15%" DataField="Component" HeaderText="<%$ Resources:BRLabel,lblComponent %>" Resizable="true"/>
                                                <telerik:GridBoundColumn HeaderStyle-Width="25%" DataField="ActualAmount" HeaderText="<%$ Resources:BRLabel,lblActualAmount %>" Resizable="true"/>
                                                <telerik:GridBoundColumn HeaderStyle-Width="20%" DataField="SettlementAmount" HeaderText="<%$ Resources:BRLabel,lblSettlementAmount %>" Resizable="true"/>
                                                <telerik:GridBoundColumn HeaderStyle-Width="30%" DataField="WaiverAmount" HeaderText="<%$ Resources:BRLabel,lblWaiverAmount %>" Resizable="true"/>
                                                <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="IsEditable" HeaderText="<%$ Resources:BRLabel,lblIsEditable %>" Resizable="true"/>
                                            </Columns>
                                        </MasterTableView>
                                        <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True" >
                                             <ClientEvents OnRowCreated="TopRowSelected"/>
                                             <ClientEvents OnRowSelected="RowSelected"/>
                                            <ClientEvents OnDataBound="DataBound" />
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
                            <tr><td></td></tr>
                            <tr>
                                 <td id="Td5" width="100%" height="5%" align="left" valign="top">
                                    <table id="Table5" style="width:100%; height:100%;" border="0" cellpadding="1" cellspacing="0" align="left">
                                        <tr>
                                            <td class="tdAlign" width="25%"><asp:Label ID="lblRemark" runat="server" Text="<%$Resources:BRLabel,lblRemarks%>" CssClass="Label"></asp:Label></td>
                                            <td width="55%"><asp:TextBox ID="txtRemarks" runat="server" CssClass="TextBox" style="width:90%" MaxLength="255" TextMode="MultiLine" Enabled="false"></asp:TextBox></td>
                                            <td class="ButtonText"> 
                                                <button id="btnGenerate" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled"></button>
                                            </td>
                                        </tr> 
                                    </table>
                                </td>
                            </tr>
                            <tr><td></td></tr>
                            <tr>
                                <td id="Td6" width="100%" height="21%" align="left" valign="top">
                                    <table id="Table6" style="width:100%; height:100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr><td class="DataTableTitle" colspan="4"><asp:Label ID="lblTD" runat="server" Text="<%$Resources:BRLabel,lblTD%>"></asp:Label></td></tr>
                                        <tr>
                                            <td width="100%" valign="top" align="left" style="padding:5px;">
                                                <div> <!--  style="overflow: scroll;" -->
                                                    <telerik:RadGrid runat="server" ID="RadGrid2" EnableViewState="False" 
                                                        Height = "130px" Width ="100%" AllowPaging="True" AutoGenerateColumns="False" 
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
                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="AccountType" HeaderText="<%$ Resources:BRLabel,lblAccountType %>" Resizable="true"/>
                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="OurBranchID" HeaderText="<%$ Resources:BRLabel,lblOurBranchID %>" Resizable="true"/>
                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="AccountID" HeaderText="<%$ Resources:BRLabel,lblAccountID %>" Resizable="true"/>
                                                        <telerik:GridBoundColumn HeaderStyle-Width="20%" DataField="Name" HeaderText="<%$ Resources:BRLabel,lblName %>" Resizable="true"/>
                                                        <telerik:GridBoundColumn HeaderStyle-Width="20%" DataField="TrxDescription" HeaderText="<%$ Resources:BRLabel,lblTrxDescription %>" Resizable="true"/>
                                                        <telerik:GridBoundColumn HeaderStyle-Width="5%" DataField="TrxType" HeaderText="<%$ Resources:BRLabel,lblTrxType %>" Resizable="true"/>
                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="Amount" HeaderText="<%$ Resources:BRLabel,lblAmount %>" Resizable="true"/>
                                                        <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="LocalAmount" HeaderText="<%$ Resources:BRLabel,lblLocalAmount %>" Resizable="true"/>
                                                       <%-- <telerik:GridBoundColumn HeaderStyle-Width="10%" DataField="WaiverAmount" HeaderText="<%$ Resources:BRLabel,lblWaiverAmount %>" Resizable="true"/>--%>
                                                    </Columns>
                                                </MasterTableView>
                                                <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True" >
                                                     <ClientEvents OnRowCreated="TopRowSelected1"/>
                                                     <ClientEvents OnRowSelected="RowSelected1"/>
                                                     <Selecting AllowRowSelect="True" />                                            
                                                     <Scrolling AllowScroll="True" ScrollHeight="150px" UseStaticHeaders="True" />
                                                     <Resizing AllowColumnResize="True" EnableRealTimeResize="False" ResizeGridOnColumnResize="true" />
                                                </ClientSettings>
                                                <FilterMenu EnableImageSprites="False"></FilterMenu>

                                        </telerik:RadGrid>
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>                            
                            <tr><td></td></tr>
                            <tr>
                                 <td id="Td3" width="100%" height="22%" align="left" valign="top">
                                    <table id="Table3" style="width:100%; height:100%;" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                        <tr><td class="DataTableTitle" colspan="4"><asp:Label ID="lblBHS" runat="server" Text="<%$Resources:BRLabel,lblBHS%>"></asp:Label></td></tr>
                                        <tr>
                                            <td style="width:25%;"></td>
                                            <td style="width:25%;"></td>
                                            <td style="width:25%;"></td>
                                            <td style="width:25%;"></td>
                                        </tr>                                       
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblLoanAmount" runat="server" Text="<%$Resources:BRLabel,lblLoanAmount%>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtLoanAmount" runat="server" class="TextBoxAlgnRgt" style="width:80%" disabled="disabled" /></td>
                                            <td class="tdAlign" ><asp:Label ID="lblLoanBalance" runat="server" Text="<%$Resources:BRLabel,lblLoanBalance%>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtLoanBalance" runat="server" class="TextBoxAlgnRgt" style="width:80%" disabled="disabled" /></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblProductID" runat="server" Text="<%$Resources:BRLabel,lblProductID%>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtProductID" runat="server" class="TextBox" style="width:80%" disabled="disabled" /></td>
                                            <td class="tdAlign" ><asp:Label ID="lblCurrencyID" runat="server" Text="<%$Resources:BRLabel,lblCurrencyID%>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtCurrencyID" runat="server" class="TextBox" style="width:80%" disabled="disabled" /></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" ><asp:Label ID="lblMaturityDate" runat="server" Text="<%$Resources:BRLabel,lblMaturityDate%>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtMaturityDate" runat="server" class="TextBox" style="width:80%" disabled="disabled" /></td>
                                            <td class="tdAlign" ><asp:Label ID="lblArrearDays" runat="server" Text="<%$Resources:BRLabel,lblArrearDays%>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtArrearDays" runat="server" class="TextBox" style="width:80%" disabled="disabled" /></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign" colspan="3"><asp:Label ID="lblRiskClassification" runat="server" Text="<%$Resources:BRLabel,lblRiskClassification%>" CssClass="Label"></asp:Label></td>
                                            <td ><input ID="txtRiskClassification" runat="server" class="TextBox" style="width:80%" disabled="disabled" /></td>
                                        </tr>
                                        <tr><td></td></tr>
                                    </table>
                                </td>
                            </tr>
                            <tr><td></td></tr>
                        </table>
                    </td>
                    <!-- Right Side Button -->
                    <td width="13%" rowspan="2" valign="bottom" bgcolor="#CCCCCC" align="center" class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%; height: 100%;" border="0" cellpadding="3"
                            cellspacing="0" align="center">
                            <tr>
                                <td width="100%" valign="bottom" align="center">
                                    <table id="tRgtSideButtonsBottom" style="width: 100%; vertical-align: bottom;" border="0" cellpadding="3" cellspacing="0" align="center">
                                        <tr>
                                            <td class="ButtonText">
                                                <button id="btnView" type="button" runat="server" enableviewstate="false" class="Button"
                                                    disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="ButtonText">
                                                <button id="btnAdd" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="ButtonText">
                                                <button id="btnSave" type="button" runat="server" enableviewstate="false" class="Button" disabled="disabled">
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="ButtonText">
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
</body>
</html>