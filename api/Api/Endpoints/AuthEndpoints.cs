using Api.Core.Entities;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace Api.Endpoints;

/// <summary>
/// Authentication endpoints: the ones of ASP.NET Core Identity, and the logout that it lacks
/// </summary>
public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/auth").WithTags("Auth");

        group.MapIdentityApi<ApplicationUser>();
        group.MapPost("/logout", Logout).RequireAuthorization();
    }

    /// <summary>
    /// End the session
    /// </summary>
    /// <param name="signInManager"></param>
    /// <param name="empty">An empty JSON object: the forms of the other sites cannot send one</param>
    public static async Task<NoContent> Logout(SignInManager<ApplicationUser> signInManager, [FromBody] object empty)
    {
        await signInManager.SignOutAsync();

        return TypedResults.NoContent();
    }
}
