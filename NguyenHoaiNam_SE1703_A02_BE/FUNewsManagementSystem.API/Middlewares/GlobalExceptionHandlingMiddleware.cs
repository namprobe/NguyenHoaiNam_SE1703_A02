using FUNewsManagementSystem.BLL.Models;
using System.Net;
using System.Text.Json;

namespace FUNewsManagementSystem.API.Middlewares;

public class GlobalExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionHandlingMiddleware> _logger;

    public GlobalExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);

            // Handle 401 and 403 responses after pipeline execution
            if (!context.Response.HasStarted)
            {
                if (context.Response.StatusCode == (int)HttpStatusCode.Unauthorized)
                {
                    await WriteErrorResponseAsync(context, StatusCode.Unauthorized,
                        StatusCode.Unauthorized.GetMessageResponse(),
                        skipStatusCodeSet: true);
                }
                else if (context.Response.StatusCode == (int)HttpStatusCode.Forbidden)
                {
                    await WriteErrorResponseAsync(context, StatusCode.Forbidden,
                        StatusCode.Forbidden.GetMessageResponse(),
                        skipStatusCodeSet: true);
                }
            }
        }
        catch (Exception ex)
        {
            //chỉ log lỗi server error
            if (ex is not KeyNotFoundException && ex is not ArgumentException && ex is not UnauthorizedAccessException)
            {
                _logger.LogError(ex,
                    "Unhandled exception occurred. RequestPath: {RequestPath}, Method: {Method}, User: {User}, " +
                    "Exception: {ExceptionType}, Message: {Message}, StackTrace: {StackTrace}",
                    context.Request.Path,
                    context.Request.Method,
                    context.User?.Identity?.Name ?? "Anonymous",
                    ex.GetType().Name,
                    ex.Message,
                    ex.StackTrace);
            }
            await HandleExceptionAsync(context, ex);
        }
    }

    private Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var statusCode = ClassifyException(exception);

        // Only use exception.Message for client errors (4xx), not server errors (5xx)
        // For 500 errors, use generic message to avoid leaking sensitive information
        var message = statusCode == StatusCode.InternalServerError
            ? statusCode.GetMessageResponse()
            : (exception.Message ?? statusCode.GetMessageResponse());

        return WriteErrorResponseAsync(context, statusCode, message, skipStatusCodeSet: false);
    }

    private Task WriteErrorResponseAsync(HttpContext context, StatusCode statusCode, string? message = null, bool skipStatusCodeSet = false)
    {
        // Only set status code if not already set by framework
        if (!skipStatusCodeSet)
        {
            var httpStatusCode = statusCode.ToHttpStatusCode();
            context.Response.StatusCode = httpStatusCode;
        }

        context.Response.ContentType = "application/json";

        // Use custom message if provided, otherwise use default
        var errorMessage = message ?? statusCode.GetMessageResponse();
        var result = ApiResult.Failure(statusCode, errorMessage);

        var jsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        return context.Response.WriteAsync(JsonSerializer.Serialize(result, jsonOptions));
    }

    private StatusCode ClassifyException(Exception exception)
    {
        return exception switch
        {
            UnauthorizedAccessException => StatusCode.Unauthorized,
            ArgumentException => StatusCode.BadRequest,
            KeyNotFoundException => StatusCode.NotFound,
            _ => StatusCode.InternalServerError
        };
    }
}

public static class GlobalExceptionHandlingMiddlewareExtensions
{
    public static IApplicationBuilder UseGlobalExceptionHandling(this IApplicationBuilder builder)
    {
        return builder.UseMiddleware<GlobalExceptionHandlingMiddleware>();
    }
}
