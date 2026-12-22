using Microsoft.AspNetCore.Identity;

namespace Api.Core.Entities;

/// <summary>
/// Application user: the account of ASP.NET Core Identity, plus the profile
/// </summary>
public class ApplicationUser : IdentityUser, ITimestamped
{
    public string? Name { get; set; }

    public string? Image { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
