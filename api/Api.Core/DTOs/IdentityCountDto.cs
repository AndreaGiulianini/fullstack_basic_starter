using System.ComponentModel.DataAnnotations;

namespace Api.Core.DTOs;

/// <summary>
/// The amount of the asynchronous counter: the API sends back the one it receives
/// </summary>
public record IdentityCountDto
{
    [Range(0, int.MaxValue)]
    public required int Amount { get; init; }
}
