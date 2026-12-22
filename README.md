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
- **[Laravel Sanctum](https://laravel.com/docs/sanctum)** - API bearer-token authentication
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
- **[Laravel Pint](https://laravel.com/docs/pint)** - Code style of the API
- **[PHPUnit](https://phpunit.de/)** - Tests of the API
- **Multi-stage Docker builds** - Optimized container images
- **Hot reloading** - Fast development experience

---

## **🏗️ Architecture**

![Architecture diagram](docs/architecture.png)

Everything sits behind **Traefik**, which routes purely by path prefix: `/api` and `/reference` go to the Laravel container, everything else to the Nuxt container. Because both are served from the same origin (`http://localhost`), there is no CORS configuration anywhere in the stack.

The API is served by **FrankenPHP** — a PHP application server built on Caddy — on port 5000. In development every request boots Laravel from the sources (`php_server`); in production **Laravel Octane** keeps the application booted between requests, so avoid keeping request state in static properties or singletons. There is no nginx/php-fpm split and no separate web server container.

**🟠 The numbered path** traces one example client request — an authenticated `GET /api/users/{user}`:

1. The browser sends the request with `Authorization: Bearer <token>`
2. Traefik matches `PathPrefix(/api)` and forwards it to `api:5000`
3. The `auth:sanctum` middleware looks up the token in `personal_access_tokens`
4. Eloquent reads the user from Postgres
5. Monolog ships what the API logs, so far errors and authentication events, to Elasticsearch

The JSON response returns back along the same hops. Valkey is Laravel's cache store, but so far only the healthcheck uses it.

This is a **stateless token API**: Sanctum issues personal access tokens with a 7-day TTL, there is no `sessions` table, `SESSION_DRIVER=array`, and no CSRF cookie handshake is involved.

**🟣 The dashed purple arrow** is the one place this stack differs from a plain proxy setup. During the server render, Nuxt's **Nitro server routes** (`frontend/server/api/...`) call the API container *directly* over the Docker network at `http://api:5000`, bypassing Traefik — something only server-side code can do. The browser never reaches those routes: Traefik sends its `/api` requests straight to the API container.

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

The placeholder values work as they are for local development. Before a deployment, see [Going to Production](#-going-to-production).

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
# Healthcheck, sign-up, sign-in, protected route, frontend, log shipping
./smoke.sh
```

---

## **🌐 Available Services**

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | [http://localhost](http://localhost) | Nuxt 4 application with Vue 3 |
| **API** | [http://localhost/api/healthcheck/ping](http://localhost/api/healthcheck/ping) | Laravel REST API (Sanctum auth) |
| **API Docs** | [http://localhost/reference](http://localhost/reference) | Interactive Scramble (OpenAPI) documentation |
| **Traefik Dashboard** | [http://localhost:8080](http://localhost:8080) | Routes and services seen by the reverse proxy |
| **Kibana** | [http://localhost:5601](http://localhost:5601) | Log search and dashboards |
| **Elasticsearch** | [http://localhost:9200](http://localhost:9200) | Log storage |
| **PostgreSQL** | `localhost:5432` | Database, with the credentials in `.env` |
| **Valkey** | `localhost:6379` | Cache, with the password in `.env` |

The last five only exist in development.

---

## **📁 Project Structure**

```
fullstack_basic_starter/
├── frontend/                # Nuxt 4 frontend application
│   ├── app/                 # Components, Pinia stores and styles
│   ├── i18n/locales/        # Translation files
│   ├── public/              # Static assets
│   ├── server/              # Server-side API routes
│   ├── nuxt.config.ts       # Modules and configuration
│   └── Dockerfile           # Frontend container configuration
├── api/                     # Laravel backend API
│   ├── app/                 # Controllers, requests, resources, models, providers
│   ├── bootstrap/app.php    # Routing, middleware and error format
│   ├── config/              # Framework configuration
│   ├── database/            # Eloquent migrations, factories and seeders
│   ├── routes/api.php       # API routes
│   ├── tests/               # Feature tests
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
- 🔐 **Authentication** - Sanctum bearer tokens and password reset
- 📊 **API Documentation** - Auto-generated OpenAPI via Scramble
- 🗄️ **Database ORM** - Eloquent ORM with migrations
- 📝 **Logging** - Monolog shipped to Elasticsearch
- ✅ **Validation** - Laravel form requests, with the same error format on every route

### **DevOps & Quality**
- 🐳 **Containerized** - Multi-stage Docker builds
- 🔍 **Code Quality** - Biome for the frontend, Pint and PHPUnit for the Laravel API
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
```

**API** — in Docker, so there is no PHP to install:

```bash
# Tests: they use an in-memory database, not the one in the stack
docker exec api php artisan test

# Fix the code style
docker run --rm -v ./api:/src -w /src api /app/vendor/bin/pint
```

### **Database Changes**
```bash
# Create a migration in api/database/migrations
docker run --rm -v ./api/database:/app/database api php artisan make:migration add_phone_to_users_table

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

1. **Connect the databases** - PostgreSQL, Valkey and Elasticsearch are not included: set `DB_*`, `VALKEY_*` and `ELASTICSEARCH_*` in `.env`. The API reaches Valkey and Elasticsearch without TLS: keep them on a private network. Without `ELASTICSEARCH_HOST` the logs only go to the console.
2. **Replace the secrets** - Every password in `.env`, and `APP_KEY`, because the one in the template is public (`echo "base64:$(openssl rand -base64 32)"`).
3. **Set `BASE_URL`** - The public address of the app, used in the password reset links.
4. **Enable HTTPS** - Passwords and tokens travel with the requests. Traefik already listens on port 443, but it needs a [certificate resolver](https://doc.traefik.io/traefik/reference/install-configuration/tls/certificate-resolvers/acme/); `./letsencrypt` is mounted to store the certificates.
5. **Send the emails** - Password reset links are only logged, in development: pass the `MAIL_*` variables of a [mail provider](https://laravel.com/docs/mail) to the `api` service in `compose.yaml`.
6. **Apply the migrations** - Run `./populate.sh` after every deployment that adds one.
7. **Decide who reads the API docs** - `/reference` is public: the `viewApiDocs` gate is in `api/app/Providers/AppServiceProvider.php`.
8. **Limit the sign-in attempts** - The API accepts any number of them: add the [`throttle` middleware](https://laravel.com/docs/routing#rate-limiting) to the auth routes in `api/routes/api.php`.

---

## **🎯 Learning Opportunities**

This project is perfect for learning modern web development concepts:

1. **Database Transactions** - Implement with [Laravel database transactions](https://laravel.com/docs/database#database-transactions)
2. **Admin Dashboard** - Build a backoffice with user management
3. **Real-time Features** - Add WebSocket support
4. **Testing** - Extend the feature tests of the API and add the first ones to the frontend
5. **Advanced Auth** - OAuth providers, 2FA, etc.

## **🚀 Future Enhancements**

- [ ] **Frontend Testing Suite** - Jest/Vitest integration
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

This project is licensed under the **MIT License**.

## **🙏 Acknowledgments**

- [Nuxt Team](https://nuxt.com/) for the amazing framework
- [Vue Team](https://vuejs.org/) for the reactive framework
- [Laravel Team](https://laravel.com/) for the elegant PHP framework
- All contributors and the open-source community

---

**⭐ Star this repository if you find it helpful!**
