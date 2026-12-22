using Api.Core.Constants;
using Api.Core.Exceptions;
using Microsoft.AspNetCore.Diagnostics;

namespace Api.Errors;

/// <summary>
/// Turns unhandled exceptions into the API's error envelope
/// </summary>
public class ApiExceptionHandler : IExceptionHandler
{
    private readonly ILogger<ApiExceptionHandler> _logger;
    private readonly IHostEnvironment _env;

    public ApiExceptionHandler(ILogger<ApiExceptionHandler> logger, IHostEnvironment env)
    {
        _logger = logger;
        _env = env;
    }

    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken cancellationToken)
    {
        var (statusCode, code) = exception switch
        {
            BadRequestException => (StatusCodes.Status400BadRequest, ErrorCodes.BadRequest),
            UnauthorizedAccessException => (StatusCodes.Status401Unauthorized, ErrorCodes.Unauthorized),
            KeyNotFoundException => (StatusCodes.Status404NotFound, ErrorCodes.NotFound),
            _ => (StatusCodes.Status500InternalServerError, ErrorCodes.InternalError)
        };
        var isServerError = statusCode == StatusCodes.Status500InternalServerError;

        _logger.Log(
            isServerError ? LogLevel.Error : LogLevel.Information,
            exception,
            "Request failed with {StatusCode}. RequestId: {RequestId}",
            statusCode,
            context.TraceIdentifier);

        // Outside development, hide internal details to avoid leaking sensitive info
        var message = isServerError && !_env.IsDevelopment() ? Messages.General.UnexpectedError : exception.Message;

        context.Response.StatusCode = statusCode;
        await context.Response.WriteAsJsonAsync(ApiErrors.Create(context, statusCode, code, message), cancellationToken);

        return true;
    }
}
