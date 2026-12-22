using System.Net;
using Api.Core.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Api.Infrastructure.Email;

/// <summary>
/// Writes the emails of Identity to the log instead of sending them
/// TODO: Implement with your preferred email provider (SendGrid, AWS SES, SMTP, etc.)
/// </summary>
public class LoggingEmailSender : IEmailSender<ApplicationUser>
{
    private readonly EmailOptions _options;
    private readonly IHostEnvironment _env;
    private readonly ILogger<LoggingEmailSender> _logger;

    public LoggingEmailSender(IOptions<EmailOptions> options, IHostEnvironment env, ILogger<LoggingEmailSender> logger)
    {
        _options = options.Value;
        _env = env;
        _logger = logger;
    }

    public Task SendConfirmationLinkAsync(ApplicationUser user, string email, string confirmationLink)
    {
        // The link of Identity leads to the API, which answers with a line of text:
        // the page of the frontend sends it the same parameters
        return SendAsync(user, "Confirm your email", "/confirm-email" + GetUri(confirmationLink).Query);
    }

    public Task SendPasswordResetCodeAsync(ApplicationUser user, string email, string resetCode)
    {
        return SendAsync(user, "Reset your password", $"/reset-password?email={Uri.EscapeDataString(email)}&code={resetCode}");
    }

    // The endpoints of Identity send the code above: its Razor pages would send the link
    public Task SendPasswordResetLinkAsync(ApplicationUser user, string email, string resetLink)
    {
        return SendAsync(user, "Reset your password", GetUri(resetLink).PathAndQuery);
    }

    // Identity encodes its links for HTML and takes their host from the request, where a client can write any:
    // only the rest of the address is good
    private static Uri GetUri(string link)
    {
        return new Uri(WebUtility.HtmlDecode(link));
    }

    private Task SendAsync(ApplicationUser user, string subject, string path)
    {
        var link = new Uri(new Uri(_options.BaseUrl), path);

        // The links open the account, so they are written to the log in development only
        if (_env.IsDevelopment())
            _logger.LogInformation("Email to user {UserId}: {Subject} {Link}", user.Id, subject, link.AbsoluteUri);
        else
            _logger.LogWarning("Email not sent, no provider is configured: {Subject}", subject);

        return Task.CompletedTask;
    }
}
