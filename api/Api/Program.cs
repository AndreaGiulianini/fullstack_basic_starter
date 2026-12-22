using System.Text;
using Api.Core.Constants;
using Api.Core.Entities;
using Api.Core.Interfaces;
using Api.Errors;
using Api.Infrastructure.Data;
using Api.Infrastructure.Services;
using Api.Middleware;
using Elastic.Ingest.Elasticsearch;
using Elastic.Ingest.Elasticsearch.DataStreams;
using Elastic.Serilog.Sinks;
using Elastic.Transport;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.ModelBinding.Metadata;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Scalar.AspNetCore;
using Serilog;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// =============================================================================
// SERILOG CONFIGURATION
// =============================================================================
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithEnvironmentName()
    .WriteTo.Console()
    .WriteTo.Elasticsearch(
        [new Uri(builder.Configuration["Elasticsearch:Uri"] ?? "http://localhost:9200")],
        options =>
        {
            options.DataStream = new DataStreamName("logs", "api", "default");
            options.BootstrapMethod = BootstrapMethod.Silent;
        },
        transport =>
        {
            if (builder.Configuration["Elasticsearch:Username"] is { Length: > 0 } username)
            {
                transport.Authentication(new BasicAuthentication(username, builder.Configuration["Elasticsearch:Password"] ?? string.Empty));
            }
        })
    .CreateLogger();

builder.Host.UseSerilog();

// =============================================================================
// DATABASE CONFIGURATION
// =============================================================================
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// =============================================================================
// IDENTITY CONFIGURATION
// =============================================================================
builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    // Password settings
    options.Password.RequireDigit = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequiredLength = 8;

    // Lockout settings
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.AllowedForNewUsers = true;

    // User settings
    options.User.RequireUniqueEmail = true;
    options.User.AllowedUserNameCharacters = string.Empty; // Any: the user name is the email, checked by the DTOs
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

// =============================================================================
// JWT AUTHENTICATION
// =============================================================================
var jwtSecret = Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Secret"] ?? string.Empty);
if (jwtSecret.Length < 32)
    throw new InvalidOperationException(Messages.Auth.JwtSecretTooShort);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(jwtSecret),
        ClockSkew = TimeSpan.Zero
    };

    options.Events = new JwtBearerEvents
    {
        // Without the cookie, the token is read from the Authorization header
        OnMessageReceived = context =>
        {
            context.Token = context.Request.Cookies[CookieNames.AuthToken];

            return Task.CompletedTask;
        },

        // A valid signature is not enough: the session ends at logout and when the password changes
        OnTokenValidated = async context =>
        {
            var authService = context.HttpContext.RequestServices.GetRequiredService<IAuthService>();
            var token = ((JsonWebToken)context.SecurityToken).EncodedToken;

            if (!await authService.ValidateTokenAsync(token, context.HttpContext.RequestAborted))
                context.Fail(Messages.Auth.InvalidOrExpiredSession);
        }
    };
});

builder.Services.AddAuthorization();

// =============================================================================
// REDIS/VALKEY CONFIGURATION
// =============================================================================
var redisConnectionString = builder.Configuration["Redis:ConnectionString"] ?? "localhost:6379";
builder.Services.AddSingleton<IConnectionMultiplexer>(sp =>
    ConnectionMultiplexer.Connect(redisConnectionString));

// =============================================================================
// HEALTH CHECKS
// =============================================================================
builder.Services.AddHealthChecks()
    .AddNpgSql(
        builder.Configuration.GetConnectionString("DefaultConnection")!,
        name: "postgresql",
        tags: new[] { "db", "sql", "postgresql" })
    .AddRedis(
        redisConnectionString,
        name: "redis",
        tags: new[] { "cache", "redis" });

// =============================================================================
// SERVICES REGISTRATION
// =============================================================================
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ICacheService, CacheService>();
builder.Services.AddScoped<IEmailService, EmailService>();

// =============================================================================
// API VERSIONING AND OPENAPI
// =============================================================================
builder.Services.AddApiVersioning(options =>
{
    options.DefaultApiVersion = new Asp.Versioning.ApiVersion(1, 0);
    options.ReportApiVersions = true;
    options.ApiVersionReader = new Asp.Versioning.UrlSegmentApiVersionReader();
})
.AddMvc()
.AddApiExplorer(options =>
{
    options.GroupNameFormat = "'v'VVV";
    options.SubstituteApiVersionInUrl = true;
});

// One document per API version: the name is the version group and selects its endpoints
builder.Services.AddOpenApi("v1", options =>
{
    options.AddDocumentTransformer((document, _, _) =>
    {
        document.Info.Title = "Fullstack API";
        document.Info.Version = "v1";
        document.Info.Description = "API for the fullstack application";
        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
        document.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT"
        };

        return Task.CompletedTask;
    });

    // Only the endpoints with [Authorize] ask for the token
    options.AddOperationTransformer((operation, context, _) =>
    {
        if (context.Description.ActionDescriptor.EndpointMetadata.OfType<IAuthorizeData>().Any())
        {
            var bearer = new OpenApiSecuritySchemeReference("Bearer", context.Document);
            operation.Security = [new OpenApiSecurityRequirement { [bearer] = [] }];
        }

        return Task.CompletedTask;
    });
});

// =============================================================================
// CONTROLLERS AND ERRORS
// =============================================================================
builder.Services
    // Validation errors name the fields as they are written in the JSON
    .AddControllers(options => options.ModelMetadataDetailsProviders.Add(new SystemTextJsonValidationMetadataProvider()))
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory = ApiErrors.FromModelState;
        options.SuppressMapClientErrors = true;
    });
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddProblemDetails();

// =============================================================================
// CORS
// =============================================================================
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(
                builder.Configuration["Cors:AllowedOrigins"]?.Split(',') ?? ["http://localhost:4200"])
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

var app = builder.Build();

// =============================================================================
// MIDDLEWARE PIPELINE
// =============================================================================
app.UseRequestLogging();
app.UseExceptionHandler();
app.UseStatusCodePages(ApiErrors.FromStatusCode);

if (app.Environment.IsDevelopment())
{
    const string openApiRoute = "/reference/openapi/{documentName}.json";

    app.MapOpenApi(openApiRoute);
    app.MapScalarApiReference("/reference", options => options.WithOpenApiRoutePattern(openApiRoute));
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

// Map health check endpoint
app.MapHealthChecks("/health");

app.MapControllers();

// =============================================================================
// DATABASE MIGRATION AND APPLICATION STARTUP
// =============================================================================
try
{
    // `--migrate` applies the pending migrations and exits (see populate.sh).
    // In development they are applied at every start
    var migrateOnly = args.Contains("--migrate");

    if (migrateOnly || app.Environment.IsDevelopment())
    {
        await using var scope = app.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().Database.MigrateAsync();
        Log.Information("Database migrations applied");
    }

    if (!migrateOnly)
    {
        Log.Information("Starting API on {Urls}", builder.Configuration["ASPNETCORE_URLS"] ?? "http://localhost:5000");
        await app.RunAsync();
    }
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
    Environment.ExitCode = 1;
}
finally
{
    Log.CloseAndFlush();
}
