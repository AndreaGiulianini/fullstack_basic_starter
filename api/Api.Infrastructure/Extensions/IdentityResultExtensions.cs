using Api.Core.Exceptions;
using Microsoft.AspNetCore.Identity;

namespace Api.Infrastructure.Extensions;

public static class IdentityResultExtensions
{
    /// <summary>
    /// Throws when Identity refused the operation, with its reasons in the message
    /// </summary>
    public static void ThrowIfFailed(this IdentityResult result, Func<string, string> message)
    {
        if (result.Succeeded)
            return;

        // The email is also the user name, so a taken email would be reported twice
        var errors = result.Errors
            .Where(e => e.Code != nameof(IdentityErrorDescriber.DuplicateUserName))
            .Select(e => e.Description);

        throw new BadRequestException(message(string.Join(" ", errors)));
    }
}
