using FUNewsManagementSystem.BLL.Models;
using Microsoft.AspNetCore.Mvc.Filters;

namespace FUNewsManagementSystem.API.Attributes;

public class ValidationFilter : IActionFilter
{
    public void OnActionExecuting(ActionExecutingContext context)
    {
        // Check if ModelState is invalid
        if (!context.ModelState.IsValid)
        {
            // Get ALL validation error messages
            var errors = context.ModelState
                .Where(x => x.Value?.Errors.Count > 0)
                .SelectMany(x => x.Value!.Errors.Select(e =>
                    string.IsNullOrEmpty(e.ErrorMessage)
                        ? $"{x.Key} is invalid"
                        : e.ErrorMessage))
                .ToList();

            var errorMessage = errors.Any()
                ? string.Join("; ", errors)
                : "Validation failed";

            throw new ArgumentException(errorMessage);
        }

        // Check if any action arguments are null
        if (context.ActionArguments.Any(arg => arg.Value == null))
        {
            var nullArgs = context.ActionArguments
                .Where(arg => arg.Value == null)
                .Select(arg => $"{arg.Key} is required")
                .ToList();

            throw new ArgumentException(string.Join("; ", nullArgs));
        }
    }

    public void OnActionExecuted(ActionExecutedContext context)
    {
        // No action needed after execution
    }
}
