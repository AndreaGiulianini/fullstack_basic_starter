using System.Net;
using System.Net.Http.Json;
using Api.Core.DTOs;
using Microsoft.AspNetCore.Http;

namespace Api.Tests;

public class CounterTests : ApiTestBase
{
    private const string Url = "/api/v1/identity-count";

    public CounterTests(ApiFactory factory)
        : base(factory)
    {
    }

    [Fact]
    public async Task Post_WithAmount_SendsItBack()
    {
        var count = new IdentityCountDto { Amount = 5 };

        var response = await Client.PostAsJsonAsync(Url, count, CancellationToken);

        Assert.Equal(count, await response.Content.ReadFromJsonAsync<IdentityCountDto>(CancellationToken));
    }

    [Fact]
    public async Task Post_WithNegativeAmount_ReturnsValidationProblem()
    {
        var response = await Client.PostAsJsonAsync(Url, new IdentityCountDto { Amount = -1 }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>(CancellationToken);
        Assert.Equal([nameof(IdentityCountDto.Amount)], problem!.Errors.Keys);
    }
}
