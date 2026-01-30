<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmNPALegal.aspx.cs" Inherits="frmNPALegal" EnableViewState="false" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.Label" TagPrefix="br" %>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml" >
    <head id="Head1" runat="server">
        <title></title>
        <link href="../css/BRClientStyle.css" type="text/css" rel="stylesheet" />
        <link href="../css/BRGrid.css" type="text/css" rel="stylesheet" />
        <script language="javascript" type="text/javascript" src="../js/br/Loans/frmNPALegal.js"></script>
    </head>

    <body style="width:100%; margin-left:0; margin-top:0; margin-right:0; vertical-align:top;" scroll="no" onload="fnPageLoad();" onunload="fnPageUnLoad();">
        <form id="frmAccountClassification1" runat="server">
            <div style="visibility:hidden;position:absolute;z-index:-1;left:50px;top:50px">
                <igsch:WebDateChooser ID="WebGridDate" runat="server">
                </igsch:WebDateChooser>
                <telerik:RadScriptManager ID="RadScriptManager2" runat="server"/>
                <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
       <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move" AutoSize="true" AutoSizeBehaviors="Height"
            ID="RadWindowManager1" runat="server" EnableShadow="false">
        </telerik:RadWindowManager>
            </div>
            <div>
                <asp:HiddenField ID="hdnBDRowID" runat="server"/>
                <asp:HiddenField ID="hdnOurBranchID" runat="server"/>
                <asp:HiddenField ID="hdnModuleTypeID" runat="server"/>
                <asp:HiddenField ID="hdnRelevantID" runat="server"/>
                <asp:HiddenField ID="hdnIsSupervised" runat="server"/>
                <asp:HiddenField ID="hdnUpdateCount" runat="server"/>
                <asp:HiddenField ID="hdnRemarks" runat="server"/>
                <asp:HiddenField ID="hdnEditOperator" runat="server"/>
                <asp:HiddenField ID="hdnEventID" runat="server"/>
                <asp:HiddenField ID="hdnSupervisionUpdateCount" runat="server"/>
                <asp:HiddenField ID="hdnEditMode" runat="server"/>
                <asp:HiddenField ID="hdnAccountStatusID" runat="server"/>
                <asp:HiddenField ID="hdnAccountID" runat="server"/>
                <asp:HiddenField ID="hdnLoanSeries" runat="server"/>

                <asp:HiddenField ID="hdnRowID" runat="server"/>
            </div>
            <div id="Maindiv">
                <table id="tBlocking" border="0"  cellpadding="1" cellspacing="0" style="width:100%; vertical-align:top; " align="left" class="DataTable">
                    <tr> 
                        <!-- Inner Form -->
                        <td width="85%"valign="top">
                            <table border="0" cellpadding="1" cellspacing="0" style="width:100%; padding-left:5px; padding-right:5px;">
                                <tr> <!-- Some space for before starting content -->
                                    <td height="6px"></td>
                                </tr>
                                <tr>
                                    <td width="100%">
                                        <div id="divGdv" runat="server" style="width:100%;display:block;">
                                            <table id="tBlockingInner" width="100%" border="0" cellpadding="1" cellspacing="0" >
                                                <tr>
                                                    <td width="100%" align="left" valign="top">
                                                        <table id="tSecurityDetails" width="100%" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                                            <tr><td class="DataTableTitle" colspan="4">
                                                                <br:Label ID="lblBlocking" runat="server" EnableViewState="false" Text="" CssClass="Label"></br:Label> </td>
                                                            </tr>
                                                            <tr>
                                                                <td width="40%" height="4px"></td>
                                                                <td width="15%"></td>
                                                                <td width="25%"></td>
                                                                <td width="20%"></td>
                                                            </tr>

                                                            <tr>
                                                        <td class="tdAlign"><asp:Label ID="lblReminderEndDate" runat="server" Text="Legal Review Date"></asp:Label></td>
                                                        <td > 
                                                            <igsch:WebDateChooser ID="txtReminderEndDate" runat="server" Width="97%" BackColor="white" CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js" 
                                                            JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js"
                                                            NullDateLabel="--Select--" CssClass="ComboBox" ToolTip="Indicates The Date When The Reminder  Stops  to flash" MaxDate="2079-06-06" MinDate="1900-01-01" >
                                                            <CalendarLayout cellpadding="1" NextMonthText="&gt; " PrevMonthText=" &lt;" >
                                                            <CalendarStyle CssClass="CalendarLayoutStyle" BorderWidth="0px" />
                                                            <DayHeaderStyle CssClass="CalendarDayHeaderStyle" Cursor="Text" />
                                                            <FooterStyle CssClass="CalendarFooterStyle" />
                                                            <OtherMonthDayStyle CssClass="CalendarOtherMonthDayStyle" />
                                                            <DayStyle CssClass="CalendarDayStyle" />
                                                            <TitleStyle CssClass="CalendarMainHeading" />
                                                            <SelectedDayStyle CssClass="CalendarSelectedDayStyle" />
                                                            </CalendarLayout>
                                                            </igsch:WebDateChooser>
                                                        </td>
                                                    </tr>     
                                                            <%--<tr>
                                                                <td class="tdAlign"><asp:Label ID="lblClassificationCodeID" runat="server" Text="Classification CodeID" CssClass="Mandatory"></asp:Label></td>
                                                                <td  colspan="2">
                                                                    <asp:DropDownList ID="cboClassificationCodeID" runat="server" Width="75%" CssClass="ComboBox" ToolTip="Please Select Classification CodeID"> 
                                                                        <asp:ListItem> </asp:ListItem>
                                                                    </asp:DropDownList>
                                                                </td>
                                                            </tr>--%>
                                                            <tr>
                                                                <td class="tdAlign">
                                                                </td>
                                                                <td colspan="2">
                                                                </td>
                                                            </tr>

                                                            <tr>
                                                                <td class="tdAlign">
                                                                    <asp:Label ID="lblReminder" runat="server" Text="Legal Remarks" CssClass="Mandatory"></asp:Label></td>
                                                                <td colspan="3">
                                                                    <asp:TextBox ID="txtReminder" MaxLength="255" runat="server" CssClass="TextBox" Width="95%" Height="40px" ToolTip="ReminderText" TextMode="MultiLine" Font-Names="Arial, Verdana, Helvetica, sans-serif" Font-Size="12px" EnableViewState="false">
                                                                    </asp:TextBox>
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td class="tdAlign">
                                                                    <asp:Label ID="Label1" runat="server" Text="Court Name" CssClass="CondMandatory"></asp:Label></td>
                                                                <td colspan="3">
                                                                    <asp:TextBox ID="txtCourtName" MaxLength="255" runat="server" CssClass="TextBox" Width="95%"   ToolTip="ReminderText"   Font-Names="Arial, Verdana, Helvetica, sans-serif" Font-Size="12px" EnableViewState="false">
                                                                    </asp:TextBox>
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td class="tdAlign">
                                                                    <asp:Label ID="Label2" runat="server" Text="Court File Number" CssClass="CondMandatory"></asp:Label></td>
                                                                <td colspan="3">
                                                                    <asp:TextBox ID="txtCourtFileNumber" MaxLength="255" runat="server" CssClass="TextBox" Width="95%" ToolTip="ReminderText" Font-Names="Arial, Verdana, Helvetica, sans-serif" Font-Size="12px" EnableViewState="false">
                                                                    </asp:TextBox>
                                                                </td>
                                                            </tr>
                                                            <%--<tr>
                                                                <td class="tdAlign">
                                                                    <asp:Label ID="lblClassificationSubCodeID" runat="server" CssClass="Mandatory" Text="Classification Sub CodeID"></asp:Label></td>
                                                                <td colspan="2">
                                                                    <asp:DropDownList ID="cboClassificationSubCodeID" runat="server" Width="75%" CssClass="ComboBox" ToolTip="Please Select Classification Sub CodeID">
                                                                        <asp:ListItem> </asp:ListItem>
                                                                    </asp:DropDownList></td>
                                                            </tr>--%>
                                                            <tr><td height="2px"></td></tr>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>                                                
                                                    <%--<td height="160px">
                                                        <div id="GDiv" runat="server" align="left" style="width: 99.7%; height: 160px">
                                                        </div>
                                                    </td>--%>
                                                    <td width="99.7%" align="left" valign="top">
                                                        <telerik:RadGrid runat="server" ID="RadGridClass" EnableViewState="False" Height="300px" Width="100%"
                                                            AllowPaging="True" PageSize="15" AutoGenerateColumns="False" CellSpacing="0" GridLines="None">
                                                            <PagerStyle Mode="NumericPages"/>
                                                            <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true" Width="100%">
                                                                <ItemStyle Wrap="false"></ItemStyle>
                                                                <NoRecordsTemplate>
                                                                    <div style="margin-left: 5px;">
                                                                        No records to display.
                                                                    </div>
                                                                </NoRecordsTemplate>
                                                                <Columns>
                                                                    <telerik:GridBoundColumn DataField="RowID"  HeaderText="Remark No"/>
                                                                    <telerik:GridBoundColumn DataField="RemarkDate" HeaderText="Remark Date"/>
                                                                    <telerik:GridBoundColumn DataField="Remarks" HeaderText="Remarks"/>
                                                                    <telerik:GridBoundColumn DataField="CourtName" HeaderText="CourtName"/>
                                                                    <telerik:GridBoundColumn DataField="CourtFileNumber" HeaderText="Court File Number"/>
                                                                </Columns>
                                                            </MasterTableView>
                                                            <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True">
                                                                <Scrolling AllowScroll="True" SaveScrollPosition="True"></Scrolling>
                                                                <ClientEvents OnRowSelected="RowSelected" />  
                                                                <Selecting AllowRowSelect="True"/>
                                                            </ClientSettings>
                                                        </telerik:RadGrid>
                                                    </td>
                                                </tr>                                            
                                                <tr>
                                                    <td width="100%" align="left" valign="bottom">
                                                        <table id="Table1" width="100%" border="0" cellpadding="1" cellspacing="0" align="left" class="DataTable">
                                                            <tr><td class="DataTableTitle"  colspan="6"><asp:Label ID="lblBHS" runat="server" Text="Behind the scene"></asp:Label></td></tr>
                                                            <tr>
                                                                <td style="width:16%; height: 1px;"></td>
                                                                <td style="width:16%;"></td>
                                                                <td style="width:16%;"></td>
                                                                <td style="width:16%;"></td>
                                                                <td style="width:16%;"></td>
                                                                <td style="width:16%;"></td>
                                                            </tr>
                                                            <tr>
                                                                <td class="tdAlign"><asp:Label ID="lblCreatedBy" runat="server" Text="Created By" CssClass="Label"></asp:Label></td>
                                                                <td ><asp:TextBox ID="txtCreatedBy" runat="server" CssClass="TextBox" Width="96%" MaxLength="1"  Enabled="false"></asp:TextBox></td>                                                            
                                                                <td class="tdAlign"><asp:Label ID="lblModifiedBy" runat="server" Text="Modified By" CssClass="Label"></asp:Label></td>
                                                                <td ><asp:TextBox ID="txtModifiedBy" runat="server" CssClass="TextBox" Width="96%" MaxLength="1" Enabled="false"></asp:TextBox></td>                                                            
                                                                <td class="tdAlign"><asp:Label ID="lblSupervisedBy" runat="server" Text="<%$ Resources:BRLabel, lblSupervisedBy %>" CssClass="Label"></asp:Label></td>
                                                                <td ><asp:TextBox ID="txtSupervisedBy" runat="server" CssClass="TextBox" Width="96%" MaxLength="1" Enabled="false"></asp:TextBox></td>
                                                            </tr>
                                                            <tr>
                                                                <td class="tdAlign"><asp:Label ID="lblCreatedOn" runat="server" Text="Created On" CssClass="Label"></asp:Label></td>
                                                                <td ><asp:TextBox ID="txtCreatedOn" runat="server" CssClass="TextBox" Width="96%" MaxLength="1" Enabled="false"></asp:TextBox></td>                                                            
                                                                <td class="tdAlign"><asp:Label ID="lblModifiedOn" runat="server" Text="Modified On" CssClass="Label"></asp:Label></td>
                                                                <td ><asp:TextBox ID="txtModifiedOn" runat="server" CssClass="TextBox" Width="96%" MaxLength="1" Enabled="false"></asp:TextBox></td>
                                                            
                                                                <td class="tdAlign"><asp:Label ID="lblSupervisedOn" runat="server" Text="<%$ Resources:BRLabel, lblSupervisedOn %>" CssClass="Label"></asp:Label></td>
                                                                <td ><asp:TextBox ID="txtSupervisedOn" runat="server" CssClass="TextBox" Width="96%" MaxLength="1" Enabled="false"></asp:TextBox></td>
                                                            </tr>
                                                            <tr><td height="2px"></td></tr>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <%--<tr><td height="2px"></td></tr>--%>
                                            </table>    
                                        </div>
                                    </td>
                                </tr>
                            </table> 
                        </td>
                
                    <!-- Right Side Button -->
                    <td width="15%" rowspan="2" valign="bottom" bgcolor="#CCCCCC" align="center" class="RgtSideTable"> 
                        <table id="tRgtSideButtons" style="width:100%;" border="0" cellpadding="1" cellspacing="0" align="center"   >
                            <tr> 
                                <td>
                                    <table id="tRgtSideButtonstop" style="width:100%;  " border="0" cellpadding="1" cellspacing="0" align="center"   >
                                        <tr>
                                            <td colspan="2" align="left" valign="middle" width="100%"">
                                                <div>
                                                    <button id="btnHide" runat="server"  type="button" class="Button" enableviewstate="false" style="display:none;"> </button>
                                                </div>
                                                <div>
                                                    <button id="btnHistory" runat="server" type="button" class="Button" enableviewstate="false" style="display:none;"> </button>
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        
                            <tr>
                                <td width="100%" valign="bottom" align="center">
                                    <table id="tRgtSideButtonsBottom" style="width:100%; vertical-align:bottom;" border="0" cellpadding="1" cellspacing="0" align="center"   >
                                        <tr> 
                                            <td width="100%" class="ButtonText">
                                                <button id="btnAdd" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled"> </button>
                                            </td>
                                        </tr>                                    
                                        <tr> 
                                            <td width="100%" class="ButtonText">
                                                <button id="btnEdit" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled"> </button>
                                            </td>
                                        </tr>                                       
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnSave" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled"></button>
                                            </td>
                                        </tr>                                                                        
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnDelete" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled"></button>
                                            </td>
                                        </tr>                                    
                                        <tr> 
                                            <td width="100%" class="ButtonText">
                                                <button id="btnCancel" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled"></button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%" class="ButtonText">
                                                <button id="btnBack" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled"></button>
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
                        <table border="0" width="100%" cellspacing="0" cellpadding ="0">
                            <tr>
                                <td width="4%" align="center">
                                    <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)" align="left" style="cursor:hand;cursor:pointer;visibility:hidden;"/>
                                </td>
                                <td  width="92%" align="left">
                                    <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red" CssClass="ErrMessage"></asp:Label>
                                </td>
                                <td  width="4%" align="center">
                                    <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" align="left" style="cursor:hand;cursor:pointer;visibility:hidden;"/>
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

