# Response Standardization Guide

## Overview
All API endpoints return standardized `ApiResult` or `ApiResult<T>` responses for consistency.

## Response Models

### ApiResult<T> - With Data
```csharp
{
    "message": "Operation successful",
    "statusCode": "OK",      // Only for errors
    "data": { ... }
}
```

### ApiResult - Without Data
```csharp
{
    "message": "Item deleted successfully"
}
```

### PaginationResponse<T>
```csharp
{
    "message": "Retrieved 10 items from page 1",
    "data": {
        "items": [...],
        "totalItems": 45,
        "pageSize": 10,
        "currentPage": 1,
        "totalItemsOnPage": 10,
        "totalPages": 5,
        "hasPreviousPage": false,
        "hasNextPage": true
    }
}
```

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

## Usage Examples

### Success Responses

```csharp
// Single item
var result = ApiResult<NewsDto>.Success(news, "News retrieved successfully");
return result.ToActionResult();
// OR
return StatusCode(result.GetHttpStatusCode(), result);

// List
var result = ApiResult<List<NewsDto>>.Success(newsList);
return result.ToActionResult();

// No data (delete, etc.)
var result = ApiResult.Success("News deleted successfully");
return result.ToActionResult();
```

### Error Responses

```csharp
// Not Found
var result = ApiResult<NewsDto>.Failure(
    StatusCode.NotFound, 
    "News article with ID 123 not found"
);
return result.ToActionResult();

// Bad Request
var result = ApiResult<NewsDto>.Failure(
    StatusCode.BadRequest,
    "Title is required"
);
return result.ToActionResult();

// Or use default message
var result = ApiResult<NewsDto>.Failure(StatusCode.NotFound);
// Message: "Resource not found"
```

### Pagination

```csharp
[HttpGet]
public async Task<IActionResult> GetAll([FromQuery] BaseFilter filter)
{
    filter.Validate();
    
    var (items, total) = await _repository.GetPagedAsync(
        filter.PageNumber, 
        filter.PageSize
    );
    
    var response = new PaginationResponse<NewsDto>
    {
        Items = items,
        TotalItems = total,
        CurrentPage = filter.PageNumber,
        PageSize = filter.PageSize
    };
    
    var result = ApiResult<PaginationResponse<NewsDto>>.Success(
        response,
        $"Retrieved {items.Count()} items from page {filter.PageNumber}"
    );
    
    return result.ToActionResult();
}
```

## ApiResultExtensions

### GetHttpStatusCode()
Automatically maps `StatusCode` enum to HTTP status codes:

```csharp
var httpCode = result.GetHttpStatusCode();
// StatusCode.OK → 200
// StatusCode.Created → 201
// StatusCode.Accepted → 202
// StatusCode.NoContent → 204
// StatusCode.BadRequest → 400
// StatusCode.Unauthorized → 401
// StatusCode.Forbidden → 403
// StatusCode.NotFound → 404
// StatusCode.InternalServerError → 500
```

### ToActionResult()
Simplifies controller returns:

```csharp
// Instead of:
return StatusCode(result.GetHttpStatusCode(), result);

// Just use:
return result.ToActionResult();
```

## BaseFilter

```csharp
public class BaseFilter
{
    public int PageNumber { get; set; } = 1;      // Auto-validated: >= 1
    public int PageSize { get; set; } = 10;       // Auto-validated: 1-100
    public string? SearchTerm { get; set; }       // Auto-trimmed
    public string? SortBy { get; set; }
    public bool IsAscending { get; set; } = true;
}

// Usage
filter.Validate(); // Call before using
```

## Complete Controller Example

```csharp
[ApiController]
[Route("api/[controller]")]
public class NewsController : ControllerBase
{
    private readonly INewsRepository _repo;
    
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] BaseFilter filter)
    {
        filter.Validate();
        
        var (items, total) = await _repo.GetPagedAsync(
            filter.PageNumber, filter.PageSize
        );
        
        var response = new PaginationResponse<NewsDto>
        {
            Items = items,
            TotalItems = total,
            CurrentPage = filter.PageNumber,
            PageSize = filter.PageSize
        };
        
        return ApiResult<PaginationResponse<NewsDto>>
            .Success(response)
            .ToActionResult();
    }
    
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var news = await _repo.GetByIdAsync(id);
        
        if (news == null)
            return ApiResult<NewsDto>
                .Failure(StatusCode.NotFound, $"News {id} not found")
                .ToActionResult();
        
        return ApiResult<NewsDto>
            .Success(news)
            .ToActionResult();
    }
    
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateNewsDto dto)
    {
        var news = await _repo.CreateAsync(dto);
        
        return ApiResult<NewsDto>
            .Success(news, "News created successfully")
            .ToActionResult();
    }
    
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateNewsDto dto)
    {
        var updated = await _repo.UpdateAsync(id, dto);
        
        if (updated == null)
            return ApiResult<NewsDto>
                .Failure(StatusCode.NotFound)
                .ToActionResult();
        
        return ApiResult<NewsDto>
            .Success(updated, "News updated successfully")
            .ToActionResult();
    }
    
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _repo.DeleteAsync(id);
        
        if (!deleted)
            return ApiResult
                .Failure(StatusCode.NotFound, $"News {id} not found")
                .ToActionResult();
        
        return ApiResult
            .Success("News deleted successfully")
            .ToActionResult();
    }
}
```

## Summary

✅ **Simple & Consistent** - All endpoints use same response format  
✅ **Type-Safe** - Strongly-typed with generics  
✅ **Auto HTTP Codes** - `GetHttpStatusCode()` and `ToActionResult()`  
✅ **Validation Built-in** - `BaseFilter.Validate()`  
✅ **Pagination Ready** - `PaginationResponse<T>`  
✅ **Error Handling** - Integrated with `GlobalExceptionHandlingMiddleware`

