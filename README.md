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
- **[Fastify](https://fastify.dev/)** - Fast and low overhead web framework
- **[Node.js 26](https://nodejs.org/)** - Runs the TypeScript sources directly, without a build step
- **[Drizzle ORM](https://orm.drizzle.team/)** - TypeScript ORM with excellent performance
- **[Better Auth](https://better-auth.com/)** - Modern authentication library
- **[Zod](https://zod.dev/)** - Schemas that validate the requests, serialize the responses and document both
- **[Pino](https://getpino.io/)** - Super fast JSON logger
- **[OpenAPI](https://www.openapis.org/)** - API documentation standard
- **[Scalar](https://scalar.com/)** - Beautiful API documentation

### **Infrastructure & DevOps**
- **[Docker](https://www.docker.com/)** - Containerization platform
- **[Traefik](https://doc.traefik.io/traefik/)** - Modern reverse proxy and load balancer
- **[Valkey](https://valkey.dev/)** - High-performance in-memory data store
- **[PostgreSQL](https://www.postgresql.org/)** - Robust relational database
- **[Elasticsearch](https://www.elastic.co/elasticsearch)** and **[Kibana](https://www.elastic.co/kibana)** - Log storage, search and dashboards

### **Code Quality & Development**
- **[TypeScript](https://www.typescriptlang.org/)** - Static type checking in the frontend and in the API
- **[Biome](https://biomejs.dev/)** - Ultra-fast formatter and linter written in Rust
- **[Vitest](https://vitest.dev/)** and the **[Node.js test runner](https://nodejs.org/api/test.html)** - Tests of the frontend and of the API
- **Multi-stage Docker builds** - Optimized container images
- **Hot reloading** - Fast development experience

---

## **🏗️ Architecture**

![Architecture diagram](docs/architecture.png)

Everything sits behind **Traefik**, which routes purely by path prefix: `/api` and `/reference` go to the Fastify container, everything else to the Nuxt container. Because both are served from the same origin (`http://localhost`), there is no CORS configuration anywhere in the stack.

**🟠 The numbered path** traces one example client request — an authenticated `GET /api/users/me`:

1. The browser sends the request with its Better Auth cookie (or a `Bearer` token)
2. Traefik matches `PathPrefix(/api)` and forwards it to `api:5000`
3. The `authenticate` hook reads the session from Valkey
4. The route reads the user from Postgres through Drizzle
5. Pino ships a structured ECS log line to Elasticsearch

The JSON response returns back along the same hops.

Users and passwords are in Postgres. Sessions, password reset tokens and rate limits are in **Valkey**: they expire on their own, and the sessions are read at every request.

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
git clone -b migration/nuxt <repository-url>
cd fullstack_basic_starter
```

### **2. Environment Configuration**
```bash
cp .env.placeholder .env
```

The placeholder values work as they are for local development, and `start.sh` generates the missing `BETTER_AUTH_SECRET`. Before a deployment, see [Going to Production](#-going-to-production).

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
# Push the Drizzle schema to the database, once the containers are running
./populate.sh
```

### **5. Smoke Test**
```bash
# Health check, sign-up, sign-in, protected route, frontend, log shipping
./smoke.sh
```

---

## **🌐 Available Services**

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | [http://localhost](http://localhost) | Nuxt 4 application with Vue 3 |
| **API** | [http://localhost/api/health](http://localhost/api/health) | Fastify REST API, here its health check |
| **API Docs** | [http://localhost/reference](http://localhost/reference) | Interactive Scalar API documentation |
| **Traefik Dashboard** | [http://localhost:8080](http://localhost:8080) | Routes and services seen by the reverse proxy |
| **Kibana** | [http://localhost:5601](http://localhost:5601) | Log search and dashboards |
| **Elasticsearch** | [http://localhost:9200](http://localhost:9200) | Log storage |
| **PostgreSQL** | `localhost:5432` | Database, with the credentials in `.env` |
| **Valkey** | `localhost:6379` | Sessions, with the password in `.env` |

The last five only exist in development.

---

## **📁 Project Structure**

```
fullstack_basic_starter/
├── frontend/                # Nuxt 4 frontend application
│   ├── app/                 # Pages, components, Pinia stores and styles
│   ├── i18n/locales/        # Translation files
│   ├── public/              # Static assets
│   ├── server/api/          # Forwards /api to Fastify during the server render
│   ├── shared/types/        # Types of the API responses
│   ├── test/                # Component and end-to-end tests
│   ├── nuxt.config.ts       # Modules and configuration
│   └── Dockerfile           # Frontend container configuration
├── api/                     # Fastify backend API
│   ├── src/config/          # Environment variables, constants and logger
│   ├── src/db/schema.ts     # Database tables
│   ├── src/plugins/         # Connections and npm plugins (external), auth, errors and queries (app)
│   ├── src/routes/          # API routes: the folders are the paths
│   ├── src/schemas/         # Zod schemas of the requests and responses
│   ├── src/app.ts           # The application, without the server: the tests load it too
│   ├── src/server.ts        # Entry point
│   ├── test/                # Tests of the routes
│   ├── Starter.postman_collection.json
│   └── Dockerfile           # Backend container configuration
├── backoffice/              # Admin dashboard (future implementation)
├── compose_override/        # Docker Compose environment overrides
│   ├── development.yaml     # Databases, Kibana, Traefik dashboard and watch mode
│   └── production.yaml      # Production configuration
├── docs/                    # Architecture diagram and its source
├── .github/workflows/ci.yml # Checks run on every push
├── .env.placeholder         # Template for .env
├── biome.json               # Biome formatter/linter configuration
├── compose.yaml             # Base Docker Compose configuration
├── populate.sh              # Pushes the Drizzle schema to the database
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
- 🚀 **High Performance** - Fastify with excellent benchmarks
- 🔐 **Authentication** - Better Auth with cookie sessions, bearer tokens, password reset and limited attempts in production
- 📊 **API Documentation** - OpenAPI document generated from the Zod schemas, shown by Scalar
- 🗄️ **Database ORM** - Drizzle ORM with type safety
- 📝 **Logging** - Structured ECS logs with Pino, without session tokens
- ✅ **Validation** - Zod schemas, with Fastify's error format on every route (under `/api/auth`, Better Auth has its own)

### **DevOps & Quality**
- 🐳 **Containerized** - Multi-stage Docker builds
- 🔍 **Code Quality** - Biome for ultra-fast linting and formatting, Vitest and the Node.js test runner
- 📈 **Monitoring** - Application logs in Elasticsearch, explored with Kibana
- 🔄 **Hot Reload** - Vite for the frontend, `node --watch` for the API
- 🤖 **Continuous Integration** - GitHub Actions checks, builds and smoke-tests every push
- 🛡️ **Security** - In production the frontend and the API run without root privileges

---

## **🛠️ Development**

### **Code Quality**

Run these in `frontend/` or `api/`, after `npm ci`. They need Node.js 26 on your machine, the version of the Docker images:

```bash
npm run check       # Lint, format and sort the imports, fixing what can be fixed
npm run lint        # Lint only
npm run format      # Format only
npm run typecheck   # Check the types
```

### **Tests**
```bash
# Frontend: in frontend/, after npm ci
npm test

# API: in the running stack, because they use its database. They delete the users they create
docker compose exec api npm test
```

### **Adding a Route**

Create a folder in `api/src/routes/` with an `index.ts` that exports a Fastify plugin: [@fastify/autoload](https://github.com/fastify/fastify-autoload) registers it under the path of the folder. `routes/api/users/index.ts` answers under `/api/users`, and is an example with a schema, the authentication and a query. The files in `api/src/plugins/` are loaded in the same way.

### **Database Changes**

`api/src/db/schema.ts` is the single source of truth for the database structure. After editing it, push the difference:

```bash
# Without -w, run ./start.sh again first: the container needs the new file
./populate.sh
```

A change that would delete data, or that could be a rename, stops there and touches nothing. To answer its questions, run `docker compose exec api npm run push`.

> **Note:** Drizzle is pinned to a release candidate of its version 1.0. Before updating it, read its [release notes](https://github.com/drizzle-team/drizzle-orm/releases): it may still change.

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

1. **Connect the databases** - PostgreSQL, Valkey and Elasticsearch are not included: set `DB_*`, `VALKEY_*` and `ELASTICSEARCH_*` in `.env`. The API reaches them without TLS: keep them on a private network. Without `ELASTICSEARCH_HOST` the logs only go to the console.
2. **Replace the passwords** - All the ones in `.env`. `BETTER_AUTH_SECRET` is already unique: `start.sh` generated it. Changing it later signs everyone out.
3. **Set `BASE_URL`** - The public address of the app: the API rejects browser requests that come from any other.
4. **Enable HTTPS** - The session cookie is `Secure` in production. Traefik already listens on port 443, but it needs a [certificate resolver](https://doc.traefik.io/traefik/reference/install-configuration/tls/certificate-resolvers/acme/); `./letsencrypt` is mounted to store the certificates.
5. **Send the emails** - Password reset links are only logged, in development: connect a mail provider in `api/src/plugins/app/auth.ts`.
6. **Push the schema** - Run `./populate.sh` after every deployment that changes it. Once there is data to keep, switch to [versioned migrations](https://orm.drizzle.team/docs/migrations), which can be reviewed before they run.
7. **Decide who reads the API docs** - `/reference` is public: it is registered in `api/src/plugins/app/openapi.ts`.

---

## **🎯 Learning Opportunities**

This project is perfect for learning modern web development concepts:

1. **Database Transactions** - Implement with [Drizzle ORM transactions](https://orm.drizzle.team/docs/transactions)
2. **Admin Dashboard** - Build a backoffice with user management
3. **Real-time Features** - Add WebSocket support
4. **Testing** - Extend the tests of the API and of the frontend
5. **Advanced Auth** - Email verification, OAuth providers, 2FA and passkeys, all available in [Better Auth](https://better-auth.com/docs)

## **🚀 Future Enhancements**

- [ ] **Authentication Pages** - Sign-up, sign-in and the page where the password reset link leads: the API is ready for them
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
- [Fastify Team](https://fastify.dev/) for the high-performance server
- All contributors and the open-source community

---

**⭐ Star this repository if you find it helpful!**
