using Api.Core.DTOs;
using Api.Core.Entities;

namespace Api.Core.Extensions;

public static class UserMappingExtensions
{
    public static UserDto ToDto(this ApplicationUser user) => new()
    {
        Id = user.Id,
        Email = user.Email!,
        EmailConfirmed = user.EmailConfirmed,
        Name = user.Name,
        Image = user.Image,
        CreatedAt = user.CreatedAt
    };
}
