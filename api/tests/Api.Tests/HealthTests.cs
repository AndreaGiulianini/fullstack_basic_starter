namespace Api.Tests;

public class HealthTests : ApiTestBase
{
    public HealthTests(ApiFactory factory)
        : base(factory)
    {
    }

    [Theory]
    [InlineData("/api/health/live")]
    [InlineData("/api/health/ready")]
    public async Task Get_WithDatabaseAndCache_ReturnsHealthy(string url)
    {
        Assert.Equal("Healthy", await Client.GetStringAsync(url, CancellationToken));
    }
}
