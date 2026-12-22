using System.Net.Http.Json;

namespace Api.Tests;

/// <summary>
/// What the tests share: a client that keeps its cookies like a browser, and an account of its own
/// </summary>
public abstract class ApiTestBase
{
    protected const string Password = "Password123";

    private static int _clients;

    protected ApiTestBase(ApiFactory factory)
    {
        Factory = factory;
        Client = factory.CreateClient();
        // The API limits the requests of each address
        Client.DefaultRequestHeaders.Add("X-Forwarded-For", $"10.0.0.{Interlocked.Increment(ref _clients)}");
    }

    protected static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    protected ApiFactory Factory { get; }

    protected HttpClient Client { get; }

    protected string Email { get; } = $"{Guid.NewGuid()}@example.com";

    protected async Task RegisterAsync()
    {
        var response = await Client.PostAsJsonAsync("/api/v1/auth/register", new { Email, Password }, CancellationToken);
        response.EnsureSuccessStatusCode();
    }

    protected Task<HttpResponseMessage> LoginAsync(string password = Password)
    {
        return Client.PostAsJsonAsync("/api/v1/auth/login?useCookies=true", new { Email, password }, CancellationToken);
    }

    protected async Task RegisterAndLoginAsync()
    {
        await RegisterAsync();
        (await LoginAsync()).EnsureSuccessStatusCode();
    }
}
