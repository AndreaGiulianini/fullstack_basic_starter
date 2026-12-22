using System.Threading.RateLimiting;

namespace Api.Extensions;

/// <summary>
/// Limits the requests that a client can send
/// </summary>
public static class RateLimitingExtensions
{
    /// <summary>
    /// The policy of the endpoints about the accounts
    /// </summary>
    public const string AuthPolicy = "auth";

    private const int AuthRequestsPerMinute = 30;

    public static IServiceCollection AddRateLimiting(this IServiceCollection services)
    {
        return services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

            // Identity already locks an account after 5 wrong passwords. This stops a client that tries many accounts,
            // creates many accounts or sends many emails
            options.AddPolicy(AuthPolicy, context => RateLimitPartition.GetFixedWindowLimiter(
                context.Connection.RemoteIpAddress,
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = AuthRequestsPerMinute,
                    Window = TimeSpan.FromMinutes(1)
                }));
        });
    }
}
