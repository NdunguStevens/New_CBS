# Collateral Search API - Backend Implementation Guide

## API Endpoint Required

### Endpoint Details
```
POST /api/collaterals/search
Content-Type: application/json
```

### Request Body
```json
{
  "ourBranchID": "0101",
  "collateralID": "0000000228001",
  "operatorID": "STEVE",
  "direction": 0,
  "description": "LAND",
  "operator": "like"
}
```

### Request Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `ourBranchID` | string | Yes | Branch ID from main form |
| `collateralID` | string | No | Collateral ID filter |
| `operatorID` | string | Yes | Current user's operator ID |
| `direction` | integer | Yes | 0=search, 1=next, -1=previous |
| `description` | string | No | Description filter |
| `operator` | string | No | Filter operator: "like", "equals", "startswith" |

---

## Stored Procedure Call

### Basic Call
```sql
EXEC p_GetCollaterals 
  @OurBranchID = N'0101',
  @CollateralID = N'0000000228001',
  @OperatorID = N'STEVE',
  @Direction = 0
```

### With Filtering (Implementation Needed)
If the stored procedure doesn't support LIKE/Equals/StartsWith operators directly, you'll need to:

1. **Call the stored procedure** to get all records
2. **Filter in backend** based on operator
3. **Return filtered results**

```csharp
// Example C# implementation
public async Task<List<Collateral>> SearchCollaterals(SearchRequest request)
{
    // Step 1: Call stored procedure
    var results = await _dbContext.p_GetCollaterals(
        request.OurBranchID,
        request.CollateralID,
        request.OperatorID,
        request.Direction
    ).ToListAsync();
    
    // Step 2: Apply filtering based on operator
    if (!string.IsNullOrEmpty(request.Description))
    {
        results = request.Operator switch
        {
            "like" => results.Where(c => 
                c.Description.Contains(request.Description, 
                StringComparison.OrdinalIgnoreCase)).ToList(),
            
            "equals" => results.Where(c => 
                c.Description.Equals(request.Description, 
                StringComparison.OrdinalIgnoreCase)).ToList(),
            
            "startswith" => results.Where(c => 
                c.Description.StartsWith(request.Description, 
                StringComparison.OrdinalIgnoreCase)).ToList(),
            
            _ => results
        };
    }
    
    return results;
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "results": [
    {
      "collateralID": "0000000228001",
      "description": "LAND 1 ACRE : Place identification number (RT56960465)",
      "ownerClientID": "0000000228",
      "collateralTypeID": "01"
    },
    {
      "collateralID": "0000000229002",
      "description": "VEHICLE Toyota Hilux KCB 123X",
      "ownerClientID": "0000000229",
      "collateralTypeID": "02"
    }
  ],
  "total": 2
}
```

### Error Response
```json
{
  "success": false,
  "error": "Failed to retrieve collaterals",
  "message": "Database connection timeout"
}
```

---

## Full Collateral Details Endpoint

### Endpoint
```
GET /api/collaterals/{collateralId}
```

### Query Parameters
- `branchId` - Branch ID
- `operatorId` - Operator ID

### Example Call
```
GET /api/collaterals/0000000228001?branchId=0101&operatorId=STEVE
```

### Response
```json
{
  "success": true,
  "collateral": {
    "collateralID": "0000000228001",
    "description": "LAND 1 ACRE : Place identification number (RT56960465)",
    "ownerClientID": "0000000228",
    "collateralType": "01",
    "collateralTypeName": "Land",
    "lodgedDate": "2024-01-15",
    "buyingDate": "2023-06-10",
    "insured": true,
    "collateralAge": 1,
    "natureOfCharge": "fixed",
    "remarks": "Prime location in Westlands",
    "collateralValue": 5000000.00,
    "currencyId": "KES",
    "usedCollateralValue": 2500000.00,
    "valueType": "Market",
    "status": "Active",
    "withdrawnDate": null,
    "withdrawnReason": null,
    "createdBy": "JOHN",
    "createdOn": "2024-01-15 10:30:00",
    "modifiedBy": null,
    "modifiedOn": null,
    "supervisedBy": "MANAGER",
    "supervisedOn": "2024-01-15 14:00:00"
  }
}
```

