using System.ComponentModel.DataAnnotations;
using Api.Core.Validation;

namespace Api.Core.DTOs;

// The properties of the request DTOs are not `required`: the JSON reader would reject a missing field
// with a technical message, before [Required] can answer with its own

/// <summary>
/// Login request DTO
/// </summary>
public record LoginRequestDto
{
    [Required(ErrorMessage = ValidationConstants.Email.Required)]
    [EmailAddress(ErrorMessage = ValidationConstants.Email.Invalid)]
    [StringLength(ValidationConstants.Email.MaxLength, ErrorMessage = ValidationConstants.Email.MaxExceeded)]
    public string Email { get; init; } = string.Empty;

    [Required(ErrorMessage = ValidationConstants.Password.Required)]
    [StringLength(ValidationConstants.Password.MaxLength, ErrorMessage = ValidationConstants.Password.MaxExceeded)]
    public string Password { get; init; } = string.Empty;

    public bool RememberMe { get; init; }
}

/// <summary>
/// Register request DTO
/// </summary>
public record RegisterRequestDto
{
    [Required(ErrorMessage = ValidationConstants.Email.Required)]
    [EmailAddress(ErrorMessage = ValidationConstants.Email.Invalid)]
    [StringLength(ValidationConstants.Email.MaxLength, ErrorMessage = ValidationConstants.Email.MaxExceeded)]
    public string Email { get; init; } = string.Empty;

    [Required(ErrorMessage = ValidationConstants.Password.Required)]
    [StringLength(ValidationConstants.Password.MaxLength, MinimumLength = ValidationConstants.Password.MinLength, ErrorMessage = ValidationConstants.Password.Range)]
    [RegularExpression(ValidationConstants.PasswordRegex, ErrorMessage = ValidationConstants.PasswordRegexError)]
    public string Password { get; init; } = string.Empty;

    [StringLength(ValidationConstants.Name.MaxLength, ErrorMessage = ValidationConstants.Name.MaxExceeded)]
    [RegularExpression(ValidationConstants.NameRegex, ErrorMessage = ValidationConstants.NameRegexError)]
    public string? Name { get; init; }
}

/// <summary>
/// Authentication response DTO
/// </summary>
public record AuthResponseDto
{
    public required UserDto User { get; init; }
    public required SessionDto Session { get; init; }
}

/// <summary>
/// Session DTO
/// </summary>
public record SessionDto
{
    public required string Token { get; init; }
    public DateTime ExpiresAt { get; init; }
}

/// <summary>
/// Forgot password request DTO
/// </summary>
public record ForgotPasswordRequestDto
{
    [Required(ErrorMessage = ValidationConstants.Email.Required)]
    [EmailAddress(ErrorMessage = ValidationConstants.Email.Invalid)]
    [StringLength(ValidationConstants.Email.MaxLength, ErrorMessage = ValidationConstants.Email.MaxExceeded)]
    public string Email { get; init; } = string.Empty;
}

/// <summary>
/// Reset password request DTO
/// </summary>
public record ResetPasswordRequestDto
{
    [Required(ErrorMessage = ValidationConstants.Token.Required)]
    [StringLength(ValidationConstants.Token.MaxLength, ErrorMessage = ValidationConstants.Token.Invalid)]
    public string Token { get; init; } = string.Empty;

    [Required(ErrorMessage = ValidationConstants.Password.NewRequired)]
    [StringLength(ValidationConstants.Password.MaxLength, MinimumLength = ValidationConstants.Password.MinLength, ErrorMessage = ValidationConstants.Password.Range)]
    [RegularExpression(ValidationConstants.PasswordRegex, ErrorMessage = ValidationConstants.PasswordRegexError)]
    public string NewPassword { get; init; } = string.Empty;
}

/// <summary>
/// Change password request DTO
/// </summary>
public record ChangePasswordRequestDto
{
    [Required(ErrorMessage = ValidationConstants.Password.CurrentRequired)]
    [StringLength(ValidationConstants.Password.MaxLength, ErrorMessage = ValidationConstants.Password.MaxExceeded)]
    public string CurrentPassword { get; init; } = string.Empty;

    [Required(ErrorMessage = ValidationConstants.Password.NewRequired)]
    [StringLength(ValidationConstants.Password.MaxLength, MinimumLength = ValidationConstants.Password.MinLength, ErrorMessage = ValidationConstants.Password.Range)]
    [RegularExpression(ValidationConstants.PasswordRegex, ErrorMessage = ValidationConstants.PasswordRegexError)]
    public string NewPassword { get; init; } = string.Empty;
}
