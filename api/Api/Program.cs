using Api.Endpoints;
using Api.Extensions;
using Api.Infrastructure;
using Api.Infrastructure.Data;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using Serilog;

// Logs the problems of the startup, until AddLogging replaces it
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    var builder = WebApplication.CreateBuilder(args);

    // =========================================================================
    // SERVICES
    // =========================================================================
    builder.AddLogging();
    builder.Services.AddInfrastructure(builder.Configuration);
    builder.Services.AddAuthorization();
    builder.Services.AddRateLimiting();
    builder.Services.AddProblemDetails();
    builder.Services.AddValidation();
    builder.Services.AddOpenApi();

    var app = builder.Build();

    // =========================================================================
    // MIDDLEWARE PIPELINE
    // =========================================================================
    app.UseSerilogRequestLogging();
    app.UseExceptionHandler();
    app.UseStatusCodePages();
    app.UseRateLimiter();
    app.UseAuthentication();
    app.UseAuthorization();

    // =========================================================================
    // ENDPOINTS
    // =========================================================================
    // Live: the process answers. Ready: the database and the cache answer too
    app.MapHealthChecks("/api/health/live", new HealthCheckOptions { Predicate = _ => false });
    app.MapHealthChecks("/api/health/ready");

    var api = app.MapGroup("/api/v1");
    api.MapAuthEndpoints();
    api.MapUserEndpoints();
    api.MapCounterEndpoints();

    if (app.Environment.IsDevelopment())
    {
        // Traefik sends to the API the paths under /api and /reference only
        const string openApiRoute = "/reference/openapi/{documentName}.json";

        app.MapOpenApi(openApiRoute);
        app.MapScalarApiReference("/reference", options => options.WithOpenApiRoutePattern(openApiRoute));
    }

    // =========================================================================
    // DATABASE MIGRATION AND APPLICATION STARTUP
    // =========================================================================
    // `--migrate` applies the pending migrations and exits (see populate.sh).
    // In development they are applied at every start
    var migrateOnly = args.Contains("--migrate");

    if (migrateOnly || app.Environment.IsDevelopment())
    {
        await using var scope = app.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().Database.MigrateAsync();
    }

    if (!migrateOnly)
        await app.RunAsync();
}
// dotnet ef stops the application as soon as it is built
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
    Environment.ExitCode = 1;
}
finally
{
    await Log.CloseAndFlushAsync();
}
