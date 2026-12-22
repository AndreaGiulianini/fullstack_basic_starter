using System.Security.Claims;
using Api.Core.DTOs;
using Api.Core.Interfaces;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace Api.Endpoints;

/// <summary>
/// User endpoints: this starter has no roles, so users reach their own account only
/// </summary>
public static class UserEndpoints
{
    public static void MapUserEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/users/me")
            .WithTags("Users")
            .RequireAuthorization()
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapGet("/", GetCurrentUser);
        group.MapPut("/", UpdateCurrentUser);
        group.MapDelete("/", DeleteCurrentUser);
    }

    /// <summary>
    /// Get the signed-in user
    /// </summary>
    public static async Task<Results<Ok<UserDto>, UnauthorizedHttpResult>> GetCurrentUser(
        ClaimsPrincipal principal,
        IUserService userService,
        CancellationToken cancellationToken)
    {
        var user = await userService.GetByIdAsync(GetUserId(principal), cancellationToken);

        // The session of a deleted account
        return user is null ? TypedResults.Unauthorized() : TypedResults.Ok(user);
    }

    /// <summary>
    /// Replace the profile of the signed-in user
    /// </summary>
    public static async Task<Results<Ok<UserDto>, UnauthorizedHttpResult>> UpdateCurrentUser(
        UpdateUserDto dto,
        ClaimsPrincipal principal,
        IUserService userService,
        CancellationToken cancellationToken)
    {
        var user = await userService.UpdateAsync(GetUserId(principal), dto, cancellationToken);

        return user is null ? TypedResults.Unauthorized() : TypedResults.Ok(user);
    }

    /// <summary>
    /// Delete the account of the signed-in user, and end the session
    /// </summary>
    public static async Task<NoContent> DeleteCurrentUser(
        HttpContext context,
        IUserService userService,
        CancellationToken cancellationToken)
    {
        await userService.DeleteAsync(GetUserId(context.User), cancellationToken);
        await context.SignOutAsync(IdentityConstants.ApplicationScheme);

        return TypedResults.NoContent();
    }

    private static string GetUserId(ClaimsPrincipal principal)
    {
        return principal.FindFirstValue(ClaimTypes.NameIdentifier)!;
    }
}
