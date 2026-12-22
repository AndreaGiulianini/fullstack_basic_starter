# =============================================================================
# Angular 22 Dockerfile
# Multi-stage build for development and production
# =============================================================================

# -----------------------------------------------------------------------------
# Base stage - Install dependencies
# -----------------------------------------------------------------------------
FROM node:26-slim AS base

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --no-audit --no-fund && npm cache clean --force

# Copy source files
COPY . .

# -----------------------------------------------------------------------------
# Development stage
# -----------------------------------------------------------------------------
FROM base AS development

EXPOSE 4200

# Start Angular dev server, reachable from outside the container
CMD ["npm", "start", "--", "--host", "0.0.0.0"]

# -----------------------------------------------------------------------------
# Build stage - Build for production
# -----------------------------------------------------------------------------
FROM base AS build

# Build the Angular application
RUN npm run build

# -----------------------------------------------------------------------------
# Production stage - Serve the static files with nginx
# -----------------------------------------------------------------------------
FROM nginx/nginx-unprivileged:1.30-alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built application from build stage
COPY --from=build /app/dist/fullstack-app/browser /usr/share/nginx/html

EXPOSE 4200
