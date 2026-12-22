using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Http;

namespace Api.Tests;

public class AuthTests : ApiTestBase
{
    public AuthTests(ApiFactory factory)
        : base(factory)
    {
    }

    [Fact]
    public async Task Register_WithWeakPassword_ReturnsValidationProblem()
    {
        var response = await Client.PostAsJsonAsync("/api/v1/auth/register", new { Email, Password = "short" }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>(CancellationToken);
        Assert.Contains("PasswordTooShort", problem!.Errors.Keys);
    }

    [Fact]
    public async Task Register_TooManyTimes_ReturnsTooManyRequests()
    {
        var statusCodes = new List<HttpStatusCode>();

        for (var i = 0; i < 31; i++)
        {
            var response = await Client.PostAsJsonAsync("/api/v1/auth/register", new { Email, Password = "short" }, CancellationToken);
            statusCodes.Add(response.StatusCode);
        }

        Assert.All(statusCodes[..30], statusCode => Assert.Equal(HttpStatusCode.BadRequest, statusCode));
        Assert.Equal(HttpStatusCode.TooManyRequests, statusCodes[30]);
    }

    [Fact]
    public async Task Login_WithWrongPassword_ReturnsUnauthorized()
    {
        await RegisterAsync();

        var response = await LoginAsync("Wrong-Password1");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Logout_WithCopiedCookie_EndsItsSessionToo()
    {
        await RegisterAsync();
        var login = await LoginAsync();
        var copiedCookie = login.Headers.GetValues("Set-Cookie").Single().Split(';')[0];

        var logout = await Client.PostAsJsonAsync("/api/v1/auth/logout", new { }, CancellationToken);

        Assert.Equal(HttpStatusCode.NoContent, logout.StatusCode);
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/users/me") { Headers = { { "Cookie", copiedCookie } } };
        var response = await Client.SendAsync(request, CancellationToken);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task ResetPassword_WithEmailedCode_ReplacesThePassword()
    {
        const string newPassword = "New-Password1";

        await RegisterAsync();
        // Identity sends the code to the confirmed addresses only
        (await Client.GetAsync(Factory.Emails.ConfirmationLinks[Email], CancellationToken)).EnsureSuccessStatusCode();
        (await Client.PostAsJsonAsync("/api/v1/auth/forgotPassword", new { Email }, CancellationToken)).EnsureSuccessStatusCode();
        var resetCode = Factory.Emails.ResetCodes[Email];

        var response = await Client.PostAsJsonAsync("/api/v1/auth/resetPassword", new { Email, resetCode, newPassword }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await LoginAsync()).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await LoginAsync(newPassword)).StatusCode);
    }
}
