FROM node:26-slim AS base
WORKDIR /home/node/api
COPY package*.json ./

FROM base AS image-development
RUN npm ci --no-audit --no-fund
COPY ./ ./
CMD [ "npm", "run", "dev" ]

# drizzle-kit is not a dev dependency because populate.sh runs it in this image too
FROM base AS image-production
ENV NODE_ENV=production
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY ./ ./
USER node
EXPOSE 5000
CMD [ "node", "app.ts" ]
