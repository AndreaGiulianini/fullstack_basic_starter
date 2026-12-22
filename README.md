# **Modern Full Stack Architecture Starter**

A full-stack starter template: a frontend, an API, their databases and user accounts, already wired together and running in Docker. Use it to learn how the pieces fit together, or as the first commit of your next project.

## **🔀 One Starter, Five Stacks**

Every branch is a complete starter with the same features, each built the way its own technologies recommend. The `migration/` prefix is only history: no branch depends on another.

| Branch | Frontend | Backend | Checks |
|--------|----------|---------|--------|
| [`master`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/master) | Next.js 16 | Fastify 5 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amaster) |
| **`migration/tanstack`** (this one) | TanStack Start | Fastify 5 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Ftanstack)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Ftanstack) |
| [`migration/nuxt`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/migration/nuxt) | Nuxt 4 | Fastify 5 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Fnuxt)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Fnuxt) |
| [`migration/nuxt-laravel`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/migration/nuxt-laravel) | Nuxt 4 | Laravel 13 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Fnuxt-laravel)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Fnuxt-laravel) |
| [`migration/angular-c#`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/migration/angular-c%23) | Angular 22 | ASP.NET Core 11 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Fangular-c%23)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Fangular-c%23) |

## **🚀 Technology Stack**

