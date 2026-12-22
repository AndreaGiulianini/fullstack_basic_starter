# Base stage with common dependencies
FROM node:26-slim AS base
WORKDIR /home/node/frontend

# Copy package files
COPY package*.json ./

# Install dependencies (without scripts: the postinstall one needs the application files)
RUN npm ci --ignore-scripts --no-audit --no-fund && npm cache clean --force

# Copy application files
COPY . .

# Run nuxt prepare
RUN npm run postinstall

# =============================================================================
# Development stage
# =============================================================================
FROM base AS image-development

# Listen on every interface, or Traefik cannot reach the development server
ENV HOST=0.0.0.0

# Expose port
EXPOSE 3000

# Start development server
CMD ["npm", "run", "dev"]

# =============================================================================
# Production build stage
# =============================================================================
FROM base AS build-stage

RUN npm run build

# =============================================================================
# Production stage
# =============================================================================
FROM node:26-slim AS image-production
WORKDIR /home/node/frontend

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

# Nitro bundles its dependencies, so the output runs without node_modules
COPY --from=build-stage --chown=node:node /home/node/frontend/.output ./.output

USER node

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
