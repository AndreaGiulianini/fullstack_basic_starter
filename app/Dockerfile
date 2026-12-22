# Base stage with common dependencies
FROM node:26-slim AS base
WORKDIR /home/node/app

ENV NEXT_TELEMETRY_DISABLED=1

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
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=build-stage --chown=node:node /home/node/app/public ./public

# The server writes its cache here
RUN mkdir .next && chown node:node .next

# The standalone output only carries the dependencies it needs
COPY --from=build-stage --chown=node:node /home/node/app/.next/standalone ./
COPY --from=build-stage --chown=node:node /home/node/app/.next/static ./.next/static

USER node

EXPOSE 3000

CMD ["node", "server.js"]
