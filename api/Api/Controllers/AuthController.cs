using System.Security.Claims;
using Api.Core.Constants;
using Api.Core.DTOs;
using Api.Core.Interfaces;
using Asp.Versioning;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

/// <summary>
/// Authentication endpoints
/// </summary>
[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/auth")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly ILogger<AuthController> _logger;
    private readonly IWebHostEnvironment _env;

    public AuthController(IAuthService authService, ILogger<AuthController> logger, IWebHostEnvironment env)
    {
        _authService = authService;
        _logger = logger;
        _env = env;
    }

    /// <summary>
    /// Register a new user with email and password
    /// </summary>
    [HttpPost("sign-up/email")]
    [ProducesResponseType(typeof(ApiResponse<AuthResponseDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _authService.RegisterAsync(request, cancellationToken);

        // Set HttpOnly cookie for JWT token
        SetAuthCookie(result.Session);

        _logger.LogInformation("User registered: {Email}", request.Email);

        return StatusCode(StatusCodes.Status201Created, new ApiResponse<AuthResponseDto>
        {
            Data = WithoutToken(result),
            Message = Messages.Auth.RegisterSuccess
        });
    }

    /// <summary>
    /// Login with email and password
    /// </summary>
    [HttpPost("sign-in/email")]
    [ProducesResponseType(typeof(ApiResponse<AuthResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request, CancellationToken cancellationToken)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var userAgent = Request.Headers.UserAgent.ToString();

        var result = await _authService.LoginAsync(request, ipAddress, userAgent, cancellationToken);

        // Set HttpOnly cookie for JWT token
        SetAuthCookie(result.Session);

        _logger.LogInformation("User logged in: {Email}", request.Email);

        return Ok(new ApiResponse<AuthResponseDto> { Data = WithoutToken(result) });
    }

    /// <summary>
    /// Get current session information
    /// </summary>
    [HttpGet("get-session")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<AuthResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetSession(CancellationToken cancellationToken)
    {
        var result = await _authService.GetSessionAsync(await GetTokenAsync(), cancellationToken)
            ?? throw new UnauthorizedAccessException(Messages.Auth.InvalidOrExpiredSession);

        return Ok(new ApiResponse<AuthResponseDto> { Data = WithoutToken(result) });
    }

    /// <summary>
    /// Logout and invalidate session
    /// </summary>
    [HttpPost("sign-out")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Logout(CancellationToken cancellationToken)
    {
        await _authService.LogoutAsync(await GetTokenAsync(), cancellationToken);

        // Clear auth cookie
        ClearAuthCookie();

        _logger.LogInformation("User logged out");

        return Ok(new ApiResponse<object> { Message = Messages.Auth.LogoutSuccess });
    }

    /// <summary>
    /// Request password reset email
    /// </summary>
    [HttpPost("forgot-password")]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto request, CancellationToken cancellationToken)
    {
        await _authService.ForgotPasswordAsync(request, cancellationToken);

        // Always return success to prevent email enumeration
        return Ok(new ApiResponse<object> { Message = Messages.Auth.ForgotPasswordSuccess });
    }

    /// <summary>
    /// Reset password with token
    /// </summary>
    [HttpPost("reset-password")]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto request, CancellationToken cancellationToken)
    {
        await _authService.ResetPasswordAsync(request, cancellationToken);

        return Ok(new ApiResponse<object> { Message = Messages.Auth.PasswordResetSuccess });
    }

    /// <summary>
    /// Change password for authenticated user
    /// </summary>
    [HttpPost("change-password")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequestDto request, CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new UnauthorizedAccessException(Messages.Auth.UserNotAuthenticated);

        await _authService.ChangePasswordAsync(userId, await GetTokenAsync(), request, cancellationToken);

        return Ok(new ApiResponse<object> { Message = Messages.Auth.PasswordChangeSuccess });
    }

    /// <summary>
    /// The token that authenticated this request, from the cookie or from the Authorization header
    /// </summary>
    private async Task<string> GetTokenAsync()
    {
        return await HttpContext.GetTokenAsync("access_token")
            ?? throw new UnauthorizedAccessException(Messages.Auth.UserNotAuthenticated);
    }

    /// <summary>
    /// Response data without the token, which is in the HttpOnly cookie: don't expose it to the frontend
    /// </summary>
    private static AuthResponseDto WithoutToken(AuthResponseDto auth)
    {
        return auth with { Session = auth.Session with { Token = string.Empty } };
    }

    private void SetAuthCookie(SessionDto session)
    {
        Response.Cookies.Append(CookieNames.AuthToken, session.Token, AuthCookieOptions(session.ExpiresAt));
    }

    private void ClearAuthCookie()
    {
        Response.Cookies.Delete(CookieNames.AuthToken, AuthCookieOptions());
    }

    private CookieOptions AuthCookieOptions(DateTime? expires = null) => new()
    {
        HttpOnly = true,
        Secure = !_env.IsDevelopment(),
        SameSite = SameSiteMode.Strict,
        Expires = expires,
        Path = "/"
    };
}
