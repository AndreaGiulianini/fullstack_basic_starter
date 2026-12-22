using Api.Core.DTOs;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Api.Endpoints;

/// <summary>
/// Counter endpoints: an example of a request that needs no account
/// </summary>
public static class CounterEndpoints
{
    public static void MapCounterEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/identity-count", GetIdentityCount).WithTags("Counter");
    }

    /// <summary>
    /// Send back the amount, for the asynchronous counter of the home page
    /// </summary>
    public static Ok<IdentityCountDto> GetIdentityCount(IdentityCountDto dto)
    {
        return TypedResults.Ok(dto);
    }
}
