# Base stage with common dependencies
FROM node:26-slim AS base
WORKDIR /home/node/app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --no-audit --no-fund && npm cache clean --force

# Copy application files
COPY . .

# =============================================================================
# Development stage
# =============================================================================
FROM base AS image-development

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
WORKDIR /home/node/app

ENV NODE_ENV=production
ENV PORT=3000

# Nitro bundles its dependencies, so the output runs without node_modules
COPY --from=build-stage --chown=node:node /home/node/app/.output ./.output

USER node

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
