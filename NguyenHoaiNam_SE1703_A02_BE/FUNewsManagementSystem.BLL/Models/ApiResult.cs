using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace FUNewsManagementSystem.BLL.Models;

public class ApiResult<T>
{
    [JsonIgnore]
    public bool IsSuccess { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? StatusCode { get; set; }
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
    public T? Data { get; set; }
    
    public static ApiResult<T> Success(T data, string message = "Operation successful", StatusCode? statusCode = null)
    {
        return new ApiResult<T>
        {
            IsSuccess = true,
            Message = message,
            StatusCode = statusCode?.ToString(),
            Data = data
        };
    }
    
    public static ApiResult<T> Failure(StatusCode statusCode, string? message = null)
    {
        return new ApiResult<T>
        {
            IsSuccess = false,
            Message = message ?? statusCode.GetMessageResponse(),
            StatusCode = statusCode.ToString()
        };
    }
}

public class ApiResult
{
    [JsonIgnore]
    public bool IsSuccess { get; set; }
    public string Message { get; set; } = string.Empty;
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? StatusCode { get; set; }
    
    public static ApiResult Success(string message = "Operation successful", StatusCode? statusCode = null)
    {
        return new ApiResult
        {
            IsSuccess = true,
            Message = message,
            StatusCode = statusCode?.ToString()
        };
    }
    
    public static ApiResult Failure(StatusCode statusCode, string? message = null)
    {
        return new ApiResult
        {
            IsSuccess = false,
            Message = message ?? statusCode.GetMessageResponse(),
            StatusCode = statusCode.ToString()
        };
    }
}

public static class MessageResponseExtensions
{
    public static string GetMessageResponse(this StatusCode statusCode)
    {
        return statusCode switch
        {
            // Success messages
            StatusCode.OK => "Operation successful",
            StatusCode.Created => "Resource created successfully",
            StatusCode.Accepted => "Request accepted",
            StatusCode.NoContent => "Operation completed",
            
            // Error messages
            StatusCode.BadRequest => "Missing or invalid input",
            StatusCode.Unauthorized => "Authentication required or token invalid",
            StatusCode.Forbidden => "Permission denied",
            StatusCode.NotFound => "Resource not found",
            StatusCode.InternalServerError => "Internal server error occurred",
            
            _ => "Unknown error"
        };
    }
}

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
public static class StatusCodeExtensions
{
    public static int ToHttpStatusCode(this StatusCode statusCode)
    {
        return statusCode switch
        {
            // 2xx Success
            StatusCode.OK => StatusCodes.Status200OK,
            StatusCode.Created => StatusCodes.Status201Created,
            StatusCode.Accepted => StatusCodes.Status202Accepted,
            StatusCode.NoContent => StatusCodes.Status204NoContent,
            
            // 4xx Client Errors
            StatusCode.BadRequest => StatusCodes.Status400BadRequest,
            StatusCode.Unauthorized => StatusCodes.Status401Unauthorized,
            StatusCode.Forbidden => StatusCodes.Status403Forbidden,
            StatusCode.NotFound => StatusCodes.Status404NotFound,
            
            // 5xx Server Errors
            StatusCode.InternalServerError => StatusCodes.Status500InternalServerError,
            
            _ => throw new ArgumentOutOfRangeException(nameof(statusCode), $"Not expected status code value: {statusCode}"),
        };
    }
}

public static class ApiResultExtensions
{
    /// <summary>
    /// Get HTTP status code from ApiResult with generic type
    /// </summary>
    public static int GetHttpStatusCode<T>(this ApiResult<T> result)
    {
        // If success and has StatusCode, use it (for 201, 202, 204, etc.)
        // Otherwise default to 200 OK
        if (result.IsSuccess)
        {
            if (!string.IsNullOrEmpty(result.StatusCode) && Enum.TryParse<StatusCode>(result.StatusCode, out var successCode))
                return successCode.ToHttpStatusCode();
            
            return StatusCodes.Status200OK;
        }

        // For failures, parse StatusCode or default to 500
        if (string.IsNullOrEmpty(result.StatusCode) || !Enum.TryParse<StatusCode>(result.StatusCode, out var statusCode))
            return StatusCodes.Status500InternalServerError;

        return statusCode.ToHttpStatusCode();
    }

    /// <summary>
    /// Get HTTP status code from ApiResult
    /// </summary>
    public static int GetHttpStatusCode(this ApiResult result)
    {
        // If success and has StatusCode, use it (for 201, 202, 204, etc.)
        // Otherwise default to 200 OK
        if (result.IsSuccess)
        {
            if (!string.IsNullOrEmpty(result.StatusCode) && Enum.TryParse<StatusCode>(result.StatusCode, out var successCode))
                return successCode.ToHttpStatusCode();
            
            return StatusCodes.Status200OK;
        }

        // For failures, parse StatusCode or default to 500
        if (string.IsNullOrEmpty(result.StatusCode) || !Enum.TryParse<StatusCode>(result.StatusCode, out var statusCode))
            return StatusCodes.Status500InternalServerError;

        return statusCode.ToHttpStatusCode();
    }
    
    // /// <summary>
    // /// Convert ApiResult to IActionResult with appropriate HTTP status code
    // /// </summary>
    // public static IActionResult ToActionResult<T>(this ApiResult<T> result)
    // {
    //     var statusCode = result.GetHttpStatusCode();
    //     return new Microsoft.AspNetCore.Mvc.ObjectResult(result)
    //     {
    //         StatusCode = statusCode
    //     };
    // }
    
    // /// <summary>
    // /// Convert ApiResult to IActionResult with appropriate HTTP status code
    // /// </summary>
    // public static IActionResult ToActionResult(this ApiResult result)
    // {
    //     var statusCode = result.GetHttpStatusCode();
    //     return new Microsoft.AspNetCore.Mvc.ObjectResult(result)
    //     {
    //         StatusCode = statusCode
    //     };
    // }
}

