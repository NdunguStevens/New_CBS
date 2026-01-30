<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanRepaymentAccount.aspx.cs" Inherits="frmLoanRepaymentAccount" EnableViewState="False" %>

<%--<%@ Import Namespace="BRCoreEntities"%>--%>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ OutputCache Duration="60000" Location="Client" VaryByParam="None" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">

<head id="Head1" runat="server">
    <title></title>
    <link href="../../CSS/BRClientStyle.css" type="text/css" rel="stylesheet" />
    <script type="text/javascript" src="../../js/br/Workflow/Loans/frmLoanRepaymentAccount.js"></script>
</head>

<body onload="fnPageLoad()" onunload="fnPageUnLoad()">
    <form id="frSystemParameter" runat="server" scroll="no">
         <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="true">
        </telerik:RadWindowManager>

        <div id="MainDiv">
            <table id="tableID" class="DataTable" border="0" cellpadding="1" cellspacing="0" style="width: 100%; vertical-align: top;" align="left">
                <tr>
                    <!-- Inner Form -->
                    <td width="85%" valign="top">
                        <table id="MainTable" width="100%" border="0" cellpadding="1" cellspacing="0" style="vertical-align: top; padding-left: 10px; padding-right: 10px;">
                            <tr>
                                <!-- Some space for before starting content -->
                                <td style="height: 3px"></td>
                            </tr>
                            <tr>
                                <td style="width: 100%;">
                                    <table width="100%" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="6">
                                                <asp:Label runat="server" ID="lblTitle" Text="Repayment Account Details"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td style="width: 6%"></td>
                                            <td style="width: 24%"></td>
                                            <td style="width: 6%"></td>
                                            <td style="width: 24%"></td>
                                            <td style="width: 16%"></td>
                                            <td style="width: 24%"></td>

                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:CheckBox ID="chkIsRepaymentAccount" runat="server" EnableViewState="false" />
                                            </td>
                                            <td align="left">
                                                <asp:Label ID="lblIsRepaymentAccount" runat="server" Text="<%$Resources:BRLabel,lblIsRepaymentAccount%>" CssClass="Label" EnableViewState="false"></asp:Label>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:CheckBox ID="chkIsMainRepaymentAccount" runat="server" EnableViewState="false" />
                                            </td>
                                            <td align="left">
                                                <asp:Label ID="lblIsMainRepaymentAccount" runat="server" Text="<%$Resources:BRLabel,lblIsMainRepaymentAccount%>" CssClass="Label" EnableViewState="false"></asp:Label>
                                            </td>
                                            <%-- </tr>
                                        <tr>--%>

                                            <td class="tdAlign">
                                                <asp:Label ID="Label1" runat="server" Text="<%$Resources:BRLabel,lblRecoveryOrder %>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtOrder" runat="server" CssClass="TextBox" Width="80%" Enabled="false"></asp:TextBox></td>
                                        </tr>


                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td style="height: 2px"></td>
                            </tr>
                            <tr>
                                <td style="width: 100%" align="center" valign="middle" colspan="6">
                                    <table width="100%" border="0" cellpadding="1" cellspacing="0">
                                        <tr>
                                            <td style="width: 29%"></td>

                                            <td style="width: 14%" align="center">
                                                <button id="btnAlter" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled"></button>
                                            </td>

                                            <td style="width: 14%" align="center">
                                                <button id="btnUpdate" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled"></button>
                                            </td>
                                            <td style="width: 14%" align="center">
                                                <button id="btnClear" runat="server" type="button" enableviewstate="false" class="Button" disabled="disabled"></button>
                                            </td>
                                            <td style="width: 29%"></td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td style="height: 2px"></td>
                            </tr>
                            <tr>
                                <td>

                                    <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False" Height="250px" Width="100%"
                                        AutoGenerateColumns="False" AllowMultiRowSelection="True" CellSpacing="0" GridLines="Both">
                                        <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true">
                                            <ItemStyle Wrap="false"></ItemStyle>
                                            <NoRecordsTemplate>
                                                <div style="margin-left: 5px;">
                                                    No records to display.
                                                </div>
                                            </NoRecordsTemplate>
                                            <Columns>
                                                <telerik:GridCheckBoxColumn HeaderStyle-Width="15%"
                                                    UniqueName="Applicable" DataField="Applicable" HeaderText="IsRepaymentAccount">
                                                </telerik:GridCheckBoxColumn>
                                                <telerik:GridBoundColumn DataField="RepaymentAccountID" HeaderStyle-Width="20%" HeaderText="Repayment AccountID" />
                                                <telerik:GridBoundColumn DataField="RepaymentAccount" HeaderStyle-Width="30%" HeaderText="Account Name" />
                                                <telerik:GridCheckBoxColumn  HeaderStyle-Width="20%"
                                                    UniqueName="IsMainRepaymentAccount" DataField="IsMainRepaymentAccount" HeaderText="IsMainRepaymentAccount">
                                                </telerik:GridCheckBoxColumn>
                                                <telerik:GridBoundColumn DataField="RecoveryOrder" HeaderStyle-Width="15%" HeaderText="Recovery Order" />


                                            </Columns>
                                        </MasterTableView>
                                        <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True">
                                            <Selecting AllowRowSelect="True" UseClientSelectColumnOnly="true" />
                                            <ClientEvents OnRowSelected="RowSelected" />
                                            <Scrolling AllowScroll="true" ScrollHeight="300px" UseStaticHeaders="true" />
                                            <Resizing AllowColumnResize="True" EnableRealTimeResize="False" ResizeGridOnColumnResize="true" />
                                        </ClientSettings>
                                        <FilterMenu EnableImageSprites="False"></FilterMenu>
                                    </telerik:RadGrid>
                                </td>
                            </tr>


                            <tr>
                                <td>
                                    <table id="Table1" style="width: 100%; text-align: left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="5">
                                                <asp:Label ID="lblBTS" runat="server" Text="<%$Resources:BRLabel,lblBHS%>">
                                                </asp:Label>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 24%;"></td>
                                            <td style="width: 25%;"></td>
                                            <td style="width: 1%;"></td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblModifiedBy" runat="server" Text="<%$Resources:BRLabel,lblModifiedBy%>" CssClass="Label">
                                                </asp:Label>
                                            </td>
                                            <td>
                                                <asp:TextBox ID="txtModifiedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false">
                                                </asp:TextBox>
                                            </td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblSupervisedBy" runat="server" Text="<%$Resources:BRLabel,lblSupervisedBy%>" CssClass="Label">
                                                </asp:Label>
                                            </td>
                                            <td>
                                                <asp:TextBox ID="txtSupervisedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false">
                                                </asp:TextBox>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblModifiedOn" runat="server" Text="<%$Resources:BRLabel,lblModifiedOn%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtModifiedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false"></asp:TextBox></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblSupervisedOn" runat="server" Text="<%$Resources:BRLabel,lblSupervisedOn%>" CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtSupervisedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false"></asp:TextBox></td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>

                        </table>
                    </td>

                    <!-- Right Side Button -->
                    <td width="15%" rowspan="2" valign="bottom" bgcolor="#CCCCCC" align="center" class="RgtSideTable">
                        <table id="tRgtSideButtons" style="width: 100%; border: 0" cellpadding="3" cellspacing="0" align="center">
                            <tr>
                                <td style="width: 100%;" valign="bottom" align="center">
                                    <table id="tRgtSideButtonsBottom" style="width: 100%; vertical-align: bottom;" border="0" cellpadding="3" cellspacing="0" align="center">

                                        <tr>
                                            <td width="100%">
                                                <button id="btnEdit" runat="server" type="button" enableviewstate="false" class="Button" onclick="fnEditClick()"></button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%">
                                                <button id="btnSave" runat="server" type="button" enableviewstate="false" class="Button" onclick="fnSaveClick()"></button>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td width="100%">
                                                <button id="btnCancel" runat="server" type="button" enableviewstate="false" class="Button" onclick="fnCancelClick()"></button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="100%">
                                                <button id="btnBack" runat="server" type="button" enableviewstate="false" class="Button" onclick="fnBackClick()"></button>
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
                        <table border="0" width="100%" cellspacing="0" cellpadding="0">
                            <tr>
                                <td width="4%" align="center">
                                    <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)" align="left" style="cursor: hand; cursor: pointer; visibility: hidden;" />
                                </td>
                                <td width="92%" align="left" class="BottomDisplayMsg">
                                    <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red" CssClass="ErrMessage"></asp:Label>
                                </td>
                                <td width="4%" align="center">
                                    <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" align="left" style="cursor: hand; cursor: pointer; visibility: hidden;" />
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>

            </table>
        </div>
        <div>
            <asp:HiddenField ID="hdnRelevantID" runat="server" />
            <asp:HiddenField ID="hdnSysParamType" runat="server" />
            <asp:HiddenField ID="hdnOtherID" runat="server" />
            <asp:HiddenField ID="hdnIsSupervised" runat="server" />
            <asp:HiddenField ID="hdnEditOperator" runat="server" />
            <asp:HiddenField ID="hdnEditMode" runat="server" />
            <asp:HiddenField ID="hdnSVUpdateCount" runat="server" Value="0" />
            <asp:HiddenField ID="hdnEventID" runat="server" />
            <asp:HiddenField ID="hdnOtherID2" runat="server" />
        </div>
        <div style="visibility: hidden; position: absolute; z-index: -1; left: 50px; top: 50px">
            <igsch:WebDateChooser ID="WebGridDate" runat="server">
            </igsch:WebDateChooser>
        </div>
    </form>
    <!--

-->

</body>
</html>
