<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmLoanCollateral.aspx.cs" Inherits="frmLoanCollateral" EnableViewState="False" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.Label" TagPrefix="br" %>
<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml" >
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" type="text/css" rel="stylesheet" />
     <script language="javascript" src="../js/br/Loans/frmLoanCollateral.js"></script>
</head>

<body    onload="fnPageLoad();"  onunload="fnPageUnLoad();" >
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
        <asp:HiddenField ID="hdnOurBranchID" runat="server" />
        <asp:HiddenField ID="hdnAccountID" runat="server" />
        <asp:HiddenField ID="hdnLoanSeries" runat="server" />
        <asp:HiddenField ID="hdnIsSupervised" runat="server" />
        <asp:HiddenField ID="hdnEventID" runat="server" />
        <asp:HiddenField ID="hdnEditOperator" runat="server" />
        <asp:HiddenField ID="hdnSVUpdateCount" runat="server" />
        <asp:HiddenField ID="hdnTypeMarginID" runat="server" />
        <asp:HiddenField ID="hdnStatusFlag" runat="server" />
        <asp:HiddenField ID="hdnUpdateCount" runat="server" />
        <asp:HiddenField ID="hdnLnCollateralStatus" runat="server" />
        <asp:HiddenField ID="hdnAccountStatusID" runat="server" />
        <asp:HiddenField ID="hdnModuleID" runat="server" />
        <asp:HiddenField ID="hdnLimitID" runat="server" />
        <asp:HiddenField ID="hdnEditMode" runat="server" />
        <asp:HiddenField ID="hdnCollCatageoryID" runat="server"/>
        <asp:HiddenField ID="hdnLmtCollateralStatus" runat="server" />
        <asp:HiddenField ID="hdnCurrency" runat="server" />
        <asp:HiddenField ID="hdnMeanRate" runat="server" />
    </div>
    <div id="MainDiv">
        <table id="tLoanCollateral" class="DataTable" border="0" cellpadding="1" cellspacing="0" style="width:100%;  vertical-align:top; text-align:left;" >
           <tr>
                <!-- Inner Form -->
                <td style="width:85%;" valign="top"> 
                    <table id="tLimitCollateralInner" border="0" cellpadding="1" cellspacing="0" style="width:100%;  vertical-align:top; padding-left:5px; padding-right:5px;">
                        <tr> <!-- Some space for before starting content -->
                            <td style="height:3px;" > </td>
                        </tr>
                       <tr>
                            <td style="width:100%; " align="left" valign="top">
                                <table id=" " style="width:100%;  text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                    <tr><td class="DataTableTitle" colspan="5"></td></tr>
                                    <tr>
                                        <td style="width:25%;"></td>
                                        <td style="width:20%;"></td>
                                        <td style="width:10%;"></td>
                                        <td style="width:20%;"></td>
                                        <td style="width:25%;"></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" colspan="4"><asp:Label ID="lblRefNo" runat="server" Text="<%$ Resources:BRLabel,lblRefNo %>" CssClass="Label"></asp:Label></td>
                                        <td ><asp:TextBox ID="txtRefNo" runat="server" CssClass="TextBoxAlgnRgt" Width="80%" MaxLength="2"></asp:TextBox></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblCollateralID" runat="server" Text="<%$ Resources:BRLabel,lblCollateralID %>" CssClass="Mandatory"></asp:Label></td>
                                        <td colspan="4">
                                            <BRtxtCnt:BRIDDescription ID="txtCollateralID" runat="server" MaxLength="25" validationType="alphanumeric" Width="99%"> 
                                            </BRtxtCnt:BRIDDescription> 
                                        </td>
                                    </tr> 
                                    <tr>
                                        <td class="tdAlign"><asp:Label ID="lblApportionedRatio" runat="server" Text="<%$ Resources:BRLabel,lblApportionedRatio%>" CssClass="Label"></asp:Label></td> 
                                        <td>
                                            <igtxt:WebCurrencyEdit ID="txtApportionedRatio" CssClass="TextBox" runat="server" Width=93% MaxLength="6" MinDecimalPlaces= "two" MinValue="0"  EnableViewState="false" Enabled="false" HorizontalAlign="Right" >
                                           <ClientSideEvents KeyDown="fnBlockNegative" KeyPress = "fnRestrictDecimalsAmount"  Blur="fnRatioBlur" />
                                           </igtxt:WebCurrencyEdit> 
                                        </td>
                                        <td class="tdAlign" colspan="2"><asp:Label ID="lblAssignedDate" runat="server" Text="<%$ Resources:BRLabel,lblAssignedDate%>" CssClass="Label"></asp:Label></td>
                                        <td><asp:TextBox ID="txtAssignedDate" runat="server" CssClass="TextBox" Font-Names="Arial" Font-Size="12px" TextMode="SingleLine" ReadOnly="true" TabIndex="11" Width="80%"></asp:TextBox></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblApportionedValue" runat="server" Text="<%$ Resources:BRLabel,lblApportionedValue%>" CssClass="Mandatory"></asp:Label></td>
                                        <td>
                                            <igtxt:WebCurrencyEdit ID="txtApportionedValue" CssClass="TextBox" runat="server" Width=93% MaxLength="15" MinDecimalPlaces="two" EnableViewState="false" Enabled="false" HorizontalAlign="Right" >
                                                <ClientSideEvents KeyDown="fnBlockNegative" KeyPress="fnRestrictDecimalsAmount"/>
                                                <ClientSideEvents Blur="CalNetColl" /> 
                                            </igtxt:WebCurrencyEdit> 
                                        </td>
                                        <td><br:Label ID="lblApportionedValueCurrency" runat="server" Text="" CssClass="Mandatory" EnableViewState="false"/></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblMargin" runat="server" Text="<%$ Resources:BRLabel,lblMargin %>" CssClass="Mandatory"></asp:Label></td>
                                        <td >
                                            <igtxt:WebCurrencyEdit ID="txtMargin" CssClass="TextBox" runat="server" Width=93% MaxLength="5" MinDecimalPlaces="two" EnableViewState="false" Enabled="false" HorizontalAlign="Right" >
                                            <ClientSideEvents KeyDown="fnBlockNegative" Blur="CalNetColl" KeyPress = "fnRestrictDecimalsAmount" />
                                            </igtxt:WebCurrencyEdit> 
                                        </td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign"><asp:Label ID="lblNetCollateralValue" runat="server" Text="<%$ Resources:BRLabel,lblApportionedCollateralValue %>" CssClass="Label"></asp:Label></td>
                                        <td>
                                            <igtxt:WebCurrencyEdit ID="txtNetCollateralValue" CssClass="TextBox" runat="server" Width=93% MaxLength="15" MinDecimalPlaces="two" EnableViewState="false" ReadOnly="true" TabIndex="-1" Enabled="false"  HorizontalAlign="Right" >
                                            <ClientSideEvents KeyDown="fnRejected" KeyPress="fnRestrictDecimalsAmount" />
                                            </igtxt:WebCurrencyEdit>
                                        </td> 
                                        <td><br:Label ID="lblNetCollateralValueCurrency" runat="server" Text="" CssClass="Mandatory" EnableViewState="false"/></td>
                                        <td class="tdAlign"><asp:Label ID="lblExchangeRate" runat="server" Text="<%$ Resources:BRLabel,lblExchangeRate %>" CssClass="Label"></asp:Label></td>
                                        <td><asp:TextBox ID="txtExchangeRate" TabIndex="-1" runat="server" CssClass="TextBox" Width="80%" ReadOnly="true"></asp:TextBox></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign">
                                        <br:Label ID="lblLimitCollateralValue" runat="server" Text="" CssClass="Label"></br:Label>
                                        </td>
                                        <td>
                                            <igtxt:WebCurrencyEdit ID="txtLimitCollateralValue" CssClass="TextBox" runat="server" Width=93% MaxLength="15" MinDecimalPlaces="two" EnableViewState="false" ReadOnly="true" TabIndex="-1" Enabled="false" HorizontalAlign="Right" >
                                            <ClientSideEvents KeyDown="fnRejected" KeyPress="fnRestrictDecimalsAmount" />
                                            </igtxt:WebCurrencyEdit>
                                        </td>
                                        <td><br:Label ID="lblLimitCollateralValueCurrency" runat="server" Text="" CssClass="Mandatory" EnableViewState="false"/></td>
                                    </tr>
                             
                                </table>
                            </td>
                        </tr>
                   
                        <tr>
                            <td style="width:100%;" align="left" valign="top">
                                <table style="width:100%;  text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                    <tr><td class="DataTableTitle" colspan="5"><asp:Label ID="lblCD" runat="server" Text="<%$ Resources:BRLabel,lblCollateralDetails %>"></asp:Label></td></tr>
                                    <tr>
                                        <td style="width:25%;"></td>
                                        <td style="width:20%;"></td>
                                        <td style="width:10%;"></td>
                                        <td style="width:20%;"></td>
                                        <td style="width:25%;"></td>
                                    </tr>
                                     <tr>
                                        <td class="tdAlign"><asp:Label ID="lblOwner" runat="server" Text="<%$ Resources:BRLabel,lblOwner%>" CssClass="Label"></asp:Label></td>
                                        <td><asp:TextBox ID="txtOwner" runat="server" CssClass="TextBox" Width="100%" MaxLength="1" Enabled="false"></asp:TextBox></td>
                                        <td colspan="3"><asp:TextBox ID="txtOwnerDesc" runat="server" CssClass="TextBox" Width="97%" MaxLength="25" Enabled="false"></asp:TextBox></td>
                                    </tr>
                                     <tr>
                                        <td class="tdAlign"><asp:Label ID="lblCollateralType" runat="server" Text="<%$ Resources:BRLabel,lblCollateralType %>" CssClass="Label"></asp:Label></td>
                                        <td colspan="2"><asp:TextBox ID="txtCollateralType" runat="server" CssClass="TextBox" Width="98%" MaxLength="1" Enabled="false"></asp:TextBox></td>
                                        <td class="tdAlign"><asp:Label ID="lblCollateralCurrencyID" runat="server" Text="<%$ Resources:BRLabel,lblCurrencyID %>" CssClass="Label"></asp:Label></td>
                                        <td ><asp:TextBox ID="txtCollateralCurrencyID" runat="server" CssClass="TextBox" Width="93%" MaxLength="1" Enabled="false"></asp:TextBox></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign"><asp:Label ID="lblCollateralValue" runat="server" Text="<%$ Resources:BRLabel,lblCollateralValue %>" CssClass="Label"></asp:Label></td>
                                        <td><igtxt:WebCurrencyEdit ID="txtCollateralValue" CssClass="TextBox" runat="server" Width=93% MaxLength="15" MinDecimalPlaces= "two"  EnableViewState="false" Enabled="false" HorizontalAlign="Right" ></igtxt:WebCurrencyEdit></td>
                                        <td class="tdAlign" colspan="2"><asp:Label ID="lblUsedCollateralValue" runat="server" Text="<%$ Resources:BRLabel,lblUsedCollateralValue %>" CssClass="Label"></asp:Label></td>
                                        <td><igtxt:WebCurrencyEdit ID="txtUsedCollateralValue" CssClass="TextBox" runat="server" Width=80% MaxLength="15" MinDecimalPlaces= "two"  EnableViewState="false" Enabled="false" HorizontalAlign="Right" ></igtxt:WebCurrencyEdit></td>
                                    </tr>
                       
                                </table>
                            </td>
                        </tr>
               
                        <tr>
                            <td style="width:100%;" align="left" valign="top">
                                <table style="width:100%;  text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                    <tr><td class="DataTableTitle" colspan="5"><br:Label ID="lblLD" runat="server" EnableViewState="false" Text="" CssClass="Label"></br:Label></td></tr>
                                    <tr>
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                        <td style="width:24%;"></td>
                                        <td style="width:1%;"></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblSanctionLimit" runat="server" Text="<%$ Resources:BRLabel,lblSanctionAmount %>" CssClass="Label"></asp:Label></td>
                                        <td><igtxt:WebCurrencyEdit ID="txtSanctionLimit" CssClass="TextBoxAlgnRgt" runat="server" Width=93% MaxLength="15" MinDecimalPlaces= "two" Enabled="false" EnableViewState="false"></igtxt:WebCurrencyEdit></td>
                                        <td class="tdAlign"><asp:Label ID="lblLimitCurrencyID" runat="server" Text="<%$ Resources:BRLabel,lblCurrencyID %>" CssClass="Label"></asp:Label></td>
                                        <td ><asp:TextBox ID="txtLimitCurrencyID" runat="server" CssClass="TextBox" Width="80%" Enabled="false"></asp:TextBox></td>
                                    </tr>
                         
                                </table>
                            </td>
                        </tr>
                   <tr>
                            <td colspan="4">
                                <table border="0" cellspacing="0" cellpadding ="0" style="width:100%;">
                                    <tr>
                                    <td>
                                
                                    <telerik:RadGrid runat="server" ID="RadGrid1" EnableViewState="False" height="110px" Width ="100%" 
                                    AutoGenerateColumns="False" CellSpacing="0" GridLines="None" >
                                    <PagerStyle Mode="NumericPages" />
                                        <MasterTableView EnableNoRecordsTemplate="true" ShowHeadersWhenNoRecords="true" Width="100%">
                                            <ItemStyle Wrap="false"></ItemStyle>
                                            <NoRecordsTemplate>
                                                <div style="margin-left: 5px;">
                                                    No records to display.
                                                </div>
                                            </NoRecordsTemplate>
                                            <Columns>
                                                <%--<telerik:GridBoundColumn DataField="TrxBatchID" HeaderText="TrxBatchID"/>--%>
                                                 <telerik:GridBoundColumn DataField="CollateralID" HeaderStyle-Width="11%" HeaderText="<%$ Resources:BRLabel,lblCollateralID %>"/>
                                                  <telerik:GridBoundColumn DataField="ApportionedValue" HeaderStyle-Width="11%" HeaderText="<%$ Resources:BRLabel,lblApportionedValue %>"/>
                                                  <telerik:GridBoundColumn DataField="Margin" HeaderStyle-Width="11%" HeaderText="<%$ Resources:BRLabel,lblMargin %>"/>
                                                                                             
                                            </Columns>
                                        </MasterTableView>
                                        <ClientSettings AllowColumnsReorder="True" ReorderColumnsOnClient="True">
                                            <Scrolling  AllowScroll="True" UseStaticHeaders="True" SaveScrollPosition="True"></Scrolling>
                                            <Selecting AllowRowSelect="True" />
                                             
                                            <ClientEvents OnRowCreated="TopRowSelected"/>
                                            <ClientEvents OnDataBound="TopRowSelected"/>
                                            <ClientEvents OnRowSelected="OnRowSelected" />                                                                                    

                                        </ClientSettings>
                                    </telerik:RadGrid>
                                    </td>
                                    </tr>
                                    </table>
                                </td>
                              </tr>
                        <tr>
                            <td style="width:100%;" align="left" valign="top">
                                <table style="width:100%; text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                    <tr><td class="DataTableTitle" colspan="4"><asp:Label ID="lblBHS" runat="server" Text="<%$ Resources:BRLabel,lblBHS %>"></asp:Label></td></tr>
                                    <tr>
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblWithdrawnDate" runat="server" Text="<%$ Resources:BRLabel,lblWithdrawnDate %>" CssClass="Label"></asp:Label></td>
                                        <td><asp:TextBox ID="txtWithdrawnDate" TabIndex="-1" runat="server" CssClass="TextBox" Width="93%" ReadOnly="True" Enabled="false"></asp:TextBox></td>
                                        <td class="tdAlign"><asp:Label ID="lblStatusID" runat="server" Text="<%$ Resources:BRLabel,lblStatus %>" CssClass="Label"></asp:Label></td>
                                        <%--<td ><asp:TextBox ID="txtStatusID" runat="server" TabIndex="-1" CssClass="StatusTextBox" Width="80%" ReadOnly="True"></asp:TextBox></td>--%>
                                        <td ><asp:Label ID="txtStatusID" runat="server" CssClass="StatusTextBox" Width="94%" TabIndex="-1" ></asp:Label></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign"><asp:Label ID="lblWithdrawnReason" runat="server" Text="<%$ Resources:BRLabel,lblWithdrawnReason%>" CssClass="Label"></asp:Label></td>
                                        <td colspan="5"><asp:TextBox ID="txtWithdrawnReason" runat="server" TabIndex="-1" CssClass="TextBox" Width="98%" ForeColor="Red" MaxLength="255" Enabled="false" ReadOnly="true"></asp:TextBox></td>
                                    </tr>
                                  
                                    <tr><td height="1px" colspan="4" bgcolor="gray"></td></tr>
                              
                                    <tr>
                                        <td style="width:100%;" align="left" valign="top" colspan="4">
                                            <table style="width:100%;text-align:left;" border="0" cellpadding="1" cellspacing="0">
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
                                                    <td class="tdAlign" ><asp:Label ID="lblCreatedBy" runat="server" Text="<%$ Resources:BRLabel,lblCreatedBy %>" CssClass="Label"></asp:Label></td>
                                                    <td><asp:TextBox ID="txtCreatedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblModifiedBy" runat="server" Text="<%$ Resources:BRLabel,lblModifiedBy %>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtModifiedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                    <td class="tdAlign"><asp:Label ID="lblSupervisedBy" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedBy%>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtSupervisedBy" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                </tr>
                                                <tr>
                                                    <td class="tdAlign"><asp:Label ID="lblCreatedOn" runat="server" Text="<%$ Resources:BRLabel,lblCreatedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td><asp:TextBox ID="txtCreatedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblModifiedOn" runat="server" Text="<%$ Resources:BRLabel,lblModifiedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtModifiedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                    <td class="tdAlign"><asp:Label ID="lblSupervisedOn" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td><asp:TextBox ID="txtSupervisedOn" runat="server" CssClass="TextBox" Width="95%" Enabled="false" ReadOnly="True"></asp:TextBox></td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                  
                                </table>
                            </td>
                        </tr>
                   
                    </table>    
                </td>
                                
                <!-- Right Side Button -->
                <td style="width:15%; " rowspan="2" valign="top" align="center" class="RgtSideTable"> 
                     <table id="tRgtSideButtons" style="width:100%;  text-align:center;" border="0" cellpadding="3" cellspacing="0">
                     
                          <tr>
                                <td align="left" class="ButtonText">
                                    <igtxt:WebImageButton  ID="btnPrev" runat="server" AccessKey="P" ImageDirectory="../ig_common/images/"
                                        JavaScriptFileName="../ig_common/20052/scripts/ig_button.js"  UseBrowserDefaults="False" Width="45%" AutoSubmit="False"  EnableViewState="False">
                                        <FocusAppearance>
                                            <Style BackColor="#FCE6AB" Font-Bold="False" Font-Italic="False" Font-Overline="False"
                                                Font-Strikeout="False" Font-Underline="False" />
                                        </FocusAppearance>
                                        <ClientSideEvents Click="fnbtnPrevClick" />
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
                                            <Image Url="../Images/ButtonIcons/CS-Previous.gif" />
                                        </Appearance>
                                    </igtxt:WebImageButton>
                                </td>
                            
                                <td align="right" class="ButtonText">
                                    <igtxt:WebImageButton  ID="btnNext" runat="server" AccessKey="N" ImageDirectory="../ig_common/images/"
                                        JavaScriptFileName="../ig_common/20052/scripts/ig_button.js"  UseBrowserDefaults="False" Width="45%" AutoSubmit="False"  EnableViewState="False">
                                        <FocusAppearance>
                                            <Style BackColor="#FCE6AB" Font-Bold="False" Font-Italic="False" Font-Overline="False"
                                                Font-Strikeout="False" Font-Underline="False" />
                                        </FocusAppearance>
                                        <ClientSideEvents Click="fnbtnNextClick" />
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
                                                Font-Underline="False"/>
                                            <Image Url="../Images/ButtonIcons/CS-Next.gif" />
                                        </Appearance>
                                    </igtxt:WebImageButton>
                               </td>
                            </tr>
                        
                        <tr> 
                            <td style="width:100%; vertical-align:middle;"  class="ButtonText" colspan="2" >
                                <button id="btnWithdraw" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                            </td>
                        </tr>
                        
                        <tr>
                            <td style="width:100%;" valign="bottom" align="center" colspan="2" >
                                <table id="tRgtSideButtonsBottom" style="width:100%; vertical-align:bottom; text-align:center;" border="0" cellpadding="3" cellspacing="0"  >
                                    <tr> 
                                  <%--      <td style="width:100%;" class="ButtonText" >
                                            <button id="btnView" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled" > </button>
                                        </td>
                                    </tr>
                        --%>
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnAdd" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnEdit" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnDelete" type="button"  class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnSave" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnCancel" type="button" class="Button" runat="server" enableviewstate="false"  disabled="disabled"> </button>
                                        </td>
                                    </tr>
                                     <tr>
                                        <td style="width:100%;" class="ButtonText" >
 	                                         <button id="btnBack" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled"> </button>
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
                <td  style="width:85%;" class="BottomDisplayMsg" >
                    <table border="0" width="100%" cellspacing="0" cellpadding ="0">
                        <tr>
                            <td style="width:4%;" align="center">
                                <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)" style="cursor:hand; visibility:hidden;"/>
                            </td>
                            <td style="width:92%;" align="left">
                                <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red" CssClass="ErrMessage"></asp:Label>
                            </td>
                            <td style="width:4%;" align="center">
                                <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" style="cursor:hand; visibility:hidden;"/>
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
