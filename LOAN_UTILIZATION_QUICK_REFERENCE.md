# Loan Utilization - Quick Implementation Reference

## 📂 File Locations
- **Service:** `public/assets/js/services/loans/loanUtilizationService.js`
- **UI Logic:** `public/assets/js/pages/loans/loan-maintenance/dataentry/loan-utilization.js`
- **HTML:** `public/modules/loans/loan-maintenance/dataentry/loan-utilization.html`
- **Parent:** `public/modules/loans/loan-maintenance/loan-maintenance.html`

## 🔧 Quick Test Checklist

### Basic Load Test
```javascript
// Open browser console and test:
console.log(LoanUtilizationService); // Should show 4 methods
console.log(window.LoanUtilizationService); // Should exist in parent
```

### Test Service Methods
```javascript
// Test getLoanUtilization
LoanUtilizationService.getLoanUtilization({
  OurBranchID: '0101',
  AccountID: 'ACC001',
  OperatorID: 'web_portal'
}).then(r => console.log(r));

// Test getCodeValues
LoanUtilizationService.getCodeValues({
  CodeID: 'UtilizeTypeID',
  OurBranchID: '0101',
  OperatorID: 'web_portal'
}).then(r => console.log(r));
```

## 🎯 Key Implementation Points

### 1. Dropdown Population
**File:** `loan-utilization.js` lines 264-295
```javascript
async function loadUtilizationTypes() {
  const response = await LoanUtilizationService.getCodeValues({
    CodeID: 'UtilizeTypeID',
    OurBranchID: state.parentData?.OurBranchID,
    OperatorID: getOperatorId()
  });
  // Populates #UtilizationType select element
}
```

### 2. Officer Search
**File:** `loan-utilization.js` lines 372-416
```javascript
async function openOfficerSearch() {
  // Prompts for officer ID
  // Calls searchOfficers() with ReportingBranchID filter
  // Stores in state.officerMap[officerID] = officerName
  // Sets VerifiedBy field
}
```

### 3. Data Save Flow
**File:** `loan-utilization.js` lines 493-525
```javascript
async function onSaveClick() {
  const response = await LoanUtilizationService.saveLoanUtilization({
    OurBranchID: state.parentData.OurBranchID,
    AccountID: state.parentData.AccountID,
    LoanSeries: state.parentData.LoanSeries,
    OperatedBy: getOperatorId(),
    records: state.rows
  });
}
```

## 🐛 Debugging Tips

### Service Not Loading
- Check: Script loaded in loan-maintenance.html
- Verify: LoanUtilizationService object exists in window
- Console: `window.LoanUtilizationService`

### Dropdown Not Populating
- Check: getCodeValues() called during init
- Verify: UtilizeTypeID code table exists in DB
- Debug: Check console logs for getCodeValues response

### Officer Search Not Working
- Check: ActiveOfficerID table populated
- Verify: searchOfficers() returns valid results
- Debug: Check network request in DevTools

### Grid Not Displaying
- Check: loadData() called
- Verify: Details02 array populated from p_GetLoanUtilization
- Debug: Check state.rows array contents

## 📋 Procedure Parameters

### p_GetLoanUtilization
```sql
@OurBranchID varchar(10),
@AccountID varchar(20),
@OperatorID varchar(50)
```
**Returns:** Details01 (account), Details02 (records)

### p_AddEditLoanUtilization
```sql
@OurBranchID varchar(10),
@LoanSeries int,
@OperatedBy varchar(50),
@OperatedOn datetime,
@SupervisedBy varchar(50),
@UpdateCount int,
@DetailRecords xml  -- <dt_LoanUtilization>...</dt_LoanUtilization>
```

### p_GetSearchResult
```sql
@TableID varchar(50) -- 'UtilizeTypeID' or 'ActiveOfficerID'
@AdvFilterString varchar(max) -- 'ReportingBranchID=''0101'''
@OurBranchID varchar(10)
@OperatorID varchar(50)
@SearchKey varchar(100)
```

## ✅ Deployment Checklist

- [ ] All 4 files deployed to correct locations
- [ ] Service script included in loan-maintenance.html
- [ ] CoreApi and AuthService available
- [ ] Database procedures exist and tested
- [ ] UtilizeTypeID code table populated
- [ ] ActiveOfficerID table populated
- [ ] Test with sample Loan Maintenance record
- [ ] Verify all CRUD operations
- [ ] Test officer search
- [ ] Verify dropdown population
- [ ] Test save to database

## 🔗 Related Files
- legalRemarksService.js (similar pattern)
- groupReversalService.js (similar pattern)
- groupAllocationService.js (similar pattern)

## 💡 Notes
- All API calls use CoreApi.makeRequestEnvelope() + post()
- Officer names cached to avoid duplicate lookups
- Form validation required before save
- Auto-increment SL numbers based on existing records
- XML special characters escaped in descriptions
- Supports multiple records in single session before save

---
**Last Generated:** Today
**Status:** Complete and Ready for Testing
