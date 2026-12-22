using System.ComponentModel.DataAnnotations;

namespace Api.Core.DTOs;

/// <summary>
/// User response DTO: what a client may see of a user
/// </summary>
public record UserDto
{
    public required string Id { get; init; }
    public required string Email { get; init; }
    public required bool EmailConfirmed { get; init; }
    public required string? Name { get; init; }
    public required string? Image { get; init; }
    public required DateTime CreatedAt { get; init; }
}

/// <summary>
/// User update request DTO: it replaces the whole profile, so a missing field is removed
/// </summary>
public record UpdateUserDto
{
    [StringLength(100)]
    public string? Name { get; init; }

    /// <summary>
    /// Address of a picture
    /// </summary>
    [Url]
    [StringLength(2048)]
    public string? Image { get; init; }
}