---

## Sample Controller (C# ASP.NET)

```csharp
[ApiController]
[Route("api/collaterals")]
public class CollateralController : ControllerBase
{
    private readonly ICollateralService _collateralService;
    
    public CollateralController(ICollateralService collateralService)
    {
        _collateralService = collateralService;
    }
    
    [HttpPost("search")]
    public async Task<IActionResult> SearchCollaterals([FromBody] CollateralSearchRequest request)
    {
        try
        {
            var results = await _collateralService.SearchCollaterals(request);
            
            return Ok(new
            {
                success = true,
                results = results,
                total = results.Count
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error searching collaterals");
            
            return StatusCode(500, new
            {
                success = false,
                error = "Failed to retrieve collaterals",
                message = ex.Message
            });
        }
    }
    
    [HttpGet("{collateralId}")]
    public async Task<IActionResult> GetCollateral(
        string collateralId,
        [FromQuery] string branchId,
        [FromQuery] string operatorId)
    {
        try
        {
            var collateral = await _collateralService.GetCollateralDetails(
                collateralId, 
                branchId, 
                operatorId
            );
            
            if (collateral == null)
            {
                return NotFound(new
                {
                    success = false,
                    error = "Collateral not found"
                });
            }
            
            return Ok(new
            {
                success = true,
                collateral = collateral
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving collateral details");
            
            return StatusCode(500, new
            {
                success = false,
                error = "Failed to retrieve collateral details",
                message = ex.Message
            });
        }
    }
}
```

---

## Sample Service Layer (C#)

```csharp
public interface ICollateralService
{
    Task<List<CollateralSearchResult>> SearchCollaterals(CollateralSearchRequest request);
    Task<CollateralDetail> GetCollateralDetails(string collateralId, string branchId, string operatorId);
}

public class CollateralService : ICollateralService
{
    private readonly AppDbContext _dbContext;
    
    public CollateralService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }
    
    public async Task<List<CollateralSearchResult>> SearchCollaterals(CollateralSearchRequest request)
    {
        // Call stored procedure
        var results = await _dbContext.Database
            .SqlQueryRaw<CollateralSearchResult>(
                "EXEC p_GetCollaterals @OurBranchID, @CollateralID, @OperatorID, @Direction",
                new SqlParameter("@OurBranchID", request.OurBranchID),
                new SqlParameter("@CollateralID", request.CollateralID ?? (object)DBNull.Value),
                new SqlParameter("@OperatorID", request.OperatorID),
                new SqlParameter("@Direction", request.Direction)
            )
            .ToListAsync();
        
        // Apply additional filtering
        if (!string.IsNullOrEmpty(request.Description))
        {
            results = ApplyDescriptionFilter(results, request.Description, request.Operator);
        }
        
        return results;
    }
    
    public async Task<CollateralDetail> GetCollateralDetails(
        string collateralId, 
        string branchId, 
        string operatorId)
    {
        var result = await _dbContext.Database
            .SqlQueryRaw<CollateralDetail>(
                "EXEC p_GetCollaterals @OurBranchID, @CollateralID, @OperatorID, @Direction",
                new SqlParameter("@OurBranchID", branchId),
                new SqlParameter("@CollateralID", collateralId),
                new SqlParameter("@OperatorID", operatorId),
                new SqlParameter("@Direction", 0)
            )
            .FirstOrDefaultAsync();
        
        return result;
    }
    
    private List<CollateralSearchResult> ApplyDescriptionFilter(
        List<CollateralSearchResult> results,
        string description,
        string filterOperator)
    {
        return filterOperator switch
        {
            "like" => results.Where(c => 
                c.Description.Contains(description, StringComparison.OrdinalIgnoreCase))
                .ToList(),
                
            "equals" => results.Where(c => 
                c.Description.Equals(description, StringComparison.OrdinalIgnoreCase))
                .ToList(),
                
            "startswith" => results.Where(c => 
                c.Description.StartsWith(description, StringComparison.OrdinalIgnoreCase))
                .ToList(),
                
            _ => results
        };
    }
}
```

---

## Data Models

