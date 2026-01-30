<%@ Page Language="C#" AutoEventWireup="true" CodeFile="frmAccountInsurance.aspx.cs" Inherits="frmAccountInsurance" EnableViewState="False" %>

<%@ Register TagPrefix="igtxt" Namespace="Infragistics.WebUI.WebDataInput" Assembly="Infragistics2.WebUI.WebDataInput.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>
    
<%@ Register Assembly="BRControls" Namespace="BRControls.BRIDDescription" TagPrefix="BRtxtCnt" %>
<%@ Register Assembly="Telerik.Web.UI" Namespace="Telerik.Web.UI" TagPrefix="telerik" %>
        
<%@ Register TagPrefix="igsch" Namespace="Infragistics.WebUI.WebSchedule" Assembly="Infragistics2.WebUI.WebDateChooser.v6.2, Version=6.2.20062.34, Culture=neutral, PublicKeyToken=7dd5c3163f2cd0cb" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">

<html xmlns="http://www.w3.org/1999/xhtml" >
<head id="Head1" runat="server">
    <title></title>
    <link href="../css/BRClientStyle.css" type="text/css" rel="stylesheet" />
    <script language="javascript" src="../js/br/Loans/frmAccountInsurance.js"> </script>
    
</head>

<body onload="fnPageLoad()" onunload="fnPageUnLoad()">
    <form id="frmInsurance" runat="server">
        <telerik:RadScriptManager ID="RadScriptManager1" runat="server" />
        <telerik:RadStyleSheetManager ID="RadStyleSheetManager1" runat="server" />
        <telerik:RadWindowManager ShowOnTopWhenMaximized="false" Modal="true" Overlay="true" Skin="Office2007"
            Behaviors="Close,Maximize,Move,Resize"
            ID="RadWindowManager1" runat="server" EnableShadow="true">
        </telerik:RadWindowManager>
    <div>
        <asp:HiddenField ID="hdnOurBranchID" runat="server" />
        <asp:HiddenField ID="hdnAccountID" runat="server" />
        <asp:HiddenField ID="hdnLoanSeries" runat="server" />
        <asp:HiddenField ID="hdnAccountStatusID" runat="server" />
        <asp:HiddenField ID="hdnEditMode" runat="server" />
        <asp:HiddenField ID="hdnUpdateCount" runat="server" />
        <asp:HiddenField ID="hdnIsSupervised" runat="server" Value = "0"/>
        <asp:HiddenField ID="hdnEventID" runat="server"/>
        <asp:HiddenField ID="hdnSVUpdateCount" runat="server"/>
        <asp:HiddenField ID="hdnEditOperator" runat="server"/>
    </div>
    <div style="visibility:hidden;position:absolute;z-index:-1;left:50px;top:50px">
    <igsch:WebDateChooser ID="WebGridDate" runat="server">
    </igsch:WebDateChooser>
