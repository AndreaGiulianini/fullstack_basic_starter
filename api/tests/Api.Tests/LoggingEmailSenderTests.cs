using Api.Core.Entities;
using Api.Infrastructure.Email;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Hosting.Internal;
using Microsoft.Extensions.Logging.Testing;
using Microsoft.Extensions.Options;

namespace Api.Tests;

public class LoggingEmailSenderTests
{
    private readonly FakeLogger<LoggingEmailSender> _logger = new();
    private readonly ApplicationUser _user = new() { Email = "ada+test@example.com" };

    [Fact]
    public async Task SendConfirmationLink_WithTheLinkOfIdentity_LeadsToThePageOfTheFrontend()
    {
        // Identity takes the host from the request, where a client can write any
        const string link = "http://other.example/api/v1/auth/confirmEmail?userId=1&amp;code=abc";

        await CreateSender(Environments.Development).SendConfirmationLinkAsync(_user, _user.Email!, link);

        Assert.EndsWith(" https://example.com/confirm-email?userId=1&code=abc", _logger.LatestRecord.Message);
    }

    [Fact]
    public async Task SendPasswordResetCode_WithSpecialCharacters_LeadsToThePageOfTheFrontend()
    {
        await CreateSender(Environments.Development).SendPasswordResetCodeAsync(_user, _user.Email!, "abc");

        Assert.EndsWith(" https://example.com/reset-password?email=ada%2Btest%40example.com&code=abc", _logger.LatestRecord.Message);
    }

    [Fact]
    public async Task SendPasswordResetCode_InProduction_KeepsTheLinkOutOfTheLog()
    {
        await CreateSender(Environments.Production).SendPasswordResetCodeAsync(_user, _user.Email!, "abc");

        Assert.DoesNotContain("reset-password", _logger.LatestRecord.Message);
    }

    private LoggingEmailSender CreateSender(string environment)
    {
        var options = Options.Create(new EmailOptions { BaseUrl = "https://example.com" });

        return new LoggingEmailSender(options, new HostingEnvironment { EnvironmentName = environment }, _logger);
    }
}
