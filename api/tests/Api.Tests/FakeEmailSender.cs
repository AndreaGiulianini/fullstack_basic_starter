using System.Collections.Concurrent;
using System.Net;
using Api.Core.Entities;
using Microsoft.AspNetCore.Identity;

namespace Api.Tests;

/// <summary>
/// Keeps the last link and the last code sent to each address
/// </summary>
public class FakeEmailSender : IEmailSender<ApplicationUser>
{
    public ConcurrentDictionary<string, string> ConfirmationLinks { get; } = new();

    public ConcurrentDictionary<string, string> ResetCodes { get; } = new();

    public Task SendConfirmationLinkAsync(ApplicationUser user, string email, string confirmationLink)
    {
        ConfirmationLinks[email] = WebUtility.HtmlDecode(confirmationLink);

        return Task.CompletedTask;
    }

    public Task SendPasswordResetCodeAsync(ApplicationUser user, string email, string resetCode)
    {
        ResetCodes[email] = resetCode;

        return Task.CompletedTask;
    }

    public Task SendPasswordResetLinkAsync(ApplicationUser user, string email, string resetLink)
    {
        throw new NotSupportedException();
    }
}
