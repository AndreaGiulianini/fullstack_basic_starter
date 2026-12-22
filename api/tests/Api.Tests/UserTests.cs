using System.Net;
using System.Net.Http.Json;
using Api.Core.DTOs;
using Microsoft.AspNetCore.Http;

namespace Api.Tests;

public class UserTests : ApiTestBase
{
    private const string Url = "/api/v1/users/me";

    public UserTests(ApiFactory factory)
        : base(factory)
    {
    }

    [Fact]
    public async Task Get_WithoutSession_ReturnsProblemDetails()
    {
        var response = await Client.GetAsync(Url, CancellationToken);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Get_WithSession_ReturnsTheSignedInUser()
    {
        await RegisterAndLoginAsync();

        var user = await Client.GetFromJsonAsync<UserDto>(Url, CancellationToken);

        Assert.Equal(Email, user!.Email);
    }

    [Fact]
    public async Task Put_WithValidProfile_ReplacesTheProfile()
    {
        await RegisterAndLoginAsync();
        var profile = new UpdateUserDto { Name = "Ada", Image = "https://example.com/ada.png" };

        var response = await Client.PutAsJsonAsync(Url, profile, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var user = await Client.GetFromJsonAsync<UserDto>(Url, CancellationToken);
        Assert.Equal(profile, new UpdateUserDto { Name = user!.Name, Image = user.Image });
    }

    [Fact]
    public async Task Put_WithInvalidImage_ReturnsValidationProblem()
    {
        await RegisterAndLoginAsync();

        var response = await Client.PutAsJsonAsync(Url, new UpdateUserDto { Image = "ada.png" }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>(CancellationToken);
        Assert.Equal([nameof(UpdateUserDto.Image)], problem!.Errors.Keys);
    }

    [Fact]
    public async Task Delete_WithSession_DeletesTheAccount()
    {
        await RegisterAndLoginAsync();

        var response = await Client.DeleteAsync(Url, CancellationToken);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await LoginAsync()).StatusCode);
    }
}
