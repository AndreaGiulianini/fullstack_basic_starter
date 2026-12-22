# **Modern Full Stack Architecture Starter**

A full-stack starter template: a frontend, an API, their databases and user accounts, already wired together and running in Docker. Use it to learn how the pieces fit together, or as the first commit of your next project.

## **🔀 One Starter, Five Stacks**

Every branch is a complete starter with the same features, each built the way its own technologies recommend. The `migration/` prefix is only history: no branch depends on another.

| Branch | Frontend | Backend | Checks |
|--------|----------|---------|--------|
| [`master`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/master) | Next.js 16 | Fastify 5 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amaster) |
| [`migration/tanstack`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/migration/tanstack) | TanStack Start | Fastify 5 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Ftanstack)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Ftanstack) |
| [`migration/nuxt`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/migration/nuxt) | Nuxt 4 | Fastify 5 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Fnuxt)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Fnuxt) |
| **`migration/nuxt-laravel`** (this one) | Nuxt 4 | Laravel 13 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Fnuxt-laravel)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Fnuxt-laravel) |
| [`migration/angular-c#`](https://github.com/AndreaGiulianini/fullstack_basic_starter/tree/migration/angular-c%23) | Angular 22 | ASP.NET Core 11 | [![Checks](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml/badge.svg?branch=migration%2Fangular-c%23)](https://github.com/AndreaGiulianini/fullstack_basic_starter/actions/workflows/ci.yml?query=branch%3Amigration%2Fangular-c%23) |

## **🚀 Technology Stack**

### **Frontend**
- **[Nuxt 4](https://nuxt.com/)** - The intuitive Vue framework with file-based routing
- **[Vue 3](https://vuejs.org/)** - Progressive JavaScript framework with Composition API
- **[TailwindCSS 4](https://tailwindcss.com/)** - Utility-first CSS framework, via `@tailwindcss/vite`
- **[Pinia](https://pinia.vuejs.org/)** - Modern state management for Vue
- **[Nuxt I18n](https://i18n.nuxtjs.org/)** - Internationalization support
- **[Nuxt Color Mode](https://color-mode.nuxtjs.org/)** and **[Nuxt Fonts](https://fonts.nuxt.com/)** - Light and dark theme, and fonts served by the site itself

### **Backend**
- **[Laravel 13](https://laravel.com/)** - The PHP framework for web artisans
- **[PHP 8.6](https://www.php.net/)** - Modern PHP runtime
- **[FrankenPHP](https://frankenphp.dev/)** - Modern PHP application server (built on Caddy)
- **[Laravel Octane](https://laravel.com/docs/octane)** - Keeps the application booted between requests, in production
- **[Laravel Fortify](https://laravel.com/docs/fortify)** - Registration, login, email confirmation and password reset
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

Everything sits behind **Traefik**, which only looks at the path: `/api/` and `/reference` go to the Laravel container, everything else to the Nuxt container. The browser sees a single origin (`http://localhost`), so CORS is not needed: `api/config/cors.php` allows no other site.

The API is served by **FrankenPHP**, a PHP application server built on Caddy, on port 5000. In development every request boots Laravel from the sources (`php_server`). In production **Laravel Octane** keeps the application booted between requests, so avoid keeping the state of a request in static properties or singletons. There is no nginx/php-fpm split and no separate web server container.

**🟠 The numbered path** traces one example request of the browser, an authenticated `GET /api/user`:

1. The browser sends the request with its session cookie
2. Traefik sees that the path starts with `/api/` and forwards it to `api:5000`
3. The `auth:sanctum` middleware reads the session from Valkey
4. Eloquent reads the user from Postgres
5. Monolog ships the log lines of the API, so far errors and authentication events, to Elasticsearch

The JSON response travels back along the same hops.

The frontend signs in with a **session cookie**, the way Laravel recommends for a single-page application on the same domain: no token is stored in the browser, and Laravel refuses the changes requested by other sites. For a mobile app or another service, Sanctum also has [API tokens](https://laravel.com/docs/sanctum#api-token-authentication): their table is already in the migrations.

**🟣 The dashed purple arrow** is server-side rendering: Nuxt's **Nitro server** (`frontend/server/api/[...].ts`) forwards the `/api/` requests of a page to the API container *directly* over the Docker network at `http://api:5000`, with the cookie of the browser. The requests of the browser do not pass there: Traefik sends them to the API by itself. The plugin `frontend/app/plugins/api.ts` does the rest: it gives the browser the cookies that Laravel renews at every request, and sends the CSRF token.

> **Note:** the diagram shows the **development** topology. Postgres, Valkey, Elasticsearch and Kibana are defined in `compose_override/development.yaml` only: in production they are external services.

> **Production build:** the frontend image ships the `.output` of Nitro and starts with `node .output/server/index.mjs`.

> **Dev server access:** in development the browser logs a 403 for `/__nuxt_dev__/error/problems`. The error overlay of Nuxt only answers the machine it runs on, and in Docker the requests come from Traefik: nothing else depends on it.

The diagram is drawn from [`docs/architecture.d2`](docs/architecture.d2). After changing it, run `./docs/render.sh`: it needs [D2](https://d2lang.com) and a program that converts SVG to PNG (librsvg, resvg, ImageMagick or Chrome).

---

## **🚀 Quick Start**

### **Prerequisites**
- Docker with Docker Compose, and about 5 GB of memory for the containers
- Git, and Bash for the scripts: on Windows, work inside [WSL 2](https://learn.microsoft.com/windows/wsl/install)
- Ports 80, 443, 5432, 5601, 6379, 8080 and 9200 free (if 443 is not, set another one as `HTTPS_PORT` in `.env`)

### **1. Clone and Setup**
```bash
git clone -b migration/nuxt-laravel https://github.com/AndreaGiulianini/fullstack_basic_starter.git
cd fullstack_basic_starter
```

To start a repository of your own, press **Use this template** on GitHub, tick **Include all branches**, and clone the new repository in the same way.

### **2. Environment Configuration**
```bash
cp .env.placeholder .env
```

The placeholder values work as they are for local development, and `start.sh` generates the missing `APP_KEY`. Before deploying, read [Going to Production](#-going-to-production).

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
# Apply the Laravel migrations, once the containers are running
./populate.sh
```

### **5. Create an Account**

Open [http://localhost/register](http://localhost/register). The starter has no mail provider: in development, the API logs the links that the emails would contain, one to confirm the address and one to reset the password.

```bash
docker compose logs api | grep -E 'Verify Email Address: http|Reset Password: http'
```

### **6. Smoke Test**
```bash
# Health check, registration, login, protected route and page, API docs, log shipping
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
| **Kibana** | [http://localhost:5601](http://localhost:5601) | Log search and dashboards: create a data view for `api-logs` to see the logs of the API |
| **Elasticsearch** | [http://localhost:9200](http://localhost:9200) | Log storage |
| **PostgreSQL** | `localhost:5432` | Database, with the credentials in `.env` |
| **Valkey** | `localhost:6379` | Sessions and cache, with the password in `.env` |

The last five only exist in development.

---

## **📁 Project Structure**

```
fullstack_basic_starter/
├── frontend/                 # Nuxt 4 frontend application
│   ├── app/components/       # Header, forms, buttons and the other components
│   ├── app/composables/      # Title of the pages, and how a form is sent
│   ├── app/middleware/       # Pages for the signed-in users, and for the guests
│   ├── app/pages/            # Pages: the files are the paths
│   ├── app/plugins/          # $api, which calls Laravel with its cookies and its CSRF token
│   ├── app/stores/           # Pinia stores: the account and the counter
│   ├── i18n/locales/         # Translation files
│   ├── server/api/           # Forwards /api to Laravel during the server render
│   ├── shared/types/         # Types of the API responses
│   ├── test/                 # Component and end-to-end tests
│   ├── nuxt.config.ts        # Modules and configuration
│   └── Dockerfile            # Frontend container configuration
├── api/                      # Laravel backend API
│   ├── app/Actions/Fortify/  # How an account is created, and how its password changes
│   ├── app/Http/             # Controllers, requests, resources and responses
│   ├── app/Models/           # Eloquent models
│   ├── app/Providers/        # Setup of the application, of Fortify and of the API docs
│   ├── bootstrap/app.php     # Routing, middleware and error format
│   ├── config/               # Framework configuration, with fortify.php for the auth routes
│   ├── database/             # Eloquent migrations, factories and seeders
│   ├── routes/api.php        # API routes, besides the ones of Fortify
│   ├── tests/                # Feature and unit tests
│   ├── Caddyfile             # FrankenPHP configuration for development
│   └── Dockerfile            # Backend container configuration
├── compose_override/         # Docker Compose environment overrides
│   ├── development.yaml      # Databases, Kibana, Traefik dashboard and watch mode
│   └── production.yaml       # Production configuration
├── docs/                     # Architecture diagram and its source
├── .github/workflows/ci.yml  # Checks run on every push
├── .env.placeholder          # Template for .env
├── biome.json                # Biome formatter/linter configuration (frontend)
├── compose.yaml              # Base Docker Compose configuration
├── populate.sh               # Applies the database migrations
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
- 🎨 **Modern UI** - TailwindCSS 4 with custom components
- 🔄 **State Management** - Pinia stores for global state
- 🎯 **Type Safety** - Full TypeScript support, checked at every build
- ⚡ **Performance** - Server rendering, with the data fetched once and reused by the browser
- 🔑 **Session on the Server** - The pages already know who is signed in when they reach the browser

### **Backend Features**
- 🚀 **Modern PHP** - Laravel 13 on PHP 8.6, served via FrankenPHP
- 🔐 **Authentication** - Fortify and Sanctum with cookie sessions, and limited attempts
- 📊 **API Documentation** - Auto-generated OpenAPI via Scramble
- 🗄️ **Database ORM** - Eloquent ORM with migrations
- 📝 **Logging** - Monolog shipped to Elasticsearch
- ✅ **Validation** - Laravel form requests, with the same error format on every route

### **DevOps & Quality**
- 🐳 **Containerized** - Multi-stage Docker builds, for development and for production
- 🔍 **Code Quality** - Biome and Vitest for the frontend, Pint, Larastan and PHPUnit for the Laravel API
- 📈 **Monitoring** - Application logs in Elasticsearch, explored with Kibana
- 🔄 **Hot Reload** - Vite for the frontend; Laravel reads its sources at every request
- 🤖 **Continuous Integration** - GitHub Actions checks and tests every push, then starts both the development and the production images and runs the smoke test on them
- 🛡️ **Security** - In production the frontend and the API run without root privileges, and other sites cannot embed the pages

---

## **🔐 API and Authentication**

[Fortify](https://laravel.com/docs/fortify) registers the account routes, next to the ones in `api/routes/api.php`. The [API docs](http://localhost/reference) describe them, field by field.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/up` | Health check |
| POST | `/api/identity-count` | Send back the number it receives, for the counter |
| GET | `/api/user` | The signed-in user |
| PUT, PATCH | `/api/user` | Change the name and the image of the signed-in user |
| POST | `/api/register` | Create an account, sign in, and email the link that confirms the address |
| POST | `/api/login` | Sign in. Without `"remember": true` the session ends after 2 hours without requests |
| POST | `/api/logout` | End the session |
| POST | `/api/email/verification-notification` | Send the confirmation link again |
| GET | `/api/email/verify/{id}/{hash}` | Confirm the address: the link in the email leads here |
| POST | `/api/forgot-password` | Email the link that resets the password |
| POST | `/api/reset-password` | Set a new password with the token of that link |

Each IP address can send 30 requests a minute to the routes of Fortify, and try 5 logins a minute for each account (`api/app/Providers/FortifyServiceProvider.php`).

A **password** has at least 8 characters. In production it needs 12, with upper and lower case letters, numbers and symbols, and must not be in a known data leak (`api/app/Providers/AppServiceProvider.php`).

```bash
# Sign in from a terminal, after creating the account, with the headers that a browser adds by itself
curl -c /tmp/cookies.txt http://localhost/api/login \
  -H 'Origin: http://localhost' -H 'Sec-Fetch-Site: same-origin' \
  -H 'Accept: application/json' -H 'Content-Type: application/json' \
  -d '{"email": "you@example.com", "password": "your-password"}'

# Send the session cookie with the next requests
curl -b /tmp/cookies.txt http://localhost/api/user -H 'Origin: http://localhost'
```

---

## **🛠️ Development**

### **Code Quality**

**Frontend** — in `frontend/`, after `npm ci`. It needs Node.js 26 on your machine, the same version as the Docker images:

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

### **Adding a Page**

Create a file in `frontend/app/pages/`: [its name is the path of the page](https://nuxt.com/docs/4.x/directory-structure/app/pages). `definePageMeta({ middleware: 'auth' })` sends guests to the login page, and `'guest'` keeps signed-in users away. `profile.vue` is an example with a form.

### **Adding a Translation**

Write the text in the four files of `frontend/i18n/locales/`: a test checks that they all have the same keys. For another language, add its file there and its line to `frontend/nuxt.config.ts`.

### **Adding a Route**

Write it in `api/routes/api.php`, with a controller in `api/app/Http/Controllers/`. `UserController` is an example with a [form request](https://laravel.com/docs/validation#form-request-validation), an [API resource](https://laravel.com/docs/eloquent-resources) and the authentication. Scramble documents it from the code.

### **Database Changes**
```bash
# Create a migration in api/database/migrations
docker compose run --rm --no-deps --user "$(id -u):$(id -g)" -v ./api/database:/app/database api php artisan make:migration add_phone_to_users_table

# Edit it, then apply it (without -w, run ./start.sh again first: the container needs the new file)
./populate.sh
```

### **Docker Commands**

`start.sh` chooses the images (`ENV`) and the Compose files. To use Docker Compose directly, set both once per terminal, with `production` in place of `development` for the production stack:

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

## **🎨 Making It Yours**

1. **The name** - `git grep -i starter frontend api` lists the places that show it. `APP_NAME`, in `api/.env.example`, is also the name in the emails, in the session cookie and in the API docs.
2. **The counter** - It only shows how a page keeps its state and calls the API. To remove it, start from the files that `git grep -liE 'counter|identity.?count'` lists.
3. **The languages** - Remove the ones you do not need from the two places of [Adding a Translation](#adding-a-translation).
4. **The documents** - This README and the diagram describe the starter: rewrite them for your project.

---

## **🚢 Going to Production**

`./start.sh -e production` builds the production images and starts Traefik, the frontend and the API. To try them on your machine, run it while the development stack is up: they use its databases.

Before a deployment:

1. **Connect the databases** - PostgreSQL, Valkey and Elasticsearch are not included: set `DB_*`, `REDIS_*` and `ELASTICSEARCH_*` in `.env`. The API reaches Valkey and Elasticsearch without TLS: keep them on a private network. Without `ELASTICSEARCH_HOST` the logs only go to the console.
2. **Replace the passwords** - All the ones in `.env`. `APP_KEY` is already unique: `start.sh` generated it. Changing it later signs everyone out.
3. **Set `APP_URL`** - The public address of the app: Sanctum accepts the session cookie only from there, and the links in the emails lead there.
4. **Enable HTTPS** - See [below](#https): passwords and session cookies travel with the requests. Over HTTPS the cookies become `Secure` by themselves.
5. **Send the emails** - Pass the `MAIL_*` variables of a [mail provider](https://laravel.com/docs/mail) to the `api` service in `compose.yaml`. Until then nobody can confirm an address or reset a password: in development Laravel logs the emails, in production it does not, because whoever reads the log could use their links.
6. **Apply the migrations** - Run `./populate.sh` after every deployment that adds one.
7. **Decide who reads the API docs** - `/reference` is public: the `viewApiDocs` gate is in `api/app/Providers/ScrambleServiceProvider.php`.
8. **Tell the visitors apart** - The limits on the attempts go by IP address. Behind a CDN or another proxy, all the visitors have the address of the proxy until [Traefik](https://doc.traefik.io/traefik/reference/install-configuration/entrypoints/#forwarded-headers) and [Laravel](https://laravel.com/docs/requests#configuring-trusted-proxies) trust it. Those who arrive over IPv6 share an address too, until `compose.yaml` [enables IPv6](https://docs.docker.com/reference/compose-file/networks/#enable_ipv6) in its network.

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

1. **Database Transactions** - Implement with [Laravel database transactions](https://laravel.com/docs/database#database-transactions)
2. **Queues** - Send the emails in the background with [Laravel queues](https://laravel.com/docs/queues)
3. **Real-time Features** - Add WebSocket support with [Laravel Reverb](https://laravel.com/docs/reverb)
4. **Testing** - Extend the tests of the API and of the frontend, starting from the ones in `frontend/test/` and `api/tests/`
5. **Advanced Auth** - Two-factor authentication and passkeys are [features of Fortify](https://laravel.com/docs/fortify), OAuth providers come with [Socialite](https://laravel.com/docs/socialite)

## **🚀 Future Enhancements**

- [ ] **Continuous Deployment** - Publish and deploy the images from GitHub Actions
- [ ] **End-to-End Tests** - The path of a user through the running stack, with [Playwright](https://playwright.dev/)
- [ ] **Account Settings** - Pages to change the email and the password: they are [features of Fortify](https://laravel.com/docs/fortify), to turn on in `api/config/fortify.php`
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

- [Nuxt Team](https://nuxt.com/) for the amazing framework
- [Vue Team](https://vuejs.org/) for the reactive framework
- [Laravel Team](https://laravel.com/) for the elegant PHP framework
- [Biome Team](https://biomejs.dev/) for the ultra-fast formatter and linter
- All contributors and the open-source community

---

**⭐ Star this repository if you find it helpful!**
