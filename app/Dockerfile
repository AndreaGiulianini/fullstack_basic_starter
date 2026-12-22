FROM node:26-slim AS base
WORKDIR /home/node/app
COPY package*.json ./
RUN npm ci --no-audit --no-fund && npm cache clean --force
COPY ./ ./

FROM base AS image-development
CMD [ "npm", "run", "dev" ]

FROM base AS build
ARG VITE_PUBLIC_ENVIRONMENT
ENV VITE_PUBLIC_ENVIRONMENT=${VITE_PUBLIC_ENVIRONMENT}
RUN npm run build

# Nitro bundles its dependencies, so the output runs without node_modules
FROM node:26-slim AS image-production
WORKDIR /home/node/app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=build /home/node/app/.output ./.output
USER node
EXPOSE 3000
CMD [ "node", ".output/server/index.mjs" ]
