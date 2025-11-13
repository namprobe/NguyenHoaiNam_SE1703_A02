# Global Exception Handling & Validation

## Overview
This document describes the global exception handling and validation infrastructure for the FU News Management System API.

## Components

### 1. ValidationFilter
**Location:** `FUNewsManagementSystem.API/Attributes/ValidationFilter.cs`

**Purpose:** Automatically validates model state and action arguments before controller actions execute.

**Features:**
- ✅ Validates ModelState automatically
- ✅ Collects all validation error messages
- ✅ Checks for null action arguments
- ✅ Throws `ArgumentException` with detailed error messages

**Usage:**
```csharp
// Applied globally in ServiceConfiguration.cs
services.AddControllers(options =>
{
    options.Filters.Add<ValidationFilter>();
});
```

**Example Response:**
```json
{
  "isSuccess": false,
  "message": "Email is required; Password must be at least 6 characters",
  "statusCode": "BadRequest"
}
```

### 2. GlobalExceptionHandlingMiddleware
**Location:** `FUNewsManagementSystem.API/Middlewares/GlobalExceptionHandlingMiddleware.cs`

**Purpose:** Centralized exception handling for the entire API.

**Features:**
- ✅ Catches all unhandled exceptions
- ✅ Logs detailed error information
- ✅ Returns consistent ApiResult format
- ✅ Handles 401/403 responses automatically
- ✅ Prevents sensitive information leakage in production

**Exception Classification:**
| Exception Type | StatusCode | HTTP Code |
|---------------|------------|-----------|
| `UnauthorizedAccessException` | `Unauthorized` | 401 |
| `ArgumentException` | `BadRequest` | 400 |
| `KeyNotFoundException` | `NotFound` | 404 |
| `InvalidOperationException` | `BadRequest` | 400 |
| All others | `InternalServerError` | 500 |

**Security Features:**
- 🔒 For 500 errors, only generic messages are returned (no exception details)
- 🔒 For 4xx errors, exception messages are included
- 🔒 Full exception details logged but never exposed to clients

**Usage:**
```csharp
// Applied in Program.cs - MUST be first middleware
app.UseGlobalExceptionHandling();
```

## Error Response Format

All errors return the same `ApiResult` format:

```json
{
  "message": "Error message here",
  "statusCode": "StatusCodeEnum"
}
```

**Note:** `isSuccess` is `[JsonIgnore]`, so it's not serialized.

## StatusCode Enum

```csharp
public enum StatusCode
{
    // 2xx Success
    OK = 200,
    Created = 201,
    Accepted = 202,
    NoContent = 204,
    
    // 4xx Client Errors
    BadRequest = 400,
    Unauthorized = 401,
    Forbidden = 403,
    NotFound = 404,
    
    // 5xx Server Errors
    InternalServerError = 500
}
```

## Default Error Messages

```csharp
StatusCode.BadRequest => "Missing or invalid input"
StatusCode.Unauthorized => "Authentication required or token invalid"
StatusCode.Forbidden => "Permission denied"
StatusCode.NotFound => "Resource not found"
StatusCode.InternalServerError => "Internal server error occurred"
```

## Usage Examples

### In Controllers

```csharp
[HttpPost]
public async Task<IActionResult> CreateNews([FromBody] CreateNewsDto dto)
{
    // ValidationFilter automatically validates ModelState
    // No need for manual ModelState.IsValid check
    
    var result = await _newsService.CreateNewsAsync(dto);
    return StatusCode(result.GetHttpStatusCode(), result);
}
```

### In Services

```csharp
public async Task<ApiResult<News>> GetNewsByIdAsync(int id)
{
    var news = await _repository.GetByIdAsync(id);
    
    if (news == null)
    {
        // Will be caught by GlobalExceptionHandlingMiddleware
        // Returns 404 with "Resource not found" message
        throw new KeyNotFoundException($"News with ID {id} not found");
    }
    
    return ApiResult<News>.Success(news, "News retrieved successfully");
}

public async Task<ApiResult> DeleteNewsAsync(int id)
{
    var news = await _repository.GetByIdAsync(id);
    
    if (news == null)
    {
        // Custom error message
        return ApiResult.Failure(
            StatusCode.NotFound, 
            $"News article with ID {id} does not exist"
        );
    }
    
    _repository.Delete(news);
    await _unitOfWork.SaveChangesAsync();
    
    return ApiResult.Success("News deleted successfully");
}
```

### Validation Example

```csharp
public class CreateNewsDto
{
    [Required(ErrorMessage = "Title is required")]
    [StringLength(200, ErrorMessage = "Title cannot exceed 200 characters")]
    public string Title { get; set; }
    
    [Required(ErrorMessage = "Content is required")]
    public string Content { get; set; }
    
    [Required(ErrorMessage = "CategoryID is required")]
    public int CategoryID { get; set; }
}
```

**Invalid Request:**
```json
POST /api/news
{
  "content": "Some content"
}
```

**Response (400 Bad Request):**
```json
{
  "message": "Title is required; CategoryID is required",
  "statusCode": "BadRequest"
}
```

## Logging

All exceptions are logged with full details:

```csharp
_logger.LogError(ex,
    "Unhandled exception occurred. " +
    "RequestPath: {RequestPath}, " +
    "Method: {Method}, " +
    "User: {User}, " +
    "Exception: {ExceptionType}, " +
    "Message: {Message}, " +
    "StackTrace: {StackTrace}",
    context.Request.Path,
    context.Request.Method,
    context.User?.Identity?.Name ?? "Anonymous",
    ex.GetType().Name,
    ex.Message,
    ex.StackTrace);
```

## Best Practices

1. **Use specific exception types** in your code:
   - `ArgumentException` for validation errors
   - `KeyNotFoundException` for missing resources
   - `UnauthorizedAccessException` for permission issues

2. **Let the middleware handle exceptions** - don't catch and return generic responses

3. **Use ApiResult.Failure()** for expected error scenarios

4. **Always provide meaningful error messages** for client errors (4xx)

5. **Never expose sensitive information** in error messages

## Pipeline Order

**CRITICAL:** Middleware order in `Program.cs`:

```csharp
app.UseGlobalExceptionHandling();  // ← MUST BE FIRST
app.UseSwaggerConfiguration(app.Environment);
app.UseHttpsRedirection();
app.UseCorsConfiguration();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
```

## Testing

### Test ValidationFilter
```bash
# Missing required fields
curl -X POST https://localhost:5214/api/news \
  -H "Content-Type: application/json" \
  -d '{}'

# Expected: 400 with validation error messages
```

### Test Exception Handling
```bash
# Non-existent resource
curl -X GET https://localhost:5214/api/news/99999

# Expected: 404 with "Resource not found"
```

### Test Authentication
```bash
# No token provided
curl -X POST https://localhost:5214/api/news \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"Test"}'

# Expected: 401 with "Authentication required or token invalid"
```

## Notes

- ⚠️ The middleware catches **all unhandled exceptions** - make sure to test edge cases
- ⚠️ For 500 errors, clients only see generic messages - check logs for details
- ✅ Validation happens **before** controller action execution
- ✅ All responses follow the same `ApiResult` format for consistency
