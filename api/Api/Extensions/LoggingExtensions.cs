using Elastic.Ingest.Elasticsearch;
using Elastic.Ingest.Elasticsearch.DataStreams;
using Elastic.Serilog.Sinks;
using Elastic.Transport;
using Serilog;

namespace Api.Extensions;

/// <summary>
/// Extension method that sends the logs to the console and to Elasticsearch
/// </summary>
public static class LoggingExtensions
{
    public static void AddLogging(this WebApplicationBuilder builder)
    {
        builder.Services.AddSerilog((services, logger) =>
        {
            logger
                .ReadFrom.Configuration(builder.Configuration)
                .ReadFrom.Services(services)
                .Enrich.FromLogContext()
                .Enrich.WithMachineName()
                .Enrich.WithEnvironmentName()
                .WriteTo.Console();

            var elasticsearch = builder.Configuration.GetSection("Elasticsearch");

            // Without an address, the logs go to the console only
            if (elasticsearch["Uri"] is not { Length: > 0 } uri)
                return;

            logger.WriteTo.Elasticsearch(
                [new Uri(uri)],
                options =>
                {
                    options.DataStream = new DataStreamName("logs", "api", "default");
                    options.BootstrapMethod = BootstrapMethod.Silent;
                },
                transport =>
                {
                    if (elasticsearch["Username"] is { Length: > 0 } username)
                        transport.Authentication(new BasicAuthentication(username, elasticsearch["Password"] ?? string.Empty));
                });
        });
    }
}
