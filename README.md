# **Modern Full Stack Architecture Starter**

A comprehensive, production-ready full-stack starter template designed for modern web development. This project serves as an excellent learning resource and starting point for developers working with cutting-edge technologies.

## **Technology Stack**

### **Frontend**
- **[Angular 22](https://angular.dev/)** - The modern web development platform
- **[TypeScript 6.0](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[Angular Signals](https://angular.dev/guide/signals)** - Fine-grained reactivity for state management
- **[Signal Forms](https://angular.dev/guide/forms/signals/overview)** - Typed forms with built-in validation
- **[Standalone Components](https://angular.dev/guide/components)** - Simplified component architecture without NgModules
- **[Zoneless Change Detection](https://angular.dev/guide/zoneless)** - Improved performance (default in v22)
- **[Vitest](https://vitest.dev/)** - Unit testing framework

### **Backend**
- **[ASP.NET Core 11](https://dotnet.microsoft.com/apps/aspnet)** - High-performance, cross-platform web framework
- **[Minimal APIs](https://learn.microsoft.com/aspnet/core/fundamentals/minimal-apis/overview)** - Endpoints as plain methods, without controllers
- **[Entity Framework Core 11](https://learn.microsoft.com/ef/core/)** - Modern object-database mapper
- **[ASP.NET Core Identity](https://learn.microsoft.com/aspnet/core/security/authentication/identity-api-authorization)** - Accounts and their endpoints, with cookie sessions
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
- **[angular-eslint](https://github.com/angular-eslint/angular-eslint)** and **[Prettier](https://prettier.io/)** - Lint and format of the frontend
- **[dotnet format](https://learn.microsoft.com/dotnet/core/tools/dotnet-format)** - Code style of the API, from its `.editorconfig`
- **[xUnit](https://xunit.net/)** and **[Testcontainers](https://dotnet.testcontainers.org/)** - Tests of the API on a real PostgreSQL and Valkey
- **Multi-stage Docker builds** - Optimized container images for dev and production
- **Live reload** - Fast development with `dotnet watch` and the Angular dev server

---

## **Architecture**

![Architecture diagram](docs/architecture.png)

Everything sits behind **Traefik**, which routes purely by path prefix: `/api` and `/reference` go to the ASP.NET Core container, everything else to the Angular container. Because both are served from the same origin (`http://localhost`), there is no CORS configuration anywhere in the stack.

Unlike the other branches in this repo, the frontend is a **pure SPA** — there is no server-side rendering and no backend-for-frontend hop. Angular talks to the API directly from the browser via `HttpClient`, with relative addresses such as `/api/v1/users/me`. In production, nginx serves its static files.

**The orange path** traces one example client request — an authenticated `GET /api/v1/users/me`:

1. The browser sends the request with its session cookie, which is `HttpOnly`: JavaScript never reads it
2. Traefik matches `PathPrefix(/api)` and forwards it to `api:5000`
3. ASP.NET Core Identity reads the session from Valkey
4. The endpoint reads the user from Postgres through EF Core
5. Serilog writes to the Elasticsearch sink (`logs-api-default` data stream)

The JSON response returns back along the same hops.

**The API has three projects**, and their dependencies point inwards: `Api` (endpoints and startup) uses `Api.Infrastructure` (database, sessions, emails), and both use `Api.Core` (entities, DTOs and interfaces), which knows neither of them.

**Authentication** uses the endpoints of ASP.NET Core Identity. The login writes an `HttpOnly`, `SameSite=Lax` cookie (`Secure` over HTTPS) that only holds the key of the session. The session itself is in Valkey, so a logout ends it on the server too. A client that is not a browser can ask the same endpoint for bearer tokens. In the app, `authGuard` protects the pages of the signed-in users, `guestGuard` keeps them away from the login pages, and `authInterceptor` goes back to the login page when the session has ended.

> **Note:** the diagram shows the **development** topology. Postgres, Valkey, Elasticsearch and Kibana are defined in `compose_override/development.yaml` only: in production they are external services. The API documentation is registered **only when `ASPNETCORE_ENVIRONMENT=Development`**, so `/reference` is not available in production.

Diagram source: [`docs/architecture.d2`](docs/architecture.d2). Regenerate with `./docs/render.sh` (requires [D2](https://d2lang.com)).

---

## **Quick Start**

### **Prerequisites**
- Docker with Docker Compose
- Git

> **Note:** No local SDK installation required! Everything runs inside Docker containers. Only the [checks](#code-quality) need the SDKs on your machine.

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

# Development with watch mode: source changes reach the running containers
./start.sh -w

# Start over: delete this project's containers and volumes, database included, and rebuild the images
./start.sh -c

# Production images
./start.sh -e production

# All the options
./start.sh -h
```

Without `-w` the containers run the sources copied at build time: after a change, run `./start.sh` again. In development the API also applies its database migrations when it starts.

`Ctrl+C` stops the containers, except in watch mode: there it only stops watching, and the containers run until `docker compose down` (see [Docker Commands](#docker-commands)).

### **4. Smoke Test**
```bash
# Health check, registration, login, protected route, logout, frontend, API docs, log shipping
./smoke.sh
```

---

## **Available Services**

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | [http://localhost](http://localhost) | Angular 22 application |
| **API** | [http://localhost/api/health/ready](http://localhost/api/health/ready) | ASP.NET Core REST API, here its health check |
| **API Docs** | [http://localhost/reference](http://localhost/reference) | Interactive Scalar API documentation |
| **Traefik Dashboard** | [http://localhost:8080](http://localhost:8080) | Routes and services seen by the reverse proxy |
| **Kibana** | [http://localhost:5601](http://localhost:5601) | Log search and dashboards |
| **Elasticsearch** | [http://localhost:9200](http://localhost:9200) | Log storage |
| **PostgreSQL** | `localhost:5432` | Database, with the credentials in `.env` |
| **Valkey** | `localhost:6379` | Sessions, with the password in `.env` |

Only the frontend and the API exist in production.

---

## **Project Structure**

```
fullstack_basic_starter/
├── app/                          # Angular frontend application
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/             # Session, guards, login, registration, password reset
│   │   │   ├── forms/            # Error messages of the forms
│   │   │   ├── home/             # Home page
│   │   │   ├── layout/           # Header of the signed-in pages
│   │   │   ├── not-found/        # Page for the unknown addresses
│   │   │   ├── profile/          # Profile page
│   │   │   ├── app.ts            # Root component
│   │   │   ├── app.config.ts     # Application configuration
│   │   │   └── app.routes.ts     # Route definitions
│   │   ├── index.html            # HTML entry point
│   │   ├── main.ts               # Application bootstrap
│   │   ├── proxy.conf.json       # Where the dev server forwards the API requests
│   │   └── styles.scss           # Global styles
│   ├── public/                   # Static assets
│   ├── angular.json              # Angular CLI configuration
│   ├── eslint.config.js          # Lint rules
│   ├── nginx.conf                # Serves the built application in production
│   └── Dockerfile                # Frontend container configuration
├── api/                          # ASP.NET Core backend API
│   ├── Api/                      # Web project (presentation layer)
│   │   ├── Endpoints/            # Minimal API endpoints
│   │   ├── Extensions/           # Logging configuration
│   │   ├── Api.http              # Example requests, to send from the editor
│   │   ├── Program.cs            # Application entry point
│   │   └── appsettings.json      # Configuration
│   ├── Api.Core/                 # Domain layer
│   │   ├── DTOs/                 # Data transfer objects
│   │   ├── Entities/             # Domain entities
│   │   ├── Extensions/           # Mapping from entities to DTOs
│   │   └── Interfaces/           # Service contracts
│   ├── Api.Infrastructure/       # Infrastructure layer
│   │   ├── Data/                 # DbContext
│   │   ├── Email/                # Emails of the accounts
│   │   ├── HealthChecks/         # Check of the cache
│   │   ├── Identity/             # Sessions in the cache
│   │   ├── Migrations/           # EF Core migrations
│   │   ├── Services/             # Service implementations
│   │   └── DependencyInjection.cs # Registers all of the above
│   ├── tests/Api.Tests/          # Integration tests
│   ├── Api.slnx                  # Solution file
│   ├── Directory.Build.props     # Settings shared by all projects
│   ├── Directory.Packages.props  # NuGet versions for all projects
│   ├── global.json               # .NET SDK version
│   └── Dockerfile                # Backend container configuration
├── backoffice/                   # Admin dashboard (future implementation)
├── compose_override/             # Docker Compose environment overrides
│   ├── development.yaml          # Databases, Kibana, Traefik dashboard and watch mode
│   └── production.yaml           # Production configuration
├── docs/                         # Architecture diagram and its source
├── .github/workflows/ci.yml      # Checks run on every push
├── .env.placeholder              # Template for .env
├── compose.yaml                  # Base Docker Compose configuration
├── populate.sh                   # Creates and applies the database migrations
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
- **Signal Forms** - Built-in validation, with the errors of the API next to their fields
- **HTTP Interceptors** - A timeout for every request, and the login page when the session has ended

### **Backend Features**
- **Clean Architecture** - Separation of concerns with Api, Core, and Infrastructure layers
- **Authentication** - Registration, login, email confirmation, password reset and 2FA from ASP.NET Core Identity
- **Sessions in Valkey** - A logout ends the session on the server, and a new container keeps everyone signed in
- **Entity Framework Core** - Code-first database with migrations
- **Validation** - Checked before the endpoints run, with the same error format everywhere ([Problem Details](https://www.rfc-editor.org/rfc/rfc9457))
- **Structured Logging** - Serilog with Elasticsearch sink for centralized logging
- **API Documentation** - OpenAPI documentation generated from the endpoints and their comments
- **Health Checks** - `/api/health/live` for the process, `/api/health/ready` for PostgreSQL and Valkey too

### **DevOps & Infrastructure**
- **Containerized** - Multi-stage Docker builds for development and production
- **Reverse Proxy** - Traefik in front of the frontend and the API
- **Live Reload** - Watch mode copies the changes to the running containers
- **Health Checks** - Service dependencies with Docker Compose healthchecks
- **Centralized Logging** - Application logs in Elasticsearch, explored with Kibana
- **Continuous Integration** - GitHub Actions checks, tests, builds and smoke-tests every push
- **Security** - In production the frontend and the API run without root privileges

---

## **Authentication**

### **Endpoints**

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Create an account, and email the link that confirms the address |
| POST | `/api/v1/auth/login?useCookies=true` | Sign in with a session cookie |
| POST | `/api/v1/auth/logout` | End the session (requires auth) |
| GET | `/api/v1/auth/confirmEmail` | Confirm the address: the link in the email leads here |
| POST | `/api/v1/auth/resendConfirmationEmail` | Send that email again |
| POST | `/api/v1/auth/forgotPassword` | Email the link to reset the password, if the address is confirmed |
| POST | `/api/v1/auth/resetPassword` | Set a new password with the code in that link |
| GET, POST | `/api/v1/auth/manage/info` | Read or change the email and the password (requires auth) |
| POST | `/api/v1/auth/manage/2fa` | Turn two-factor authentication on or off (requires auth) |
| GET, PUT, DELETE | `/api/v1/users/me` | Read, replace or delete the account of the signed-in user (requires auth) |

They all come from Identity, except the logout and the last one. The [API docs](http://localhost/reference) list their fields. This starter has no roles: users only reach their own account.

In development the emails are not sent: the API writes their links to its log.

```bash
docker compose logs api | grep 'Email to user'
```

### **Password Requirements**
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 digit

### **Example: Register**
```bash
curl -X POST http://localhost/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123"
  }'
```

### **Example: Login**
```bash
# Save the session cookie
curl -c /tmp/cookies.txt -X POST "http://localhost/api/v1/auth/login?useCookies=true" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123"
  }'

# Send it with the next requests
curl -b /tmp/cookies.txt http://localhost/api/v1/users/me
```

Without `useCookies` the answer has the bearer tokens instead: [`api/Api/Api.http`](api/Api/Api.http) shows how to use them.

---

## **Development**

### **Code Quality**

**Frontend** — in `app/`, after `npm ci`. It needs Node.js 26 on your machine, the version of the Docker images:

```bash
npm run lint           # Lint
npm run format         # Format
npm test               # Run the tests, again at every change
npm run build          # Production build
```

**API** — in `api/`. It needs the .NET 11 SDK on your machine, and Docker for the databases that the tests start:

```bash
dotnet format          # Fix the code style
dotnet test            # Run the tests
```

### **Running Outside Docker**

To debug the frontend or the API from your editor, keep the stack running and start them on your machine:

```bash
# In app/: http://localhost:4200 uses the API of the stack (see src/proxy.conf.json)
npm start

# In api/: http://localhost:5080 uses the databases of the stack (see appsettings.Development.json)
dotnet run --project Api
```

To connect the two, write the address of the second in `src/proxy.conf.json`.

### **Database Changes**

```bash
# After changing the entities, create a migration (without -w, run ./start.sh again first: the container needs the new code)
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

1. **Connect the databases** - PostgreSQL, Valkey and Elasticsearch are not included: set `DB_*`, `VALKEY_*` and `ELASTICSEARCH_*` in `.env`. The API reaches Valkey and Elasticsearch without TLS: keep them on a private network. Without `ELASTICSEARCH_HOST` the logs only go to the console.
2. **Replace the passwords** - All the ones in `.env`.
3. **Set the public address** - `BASE_URL` in `.env` is where the links of the emails lead. `AllowedHosts` in `api/Api/appsettings.json` can then refuse the requests for any other name.
4. **Enable HTTPS** - Passwords and session cookies travel with the requests. Traefik already listens on port 443, but it needs a [certificate resolver](https://doc.traefik.io/traefik/reference/install-configuration/tls/certificate-resolvers/acme/); `./letsencrypt` is mounted to store the certificates.
5. **Send the emails** - Connect a mail provider in `api/Api.Infrastructure/Email/LoggingEmailSender.cs`: until then nobody can confirm an address or reset a password.
6. **Apply the migrations** - Run `./populate.sh -e production` at the first deployment, and after every one that adds a migration: outside development the API does not apply them on its own. For deployments that must be reviewed first, EF Core also offers [SQL scripts and bundles](https://learn.microsoft.com/ef/core/managing-schemas/migrations/applying).
7. **Protect the keys** - The keys that encrypt the session cookies are in the database, readable by whoever can read it: ASP.NET Core can [encrypt them](https://learn.microsoft.com/aspnet/core/security/data-protection/implementation/key-encryption-at-rest) with a certificate.

---

## **Learning Opportunities**

This project is perfect for learning modern web development concepts:

1. **Angular Signals** - Master reactive state management with Angular's Signals API
2. **Clean Architecture** - Understand separation of concerns in .NET applications
3. **Cookie Authentication** - Sign users in with ASP.NET Core Identity and sessions that can be revoked
4. **Entity Framework Core** - Learn code-first database development with migrations
5. **Integration Tests** - Test a whole API on real databases with Testcontainers
6. **Docker Compose** - Multi-container application orchestration
7. **Reverse Proxy** - Configure Traefik for routing and load balancing
8. **Centralized Logging** - Search the logs of the API in Elasticsearch with Kibana

---

## **Future Enhancements**

- [ ] **E2E Tests** - Playwright or Cypress integration
- [ ] **Account Settings** - Pages to change the email and the password, and to turn on 2FA: the API is ready for them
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
- Ensure all checks pass

---

## **License**

This project is licensed under the **[MIT License](LICENSE)**.

---

## **Acknowledgments**

- [Angular Team](https://angular.dev/) for the powerful framework
- [.NET Team](https://dotnet.microsoft.com/) for ASP.NET Core
- [Docker Team](https://www.docker.com/) for containerization
- [Traefik Team](https://traefik.io/) for the excellent reverse proxy
- All contributors and the open-source community

---

**Star this repository if you find it helpful!**