### **Frontend**
- **[TanStack Start](https://tanstack.com/start)** - Full-stack React framework with SSR and server functions
- **[TanStack Router](https://tanstack.com/router)** - Type-safe, file-based routing
- **[TanStack Form](https://tanstack.com/form)** - Typed forms, with the fields of the starter ready to use
- **[React 19](https://react.dev/)** - A JavaScript library for building user interfaces
- **[TailwindCSS 4](https://tailwindcss.com/)** - Utility-first CSS framework
- **[Redux Toolkit](https://redux-toolkit.js.org/)** - Modern Redux state management
- **[Shadcn/UI](https://ui.shadcn.com/)** and **[Base UI](https://base-ui.com/)** - Components that live in the project, built on accessible primitives
- **[react-i18next](https://react.i18next.com/)** - Internationalization with i18next
- **[Lucide React](https://lucide.dev/)** - Beautiful & consistent icon toolkit

### **Backend**
- **[Fastify](https://fastify.dev/)** - Fast and low overhead web framework
- **[Node.js 26](https://nodejs.org/)** - Runs the TypeScript sources directly, without a build step
- **[Drizzle ORM](https://orm.drizzle.team/)** - Typed queries, and the database schema in TypeScript
- **[Better Auth](https://better-auth.com/)** - Accounts and sessions, with a client for the frontend
- **[Zod](https://zod.dev/)** - Schemas that validate the requests, serialize the responses and document both
- **[Pino](https://getpino.io/)** - Super fast JSON logger
- **[OpenAPI](https://www.openapis.org/)** and **[Scalar](https://scalar.com/)** - API documentation, and the page that shows it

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
- **[Vite](https://vite.dev/)** - Native ESM dev server with instant HMR, and build tool
- **Multi-stage Docker builds** - Optimized container images
- **Hot reloading** - Fast development experience

---

## **🏗️ Architecture**

![Architecture diagram](docs/architecture.png)

Everything sits behind **Traefik**, which only looks at the path: `/api/` and `/reference` go to the Fastify container, everything else to the TanStack Start container. The browser sees a single origin (`http://localhost`), so there is no CORS configuration anywhere in the stack.

**🟠 The numbered path** traces one example request of the browser, an authenticated `GET /api/users/me`:

1. The browser sends the request with its Better Auth cookie (or a `Bearer` token)
2. Traefik sees that the path starts with `/api/` and forwards it to `api:5000`
3. The `authenticate` hook reads the session from Valkey
4. The route reads the user from Postgres through Drizzle
5. Pino ships a structured ECS log line to Elasticsearch

The JSON response travels back along the same hops.

Users and passwords are in Postgres. Sessions, password reset tokens and rate limits are in **Valkey**: they expire on their own, and the sessions are read at every request.

**🟣 The dashed purple arrow** is server-side rendering: the server functions (`createServerFn`, as in `app/src/lib/auth.functions.ts`) call the API container *directly* over the Docker network at `http://api:5000`, with the cookie of the browser. Only code on the server can do it: the browser never sees that address.

> **Note:** the diagram shows the **development** topology. Postgres, Valkey, Elasticsearch and Kibana are defined in `compose_override/development.yaml` only: in production they are external services.

> **Server routes:** Traefik sends every path under `/api/` to Fastify. If you add [server routes](https://tanstack.com/start/latest/docs/framework/react/guide/server-routes) to the TanStack Start app, choose another prefix for them.

> **Dev server access:** the dev server of Nitro only answers the machine it runs on, and in Docker every request comes from Traefik. The app therefore trusts the addresses of Traefik (`DEV_TRUSTED_PROXIES` in `compose_override/development.yaml`), and Traefik is published on `127.0.0.1` only. If you publish its ports on every interface to test from another device, everyone on your network can use the dev server.

The diagram is drawn from [`docs/architecture.d2`](docs/architecture.d2). After changing it, run `./docs/render.sh`: it needs [D2](https://d2lang.com) and a program that converts SVG to PNG (librsvg, resvg, ImageMagick or Chrome).

---

## **🚀 Quick Start**

### **Prerequisites**
- Docker with Docker Compose 2.24.4 or later, and about 5 GB of memory for the containers
- Git, and Bash for the scripts: on Windows, work inside [WSL 2](https://learn.microsoft.com/windows/wsl/install)
- Ports 80, 443, 5432, 5601, 6379, 8080 and 9200 free (if 443 is not, set another one as `HTTPS_PORT` in `.env`)

### **1. Clone and Setup**
```bash
git clone -b migration/tanstack https://github.com/AndreaGiulianini/fullstack_basic_starter.git
cd fullstack_basic_starter
```

To start a repository of your own, press **Use this template** on GitHub, tick **Include all branches**, and clone the new repository in the same way.

### **2. Environment Configuration**
```bash
cp .env.placeholder .env
```

The placeholder values work as they are for local development, and `start.sh` generates the missing `BETTER_AUTH_SECRET`. Before deploying, read [Going to Production](#-going-to-production).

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

Without `-w` the containers run the sources copied at build time: after a change, run `./start.sh` again.

If you started without `-w`, `Ctrl+C` stops the containers. In watch mode it only stops watching: the containers run until `docker compose down` (see [Docker Commands](#docker-commands)).

### **4. Initialize Database**
```bash
# Push the Drizzle schema to the database, once the containers are running
./populate.sh
```

### **5. Create an Account**

Open [http://localhost/register](http://localhost/register). The starter has no mail provider: in development, the API logs the links that the emails would contain, one to confirm the address and one to reset the password.

```bash
docker compose logs api | grep '"link"'
```

### **6. Smoke Test**
```bash
# Health check, sign-up, sign-in, protected route and page, API docs, log shipping
./smoke.sh
```

---

## **🌐 Available Services**

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | [http://localhost](http://localhost) | TanStack Start application with React 19 |
| **API** | [http://localhost/api/health](http://localhost/api/health) | Fastify REST API, here its health check |
| **API Docs** | [http://localhost/reference](http://localhost/reference) | Interactive Scalar API documentation |
| **Traefik Dashboard** | [http://localhost:8080](http://localhost:8080) | Routes and services seen by the reverse proxy |
| **Kibana** | [http://localhost:5601](http://localhost:5601) | Log search and dashboards: create a data view for `api-logs` to see the logs of the API |
| **Elasticsearch** | [http://localhost:9200](http://localhost:9200) | Log storage |
| **PostgreSQL** | `localhost:5432` | Database, with the credentials in `.env` |
| **Valkey** | `localhost:6379` | Sessions, with the password in `.env` |

The last five only exist in development.

---

## **📁 Project Structure**

```
fullstack_basic_starter/
├── app/                      # TanStack Start frontend application
│   ├── src/components/       # React components, with the shadcn/ui ones in ui/
│   ├── src/hooks/form.tsx    # Fields and buttons shared by the forms
│   ├── src/lib/              # Calls to the API from the server and from the browser, Redux store, helpers
│   ├── src/locales/          # Translation files
│   ├── src/routes/           # Pages: __root.tsx is the layout around all of them
│   ├── src/i18n.ts           # Languages, and how the one of the visitor is chosen
│   ├── src/router.tsx        # Router setup: providers, error and not-found pages
│   ├── src/routeTree.gen.ts  # Generated from routes/
│   ├── src/styles.css        # Global styles
│   ├── test/                 # Helpers of the tests, which are next to the components
│   ├── components.json       # shadcn/ui configuration
│   ├── vite.config.ts        # Vite, TanStack Start and Nitro configuration
│   └── Dockerfile            # Frontend container configuration
├── api/                      # Fastify backend API
│   ├── src/config/           # Environment variables, constants and logger
│   ├── src/db/schema.ts      # Database tables
│   ├── src/plugins/          # Connections and npm plugins (external), auth, errors and queries (app)
│   ├── src/routes/           # API routes: the folders are the paths
│   ├── src/schemas/          # Zod schemas of the requests and responses
│   ├── src/app.ts            # The application, without the server: the tests load it too
│   ├── src/server.ts         # Entry point
│   ├── test/                 # Tests of the routes
│   ├── Starter.postman_collection.json
│   └── Dockerfile            # Backend container configuration
├── compose_override/         # Docker Compose environment overrides
│   ├── development.yaml      # Databases, Kibana, Traefik dashboard and watch mode
│   └── production.yaml       # Production configuration
├── docs/                     # Architecture diagram and its source
├── .github/workflows/ci.yml  # Checks run on every push
├── .env.placeholder          # Template for .env
├── biome.json                # Biome formatter/linter configuration
├── compose.yaml              # Base Docker Compose configuration
├── populate.sh               # Pushes the Drizzle schema to the database
├── smoke.sh                  # End-to-end smoke test
├── start.sh                  # Application startup script
└── README.md                 # This file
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
- 🎨 **Modern UI** - TailwindCSS 4 with Shadcn/UI components built on Base UI
- 🔄 **State Management** - Redux Toolkit for predictable state updates
- 🎯 **Type Safety** - Full TypeScript support: routes, links, forms and translation keys included
- ⚡ **Performance** - Server rendering, and pages preloaded when the pointer gets to their links
- 🔑 **Session on the Server** - The pages already know who is signed in when they reach the browser

### **Backend Features**
- 🚀 **Conventional Structure** - Plugins and routes loaded from their folders, the way Fastify recommends
- 🔐 **Authentication** - Better Auth with cookie sessions and bearer tokens, and limited attempts in production
- 📊 **API Documentation** - OpenAPI document generated from the Zod schemas, shown by Scalar
- 🗄️ **Database ORM** - Drizzle ORM with type safety
- 📝 **Logging** - Structured ECS logs with Pino, without session tokens
- ✅ **Validation** - Zod schemas, with Fastify's error format on every route (under `/api/auth`, Better Auth has its own)

### **DevOps & Quality**
- 🐳 **Containerized** - Multi-stage Docker builds, for development and for production
- 🔍 **Code Quality** - Biome for ultra-fast linting and formatting, Vitest and the Node.js test runner
- 📈 **Monitoring** - Application logs in Elasticsearch, explored with Kibana
- 🔄 **Hot Reload** - Vite for the frontend, `node --watch` for the API
- 🤖 **Continuous Integration** - GitHub Actions checks and tests every push, then starts both the development and the production images and runs the smoke test on them
- 🛡️ **Security** - In production the frontend and the API run without root privileges, and other sites cannot embed the pages

---

## **🔐 API and Authentication**

[Better Auth](https://better-auth.com/docs) serves the routes under `/api/auth`. The table has the ones that the frontend uses, together with the routes of the starter: the [API docs](http://localhost/reference) describe all of them, field by field.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/identity-count` | Send back the number it receives, for the counter |
| GET | `/api/users/me` | The signed-in user |
| POST | `/api/auth/sign-up/email` | Create an account, sign in, and email the link that confirms the address |
| POST | `/api/auth/sign-in/email` | Sign in. With `"rememberMe": false` the cookie lasts until the browser closes |
| POST | `/api/auth/get-session` | Read the session, and extend it when it is more than a day old |
| POST | `/api/auth/sign-out` | End the session |
| POST | `/api/auth/send-verification-email` | Send the confirmation link again |
| POST | `/api/auth/request-password-reset` | Email the link that resets the password |
| POST | `/api/auth/reset-password` | Set a new password with the token of that link |
| POST | `/api/auth/update-user` | Change the name and the image of the signed-in user |

With "remember me" a **session** lasts 7 days, and the frontend extends it while the user keeps visiting the site. Without it, the session ends when the browser closes, or after 24 hours. A client that is not a browser finds its token in the `set-auth-token` header of the sign-in response, sends it as `Authorization: Bearer <token>`, and extends the session itself with `POST /api/auth/get-session`.

A **password** has 8 to 100 characters, and a reset signs the user out everywhere.

```bash
# Sign in from a terminal, after creating the account, and save the session cookie
curl -c /tmp/cookies.txt http://localhost/api/auth/sign-in/email \
  -H 'Content-Type: application/json' -d '{"email": "you@example.com", "password": "your-password"}'

# Send it with the next requests
curl -b /tmp/cookies.txt http://localhost/api/users/me
```

---

## **🛠️ Development**

### **Code Quality**

Run these in `app/` or `api/`, after `npm ci`. They need Node.js 26 on your machine, the same version as the Docker images:

```bash
npm run check       # Lint, format and sort the imports, fixing what can be fixed
npm run lint        # Lint only
npm run format      # Format only
npm run typecheck   # Check the types
```

### **Tests**
```bash
# Frontend: in app/, after npm ci
npm test

# API: in the running stack, because they use its database. They delete the users they create
docker compose exec api npm test
```

### **Adding a Page**

Create a file in `app/src/routes/`: [its name is the path of the page](https://tanstack.com/router/latest/docs/framework/react/routing/file-based-routing). The pages in `_authed/` are for signed-in users, and send guests to the login page. The ones in `_guest/` are for visitors without a session.

The dev server in Docker adds the page to its own copy of `routeTree.gen.ts`: run `npm run build` in `app/` to update yours, and commit it.

### **Adding a Component**

```bash
# In app/, after npm ci: copy a shadcn/ui component to src/components/ui, then format it like the rest
npx shadcn add table
npm run check
```

### **Adding a Translation**

Write the text in the four files of `app/src/locales/`: a test checks that they all have the same keys. For another language, add its file there, then its import, its name and its resources to `app/src/i18n.ts`.

### **Adding a Route**

Create a folder in `api/src/routes/api/` with an `index.ts` that exports a Fastify plugin: [@fastify/autoload](https://github.com/fastify/fastify-autoload) registers it under the path of the folder. `users/index.ts` answers under `/api/users`, and is an example with a schema, authentication and a query. The plugins in `api/src/plugins/app/` are loaded the same way.

### **Database Changes**

`api/src/db/schema.ts` is the single source of truth for the database structure. After editing it, push the changes:

```bash
# Without -w, run ./start.sh again first: the container needs the new file
./populate.sh
```

When a change deletes data, or could be a rename, the script stops and touches nothing: run `docker compose exec api npm run push` to answer the questions of Drizzle. The other changes go through, even a new type that shortens the data: to read the SQL first, run `docker compose exec api npm run push -- --explain`.

> **Note:** Drizzle is pinned to a release candidate of version 1.0: its development happens there, while the stable 0.45 only receives critical security fixes. A release candidate can still change, so read the [release notes](https://github.com/drizzle-team/drizzle-orm/releases) before updating it.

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

1. **The name** - `git grep -i starter app api` lists the places that show it. The title of the API docs is in `api/src/config/constants.ts`.
2. **The counter** - It only shows how a page keeps its state and calls the API. To remove it, start from the files that `git grep -liE 'counter|identity.?count'` lists. Its reducer is the only one in `app/src/lib/store.ts`: replace it with yours.
3. **The languages** - Remove the ones you do not need from the two places of [Adding a Translation](#adding-a-translation).
4. **The documents** - This README and the diagram describe the starter: rewrite them for your project.

---

## **🚢 Going to Production**

`./start.sh -e production` builds the production images and starts Traefik, the frontend and the API. To try them on your machine, run it while the development stack is up: they use its databases.

Before a deployment:

1. **Connect the databases** - PostgreSQL, Valkey and Elasticsearch are not included: set `DB_*`, `VALKEY_*` and `ELASTICSEARCH_*` in `.env`. The API reaches them without TLS: keep them on a private network. Without `ELASTICSEARCH_HOST` the logs only go to the console.
2. **Replace the passwords** - All the ones in `.env`. `BETTER_AUTH_SECRET` is already unique: `start.sh` generated it. Changing it later signs everyone out.
3. **Set `BASE_URL`** - The public address of the app: the links in the emails lead there, and Better Auth refuses the logins that come from any other site.
4. **Enable HTTPS** - See [below](#https). The session cookie is `Secure` in production, so the browsers only send it over HTTPS: on your machine, Chrome and Firefox make an exception for `http://localhost`.
5. **Send the emails** - Connect a mail provider in `sendLink`, in `api/src/plugins/app/auth.ts`: until then nobody can confirm an address or reset a password.
6. **Push the schema** - Run `./populate.sh` after every deployment that changes it. Once there is data to keep, switch to [versioned migrations](https://orm.drizzle.team/docs/migrations), which can be reviewed before they run.
7. **Decide who reads the API docs** - They are public: `/reference` is registered in `api/src/plugins/app/openapi.ts`, and the document of the authentication routes by the `openAPI()` plugin in `auth.ts`.
8. **Tell the visitors apart** - The limits on the attempts go by IP address. Behind a CDN or another proxy, all the visitors have the address of the proxy until [Traefik](https://doc.traefik.io/traefik/reference/install-configuration/entrypoints/#forwarded-headers) and [Better Auth](https://better-auth.com/docs/concepts/rate-limit#connecting-ip-address) trust it. Those who arrive over IPv6 share an address too, until `compose.yaml` [enables IPv6](https://docs.docker.com/reference/compose-file/networks/#enable_ipv6) in its network.

To check a deployment from outside, run the smoke test on it: `BASE_URL=https://example.com SKIP_ES=1 ./smoke.sh`, with `SKIP_DOCS=1` too if the API docs are not public. It creates a user, to delete afterwards.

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

1. **Database Transactions** - Implement with [Drizzle ORM transactions](https://orm.drizzle.team/docs/transactions)
2. **Server Functions & Loaders** - Leverage TanStack Start server functions and route loaders for optimal data fetching
3. **Real-time Features** - Add WebSocket support with [@fastify/websocket](https://github.com/fastify/fastify-websocket)
4. **Testing** - Extend the tests of the API and of the frontend, and add end-to-end tests with [Playwright](https://playwright.dev/) for the pages rendered on the server
5. **Advanced Auth** - OAuth providers, two-factor authentication and passkeys, all available in [Better Auth](https://better-auth.com/docs)

## **🚀 Future Enhancements**

- [ ] **Continuous Deployment** - Publish and deploy the images from GitHub Actions
- [ ] **End-to-End Tests** - The path of a user through the running stack, with [Playwright](https://playwright.dev/)
- [ ] **Account Settings** - Pages to change the email and the password, and to delete the account, with the [routes of Better Auth](https://better-auth.com/docs/concepts/users-accounts)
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

- [TanStack Team](https://tanstack.com/) for Start, Router, Form and the broader ecosystem
- [React Team](https://react.dev/) for the powerful UI library
- [Fastify Team](https://fastify.dev/) for the high-performance server
- [Biome Team](https://biomejs.dev/) for the ultra-fast formatter and linter
- All contributors and the open-source community

---

**⭐ Star this repository if you find it helpful!**
