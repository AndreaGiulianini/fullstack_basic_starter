using Api.Core.DTOs;

namespace Api.Core.Interfaces;

/// <summary>
/// User service interface: reading and updating return null when the user does not exist
/// </summary>
public interface IUserService
{
    Task<UserDto?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<UserDto?> UpdateAsync(string id, UpdateUserDto dto, CancellationToken cancellationToken = default);
    Task DeleteAsync(string id, CancellationToken cancellationToken = default);
}
