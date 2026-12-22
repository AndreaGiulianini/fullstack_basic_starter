# **Modern Full Stack Architecture Starter**

A comprehensive, production-ready full-stack starter template designed for modern web development. This project serves as an excellent learning resource and starting point for developers working with cutting-edge technologies.

## **🚀 Technology Stack**

### **Frontend**
- **[Nuxt 4](https://nuxt.com/)** - The intuitive Vue framework with file-based routing
- **[Vue 3](https://vuejs.org/)** - Progressive JavaScript framework with Composition API
- **[TailwindCSS 4](https://tailwindcss.com/)** - Utility-first CSS framework, via `@tailwindcss/vite`
- **[Pinia](https://pinia.vuejs.org/)** - Modern state management for Vue
- **[VueUse](https://vueuse.org/)** - Collection of essential Vue Composition Utilities
- **[Nuxt I18n](https://i18n.nuxtjs.org/)** - Internationalization support

### **Backend**
- **[Laravel 13](https://laravel.com/)** - The PHP framework for web artisans
- **[PHP 8.6](https://www.php.net/)** - Modern PHP runtime
- **[FrankenPHP](https://frankenphp.dev/)** - Modern PHP application server (built on Caddy)
- **[Laravel Octane](https://laravel.com/docs/octane)** - Keeps the application booted between requests, in production
- **[Laravel Fortify](https://laravel.com/docs/fortify)** - Registration, login and password reset
- **[Laravel Sanctum](https://laravel.com/docs/sanctum)** - Authenticates the frontend with its session cookie
- **[Eloquent ORM](https://laravel.com/docs/eloquent)** - Expressive database ORM with migrations
- **[Monolog](https://github.com/Seldaek/monolog)** - Structured logging, shipped to Elasticsearch
- **[Scramble](https://scramble.dedoc.co/)** - Auto-generated OpenAPI documentation for Laravel

### **Infrastructure & DevOps**
- **[Docker](https://www.docker.com/)** - Containerization platform
- **[Traefik](https://doc.traefik.io/traefik/)** - Modern reverse proxy and load balancer
- **[Valkey](https://valkey.dev/)** - High-performance in-memory data store
- **[PostgreSQL](https://www.postgresql.org/)** - Robust relational database
- **[Elasticsearch](https://www.elastic.co/elasticsearch)** and **[Kibana](https://www.elastic.co/kibana)** - Log storage, search and dashboards

### **Code Quality & Development**
- **[TypeScript](https://www.typescriptlang.org/)** - Static type checking in the frontend
- **[Biome](https://biomejs.dev/)** - Ultra-fast formatter and linter for the frontend
- **[Laravel Pint](https://laravel.com/docs/pint)** and **[Larastan](https://github.com/larastan/larastan)** - Code style and static analysis of the API
- **[Vitest](https://vitest.dev/)** and **[PHPUnit](https://phpunit.de/)** - Tests of the frontend and of the API
- **Multi-stage Docker builds** - Optimized container images
- **Hot reloading** - Fast development experience

---

## **🏗️ Architecture**

![Architecture diagram](docs/architecture.png)

Everything sits behind **Traefik**, which routes purely by path prefix: `/api` and `/reference` go to the Laravel container, everything else to the Nuxt container. Because both are served from the same origin (`http://localhost`), there is no CORS configuration anywhere in the stack.

The API is served by **FrankenPHP** — a PHP application server built on Caddy — on port 5000. In development every request boots Laravel from the sources (`php_server`); in production **Laravel Octane** keeps the application booted between requests, so avoid keeping request state in static properties or singletons. There is no nginx/php-fpm split and no separate web server container.

**🟠 The numbered path** traces one example client request — an authenticated `GET /api/user`:

1. The browser sends the request with its session cookie
2. Traefik matches `PathPrefix(/api)` and forwards it to `api:5000`
3. The `auth:sanctum` middleware reads the session from Valkey
4. Eloquent reads the user from Postgres
5. Monolog ships what the API logs, so far errors and authentication events, to Elasticsearch

The JSON response returns back along the same hops.

The frontend signs in with a **session cookie**, the way Laravel recommends for a single-page application on the same domain: no token is stored in the browser, and Laravel refuses the changes requested by other sites. For a mobile app or another service, Sanctum also has [API tokens](https://laravel.com/docs/sanctum#api-token-authentication): their table is already in the migrations.

**🟣 The dashed purple arrow** is the one place this stack differs from a plain proxy setup. During the server render, Nuxt's **Nitro server** (`frontend/server/api/[...].ts`) forwards the `/api` requests to the API container *directly* over the Docker network at `http://api:5000`, bypassing Traefik — something only server-side code can do. The browser never reaches that route: Traefik sends its `/api` requests straight to the API container.

> **Note:** the diagram shows the **development** topology. Postgres, Valkey, Elasticsearch and Kibana are defined in `compose_override/development.yaml` only: in production they are external services.

> **Production build:** the frontend image ships Nitro's `.output` and starts with `node .output/server/index.mjs`.

Diagram source: [`docs/architecture.d2`](docs/architecture.d2). Regenerate with `./docs/render.sh` (requires [D2](https://d2lang.com)).

---

## **🚀 Quick Start**

### **Prerequisites**
- Docker with Docker Compose
- Git

### **1. Clone and Setup**
```bash
git clone -b migration/nuxt-laravel <repository-url>
cd fullstack_basic_starter
```

### **2. Environment Configuration**
```bash
cp .env.placeholder .env
```

The placeholder values work as they are for local development, and `start.sh` generates the missing `APP_KEY`. Before a deployment, see [Going to Production](#-going-to-production).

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

Without `-w` the containers run the sources copied at build time: after a change, run `./start.sh` again.

`Ctrl+C` stops the containers, except in watch mode: there it only stops watching, and the containers run until `docker compose down` (see [Docker Commands](#docker-commands)).

### **4. Initialize Database**
```bash
# Apply the Laravel migrations, once the containers are running
./populate.sh
```

### **5. Smoke Test**
```bash
# Health check, registration, login, protected route, frontend, log shipping
./smoke.sh
```

---

## **🌐 Available Services**

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | [http://localhost](http://localhost) | Nuxt 4 application with Vue 3 |
| **API** | [http://localhost/api/up](http://localhost/api/up) | Laravel REST API, here its health check |
| **API Docs** | [http://localhost/reference](http://localhost/reference) | Interactive Scramble (OpenAPI) documentation |
| **Traefik Dashboard** | [http://localhost:8080](http://localhost:8080) | Routes and services seen by the reverse proxy |
| **Kibana** | [http://localhost:5601](http://localhost:5601) | Log search and dashboards |
| **Elasticsearch** | [http://localhost:9200](http://localhost:9200) | Log storage |
| **PostgreSQL** | `localhost:5432` | Database, with the credentials in `.env` |
| **Valkey** | `localhost:6379` | Sessions and cache, with the password in `.env` |

The last five only exist in development.

---

## **📁 Project Structure**

```
fullstack_basic_starter/
├── frontend/                # Nuxt 4 frontend application
│   ├── app/                 # Pages, components, Pinia stores and styles
│   ├── i18n/locales/        # Translation files
│   ├── public/              # Static assets
│   ├── server/api/          # Forwards /api to Laravel during the server render
│   ├── shared/types/        # Types of the API responses
│   ├── test/                # Component and end-to-end tests
│   ├── nuxt.config.ts       # Modules and configuration
│   └── Dockerfile           # Frontend container configuration
├── api/                     # Laravel backend API
│   ├── app/                 # Fortify actions, controllers, requests, resources, models, providers
│   ├── bootstrap/app.php    # Routing, middleware and error format
│   ├── config/              # Framework configuration, with fortify.php for the auth routes
│   ├── database/            # Eloquent migrations, factories and seeders
│   ├── routes/api.php       # API routes, besides the ones of Fortify
│   ├── tests/               # Feature and unit tests
│   ├── Caddyfile            # FrankenPHP configuration for development
│   └── Dockerfile           # Backend container configuration
├── backoffice/              # Admin dashboard (future implementation)
├── compose_override/        # Docker Compose environment overrides
│   ├── development.yaml     # Databases, Kibana, Traefik dashboard and watch mode
│   └── production.yaml      # Production configuration
├── docs/                    # Architecture diagram and its source
├── .github/workflows/ci.yml # Checks run on every push
├── .env.placeholder         # Template for .env
├── biome.json               # Biome formatter/linter configuration (frontend)
├── compose.yaml             # Base Docker Compose configuration
├── populate.sh              # Applies the database migrations
├── smoke.sh                 # End-to-end smoke test
├── start.sh                 # Application startup script
└── README.md                # This file
```

---

## **✨ Key Features**

### **Frontend Features**
- 🎨 **Modern UI** - TailwindCSS 4 with custom components
- 🌍 **Internationalization** - English, Italian, Spanish and French, with a language switcher
- 📱 **Responsive Design** - Layout that fits phones and desktops
- 🔄 **State Management** - Pinia stores for global state
- 🎯 **Type Safety** - Full TypeScript support, checked at every build
- ⚡ **Performance** - Server rendering, with the data fetched once and reused by the browser

### **Backend Features**
- 🚀 **Modern PHP** - Laravel 13 on PHP 8.6, served via FrankenPHP
- 🔐 **Authentication** - Registration, login with limited attempts and password reset, with cookie sessions
- 📊 **API Documentation** - Auto-generated OpenAPI via Scramble
- 🗄️ **Database ORM** - Eloquent ORM with migrations
- 📝 **Logging** - Monolog shipped to Elasticsearch
- ✅ **Validation** - Laravel form requests, with the same error format on every route

### **DevOps & Quality**
- 🐳 **Containerized** - Multi-stage Docker builds
- 🔍 **Code Quality** - Biome and Vitest for the frontend, Pint, Larastan and PHPUnit for the Laravel API
- 📈 **Monitoring** - Application logs in Elasticsearch, explored with Kibana
- 🔄 **Hot Reload** - Vite for the frontend; Laravel reads its sources at every request
- 🤖 **Continuous Integration** - GitHub Actions checks, builds and smoke-tests every push
- 🛡️ **Security** - In production the frontend and the API run without root privileges

---

## **🛠️ Development**

### **Code Quality**

**Frontend** — in `frontend/`, after `npm ci`. It needs Node.js 26 on your machine, the version of the Docker images:

```bash
npm run check       # Lint, format and sort the imports, fixing what can be fixed
npm run lint        # Lint only
npm run format      # Format only
npm run typecheck   # Check the types
npm test            # Run the tests
```

**API** — in Docker, so there is no PHP to install:

```bash
# Tests: they use an in-memory database, not the one in the stack
docker compose exec api composer test

# Static analysis
docker compose exec api composer types:check

# Fix the code style
docker compose run --rm --no-deps -v ./api:/src -w /src api /app/vendor/bin/pint
```

### **Database Changes**
```bash
# Create a migration in api/database/migrations
docker compose run --rm --no-deps -v ./api/database:/app/database api php artisan make:migration add_phone_to_users_table

# Edit it, then apply it (without -w, run ./start.sh again first: the container needs the new file)
./populate.sh
```

### **Docker Commands**

`start.sh` chooses the images (`ENV`) and the Compose files. To use Compose directly, choose them once per terminal, with `production` in place of `development` for the production stack:

```bash
export ENV=development COMPOSE_FILE=compose.yaml:compose_override/development.yaml

docker compose up -d --build           # Start everything in the background
docker compose ps                      # Containers and their state
docker compose logs -f api             # Follow the logs of a service
docker compose exec api sh             # Open a shell in a container
docker compose restart api             # Restart a service
docker compose up -d --build frontend  # Rebuild and restart a service
docker compose down                    # Stop everything and keep the data
docker compose down -v                 # Stop everything and delete the data
```

---

## **🚢 Going to Production**

`./start.sh -e production` builds the production images and starts Traefik, the frontend and the API. Before a deployment:

1. **Connect the databases** - PostgreSQL, Valkey and Elasticsearch are not included: set `DB_*`, `REDIS_*` and `ELASTICSEARCH_*` in `.env`. The API reaches Valkey and Elasticsearch without TLS: keep them on a private network. Without `ELASTICSEARCH_HOST` the logs only go to the console.
2. **Replace the passwords** - All the ones in `.env`. `APP_KEY` is already unique: `start.sh` generated it. Changing it later signs everyone out.
3. **Set `APP_URL`** - The public address of the app: Sanctum accepts the session cookie only from there, and the password reset links lead there.
4. **Enable HTTPS** - Passwords and session cookies travel with the requests. Traefik already listens on port 443, but it needs a [certificate resolver](https://doc.traefik.io/traefik/reference/install-configuration/tls/certificate-resolvers/acme/); `./letsencrypt` is mounted to store the certificates.
5. **Send the emails** - Password reset links are only logged, in development: pass the `MAIL_*` variables of a [mail provider](https://laravel.com/docs/mail) to the `api` service in `compose.yaml`.
6. **Apply the migrations** - Run `./populate.sh` after every deployment that adds one.
7. **Decide who reads the API docs** - `/reference` is public: the `viewApiDocs` gate is in `api/app/Providers/ScrambleServiceProvider.php`.

---

## **🎯 Learning Opportunities**

This project is perfect for learning modern web development concepts:

1. **Database Transactions** - Implement with [Laravel database transactions](https://laravel.com/docs/database#database-transactions)
2. **Admin Dashboard** - Build a backoffice with user management
3. **Real-time Features** - Add WebSocket support
4. **Testing** - Extend the tests of the API and of the frontend
5. **Advanced Auth** - Email verification, 2FA and passkeys are [features of Fortify](https://laravel.com/docs/fortify), to turn on in `api/config/fortify.php`

## **🚀 Future Enhancements**

- [ ] **Authentication Pages** - Registration, login and `/reset-password`, where the emailed link leads: the API is ready for them
- [ ] **Continuous Deployment** - Publish and deploy the images from GitHub Actions
- [ ] **Real-time Features** - WebSocket support
- [ ] **Advanced Monitoring** - APM and metrics
- [ ] **Microservices** - Service decomposition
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

- [Nuxt Team](https://nuxt.com/) for the amazing framework
- [Vue Team](https://vuejs.org/) for the reactive framework
- [Laravel Team](https://laravel.com/) for the elegant PHP framework
- All contributors and the open-source community

---

**⭐ Star this repository if you find it helpful!**