```csharp
public class CollateralSearchRequest
{
    public string OurBranchID { get; set; }
    public string CollateralID { get; set; }
    public string OperatorID { get; set; }
    public int Direction { get; set; }
    public string Description { get; set; }
    public string Operator { get; set; } = "like"; // like, equals, startswith
}

public class CollateralSearchResult
{
    public string CollateralID { get; set; }
    public string Description { get; set; }
    public string OwnerClientID { get; set; }
    public string CollateralTypeID { get; set; }
}

public class CollateralDetail
{
    // Basic Info
    public string CollateralID { get; set; }
    public string Description { get; set; }
    public string OwnerClientID { get; set; }
    public string CollateralType { get; set; }
    public string CollateralTypeName { get; set; }
    
    // Dates
    public DateTime? LodgedDate { get; set; }
    public DateTime? BuyingDate { get; set; }
    public DateTime? WithdrawnDate { get; set; }
    
    // Properties
    public bool Insured { get; set; }
    public int? CollateralAge { get; set; }
    public string NatureOfCharge { get; set; }
    public string Remarks { get; set; }
    
    // Financial
    public decimal CollateralValue { get; set; }
    public string CurrencyId { get; set; }
    public decimal UsedCollateralValue { get; set; }
    public string ValueType { get; set; }
    
    // Status
    public string Status { get; set; }
    public string WithdrawnReason { get; set; }
    
    // Audit
    public string CreatedBy { get; set; }
    public DateTime? CreatedOn { get; set; }
    public string ModifiedBy { get; set; }
    public DateTime? ModifiedOn { get; set; }
    public string SupervisedBy { get; set; }
    public DateTime? SupervisedOn { get; set; }
}
```

---

## Testing the API

### Using Postman/Thunder Client

#### Test Search
```
POST http://localhost:5000/api/collaterals/search
Content-Type: application/json

{
  "ourBranchID": "0101",
  "collateralID": "228",
  "operatorID": "STEVE",
  "direction": 0,
  "description": "LAND",
  "operator": "like"
}
```

#### Test Get Details
```
GET http://localhost:5000/api/collaterals/0000000228001?branchId=0101&operatorId=STEVE
```

### Using cURL
```bash
# Search
curl -X POST http://localhost:5000/api/collaterals/search \
  -H "Content-Type: application/json" \
  -d '{
    "ourBranchID": "0101",
    "collateralID": "228",
    "operatorID": "STEVE",
    "direction": 0,
    "description": "LAND",
    "operator": "like"
  }'

# Get Details
curl http://localhost:5000/api/collaterals/0000000228001?branchId=0101&operatorId=STEVE
```

---

## CORS Configuration (if needed)

If frontend and backend are on different domains:

```csharp
// In Startup.cs or Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:8086")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// In middleware
app.UseCors("AllowFrontend");
```

---

## Security Considerations

1. **Authentication**: Add JWT token validation
2. **Authorization**: Check user permissions
3. **Input Validation**: Sanitize search inputs
4. **SQL Injection**: Use parameterized queries
5. **Rate Limiting**: Prevent abuse

```csharp
[Authorize]
[HttpPost("search")]
public async Task<IActionResult> SearchCollaterals([FromBody] CollateralSearchRequest request)
{
    // Validate input
    if (string.IsNullOrEmpty(request.OurBranchID))
    {
        return BadRequest("Branch ID is required");
    }
    
    // Check permissions
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    if (!await _authService.CanAccessBranch(userId, request.OurBranchID))
    {
        return Forbid();
    }
    
    // Continue with search...
}
```

---

## Summary

**Required Backend Work:**
1. ✅ Create POST `/api/collaterals/search` endpoint
2. ✅ Create GET `/api/collaterals/{id}` endpoint
3. ✅ Map to `p_GetCollaterals` stored procedure
4. ✅ Implement filter logic (like/equals/startswith)
5. ✅ Return proper JSON responses
6. ✅ Add error handling
7. ✅ Configure CORS if needed
8. ✅ Add authentication/authorization

**Testing Steps:**
1. Test with Postman/cURL
2. Verify stored procedure calls
3. Test filter operators
4. Test error cases
5. Connect to frontend
6. Test end-to-end flow
