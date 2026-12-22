# **Modern Full Stack Architecture Starter**

A full-stack starter template: a frontend, an API, their databases and user accounts, already wired together and running in Docker. Use it to learn how the pieces fit together, or as the first commit of your next project.

## **🔀 One Starter, Five Stacks**

Every branch is a complete starter with the same features, each built the way its own technologies recommend. The `migration/` prefix is only history: no branch depends on another.

| Branch | Frontend | Backend | Checks |
|--------|----------|---------|--------|
| [`master`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/master) | Next.js 16 | Fastify 5 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amaster) |
| [`migration/tanstack`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/migration/tanstack) | TanStack Start | Fastify 5 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Ftanstack)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Ftanstack) |
| [`migration/nuxt`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/migration/nuxt) | Nuxt 4 | Fastify 5 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Fnuxt)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Fnuxt) |
| [`migration/nuxt-laravel`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/migration/nuxt-laravel) | Nuxt 4 | Laravel 13 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Fnuxt-laravel)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Fnuxt-laravel) |
| **`migration/angular-c#`** (this one) | Angular 22 | ASP.NET Core 11 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Fangular-c%23)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Fangular-c%23) |

## **🚀 Technology Stack**

### **Frontend**
- **[Angular 22](https://angular.dev/)** - The modern web development platform, with standalone components
- **[Angular Signals](https://angular.dev/guide/signals)** - Fine-grained reactivity for state management
- **[Signal Forms](https://angular.dev/guide/forms/signals/overview)** - Typed forms with built-in validation
- **[Zoneless Change Detection](https://angular.dev/guide/zoneless)** - Improved performance (default in v22)
- **[@angular/localize](https://angular.dev/guide/i18n)** - The texts of the pages in four languages
- **[TypeScript 6.0](https://www.typescriptlang.org/)** - Type-safe JavaScript

### **Backend**
- **[ASP.NET Core 11](https://dotnet.microsoft.com/apps/aspnet)** - High-performance, cross-platform web framework
- **[Minimal APIs](https://learn.microsoft.com/aspnet/core/fundamentals/minimal-apis/overview)** - Endpoints as plain methods, without controllers
- **[Entity Framework Core 11](https://learn.microsoft.com/ef/core/)** - Modern object-database mapper
- **[ASP.NET Core Identity](https://learn.microsoft.com/aspnet/core/security/authentication/identity-api-authorization)** - Accounts and their endpoints, with cookie sessions
- **[Serilog](https://serilog.net/)** - Structured logging with Elasticsearch sink
- **[OpenAPI](https://learn.microsoft.com/aspnet/core/fundamentals/openapi/overview)** and **[Scalar](https://scalar.com/)** - Built-in OpenAPI documents with interactive documentation
- **[Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)** - Separation of concerns with layered design

### **Infrastructure & DevOps**
- **[Docker](https://www.docker.com/)** - Containerization platform
- **[Traefik](https://doc.traefik.io/traefik/)** - Modern reverse proxy and load balancer
- **[Valkey](https://valkey.dev/)** - High-performance in-memory data store
- **[PostgreSQL](https://www.postgresql.org/)** - Robust relational database
- **[Elasticsearch](https://www.elastic.co/elasticsearch)** and **[Kibana](https://www.elastic.co/kibana)** - Log storage, search and dashboards

### **Code Quality & Development**
- **[angular-eslint](https://github.com/angular-eslint/angular-eslint)** and **[Prettier](https://prettier.io/)** - Lint and format of the frontend
- **[dotnet format](https://learn.microsoft.com/dotnet/core/tools/dotnet-format)** - Code style of the API, from its `.editorconfig`
- **[Vitest](https://vitest.dev/)** - Tests of the frontend
- **[xUnit](https://xunit.net/)** and **[Testcontainers](https://dotnet.testcontainers.org/)** - Tests of the API on a real PostgreSQL and Valkey
- **Multi-stage Docker builds** - Optimized container images
- **Hot reloading** - Fast development experience

---

## **🏗️ Architecture**

![Architecture diagram](docs/architecture.png)

Everything sits behind **Traefik**, which only looks at the path: `/api/` and `/reference` go to the ASP.NET Core container, everything else to the Angular container. The browser sees a single origin (`http://localhost`), so there is no CORS configuration anywhere in the stack.

Unlike the other branches, the frontend is a **pure single-page application**: nothing is rendered on the server, and Angular calls the API from the browser, with relative addresses such as `/api/v1/users/me`. In production, nginx serves its static files.

**🟠 The numbered path** traces one example request of the browser, an authenticated `GET /api/v1/users/me`:

1. The browser sends the request with its session cookie, which is `HttpOnly`: JavaScript never reads it
2. Traefik sees that the path starts with `/api/` and forwards it to `api:5000`
3. ASP.NET Core Identity reads the session from Valkey
4. The endpoint reads the user from Postgres through EF Core
5. Serilog writes to the `logs-api-default` data stream of Elasticsearch

The JSON response travels back along the same hops.

**The API has three projects**, and their dependencies point inwards: `Api` (endpoints and startup) uses `Api.Infrastructure` (database, sessions, emails), and both use `Api.Core` (entities, DTOs and interfaces), which knows neither of them.

**The login** writes an `HttpOnly`, `SameSite=Lax` cookie (`Secure` over HTTPS) that only holds the key of the session. The session itself is in Valkey, so a logout ends it on the server too. In the app, `authGuard` protects the pages of the signed-in users, `guestGuard` keeps them away from the login pages, and `authInterceptor` goes back to the login page when the session has ended.

> **Note:** the diagram shows the **development** topology. Postgres, Valkey, Elasticsearch and Kibana are defined in `compose_override/development.yaml` only: in production they are external services.

The diagram is drawn from [`docs/architecture.d2`](docs/architecture.d2). After changing it, run `./docs/render.sh`: it needs [D2](https://d2lang.com) and a program that converts SVG to PNG (librsvg, resvg, ImageMagick or Chrome).

---

## **🚀 Quick Start**

### **Prerequisites**
- Docker with Docker Compose, and about 5 GB of memory for the containers
- Git, and Bash for the scripts: on Windows, work inside [WSL 2](https://learn.microsoft.com/windows/wsl/install)
- Ports 80, 443, 5432, 5601, 6379, 8080 and 9200 free (if 443 is not, set another one as `HTTPS_PORT` in `.env`)

### **1. Clone and Setup**
```bash
git clone -b 'migration/angular-c#' https://github.com/AndreaGiulianini/fullstack_basic_starter.git
cd fullstack_basic_starter
```

To start a repository of your own, press **Use this template** on GitHub, tick **Include all branches**, and clone the new repository in the same way.

### **2. Environment Configuration**
```bash
cp .env.placeholder .env
```

The placeholder values work as they are for local development. Before deploying, read [Going to Production](#-going-to-production).

### **3. Start the Application**
```bash
# Development, in the foreground
./start.sh

# Development with watch mode: source changes reach the running containers
./start.sh -w

# Start over: delete this project's containers and volumes, database included, and rebuild the images
./start.sh -c

# Production images, in the background
./start.sh -e production

# All the options
./start.sh -h
```

Without `-w` the containers run the sources copied at build time: after a change, run `./start.sh` again. In development the API also applies its database migrations when it starts.

If you started without `-w`, `Ctrl+C` stops the containers. In watch mode it only stops watching: the containers run until `docker compose down` (see [Docker Commands](#docker-commands)).

### **4. Create an Account**

Open [http://localhost/register](http://localhost/register). The starter has no mail provider: in development, the API logs the links that the emails would contain, one to confirm the address and one to reset the password.

```bash
docker compose logs api | grep 'Email to user'
```

### **5. Smoke Test**
```bash
# Health check, registration, login, protected route, logout, frontend, API docs, log shipping
./smoke.sh

# The production images do not serve the API docs
SKIP_DOCS=1 ./smoke.sh
```

---

## **🌐 Available Services**

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | [http://localhost](http://localhost) | Angular 22 application |
| **API** | [http://localhost/api/health/ready](http://localhost/api/health/ready) | ASP.NET Core REST API, here its health check |
| **API Docs** | [http://localhost/reference](http://localhost/reference) | Interactive Scalar API documentation |
| **Traefik Dashboard** | [http://localhost:8080](http://localhost:8080) | Routes and services seen by the reverse proxy |
| **Kibana** | [http://localhost:5601](http://localhost:5601) | Log search and dashboards: create a data view for `logs-api-default` to see the logs of the API |
| **Elasticsearch** | [http://localhost:9200](http://localhost:9200) | Log storage |
| **PostgreSQL** | `localhost:5432` | Database, with the credentials in `.env` |
| **Valkey** | `localhost:6379` | Sessions, with the password in `.env` |

Only the frontend and the API exist in production.

---

## **📁 Project Structure**

```
fullstack_basic_starter/
├── app/                            # Angular frontend application
│   ├── src/app/auth/               # Session, guards, login, registration, email confirmation, password reset
│   ├── src/app/counter/            # Counter of the home page
│   ├── src/app/forms/              # Field, validation rules and messages shared by the forms
│   ├── src/app/header/             # Header of every page
│   ├── src/app/home/               # Home page
│   ├── src/app/language/           # Languages, and the choice between them
│   ├── src/app/not-found/          # Page for the unknown addresses
│   ├── src/app/profile/            # Profile page
│   ├── src/app/theme/              # Choice of the theme
│   ├── src/app/app.config.ts       # Application configuration
│   ├── src/app/app.routes.ts       # Route definitions
│   ├── src/locale/                 # Translation files: messages.json has the English texts
│   ├── src/main.ts                 # Loads the translations, then the application
│   ├── src/proxy.conf.json         # Where the dev server forwards the API requests
│   ├── src/styles.scss             # Global styles, and the colors of the two themes
│   ├── angular.json                # Angular CLI configuration
│   ├── eslint.config.js            # Lint rules
│   ├── nginx.conf                  # Serves the built application in production
│   └── Dockerfile                  # Frontend container configuration
├── api/                            # ASP.NET Core backend API
│   ├── Api/                        # Web project (presentation layer)
│   │   ├── Endpoints/              # Minimal API endpoints
│   │   ├── Extensions/             # Logging and rate limiting
│   │   ├── Api.http                # Example requests, to send from the editor
│   │   ├── Program.cs              # Application entry point
│   │   └── appsettings.json        # Configuration
│   ├── Api.Core/                   # Domain layer
│   │   ├── DTOs/                   # Data transfer objects
│   │   ├── Entities/               # Domain entities
│   │   ├── Extensions/             # Mapping from entities to DTOs
│   │   └── Interfaces/             # Service contracts
│   ├── Api.Infrastructure/         # Infrastructure layer
│   │   ├── Data/                   # DbContext
│   │   ├── Email/                  # Emails of the accounts
│   │   ├── HealthChecks/           # Check of the cache
│   │   ├── Identity/               # Sessions in the cache
│   │   ├── Migrations/             # EF Core migrations
│   │   ├── Services/               # Service implementations
│   │   └── DependencyInjection.cs  # Registers all of the above
│   ├── tests/Api.Tests/            # Integration tests
│   ├── Api.slnx                    # Solution file
│   ├── Directory.Build.props       # Settings shared by all projects
│   ├── Directory.Packages.props    # NuGet versions for all projects
│   ├── global.json                 # .NET SDK version
│   └── Dockerfile                  # Backend container configuration
├── compose_override/               # Docker Compose environment overrides
│   ├── development.yaml            # Databases, Kibana, Traefik dashboard and watch mode
│   └── production.yaml             # Production configuration
├── docs/                           # Architecture diagram and its source
├── .github/workflows/ci.yml        # Checks run on every push
├── .env.placeholder                # Template for .env
├── compose.yaml                    # Base Docker Compose configuration
├── populate.sh                     # Creates and applies the database migrations
├── smoke.sh                        # End-to-end smoke test
├── start.sh                        # Application startup script
└── README.md                       # This file
```

---

## **✨ Key Features**

### **The Application**

The same in every branch:

- 👤 **Accounts** - Registration, login with "remember me", logout, email confirmation, password reset and profile
- 🌍 **Internationalization** - English, Italian, Spanish and French: the language of the browser, until the user chooses another one
- 🌗 **Light and Dark Theme** - The theme of the system, until the user chooses the other one
- 🔢 **Example Page** - A public home page that shows the state of the API, with a counter that calls it too
- ♿ **Accessibility** - Labelled fields, messages announced to screen readers, and a score of 100 in the Lighthouse accessibility audit on every page
- 📱 **Responsive Design** - Pages that fit phones and desktops

### **Frontend Features**
- 🎨 **Modern UI** - Standalone components, with SCSS and one set of colors for each theme
- 🔄 **State Management** - Angular Signals, without other libraries
- 🎯 **Type Safety** - Full TypeScript support with strict mode
- ⚡ **Performance** - Zoneless change detection, and pages loaded when they are opened
- 📝 **Signal Forms** - Built-in validation, with the errors next to their fields
- 🔌 **HTTP Interceptors** - A timeout for every request, and the login page when the session has ended

### **Backend Features**
- 🧅 **Clean Architecture** - Separation of concerns with Api, Core, and Infrastructure layers
- 🔐 **Authentication** - ASP.NET Core Identity with cookie sessions and bearer tokens, two-factor authentication and limited attempts
- 📊 **API Documentation** - OpenAPI document generated from the endpoints and their comments, in development only
- 🗄️ **Database ORM** - Entity Framework Core with migrations
- 📝 **Logging** - Serilog with Elasticsearch sink
- ✅ **Validation** - Checked before the endpoints run, with the same error format everywhere ([Problem Details](https://www.rfc-editor.org/rfc/rfc9457))
- 💓 **Health Checks** - `/api/health/live` for the process, `/api/health/ready` for PostgreSQL and Valkey too

### **DevOps & Quality**
- 🐳 **Containerized** - Multi-stage Docker builds, for development and for production
- 🔍 **Code Quality** - angular-eslint, Prettier and Vitest for the frontend, dotnet format and xUnit for the API
- 📈 **Monitoring** - Application logs in Elasticsearch, explored with Kibana
- 🔄 **Hot Reload** - The Angular dev server for the frontend, `dotnet watch` for the API
- 🤖 **Continuous Integration** - GitHub Actions checks and tests every push, then starts both the development and the production images and runs the smoke test on them
- 🛡️ **Security** - In production the frontend and the API run without root privileges, and other sites cannot embed the pages

---

## **🔐 API and Authentication**

Most of the routes under `/api/v1/auth` come from [ASP.NET Core Identity](https://learn.microsoft.com/aspnet/core/security/authentication/identity-api-authorization). The [API docs](http://localhost/reference) describe them, field by field, and [`api/Api/Api.http`](api/Api/Api.http) has example requests to send from the editor.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health/ready` | Health check |
| POST | `/api/v1/identity-count` | Send back the number it receives, for the counter |
| GET, PUT, DELETE | `/api/v1/users/me` | Read, replace or delete the account of the signed-in user |
| POST | `/api/v1/auth/register` | Create an account, and email the link that confirms the address |
| POST | `/api/v1/auth/login?useCookies=true` | Sign in, and stay signed in after the browser closes. With `useSessionCookies=true`, only until then |
| POST | `/api/v1/auth/login` | Sign in with bearer tokens, for the clients that are not browsers |
| POST | `/api/v1/auth/refresh` | New bearer tokens in place of the old ones |
| POST | `/api/v1/auth/logout` | End the session. Bearer tokens stay valid until they expire |
| GET | `/api/v1/auth/confirmEmail` | Confirm the address, with the parameters of the link in the email |
| POST | `/api/v1/auth/resendConfirmationEmail` | Send the confirmation link again |
| POST | `/api/v1/auth/forgotPassword` | Email the link that resets the password, if the address is confirmed |
| POST | `/api/v1/auth/resetPassword` | Set a new password with the code of that link |
| GET, POST | `/api/v1/auth/manage/info` | Read or change the email and the password |
| POST | `/api/v1/auth/manage/2fa` | Turn the two-factor authentication on or off: the login page then asks for the code |

Each IP address can send 30 requests a minute to the routes under `/api/v1/auth` (`api/Api/Extensions/RateLimitingExtensions.cs`), and 5 wrong passwords lock an account for 5 minutes. There are no roles: users only reach their own account.

A **password** has at least 8 characters, with an upper case letter, a lower case one and a number.

```bash
# Sign in from a terminal, after creating the account, and save the session cookie
curl -c /tmp/cookies.txt "http://localhost/api/v1/auth/login?useCookies=true" \
  -H 'Content-Type: application/json' -d '{"email": "you@example.com", "password": "your-password"}'

# Send it with the next requests
curl -b /tmp/cookies.txt http://localhost/api/v1/users/me
```

---

## **🛠️ Development**

### **Code Quality**

**Frontend** — in `app/`, after `npm ci`. It needs Node.js 26 on your machine, the same version as the Docker images:

```bash
npm run lint           # Lint
npm run format         # Format
npm test               # Run the tests, again at every change
npm run build          # Production build, which checks the types too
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

### **Adding a Page**

Create the component in `app/` with `npx ng generate component my-page`, then add it to `src/app/app.routes.ts`. There, `canActivate: [authGuard]` sends guests to the login page, and `guestGuard` keeps signed-in users away.

### **Adding a Translation**

Mark the text with an id: `i18n="@@page.text"` in a template, `` $localize`:@@page.text:Text` `` in the code. Then collect the English texts in `src/locale/messages.json`, and write the new one in the other three files, which a test compares with it:

```bash
# In app/
npm run extract-i18n
```

For another language, add its file there, then its name and its import to `src/app/language/language.ts`. One build contains them all, and choosing a language loads the page again.

### **Adding a Route**

Write a class like `CounterEndpoints.cs` in `api/Api/Endpoints/`, and call its `Map...Endpoints` method in `Program.cs`. `UserEndpoints.cs` is an example with the signed-in user, the validation and a service.

### **Database Changes**

```bash
# After changing the entities, create a migration (without -w, run ./start.sh again first: the container needs the new code)
./populate.sh -c AddNewFeature

# Apply the pending migrations (in development, a restart of the API does it too)
./populate.sh
```

### **Docker Commands**

`start.sh` chooses the images (`ENV`) and the Compose files. To use Docker Compose directly, set both once per terminal, with `production` in place of `development` for the production stack:

```bash
export ENV=development COMPOSE_FILE=compose.yaml:compose_override/development.yaml

docker compose up -d --build      # Start everything in the background
docker compose ps                 # Containers and their state
docker compose logs -f api        # Follow the logs of a service
docker compose exec api sh        # Open a shell in a container
docker compose restart api        # Restart a service
docker compose up -d --build app  # Rebuild and restart a service
docker compose down               # Stop everything and keep the data
docker compose down -v            # Stop everything and delete the data
```

---

## **🎨 Making It Yours**

1. **The name** - `git grep -i starter app api` lists the places that show it.
2. **The counter** - It only shows how a page keeps its state and calls the API. To remove it, start from the files that `git grep -liE 'counter|identity.?count'` lists.
3. **The languages** - Remove the ones you do not need from the two places of [Adding a Translation](#adding-a-translation).
4. **The documents** - This README and the diagram describe the starter: rewrite them for your project.

---

## **🚢 Going to Production**

`./start.sh -e production` builds the production images and starts Traefik, the frontend and the API. To try them on your machine, run it while the development stack is up: they use its databases.

Before a deployment:

1. **Connect the databases** - PostgreSQL, Valkey and Elasticsearch are not included: set `DB_*`, `VALKEY_*` and `ELASTICSEARCH_*` in `.env`. The API reaches Valkey and Elasticsearch without TLS: keep them on a private network. Without `ELASTICSEARCH_HOST` the logs only go to the console.
2. **Replace the passwords** - All the ones in `.env`.
3. **Set `BASE_URL`** - The public address of the app, where the links in the emails lead. `AllowedHosts` in `api/Api/appsettings.json` can then refuse the requests for any other name.
4. **Enable HTTPS** - See [below](#https): passwords and session cookies travel with the requests.
5. **Send the emails** - Connect a mail provider in `api/Api.Infrastructure/Email/LoggingEmailSender.cs`: until then nobody can confirm an address or reset a password.
6. **Apply the migrations** - Run `./populate.sh -e production` at the first deployment, and after every one that adds a migration: outside development the API does not apply them on its own. For deployments that must be reviewed first, EF Core also offers [SQL scripts and bundles](https://learn.microsoft.com/ef/core/managing-schemas/migrations/applying).
7. **Protect the keys** - The keys that encrypt the session cookies are in the database, readable by whoever can read it: ASP.NET Core can [encrypt them](https://learn.microsoft.com/aspnet/core/security/data-protection/implementation/key-encryption-at-rest) with a certificate.
8. **Decide who reads the API docs** - The API serves `/reference` in development only: the condition is in `api/Api/Program.cs`.
9. **Tell the visitors apart** - The limits on the attempts go by IP address. Behind a CDN or another proxy, all the visitors have the address of the proxy until [Traefik](https://doc.traefik.io/traefik/reference/install-configuration/entrypoints/#forwarded-headers) and [ASP.NET Core](https://learn.microsoft.com/aspnet/core/host-and-deploy/proxy-load-balancer#forwarded-headers-middleware-options) trust it. Those who arrive over IPv6 share an address too, until `compose.yaml` [enables IPv6](https://docs.docker.com/reference/compose-file/networks/#enable_ipv6) in its network.

To check a deployment from outside, run the smoke test on it: `BASE_URL=https://example.com SKIP_ES=1 SKIP_DOCS=1 ./smoke.sh`. It creates a user, to delete afterwards.

### **HTTPS**

Traefik already listens on port 443, and `./letsencrypt` is mounted to store the certificates. To get one from [Let's Encrypt](https://letsencrypt.org/), point your domain to the server and add this under `services:` in `compose_override/production.yaml`:

```yaml
  traefik:
    environment:
      TRAEFIK_CERTIFICATESRESOLVERS_LETSENCRYPT_ACME_EMAIL: "you@example.com"
      TRAEFIK_CERTIFICATESRESOLVERS_LETSENCRYPT_ACME_STORAGE: "/letsencrypt/acme.json"
      TRAEFIK_CERTIFICATESRESOLVERS_LETSENCRYPT_ACME_HTTPCHALLENGE_ENTRYPOINT: "web"
      # Every route of port 443 uses that certificate
      TRAEFIK_ENTRYPOINTS_WEBSECURE_HTTP_TLS_CERTRESOLVER: "letsencrypt"
      TRAEFIK_ENTRYPOINTS_WEBSECURE_HTTP_TLS_DOMAINS_0_MAIN: "example.com"
      # The requests to port 80 are sent to port 443
      TRAEFIK_ENTRYPOINTS_WEB_HTTP_REDIRECTIONS_ENTRYPOINT_TO: "websecure"
```

The [Traefik documentation](https://doc.traefik.io/traefik/reference/install-configuration/tls/certificate-resolvers/acme/) describes the other ways to prove that the domain is yours.

---

## **🎯 Learning Opportunities**

This project is perfect for learning modern web development concepts:

1. **Angular Signals** - Master reactive state management with Angular's Signals API
2. **Clean Architecture** - Understand separation of concerns in .NET applications
3. **Cookie Authentication** - Sign users in with ASP.NET Core Identity and sessions that can be revoked
4. **Entity Framework Core** - Learn code-first database development with migrations
5. **Integration Tests** - Test a whole API on real databases with Testcontainers
6. **Real-time Features** - Add WebSocket support with [SignalR](https://learn.microsoft.com/aspnet/core/signalr/introduction)
7. **Centralized Logging** - Search the logs of the API in Elasticsearch with Kibana

## **🚀 Future Enhancements**

- [ ] **Continuous Deployment** - Publish and deploy the images from GitHub Actions
- [ ] **End-to-End Tests** - The path of a user through the running stack, with [Playwright](https://playwright.dev/)
- [ ] **Account Settings** - Pages to change the email and the password, and to turn on the two-factor authentication: the API is ready for them
- [ ] **Social Login** - Google, GitHub and the other OAuth providers
- [ ] **Admin Dashboard** - A backoffice with user management
- [ ] **Real-time Features** - WebSocket support
- [ ] **Advanced Monitoring** - APM and metrics
- [ ] **Cloud Deployment** - Kubernetes manifests

---

## **🤝 Contributing**

We welcome contributions! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### **Development Guidelines**
- Follow the existing code style
- Add tests for new features
- Update documentation as needed
- Ensure all checks pass

## **📄 License**

This project is licensed under the **[MIT License](LICENSE)**.

## **🙏 Acknowledgments**

- [Angular Team](https://angular.dev/) for the powerful framework
- [.NET Team](https://dotnet.microsoft.com/) for ASP.NET Core
- [Docker Team](https://www.docker.com/) for containerization
- [Traefik Team](https://traefik.io/) for the excellent reverse proxy
- All contributors and the open-source community

---

**⭐ Star this repository if you find it helpful!**
