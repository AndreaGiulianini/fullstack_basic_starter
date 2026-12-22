# **Modern Full Stack Architecture Starter**

A comprehensive, production-ready full-stack starter template designed for modern web development. This project serves as an excellent learning resource and starting point for developers working with cutting-edge technologies.

## **Technology Stack**

### **Frontend**
- **[Angular 22](https://angular.dev/)** - The modern web development platform
- **[TypeScript 6.0](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[Angular Signals](https://angular.dev/guide/signals)** - Fine-grained reactivity for state management
- **[Standalone Components](https://angular.dev/guide/components)** - Simplified component architecture without NgModules
- **[Zoneless Change Detection](https://angular.dev/guide/zoneless)** - Improved performance (default in v22)
- **[Vitest](https://vitest.dev/)** - Unit testing framework

### **Backend**
- **[ASP.NET Core 11](https://dotnet.microsoft.com/apps/aspnet)** - High-performance, cross-platform web framework
- **[Entity Framework Core 11](https://learn.microsoft.com/ef/core/)** - Modern object-database mapper
- **[ASP.NET Core Identity](https://learn.microsoft.com/aspnet/core/security/authentication/identity)** - Membership system with JWT authentication
- **[Serilog](https://serilog.net/)** - Structured logging with Elasticsearch sink
- **[OpenAPI](https://learn.microsoft.com/aspnet/core/fundamentals/openapi/overview)** + **[Scalar](https://scalar.com/)** - Built-in OpenAPI documents with interactive documentation
- **[Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)** - Separation of concerns with layered design

### **Infrastructure & DevOps**
- **[Docker](https://www.docker.com/)** - Containerization platform with multi-stage builds
- **[Traefik 3.8](https://doc.traefik.io/traefik/)** - Modern reverse proxy and load balancer
- **[PostgreSQL 19](https://www.postgresql.org/)** - Robust relational database
- **[Valkey 9](https://valkey.dev/)** - High-performance in-memory data store (Redis-compatible)
- **[Elasticsearch 9.6](https://www.elastic.co/elasticsearch)** - Search and analytics engine
- **[Kibana 9.6](https://www.elastic.co/kibana)** - Data visualization and monitoring

### **Code Quality & Development**
- **[Hot Reload](https://learn.microsoft.com/dotnet/core/tools/dotnet-watch)** - Fast development with `dotnet watch` and Angular dev server
- **Multi-stage Docker builds** - Optimized container images for dev and production
- **Health checks** - Service dependency management with Docker Compose

---

## **Architecture**

![Architecture diagram](docs/architecture.png)

Everything sits behind **Traefik**, which routes purely by path prefix: `/api` and `/reference` go to the ASP.NET Core container (priority 10), everything else to the Angular container (priority 1). Because both are served from the same origin (`http://localhost`), the browser never makes a cross-origin call in normal operation.

Unlike the other branches in this repo, the frontend is a **pure SPA** — there is no server-side rendering and no backend-for-frontend hop. Angular talks to the API directly from the browser via `HttpClient`, using the relative base URL `environment.apiUrl = "/api/v1"`.

**The orange path** traces one example client request — an authenticated `GET /api/v1/users/{id}`:

1. The browser sends the request; the JWT rides along in an `HttpOnly` cookie, so JavaScript never reads it
2. Traefik matches `PathPrefix(/api)` and forwards it to `api:5000`
3. The JWT bearer handler validates the token, then looks up its session in Postgres
4. The controller reads the user from Postgres through EF Core
5. Serilog writes to the Elasticsearch sink (`logs-api-default` data stream)

The JSON response returns back along the same hops. Valkey is connected and ready to use through `CacheService`, but so far only the healthcheck does.

**Authentication** uses ASP.NET Core Identity with JWT bearer tokens. `AuthController` writes the token into an `HttpOnly`, `SameSite=Strict` cookie (`Secure` outside Development); without the cookie, the API reads the `Authorization` header. Each token has a session in the database, so logging out or resetting the password revokes it before it expires. Client-side, `authGuard` protects `/home` and `/user`, `guestGuard` keeps authenticated users away from the login pages, and `authInterceptor` sends the cookie with every request.

> **Note:** the diagram shows the **development** topology. Postgres, Valkey, Elasticsearch and Kibana are defined in `compose_override/development.yaml` only: in production they are external services. The API documentation is registered **only when `ASPNETCORE_ENVIRONMENT=Development`**, so `/reference` is not available in production.

Diagram source: [`docs/architecture.d2`](docs/architecture.d2). Regenerate with `./docs/render.sh` (requires [D2](https://d2lang.com)).

---

## **Quick Start**

### **Prerequisites**
- Docker with Docker Compose
- Git

> **Note:** No local SDK installation required! Everything runs inside Docker containers.

### **1. Clone and Setup**
```bash
git clone -b 'migration/angular-c#' <repository-url>
cd fullstack_basic_starter
```

### **2. Environment Configuration**
```bash
cp .env.placeholder .env
```

The placeholder values work as they are for local development. Before a deployment, see [Going to Production](#going-to-production).

### **3. Start the Application**
```bash
# Development, in the foreground
./start.sh

# Development with watch mode: also rebuilds an image when its dependencies change
./start.sh -w

# Start over: delete this project's containers and volumes, database included, and rebuild the images
./start.sh -c

# Production images
./start.sh -e production

# All the options
./start.sh -h
```

In development the sources are mounted in the containers: changes are applied without a restart, with or without `-w`. The API also applies its database migrations when it starts.

`Ctrl+C` stops the containers, except in watch mode: there it only stops watching, and the containers run until `docker compose down` (see [Docker Commands](#docker-commands)).

### **4. Smoke Test**
```bash
# Healthcheck, sign-up, sign-in, protected route, frontend, log shipping
API_PREFIX=/api/v1 ES_INDEX=logs-api-default ./smoke.sh
```

---

## **Available Services**

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | [http://localhost](http://localhost) | Angular 22 application |
| **API** | [http://localhost/api/v1/healthcheck/ping](http://localhost/api/v1/healthcheck/ping) | ASP.NET Core REST API |
| **API Docs** | [http://localhost/reference](http://localhost/reference) | Interactive Scalar API documentation |
| **Traefik Dashboard** | [http://localhost:8080](http://localhost:8080) | Routes and services seen by the reverse proxy |
| **Kibana** | [http://localhost:5601](http://localhost:5601) | Log search and dashboards |
| **Elasticsearch** | [http://localhost:9200](http://localhost:9200) | Log storage |
| **PostgreSQL** | `localhost:5432` | Database, with the credentials in `.env` |
| **Valkey** | `localhost:6379` | Cache, with the password in `.env` |

Only the frontend and the API exist in production.

---

## **Project Structure**

```
fullstack_basic_starter/
├── app/                          # Angular frontend application
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/             # Code used across the features
│   │   │   │   ├── constants/    # Messages and validation rules
│   │   │   │   ├── guards/       # Route guards (auth, guest)
│   │   │   │   ├── interceptors/ # HTTP interceptors (cookie, timeout)
│   │   │   │   ├── models/       # Types of the API requests and responses
│   │   │   │   ├── services/     # Singleton services (auth, user)
│   │   │   │   └── utils/        # Error message helpers
│   │   │   ├── features/         # One folder per page
│   │   │   │   ├── auth/         # Login, register, forgot-password
│   │   │   │   ├── home/         # Home/dashboard
│   │   │   │   └── user/         # User profile
│   │   │   ├── shared/           # Components used by several pages
│   │   │   ├── app.component.ts  # Root component
│   │   │   ├── app.config.ts     # Application configuration
│   │   │   └── app.routes.ts     # Route definitions
│   │   ├── environments/         # Environment configurations
│   │   ├── styles/               # Global SCSS styles
│   │   ├── index.html            # HTML entry point
│   │   └── main.ts               # Application bootstrap
│   ├── angular.json              # Angular CLI configuration
│   ├── tsconfig.json             # TypeScript configuration
│   └── Dockerfile                # Frontend container (Node 26)
├── api/                          # ASP.NET Core backend API
│   ├── Api/                      # Web API project (presentation layer)
│   │   ├── Controllers/          # API controllers
│   │   ├── Errors/               # Error responses, all in the same format
│   │   ├── Middleware/           # Request logging
│   │   ├── Program.cs            # Application entry point
│   │   └── appsettings.json      # Configuration
│   ├── Api.Core/                 # Domain layer
│   │   ├── Constants/            # Messages and error codes
│   │   ├── DTOs/                 # Data transfer objects
│   │   ├── Entities/             # Domain entities
│   │   ├── Exceptions/           # Errors that the API reports to the client
│   │   ├── Extensions/           # Mapping from entities to DTOs
│   │   ├── Interfaces/           # Service contracts
│   │   └── Validation/           # Limits shared by the DTOs
│   ├── Api.Infrastructure/       # Infrastructure layer
│   │   ├── Data/                 # DbContext and configurations
│   │   ├── Extensions/           # Handling of the ASP.NET Core Identity errors
│   │   ├── Migrations/           # EF Core migrations
│   │   └── Services/             # Service implementations
│   ├── Api.slnx                  # Solution file
│   ├── Directory.Build.props     # Settings shared by all projects
│   ├── Directory.Packages.props  # NuGet versions for all projects
│   ├── global.json               # .NET SDK version
│   └── Dockerfile                # Backend container (.NET 11)
├── backoffice/                   # Admin dashboard (future implementation)
├── compose_override/             # Docker Compose environment overrides
│   ├── development.yaml          # Databases, Kibana, Traefik dashboard and mounted sources
│   └── production.yaml           # Production configuration
├── docs/                         # Architecture diagram and its source
├── .github/workflows/ci.yml      # Checks run on every push
├── .env.placeholder              # Template for .env
├── compose.yaml                  # Base Docker Compose configuration
├── populate.sh                   # Database migration script
├── smoke.sh                      # End-to-end smoke test
├── start.sh                      # Application startup script
└── README.md                     # This file
```

---

## **Key Features**

### **Frontend Features**
- **Zoneless** - Angular 22's default zoneless change detection for better performance
- **Signals** - Fine-grained reactivity with Angular Signals for state management
- **Standalone** - No NgModules, simplified component architecture
- **Type Safety** - Full TypeScript support with strict mode
- **Lazy Loading** - Route-based code splitting for optimal bundle size
- **Signal Forms** - Form handling with built-in validation
- **HTTP Interceptors** - Session cookie on every request, and a timeout

### **Backend Features**
- **Clean Architecture** - Separation of concerns with Api, Core, and Infrastructure layers
- **JWT Authentication** - Secure token-based authentication with ASP.NET Core Identity
- **Entity Framework Core** - Code-first database with migrations
- **Caching** - `CacheService` on top of Valkey, ready to use
- **Structured Logging** - Serilog with Elasticsearch sink for centralized logging
- **API Documentation** - OpenAPI documentation generated from the controllers and their comments
- **Health Checks** - `/api/v1/healthcheck/ping` for clients, and `/health` on the API container for PostgreSQL and Valkey

### **DevOps & Infrastructure**
- **Containerized** - Multi-stage Docker builds for development and production
- **Reverse Proxy** - Traefik with priority-based routing
- **Hot Reload** - Fast development with volume mounts
- **Health Checks** - Service dependencies with Docker Compose healthchecks
- **Centralized Logging** - Application logs in Elasticsearch, explored with Kibana
- **Continuous Integration** - GitHub Actions builds, tests and smoke-tests every push

---

## **Authentication**

### **Endpoints**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/sign-up/email` | Register new user |
| POST | `/api/v1/auth/sign-in/email` | Login with email/password |
| POST | `/api/v1/auth/sign-out` | Logout (requires auth) |
| GET | `/api/v1/auth/get-session` | Get current session (requires auth) |
| POST | `/api/v1/auth/forgot-password` | Request password reset |
| POST | `/api/v1/auth/reset-password` | Reset password with token |
| POST | `/api/v1/auth/change-password` | Change password (requires auth) |

The user endpoints (`/api/v1/users`) are in the [API docs](http://localhost/reference). Every signed-in user can read all the accounts, but can only change or delete their own.

### **Password Requirements**
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 digit

### **Example: Register**
```bash
curl -X POST http://localhost/api/v1/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123",
    "name": "John Doe"
  }'
```

### **Example: Login**
```bash
curl -X POST http://localhost/api/v1/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123"
  }'
```

---

## **Development**

### **Tests**
```bash
# Frontend unit tests, in the running container
docker exec app npm run test:ci
```

### **Database Changes**

The `populate.sh` script manages the Entity Framework Core migrations:

```bash
# After changing the entities, create a migration
./populate.sh -c AddNewFeature

# Apply the pending migrations (in development, a restart of the API does it too)
./populate.sh
```

### **Docker Commands**

`start.sh` chooses the images (`ENV`) and the Compose files. To use Compose directly, choose them once per terminal, with `production` in place of `development` for the production stack:

```bash
export ENV=development COMPOSE_FILE=compose.yaml:compose_override/development.yaml

docker compose up -d --build        # Start everything in the background
docker compose ps                   # Containers and their state
docker compose logs -f api          # Follow the logs of a service
docker compose exec api sh          # Open a shell in a container
docker compose restart api          # Restart a service
docker compose up -d --build app    # Rebuild and restart a service
docker compose down                 # Stop everything and keep the data
docker compose down -v              # Stop everything and delete the data
```

---

## **Going to Production**

`./start.sh -e production` builds the production images and starts Traefik, the frontend and the API. Before a deployment:

1. **Connect the databases** - PostgreSQL, Valkey and Elasticsearch are not included: set `DB_*`, `VALKEY_*` and `ELASTICSEARCH_*` in `.env`. The API reaches Valkey and Elasticsearch without TLS: keep them on a private network.
2. **Replace the secrets** - Every password in `.env`, and `JWT_SECRET` (`openssl rand -base64 32`).
3. **Set `BASE_URL`** - The public address of the app, used in the password reset links.
4. **Enable HTTPS** - The session cookie is `Secure` in production. Traefik already listens on port 443, but it needs a [certificate resolver](https://doc.traefik.io/traefik/reference/install-configuration/tls/certificate-resolvers/acme/); `./letsencrypt` is mounted to store the certificates.
5. **Send the emails** - Password reset links are only logged, in development: connect a mail provider in `api/Api.Infrastructure/Services/EmailService.cs`. The links open `/reset-password`, a page the app does not have yet. They depend on [keys](https://learn.microsoft.com/aspnet/core/security/data-protection/configuration/overview) that the API stores in its container: keep them somewhere else, or replacing the container breaks the links already sent.
6. **Apply the migrations** - Run `./populate.sh -e production` after every deployment that adds one: outside development the API does not apply them on its own. For deployments that must be reviewed first, EF Core also offers [SQL scripts and bundles](https://learn.microsoft.com/ef/core/managing-schemas/migrations/applying).

---

## **Learning Opportunities**

This project is perfect for learning modern web development concepts:

1. **Angular Signals** - Master reactive state management with Angular's Signals API
2. **Clean Architecture** - Understand separation of concerns in .NET applications
3. **JWT Authentication** - Implement secure token-based authentication
4. **Entity Framework Core** - Learn code-first database development with migrations
5. **Docker Compose** - Multi-container application orchestration
6. **Reverse Proxy** - Configure Traefik for routing and load balancing
7. **Centralized Logging** - Search the logs of the API in Elasticsearch with Kibana

---

## **Future Enhancements**

- [ ] **Unit Tests** - xUnit for .NET, more Vitest coverage for Angular
- [ ] **E2E Tests** - Playwright or Cypress integration
- [ ] **Reset Password Page** - The API is ready, the page is missing
- [ ] **Continuous Deployment** - Publish and deploy the images from GitHub Actions
- [ ] **OAuth Providers** - Google, GitHub, Microsoft authentication
- [ ] **Real-time Features** - SignalR for WebSocket support
- [ ] **Admin Dashboard** - User management backoffice
- [ ] **Kubernetes** - Production deployment manifests

---

## **Contributing**

We welcome contributions! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### **Development Guidelines**
- Follow existing code patterns and architecture
- Add tests for new features
- Update documentation as needed
- Ensure Docker builds pass

---

## **License**

This project is licensed under the **MIT License**.

---

## **Acknowledgments**

- [Angular Team](https://angular.dev/) for the powerful framework
- [.NET Team](https://dotnet.microsoft.com/) for ASP.NET Core
- [Docker Team](https://www.docker.com/) for containerization
- [Traefik Team](https://traefik.io/) for the excellent reverse proxy
- All contributors and the open-source community

---

**Star this repository if you find it helpful!**
