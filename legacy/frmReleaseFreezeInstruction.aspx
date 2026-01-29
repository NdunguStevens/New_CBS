<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmReleaseFreezeInstruction.aspx.cs"
    Inherits="Loans_frmReleaseFreezeInstruction" %>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title></title>
       <link href="../css/BRClientStyle.css" type="text/css" rel="stylesheet" />
    <link href="../css/BRGrid.css" type="text/css" rel="stylesheet" /> 
    <script src="../js/br/Loans/frmReleaseFreezeInstruction.js" type="text/javascript" language="javascript"></script>
</head>
<body style="width: 100%; margin-left: 0; margin-top: 0; margin-right: 0;
    vertical-align: top;" scroll="no" onload="fnPageLoad();" onunload="fnPageUnLoad();">
    <form id="WFLoanBooking" runat="server">
     <div style="visibility:hidden;position:absolute;z-index:-1;left:50px;top:50px">
    <igsch:WebDateChooser ID="WebGridDate" runat="server">
    </igsch:WebDateChooser>
    </div>
    <div>
        <asp:HiddenField ID="hdnOurBranchID" runat="server" />
        <asp:HiddenField ID="hdnAccountID" runat="server" />
        <asp:HiddenField ID="hdnLoanSeries" runat="server" />
        <asp:HiddenField ID="hdnIsSupervised" runat="server" />
        <asp:HiddenField ID="hdnEventID" runat="server" />
        <asp:HiddenField ID="hdnEditOperator" runat="server" />
        <asp:HiddenField ID="hdnSVUpdateCount" runat="server" />
        <asp:HiddenField ID="hdnUpdateCount" runat="server" />
        <asp:HiddenField ID="hdnEditMode" runat="server" />
        <asp:HiddenField ID="hdnAccountStatusID" runat="server" />
      
    </div>
        <div id="MainDiv">
            <table id="table1" border="0" class= "DataTable" cellpadding="1" cellspacing="0" style="width: 100%;
               vertical-align: top;" align="left">
                <tr>
                    <!-- Inner Form -->
                    <td width="85%" valign="top">
                        <table id="Table2" width="100%" border="0" cellpadding="1" cellspacing="0"
                            style="vertical-align: top; padding-left: 5px; padding-right: 5px;">
                            <tr>
                                <!-- Some space for before starting content -->
                                <td>
                                </td>
                            </tr>
                            <tr>
                                <td align="left" valign="top">
                                    <table id="Table3" style="width: 100%; text-align: left; table-layout: fixed;
                                        overflow: auto;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle">
                                                <asp:Label ID="lblL" runat="server" Text=""></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td width="100%"  style="padding: 5px 5px 5px 5px; overflow: auto;" align="left"
                                                valign="top">
                                                <div id="divGdv" style="width: 100%;">
                                                </div>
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
                                <td id="Td1" style="width: 100%;" align="left" valign="top">
                                    <table id="Table9" style="width: 100%;" border="0" cellpadding="1"
                                        cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="4">
                                                <asp:Label ID="Label1" runat="server" Text="<%$ Resources:BRLabel,lblReleaseDetails%>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td style="width: 21%;">
                                            </td>
                                            <td style="width: 78%;">
                                            </td>
                                            <td style="width: 1%;">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblReleaseReason" runat="server" Text="<%$ Resources:BRLabel,lblReleaseReason %>"
                                                    CssClass="Mandatory"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtReleaseReason" runat="server" CssClass="TextBox" TextMode="MultiLine"
                                                    Width="93%" Enabled="false" MaxLength="255"></asp:TextBox></td>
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
                                <td id="Td2RealseFreeze" width="100%"  align="left" valign="top">
                                    <table id="Table8" style="width: 100%;" border="0" cellpadding="1"
                                        cellspacing="0" align="left" class="DataTable">
                                        <tr>
                                            <td class="DataTableTitle" colspan="5">
                                                <asp:Label ID="Label2" runat="server" Text="<%$ Resources:BRLabel,lblBHS%>"></asp:Label></td>
                                        </tr>
                                        <tr>
                                            <td width="24%">
                                            </td>
                                            <td width="25%">
                                            </td>
                                            <td width="25%">
                                            </td>
                                            <td width="25%">
                                            </td>
                                            <td width="1%">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblReason" runat="server" Text="<%$ Resources:BRLabel,lblReason%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td  colspan="3">
                                                <asp:TextBox ID="txtReason" runat="server" CssClass="TextBox" Width="99%" Enabled="false"
                                                    EnableViewState="False"></asp:TextBox></td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblAccountID" runat="server" Text="<%$ Resources:BRLabel,lblAccountID%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtAccountID" runat="server" CssClass="TextBox" Width="89%" Enabled="false"
                                                    EnableViewState="False"></asp:TextBox></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblReferenceID" runat="server" Text="<%$ Resources:BRLabel,lblReferenceID%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtReferenceID" runat="server" CssClass="TextBoxAlgnRgt" Width="97%" EnableViewState="False"
                                                    Enabled="false" TabIndex="-1" ></asp:TextBox></td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblFreezeDate" runat="server" Text="<%$ Resources:BRLabel,lblFreezeDate%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtFreezeDate" runat="server" CssClass="TextBox" Width="89%" Enabled="false"
                                                    EnableViewState="False"></asp:TextBox></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblEffectiveDate" runat="server" Text="<%$ Resources:BRLabel,lblEffectiveDate%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtEffectiveDate" runat="server" CssClass="TextBox" Width="97%"
                                                    EnableViewState="False" Enabled="false" TabIndex="-1" ></asp:TextBox></td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblFreezeCatagory" runat="server" Text="<%$ Resources:BRLabel,lblFreezeCatagory%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <asp:TextBox ID="txtFreezeCatagory" runat="server" CssClass="TextBox" Width="89%"
                                                    Enabled="false" EnableViewState="False"></asp:TextBox></td>
                                            <td class="tdAlign">
                                                <asp:Label ID="lblFreezeValue" runat="server" Text="<%$ Resources:BRLabel,lblFreezeValue%>"
                                                    CssClass="Label"></asp:Label></td>
                                            <td>
                                                <%--<asp:TextBox ID="txtFreezeValue" runat="server" CssClass="TextBox" Width="89%" EnableViewState="False"
                                                    ReadOnly="true" TabIndex="-1"  ></asp:TextBox>--%>
                                                    
                                                    <igtxt:WebCurrencyEdit ID="txtFreezeValue" runat="server" CssClass="TextBox" Width="97%"  EnableViewState="False" MaxLength="15" MinDecimalPlaces="Two" TabIndex="-1" Enabled="false" HorizontalAlign="Right">
                                                    </igtxt:WebCurrencyEdit>
                                                    </td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="height: 1px" bgcolor="gray" colspan="6">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td id="Td2" style="width: 100%;" align="left" valign="top" colspan="7">
                                                <table id="Table5" style="width: 100%;" border="0" cellpadding="1"
                                                    cellspacing="0" align="left">
                                                    <tr>
                                                        <td style="width: 21%;">
                                                        </td>
                                                        <td style="width: 14%;">
                                                        </td>
                                                        <td style="width: 16%;">
                                                        </td>
                                                        <td style="width: 18%;">
                                                        </td>
                                                        <td style="width: 16%;">
                                                        </td>
                                                        <td style="width: 14%;">
                                                        </td>
                                                        <td style="width: 1%;">
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td class="tdAlign">
                                                            <asp:Label ID="lblCreatedBy" runat="server" Text="<%$ Resources:BRLabel,lblCreatedBy %>"
                                                                CssClass="Label"></asp:Label></td>
                                                        <td>
                                                            <asp:TextBox ID="txtCreatedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false"></asp:TextBox></td>
                                                        <td class="tdAlign">
                                                            <asp:Label ID="lblModifiedBy" runat="server" Text="<%$ Resources:BRLabel,lblModifiedBy %>"
                                                                CssClass="Label"></asp:Label></td>
                                                        <td>
                                                            <asp:TextBox ID="txtModifiedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false"></asp:TextBox></td>
                                                        <td class="tdAlign">
                                                            <asp:Label ID="lblSupervisedBy" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedBy %>"
                                                                CssClass="Label"></asp:Label></td>
                                                        <td>
                                                            <asp:TextBox ID="txtSupervisedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false"></asp:TextBox></td>
                                                    </tr>
                                                    <tr>
                                                        <td class="tdAlign">
                                                            <asp:Label ID="lblCreatedOn" runat="server" Text="<%$ Resources:BRLabel,lblCreatedOn %>"
                                                                CssClass="Label"></asp:Label></td>
                                                        <td>
                                                            <asp:TextBox ID="txtCreatedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false"></asp:TextBox></td>
                                                        <td class="tdAlign">
                                                            <asp:Label ID="lblModifiedOn" runat="server" Text="<%$ Resources:BRLabel,lblModifiedOn %>"
                                                                CssClass="Label"></asp:Label></td>
                                                        <td>
                                                            <asp:TextBox ID="txtModifiedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false"></asp:TextBox></td>
                                                        <td class="tdAlign">
                                                            <asp:Label ID="lblSupervisedOn" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedOn %>"
                                                                CssClass="Label"></asp:Label></td>
                                                        <td>
                                                            <asp:TextBox ID="txtSupervisedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false"></asp:TextBox></td>
                                                    </tr>
                                                </table>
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
                            <td width="15%" rowspan="2" valign="bottom" bgcolor="#CCCCCC" align="center"
                                class="RgtSideTable">
                                <table id="Table6" style="width: 100%;" border="0" cellpadding="3"
                                    cellspacing="0" align="center">
                                    <tr>
                                        <td width="100%" valign="bottom" align="center">
                                            <table id="Table7" style="width: 100%; vertical-align: bottom;" border="0" cellpadding="3"
                                                cellspacing="0" align="center">
                                                <tr>
                                                    <td>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td width="100%" class="ButtonText">
                                                        <button id="btnView" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled">
                                                        </button>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td width="100%" class="ButtonText">
                                                        <button id="btnEdit" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled">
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
                                                <tr>
                                                    <td width="100%" class="ButtonText">
                                                        <button id="btnBack" type="button" class="Button" runat="server" enableviewstate="false" 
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
                                        align="left" style="cursor: hand; cursor: pointer; visibility: hidden;" />
                                </td>
                                <td width="92%" align="left">
                                    <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red"
                                        CssClass="ErrMessage"></asp:Label>
                                </td>
                                <td width="4%" align="center">
                                    <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" align="left"
                                        style="cursor: hand; cursor: pointer; visibility: hidden;" />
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
