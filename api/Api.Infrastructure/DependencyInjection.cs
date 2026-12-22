using Api.Core.Entities;
using Api.Core.Interfaces;
using Api.Infrastructure.Data;
using Api.Infrastructure.Email;
using Api.Infrastructure.HealthChecks;
using Api.Infrastructure.Identity;
using Api.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Api.Infrastructure;

/// <summary>
/// Registers the database, the cache, the accounts and the services of the API
/// </summary>
public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        // =====================================================================
        // DATABASE AND CACHE
        // =====================================================================
        services.AddDbContext<ApplicationDbContext>(options => options
            .UseNpgsql(configuration.GetConnectionString("DefaultConnection"))
            .UseSnakeCaseNamingConvention());

        services.AddStackExchangeRedisCache(options =>
            options.Configuration = configuration.GetConnectionString("Redis"));

        services.AddHealthChecks()
            .AddDbContextCheck<ApplicationDbContext>("database")
            .AddCheck<CacheHealthCheck>("cache");

        // =====================================================================
        // ACCOUNTS AND SESSIONS
        // =====================================================================
        services.AddIdentityApiEndpoints<ApplicationUser>(options =>
            {
                options.Password.RequiredLength = 8;
                options.Password.RequireNonAlphanumeric = false;
                options.User.RequireUniqueEmail = true;
                options.User.AllowedUserNameCharacters = string.Empty; // Any: the user name is the email
            })
            .AddEntityFrameworkStores<ApplicationDbContext>();

        // The keys of the cookies stay in the database: in the container, a new version would sign everyone out
        services.AddDataProtection().PersistKeysToDbContext<ApplicationDbContext>();

        services.AddSingleton<ITicketStore, CacheTicketStore>();
        services.AddOptions<CookieAuthenticationOptions>(IdentityConstants.ApplicationScheme)
            .Configure<ITicketStore>((options, ticketStore) => options.SessionStore = ticketStore);

        services.AddTransient<IEmailSender<ApplicationUser>, LoggingEmailSender>();
        services.AddOptions<EmailOptions>()
            .BindConfiguration(EmailOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();

        // =====================================================================
        // SERVICES
        // =====================================================================
        services.AddScoped<IUserService, UserService>();

        return services;
    }
}
