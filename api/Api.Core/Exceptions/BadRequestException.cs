namespace Api.Core.Exceptions;

/// <summary>
/// A request refused for a reason the client should know: the message goes into the response
/// </summary>
public class BadRequestException : Exception
{
    public BadRequestException(string message)
        : base(message)
    {
    }
}
