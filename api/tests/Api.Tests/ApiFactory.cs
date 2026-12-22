using Api.Core.Entities;
using Api.Tests;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Testcontainers.PostgreSql;
using Testcontainers.Redis;

[assembly: AssemblyFixture(typeof(ApiFactory))]

namespace Api.Tests;

/// <summary>
/// Runs the API in memory for all the tests, with a PostgreSQL and a Valkey in containers of its own
/// </summary>
public class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("postgres:19.0").Build();
    private readonly RedisContainer _valkey = new RedisBuilder("valkey/valkey:9").Build();

    public FakeEmailSender Emails { get; } = new();

    public async ValueTask InitializeAsync()
    {
        await Task.WhenAll(_postgres.StartAsync(), _valkey.StartAsync());

        // Now, because the test classes run in parallel and each would start it at its first request
        StartServer();
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        await _postgres.DisposeAsync();
        await _valkey.DisposeAsync();

        GC.SuppressFinalize(this);
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("ConnectionStrings:DefaultConnection", _postgres.GetConnectionString());
        builder.UseSetting("ConnectionStrings:Redis", _valkey.GetConnectionString());
        builder.UseSetting("Elasticsearch:Uri", string.Empty);
        // Like in compose.yaml, where Traefik writes the address of the client
        builder.UseSetting("ForwardedHeaders_Enabled", "true");

        builder.ConfigureTestServices(services =>
            services.AddSingleton<IEmailSender<ApplicationUser>>(Emails));
    }
}