</div>
    <div id="MainDiv">
       <table id="tInsurance" class="DataTable" border="0" cellpadding="1" cellspacing="0" style="width:100%; vertical-align:top; text-align:left;" >
            <tr> 
                 <td style="width:85%;" valign="top"> 
                    <table id="tInsuranceInner" border="0" cellpadding="1" cellspacing="0" style="width:100%;  vertical-align:top; padding-left:5px; padding-right:5px;">
                        <tr> 
                            <td style="height:4px;" > </td>
                        </tr>
                        <tr>
                            <td style="width:100%;" align="left" valign="top">
                                <table style="width:100%;  text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                     <tr>
                                        <td style="width:25%;"></td>
                                        <td style="width:18%;"></td>
                                        <td style="width:18%;"></td>
                                        <td style="width:18%;"></td>
                                        <td style="width:21%;"></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblPolicyNo" runat="server" Text="<%$ Resources:BRLabel,lblPolicyNo%>" CssClass="Mandatory"></asp:Label></td>
                                        <td >
                                            <igtxt:WebTextEdit ID="txtPolicyNo" runat="server" CssClass="TextBoxAlgnRgt" Width="97%" MaxLength="25" >
                                            <ClientSideEvents KeyPress="fnAlphaNumKeyPressed" KeyDown="fnKeydown"/>
                                            </igtxt:WebTextEdit>
                                        </td>
                                        <td align="left" style="padding-left:6px;"><img src="../Images/CS_Find.gif"  onclick="f2Search(event)"  style="cursor:hand;cursor:pointer"/></td>
                                    </tr>
                                 
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblPolicyDate" runat="server" Text="<%$ Resources:BRLabel,lblPolicyDate%>" CssClass="Mandatory"></asp:Label></td>
                                        <td >
                                             <igsch:WebDateChooser ID="txtPolicyDate" runat="server" BackColor="white" CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js"
                                                JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js"
                                                Width="99%" NullDateLabel="" Value="" CssClass="ComboBox"  AllowNull="True"   MinDate="1/1/1900" MaxDate="12/31/2050"> 
                                                <CalendarLayout MaxDate="" cellpadding="1"  NextMonthText="&gt; " PrevMonthText=" &lt;"   >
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
                                    </tr>
                           
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblInsuranceTypeID" runat="server" Text="<%$ Resources:BRLabel,lblInsuranceType%>" CssClass="Mandatory"></asp:Label></td>
                                        <td >
                                            <asp:DropDownList ID="cboInsuranceTypeID" runat="server" Width="99%" CssClass="ComboBox"> 
                                                <asp:ListItem> </asp:ListItem>
                                            </asp:DropDownList>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblInsuranceID" runat="server" Text="<%$ Resources:BRLabel,lblCompanyID%>" CssClass="Mandatory"></asp:Label></td>
                                        <td colspan="4">
                                             <BRtxtCnt:BRIDDescription ID="txtInsuranceID" runat="server" Width="100%" MaxLength="10" validationType="AlphaNumeric" ControlType="InsuranceID">
                                            </BRtxtCnt:BRIDDescription>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblPolicyExpiryDate" runat="server" Text="<%$ Resources:BRLabel,lblMaturityDate %>" CssClass="Mandatory"></asp:Label></td>
                                        <td >
                                             <igsch:WebDateChooser ID="txtPolicyExpiryDate" runat="server" BackColor="white" CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js"
                                                JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js"
                                                Width="99%" NullDateLabel="" Value="" CssClass="ComboBox"  AllowNull="True"   MinDate="1/1/1900" MaxDate="12/31/2050" >
                                                <CalendarLayout MaxDate="" cellpadding="1"  NextMonthText="&gt; " PrevMonthText=" &lt;"   >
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
                                    </tr>
                               
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblPolicyAmount" runat="server" Text="<%$ Resources:BRLabel,lblPolicyAmount%>" CssClass="Mandatory"></asp:Label></td>
                                        <td >
                                            <igtxt:WebCurrencyEdit ID="txtPolicyAmount" CssClass="TextBox" runat="server" Width=97% MaxLength="15" MinDecimalPlaces="two" EnableViewState="false" Enabled="false" ToolTip="Policy Amount" HorizontalAlign="Right" >
                                           <ClientSideEvents KeyDown="fnRejected" KeyPress="fnRestrictDecimalsAmount" />
                                           </igtxt:WebCurrencyEdit>
                                        </td>
                                    </tr>
                          
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblPremiumType" runat="server" Text="<%$ Resources:BRLabel,lblPremiumType %>" CssClass="Mandatory"></asp:Label></td>
                                        <td >
                                             <asp:DropDownList ID="cboPremiumType" runat="server" Width="99%" CssClass="ComboBox"> 
                                             </asp:DropDownList>
                                        </td>
                                    </tr>
                                 
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblPremiumFrequency" runat="server" Text="<%$ Resources:BRLabel,lblPremiumFrequency %>" CssClass="CondMandatory"></asp:Label></td>
                                        <td >
                                             <asp:DropDownList ID="cboPremiumFrquency" runat="server" Width="99%" CssClass="ComboBox"> 
                                                <asp:ListItem> </asp:ListItem>
                                            </asp:DropDownList>
                                        </td>
                                    </tr>
                          
                                     <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblPremiumAmount" runat="server" Text="<%$ Resources:BRLabel,lblPremiumAmount %>" CssClass="Mandatory"></asp:Label></td>
                                        <td >
                                            <igtxt:WebCurrencyEdit ID="txtPremiumAmount" CssClass="TextBox" runat="server" Width=97% MaxLength="15" MinDecimalPlaces="two" EnableViewState="false" Enabled="false" ToolTip="Premium Amount" HorizontalAlign="Right" >
                                           <ClientSideEvents KeyDown="fnRejected"  KeyPress="fnRestrictDecimalsAmount"/>
                                           </igtxt:WebCurrencyEdit>
                                       </td>
                                    </tr>
                            
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblLastPremiumPaidDate" runat="server" Text="<%$ Resources:BRLabel,lblLastPremiumPaidDate %>" CssClass="Mandatory"></asp:Label></td>
                                        <td >
                                            <igsch:WebDateChooser ID="txtLastPremiumPaidDate" BackColor="white" runat="server" CalendarJavaScriptFileName="../ig_common/20052/scripts/ig_calendar.js"
                                                JavaScriptFileName="../ig_common/20052/scripts/ig_webdropdown.js"
                                                Width="99%" NullDateLabel="" Value="" CssClass="ComboBox"  AllowNull="True"   MinDate="1/1/1900" MaxDate="12/31/2050" >
                                                <CalendarLayout MaxDate="" cellpadding="1"  NextMonthText="&gt; " PrevMonthText=" &lt;"   >
                                                    <CalendarStyle CssClass="CalendarLayoutStyle" BorderWidth="0px" />
                                                    <DayHeaderStyle CssClass="CalendarDayHeaderStyle" Cursor="Text" />
                                                    <FooterStyle CssClass="CalendarFooterStyle" />
                                                    <OtherMonthDayStyle CssClass="CalendarOtherMonthDayStyle" />
                                                    <DayStyle CssClass="CalendarDayStyle" />
                                                    <TitleStyle CssClass="CalendarMainHeading" />
                                                    <SelectedDayStyle CssClass="CalendarSelectedDayStyle" />
                                                    <TodayDayStyle />
                                                </CalendarLayout>
                                                 <ClientSideEvents OnBlur="FrequencyValue"/>
                                            </igsch:WebDateChooser>
                                        </td>
                                    </tr>
                   
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblNextPremiumDueDate" runat="server" Text="<%$ Resources:BRLabel,lblNextPremiumDate %>" CssClass="Label"></asp:Label></td>
                                        <td>
                                            <asp:TextBox ID="txtNextPremiumDueDate" runat="server" CssClass="TextBox" Font-Names="Arial" Font-Size="12px" TextMode="SingleLine" ReadOnly="true" TabIndex="11" Width="97%"></asp:TextBox>
                                        </td>
                                    </tr>
            
                                    <tr>
                                        <td></td>
                                        <td align="center" colspan="2"><asp:Label ID="lblName" runat="server" Text="<%$ Resources:BRLabel,lblName%>" CssClass="Label"></asp:Label></td>
                                        <td align="center"><asp:Label ID="lblRelation" runat="server" Text="Relation" CssClass="Label"></asp:Label></td>
                                        <td align="center"><asp:Label ID="lblShare" runat="server" Text="Share" CssClass="Label"></asp:Label></td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign"><asp:Label ID="lblNominee1" runat="server" Text="<%$ Resources:BRLabel,lblNominee1%>" CssClass="Label"></asp:Label></td>
                                        <td colspan="2">
                                        <igtxt:WebTextEdit ID="txtNominee1" runat="server" CssClass="TextBox" Width="95%" MaxLength="100">
                                            <ClientSideEvents TextChanged="fnTextChangedNominee1"/>
                                        </igtxt:WebTextEdit>
                                        </td>
                                        <td >
                                            <asp:DropDownList ID="cboRelationID1" runat="server" Width="95%" CssClass="ComboBox"> 
                                                <asp:ListItem> </asp:ListItem>
                                            </asp:DropDownList>
                                        </td>
                                        <td>
                                         <igtxt:WebTextEdit  ID="txtShare1" runat="server"  MaxLength="3"  Width="95%" CssClass="TextBox" HorizontalAlign="Right" EnableViewState="False" >
                                            <ClientSideEvents KeyDown="fnPointReject"  />
                                        </igtxt:WebTextEdit>
                                        <%--<asp:TextBox ID="txtShare1" runat="server" CssClass="TextBox" Width="74%" MaxLength="255"></asp:TextBox>--%></td>
                                    </tr>
                            
                                    <tr>
                                        <td class="tdAlign"><asp:Label ID="lblNominee2" runat="server" Text="2" CssClass="Label"></asp:Label></td>
                                        <td colspan="2">
                                        <igtxt:WebTextEdit ID="txtNominee2" runat="server" CssClass="TextBox" Width="95%" MaxLength="100">
                                            <ClientSideEvents TextChanged="fnTextChangedNominee2"/>
                                        </igtxt:WebTextEdit>
                                        </td>
                                        <td >
                                            <asp:DropDownList ID="cboRelationID2" runat="server" Width="95%" CssClass="ComboBox"> 
                                                <asp:ListItem> </asp:ListItem>
                                            </asp:DropDownList>
                                        </td>
                                        <td>
                                        <igtxt:WebTextEdit  ID="txtShare2" runat="server"  MaxLength="3"  Width="95%" CssClass="TextBox" HorizontalAlign="Right" EnableViewState="False" >
                                            <ClientSideEvents KeyDown="fnPointReject" />
                                        </igtxt:WebTextEdit>
                                       <%-- <asp:TextBox ID="txtShare2" runat="server" CssClass="TextBox" Width="74%" MaxLength="255"></asp:TextBox>--%>
                                        </td>
                                    </tr>
                              
                                    <tr>
                                        <td class="tdAlign"><asp:Label ID="lblNominee3" runat="server" Text=" 3" CssClass="Label"></asp:Label></td>
                                        <td colspan="2">
                                        <igtxt:WebTextEdit ID="txtNominee3" runat="server" CssClass="TextBox" Width="95%" MaxLength="100">
                                            <ClientSideEvents TextChanged="fnTextChangedNominee3"/>
                                        </igtxt:WebTextEdit></td>
                                        <td >
                                            <asp:DropDownList ID="cboRelationID3" runat="server" Width="95%" CssClass="ComboBox"> 
                                                <asp:ListItem> </asp:ListItem>
                                            </asp:DropDownList>
                                        </td>
                                        <td>
                                         <igtxt:WebTextEdit  ID="txtShare3" runat="server"  MaxLength="3"  Width="95%" CssClass="TextBox" HorizontalAlign="Right" EnableViewState="False" >
                                         <ClientSideEvents KeyDown="fnPointReject" />
                                        </igtxt:WebTextEdit>
                                        <%--<asp:TextBox ID="txtShare3" runat="server" CssClass="TextBox" Width="74%" MaxLength="255"></asp:TextBox>--%>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td class="tdAlign" ><asp:Label ID="lblRemarks" runat="server" Text="<%$ Resources:BRLabel,lblRemarks%>" CssClass="Label"></asp:Label></td>
                                        <td colspan="4">
                                        <asp:TextBox ID="txtRemarks" runat="server" CssClass="TextBox" TextMode="MultiLine" Width="94%" MaxLength="255"></asp:TextBox></td>
                                    </tr>
                                  
                                </table>
                            </td>
                        </tr>
                        
                        <tr>
                            <td style="width:100%;" align="left" valign="top">
                                <table id="tBehindTheScene"  style="width:100%; text-align:left;" border="0" cellpadding="1" cellspacing="0" class="DataTable">
                                    <tr><td class="DataTableTitle" colspan="5"><asp:Label ID="lblBHS" runat="server" Text="<%$ Resources:BRLabel,lblBHS %>"></asp:Label></td></tr>
                                    <tr>
                                        <td style="width:25%;"></td>
                                        <td style="width:10%;"></td>
                                        <td style="width:15%;"></td>
                                        <td style="width:25%;"></td>
                                        <td style="width:25%;"></td>
                                    </tr>
                                                                        
                                     <tr>
                                        <td class="tdAlign"><asp:Label ID="lblLoanAmount" runat="server" Text="<%$ Resources:BRLabel,lblLoanAmount%>" CssClass="Label"></asp:Label></td>
                                        <td colspan="2">
                                            <igtxt:WebCurrencyEdit  ID="txtLoanAmount" runat="server" CssClass="TextBox" Width="94%" HorizontalAlign="Right" MaxLength="12"  MinDecimalPlaces="two" ReadOnly="true">
                                            </igtxt:WebCurrencyEdit>
                                        </td>
                                        <td class="tdAlign"><asp:Label ID="lblTotalPolicyAmount" runat="server" Text="<%$ Resources:BRLabel,lblTotalPolicyAmount %>" CssClass="Label"></asp:Label></td>
                                        <td>
                                            <igtxt:WebCurrencyEdit  ID="txtTotalPolicyAmount" runat="server" CssClass="TextBox" Width="94%" HorizontalAlign="Right" MaxLength="12"  MinDecimalPlaces="two" ReadOnly="true">
                                            </igtxt:WebCurrencyEdit>
                                        </td>
                                    </tr> 
                                    

                                    <tr><td style="height:1px; background-color:Gray;" colspan="5"></td></tr>
                                    
                                    <tr>
                                        <td style="width:100%;" align="left" valign="top" colspan="5">
                                            <table id="Table1"  style="width:100%;  text-align:left;" border="0" cellpadding="1" cellspacing="0">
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
                                                    <td class="tdAlign" ><asp:Label ID="lblCreatedBy" runat="server" Text="<%$ Resources:BRLabel,lblCreatedBy%>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtCreatedBy" runat="server" CssClass="TextBox" Width="95%" MaxLength="1" ></asp:TextBox></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblModifiedBy" runat="server" Text="<%$ Resources:BRLabel,lblModifiedBy %>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtModifiedBy" runat="server" CssClass="TextBox" Width="95%" MaxLength="1" ></asp:TextBox></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblSupervisedBy" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedBy %>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtSupervisedBy" runat="server" CssClass="TextBox" Width="95%" MaxLength="1" ></asp:TextBox></td>
                                                </tr>
                                                <tr>
                                                    <td class="tdAlign" ><asp:Label ID="lblCreatedOn" runat="server" Text="<%$ Resources:BRLabel,lblCreatedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtCreatedOn" runat="server" CssClass="TextBox" Width="95%" MaxLength="1" ></asp:TextBox></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblModifiedOn" runat="server" Text="<%$ Resources:BRLabel,lblModifiedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtModifiedOn" runat="server" CssClass="TextBox" Width="95%" MaxLength="1" ></asp:TextBox></td>
                                                    <td class="tdAlign" ><asp:Label ID="lblSupervisedOn" runat="server" Text="<%$ Resources:BRLabel,lblSupervisedOn %>" CssClass="Label"></asp:Label></td>
                                                    <td ><asp:TextBox ID="txtSupervisedOn" runat="server" CssClass="TextBox" Width="95%" MaxLength="1" ></asp:TextBox></td>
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
                <td style="width:15%;" rowspan="2" valign="top" align="center" class="RgtSideTable"> 
                    <table id="tRgtSideButtons" style="width:100%; text-align:center;" border="0" cellpadding="3" cellspacing="0">
               
                        <tr valign="top">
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
                            <td style="width:100%; valign="bottom" align="center" colspan="2" >
                                <table id="tRgtSideButtonsBottom" style="width:100%; vertical-align:bottom; text-align:center;" border="0" cellpadding="3" cellspacing="0"  >
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnView" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled"> </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnAdd" type="button" class="Button"  runat="server" enableviewstate="false" disabled="disabled"> </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnEdit" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled" > </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnDelete" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled"> </button>
                                        </td>
                                    </tr>
                        
                                    <tr> 
                                        <td style="width:100%;" class="ButtonText" >
                                            <button id="btnSave" type="button" class="Button" runat="server" enableviewstate="false" disabled="disabled"> </button>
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
                                <img id="Prev" src="../Images/ButtonIcons/CS-Previous.gif" onclick="fnErrorNavi(-1)" style="cursor:hand; cursor:pointer; visibility:hidden;"/>
                            </td>
                            <td style="width:92%;" align="left">
                                <asp:Label ID="lblMessage" runat="server" EnableViewState="False" ForeColor="Red" CssClass="ErrMessage"></asp:Label>
                            </td>
                            <td style="width:4%;" align="center">
                                <img id="Next" src="../Images/ButtonIcons/CS-Next.gif" onclick="fnErrorNavi(1)" style="cursor:hand; cursor:pointer; visibility:hidden;"/>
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
