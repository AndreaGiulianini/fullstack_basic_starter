using System.Security.Claims;
using System.Text;
using Api.Core.Constants;
using Api.Core.DTOs;
using Api.Core.Entities;
using Api.Core.Exceptions;
using Api.Core.Extensions;
using Api.Core.Interfaces;
using Api.Infrastructure.Data;
using Api.Infrastructure.Extensions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Api.Infrastructure.Services;

/// <summary>
/// Authentication service implementation
/// </summary>
public class AuthService : IAuthService
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly IConfiguration _configuration;
    private readonly IEmailService _emailService;

    private const int SessionExpiryDays = 7;
    private const int ShortSessionExpiryHours = 24;
    private const int ResetTokenExpiryHours = 1;

    public AuthService(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        IConfiguration configuration,
        IEmailService emailService)
    {
        _context = context;
        _userManager = userManager;
        _signInManager = signInManager;
        _configuration = configuration;
        _emailService = emailService;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterRequestDto dto, CancellationToken cancellationToken = default)
    {
        // Check if user already exists
        var existingUser = await _userManager.FindByEmailAsync(dto.Email);
        if (existingUser is not null)
            throw new BadRequestException(Messages.Auth.EmailAlreadyExists);

        var user = new ApplicationUser
        {
            Email = dto.Email,
            UserName = dto.Email,
            Name = dto.Name
        };

        var result = await _userManager.CreateAsync(user, dto.Password);
        result.ThrowIfFailed(Messages.User.FailedToCreate);

        // Create session
        var session = await CreateSessionAsync(user, rememberMe: true, cancellationToken: cancellationToken);

        return ToResponse(user, session);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto dto, string? ipAddress = null, string? userAgent = null, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email)
            ?? throw new UnauthorizedAccessException(Messages.Auth.InvalidCredentials);

        var result = await _signInManager.CheckPasswordSignInAsync(user, dto.Password, lockoutOnFailure: true);

        if (!result.Succeeded)
        {
            if (result.IsLockedOut)
                throw new UnauthorizedAccessException(Messages.Auth.AccountLocked);

            throw new UnauthorizedAccessException(Messages.Auth.InvalidCredentials);
        }

        // Create session
        var session = await CreateSessionAsync(user, dto.RememberMe, ipAddress, userAgent, cancellationToken);

        return ToResponse(user, session);
    }

    public async Task LogoutAsync(string token, CancellationToken cancellationToken = default)
    {
        await _context.Sessions.Where(s => s.Token == token).ExecuteDeleteAsync(cancellationToken);
    }

    public async Task<AuthResponseDto?> GetSessionAsync(string token, CancellationToken cancellationToken = default)
    {
        var session = await _context.Sessions
            .AsNoTracking()
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Token == token && s.ExpiresAt > DateTime.UtcNow, cancellationToken);

        if (session?.User is null)
            return null;

        return ToResponse(session.User, session);
    }

    public async Task ForgotPasswordAsync(ForgotPasswordRequestDto dto, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email);

        // Unknown emails are ignored in silence to prevent email enumeration
        if (user is null)
            return;

        var token = await _userManager.GeneratePasswordResetTokenAsync(user);

        // Store verification token
        _context.Verifications.Add(new Verification
        {
            Identifier = dto.Email,
            Value = token,
            ExpiresAt = DateTime.UtcNow.AddHours(ResetTokenExpiryHours)
        });
        await _context.SaveChangesAsync(cancellationToken);

        // Send password reset email
        await _emailService.SendPasswordResetEmailAsync(dto.Email, token, cancellationToken);
    }

    public async Task ResetPasswordAsync(ResetPasswordRequestDto dto, CancellationToken cancellationToken = default)
    {
        var verification = await _context.Verifications
            .FirstOrDefaultAsync(v => v.Value == dto.Token && v.ExpiresAt > DateTime.UtcNow, cancellationToken)
            ?? throw new BadRequestException(Messages.Auth.InvalidOrExpiredResetToken);

        var user = await _userManager.FindByEmailAsync(verification.Identifier)
            ?? throw new BadRequestException(Messages.User.NotFound);

        var result = await _userManager.ResetPasswordAsync(user, dto.Token, dto.NewPassword);
        result.ThrowIfFailed(Messages.User.FailedToResetPassword);

        // Remove used verification token
        _context.Verifications.Remove(verification);
        await _context.SaveChangesAsync(cancellationToken);

        // Sign out the sessions opened with the old password
        await _context.Sessions.Where(s => s.UserId == user.Id).ExecuteDeleteAsync(cancellationToken);
    }

    public async Task ChangePasswordAsync(string userId, string currentToken, ChangePasswordRequestDto dto, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByIdAsync(userId)
            ?? throw new KeyNotFoundException(Messages.User.NotFound);

        var result = await _userManager.ChangePasswordAsync(user, dto.CurrentPassword, dto.NewPassword);
        result.ThrowIfFailed(Messages.User.FailedToChangePassword);

        // Sign out the other devices: they need the new password
        await _context.Sessions.Where(s => s.UserId == userId && s.Token != currentToken).ExecuteDeleteAsync(cancellationToken);
    }

    public async Task<bool> ValidateTokenAsync(string token, CancellationToken cancellationToken = default)
    {
        return await _context.Sessions.AnyAsync(s => s.Token == token && s.ExpiresAt > DateTime.UtcNow, cancellationToken);
    }

    private async Task<Session> CreateSessionAsync(
        ApplicationUser user,
        bool rememberMe = false,
        string? ipAddress = null,
        string? userAgent = null,
        CancellationToken cancellationToken = default)
    {
        var expiry = rememberMe
            ? DateTime.UtcNow.AddDays(SessionExpiryDays)
            : DateTime.UtcNow.AddHours(ShortSessionExpiryHours);

        var token = GenerateJwtToken(user, expiry);

        var session = new Session
        {
            Token = token,
            UserId = user.Id,
            ExpiresAt = expiry,
            IpAddress = ipAddress,
            UserAgent = userAgent
        };

        _context.Sessions.Add(session);
        await _context.SaveChangesAsync(cancellationToken);

        return session;
    }

    private string GenerateJwtToken(ApplicationUser user, DateTime expiry)
    {
        // Program.cs refuses to start without the secret
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Secret"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(JwtRegisteredClaimNames.Email, user.Email!),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new Claim(JwtRegisteredClaimNames.UniqueName, user.Name ?? user.Email!)
        };

        return new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = _configuration["Jwt:Issuer"],
            Audience = _configuration["Jwt:Audience"],
            Subject = new ClaimsIdentity(claims),
            Expires = expiry,
            SigningCredentials = credentials
        });
    }

    private static AuthResponseDto ToResponse(ApplicationUser user, Session session) => new()
    {
        User = user.ToDto(),
        Session = new SessionDto
        {
            Token = session.Token,
            ExpiresAt = session.ExpiresAt
        }
    };
}
