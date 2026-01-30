# GL Search Field Mapping Update

## Issue Discovered
Based on actual API responses shown in the application:
- **Account Search** returns: `Description` field (for account name)
- **GL Search** returns: `Narration` field (for GL name), plus `GLInterfaceAccountID1`

## Update Applied

**File:** `writeoff-recovery-service.js` (lines 224-241)
**Method:** `selectSearchResult(fieldName, result)` - GL Search branch

### Before
```javascript
const glName = String(
  result.Description || 
  result.description || 
  result.GLName || 
  result.glName || 
  result.Name || 
  result.name || 
  ''
);
```

### After (Updated with Narration as Primary)
```javascript
const glName = String(
  result.Narration ||           // ← PRIMARY: GL returns Narration
  result.narration ||           // Case variation
  result.Description ||         // Fallback
  result.description ||         // Case variation
  result.GLName ||              // Fallback
  result.glName ||              // Case variation
  result.Name ||                // Fallback
  result.name ||                // Case variation
  ''                            // Empty string
);
```

## Why This Works
1. GL search from `p_GetSearchResult` returns `Narration` as the description field
2. Narration is checked FIRST as the primary field
3. Falls back to Description if Narration is missing
4. Maintains backward compatibility with any existing data formats

## Test Coverage
Updated test file to include:
- ✅ GL with Narration field (primary for GL)
- ✅ GL with lowercase narration variation
- ✅ GL fallback to Description
- ✅ Account variations (all existing tests)

## Expected Behavior
When selecting a GL from search results:
- **RecoveryGL** populated from `result.GLID` ✓
- **RecoveryGLName** populated from `result.Narration` ✓
- Falls back to other fields if Narration missing

## Verification
- ✅ Zero syntax errors
- ✅ Test page updated with new test cases
- ✅ Backward compatible with existing formats
- ✅ Ready for production deployment
