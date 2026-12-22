# =============================================================================
# .NET 11 API Dockerfile
# Multi-stage build for development and production
# =============================================================================

# -----------------------------------------------------------------------------
# Base stage - Restore dependencies
# -----------------------------------------------------------------------------
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS base

WORKDIR /src

# Copy the files that choose the SDK and the packages
COPY global.json Directory.Build.props Directory.Packages.props ./
COPY Api/Api.csproj ./Api/
COPY Api.Core/Api.Core.csproj ./Api.Core/
COPY Api.Infrastructure/Api.Infrastructure.csproj ./Api.Infrastructure/

# Restore dependencies
RUN dotnet restore Api/Api.csproj

# Copy all source files
COPY . .

# -----------------------------------------------------------------------------
# Development stage
# -----------------------------------------------------------------------------
FROM base AS development

# Install EF Core tools (dotnet-tools.json)
RUN dotnet tool restore

EXPOSE 5000

ENV ASPNETCORE_HTTP_PORTS=5000
ENV ASPNETCORE_ENVIRONMENT=Development

# Restart at every change: a hot reload would ignore the new endpoints and services
CMD ["dotnet", "watch", "--no-hot-reload", "run", "--project", "Api/Api.csproj", "--no-launch-profile"]

# -----------------------------------------------------------------------------
# Build stage - Publish for production
# -----------------------------------------------------------------------------
FROM base AS build

RUN dotnet publish Api/Api.csproj -c Release -o /app/publish --no-restore

# -----------------------------------------------------------------------------
# Production stage
# -----------------------------------------------------------------------------
FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS production

WORKDIR /app

# Copy published application
COPY --from=build /app/publish .

EXPOSE 5000

ENV ASPNETCORE_HTTP_PORTS=5000

USER $APP_UID

ENTRYPOINT ["dotnet", "Api.dll"]
