using Api.Core.Constants;
using Api.Core.DTOs;
using Api.Core.Entities;
using Api.Core.Extensions;
using Api.Core.Interfaces;
using Api.Infrastructure.Data;
using Api.Infrastructure.Extensions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Api.Infrastructure.Services;

/// <summary>
/// User service implementation
/// </summary>
public class UserService : IUserService
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public UserService(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    public async Task<UserDto?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        var user = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);

        return user?.ToDto();
    }

    public async Task<UserDto?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        var user = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == email, cancellationToken);

        return user?.ToDto();
    }

    public async Task<UserDto> CreateAsync(CreateUserDto dto, CancellationToken cancellationToken = default)
    {
        var user = new ApplicationUser
        {
            Email = dto.Email,
            UserName = dto.Email,
            Name = dto.Name
        };

        var result = await _userManager.CreateAsync(user, dto.Password);
        result.ThrowIfFailed(Messages.User.FailedToCreate);

        return user.ToDto();
    }

    public async Task<UserDto> UpdateAsync(string id, UpdateUserDto dto, CancellationToken cancellationToken = default)
    {
        var user = await _context.Users.FindAsync([id], cancellationToken)
            ?? throw new KeyNotFoundException(Messages.User.NotFoundById(id));

        if (dto.Name is not null)
            user.Name = NullIfEmpty(dto.Name);

        if (dto.Email is not null)
        {
            user.Email = dto.Email;
            user.UserName = dto.Email;
        }

        if (dto.Image is not null)
            user.Image = NullIfEmpty(dto.Image);

        // UserManager also checks that the email is free and updates the normalized columns used at login
        var result = await _userManager.UpdateAsync(user);
        result.ThrowIfFailed(Messages.User.FailedToUpdate);

        return user.ToDto();
    }

    public async Task DeleteAsync(string id, CancellationToken cancellationToken = default)
    {
        var user = await _context.Users.FindAsync([id], cancellationToken)
            ?? throw new KeyNotFoundException(Messages.User.NotFoundById(id));

        _context.Users.Remove(user);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<PaginatedResponse<UserDto>> GetAllAsync(int page = 1, int pageSize = 10, CancellationToken cancellationToken = default)
    {
        var query = _context.Users.AsNoTracking();

        var totalItems = await query.CountAsync(cancellationToken);
        var totalPages = (int)Math.Ceiling(totalItems / (double)pageSize);

        var users = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return new PaginatedResponse<UserDto>
        {
            Data = users.Select(u => u.ToDto()),
            Pagination = new PaginationMeta
            {
                Page = page,
                PageSize = pageSize,
                TotalItems = totalItems,
                TotalPages = totalPages,
                HasNext = page < totalPages,
                HasPrevious = page > 1
            }
        };
    }

    public async Task<bool> ExistsAsync(string id, CancellationToken cancellationToken = default)
    {
        return await _context.Users.AnyAsync(u => u.Id == id, cancellationToken);
    }

    private static string? NullIfEmpty(string value)
    {
        return value.Length > 0 ? value : null;
    }
}
