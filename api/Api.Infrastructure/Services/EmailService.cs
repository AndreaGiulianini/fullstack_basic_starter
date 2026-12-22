using Api.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Api.Infrastructure.Services;

/// <summary>
/// Email service implementation
/// TODO: Implement with your preferred email provider (SendGrid, AWS SES, SMTP, etc.)
/// </summary>
public class EmailService : IEmailService
{
    private readonly IConfiguration _configuration;
    private readonly IHostEnvironment _env;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration configuration, IHostEnvironment env, ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _env = env;
        _logger = logger;
    }

    public async Task SendPasswordResetEmailAsync(string email, string resetToken, CancellationToken cancellationToken = default)
    {
        var resetUrl = $"{_configuration["App:FrontendUrl"]}/reset-password?token={Uri.EscapeDataString(resetToken)}";

        await SendAsync(email, "Reset your password", resetUrl, cancellationToken);
    }

    public async Task SendEmailVerificationAsync(string email, string verificationToken, CancellationToken cancellationToken = default)
    {
        var verificationUrl = $"{_configuration["App:FrontendUrl"]}/verify-email?token={Uri.EscapeDataString(verificationToken)}";

        await SendAsync(email, "Verify your email", verificationUrl, cancellationToken);
    }

    public async Task SendWelcomeEmailAsync(string email, string name, CancellationToken cancellationToken = default)
    {
        await SendAsync(email, $"Welcome, {name}!", $"{_configuration["App:FrontendUrl"]}/", cancellationToken);
    }

    private async Task SendAsync(string email, string subject, string link, CancellationToken cancellationToken)
    {
        // The links carry one-time tokens, so they are written to the log in development only
        if (_env.IsDevelopment())
            _logger.LogInformation("Email to {Email}: {Subject} {Link}", email, subject, link);
        else
            _logger.LogWarning("Email not sent, no provider is configured: {Subject}", subject);

        // TODO: Implement email sending logic
        // Example with SendGrid:
        // var client = new SendGridClient(_configuration["SendGrid:ApiKey"]);
        // var msg = new SendGridMessage
        // {
        //     From = new EmailAddress(_configuration["Email:FromAddress"], _configuration["Email:FromName"]),
        //     Subject = subject,
        //     PlainTextContent = link,
        //     HtmlContent = $"<p><a href=\"{link}\">{subject}</a></p>"
        // };
        // msg.AddTo(new EmailAddress(email));
        // await client.SendEmailAsync(msg, cancellationToken);

        await Task.CompletedTask;
    }
}
