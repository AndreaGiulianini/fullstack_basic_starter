namespace Api.Core.Entities;

/// <summary>
/// An entity whose UpdatedAt is set by the database context at every change
/// </summary>
public interface ITimestamped
{
    DateTime UpdatedAt { get; set; }
}
