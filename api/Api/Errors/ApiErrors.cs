using Api.Core.Constants;
using Api.Core.DTOs;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;

namespace Api.Errors;

/// <summary>
/// Builds the error envelope shared by every failed request
/// </summary>
public static class ApiErrors
{
    public static ApiErrorResponse Create(
        HttpContext context,
        int statusCode,
        string code,
        string message,
        IEnumerable<ValidationError>? details = null)
    {
        return new ApiErrorResponse
        {
            Error = new ErrorDetails
            {
                Message = message,
                Code = code,
                StatusCode = statusCode,
                Path = context.Request.Path,
                Details = details
            }
        };
    }

    /// <summary>
    /// For requests rejected by the validation attributes of the DTOs
    /// </summary>
    public static IActionResult FromModelState(ActionContext context)
    {
        var details = context.ModelState.SelectMany(
            entry => entry.Value!.Errors,
            (entry, error) => new ValidationError { Field = entry.Key, Message = error.ErrorMessage });

        return new BadRequestObjectResult(Create(
            context.HttpContext,
            StatusCodes.Status400BadRequest,
            ErrorCodes.ValidationError,
            Messages.General.ValidationFailed,
            details));
    }

    /// <summary>
    /// For responses without a body, such as a 401 from the token check or an unknown route
    /// </summary>
    public static Task FromStatusCode(StatusCodeContext context)
    {
        var statusCode = context.HttpContext.Response.StatusCode;
        var reason = ReasonPhrases.GetReasonPhrase(statusCode);
        var code = reason.ToUpperInvariant().Replace(' ', '_');

        return context.HttpContext.Response.WriteAsJsonAsync(Create(context.HttpContext, statusCode, code, reason));
    }
}
