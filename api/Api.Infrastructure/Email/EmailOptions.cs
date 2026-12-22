using System.ComponentModel.DataAnnotations;

namespace Api.Infrastructure.Email;

/// <summary>
/// The "Email" section of the configuration
/// </summary>
public class EmailOptions
{
    public const string SectionName = "Email";

    /// <summary>
    /// Public address of the application, where the links of the emails lead
    /// </summary>
    [Required, Url]
    public string BaseUrl { get; set; } = string.Empty;
}
